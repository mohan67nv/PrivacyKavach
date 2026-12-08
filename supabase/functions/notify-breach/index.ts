/**
 * Function: notify-breach
 * Description: Third step of the breach notification workflow (DPDP
 * S8(6)). Drafts a template-driven notification for every affected data
 * principal plus the Data Protection Board, and creates an evidence_items
 * record so the notification is part of the tenant's audit trail.
 *
 * "Draft" is deliberate, not a shortcut: there is no real email/SMS send
 * integration in this codebase yet (see docs/implementation/
 * PRODUCTION_READINESS.md -- notification intents are logged, not sent,
 * pending a Resend/SMS provider integration). This function produces the
 * same kind of draft + evidence trail honestly, rather than pretending to
 * send something it can't.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const AUTHORIZED_ROLES = ['enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin'];

function principalNotificationTemplate(businessName: string, description: string): string {
  return `Kavach DPDP Breach Notice: ${businessName} has detected a personal data breach that may affect your data. ` +
    `Nature of breach: ${description}. We are taking steps to contain and assess the impact and will update you as required under the Digital Personal Data Protection Act, 2023.`;
}

function boardNotificationTemplate(businessName: string, description: string, severity: string, affectedCount: number): string {
  return `Data Breach Notification (DPDP Act 2023, S8(6))\n\nData Fiduciary: ${businessName}\nSeverity: ${severity}\n` +
    `Affected data principals (estimated): ${affectedCount}\nNature of breach: ${description}\n` +
    `This notification is submitted by the Data Fiduciary in accordance with its obligations under Section 8(6) of the Digital Personal Data Protection Act, 2023.`;
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { tenant_id, role, user_id } = await requireAuth(req);
    if (!AUTHORIZED_ROLES.includes(role)) {
      throw new UnauthorizedError("Only tenant owners/managers can send a breach notification");
    }

    const { breach_event_id } = await req.json();
    if (!breach_event_id) {
      return new Response(JSON.stringify({ error: 'breach_event_id is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: breach, error: fetchError } = await supabase
      .from('breach_events')
      .select('*')
      .eq('id', breach_event_id)
      .eq('tenant_id', tenant_id)
      .single();

    if (fetchError || !breach) {
      return new Response(JSON.stringify({ error: 'Breach event not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (breach.status !== 'assessing') {
      return new Response(JSON.stringify({ error: `Cannot notify for a breach in status '${breach.status}'` }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: tenant } = await supabase
      .from('tenants')
      .select('business_name')
      .eq('id', tenant_id)
      .single();
    const businessName = tenant?.business_name ?? 'Your service provider';

    let affectedPhones: string[] = [];
    if (breach.affected_pii_inventory_ids?.length > 0) {
      const { data: piiRows } = await supabase
        .from('pii_inventory')
        .select('data_principal_phone')
        .in('id', breach.affected_pii_inventory_ids);
      affectedPhones = Array.from(new Set((piiRows ?? [])
        .map((r: any) => r.data_principal_phone)
        .filter((p: unknown): p is string => typeof p === 'string' && p.length > 0)));
    }

    const notificationRows = affectedPhones.map((phone) => ({
      breach_event_id: breach.id,
      recipient_type: 'data_principal',
      recipient_phone: phone,
      channel: 'whatsapp',
      content: principalNotificationTemplate(businessName, breach.description),
      status: 'draft',
    }));

    notificationRows.push({
      breach_event_id: breach.id,
      recipient_type: 'board',
      recipient_phone: null as unknown as string,
      channel: 'internal',
      content: boardNotificationTemplate(businessName, breach.description, breach.severity, breach.affected_principal_count ?? affectedPhones.length),
      status: 'draft',
    });

    const { data: insertedNotifications, error: notifyInsertError } = await supabase
      .from('breach_notifications')
      .insert(notificationRows)
      .select();

    if (notifyInsertError) {
      console.error('Failed to insert breach_notifications', notifyInsertError);
      throw new Error('Failed to draft notifications');
    }

    // Evidence trail: hash the full notification batch so it's tamper-evident.
    const evidencePayload = JSON.stringify({
      breach_event_id: breach.id,
      notifications: insertedNotifications,
    });
    const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(evidencePayload));
    const artifactHash = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');

    const { data: evidenceItem, error: evidenceError } = await supabase
      .from('evidence_items')
      .insert({
        tenant_id,
        evidence_type: 'breach_notification',
        source_id: breach.id,
        source_table: 'breach_events',
        status: 'current',
        description: `Breach notification draft for breach event ${breach.id} (${insertedNotifications?.length ?? 0} recipients)`,
        artifact_hash: artifactHash,
      })
      .select()
      .single();

    if (evidenceError) {
      console.error('Failed to create evidence_items row', evidenceError);
    }

    const now = new Date().toISOString();
    const { data: updatedBreach, error: updateError } = await supabase
      .from('breach_events')
      .update({ status: 'notified', notified_at: now, updated_at: now })
      .eq('id', breach.id)
      .select()
      .single();

    if (updateError || !updatedBreach) {
      console.error('Failed to update breach_events row', updateError);
      throw new Error('Notifications drafted but failed to update breach status');
    }

    await supabase.from('compliance_events').insert({
      tenant_id,
      event_type: 'BREACH_NOTIFIED',
      actor_id: user_id,
      actor_role: role,
      subject_type: 'breach_event',
      subject_id: breach.id,
      payload: { recipient_count: insertedNotifications?.length ?? 0, evidence_item_id: evidenceItem?.id ?? null },
    });

    return new Response(JSON.stringify({
      success: true,
      breach: updatedBreach,
      notifications: insertedNotifications,
      evidence_item_id: evidenceItem?.id ?? null,
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    const status = error instanceof UnauthorizedError ? 401 : 400;
    return new Response(JSON.stringify({ error: error.message }), {
      status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
