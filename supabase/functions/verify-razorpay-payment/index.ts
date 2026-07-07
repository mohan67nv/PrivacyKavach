import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PLAN_DURATION_DAYS: Record<string, number> = {
  solo: 30,
  partner: 30,
  enterprise: 30,
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    // Verify caller
    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401,
      });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !plan) {
      return new Response(JSON.stringify({ error: 'Missing required payment verification fields' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    // Verify HMAC-SHA256 signature -- native Web Crypto instead of the
    // deno.land/x/hmac third-party package (its denopkg.com dependency
    // fails server-side bundling without an explicit --allow-import
    // flag, and there's no reason to depend on a third-party CDN for
    // something the runtime already provides natively).
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(keySecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signatureBuffer = await crypto.subtle.sign(
      'HMAC',
      cryptoKey,
      new TextEncoder().encode(`${razorpay_order_id}|${razorpay_payment_id}`)
    );
    const generatedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    if (generatedSignature !== razorpay_signature) {
      return new Response(JSON.stringify({ error: 'Payment signature verification failed.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    // Get user's tenant
    const { data: profile } = await supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (!profile?.tenant_id) {
      throw new Error('Tenant not found for user');
    }

    // Calculate new subscription expiry
    const days = PLAN_DURATION_DAYS[plan] ?? 30;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

    // Promote the service role client for this update (RLS bypass needed)
    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    await adminSupabase.from('tenants').update({
      subscription_plan: plan,
      subscription_status: 'active',
      subscription_expires_at: expiresAt,
    }).eq('id', profile.tenant_id);

    // Log payment event. This previously inserted into consent_logs with
    // action: 'SUBSCRIPTION_PAYMENT' -- not a real subscription/payment
    // concern to begin with (consent_logs' action CHECK constraint only
    // allows consent/PII lifecycle values), and performed_by/metadata
    // aren't real columns on that table either, so this insert has
    // always failed silently (no .error check) without ever blocking
    // the actual subscription update above. compliance_events (no CHECK
    // constraint on event_type, already this codebase's general-purpose
    // evidence-backbone table) is the correct home for this.
    const { error: logError } = await adminSupabase.from('compliance_events').insert({
      tenant_id: profile.tenant_id,
      event_type: 'SUBSCRIPTION_PAYMENT',
      actor_id: user.id,
      subject_type: 'tenants',
      subject_id: profile.tenant_id,
      payload: {
        plan,
        razorpay_order_id,
        razorpay_payment_id,
        expires_at: expiresAt,
      },
    });
    if (logError) {
      console.error('Failed to log SUBSCRIPTION_PAYMENT compliance event:', logError);
    }

    return new Response(
      JSON.stringify({ success: true, plan, expires_at: expiresAt }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500,
    });
  }
});
