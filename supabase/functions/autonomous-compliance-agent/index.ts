// WhatsApp-facing DPDP rights agent.
//
// IMPORTANT (see PRODUCT_OS.md "AI Philosophy" / "Where AI Must Never Be Used"):
// autonomous rights fulfillment is explicitly forbidden -- erasure, correction, and
// access must always go through a real, authenticated human-approval decision, never
// execute from an inbound message alone. Sprint 12 hardened this: this function used
// to call process-erasure/process-access-request itself the instant an OTP was
// confirmed, which is requester self-confirmation, not human review. It now never
// fulfills a request itself -- it only (1) classifies intent with a confidence score
// and creates a pending rights_requests + OTP for erasure/access/correction, or
// (2) checks whether an inbound message is the OTP confirming an existing pending
// request (which now only marks the request 'verified' and queues it for staff
// review via approve-rights-request -- it does not execute anything), or (3) answers
// safe, non-destructive intents directly (status checks, consent-status lookups, FAQ).
//
// Auth: this is a webhook endpoint with no end-user JWT. It requires a shared secret
// (WHATSAPP_WEBHOOK_SECRET) via the x-webhook-secret header, configured on whichever
// WhatsApp BSP (Gupshup/Twilio/Meta) delivers to this function. Rate-limited per
// phone number via the same PostgresRateLimiter pattern used by submit-rights-request.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4'
import { createLogger } from '../_shared/logger.ts'
import { PostgresRateLimiter } from '../_shared/rate_limiter.ts'
import { checkPromptInjection } from '../_shared/prompt_guard.ts'
import { hashPhone } from '../_shared/phone_hash.ts'
import { classifyIntent, RIGHTS_INTENTS, SAFE_AUTO_HANDLE_INTENTS, type AgentIntent } from '../_shared/intent_classifier.ts'
import { verifyWebhookSignature } from '../_shared/webhook_hmac.ts'
import { parseJsonValue, ValidationError, validationErrorResponse } from '../_shared/validation.ts'
import { autonomousComplianceAgentSchema } from '../_shared/schemas.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const WEBHOOK_SECRET = Deno.env.get('WHATSAPP_WEBHOOK_SECRET')

async function logInteraction(
  supabase: any,
  tenant_id: string,
  phone: string,
  event_type: string,
  payload: Record<string, unknown>
) {
  const phoneHash = await hashPhone(phone, tenant_id).catch(() => 'unhashable')
  await supabase.from('compliance_events').insert({
    tenant_id,
    event_type,
    subject_type: 'whatsapp_agent_interaction',
    payload: { ...payload, data_principal_phone_hash: phoneHash },
  })
}

