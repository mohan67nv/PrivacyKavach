import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PLAN_AMOUNTS: Record<string, number> = {
  solo: 49900,       // ₹499 in paise
  partner: 149900,   // ₹1,499 in paise
  enterprise: 499900, // ₹4,999 in paise
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user_id, tenant_id } = await requireAuth(req);

    const { plan } = await req.json();
    const amount = PLAN_AMOUNTS[plan];
    if (!amount) {
      return new Response(JSON.stringify({ error: `Invalid plan: ${plan}` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';
    const credentials = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);

    // Create Razorpay order via their REST API
    const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency: 'INR',
        receipt: `kavach_${user_id.slice(0, 8)}_${Date.now()}`,
        notes: {
          plan,
          user_id,
          tenant_id,
        },
      }),
    });

    if (!orderRes.ok) {
      const errText = await orderRes.text();
      throw new Error(`Razorpay error: ${errText}`);
    }

    const order = await orderRes.json();
    const admin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );
    const { error: persistError } = await admin.from('payment_orders').insert({
      tenant_id,
      user_id,
      provider_order_id: order.id,
      plan,
      amount: order.amount,
      currency: order.currency,
      status: 'created',
    });
    if (persistError) throw new Error(`Failed to persist payment order: ${persistError.message}`);

    return new Response(
      JSON.stringify({
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: razorpayKeyId,
        plan,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error: any) {
    const status = error instanceof UnauthorizedError ? 401 : 500;
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status,
    });
  }
});
