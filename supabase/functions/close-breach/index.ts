/**
 * Function: close-breach
 * Description: Final step of the breach notification workflow. Closes a
 * breach_events row once notification (and any remediation) is complete.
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
    const { tenant_id, role, user_id } = await requireAuth(req);
    if (!AUTHORIZED_ROLES.includes(role)) {
      throw new UnauthorizedError("Only tenant owners/managers can close a breach");
    }

    const { breach_event_id, closing_notes } = await req.json();
    if (!breach_event_id) {
      return new Response(JSON.stringify({ error: 'breach_event_id is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: existing, error: fetchError } = await supabase
      .from('breach_events')
      .select('id, status')
      .eq('id', breach_event_id)
      .eq('tenant_id', tenant_id)
      .single();

    if (fetchError || !existing) {
      return new Response(JSON.stringify({ error: 'Breach event not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (existing.status !== 'notified') {
      return new Response(JSON.stringify({ error: `Cannot close a breach in status '${existing.status}' -- notify affected parties first` }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const now = new Date().toISOString();
    const { data: breach, error: updateError } = await supabase
      .from('breach_events')
      .update({ status: 'closed', closed_at: now, closed_by: user_id, updated_at: now })
      .eq('id', breach_event_id)
      .select()
      .single();

    if (updateError || !breach) {
      console.error('Failed to close breach_events row', updateError);
      throw new Error('Failed to close breach');
    }

    await supabase.from('compliance_events').insert({
      tenant_id,
      event_type: 'BREACH_CLOSED',
      actor_id: user_id,
      actor_role: role,
      subject_type: 'breach_event',
      subject_id: breach.id,
      payload: { closing_notes: closing_notes ?? null },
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