serve(async (req) => {
  const logger = createLogger(req)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const providedSecret = req.headers.get('x-webhook-secret') || new URL(req.url).searchParams.get('secret')
  if (!WEBHOOK_SECRET || providedSecret !== WEBHOOK_SECRET) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // The shared secret above proves the caller knows a static value --
  // it doesn't prove this specific request body came from the BSP
  // unmodified. Require a real HMAC-SHA256 signature over the raw body
  // too (WEBHOOK_SECRET doubles as the HMAC key), so a valid shared
  // secret with a missing or wrong signature is still rejected.
  const { valid: signatureValid, rawBody } = await verifyWebhookSignature(req, WEBHOOK_SECRET)
  if (!signatureValid) {
    return new Response(JSON.stringify({ error: 'Invalid signature' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    let parsedBody: unknown
    try {
      parsedBody = JSON.parse(rawBody)
    } catch {
      return new Response(JSON.stringify({ error: 'Request body is not valid JSON' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const { from_phone, message, tenant_id } = parseJsonValue(parsedBody, autonomousComplianceAgentSchema)

    // Supervised rollout gate (docs/product/AUTONOMOUS_AGENT_ROLLOUT_PLAN.md)
    // -- only tenants explicitly opted in are served by this agent.
    const { data: tenant } = await supabase
      .from('tenants')
      .select('agent_enabled')
      .eq('id', tenant_id)
      .maybeSingle()

    if (!tenant?.agent_enabled) {
      return new Response(JSON.stringify({
        reply: "The compliance agent isn't enabled for this account yet. Please use the web portal to submit a rights request, or contact support.",
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Rate limit per phone number -- same fail-closed PostgresRateLimiter
    // pattern used by submit-rights-request, keyed by phone instead of IP
    // since a WhatsApp BSP webhook has no meaningful per-end-user IP.
    const rateLimiter = new PostgresRateLimiter(supabase, logger)
    const isAllowed = await rateLimiter.checkLimit(from_phone, 'autonomous-compliance-agent', 15, 600)
    if (!isAllowed) {
      return new Response(JSON.stringify({
        reply: 'You are sending messages too quickly. Please wait a few minutes and try again.',
      }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    logger.info('whatsapp_agent_message_received', { tenant_id })

    // Step 1: is there a pending rights_request awaiting OTP confirmation for this
    // phone/tenant, and does this message look like the OTP reply?
    const trimmed = message.trim()
    if (/^\d{6}$/.test(trimmed)) {
      const { data: pendingRequest } = await supabase
        .from('rights_requests')
        .select('id, right_type')
        .eq('tenant_id', tenant_id)
        .eq('data_principal_phone', from_phone)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (pendingRequest) {
        const { data: verifyResult, error: verifyError } = await supabase.functions.invoke('verify-rights-request', {
          body: { rights_request_id: pendingRequest.id, otp: trimmed },
        })

        if (verifyError || !verifyResult?.success) {
          await logInteraction(supabase, tenant_id, from_phone, 'WHATSAPP_AGENT_OTP_FAILED', {
            rights_request_id: pendingRequest.id,
          })
          return new Response(JSON.stringify({
            reply: 'That code is incorrect or has expired. Please start your request again.',
          }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
        }

        // OTP confirmed -- the request is now 'verified' and sits in the
        // human-approval queue. Nothing is fulfilled here; a staff member
        // must approve it via approve-rights-request before anything is
        // deleted/accessed. See PRODUCT_OS.md and this file's header comment.
        await logInteraction(supabase, tenant_id, from_phone, 'WHATSAPP_AGENT_REQUEST_QUEUED_FOR_REVIEW', {
          rights_request_id: pendingRequest.id,
          right_type: pendingRequest.right_type,
        })

        return new Response(JSON.stringify({
          reply: `Thank you. Your ${pendingRequest.right_type} request has been confirmed and is now queued for review by our compliance team. Nothing will be ${pendingRequest.right_type === 'erasure' ? 'deleted' : 'accessed'} until it has been reviewed and approved. You will be notified once it's processed.`,
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }

    // Step 2: prompt-injection guard before this untrusted message is ever
    // passed to an LLM for intent classification.
    const guardResult = checkPromptInjection(message)
    if (guardResult.blocked) {
      await logInteraction(supabase, tenant_id, from_phone, 'WHATSAPP_AGENT_PROMPT_INJECTION_BLOCKED', {
        reason: guardResult.reason,
      })
      return new Response(JSON.stringify({
        reply: "I am the Privacy Kavach Compliance Agent. I can help you exercise your DPDP rights. Reply 'access' to see what data we hold, or 'delete' to request erasure.",
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Step 3: confidence-scored intent classification.
    const classification = await classifyIntent(message)
    await logInteraction(supabase, tenant_id, from_phone, 'WHATSAPP_AGENT_INTENT_CLASSIFIED', {
      intent: classification.intent,
      confidence: classification.confidence,
      fallback_reason: classification.fallback_reason,
    })

    const intent: AgentIntent = classification.intent

    if (intent === 'unknown') {
      return new Response(JSON.stringify({
        reply: "I'm not sure I understood that. I am the Privacy Kavach Compliance Agent. I can help you: check what data we hold about you (reply 'access'), request deletion (reply 'delete'), or check the status of an existing request (reply 'status').",
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Step 4: safe, non-destructive intents may be answered directly --
    // explicit allowlist, never includes erasure/access/correction.
    if (SAFE_AUTO_HANDLE_INTENTS.includes(intent)) {
      if (intent === 'status_check') {
        const { data: recent } = await supabase
          .from('rights_requests')
          .select('right_type, status, created_at')
          .eq('tenant_id', tenant_id)
          .eq('data_principal_phone', from_phone)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        const reply = recent
          ? `Your most recent ${recent.right_type} request (submitted ${new Date(recent.created_at).toLocaleDateString()}) is currently: ${recent.status}.`
          : "I don't see any requests on file for this number."
        return new Response(JSON.stringify({ reply }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }

      if (intent === 'consent_status') {
        const { data: records } = await supabase
          .from('pii_inventory')
          .select('consent_status')
          .eq('tenant_id', tenant_id)
          .eq('data_principal_phone', from_phone)
          .is('deleted_at', null)

        const granted = (records || []).filter((r: any) => r.consent_status === 'granted').length
        const total = (records || []).length
        const reply = total === 0
          ? "I don't see any records on file for this number."
          : `You have ${granted} of ${total} record(s) with consent currently granted.`
        return new Response(JSON.stringify({ reply }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }

      // faq
      return new Response(JSON.stringify({
        reply: 'Under the DPDP Act 2023, you have the right to access, correct, or request erasure of your personal data. Reply "access", "correction", or "delete" to start a request -- you will be asked to confirm with an OTP, and a human reviewer will process it before any action is taken.',
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Step 5: erasure/access/correction -- always creates a pending
    // rights_requests + OTP. Never executes here, regardless of confidence.
    if (!RIGHTS_INTENTS.includes(intent)) {
      // Defensive -- should be unreachable given the classifier's fixed
      // taxonomy, but never silently fall through to creating a rights
      // request for an intent that isn't actually one of the three.
      return new Response(JSON.stringify({
        reply: "I'm not sure I understood that. Reply 'access', 'delete', or 'status' to get started.",
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: request, error: requestError } = await supabase
      .from('rights_requests')
      .insert({
        tenant_id,
        data_principal_phone: from_phone,
        right_type: intent,
        details: { source: 'whatsapp_agent' },
        intent_confidence: classification.confidence,
        source_channel: 'whatsapp_agent',
      })
      .select()
      .single()

    if (requestError || !request) throw requestError

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const encoder = new TextEncoder()
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(otp))
    const otpHash = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('')
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    await supabase.from('verification_sessions').insert({
      rights_request_id: request.id,
      otp_hash: otpHash,
      expires_at: expiresAt,
    })

    await logInteraction(supabase, tenant_id, from_phone, 'WHATSAPP_AGENT_RIGHTS_REQUEST_CREATED', {
      rights_request_id: request.id,
      right_type: intent,
      confidence: classification.confidence,
    })

    return new Response(JSON.stringify({
      reply: `To confirm this ${intent} request, reply with this code within 10 minutes: ${otp}\n\nNothing will be ${intent === 'erasure' ? 'deleted' : intent === 'access' ? 'accessed' : 'changed'} until you confirm and our compliance team reviews the request.`,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  } catch (error: any) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error, corsHeaders)
    }
    logger.error('whatsapp_agent_error', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
