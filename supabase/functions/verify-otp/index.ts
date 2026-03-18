import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { phone, otp, sessionId } = await req.json()

        if (!phone || !otp) {
            return new Response(
                JSON.stringify({ error: 'Phone and OTP are required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Format phone number
        let formattedPhone = phone.replace(/\+/g, '').replace(/\s/g, '')
        if (!formattedPhone.startsWith('91')) {
            formattedPhone = '91' + formattedPhone
        }

        // Get 2Factor API key
        const apiKey = Deno.env.get('TWOFACTOR_API_KEY')
        if (!apiKey) {
            return new Response(
                JSON.stringify({ error: 'SMS service not configured' }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Get session ID from database if not provided
        let verifySessionId = sessionId
        const supabaseUrl = Deno.env.get('SUPABASE_URL')!
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        const supabase = createClient(supabaseUrl, supabaseKey)

        if (!verifySessionId) {
            const { data: session } = await supabase
                .from('otp_sessions')
                .select('session_id')
                .eq('phone', formattedPhone)
                .gte('expires_at', new Date().toISOString())
                .single()

            if (session) {
                verifySessionId = session.session_id
            }
        }

        if (!verifySessionId) {
            return new Response(
                JSON.stringify({ error: 'OTP expired or not found. Please request a new OTP.' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Verify OTP with 2Factor
        const url = `https://2factor.in/API/V1/${apiKey}/SMS/VERIFY/${verifySessionId}/${otp}`

        console.log(`Verifying OTP for ${formattedPhone}`)
        console.log(`Session ID: ${verifySessionId}`)
        console.log(`OTP: ${otp}`)
        console.log(`Verification URL: ${url}`)

        const response = await fetch(url)
        const data = await response.json()

        console.log('2Factor verify response:', JSON.stringify(data))
        console.log('Response status:', response.status)

        if (data.Status === 'Success' && data.Details === 'OTP Matched') {
            // Clean up session
            await supabase
                .from('otp_sessions')
                .delete()
                .eq('phone', formattedPhone)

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
            } else {
                // Create new user with admin API
                const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
                    phone: '+' + formattedPhone,
                    phone_confirm: true,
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

                // Create profile
                await supabase.from('profiles').insert({
                    id: userId,
                    phone: '+' + formattedPhone,
                    role: 'individual',
                    created_at: new Date().toISOString(),
                })
            }

            // Generate session token for the user
            const { data: sessionData, error: sessionError } = await supabase.auth.admin.generateLink({
                type: 'magiclink',
                email: `${formattedPhone}@phone.kavach.app`, // Placeholder email for phone users
            })

            // Create a custom JWT for the app
            const { data: tokenData } = await supabase.auth.admin.createSession(userId)

            return new Response(
                JSON.stringify({
                    success: true,
                    verified: true,
                    isNewUser,
                    userId,
                    accessToken: tokenData?.session?.access_token,
                    refreshToken: tokenData?.session?.refresh_token,
                }),
                { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        } else {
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
        console.error('Error:', error)
        return new Response(
            JSON.stringify({ error: 'Internal server error' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
