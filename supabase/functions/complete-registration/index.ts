/**
 * Function: complete-registration
 * Description: Creates the tenant record for a newly phone-verified user and
 * promotes their profile from the bare placeholder verify-otp creates into a real
 * role/tenant-scoped account. tenant_id is never trusted from the client for an
 * *existing* tenant -- this only ever creates a brand-new tenant, and only for a
 * caller who doesn't already have one, so there's no cross-tenant takeover risk.
 */

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type RegisterRole = 'solo' | 'ca' | 'enterprise';
type RegisterPlan = 'basic' | 'premium';

const ROLE_MAP: Record<RegisterRole, { userRole: string; industry: string; subscriptionPlan: string }> = {
  solo: { userRole: 'solo_owner', industry: 'other', subscriptionPlan: 'solo' },
  ca: { userRole: 'ca_partner', industry: 'ca_firm', subscriptionPlan: 'partner' },
  enterprise: { userRole: 'enterprise_owner', industry: 'other', subscriptionPlan: 'enterprise' },
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user_id, tenant_id: existingTenantId } = await requireAuth(req);

    if (existingTenantId) {
      return new Response(
        JSON.stringify({ error: 'This account is already registered to a business.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { businessName, gstin, role, plan } = await req.json();

    if (!businessName || !role || !ROLE_MAP[role as RegisterRole]) {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const mapping = ROLE_MAP[role as RegisterRole]
    const selectedPlan: RegisterPlan = plan === 'premium' ? 'premium' : 'basic'

    // Service-role client: tenant creation is service-role-only by RLS, and this
    // function has already established (via requireAuth above) that the caller is
    // a real authenticated user with no existing tenant.
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: profile } = await supabase
      .from('profiles')
      .select('phone, email')
      .eq('id', user_id)
      .single();

    if (!profile) {
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // profiles.email is never populated for phone-based signups (verify-otp's
    // insert only sets phone/role) -- tenants.primary_email is NOT NULL, so
    // falling back to it here would fail every phone-only registration. Use
    // the auth user's own email instead, which is always set (the synthetic
    // bridging address verify-otp creates).
    let primaryEmail = profile.email;
    if (!primaryEmail) {
      const { data: authUser } = await supabase.auth.admin.getUserById(user_id);
      primaryEmail = authUser?.user?.email ?? null;
    }

    if (!primaryEmail) {
      return new Response(
        JSON.stringify({ error: 'Could not determine an email for this account' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .insert({
        business_name: businessName,
        gstin: gstin || null,
        industry: mapping.industry,
        onboarding_type: 'self',
        primary_phone: profile.phone,
        primary_email: primaryEmail,
        subscription_plan: mapping.subscriptionPlan,
        subscription_status: 'trial',
      })
      .select()
      .single();

    if (tenantError || !tenant) {
      console.error('Failed to create tenant:', tenantError);
      return new Response(
        JSON.stringify({ error: 'Failed to create business account' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        tenant_id: tenant.id,
        role: mapping.userRole,
      })
      .eq('id', user_id);

    if (profileError) {
      console.error('Failed to update profile:', profileError);
      // Roll back the tenant so the account isn't left half-registered.
      await supabase.from('tenants').delete().eq('id', tenant.id);
      return new Response(
        JSON.stringify({ error: 'Failed to finish account setup' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, tenantId: tenant.id }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
