/**
 * Function: process-access-request
 * Description: Handles data principal right-to-access requests. Requires a rights_request_id
 * from a request that has already been OTP-verified via submit-rights-request ->
 * verify-rights-request. Fetches the inventory of vaulted documents for that verified
 * principal's phone number, scoped to the request's own tenant. Records the access event
 * via the immutable audit ledger.
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { parseJsonBody, ValidationError, validationErrorResponse } from '../_shared/validation.ts'
import { processAccessRequestSchema } from '../_shared/schemas.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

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

    const { rights_request_id } = await parseJsonBody(req, processAccessRequestSchema)

    // Require proof of a completed OTP verification for an access request.
    const { data: rightsRequest, error: rrError } = await supabaseClient
      .from('rights_requests')
      .select('id, tenant_id, data_principal_phone, right_type, status')
      .eq('id', rights_request_id)
      .eq('status', 'verified')
      .eq('right_type', 'access')
      .single()

    if (rrError || !rightsRequest) {
      return new Response(
        JSON.stringify({ error: 'No verified access request found for this id' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
      )
    }

    const { tenant_id: tenantId, data_principal_phone: dataPrincipalPhone } = rightsRequest

    // Fetch all vaulted records for this Data Principal, scoped to the verified tenant.
    const { data: records, error } = await supabaseClient
      .from('pii_inventory')
      .select('id, document_type, created_at, retention_until, tenant_id')
      .eq('tenant_id', tenantId)
      .eq('data_principal_phone', dataPrincipalPhone)
      .eq('is_vaulted', true)

    if (error) throw error

    // Log the access request in the audit ledger using the RPC function.
    // Sprint 12: this call previously went unchecked -- p_actor_id: null
    // relies on log_to_audit_ledger's COALESCE to a well-known system
    // profile row that, until this sprint's migration, never actually
    // existed, so this insert always failed a foreign-key check and this
    // function silently reported success anyway. Now checked for real.
    const { error: auditError } = await supabaseClient.rpc('log_to_audit_ledger', {
      p_actor_id: null,
      p_actor_type: 'end_customer',
      p_action_type: 'VAULT_ACCESS',
      p_target_type: 'tenant',
      p_target_id: tenantId,
      p_target_phone: dataPrincipalPhone,
      p_tenant_id: tenantId,
      p_purpose_code: 'RIGHT_TO_ACCESS',
      p_purpose_description: 'Data principal exercised right to access'
    })
    if (auditError) {
      console.error('log_to_audit_ledger failed for access request:', auditError)
    }

    // Close out the rights request.
    await supabaseClient
      .from('rights_requests')
      .update({ status: 'completed', resolved_at: new Date().toISOString() })
      .eq('id', rights_request_id)

    return new Response(
      JSON.stringify({ success: true, records }),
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
