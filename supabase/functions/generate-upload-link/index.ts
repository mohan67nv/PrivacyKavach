// Generate Upload Link Edge Function
// Creates shareable upload links for non-Kavach app clients

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { sendFCMNotification } from '../_shared/fcm.ts'
import { requireAuth, UnauthorizedError } from '../_shared/auth.ts'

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
    // Onboarding/signature portal, as opposed to the default plain-upload
    // portal -- see docs/archive/working_diagram.md for the original design.
    portalType?: 'upload' | 'onboard'
    requiresSignature?: boolean
    requiredDocs?: string[]
}

const VALID_DOCUMENT_TYPES = [
    'aadhaar', 'pan', 'passport', 'voter_id', 'driving_license',
    'bank_statement', 'medical_report', 'bulk_pii_list', 'other',
]

serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { authClient: supabaseClient, user_id, tenant_id } = await requireAuth(req)

        // Get user profile to check permissions
        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('user_type, full_name')
            .eq('id', user_id)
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

        const portalType = body.portalType === 'onboard' ? 'onboard' : 'upload'
        const requiresSignature = portalType === 'onboard' ? !!body.requiresSignature : false
        const requiredDocs = portalType === 'onboard' && Array.isArray(body.requiredDocs)
            ? body.requiredDocs.filter((d) => VALID_DOCUMENT_TYPES.includes(d))
            : []

        // Generate unique link code
        const linkCode = generateLinkCode(body.clientName)

        // Default consent text based on purpose
        const defaultConsentText = getDefaultConsentText(body.purposeCode, body.clientName)

        // Calculate expiry date
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + (body.expiresInDays || 7))

        const fullUrl = `https://kavach.in/${portalType === 'onboard' ? 'onboard' : 'u'}/${linkCode}`

        // Create upload link record
        const { data: linkData, error: insertError } = await supabaseClient
            .from('upload_links')
            .insert({
                link_code: linkCode,
                full_url: fullUrl,
                created_by: user_id,
                tenant_id,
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
                portal_type: portalType,
                requires_signature: requiresSignature,
                required_docs: requiredDocs,
            })
            .select()
            .single()

        if (insertError) {
            console.error('Insert error:', insertError)
            throw new Error('Failed to create upload link')
        }

        // Log to audit ledger via the real log_to_audit_ledger() RPC (see
        // note on the removed local helper below -- this function used to
        // hand-roll its own hash chain without scoping the "previous hash"
        // lookup by tenant_id, which could corrupt/cross-pollinate the
        // chain across tenants under concurrent link creation).
        const { error: auditError } = await supabaseClient.rpc('log_to_audit_ledger', {
            p_actor_id: user_id,
            p_actor_type: profile.user_type,
            p_action_type: 'CLIENT_ADDED',
            p_target_type: 'consent',
            p_target_id: null,
            p_target_phone: normalizedPhone,
            p_target_metadata: { link_code: linkCode, purpose: body.purposeCode },
            p_tenant_id: tenant_id,
        })
        if (auditError) {
            console.error('log_to_audit_ledger failed:', auditError)
        }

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
                fullUrl,
                expiresAt: expiresAt.toISOString(),
                maxUploads: body.maxUploads || 10,
                portalType,
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error) {
        console.error('Error:', error)
        const status = error instanceof UnauthorizedError ? 401 : 400
        return new Response(
            JSON.stringify({ error: error.message }),
            { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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
 * Send notification to client about upload link
 */
async function sendLinkNotification(phone: string, linkCode: string, clientName: string) {
    // Would integrate with WhatsApp/SMS API
    console.log(`Sending link notification to ${phone}: ${linkCode}`)
}

