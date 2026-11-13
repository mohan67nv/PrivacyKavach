/**
 * Function: push-login-status
 * Description: Polled by the browser that initiated a push login. Public by
 * necessity (no session exists yet), but the challenge_token is a 128-bit random
 * value known only to the browser that created it and the mobile app that received
 * it via FCM -- there's nothing to enumerate or guess.
 */

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const challengeToken: string | undefined = body.token;
    if (!challengeToken) {
      return new Response(JSON.stringify({ error: 'Missing token' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: challenge, error } = await supabase
      .from('authenticator_sessions')
      .select('status, challenge_expires_at, redeem_token_hash, redeem_token_expires_at, redeemed_at, id')
      .eq('challenge_token', challengeToken)
      .single();

    if (error || !challenge) {
      return new Response(JSON.stringify({ status: 'not_found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const isExpired = new Date(challenge.challenge_expires_at) < new Date();
    if (isExpired && challenge.status === 'pending') {
      await supabase.from('authenticator_sessions').update({ status: 'expired' }).eq('id', challenge.id);
      return new Response(JSON.stringify({ status: 'expired' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (challenge.status !== 'approved') {
      return new Response(JSON.stringify({ status: challenge.status }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Approved -- hand back the redeem token if it hasn't expired. Supabase's own
    // token is single-use at the point of actual redemption (auth.verifyOtp), so
    // handing it back on a retried poll is safe (lets a failed first attempt retry).
    if (!challenge.redeem_token_hash || new Date(challenge.redeem_token_expires_at) < new Date()) {
      return new Response(JSON.stringify({ status: 'expired' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (!challenge.redeemed_at) {
      await supabase.from('authenticator_sessions').update({ redeemed_at: new Date().toISOString() }).eq('id', challenge.id);
    }

    return new Response(JSON.stringify({
      status: 'approved',
      tokenHash: challenge.redeem_token_hash,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
