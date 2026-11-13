/**
 * Function: initiate-push-login
 * Description: Starts a Google/Microsoft-style number-matching push login. Public
 * endpoint (the browser has no session yet at this point in the flow), scoped by
 * phone number the same way send-otp is. Only creates a challenge if the account
 * has the Kavach mobile app installed with push login enabled; every other case
 * returns canUsePush: false so the caller falls back to OTP -- this endpoint never
 * reveals whether a phone number has an account at all beyond that boolean.
 */

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { sendFCMNotification } from "../_shared/fcm.ts";
import { extractIndianNationalNumber } from "../_shared/phone.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function randomDisplayCode(): string {
  return Math.floor(Math.random() * 100).toString().padStart(2, '0');
}

function randomDecoyCode(exclude: string): string {
  let code: string;
  do {
    code = randomDisplayCode();
  } while (code === exclude);
  return code;
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const logger = createLogger(req);
  const ipAddress = req.headers.get('x-forwarded-for') || '127.0.0.1';

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const rateLimiter = new PostgresRateLimiter(supabase, logger);
    const isAllowed = await rateLimiter.checkLimit(ipAddress, 'initiate-push-login', 10, 600);
    if (!isAllowed) {
      return new Response(JSON.stringify({ error: 'Too many attempts. Please try again later.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' }
      });
    }

    const { phone, deviceInfo, ipAddress: clientIp, location } = await req.json();
    if (!phone) {
      return new Response(JSON.stringify({ error: 'Phone number is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const nationalNumber = extractIndianNationalNumber(phone);
    if (!nationalNumber) {
      return new Response(JSON.stringify({ error: 'Enter a valid 10-digit mobile number.' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    const normalizedPhone = `+91${nationalNumber}`;

    // Also rate limit per-phone so an attacker can't push-bomb one victim from many IPs.
    const phoneAllowed = await rateLimiter.checkLimit(normalizedPhone, 'initiate-push-login-phone', 10, 600);
    if (!phoneAllowed) {
      return new Response(JSON.stringify({ error: 'Too many attempts for this number. Please try again later.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' }
      });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, tenant_id, fcm_token, authenticator_enabled, has_kavach_app')
      .eq('phone', normalizedPhone)
      .maybeSingle();

    const canUsePush = !!(profile?.has_kavach_app && profile?.authenticator_enabled && profile?.fcm_token);
    if (!canUsePush) {
      return new Response(JSON.stringify({ canUsePush: false }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const displayCode = randomDisplayCode();
    const challengeToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 90 * 1000); // 90 seconds

    const { error: insertError } = await supabase
      .from('authenticator_sessions')
      .insert({
        user_id: profile!.id,
        session_type: 'web_login',
        challenge_token: challengeToken,
        challenge_expires_at: expiresAt.toISOString(),
        display_code: displayCode,
        context_title: 'Dashboard Login Request',
        context_description: `${deviceInfo || 'A device'} is trying to sign in to your account`,
        context_metadata: { device_info: deviceInfo, ip_address: clientIp, location },
        status: 'pending',
      });

    if (insertError) {
      console.error('Failed to create push login challenge:', insertError);
      return new Response(JSON.stringify({ error: 'Failed to start push login' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // 3 candidate codes for the phone: the real one plus two decoys, shuffled, so
    // the user has to actually read and match rather than tap the first option.
    const decoys = [randomDecoyCode(displayCode), randomDecoyCode(displayCode)];
    const choices = [displayCode, ...decoys].sort(() => Math.random() - 0.5);

    const fcmResult = await sendFCMNotification(profile!.fcm_token, {
      type: 'push_auth_challenge',
      challenge_token: challengeToken,
      session_type: 'web_login',
      choices: choices.join(','),
      device_info: deviceInfo || 'Unknown device',
      location: location || '',
      ip_address: clientIp || '',
      title: 'Login Approval Required',
      body: `${deviceInfo || 'A device'} is trying to sign in`,
    }, { androidChannelId: 'kavach_auth' });

    if (!fcmResult.success) {
      await supabase.from('authenticator_sessions').update({ status: 'expired' }).eq('challenge_token', challengeToken);
      return new Response(JSON.stringify({ error: 'Failed to reach your Kavach app. Try SMS instead.' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      canUsePush: true,
      challengeToken,
      displayCode,
      expiresInSeconds: 90,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (error: any) {
    console.error('initiate-push-login error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
