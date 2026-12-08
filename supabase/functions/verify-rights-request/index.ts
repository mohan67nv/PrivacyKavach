import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { parseJsonBody, ValidationError, validationErrorResponse } from "../_shared/validation.ts";
import { verifyRightsRequestSchema } from "../_shared/schemas.ts";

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

        const rateLimiter = new PostgresRateLimiter(supabase, logger);
        const isAllowed = await rateLimiter.checkLimit(ipAddress, 'verify-rights-request', 10, 600);
        if (!isAllowed) {
            return new Response(JSON.stringify({ error: 'Too Many Requests' }), {
                status: 429,
                headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' }
            });
        }

        const { rights_request_id, otp } = await parseJsonBody(req, verifyRightsRequestSchema);

        // Fetch active verification session
        const { data: session, error: sessionError } = await supabase
            .from("verification_sessions")
            .select("*")
            .eq("rights_request_id", rights_request_id)
            .single();

        if (sessionError || !session) {
            return new Response(
                JSON.stringify({ error: "Session not found or already verified" }),
                { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Security Check 1: Expiry
        if (new Date(session.expires_at) < new Date()) {
            await supabase.from("verification_sessions").delete().eq("id", session.id);
            return new Response(
                JSON.stringify({ error: "OTP expired" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Security Check 2: Max Attempts (Brute-force protection)
        if (session.attempts >= 3) {
            await supabase.from("verification_sessions").delete().eq("id", session.id);
            return new Response(
                JSON.stringify({ error: "Maximum attempts exceeded. Please request a new OTP." }),
                { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Hash provided OTP for comparison against stored hash
        const encoder = new TextEncoder();
        const data = encoder.encode(otp.toString());
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const otpHash = Array.from(new Uint8Array(hashBuffer))
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");

        if (otpHash !== session.otp_hash) {
            // Invalid OTP: Increment attempts and reject
            await supabase
                .from("verification_sessions")
                .update({ attempts: session.attempts + 1 })
                .eq("id", session.id);
            
            return new Response(
                JSON.stringify({ error: "Invalid OTP" }),
                { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Verification Successful!
        // 1. Mark Rights Request as Verified
        const { data: requestUpdate } = await supabase
            .from("rights_requests")
            .update({ status: "verified", updated_at: new Date().toISOString() })
            .eq("id", rights_request_id)
            .select("tenant_id")
            .single();

        // 2. Destroy the session so it can't be replayed
        await supabase.from("verification_sessions").delete().eq("id", session.id);

        if (requestUpdate?.tenant_id) {
            await supabase.from('compliance_events').insert({
                tenant_id: requestUpdate.tenant_id,
                event_type: 'RIGHTS_REQUEST_VERIFIED',
                subject_type: 'rights_requests',
                subject_id: rights_request_id,
                payload: { verified_at: new Date().toISOString() }
            });
        }

        return new Response(
            JSON.stringify({ success: true, message: "Request verified successfully" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (error: any) {
        if (error instanceof ValidationError) {
            return validationErrorResponse(error, corsHeaders);
        }
        console.error("Error in verify-rights-request:", error);
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
