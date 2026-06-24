/**
 * Function: sdk-get-consent-status
 * Description: Consent SDK core API -- fetches the current status of a
 * consent request. Used by the widget to poll after redirecting back from
 * something like a WhatsApp confirmation, or by the business's own
 * backend to check status server-side.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { requireApiKey } from "../_shared/sdk_auth.ts";
import { UnauthorizedError } from "../_shared/auth.ts";
import { sdkVersionHeaders } from "../_shared/sdk_version.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-kavach-sdk-version',
  // See sdk-create-consent-request/index.ts for why this is needed --
  // without it, the widget's res.headers.get('deprecation') would always
  // read null cross-origin even when the header is really on the wire.
  'Access-Control-Expose-Headers': 'Deprecation, Sunset, Link, X-Kavach-SDK-Api-Version',
  ...sdkVersionHeaders(),
};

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

    const { tenantId } = await requireApiKey(req, supabase);

    const rateLimiter = new PostgresRateLimiter(supabase, logger);
    const allowed = await rateLimiter.checkLimit(ipAddress, 'sdk-get-consent-status', 60, 600);
    if (!allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const consentRequestId: string | undefined = body.consentRequestId;
    if (!consentRequestId) {
      return new Response(JSON.stringify({ error: 'consentRequestId is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: consent, error } = await supabase
      .from('consent_artifacts')
      .select('id, status, purpose_code, valid_from, valid_until, created_at')
      .eq('id', consentRequestId)
      .eq('tenant_id', tenantId)
      .single();

    if (error || !consent) {
      return new Response(JSON.stringify({ error: 'Consent request not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({
      consentRequestId: consent.id,
      status: consent.status,
      purposeCode: consent.purpose_code,
      validFrom: consent.valid_from,
      validUntil: consent.valid_until,
      createdAt: consent.created_at,
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    const status = error instanceof UnauthorizedError ? 401 : 400;
    return new Response(JSON.stringify({ error: error.message || 'Request failed' }), {
      status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
