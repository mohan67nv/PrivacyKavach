import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Extracted from our architecture docs
interface RuleResult {
  rule_id: string;
  rule_code: string;
  obligation_id: string | null;
  passed: boolean;
  severity: string;
  message?: string;
  affected_count?: number;
  remediation?: string;
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401,
      });
    }

    // Service-role client: this function needs to read a CA-requested
    // client tenant's data, which the caller's own RLS-scoped session
    // cannot see -- same pattern as get-vault-file (service role for the
    // actual reads, with an explicit manual authorization check below
    // standing in for what RLS would otherwise enforce).
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401,
      });
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('tenant_id, role')
      .eq('id', user.id)
      .single();
    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: 'Profile not found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401,
      });
    }

    // Which tenant's compliance is being evaluated: the caller's own
    // tenant by default, or an explicitly requested one (e.g. a CA
    // viewing a client's breakdown from /dashboard/ca/clients) --
    // authorized below, never trusted on its own. Previously this
    // function always used the caller's own tenant_id regardless of what
    // was in the request body, silently making it impossible for a CA to
    // ever see a client's real rule breakdown through this endpoint.
    const body = await req.json().catch(() => ({}));
    const requestedTenantId = (body?.tenant_id as string | undefined) || profile.tenant_id;

    if (requestedTenantId !== profile.tenant_id) {
      const { data: partnership } = await supabase
        .from('ca_partnerships')
        .select('id')
        .eq('ca_profile_id', user.id)
        .eq('client_tenant_id', requestedTenantId)
        .eq('status', 'active')
        .maybeSingle();
      if (!partnership) {
        return new Response(JSON.stringify({ error: 'Forbidden: no active partnership with this tenant' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403,
        });
      }
    }
    const tenant_id = requestedTenantId;

    // 1. Fetch all active rules
    const { data: rules, error: rulesError } = await supabase
      .from('dpdp_rules')
      .select('*')
      .eq('is_active', true);

    if (rulesError || !rules) throw rulesError || new Error("No rules found");

    // 2. Fetch tenant state concurrently
    const [
      { data: inventory },
      { data: consentLogs },
      { data: vendors },
      { data: processingActivities },
      { data: childrenData },
      { data: guardianConsentLogs },
      { count: overdueRightsCount },
      { count: overdueGrievancesCount },
    ] = await Promise.all([
      supabase.from('pii_inventory').select('*').eq('tenant_id', tenant_id),
      supabase.from('consent_artifacts').select('*').eq('tenant_id', tenant_id),
      supabase.from('vendors').select('*').eq('tenant_id', tenant_id),
      supabase.from('processing_activities').select('*').eq('tenant_id', tenant_id),
      // pii_inventory.is_minor is the real column (added in
      // 20260706000001_guardian_consent.sql); the old query filtered on
      // 'sensitivity_level', a column that has never existed, so this always
      // silently errored and childrenData was always empty -- the rule below
      // passed unconditionally regardless of actual minor data in the vault.
      supabase.from('pii_inventory').select('*').eq('tenant_id', tenant_id).eq('is_minor', true),
      // consent_logs (not consent_artifacts, despite the confusingly similar
      // name of the variable above) is where process-web-upload links a
      // guardian's consent to a specific pii_inventory row.
      supabase.from('consent_logs').select('pii_inventory_id').eq('tenant_id', tenant_id).eq('is_guardian_consent', true),
      // check-sla-deadlines (V1 Launch Readiness Phase 3 Story 3.7) now
      // actually runs hourly and marks these 'overdue'/'OVERDUE' for
      // real -- this rule used to be a permanent stub ("Mock... Sprint
      // 11, we haven't built the table yet") because those tables/cron
      // job didn't exist yet when this file was first written.
      supabase.from('rights_requests').select('id', { count: 'exact', head: true }).eq('tenant_id', tenant_id).eq('status', 'overdue'),
      supabase.from('grievance_tickets').select('id', { count: 'exact', head: true }).eq('tenant_id', tenant_id).eq('status', 'OVERDUE'),
    ]);

    const results: RuleResult[] = [];

    // 3. Evaluate each rule
    for (const rule of rules) {
      let passed = true;
      let count = 0;

      switch (rule.condition_type) {
        case 'purpose_missing':
          // Assume if there are no processing activities defined, purpose is missing
          count = processingActivities?.length === 0 ? 1 : 0;
          passed = count === 0;
          break;

        case 'consent_missing':
          const graceHours = rule.condition_config?.grace_hours || 24;
          // Calculate records created > graceHours ago without granted consent.
          // pii_inventory.consent_status is pending|granted|denied|expired|revoked
          // -- 'active' was never a valid value here, so this previously
          // flagged every aged record regardless of its real consent state.
          count = inventory?.filter(i => {
            const ageHours = (new Date().getTime() - new Date(i.created_at).getTime()) / (1000 * 60 * 60);
            return ageHours > graceHours && i.consent_status !== 'granted';
          }).length || 0;
          passed = count === 0;
          break;

        case 'consent_expired':
          // Check consent logs for expired status
          count = consentLogs?.filter(c => c.status === 'expired').length || 0;
          passed = count === 0;
          break;

        case 'retention_exceeded':
          count = inventory?.filter(i => i.retention_until && new Date(i.retention_until) < new Date()).length || 0;
          passed = count === 0;
          break;

        case 'retention_undefined':
          count = processingActivities?.filter(pa => !pa.retention_period_days).length || 0;
          passed = count === 0;
          break;

        case 'sla_overdue':
          // Real counts as of Phase 3 Story 3.3 -- rights_requests (72hr
          // DPDP deadline) and grievance_tickets (30-day DPDP deadline)
          // overdue counts, both maintained live by check-sla-deadlines.
          count = (overdueRightsCount ?? 0) + (overdueGrievancesCount ?? 0);
          passed = count === 0;
          break;

        case 'children_consent_missing':
          // A minor's pii_inventory row having consent_status='granted' only
          // means the general upload consent was captured -- it says nothing
          // about a guardian specifically. The actual signal is a linked,
          // guardian-attributed consent_logs row for that exact record.
          count = childrenData?.filter(i =>
            !guardianConsentLogs?.some((c: any) => c.pii_inventory_id === i.id)
          ).length || 0;
          passed = count === 0;
          break;

        case 'dpa_missing':
          count = vendors?.filter(v => v.dpa_status !== 'signed').length || 0;
          passed = count === 0;
          break;
      }

      results.push({
        rule_id: rule.id,
        rule_code: rule.code,
        obligation_id: rule.obligation_id ?? null,
        passed,
        severity: rule.severity,
        affected_count: count,
        message: passed ? undefined : rule.violation_message_template.replace('{{count}}', count.toString()),
        remediation: passed ? undefined : rule.remediation_template
      });
    }

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
