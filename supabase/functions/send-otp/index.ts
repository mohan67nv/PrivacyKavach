import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import {
  parseJsonBody,
  ValidationError,
  validationErrorResponse,
} from "../_shared/validation.ts";
import { sendOtpSchema } from "../_shared/schemas.ts";
import { sendTwoFactorSms } from "../_shared/twofactor_sms.ts";
import { extractIndianNationalNumber } from "../_shared/phone.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const logger = createLogger(req);
  const ipAddress = req.headers.get("x-forwarded-for") || "127.0.0.1";

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Rate limit by IP: at most 5 OTP sends per 10 minutes.
    const rateLimiter = new PostgresRateLimiter(supabase, logger);
    const isAllowed = await rateLimiter.checkLimit(
      ipAddress,
      "send-otp",
      5,
      600,
    );
    if (!isAllowed) {
      return new Response(
        JSON.stringify({
          error: "Too many OTP requests. Please try again later.",
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "Retry-After": "600",
          },
        },
      );
    }

    const { phone } = await parseJsonBody(req, sendOtpSchema);

    // A bare 10-digit number that itself starts with "91" (e.g. 9113087214)
    // is not a country-coded number -- extract the national number by
    // length, not by a startsWith("91") guess.
    const nationalNumber = extractIndianNationalNumber(phone);
    if (!nationalNumber) {
      return new Response(
        JSON.stringify({ error: "Enter a valid 10-digit mobile number." }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    const formattedPhone = "91" + nationalNumber;

    // Also rate limit by phone number: at most 5 sends per 10 minutes, independent
    // of IP, so an attacker rotating IPs can't spam one victim's phone.
    const phoneAllowed = await rateLimiter.checkLimit(
      formattedPhone,
      "send-otp-phone",
      5,
      600,
    );
    if (!phoneAllowed) {
      return new Response(
        JSON.stringify({
          error:
            "Too many OTP requests for this number. Please try again later.",
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "Retry-After": "600",
          },
        },
      );
    }

    // Get 2Factor API key from environment
    const apiKey = Deno.env.get("TWOFACTOR_API_KEY");
    if (!apiKey) {
      console.error("TWOFACTOR_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "SMS service not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Use an explicit DLT-approved SMS template. Avoid AUTOGEN because its
    // account-level routing can select a voice/call flow instead of SMS.
    const template = Deno.env.get("TWOFACTOR_SMS_TEMPLATE");
    if (!template) {
      console.error("TWOFACTOR_SMS_TEMPLATE not configured");
      return new Response(
        JSON.stringify({ error: "SMS template not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    console.log(
      `Sending SMS OTP to ${formattedPhone} via configured 2Factor template`,
    );

    try {
      const result = await sendTwoFactorSms({
        apiKey,
        phone: formattedPhone,
        template,
      });
      // Store OTP session in database for verification. Reset attempts on
      // every fresh send so a new code always gets a full attempt budget.
      const { error: dbError } = await supabase
        .from("otp_sessions")
        .upsert({
          phone: formattedPhone,
          session_id: result.sessionId,
          attempts: 0,
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 min expiry
        }, { onConflict: "phone" });

      if (dbError) {
        console.error("DB error storing session:", dbError);
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "OTP sent successfully via SMS",
          sessionId: result.sessionId,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    } catch (providerError) {
      console.error("2Factor SMS error:", providerError);
      return new Response(
        JSON.stringify({ error: "Failed to send OTP by SMS" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error, corsHeaders);
    }
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
