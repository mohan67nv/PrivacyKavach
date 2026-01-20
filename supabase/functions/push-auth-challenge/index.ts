/**
 * Push Auth Challenge - Edge Function for Web Portal Login Authentication
 * 
 * This function implements Google-style push authentication:
 * 1. Portal calls this function when user tries to login
 * 2. Function checks if user has Kavach app with push auth enabled
 * 3. Creates challenge record and sends FCM push to user's device
 * 4. Portal polls the challenge status until approved/denied/expired
 * 5. On approval, portal completes the login flow
 * 
 * Endpoints:
 * - POST /initiate - Create new auth challenge
 * - GET /status/:token - Check challenge status
 * - POST /fallback-otp - Send OTP as fallback
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface InitiateRequest {
    email?: string
    phone?: string
    deviceInfo: string
    ipAddress?: string
    location?: string
}

interface ChallengeStatus {
    token: string
    status: 'pending' | 'approved' | 'denied' | 'expired'
    createdAt: string
    expiresAt: string
    userId?: string
    biometricType?: string
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    const url = new URL(req.url)
    const pathParts = url.pathname.split('/').filter(Boolean)
    const action = pathParts[pathParts.length - 1]

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        if (action === 'initiate' && req.method === 'POST') {
            return await initiateChallenge(req, supabase)
        } else if (action === 'status' && req.method === 'GET') {
            const token = url.searchParams.get('token')
            if (!token) {
                throw new Error('Token required')
            }
            return await getStatus(token, supabase)
        } else if (action === 'fallback-otp' && req.method === 'POST') {
            return await sendFallbackOTP(req, supabase)
        } else if (action === 'can-use-push' && req.method === 'POST') {
            return await canUsePushAuth(req, supabase)
        }

        return new Response(
            JSON.stringify({ error: 'Unknown action', action }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error) {
        console.error('Push Auth Error:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})

/**
 * Check if user can use push authentication
 */
