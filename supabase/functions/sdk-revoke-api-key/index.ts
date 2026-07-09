/**
 * Function: sdk-revoke-api-key
 * Description: Revokes one of the caller's tenant's Consent SDK API keys.
 * Immediate and irreversible -- requireApiKey() checks status='active' on
 * every SDK call, so a revoked key stops working right away.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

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
    const { tenant_id, role } = await requireAuth(req);
    if (!AUTHORIZED_ROLES.includes(role)) {
      throw new UnauthorizedError("Only tenant owners/managers can revoke API keys");
    }

    const { api_key_id } = await req.json();
    if (!api_key_id) {
      return new Response(JSON.stringify({ error: 'api_key_id is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: apiKey, error } = await supabase
      .from('tenant_api_keys')
      .update({ status: 'revoked', revoked_at: new Date().toISOString() })
      .eq('id', api_key_id)
      .eq('tenant_id', tenant_id)
      .select('id, key_prefix, status')
      .single();

    if (error || !apiKey) {
      return new Response(JSON.stringify({ error: 'API key not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, apiKey }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    const status = error instanceof UnauthorizedError ? 401 : 400;
    return new Response(JSON.stringify({ error: error.message }), {
      status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
