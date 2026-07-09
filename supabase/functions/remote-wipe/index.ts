// Remote Wipe Edge Function
// Triggers and manages remote wipe of device data for departing staff

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendFCMNotification } from '../_shared/fcm.ts'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // Verify CA user
        const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
        if (authError || !user) {
            throw new Error('Unauthorized')
        }

        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('id, user_type, tenant_id')
            .eq('id', user.id)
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
            .select('id, parent_ca_id, fcm_token, full_name, device_id')
            .eq('id', staffId)
            .single()

        if (!staffProfile) {
            throw new Error('Staff not found')
        }

        if (staffProfile.parent_ca_id !== user.id) {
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
        await logToAuditLedger(supabaseAdmin, {
            actorId: user.id,
            actorType: 'ca',
            actionType: 'REMOTE_WIPE_TRIGGERED',
            tenantId: profile.tenant_id,
            targetId: staffId,
            targetMetadata: {
                staff_name: staffProfile.full_name,
                reason: reason || 'Staff departure',
            },
        })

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
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})

/**
 * Log to audit ledger with hash chain
 */
async function logToAuditLedger(supabase: any, params: any) {
    const { data: lastLog } = await supabase
        .from('audit_ledger')
        .select('current_hash')
        .order('sequence_number', { ascending: false })
        .limit(1)
        .single()

    const previousHash = lastLog?.current_hash || 'GENESIS_BLOCK'

    const hashData = JSON.stringify({
        actor_id: params.actorId,
        action_type: params.actionType,
        timestamp: new Date().toISOString(),
        previous_hash: previousHash,
    })

    const encoder = new TextEncoder()
    const data = encoder.encode(hashData)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const currentHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

    await supabase.from('audit_ledger').insert({
        actor_id: params.actorId,
        actor_type: params.actorType,
        action_type: params.actionType,
        device_type: 'web_portal',
        timestamp: new Date().toISOString(),
        target_type: 'profile',
        target_id: params.targetId,
        target_metadata: params.targetMetadata,
        previous_hash: previousHash,
        current_hash: currentHash,
        tenant_id: params.tenantId,
        action_status: 'success',
    })
}

