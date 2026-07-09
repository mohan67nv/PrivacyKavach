// WhatsApp-facing DPDP rights agent.
//
// IMPORTANT (see PRODUCT_OS.md "AI Philosophy" / "Where AI Must Never Be Used"):
// autonomous rights fulfillment is explicitly forbidden -- erasure, correction, and
// access must always go through human-confirmed OTP verification, never execute on
// a single inbound message. This function therefore never fulfills a request itself;
// it only (1) parses intent and creates a pending rights_requests + OTP, or
// (2) checks whether an inbound message is the OTP confirming an existing pending
// request, and if so hands off to the same verify-rights-request / process-* functions
// every other channel (web portal, WhatsApp consent bot) uses.
//
// Auth: this is a webhook endpoint with no end-user JWT. It requires a shared secret
// (WHATSAPP_WEBHOOK_SECRET) via the x-webhook-secret header, configured on whichever
// WhatsApp BSP (Gupshup/Twilio/Meta) delivers to this function.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const WEBHOOK_SECRET = Deno.env.get('WHATSAPP_WEBHOOK_SECRET')

serve(async (req) => {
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

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const { from_phone, message, tenant_id } = await req.json()

    if (!from_phone || !message || !tenant_id) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    console.log(`[Autonomous Agent] Received message from ${from_phone}`)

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
          return new Response(JSON.stringify({
            reply: 'That code is incorrect or has expired. Please start your request again.',
          }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
        }

        // OTP confirmed -- now actually fulfil the verified request.
        const fulfilFunction = pendingRequest.right_type === 'erasure' ? 'process-erasure' : 'process-access-request'
        const fulfilBody = pendingRequest.right_type === 'erasure'
          ? { rights_request_id: pendingRequest.id, pii_inventory_id: undefined }
          : { rights_request_id: pendingRequest.id }

        if (pendingRequest.right_type === 'erasure') {
          // process-erasure needs a specific pii_inventory_id per call; erase every
          // vaulted record for this verified principal + tenant.
          const { data: records } = await supabase
            .from('pii_inventory')
            .select('id')
            .eq('tenant_id', tenant_id)
            .eq('data_principal_phone', from_phone)
            .is('deleted_at', null)

          let erasedCount = 0
          for (const record of records || []) {
            const { error: erasureError } = await supabase.functions.invoke('process-erasure', {
              body: { rights_request_id: pendingRequest.id, pii_inventory_id: record.id },
            })
            if (!erasureError) erasedCount++
          }

          return new Response(JSON.stringify({
            reply: erasedCount > 0
              ? `Confirmed. ${erasedCount} document(s) have been permanently deleted.`
              : 'Confirmed, but no vaulted documents were found for your number.',
          }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
        } else {
          const { data: accessResult } = await supabase.functions.invoke(fulfilFunction, { body: fulfilBody })
          const count = accessResult?.records?.length ?? 0
          return new Response(JSON.stringify({
            reply: `Confirmed. We found ${count} document(s) associated with your number. Full details have been logged to your access request record.`,
          }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
        }
      }
    }

    // Step 2: parse intent for a new request.
    const lowerMessage = message.toLowerCase()
    let rightType: 'erasure' | 'access' | null = null
    if (lowerMessage.includes('delete') || lowerMessage.includes('remove')) {
      rightType = 'erasure'
    } else if (lowerMessage.includes('what data') || lowerMessage.includes('access')) {
      rightType = 'access'
    }

    if (!rightType) {
      return new Response(JSON.stringify({
        reply: "I am the Privacy Kavach Compliance Agent. I can help you exercise your DPDP rights. Reply 'access' to see what data we hold, or 'delete' to request erasure.",
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Create a pending rights request + OTP, mirroring submit-rights-request.
    const { data: request, error: requestError } = await supabase
      .from('rights_requests')
      .insert({ tenant_id, data_principal_phone: from_phone, right_type: rightType, details: { source: 'whatsapp_agent' } })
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

    return new Response(JSON.stringify({
      reply: `To confirm this ${rightType} request, reply with this code within 10 minutes: ${otp}\n\nNothing will be ${rightType === 'erasure' ? 'deleted' : 'accessed'} until you confirm.`,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  } catch (error: any) {
    console.error('Autonomous Agent Error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
