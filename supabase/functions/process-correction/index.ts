import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

console.log('Function "process-correction" up and running!')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { dataPrincipalId, otpToken, inventoryId, newMetadata } = await req.json()

    if (!dataPrincipalId || !otpToken || !inventoryId || !newMetadata) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Verify OTP first (simulated)
    // const { data: validOtp } = await supabaseClient.rpc('verify_otp', { ... })

    // Update the record
    const { data, error } = await supabaseClient
      .from('pii_inventory')
      .update({ metadata: newMetadata, updated_at: new Date().toISOString() })
      .eq('id', inventoryId)
      .eq('data_principal_id', dataPrincipalId)
      .select()

    if (error) throw error

    // Log the correction request
    await supabaseClient.from('dpdp_audit_logs').insert({
      event_type: 'right_to_correct_exercised',
      data_principal_id: dataPrincipalId,
      pii_inventory_id: inventoryId,
      status: 'completed',
      timestamp: new Date().toISOString()
    })

    return new Response(
      JSON.stringify({ success: true, message: 'Data successfully corrected' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
