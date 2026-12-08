/**
 * Function: process-correction
 * Description: Handles data principal right-to-correction requests. Requires a
 * rights_request_id from a request that has already been OTP-verified via
 * submit-rights-request -> verify-rights-request. Updates the target inventory record's
 * metadata only after confirming it belongs to the verified principal's tenant and phone.
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { parseJsonBody, ValidationError, validationErrorResponse } from '../_shared/validation.ts'
import { processCorrectionSchema } from '../_shared/schemas.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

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

    const { rights_request_id, inventoryId, newMetadata } = await parseJsonBody(req, processCorrectionSchema)

    // Require proof of a completed OTP verification for a correction request.
    const { data: rightsRequest, error: rrError } = await supabaseClient
      .from('rights_requests')
      .select('id, tenant_id, data_principal_phone, right_type, status')
      .eq('id', rights_request_id)
      .eq('status', 'verified')
      .eq('right_type', 'correction')
      .single()

    if (rrError || !rightsRequest) {
      return new Response(
        JSON.stringify({ error: 'No verified correction request found for this id' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
      )
    }

    const { tenant_id: tenantId, data_principal_phone: dataPrincipalPhone } = rightsRequest

    // Update the record only if it belongs to the verified principal's tenant + phone.
    const { data, error } = await supabaseClient
      .from('pii_inventory')
      .update({ metadata: newMetadata, updated_at: new Date().toISOString() })
      .eq('id', inventoryId)
      .eq('tenant_id', tenantId)
      .eq('data_principal_phone', dataPrincipalPhone)
      .select()

    if (error) throw error

    if (!data || data.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Inventory record does not belong to the verified requester' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
      )
    }

    // Log the correction request via the immutable audit ledger.
    const { error: ledgerError } = await supabaseClient.rpc('log_to_audit_ledger', {
      p_actor_id: null,
      p_actor_type: 'end_customer',
      p_action_type: 'PII_CORRECTED',
      p_target_type: 'pii_inventory',
      p_target_id: inventoryId,
      p_target_phone: dataPrincipalPhone,
      p_tenant_id: tenantId,
      p_purpose_code: 'RIGHT_TO_CORRECT',
      p_purpose_description: 'Data principal exercised right to correction'
    })
    if (ledgerError) console.error('Failed to log PII_CORRECTED audit entry:', ledgerError)

    // Close out the rights request.
    await supabaseClient
      .from('rights_requests')
      .update({ status: 'completed', resolved_at: new Date().toISOString() })
      .eq('id', rights_request_id)

    return new Response(
      JSON.stringify({ success: true, message: 'Data successfully corrected' }),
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
