import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { parseJsonBody, ValidationError, validationErrorResponse } from "../_shared/validation.ts";
import { submitRightsRequestSchema } from "../_shared/schemas.ts";
import { extractIndianNationalNumber } from "../_shared/phone.ts";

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
        const { tenant_id: requestedTenantId, tenant_gstin, data_principal_phone, right_type, details, captcha_token } =
            await parseJsonBody(req, submitRightsRequestSchema);

        const captchaValid = await verifyTurnstile(captcha_token, ipAddress);
        if (!captchaValid) {
            await supabase.from('anomaly_events').insert({
                tenant_id: requestedTenantId || '00000000-0000-0000-0000-000000000000',
                anomaly_type: 'unauthorized_access',
                severity: 'medium',
                description: 'Failed captcha challenge during rights request',
                ip_address: ipAddress
            });
            return new Response(JSON.stringify({ error: 'Invalid Captcha' }), { status: 400, headers: corsHeaders });
        }

        // Resolve tenant_id from gstin if not provided directly -- mirrors
        // submit-grievance's resolution, but using this function's existing
        // service-role client (submit-grievance's own anon-key client for
        // this same lookup has never worked: tenants has no RLS/grant
        // permitting anon SELECT, confirmed against a live local replay --
        // "permission denied for table tenants", not just an empty result).
        let tenant_id = requestedTenantId;
        if (!tenant_id && tenant_gstin) {
            const { data: tenant, error: tenantErr } = await supabase
                .from('tenants')
                .select('id')
                .eq('gstin', tenant_gstin.toUpperCase())
                .single();
            if (tenantErr || !tenant) {
                return new Response(JSON.stringify({ error: 'Tenant not found for provided GSTIN' }), { status: 404, headers: corsHeaders });
            }
            tenant_id = tenant.id;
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

        // 4. Send OTP via SMS (2Factor.in -- same provider already used by
        // send-otp/verify-otp for dashboard login, same TWOFACTOR_API_KEY
        // secret). This used to be "// Send OTP (Mock for Sprint 2)" --
        // console.log only, never actually delivered to the data
        // principal's phone, so no real user could ever complete this
        // flow even after entering everything correctly.
        //
        // Deliberately NOT reusing verify-otp's AUTOGEN session flow: that
        // function creates/authenticates a full Supabase Auth session for
        // the phone number (the dashboard login mechanism) -- a data
        // principal submitting a rights request is an anonymous external
        // party, not signing up for a Kavach account, so this keeps its
        // own self-managed hash-and-verify session instead and only uses
        // 2Factor for the SMS transport of a custom (our-own-generated) OTP.
        const smsSent = await sendCustomOtpSms(data_principal_phone, otp);
        if (!smsSent) {
            // Fail visibly rather than silently -- a request the principal
            // can never complete (because they never received a code) is
            // worse than a clear error at submission time.
            return new Response(
                JSON.stringify({ error: 'Failed to send verification code. Please try again shortly.' }),
                { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        return new Response(
            JSON.stringify({
                success: true,
                rights_request_id: request.id,
                message: "OTP generated successfully"
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (error: any) {
        if (error instanceof ValidationError) {
            return validationErrorResponse(error, corsHeaders);
        }
        console.error("Error in submit-rights-request:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});

// Real Cloudflare Turnstile server-side verification. The previous check
// here was `if (!captcha_token || captcha_token === 'invalid')` -- which
// accepts ANY non-empty string that isn't literally the word "invalid",
// not real bot-protection verification against a provider. Fails closed
// (rejects) if TURNSTILE_SECRET_KEY isn't configured, rather than silently
// letting every submission through -- same posture as this codebase's
// other fail-closed checks (rate limiter, HASH_SALT_SECRET).
//
// Requires TURNSTILE_SITE_KEY (public, used by the frontend widget) and
// TURNSTILE_SECRET_KEY (private, used here) to be provisioned from a real
// Cloudflare Turnstile site -- external account setup this environment
// can't create on its own; see docs/Audit/KNOWN_GAPS.md.
async function verifyTurnstile(token: string | undefined, remoteIp: string): Promise<boolean> {
    const secretKey = Deno.env.get('TURNSTILE_SECRET_KEY');
    if (!secretKey) {
        console.error('TURNSTILE_SECRET_KEY not configured -- failing closed');
        return false;
    }
    if (!token) return false;

    try {
        const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ secret: secretKey, response: token, remoteip: remoteIp }),
        });
        const data = await response.json();
        return data.success === true;
    } catch (e) {
        console.error('Turnstile verification request failed:', e);
        return false;
    }
}

// Sends a self-generated OTP via SMS through 2Factor.in (the same
// provider already used by send-otp/verify-otp), using their custom-OTP
// template flow rather than the AUTOGEN session flow those two functions
// use -- this keeps our own hash-and-verify session (see above) rather
// than delegating verification state to 2Factor.
//
// TWOFACTOR_OTP_TEMPLATE_NAME must be a template name actually registered
// on the account's DLT-approved sender ID; "OTP1" is a common 2Factor
// default but not guaranteed to exist on every account -- confirm/
// register the real template name before relying on this in production.
async function sendCustomOtpSms(phone: string, otp: string): Promise<boolean> {
    const apiKey = Deno.env.get('TWOFACTOR_API_KEY');
    if (!apiKey) {
        console.error('TWOFACTOR_API_KEY not configured -- cannot send OTP SMS');
        return false;
    }

    const nationalNumber = extractIndianNationalNumber(phone);
    if (!nationalNumber) {
        console.error('sendCustomOtpSms: not a valid 10-digit mobile number');
        return false;
    }
    const formattedPhone = '91' + nationalNumber;

    const templateName = Deno.env.get('TWOFACTOR_OTP_TEMPLATE_NAME') || 'OTP1';
    const url = `https://2factor.in/API/V1/${apiKey}/SMS/${formattedPhone}/${otp}/${templateName}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.Status !== 'Success') {
            console.error('2Factor SMS send error:', data);
            return false;
        }
        return true;
    } catch (e) {
        console.error('2Factor SMS request failed:', e);
        return false;
    }
}
