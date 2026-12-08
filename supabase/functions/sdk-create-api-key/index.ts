/**
 * Function: sdk-create-api-key
 * Description: Issues a new Consent SDK publishable API key for the
 * caller's tenant. The full plaintext key is returned exactly once, in
 * this response -- only its SHA-256 hash is ever stored, matching how
 * OTPs/tokens are handled elsewhere in this codebase. There is no
 * "retrieve my key later" endpoint, by design.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";
import { generateApiKey, hashApiKey } from "../_shared/sdk_auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const AUTHORIZED_ROLES = ['enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin'];

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { tenant_id, role, user_id } = await requireAuth(req);
    if (!AUTHORIZED_ROLES.includes(role)) {
      throw new UnauthorizedError("Only tenant owners/managers can create API keys");
    }

    const { label, environment } = await req.json().catch(() => ({}));
    const env: 'live' | 'test' = environment === 'test' ? 'test' : 'live';

    const plaintextKey = generateApiKey(env);
    const keyHash = await hashApiKey(plaintextKey);
    const keyPrefix = plaintextKey.slice(0, 16);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: apiKey, error } = await supabase
      .from('tenant_api_keys')
      .insert({
        tenant_id,
        key_prefix: keyPrefix,
        key_hash: keyHash,
        label: typeof label === 'string' && label.trim() ? label.trim().slice(0, 100) : null,
        environment: env,
        created_by: user_id,
      })
      .select('id, key_prefix, label, environment, status, created_at')
      .single();

    if (error || !apiKey) {
      console.error('Failed to create API key', error);
      throw new Error('Failed to create API key');
    }

    return new Response(JSON.stringify({
      success: true,
      apiKey: { ...apiKey, key: plaintextKey },
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    const status = error instanceof UnauthorizedError ? 401 : 400;
    return new Response(JSON.stringify({ error: error.message }), {
      status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
