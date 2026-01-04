// 2FA Challenge Edge Function
// Creates and manages 2FA challenges for Kavach app authentication

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreateChallengeRequest {
    userId: string
    sessionType: 'web_login' | 'document_access' | 'document_download' | 'bulk_export' | 'deletion_approval' | 'staff_management' | 'settings_change'
    contextTitle: string
    contextDescription?: string
    contextMetadata?: Record<string, any>
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    const url = new URL(req.url)
    const action = url.pathname.split('/').pop()

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        if (action === 'create' || req.method === 'POST') {
            return await createChallenge(req, supabase)
        } else if (action === 'check-status') {
            return await checkStatus(req, supabase)
        } else if (action === 'approve') {
            return await approveChallenge(req, supabase)
        } else if (action === 'deny') {
            return await denyChallenge(req, supabase)
        }

        return new Response(
            JSON.stringify({ error: 'Unknown action' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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
 * Create a new 2FA challenge
 */
async function createChallenge(req: Request, supabase: any) {
    const body: CreateChallengeRequest = await req.json()

    // Validate user exists and has authenticator enabled
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, fcm_token, authenticator_enabled, full_name')
        .eq('id', body.userId)
        .single()

    if (profileError || !profile) {
        throw new Error('User not found')
    }

    if (!profile.authenticator_enabled) {
        throw new Error('2FA not enabled for this user')
    }

    if (!profile.fcm_token) {
        throw new Error('No FCM token registered for this user')
    }

    // Generate challenge token
    const challengeToken = generateToken(32)
    const expiresAt = new Date(Date.now() + 60000) // 60 seconds

    // Create challenge record
    const { data: challenge, error: insertError } = await supabase
        .from('authenticator_sessions')
        .insert({
            user_id: body.userId,
            session_type: body.sessionType,
            challenge_token: challengeToken,
            challenge_expires_at: expiresAt.toISOString(),
            context_title: body.contextTitle,
            context_description: body.contextDescription,
            context_metadata: body.contextMetadata,
            status: 'pending',
        })
        .select()
        .single()

    if (insertError) {
        console.error('Insert error:', insertError)
        throw new Error('Failed to create challenge')
    }

    // Send FCM push notification
    await sendFCMNotification(profile.fcm_token, {
        title: body.contextTitle,
        body: body.contextDescription || 'Approve this action in your Kavach app',
        data: {
            type: '2fa_challenge',
            challenge_token: challengeToken,
            session_type: body.sessionType,
            title: body.contextTitle,
            description: body.contextDescription,
            context: body.contextMetadata,
        },
    })

    return new Response(
        JSON.stringify({
            success: true,
            challengeId: challenge.id,
            challengeToken,
            expiresAt: expiresAt.toISOString(),
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

/**
 * Check challenge status (polling endpoint)
 */
async function checkStatus(req: Request, supabase: any) {
    const url = new URL(req.url)
    const challengeId = url.searchParams.get('challengeId')

    if (!challengeId) {
        throw new Error('Missing challengeId')
    }

    const { data: challenge, error } = await supabase
        .from('authenticator_sessions')
        .select('status, approved_at, biometric_type, access_token')
        .eq('id', challengeId)
        .single()

    if (error || !challenge) {
        throw new Error('Challenge not found')
    }

    return new Response(
        JSON.stringify({
            status: challenge.status,
            approvedAt: challenge.approved_at,
            biometricType: challenge.biometric_type,
            accessToken: challenge.status === 'approved' ? challenge.access_token : null,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

/**
 * Approve a challenge (called from mobile app)
 */
async function approveChallenge(req: Request, supabase: any) {
    const body = await req.json()
    const { challengeToken, deviceId, biometricType } = body

    if (!challengeToken) {
        throw new Error('Missing challengeToken')
    }

    // Verify challenge exists and is pending
    const { data: challenge, error: findError } = await supabase
        .from('authenticator_sessions')
        .select('*')
        .eq('challenge_token', challengeToken)
        .eq('status', 'pending')
        .single()

    if (findError || !challenge) {
        throw new Error('Challenge not found or already processed')
    }

    // Check if expired
    if (new Date(challenge.challenge_expires_at) < new Date()) {
        await supabase
            .from('authenticator_sessions')
            .update({ status: 'expired' })
            .eq('id', challenge.id)
        throw new Error('Challenge has expired')
    }

    // Generate access token for web session
    const accessToken = generateToken(64)
    const accessTokenExpiresAt = new Date(Date.now() + 3600000) // 1 hour

    // Update challenge
    const { error: updateError } = await supabase
        .from('authenticator_sessions')
        .update({
            status: 'approved',
            approved_at: new Date().toISOString(),
            approved_device_id: deviceId,
            biometric_type: biometricType,
            access_token: accessToken,
            access_token_expires_at: accessTokenExpiresAt.toISOString(),
        })
        .eq('id', challenge.id)

    if (updateError) {
        throw new Error('Failed to approve challenge')
    }

    return new Response(
        JSON.stringify({
            success: true,
            message: 'Challenge approved',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

/**
 * Deny a challenge (called from mobile app)
 */
async function denyChallenge(req: Request, supabase: any) {
    const body = await req.json()
    const { challengeToken } = body

    if (!challengeToken) {
        throw new Error('Missing challengeToken')
    }

    await supabase
        .from('authenticator_sessions')
        .update({ status: 'denied' })
        .eq('challenge_token', challengeToken)
        .eq('status', 'pending')

    return new Response(
        JSON.stringify({
            success: true,
            message: 'Challenge denied',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

/**
 * Generate random token
 */
function generateToken(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    const randomValues = new Uint8Array(length)
    crypto.getRandomValues(randomValues)
    for (let i = 0; i < length; i++) {
        result += chars[randomValues[i] % chars.length]
    }
    return result
}

/**
 * Send FCM push notification
 */
async function sendFCMNotification(fcmToken: string, payload: {
    title: string
    body: string
    data: Record<string, any>
}) {
    const fcmServerKey = Deno.env.get('FCM_SERVER_KEY')
    if (!fcmServerKey) {
        console.log('FCM_SERVER_KEY not configured, skipping push')
        return
    }

    try {
        const response = await fetch('https://fcm.googleapis.com/fcm/send', {
            method: 'POST',
            headers: {
                'Authorization': `key=${fcmServerKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                to: fcmToken,
                notification: {
                    title: payload.title,
                    body: payload.body,
                    sound: 'default',
                    priority: 'high',
                },
                data: payload.data,
                priority: 'high',
                time_to_live: 60,
            }),
        })

        const result = await response.json()
        console.log('FCM response:', result)
    } catch (error) {
        console.error('FCM error:', error)
    }
}
