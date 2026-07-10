/**
 * Function: process-nomination
 * Description: Handles data principal right-to-nominate requests (DPDP Section 14).
 * Requires a rights_request_id from a request that has already been OTP-verified via
 * submit-rights-request -> verify-rights-request (right_type='nomination'). Nominee
 * details are stored scoped to the verified request's own tenant and phone.
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { parseJsonBody, ValidationError, validationErrorResponse } from '../_shared/validation.ts'
import { processNominationSchema } from '../_shared/schemas.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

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

    const { rights_request_id, nomineeDetails } = await parseJsonBody(req, processNominationSchema)

    // Require proof of a completed OTP verification for a nomination request.
    const { data: rightsRequest, error: rrError } = await supabaseClient
      .from('rights_requests')
      .select('id, tenant_id, data_principal_phone, right_type, status')
      .eq('id', rights_request_id)
      .eq('status', 'verified')
      .eq('right_type', 'nomination')
      .single()

    if (rrError || !rightsRequest) {
      return new Response(
        JSON.stringify({ error: 'No verified nomination request found for this id' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
      )
    }

    const { tenant_id: tenantId, data_principal_phone: dataPrincipalPhone } = rightsRequest

    const { error } = await supabaseClient
      .from('dpdp_nominees')
      .upsert({
        tenant_id: tenantId,
        data_principal_id: dataPrincipalPhone,
        nominee_details: nomineeDetails,
        status: 'active',
        updated_at: new Date().toISOString()
      })

    if (error) throw error

    // Log the nomination request via the immutable audit ledger.
    const { error: ledgerError } = await supabaseClient.rpc('log_to_audit_ledger', {
      p_actor_id: null,
      p_actor_type: 'end_customer',
      p_action_type: 'NOMINEE_REGISTERED',
      p_target_type: 'dpdp_nominees',
      p_target_id: null,
      p_target_phone: dataPrincipalPhone,
      p_tenant_id: tenantId,
      p_purpose_code: 'RIGHT_TO_NOMINATE',
      p_purpose_description: 'Data principal exercised right to nominate'
    })
    if (ledgerError) console.error('Failed to log NOMINEE_REGISTERED audit entry:', ledgerError)

    // Close out the rights request.
    await supabaseClient
      .from('rights_requests')
      .update({ status: 'completed', resolved_at: new Date().toISOString() })
      .eq('id', rights_request_id)

    return new Response(
      JSON.stringify({ success: true, message: 'Nominee successfully registered' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error: any) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error, corsHeaders)
    }
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
