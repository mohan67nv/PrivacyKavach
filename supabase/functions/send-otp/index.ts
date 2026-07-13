import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { createLogger } from "../_shared/logger.ts"
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts"
import { parseJsonBody, ValidationError, validationErrorResponse } from "../_shared/validation.ts"
import { sendOtpSchema } from "../_shared/schemas.ts"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    const logger = createLogger(req)
    const ipAddress = req.headers.get('x-forwarded-for') || '127.0.0.1'

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL')!
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        const supabase = createClient(supabaseUrl, supabaseKey)

        // Rate limit by IP: at most 5 OTP sends per 10 minutes.
        const rateLimiter = new PostgresRateLimiter(supabase, logger)
        const isAllowed = await rateLimiter.checkLimit(ipAddress, 'send-otp', 5, 600)
        if (!isAllowed) {
            return new Response(JSON.stringify({ error: 'Too many OTP requests. Please try again later.' }), {
                status: 429,
                headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' }
            })
        }

        const { phone } = await parseJsonBody(req, sendOtpSchema)

        // Format phone number - remove + and ensure 91 prefix for India
        let formattedPhone = phone.replace(/\+/g, '').replace(/\s/g, '')
        if (!formattedPhone.startsWith('91')) {
            formattedPhone = '91' + formattedPhone
        }

        // Also rate limit by phone number: at most 5 sends per 10 minutes, independent
        // of IP, so an attacker rotating IPs can't spam one victim's phone.
        const phoneAllowed = await rateLimiter.checkLimit(formattedPhone, 'send-otp-phone', 5, 600)
        if (!phoneAllowed) {
            return new Response(JSON.stringify({ error: 'Too many OTP requests for this number. Please try again later.' }), {
                status: 429,
                headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' }
            })
        }

        // Get 2Factor API key from environment
        const apiKey = Deno.env.get('TWOFACTOR_API_KEY')
        if (!apiKey) {
            console.error('TWOFACTOR_API_KEY not configured')
            return new Response(
                JSON.stringify({ error: 'SMS service not configured' }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // 2Factor.in SMS OTP API - Using standard AUTOGEN
        // AUTOGEN sends SMS and returns only session ID (no OTP in response)
        // AUTOGEN2 returns OTP for debugging but might have compatibility issues
        const url = `https://2factor.in/API/V1/${apiKey}/SMS/${formattedPhone}/AUTOGEN`

        console.log(`Sending SMS OTP to ${formattedPhone} via 2Factor`)

        const response = await fetch(url)
        const data = await response.json()

        if (data.Status === 'Success') {
            // Store OTP session in database for verification. Reset attempts on
            // every fresh send so a new code always gets a full attempt budget.
            const { error: dbError } = await supabase
                .from('otp_sessions')
                .upsert({
                    phone: formattedPhone,
                    session_id: data.Details,
                    attempts: 0,
                    created_at: new Date().toISOString(),
                    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 min expiry
                }, { onConflict: 'phone' })

            if (dbError) {
                console.error('DB error storing session:', dbError)
            }

            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'OTP sent successfully via SMS',
                    sessionId: data.Details
                }),
                { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        } else {
            console.error('2Factor error:', data)
            return new Response(
                JSON.stringify({ error: data.Details || 'Failed to send OTP' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

    } catch (error) {
        if (error instanceof ValidationError) {
            return validationErrorResponse(error, corsHeaders)
        }
        console.error('Error:', error)
        return new Response(
            JSON.stringify({ error: 'Internal server error' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
