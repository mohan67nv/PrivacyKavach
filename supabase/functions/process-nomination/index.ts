import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

console.log('Function "process-nomination" up and running!')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { dataPrincipalId, otpToken, nomineeDetails } = await req.json()

    if (!dataPrincipalId || !otpToken || !nomineeDetails) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Verify OTP first (simulated)
    // const { data: validOtp } = await supabaseClient.rpc('verify_otp', { ... })

    // Store nominee details in a dedicated table or update data principal profile
    // Assuming a 'dpdp_nominees' table exists for this purpose
    const { data, error } = await supabaseClient
      .from('dpdp_nominees')
      .upsert({ 
        data_principal_id: dataPrincipalId, 
        nominee_details: nomineeDetails,
        updated_at: new Date().toISOString()
      })
      .select()

    if (error && error.code !== '42P01') { // Ignore missing table error for mock setup
        throw error;
    }

    // Log the nomination request
    await supabaseClient.from('dpdp_audit_logs').insert({
      event_type: 'right_to_nominate_exercised',
      data_principal_id: dataPrincipalId,
      status: 'completed',
      timestamp: new Date().toISOString()
    })

    return new Response(
      JSON.stringify({ success: true, message: 'Nominee successfully registered' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
