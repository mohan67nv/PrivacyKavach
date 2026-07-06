import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

console.log('Function "process-access-request" up and running!')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { dataPrincipalId, otpToken } = await req.json()

    if (!dataPrincipalId || !otpToken) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Verify OTP first (simulated here)
    const { data: validOtp, error: otpError } = await supabaseClient
      .rpc('verify_otp', { user_id: dataPrincipalId, token: otpToken })

    // if (!validOtp) throw new Error('Invalid OTP')

    // Fetch all records for this Data Principal
    const { data: records, error } = await supabaseClient
      .from('pii_inventory')
      .select('id, document_type, vaulted_at, expires_at, tenant_id, metadata')
      .eq('data_principal_id', dataPrincipalId)
      .eq('status', 'active')

    if (error) throw error

    // Log the access request in audit trail
    await supabaseClient.from('dpdp_audit_logs').insert({
      event_type: 'right_to_access_exercised',
      data_principal_id: dataPrincipalId,
      status: 'completed',
      timestamp: new Date().toISOString()
    })

    return new Response(
      JSON.stringify({ success: true, records }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
