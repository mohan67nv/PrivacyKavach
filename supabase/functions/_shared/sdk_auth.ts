/**
 * Auth for the public Consent SDK API. Distinct from _shared/auth.ts's
 * requireAuth(), which expects a Supabase user session -- these endpoints
 * are called from a third-party website's own browser JS with no Supabase
 * session at all.
 *
 * Security model: the key handed to a business (pk_live_...) is a
 * PUBLISHABLE key, meant to be embedded directly in the widget's page
 * source. That's safe because it can only:
 *   - create a new consent request scoped to the issuing tenant
 *   - act on (respond to / read the status of) one specific consent
 *     request, and only if the caller also knows that request's id (a
 *     128-bit random UUID, not enumerable -- the same capability-token
 *     pattern already used for push-login's challenge_token)
 * It cannot list, search, or act on any consent request it wasn't handed
 * the id for, cannot read other tenants' data, and is rate-limited per key
 * (see the callers in sdk-create-consent-request/sdk-respond-consent) to
 * bound abuse from a key that's necessarily public.
 */
import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { UnauthorizedError } from './auth.ts';

export interface SdkKeyContext {
  tenantId: string;
  apiKeyId: string;
  environment: 'live' | 'test';
  createdBy: string;
}

async function sha256Hex(input: string): Promise<string> {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateApiKey(environment: 'live' | 'test'): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `pk_${environment}_${hex}`;
}

export async function hashApiKey(key: string): Promise<string> {
  return sha256Hex(key);
}

export async function requireApiKey(req: Request, supabase: SupabaseClient): Promise<SdkKeyContext> {
  const authHeader = req.headers.get('Authorization') || '';
  const key = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();

  if (!key || !key.startsWith('pk_')) {
    throw new UnauthorizedError('Missing or malformed API key');
  }

  const keyHash = await hashApiKey(key);
  const { data: apiKey, error } = await supabase
    .from('tenant_api_keys')
    .select('id, tenant_id, status, environment, created_by')
    .eq('key_hash', keyHash)
    .maybeSingle();

  if (error || !apiKey || apiKey.status !== 'active') {
    throw new UnauthorizedError('Invalid or revoked API key');
  }
  if (!apiKey.created_by) {
    // Every real key is created by sdk-create-api-key, which always sets
    // created_by from the authenticated caller -- this should be
    // unreachable, but consent_artifacts.data_fiduciary_id is NOT NULL, so
    // fail loudly here rather than let a downstream insert throw an opaque
    // "Failed to create consent request".
    throw new UnauthorizedError('This API key has no associated owner and cannot be used');
  }

  // Best-effort usage stamp -- never let this block or fail the actual request.
  await supabase.from('tenant_api_keys').update({ last_used_at: new Date().toISOString() }).eq('id', apiKey.id);

  return { tenantId: apiKey.tenant_id, apiKeyId: apiKey.id, environment: apiKey.environment, createdBy: apiKey.created_by };
}
