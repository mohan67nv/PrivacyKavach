import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const now = new Date().toISOString();
        let totalOverdue = 0;

        // 1. Process Rights Requests
        const { data: overdueRights, error: rightsErr } = await supabase
            .from('rights_requests')
            .select('id, tenant_id')
            .lt('due_at', now)
            .not('status', 'in', '("completed", "rejected", "overdue")');

        if (rightsErr) throw rightsErr;

        if (overdueRights && overdueRights.length > 0) {
            const ids = overdueRights.map(r => r.id);
            await supabase
                .from('rights_requests')
                .update({ status: 'overdue', updated_at: now })
                .in('id', ids);
            
            // Log SLA breaches to the immutable ledger
            for (const req of overdueRights) {
                const { error: ledgerErr } = await supabase.rpc('log_to_audit_ledger', {
                    p_actor_id: null,
                    p_actor_type: 'system',
                    p_action_type: 'SLA_BREACH',
                    p_target_type: 'rights_request',
                    p_target_id: req.id,
                    p_target_phone: null,
                    p_tenant_id: req.tenant_id,
                    p_purpose_code: 'COMPLIANCE',
                    p_purpose_description: 'Rights request breached DPDP 72-hour SLA'
                });
                if (ledgerErr) console.error('Failed to log SLA_BREACH audit entry for rights_request', req.id, ledgerErr);
            }
            totalOverdue += ids.length;
        }

        // 2. Process Grievance Tickets
        const { data: overdueGrievances, error: grievanceErr } = await supabase
            .from('grievance_tickets')
            .select('id, tenant_id')
            .lt('due_at', now)
            .not('status', 'in', '("RESOLVED", "CLOSED", "OVERDUE")');
        
        if (grievanceErr) throw grievanceErr;

        if (overdueGrievances && overdueGrievances.length > 0) {
            const ids = overdueGrievances.map(r => r.id);
            await supabase
                .from('grievance_tickets')
                .update({ status: 'OVERDUE', updated_at: now })
                .in('id', ids);
            
            // Log SLA breaches to the immutable ledger
            for (const req of overdueGrievances) {
                const { error: ledgerErr } = await supabase.rpc('log_to_audit_ledger', {
                    p_actor_id: null,
                    p_actor_type: 'system',
                    p_action_type: 'SLA_BREACH',
                    p_target_type: 'grievance_ticket',
                    p_target_id: req.id,
                    p_target_phone: null,
                    p_tenant_id: req.tenant_id,
                    p_purpose_code: 'COMPLIANCE',
                    p_purpose_description: 'Grievance ticket breached DPDP 30-day SLA'
                });
                if (ledgerErr) console.error('Failed to log SLA_BREACH audit entry for grievance_ticket', req.id, ledgerErr);
            }
            totalOverdue += ids.length;
        }

        // 3. Process Breach Notification Deadlines (DPDP S8(6))
        // breach_events has no 'overdue' status of its own (detected/assessing/
        // notified/closed are all deliberate human transitions) -- this only
        // logs an escalation signal to the ledger, it never force-changes status.
        const { data: overdueBreaches, error: breachErr } = await supabase
            .from('breach_events')
            .select('id, tenant_id')
            .lt('notification_deadline', now)
            .in('status', ['detected', 'assessing']);

        if (breachErr) throw breachErr;

        if (overdueBreaches && overdueBreaches.length > 0) {
            for (const breach of overdueBreaches) {
                const { error: ledgerErr } = await supabase.rpc('log_to_audit_ledger', {
                    p_actor_id: null,
                    p_actor_type: 'system',
                    p_action_type: 'SLA_BREACH',
                    p_target_type: 'breach_event',
                    p_target_id: breach.id,
                    p_target_phone: null,
                    p_tenant_id: breach.tenant_id,
                    p_purpose_code: 'COMPLIANCE',
                    p_purpose_description: 'Breach notification deadline (DPDP S8(6)) passed without notifying affected parties'
                });
                if (ledgerErr) console.error('Failed to log SLA_BREACH audit entry for breach_event', breach.id, ledgerErr);
            }
            totalOverdue += overdueBreaches.length;
        }

        console.log(`[SLA Checker] Processed ${totalOverdue} overdue items.`);

        return new Response(JSON.stringify({ success: true, overdue_processed: totalOverdue }), {
            status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });

    } catch (error: any) {
        console.error("Error in check-sla-deadlines:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    }
});
