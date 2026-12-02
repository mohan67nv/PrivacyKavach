/**
 * Function: report-breach
 * Description: First step of the DPDP S8(6) breach notification workflow.
 * A tenant admin (or an automated detector, in future) reports a suspected
 * breach; this creates a breach_events row in 'detected' status. Assessment
 * and notification are separate steps (assess-breach, notify-breach) so a
 * human deliberately reviews before anything goes out.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const AUTHORIZED_ROLES = ['enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin'];

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { tenant_id, role } = await requireAuth(req);
    if (!AUTHORIZED_ROLES.includes(role)) {
      throw new UnauthorizedError("Only tenant owners/managers can report a breach");
    }

    const { description, affected_pii_inventory_ids, source, source_anomaly_event_id } = await req.json();

    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      return new Response(JSON.stringify({ error: 'A description of at least 10 characters is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // tenant_id is trustworthy (derived from the caller's own JWT above), so
    // the rest of this write can use the service-role client -- matches the
    // generate-ropa / generate-zk-proof pattern elsewhere in this codebase.
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const piiIds: string[] = Array.isArray(affected_pii_inventory_ids) ? affected_pii_inventory_ids : [];

    const { data: breach, error: insertError } = await supabase
      .from('breach_events')
      .insert({
        tenant_id,
        status: 'detected',
        source: source === 'anomaly_events' || source === 'scan' ? source : 'manual',
        source_anomaly_event_id: source_anomaly_event_id ?? null,
        description: description.trim(),
        affected_pii_inventory_ids: piiIds,
      })
      .select()
      .single();

    if (insertError || !breach) {
      console.error('Failed to create breach_events row', insertError);
      throw new Error('Failed to report breach');
    }

    await supabase.from('compliance_events').insert({
      tenant_id,
      event_type: 'BREACH_REPORTED',
      subject_type: 'breach_event',
      subject_id: breach.id,
      payload: { description: breach.description, source: breach.source },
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
