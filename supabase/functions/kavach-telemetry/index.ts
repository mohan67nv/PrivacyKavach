// Internal crash/error telemetry sink for the mobile app.
//
// Sprint (V1_LAUNCH_READINESS_PLAN.md Phase 1, Story 1.1): the mobile app
// previously shipped sentry_flutter, sending device identifiers, IP
// addresses, and crash metadata directly from every user's device to
// Sentry's US-hosted servers -- a direct contradiction of the Zero-PII/
// Zero-Trust positioning this product is built around (Firebase Cloud
// Messaging stays, since it's the real transport for push-auth login and
// risk alerts and is already honestly disclosed as a subprocessor on the
// Trust Center page; Sentry had no equivalent load-bearing role and
// wasn't disclosed at all).
//
// This function is the replacement: crash reports go to Kavach's own
// backend first (the same trust boundary every other piece of app data
// already crosses), logged via the same structured-logging pattern
// (_shared/logger.ts) used everywhere else in this codebase. That logger
// already has an *optional*, backend-only, explicitly-configured Sentry
// forwarding path (gated on the SENTRY_DSN env var) -- so nothing here
// prevents wiring server-side alerting later; it just stops every device
// from talking to a third party directly and unconditionally.
//
// No end-user JWT is required (a crashing app may not have a valid
// session), so this is rate-limited per device_id instead, same posture
// as this codebase's other public-facing endpoints.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { createLogger } from '../_shared/logger.ts'
import { PostgresRateLimiter } from '../_shared/rate_limiter.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  const logger = createLogger(req)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { device_id, platform, app_version, message, stack_trace, context } = await req.json()

    if (!message) {
      return new Response(JSON.stringify({ error: 'message is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Fail-closed rate limiting, keyed by device_id (falls back to a
    // shared bucket for reports with no device_id -- still bounded,
    // just less precisely attributed).
    const rateLimiter = new PostgresRateLimiter(supabase, logger)
    const isAllowed = await rateLimiter.checkLimit(device_id || 'unknown-device', 'kavach-telemetry', 30, 600)
    if (!isAllowed) {
      return new Response(JSON.stringify({ error: 'Too Many Requests' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Truncate defensively -- this is an unauthenticated endpoint, don't
    // let a misbehaving client write unbounded log payloads.
    logger.error('mobile_client_error', new Error(String(message).slice(0, 2000)), {
      device_id,
      platform,
      app_version,
      stack_trace: typeof stack_trace === 'string' ? stack_trace.slice(0, 4000) : undefined,
      context: context && typeof context === 'object' ? context : undefined,
    })

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error: any) {
    // A broken telemetry sink must never surface as a hard error to the
    // reporting client -- respond 200 either way; the failure is only
    // logged server-side.
    logger.error('kavach_telemetry_internal_error', error)
    return new Response(JSON.stringify({ success: false }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
