import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { createLogger } from "../_shared/logger.ts"
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts"
import { parseJsonBody, ValidationError, validationErrorResponse } from "../_shared/validation.ts"
import { verifyOtpSchema } from "../_shared/schemas.ts"
import { extractIndianNationalNumber } from "../_shared/phone.ts"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const MAX_ATTEMPTS = 3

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

        const rateLimiter = new PostgresRateLimiter(supabase, logger)
        const isAllowed = await rateLimiter.checkLimit(ipAddress, 'verify-otp', 10, 600)
        if (!isAllowed) {
            return new Response(JSON.stringify({ error: 'Too many attempts. Please try again later.' }), {
                status: 429,
                headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' }
            })
        }

        const { phone, otp, sessionId } = await parseJsonBody(req, verifyOtpSchema)

        // Same national-number extraction as send-otp -- must stay consistent
        // so the otp_sessions/profiles lookups below use the same key that
        // send-otp stored them under.
        const nationalNumber = extractIndianNationalNumber(phone)
        if (!nationalNumber) {
            return new Response(
                JSON.stringify({ error: 'Enter a valid 10-digit mobile number.' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }
        const formattedPhone = '91' + nationalNumber

        // Get 2Factor API key
        const apiKey = Deno.env.get('TWOFACTOR_API_KEY')
        if (!apiKey) {
            return new Response(
                JSON.stringify({ error: 'SMS service not configured' }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Look up the stored session (also carries attempt count for lockout).
        const { data: storedSession } = await supabase
            .from('otp_sessions')
            .select('session_id, attempts')
            .eq('phone', formattedPhone)
            .gte('expires_at', new Date().toISOString())
            .single()

        const verifySessionId = sessionId || storedSession?.session_id

        if (!verifySessionId) {
            return new Response(
                JSON.stringify({ error: 'OTP expired or not found. Please request a new OTP.' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Brute-force lockout: max 3 attempts per OTP, matching verify-rights-request.
        if ((storedSession?.attempts ?? 0) >= MAX_ATTEMPTS) {
            await supabase.from('otp_sessions').delete().eq('phone', formattedPhone)
            return new Response(
                JSON.stringify({ error: 'Maximum attempts exceeded. Please request a new OTP.' }),
                { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Verify OTP with 2Factor
        const url = `https://2factor.in/API/V1/${apiKey}/SMS/VERIFY/${verifySessionId}/${otp}`
        const response = await fetch(url)
        const data = await response.json()

        if (data.Status === 'Success' && data.Details === 'OTP Matched') {
            // Clean up session
            await supabase
                .from('otp_sessions')
                .delete()
                .eq('phone', formattedPhone)

            // Every phone-authenticated user gets a synthetic bridging email. This
            // lets us use Supabase's well-documented admin.generateLink() to hand
            // the client a real, redeemable token -- there is no public Admin API
            // for minting a session directly from a phone number.
            const bridgingEmail = `${formattedPhone}@phone.kavach.app`

            // Create or sign in user with Supabase Auth
            // First check if user exists
            const { data: existingUser } = await supabase
                .from('profiles')
                .select('id')
                .eq('phone', '+' + formattedPhone)
                .single()

            let userId: string
            let isNewUser = false

            if (existingUser) {
                userId = existingUser.id
                // Older accounts may predate the bridging-email pattern; ensure it's set.
                await supabase.auth.admin.updateUserById(userId, {
                    email: bridgingEmail,
                    email_confirm: true,
                })
            } else {
                // Create new user with admin API
                const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
                    phone: '+' + formattedPhone,
                    phone_confirm: true,
                    email: bridgingEmail,
                    email_confirm: true,
                })

                if (createError) {
                    console.error('Error creating user:', createError)
                    return new Response(
                        JSON.stringify({ error: 'Failed to create user account' }),
                        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }

                userId = newUser.user.id
                isNewUser = true

                // Create a bare placeholder profile. 'individual' is not a valid
                // user_role enum value (this insert would have failed for every new
                // user) -- default to 'solo_owner'; complete-registration overwrites
                // this with the real role once the user picks one and creates a tenant.
                const { error: profileInsertError } = await supabase.from('profiles').insert({
                    id: userId,
                    phone: '+' + formattedPhone,
                    role: 'solo_owner',
                    created_at: new Date().toISOString(),
                })

                if (profileInsertError) {
                    // Without this check, a failed insert here leaves a confirmed
                    // auth.users row with no profile -- permanently orphaned, since
                    // any retry finds no existing profile, tries to create the auth
                    // user again, and fails on the now-taken bridging email/phone.
                    console.error('Error creating profile:', profileInsertError)
                    await supabase.auth.admin.deleteUser(userId)
                    return new Response(
                        JSON.stringify({ error: 'Failed to create user account' }),
                        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }
            }

            // Generate a redeemable token the client can exchange for a real session.
            const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
                type: 'magiclink',
                email: bridgingEmail,
            })

            if (linkError || !linkData?.properties?.hashed_token) {
                console.error('Error generating session token:', linkError)
                return new Response(
                    JSON.stringify({ error: 'Failed to create session' }),
                    { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            return new Response(
                JSON.stringify({
                    success: true,
                    verified: true,
                    isNewUser,
                    userId,
                    email: bridgingEmail,
                    tokenHash: linkData.properties.hashed_token,
                }),
                { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        } else {
            // Wrong OTP: count the attempt against the lockout budget.
            await supabase
                .from('otp_sessions')
                .update({ attempts: (storedSession?.attempts ?? 0) + 1 })
                .eq('phone', formattedPhone)

            return new Response(
                JSON.stringify({
                    success: false,
                    verified: false,
                    error: 'Invalid OTP'
                }),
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
