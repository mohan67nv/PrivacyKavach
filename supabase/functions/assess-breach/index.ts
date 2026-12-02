/**
 * Function: assess-breach
 * Description: Second step of the breach notification workflow. Moves a
 * breach_events row from 'detected' to 'assessing', recording severity and
 * the actual scope (which PII records / how many principals are affected)
 * once someone has looked into it.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const AUTHORIZED_ROLES = ['enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin'];
const VALID_SEVERITIES = ['critical', 'high', 'medium', 'low'];

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { tenant_id, role, user_id } = await requireAuth(req);
    if (!AUTHORIZED_ROLES.includes(role)) {
      throw new UnauthorizedError("Only tenant owners/managers can assess a breach");
    }

    const { breach_event_id, severity, affected_pii_inventory_ids, assessment_notes } = await req.json();

    if (!breach_event_id) {
      return new Response(JSON.stringify({ error: 'breach_event_id is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!VALID_SEVERITIES.includes(severity)) {
      return new Response(JSON.stringify({ error: `severity must be one of ${VALID_SEVERITIES.join(', ')}` }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Scope the update to this tenant explicitly -- tenant_id from the
    // caller's own JWT, never trusted from the request body.
    const { data: existing, error: fetchError } = await supabase
      .from('breach_events')
      .select('id, tenant_id, status, affected_pii_inventory_ids')
      .eq('id', breach_event_id)
      .eq('tenant_id', tenant_id)
      .single();

    if (fetchError || !existing) {
      return new Response(JSON.stringify({ error: 'Breach event not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (existing.status !== 'detected') {
      return new Response(JSON.stringify({ error: `Cannot assess a breach in status '${existing.status}'` }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const piiIds: string[] = Array.isArray(affected_pii_inventory_ids) && affected_pii_inventory_ids.length > 0
      ? affected_pii_inventory_ids
      : existing.affected_pii_inventory_ids ?? [];

    let affectedPrincipalCount = 0;
    if (piiIds.length > 0) {
      const { count } = await supabase
        .from('pii_inventory')
        .select('data_principal_phone', { count: 'exact', head: false })
        .in('id', piiIds);
      affectedPrincipalCount = count ?? piiIds.length;
    }

    const { data: breach, error: updateError } = await supabase
      .from('breach_events')
      .update({
        status: 'assessing',
        severity,
        affected_pii_inventory_ids: piiIds,
        affected_principal_count: affectedPrincipalCount,
        assessed_at: new Date().toISOString(),
        assessed_by: user_id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', breach_event_id)
      .select()
      .single();

    if (updateError || !breach) {
      console.error('Failed to update breach_events row', updateError);
      throw new Error('Failed to record assessment');
    }

    await supabase.from('compliance_events').insert({
      tenant_id,
      event_type: 'BREACH_ASSESSED',
      actor_id: user_id,
      actor_role: role,
      subject_type: 'breach_event',
      subject_id: breach.id,
      payload: { severity, affected_principal_count: affectedPrincipalCount, assessment_notes: assessment_notes ?? null },
    });

    return new Response(JSON.stringify({ success: true, breach }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    const status = error instanceof UnauthorizedError ? 401 : 400;
    return new Response(JSON.stringify({ error: error.message }), {
      status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
