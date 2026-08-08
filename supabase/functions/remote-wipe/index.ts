// Remote Wipe Edge Function
// Triggers and manages remote wipe of device data for departing staff

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendFCMNotification } from '../_shared/fcm.ts'
import { requireAuth, UnauthorizedError } from '../_shared/auth.ts'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { authClient: supabaseClient, user_id, tenant_id } = await requireAuth(req)

        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('user_type')
            .eq('id', user_id)
            .single()

        if (!profile || profile.user_type !== 'ca') {
            throw new Error('Only CA can trigger remote wipe')
        }

        const body = await req.json()
        const { staffId, reason } = body

        if (!staffId) {
            throw new Error('Missing staffId')
        }

        // Verify staff belongs to this CA
        const { data: staffProfile } = await supabaseAdmin
            .from('profiles')
            .select('id, tenant_id, parent_ca_id, fcm_token, full_name, device_id')
            .eq('id', staffId)
            .single()

        if (!staffProfile) {
            throw new Error('Staff not found')
        }

        if (staffProfile.parent_ca_id !== user_id || staffProfile.tenant_id !== tenant_id) {
            throw new Error('Staff does not belong to this CA')
        }

        // Set remote wipe flag
        await supabaseAdmin
            .from('profiles')
            .update({
                remote_wipe_pending: true,
            })
            .eq('id', staffId)

        // Log to audit ledger
        const { error: auditError } = await supabaseAdmin.rpc('log_to_audit_ledger', {
            p_actor_id: user_id,
            p_actor_type: 'ca',
            p_action_type: 'REMOTE_WIPE_TRIGGERED',
            p_target_type: 'profile',
            p_target_id: staffId,
            p_target_phone: null,
            p_target_metadata: {
                staff_name: staffProfile.full_name,
                reason: reason || 'Staff departure',
            },
            p_tenant_id: tenant_id,
        })
        if (auditError) throw new Error(`Audit logging failed: ${auditError.message}`)

        // Send FCM push notification to trigger immediate wipe
        if (staffProfile.fcm_token) {
            // Flat type/action fields (not nested under `data`) -- matches
            // the flat-fields convention _shared/fcm.ts's FCMPayload uses,
            // and how the mobile app's FCM listener reads message.data['type']
            // for the push-login flow. Not currently load-bearing here: the
            // actual wipe trigger is the polled remote_wipe_pending flag on
            // profiles (see kavach_app/lib/core/services/remote_wipe_service.dart),
            // this push is only a best-effort "wake up sooner" nudge.
            await sendFCMNotification(staffProfile.fcm_token, {
                title: 'Security Action Required',
                body: 'Your device data is being remotely cleared.',
                type: 'remote_wipe',
                action: 'execute',
            })
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Remote wipe triggered for ${staffProfile.full_name}`,
                staffId,
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error) {
        console.error('Error:', error)
        const status = error instanceof UnauthorizedError ? 401 : 400
        return new Response(
            JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
            { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})

