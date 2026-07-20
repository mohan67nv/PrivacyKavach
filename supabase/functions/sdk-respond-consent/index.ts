/**
 * Function: sdk-respond-consent
 * Description: Consent SDK core API -- records the data principal's
 * grant/deny decision for a consent request created by
 * sdk-create-consent-request. Still requires the tenant's publishable API
 * key (proves the caller is the widget on that tenant's own site) plus
 * the specific consentRequestId (a 128-bit UUID) -- knowing the id alone
 * is not enough without the key, and the key alone cannot act on a
 * request without its id.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { requireApiKey } from "../_shared/sdk_auth.ts";
import { UnauthorizedError } from "../_shared/auth.ts";
import { hashPhone } from "../_shared/phone_hash.ts";
import { sdkVersionHeaders, readClientSdkVersion } from "../_shared/sdk_version.ts";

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
  const clientSdkVersion = readClientSdkVersion(req);

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { tenantId } = await requireApiKey(req, supabase);

    const rateLimiter = new PostgresRateLimiter(supabase, logger);
    const allowed = await rateLimiter.checkLimit(ipAddress, 'sdk-respond-consent', 30, 600);
    if (!allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { consentRequestId, decision } = await req.json();
    if (!consentRequestId || (decision !== 'grant' && decision !== 'deny')) {
      return new Response(JSON.stringify({ error: "consentRequestId and decision ('grant'|'deny') are required" }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: existing, error: fetchError } = await supabase
      .from('consent_artifacts')
      .select('id, tenant_id, status, data_principal_phone')
      .eq('id', consentRequestId)
      .eq('tenant_id', tenantId)
      .single();

    if (fetchError || !existing) {
      return new Response(JSON.stringify({ error: 'Consent request not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (existing.status !== 'pending') {
      return new Response(JSON.stringify({ error: `This consent request has already been responded to (status: ${existing.status})` }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const newStatus = decision === 'grant' ? 'active' : 'denied';
    const updates: Record<string, unknown> = { status: newStatus, updated_at: new Date().toISOString() };
    if (newStatus === 'active') {
      updates.valid_from = new Date().toISOString();
    }

    const { data: consent, error: updateError } = await supabase
      .from('consent_artifacts')
      .update(updates)
      .eq('id', consentRequestId)
      .select('id, status, purpose_code, valid_from')
      .single();

    if (updateError || !consent) {
      logger.error('sdk_respond_consent_failed', updateError, { tenant_id: tenantId, consent_id: consentRequestId });
      throw new Error('Failed to record consent decision');
    }

    if (existing.data_principal_phone) {
      const phoneHash = await hashPhone(existing.data_principal_phone, tenantId);
      await supabase.from('consent_logs').insert({
        tenant_id: tenantId,
        data_principal_phone_hash: phoneHash,
        action: decision === 'grant' ? 'consent_granted' : 'consent_denied',
        consent_method: 'web',
      });
    }

    logger.info('sdk_respond_consent', { tenant_id: tenantId, consent_id: consentRequestId, decision, sdk_version: clientSdkVersion });

    return new Response(JSON.stringify({
      consentRequestId: consent.id,
      status: consent.status,
      purposeCode: consent.purpose_code,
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
