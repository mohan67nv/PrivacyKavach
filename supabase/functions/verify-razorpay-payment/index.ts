import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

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
    const { user_id, tenant_id } = await requireAuth(req);

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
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

    if (!constantTimeEqual(generatedSignature, razorpay_signature)) {
      return new Response(JSON.stringify({ error: 'Payment signature verification failed.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: order, error: orderError } = await adminSupabase
      .from('payment_orders')
      .select('id, plan, amount, currency, status, provider_payment_id')
      .eq('provider_order_id', razorpay_order_id)
      .eq('user_id', user_id)
      .eq('tenant_id', tenant_id)
      .single();
    if (orderError || !order) {
      return new Response(JSON.stringify({ error: 'Payment order was not created by this account.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403,
      });
    }
    if (order.status === 'paid') {
      if (order.provider_payment_id !== razorpay_payment_id) {
        return new Response(JSON.stringify({ error: 'Order is already bound to another payment.' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 409,
        });
      }
      return new Response(JSON.stringify({ success: true, plan: order.plan, already_processed: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200,
      });
    }

    const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
    const credentials = btoa(`${razorpayKeyId}:${keySecret}`);
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`, {
      headers: { Authorization: `Basic ${credentials}` },
    });
    if (!paymentResponse.ok) throw new Error(`Unable to verify payment state: ${paymentResponse.status}`);
    const payment = await paymentResponse.json();
    if (payment.order_id !== razorpay_order_id || payment.amount !== order.amount ||
        payment.currency !== order.currency || !['captured', 'authorized'].includes(payment.status)) {
      return new Response(JSON.stringify({ error: 'Payment state does not match the persisted order.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    const plan = order.plan;
    const days = PLAN_DURATION_DAYS[plan] ?? 30;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

    const { data: claimedOrder, error: claimError } = await adminSupabase
      .from('payment_orders')
      .update({
        provider_payment_id: razorpay_payment_id,
        status: 'paid',
        paid_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', order.id)
      .eq('status', 'created')
      .select('id')
      .maybeSingle();
    if (claimError) throw claimError;
    if (!claimedOrder) {
      return new Response(JSON.stringify({ error: 'Payment was already processed.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 409,
      });
    }

    await adminSupabase.from('tenants').update({
      subscription_plan: plan,
      subscription_status: 'active',
      subscription_expires_at: expiresAt,
    }).eq('id', tenant_id);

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
      tenant_id,
      event_type: 'SUBSCRIPTION_PAYMENT',
      actor_id: user_id,
      subject_type: 'tenants',
      subject_id: tenant_id,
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
    const status = error instanceof UnauthorizedError ? 401 : 500;
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status,
    });
  }
});

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index++) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return diff === 0;
}
