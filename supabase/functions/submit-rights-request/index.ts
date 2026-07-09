import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    const logger = createLogger(req);
    const ipAddress = req.headers.get('x-forwarded-for') || '127.0.0.1';

    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        // Extract payload
        const { tenant_id, data_principal_phone, right_type, details, captcha_token } = await req.json();

        if (!captcha_token || captcha_token === 'invalid') {
            await supabase.from('anomaly_events').insert({
                tenant_id: tenant_id || '00000000-0000-0000-0000-000000000000',
                anomaly_type: 'unauthorized_access',
                severity: 'medium',
                description: 'Failed captcha challenge during rights request',
                ip_address: ipAddress
            });
            return new Response(JSON.stringify({ error: 'Invalid Captcha' }), { status: 400, headers: corsHeaders });
        }

        // Rate Limit Check
        const rateLimiter = new PostgresRateLimiter(supabase, logger);
        const isAllowed = await rateLimiter.checkLimit(ipAddress, 'submit-rights-request', 5, 600); // 5 attempts per 10 mins
        if (!isAllowed) {
            // Log anomaly for abuse
            await supabase.from('anomaly_events').insert({
                tenant_id: tenant_id || '00000000-0000-0000-0000-000000000000',
                anomaly_type: 'unauthorized_access',
                severity: 'high',
                description: 'Rate limit exceeded on submit-rights-request endpoint',
                ip_address: ipAddress
            });
            return new Response(JSON.stringify({ error: 'Too Many Requests' }), {
                status: 429,
                headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' }
            });
        }

        if (!tenant_id || !data_principal_phone || !right_type) {
            return new Response(
                JSON.stringify({ error: "Missing required fields" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // 1. Create Rights Request
        const { data: request, error: requestError } = await supabase
            .from("rights_requests")
            .insert({
                tenant_id,
                data_principal_phone,
                right_type,
                details: details || {}
            })
            .select()
            .single();

        if (requestError || !request) throw requestError;

        // Log compliance event
        await supabase.from('compliance_events').insert({
            tenant_id,
            event_type: 'RIGHTS_REQUEST_SUBMITTED',
            subject_type: 'rights_requests',
            subject_id: request.id,
            payload: { right_type, phone: data_principal_phone }
        });

        // 2. Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Hash OTP before storing for Zero-Trust (even DB admins can't see the OTP)
        const encoder = new TextEncoder();
        const data = encoder.encode(otp);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const otpHash = Array.from(new Uint8Array(hashBuffer))
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");

        // Set expiry to 10 minutes
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

        // 3. Create Verification Session
        const { error: sessionError } = await supabase
            .from("verification_sessions")
            .insert({
                rights_request_id: request.id,
                otp_hash: otpHash,
                expires_at: expiresAt
            });

        if (sessionError) throw sessionError;

        // 4. Send OTP (Mock for Sprint 2)
        console.log(`[MOCK SMS] OTP for ${data_principal_phone} (Request: ${request.id}) is: ${otp}`);

        return new Response(
            JSON.stringify({
                success: true,
                rights_request_id: request.id,
                message: "OTP generated successfully"
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (error: any) {
        console.error("Error in submit-rights-request:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
