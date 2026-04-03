// Generate Upload Link Edge Function
// Creates shareable upload links for non-Kavach app clients

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface GenerateLinkRequest {
    clientName: string
    clientPhone: string
    clientEmail?: string
    clientGstin?: string
    purposeCode: string
    purposeDescription?: string
    expiresInDays?: number
    maxUploads?: number
    consentText?: string
}

serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // Get Supabase client with user's JWT
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        // Verify user is authenticated
        const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
        if (authError || !user) {
            throw new Error('Unauthorized')
        }

        // Get user profile to check permissions
        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('id, tenant_id, user_type, full_name')
            .eq('id', user.id)
            .single()

        if (!profile) {
            throw new Error('Profile not found')
        }

        // Only CA and staff (admin role) can create upload links
        if (!['ca', 'staff'].includes(profile.user_type)) {
            throw new Error('Only CA or staff can create upload links')
        }

        // Parse request body
        const body: GenerateLinkRequest = await req.json()

        // Validate required fields
        if (!body.clientName || !body.clientPhone || !body.purposeCode) {
            throw new Error('Missing required fields: clientName, clientPhone, purposeCode')
        }

        // Normalize phone number
        const normalizedPhone = normalizePhone(body.clientPhone)
        if (!normalizedPhone) {
            throw new Error('Invalid phone number format')
        }

        // Generate unique link code
        const linkCode = generateLinkCode(body.clientName)

        // Default consent text based on purpose
        const defaultConsentText = getDefaultConsentText(body.purposeCode, body.clientName)

        // Calculate expiry date
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + (body.expiresInDays || 7))

        // Create upload link record
        const { data: linkData, error: insertError } = await supabaseClient
            .from('upload_links')
            .insert({
                link_code: linkCode,
                full_url: `https://kavach.in/u/${linkCode}`,
                created_by: user.id,
                tenant_id: profile.tenant_id,
                client_name: body.clientName,
                client_phone: normalizedPhone,
                client_email: body.clientEmail,
                client_gstin: body.clientGstin,
                purpose_code: body.purposeCode,
                purpose_description: body.purposeDescription,
                expires_at: expiresAt.toISOString(),
                max_uploads: body.maxUploads || 10,
                consent_text: body.consentText || defaultConsentText,
                status: 'active',
            })
            .select()
            .single()

        if (insertError) {
            console.error('Insert error:', insertError)
            throw new Error('Failed to create upload link')
        }

        // Log to audit ledger
        await logToAuditLedger(supabaseClient, {
            actorId: user.id,
            actorType: profile.user_type,
            actionType: 'CLIENT_ADDED',
            tenantId: profile.tenant_id,
            targetPhone: normalizedPhone,
            targetMetadata: {
                link_code: linkCode,
                purpose: body.purposeCode,
            },
        })

        // Check if there is an active profile with this phone number and has Surety app installed
        const { data: clientProfile } = await supabaseClient
            .from('profiles')
            .select('id, fcm_token, has_kavach_app')
            .eq('phone', normalizedPhone)
            .eq('is_active', true)
            .maybeSingle();

        const hasApp = clientProfile?.has_kavach_app && clientProfile?.fcm_token;

        if (hasApp && clientProfile?.fcm_token) {
            // Scenario A: User has the Surety app
            const senderName = profile?.full_name || 'Your agent';
            await sendFCMNotification(clientProfile.fcm_token, {
                title: 'Secure Upload Request',
                body: `${senderName} requested you to upload documents. Tap to open Surety.`,
                link_code: linkCode,
            });
        } else {
            // Scenario B: User does NOT have the Surety app
            if (Deno.env.get('SEND_LINK_NOTIFICATION') === 'true') {
                await sendLinkNotification(normalizedPhone, linkCode, body.clientName)
            }
        }

        return new Response(
            JSON.stringify({
                success: true,
                linkCode,
                fullUrl: `https://kavach.in/u/${linkCode}`,
                expiresAt: expiresAt.toISOString(),
                maxUploads: body.maxUploads || 10,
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
 * Generate a human-readable link code
 */
function generateLinkCode(clientName: string): string {
    const slug = clientName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 20)

    const year = new Date().getFullYear()
    const random = Math.random().toString(36).substring(2, 8)

    return `${slug}-${year}-${random}`
}

/**
 * Normalize phone number to +91XXXXXXXXXX format
 */
function normalizePhone(phone: string): string | null {
    const digits = phone.replace(/\D/g, '')

    if (digits.length === 10 && digits[0] >= '6') {
        return `+91${digits}`
    } else if (digits.length === 12 && digits.startsWith('91')) {
        return `+${digits}`
    } else if (digits.length === 11 && digits.startsWith('0')) {
        return `+91${digits.substring(1)}`
    }

    return null
}

/**
 * Get default consent text based on purpose
 */
function getDefaultConsentText(purposeCode: string, clientName: string): string {
    const texts: Record<string, string> = {
        'GST_FILING': `I, ${clientName}, hereby consent to the collection and processing of my documents for GST filing purposes. This data will be securely stored and processed in compliance with DPDP Act 2023.`,
        'INCOME_TAX': `I, ${clientName}, hereby consent to the collection and processing of my documents for Income Tax return filing. This data will be handled as per DPDP Act 2023.`,
        'TDS_RETURN': `I, ${clientName}, consent to the processing of my documents for TDS return purposes under DPDP Act 2023.`,
        'AUDIT': `I, ${clientName}, consent to the collection of documents for audit purposes in compliance with DPDP Act 2023.`,
    }

    return texts[purposeCode] || `I, ${clientName}, consent to the collection and processing of my documents for ${purposeCode} purposes under DPDP Act 2023.`
}

/**
 * Log action to audit ledger
 */
async function logToAuditLedger(
    supabase: any,
    params: {
        actorId: string
        actorType: string
        actionType: string
        tenantId: string
        targetPhone?: string
        targetMetadata?: Record<string, any>
    }
) {
    // Get previous hash
    const { data: lastLog } = await supabase
        .from('audit_ledger')
        .select('current_hash')
        .order('sequence_number', { ascending: false })
        .limit(1)
        .single()

    const previousHash = lastLog?.current_hash || 'GENESIS_BLOCK'

    // Calculate current hash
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
        target_type: 'consent',
        target_phone: params.targetPhone,
        target_metadata: params.targetMetadata,
        previous_hash: previousHash,
        current_hash: currentHash,
        tenant_id: params.tenantId,
        action_status: 'success',
    })
}

/**
 * Send notification to client about upload link
 */
async function sendLinkNotification(phone: string, linkCode: string, clientName: string) {
    // Would integrate with WhatsApp/SMS API
    console.log(`Sending link notification to ${phone}: ${linkCode}`)
}

/**
 * Send FCM push notification (Scenario A)
 */
async function sendFCMNotification(fcmToken: string, payload: { title: string; body: string; [key: string]: string }) {
    const fcmServerKey = Deno.env.get('FCM_SERVER_KEY')
    if (!fcmServerKey) {
        console.log('FCM_SERVER_KEY not configured, skipping push')
        return { success: false, error: 'FCM not configured' }
    }

    try {
        const response = await fetch('https://fcm.googleapis.com/fcm/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `key=${fcmServerKey}`,
            },
            body: JSON.stringify({
                to: fcmToken,
                notification: {
                    title: payload.title,
                    body: payload.body,
                    sound: 'default',
                },
                data: payload,
            }),
        });

        const result = await response.json();
        console.log('FCM response:', result);
        return { success: response.ok, result };
    } catch (error) {
        console.error('FCM error:', error);
        return { success: false, error: String(error) };
    }
}
