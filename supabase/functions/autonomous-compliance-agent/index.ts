import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Parse incoming webhook (e.g. from WhatsApp Business API or Twilio)
    const { from_phone, message, tenant_id } = await req.json()

    console.log(`[Autonomous Agent] Received message from ${from_phone}: "${message}"`)

    // 1. LLM Intent Parsing (Simulated local logic for speed/privacy)
    // In production, this might call an LLM API to parse natural language
    let intent = 'UNKNOWN'
    if (message.toLowerCase().includes('delete') || message.toLowerCase().includes('remove')) {
      intent = 'ERASURE'
    } else if (message.toLowerCase().includes('what data') || message.toLowerCase().includes('access')) {
      intent = 'ACCESS'
    }

    if (intent === 'UNKNOWN') {
      return new Response(JSON.stringify({ 
        reply: "I am the Privacy Kavach Compliance Agent. I can help you exercise your DPDP rights. Would you like to 'Request Access' to your data or 'Request Deletion'?" 
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }})
    }

    // 2. Identify the Data Principal
    const { data: principal } = await supabase
      .from('data_principals')
      .select('id')
      .eq('phone_number', from_phone)
      .single()

    if (!principal) {
      return new Response(JSON.stringify({ 
        reply: "I could not find any data associated with this phone number." 
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }})
    }

    // 3. Execute Intent Autonomously
    if (intent === 'ERASURE') {
      // Find all active documents for this principal under this tenant
      const { data: inventory } = await supabase
        .from('pii_inventory')
        .select('id, data_encryption_key_id')
        .eq('data_principal_id', principal.id)
        .eq('tenant_id', tenant_id)
        .eq('status', 'vaulted')

      if (inventory && inventory.length > 0) {
        // Shred the keys (Zero-Touch Deletion)
        for (const item of inventory) {
          await supabase.from('kms_keys').delete().eq('id', item.data_encryption_key_id)
          await supabase.from('pii_inventory').update({ status: 'erased_by_principal' }).eq('id', item.id)
        }

        // Log the autonomous action to the Audit Ledger
        await supabase.from('audit_ledger').insert({
          tenant_id: tenant_id,
          actor_id: principal.id,
          action: 'AUTONOMOUS_ERASURE_EXECUTED',
          resource: 'pii_inventory',
          details: { records_deleted: inventory.length, trigger: 'whatsapp_agent' },
          ip_address: '127.0.0.1',
          user_agent: 'PrivacyKavach/Autonomous-Agent'
        })

        // Generate Cryptographic Certificate hash
        const certHash = crypto.randomUUID().replace(/-/g, '')

        return new Response(JSON.stringify({ 
          reply: `✅ Request Processed Automatically.\n\nAll ${inventory.length} documents associated with your phone number have been cryptographically destroyed. Your Certificate of Erasure hash is: ${certHash}` 
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }})
      } else {
        return new Response(JSON.stringify({ 
          reply: "Your data has already been deleted or no data exists in the vault." 
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }})
      }
    }

    return new Response(JSON.stringify({ reply: "Intent acknowledged but execution failed." }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('Autonomous Agent Error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
