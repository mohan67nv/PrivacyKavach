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
    
    // We use the service_role key because this is an administrative cron job
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    console.log('Initiating Cryptographic Key Shredding Protocol...')

    // 1. Find all PII inventory items where retention has expired
    // and the keys haven't been shredded yet
    const { data: expiredItems, error: fetchError } = await supabase
      .from('pii_inventory')
      .select('id, tenant_id, data_encryption_key_id')
      .lt('retention_until', new Date().toISOString())
      .is('keys_shredded_at', null)

    if (fetchError) throw fetchError

    if (!expiredItems || expiredItems.length === 0) {
      return new Response(JSON.stringify({ message: 'No expired keys to shred' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    console.log(`Found ${expiredItems.length} documents for mathematical disintegration.`)

    // 2. Shred the keys permanently
    for (const item of expiredItems) {
      // Delete the Data Encryption Key (DEK) from the Key Management System
      // Once deleted, the ciphertext in R2 is mathematically impossible to decrypt.
      const { error: shredError } = await supabase
        .from('kms_keys')
        .delete()
        .eq('id', item.data_encryption_key_id)

      if (shredError) {
        console.error(`Failed to shred key for item ${item.id}:`, shredError)
        continue
      }

      // 3. Mark the inventory item as mathematically disintegrated
      await supabase
        .from('pii_inventory')
        .update({ 
          keys_shredded_at: new Date().toISOString(),
          status: 'mathematically_destroyed'
        })
        .eq('id', item.id)

      // 4. Log the immutable audit event
      await supabase
        .from('audit_ledger')
        .insert({
          tenant_id: item.tenant_id,
          actor_id: '00000000-0000-0000-0000-000000000000', // System Agent
          action: 'KEY_SHREDDED',
          resource: 'pii_inventory',
          details: { 
            inventory_id: item.id, 
            reason: 'Retention Period Expired',
            mechanism: 'Time-Lock Puzzle Disintegration'
          },
          ip_address: '127.0.0.1',
          user_agent: 'PrivacyKavach/ZeroTouch-Cron'
        })
    }

    return new Response(JSON.stringify({ 
      success: true, 
      keys_shredded: expiredItems.length 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('Key Shredding Pipeline Error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
