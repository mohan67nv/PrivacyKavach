// Human-approval gate for DPDP rights requests (erasure/access/correction).
//
// This is the ONLY function that may move a rights_requests row from
// 'verified' to 'completed' -- enforced not just by convention but by a
// DB trigger (see migration 20260810000000_sprint_12_agent_human_approval_gate.sql,
// enforce_rights_request_human_approval()) that raises if status becomes
// 'completed' while reviewed_by is still NULL. A real, authenticated staff
// session is required (requireAuth) -- this is the "human" in
// "human-approval queue": Sprint 12's hard constraint, carried over from
// PRODUCT_OS.md, is that erasure/access/correction must never
// auto-execute. autonomous-compliance-agent and whatsapp-webhook only
// ever create/queue a rights_requests row now; this function is what
// actually authorizes execution.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { requireAuth, UnauthorizedError } from '../_shared/auth.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Owner-tier roles may always approve/reject. enterprise_manager/staff need
// the existing (previously-dormant) can_approve_audit permission flag --
// reused here rather than adding a new, narrower permission, since no code
// anywhere else exercises it today and its meaning ("may approve sensitive
// compliance actions") already fits this use case.
const ALWAYS_ALLOWED_ROLES = new Set(['solo_owner', 'enterprise_owner', 'ca_partner', 'super_admin'])

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { authClient, user_id, tenant_id, role } = await requireAuth(req)

    const { data: profile, error: profileError } = await authClient
      .from('profiles')
      .select('permissions')
      .eq('id', user_id)
      .single()

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: 'Profile not found' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const canApprove = ALWAYS_ALLOWED_ROLES.has(role) || profile.permissions?.can_approve_audit === true
    if (!canApprove) {
      return new Response(JSON.stringify({ error: 'Not authorized to approve rights requests' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { rights_request_id, decision, notes } = await req.json()

    if (!rights_request_id || (decision !== 'approve' && decision !== 'reject')) {
      return new Response(JSON.stringify({ error: 'rights_request_id and decision ("approve"|"reject") are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // RLS-scoped select confirms this request really belongs to the
    // caller's tenant (belt-and-suspenders alongside the explicit
    // tenant_id check below).
    const { data: request, error: requestError } = await authClient
      .from('rights_requests')
      .select('id, tenant_id, data_principal_phone, right_type, status, source_channel')
      .eq('id', rights_request_id)
      .single()

    if (requestError || !request) {
      return new Response(JSON.stringify({ error: 'Rights request not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (request.tenant_id !== tenant_id) {
      return new Response(JSON.stringify({ error: 'Rights request not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (request.status !== 'verified') {
      return new Response(JSON.stringify({ error: `Request is not awaiting review (status: ${request.status})` }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Service-role client for the parts of this that need to bypass RLS
    // (updating reviewed_by/status, invoking the internal fulfillment
    // functions the same way autonomous-compliance-agent used to).
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const now = new Date().toISOString()

    await supabase
      .from('rights_requests')
      .update({ reviewed_by: user_id, reviewed_at: now, review_notes: notes ?? null, updated_at: now })
      .eq('id', rights_request_id)

    if (decision === 'reject') {
      await supabase
        .from('rights_requests')
        .update({ status: 'rejected', resolved_at: now })
        .eq('id', rights_request_id)

      await supabase.from('compliance_events').insert({
        tenant_id,
        event_type: 'RIGHTS_REQUEST_REJECTED',
        actor_id: user_id,
        actor_role: role,
        subject_type: 'rights_requests',
        subject_id: rights_request_id,
        payload: { notes: notes ?? null, right_type: request.right_type, source_channel: request.source_channel },
      })

      return new Response(JSON.stringify({ success: true, status: 'rejected' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // decision === 'approve' -- now actually fulfil, using the exact same
    // internal (service-role) call pattern autonomous-compliance-agent
    // used to invoke right after OTP verification, just gated behind this
    // authenticated human decision instead.
    await supabase.from('compliance_events').insert({
      tenant_id,
      event_type: 'RIGHTS_REQUEST_APPROVED',
      actor_id: user_id,
      actor_role: role,
      subject_type: 'rights_requests',
      subject_id: rights_request_id,
      payload: { notes: notes ?? null, right_type: request.right_type, source_channel: request.source_channel },
    })

    if (request.right_type === 'erasure') {
      const { data: records } = await supabase
        .from('pii_inventory')
        .select('id')
        .eq('tenant_id', tenant_id)
        .eq('data_principal_phone', request.data_principal_phone)
        .is('deleted_at', null)

      let erasedCount = 0
      for (const record of records || []) {
        const { error: erasureError } = await supabase.functions.invoke('process-erasure', {
          body: { pii_inventory_id: record.id, tenant_id, reason: 'Rights request approved by staff' },
        })
        if (!erasureError) erasedCount++
      }

      await supabase
        .from('rights_requests')
        .update({ status: 'completed', resolved_at: new Date().toISOString() })
        .eq('id', rights_request_id)

      await supabase.rpc('log_to_audit_ledger', {
        p_actor_id: user_id,
        p_actor_type: 'staff',
        p_action_type: 'ERASURE_COMPLETED',
        p_target_type: 'tenant',
        p_target_id: tenant_id,
        p_target_phone: request.data_principal_phone,
        p_tenant_id: tenant_id,
        p_purpose_code: 'RIGHT_TO_ERASURE',
        p_purpose_description: `Approved by staff, ${erasedCount} record(s) erased`,
      })

      return new Response(JSON.stringify({ success: true, status: 'completed', erased_count: erasedCount }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    } else if (request.right_type === 'access') {
      const { data: accessResult, error: accessError } = await supabase.functions.invoke('process-access-request', {
        body: { rights_request_id },
      })

      if (accessError) {
        return new Response(JSON.stringify({ error: 'Approved, but fulfillment failed', detail: String(accessError) }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      return new Response(JSON.stringify({ success: true, status: 'completed', records: accessResult?.records ?? [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    } else {
      // correction: no automated fulfillment function exists yet (the
      // actual data change requires a staff member to edit the specific
      // field, not something safely automatable the same way erasure/
      // access are) -- mark in_progress so staff know it's approved and
      // actioned outside this flow, and log the approval for the trail.
      await supabase
        .from('rights_requests')
        .update({ status: 'in_progress' })
        .eq('id', rights_request_id)

      return new Response(JSON.stringify({ success: true, status: 'in_progress', note: 'Correction approved -- apply the data change manually, then mark completed.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    console.error('approve-rights-request error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
