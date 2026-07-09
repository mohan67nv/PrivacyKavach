import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Extracted from our architecture docs
interface RuleResult {
  rule_id: string;
  rule_code: string;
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
    const { authClient: supabase, tenant_id } = await requireAuth(req);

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
      { data: guardianConsentLogs }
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
      supabase.from('consent_logs').select('pii_inventory_id').eq('tenant_id', tenant_id).eq('is_guardian_consent', true)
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
          // Mock for rights requests since we haven't built the table yet (Sprint 11)
          // We'll assume passed for now, or check a dummy state
          count = 0;
          passed = true;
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
