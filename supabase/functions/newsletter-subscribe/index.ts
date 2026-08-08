import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-forwarded-for",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!emailPattern.test(email) || email.length > 254) {
      return json({ error: "A valid email address is required" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const logger = createLogger(req);
    const limiter = new PostgresRateLimiter(supabase, logger);
    const clientAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!await limiter.checkLimit(clientAddress, "newsletter-subscribe", 5, 3600)) {
      return json({ error: "Too many subscription attempts", retry_after: 3600 }, 429, { "Retry-After": "3600" });
    }

    const { error } = await supabase.from("newsletter_subscriptions").upsert(
      { email, is_active: true, unsubscribed_at: null, source: "web_popup" },
      { onConflict: "email" },
    );
    if (error) throw error;

    return json({ success: true }, 200);
  } catch (error) {
    console.error("newsletter-subscribe failed", error);
    return json({ error: "Unable to subscribe right now" }, 500);
  }
});

function json(body: unknown, status: number, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, ...extraHeaders, "Content-Type": "application/json" },
  });
}
