/**
 * Function: approve-push-challenge
 * Description: Called by the mobile app after the user taps the number on their
 * device that matches what's shown on the requesting browser. Validates ownership
 * (the challenge must belong to the calling, authenticated user) and validates the
 * submitted code against the one generated at challenge creation -- this server-side
 * check is what actually defeats MFA-bombing; a mobile UI that only asked "approve?"
 * without this check would still be blindly trustable by an attacker-triggered push.
 * On a genuine match, mints a real, single-use, redeemable Supabase session token
 * for the waiting browser using the same bridging-email pattern already used for
 * OTP login -- there is no public Admin API for minting a session directly.
 */

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user_id } = await requireAuth(req);
    const { challengeToken, matchedCode, deviceId, biometricType } = await req.json();

    if (!challengeToken || !matchedCode) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: challenge, error: findError } = await supabase
      .from('authenticator_sessions')
      .select('id, user_id, display_code, status, challenge_expires_at')
      .eq('challenge_token', challengeToken)
      .eq('status', 'pending')
      .single();

    if (findError || !challenge) {
      return new Response(JSON.stringify({ error: 'Challenge not found or already processed' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Ownership check: this challenge must belong to the mobile user who is
    // approving it, not just any authenticated caller.
    if (challenge.user_id !== user_id) {
      return new Response(JSON.stringify({ error: 'This request is not for your account' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (new Date(challenge.challenge_expires_at) < new Date()) {
      await supabase.from('authenticator_sessions').update({ status: 'expired' }).eq('id', challenge.id);
      return new Response(JSON.stringify({ error: 'This login request has expired' }), {
        status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // The security-critical check: does the number the user tapped on their phone
    // actually match what was generated for this challenge?
    if (matchedCode !== challenge.display_code) {
      await supabase.from('authenticator_sessions').update({
        status: 'mismatched',
        matched_code: matchedCode,
      }).eq('id', challenge.id);

      // A wrong tap could be a fumble, or it could be someone approving a push they
      // don't actually recognize -- either way it's worth an anomaly record.
      const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user_id).single();
      if (profile?.tenant_id) {
        await supabase.from('anomaly_events').insert({
          tenant_id: profile.tenant_id,
          profile_id: user_id,
          anomaly_type: 'unauthorized_access',
          severity: 'medium',
          description: 'Push login approval submitted a non-matching code',
        });
      }

      return new Response(JSON.stringify({ error: 'That code did not match. Please try again.' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Match confirmed -- mint a real, redeemable session for the waiting browser.
    const { data: userRecord } = await supabase.auth.admin.getUserById(user_id);
    let bridgingEmail = userRecord?.user?.email;

    if (!bridgingEmail) {
      const { data: userProfile } = await supabase.from('profiles').select('phone').eq('id', user_id).single();
      const digitsOnly = (userProfile?.phone || '').replace(/\D/g, '');
      bridgingEmail = `${digitsOnly}@phone.kavach.app`;
      await supabase.auth.admin.updateUserById(user_id, { email: bridgingEmail, email_confirm: true });
    }

    const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
      type: 'magiclink',
      email: bridgingEmail,
    });

    if (linkError || !linkData?.properties?.hashed_token) {
      console.error('Failed to generate redeem token:', linkError);
      return new Response(JSON.stringify({ error: 'Failed to complete login' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    await supabase.from('authenticator_sessions').update({
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_device_id: deviceId || null,
      biometric_type: biometricType || null,
      matched_code: matchedCode,
      redeem_token_hash: linkData.properties.hashed_token,
      redeem_token_expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // 5 min to redeem
    }).eq('id', challenge.id);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