async function canUsePushAuth(req: Request, supabase: any) {
    const { email, phone } = await req.json()

    // Find user by email or phone
    let query = supabase.from('profiles').select('id, fcm_token, authenticator_enabled, has_kavach_app')
    
    if (email) {
        query = query.eq('email', email)
    } else if (phone) {
        // Normalize phone number
        let normalizedPhone = phone.replace(/\s/g, '')
        if (!normalizedPhone.startsWith('+')) {
            normalizedPhone = normalizedPhone.startsWith('91') ? `+${normalizedPhone}` : `+91${normalizedPhone}`
        }
        query = query.eq('phone', normalizedPhone)
    } else {
        throw new Error('Email or phone required')
    }

    const { data: profile, error } = await query.maybeSingle()

    if (error || !profile) {
        return new Response(
            JSON.stringify({ 
                canUsePush: false, 
                reason: 'user_not_found',
                fallbackMethod: 'otp'
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }

    const canUsePush = profile.has_kavach_app && profile.authenticator_enabled && profile.fcm_token

    return new Response(
        JSON.stringify({
            canUsePush,
            reason: !canUsePush ? 
                (!profile.has_kavach_app ? 'no_app' : 
                 !profile.authenticator_enabled ? 'auth_disabled' : 'no_fcm_token') 
                : null,
            fallbackMethod: 'otp',
            userId: profile.id
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

/**
 * Initiate a new push auth challenge
 */
async function initiateChallenge(req: Request, supabase: any) {
    const body: InitiateRequest = await req.json()
    const { email, phone, deviceInfo, ipAddress, location } = body

    // Find user
    let query = supabase.from('profiles').select('id, fcm_token, authenticator_enabled, full_name, email, phone')
    
    if (email) {
        query = query.eq('email', email)
    } else if (phone) {
        let normalizedPhone = phone.replace(/\s/g, '')
        if (!normalizedPhone.startsWith('+')) {
            normalizedPhone = normalizedPhone.startsWith('91') ? `+${normalizedPhone}` : `+91${normalizedPhone}`
        }
        query = query.eq('phone', normalizedPhone)
    } else {
        throw new Error('Email or phone required')
    }

    const { data: profile, error: profileError } = await query.single()

    if (profileError || !profile) {
        throw new Error('User not found')
    }

    if (!profile.authenticator_enabled || !profile.fcm_token) {
        throw new Error('Push authentication not available for this user')
    }

    // Generate challenge token
    const challengeToken = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 60 * 1000) // 60 seconds

    // Create challenge record
    const { error: insertError } = await supabase
        .from('authenticator_sessions')
        .insert({
            challenge_token: challengeToken,
            user_id: profile.id,
            session_type: 'web_login',
            status: 'pending',
            context_title: 'Login Request',
            context_description: `${deviceInfo || 'A device'} is trying to sign in to your account`,
            context_metadata: {
                device_info: deviceInfo,
                ip_address: ipAddress,
                location: location,
            },
            expires_at: expiresAt.toISOString(),
        })

    if (insertError) {
        console.error('Insert error:', insertError)
        throw new Error('Failed to create challenge')
    }

    // Send FCM push notification
    const fcmResponse = await sendFCMNotification(profile.fcm_token, {
        type: 'push_auth_challenge',
        challenge_token: challengeToken,
        session_type: 'web_login',
        device_info: deviceInfo || 'Unknown device',
        location: location,
        ip_address: ipAddress,
        title: 'Login Approval Required',
        body: `${deviceInfo || 'A device'} is trying to sign in`,
    })

    if (!fcmResponse.success) {
        // Mark challenge as failed
        await supabase
            .from('authenticator_sessions')
            .update({ status: 'failed' })
            .eq('challenge_token', challengeToken)
        
        throw new Error('Failed to send push notification')
    }

    return new Response(
        JSON.stringify({
            success: true,
            challengeToken,
            expiresAt: expiresAt.toISOString(),
            expiresInSeconds: 60,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

/**
 * Get challenge status
 */
async function getStatus(token: string, supabase: any): Promise<Response> {
    const { data: challenge, error } = await supabase
        .from('authenticator_sessions')
        .select('*')
        .eq('challenge_token', token)
        .single()

    if (error || !challenge) {
        return new Response(
            JSON.stringify({ error: 'Challenge not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }

    // Check if expired
    const isExpired = new Date(challenge.expires_at) < new Date()
    const status = isExpired && challenge.status === 'pending' ? 'expired' : challenge.status

    const response: ChallengeStatus = {
        token: challenge.challenge_token,
        status,
        createdAt: challenge.created_at,
        expiresAt: challenge.expires_at,
        userId: challenge.status === 'approved' ? challenge.user_id : undefined,
        biometricType: challenge.biometric_type,
    }

    return new Response(
        JSON.stringify(response),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
}

/**
 * Send fallback OTP when push auth fails
 */
async function sendFallbackOTP(req: Request, supabase: any) {
    const { email, phone } = await req.json()

    // Use Supabase Auth to send OTP
    if (phone) {
        let normalizedPhone = phone.replace(/\s/g, '')
        if (!normalizedPhone.startsWith('+')) {
            normalizedPhone = normalizedPhone.startsWith('91') ? `+${normalizedPhone}` : `+91${normalizedPhone}`
        }

        const { error } = await supabase.auth.signInWithOtp({
            phone: normalizedPhone,
        })

        if (error) {
            throw new Error(`Failed to send OTP: ${error.message}`)
        }

        return new Response(
            JSON.stringify({ success: true, method: 'sms' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } else if (email) {
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                shouldCreateUser: false,
            }
        })

        if (error) {
            throw new Error(`Failed to send OTP: ${error.message}`)
        }

        return new Response(
            JSON.stringify({ success: true, method: 'email' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }

    throw new Error('Email or phone required')
}

/**
 * Send FCM push notification
 */
async function sendFCMNotification(fcmToken: string, data: Record<string, string>) {
    const fcmServerKey = Deno.env.get('FCM_SERVER_KEY')
    
    if (!fcmServerKey) {
        console.error('FCM_SERVER_KEY not configured')
        return { success: false, error: 'FCM not configured' }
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
                priority: 'high',
                data,
                notification: {
                    title: data.title || 'Authentication Required',
                    body: data.body || 'Tap to approve login request',
                    click_action: 'FLUTTER_NOTIFICATION_CLICK',
                    android_channel_id: 'kavach_auth',
                },
                android: {
                    priority: 'high',
                    ttl: '60s',
                },
                apns: {
                    headers: {
                        'apns-priority': '10',
                        'apns-expiration': '60',
                    },
                    payload: {
                        aps: {
                            'content-available': 1,
                            'interruption-level': 'time-sensitive',
                        },
                    },
                },
            }),
        })

        const result = await response.json()
        
        if (result.success === 1) {
            return { success: true }
        } else {
            console.error('FCM error:', result)
            return { success: false, error: result.results?.[0]?.error || 'Unknown error' }
        }
    } catch (error) {
        console.error('FCM request failed:', error)
        return { success: false, error: error.message }
    }
}
