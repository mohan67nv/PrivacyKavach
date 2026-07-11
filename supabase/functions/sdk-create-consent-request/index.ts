/**
 * Function: sdk-create-consent-request
 * Description: Consent SDK core API -- creates a new consent request for
 * a data principal, called directly from a business's website (via the
 * <kavach-consent> widget or a raw fetch) using their publishable API key.
 * Public by design; see _shared/sdk_auth.ts for the security model.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { requireApiKey } from "../_shared/sdk_auth.ts";
import { UnauthorizedError } from "../_shared/auth.ts";
import { sdkVersionHeaders, readClientSdkVersion } from "../_shared/sdk_version.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-kavach-sdk-version',
  // Cross-origin fetch only exposes a small default set of response
  // headers to JS (Cache-Control, Content-Type, etc.) unless explicitly
  // listed here -- without this, the widget's res.headers.get('deprecation')
  // check would always read null even when the header is really on the wire.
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

    const { tenantId, apiKeyId, createdBy } = await requireApiKey(req, supabase);

    // This key is public (embedded in third-party page source) -- rate
    // limit by IP and by target phone the same way send-otp does.
    const rateLimiter = new PostgresRateLimiter(supabase, logger);
    const ipAllowed = await rateLimiter.checkLimit(ipAddress, 'sdk-create-consent-request', 20, 600);
    if (!ipAllowed) {
      return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const purposeCode: string | undefined = body.purposeCode;
    const dataPrincipalPhone: string | undefined = body.dataPrincipalPhone;
    const dataPrincipalName: string | undefined = body.dataPrincipalName;
    const dataPrincipalEmail: string | undefined = body.dataPrincipalEmail;
    const languageCode: string = body.languageCode || 'en';

    if (!purposeCode || typeof purposeCode !== 'string') {
      return new Response(JSON.stringify({ error: 'purposeCode is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!dataPrincipalPhone || !/^\d{10}$/.test(dataPrincipalPhone)) {
      return new Response(JSON.stringify({ error: 'dataPrincipalPhone must be a valid 10-digit number' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const phoneAllowed = await rateLimiter.checkLimit(dataPrincipalPhone, 'sdk-create-consent-request-phone', 10, 600);
    if (!phoneAllowed) {
      return new Response(JSON.stringify({ error: 'Too many requests for this phone number. Please try again later.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate purposeCode against the real catalog rather than trusting an
    // arbitrary caller-supplied string.
    const { data: purpose, error: purposeError } = await supabase
      .from('purpose_catalog')
      .select('code, description, requires_explicit_consent')
      .eq('code', purposeCode)
      .maybeSingle();

    if (purposeError || !purpose) {
      return new Response(JSON.stringify({ error: `Unknown purposeCode '${purposeCode}'` }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: template } = await supabase
      .from('consent_templates')
      .select('template_text')
      .eq('purpose_code', purposeCode)
      .eq('language_code', languageCode)
      .maybeSingle();

    const { data: tenant } = await supabase
      .from('tenants')
      .select('business_name')
      .eq('id', tenantId)
      .single();

    const { data: consent, error: insertError } = await supabase
      .from('consent_artifacts')
      .insert({
        tenant_id: tenantId,
        data_fiduciary_id: createdBy,
        consent_type: 'sdk_widget',
        api_key_id: apiKeyId,
        data_principal_phone: dataPrincipalPhone,
        data_principal_name: dataPrincipalName ?? null,
        data_principal_email: dataPrincipalEmail ?? null,
        purpose_code: purposeCode,
        purpose_description: purpose.description,
        status: 'pending',
        artifact_json: {
          language_code: languageCode,
          origin: req.headers.get('origin') || null,
          ip_address: ipAddress,
          sdk_version: clientSdkVersion,
        },
      })
      .select('id, status, purpose_code, created_at')
      .single();

    if (insertError || !consent) {
      logger.error('sdk_create_consent_request_failed', insertError, { tenant_id: tenantId });
      throw new Error('Failed to create consent request');
    }

    logger.info('sdk_create_consent_request', { tenant_id: tenantId, consent_id: consent.id, sdk_version: clientSdkVersion });

    return new Response(JSON.stringify({
      consentRequestId: consent.id,
      status: consent.status,
      purposeCode: consent.purpose_code,
      noticeText: template?.template_text ?? purpose.description,
      businessName: tenant?.business_name ?? null,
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
