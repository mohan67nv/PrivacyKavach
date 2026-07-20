// Shared configuration for all load-test scenarios, driven entirely by
// environment variables so the same scripts can target a local Supabase
// stack or a real staging project without editing code -- pass them via
// `k6 run -e VAR=value scenarios/....js`.
//
// HARD SAFETY GUARD: refuses to run at all if SUPABASE_URL or APP_URL
// resolves to this project's known production hostname. This is a
// standing constraint, not a one-time request -- k6 load tests must
// never be executed against the live production Supabase project or the
// production dashboard. Controlled load testing happens deliberately,
// against local or staging, before any production release. This check
// is a backstop against a copy-pasted command or a stale env var, not a
// substitute for the person running these scripts knowing what they're
// targeting.

// The real hosted Supabase project this codebase's kavach-dashboard/.env.local
// points at (confirmed via repo investigation, Sprint 8). Never a valid
// load-test target.
const PRODUCTION_HOSTNAME_BLOCKLIST = [
  'wdfcnjhvfhabxewsnwvs.supabase.co',
];

function assertNotProduction(url, varName) {
  if (!url) return;
  for (const blocked of PRODUCTION_HOSTNAME_BLOCKLIST) {
    if (url.includes(blocked)) {
      throw new Error(
        `REFUSING TO RUN: ${varName}="${url}" resolves to a known production ` +
        `hostname (${blocked}). Load tests must only ever target local or ` +
        `staging environments. If this really is a non-production project ` +
        `that happens to share part of this string, that's a coincidence ` +
        `worth double-checking, not a reason to bypass this guard.`
      );
    }
  }
}

// Local Supabase CLI stack defaults (Kong gateway on the standard port,
// well-known non-secret local demo anon key -- same for every local
// Supabase instance, not a credential). Override both for staging.
const SUPABASE_URL = __ENV.SUPABASE_URL || 'http://localhost:54321';
const SUPABASE_ANON_KEY = __ENV.SUPABASE_ANON_KEY ||
  'eyJhbGciOiJFUzI1NiIsImtpZCI6ImI4MTI2OWYxLTIxZDgtNGYyZS1iNzE5LWMyMjQwYTg0MGQ5MCIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjIwOTg2NjI0NjR9.S8UhAUItNlXdggOMXCIYw2XJXOXaAvzuDYGMeLKgoCzfggi34rkkdRTA1xxgQ000e3M8uwpok-ubvWTk-WXgKA';

// The Next.js dashboard's own base URL (for scenarios hitting Next.js API
// routes like /api/process-web-upload, not Supabase directly).
const APP_URL = __ENV.APP_URL || 'http://localhost:3000';

assertNotProduction(SUPABASE_URL, 'SUPABASE_URL');
assertNotProduction(APP_URL, 'APP_URL');

export const config = {
  // Supabase Edge Functions live at <SUPABASE_URL>/functions/v1/<name>
  // whether via a locally-served `supabase functions serve` or a real
  // deployed project fronted by Kong.
  functionsUrl: `${SUPABASE_URL}/functions/v1`,
  restUrl: `${SUPABASE_URL}/rest/v1`,
  authUrl: `${SUPABASE_URL}/auth/v1`,
  supabaseUrl: SUPABASE_URL,
  anonKey: SUPABASE_ANON_KEY,
  appUrl: APP_URL,

  // Consent SDK publishable key (pk_test_.../pk_live_...) for the
  // consent-workflows and notifications scenarios. Required -- there is
  // no safe default, since it's tenant-specific. Scripts that need it
  // fail fast with a clear message if it's missing, rather than sending
  // requests that will all 401.
  sdkApiKey: __ENV.SDK_API_KEY || '',

  // Real tenant_id (UUID) to submit rights requests against. Required
  // for the rights-requests scenario.
  tenantId: __ENV.TENANT_ID || '',
  tenantSlug: __ENV.TENANT_SLUG || '',

  // A pre-seeded upload_links.link_code for the uploads scenario.
  // Defaults to the "test-code" localhost-only mock bypass (see
  // kavach-dashboard/src/app/api/process-web-upload/route.ts) so the
  // scenario has a safe, zero-setup default that never touches Supabase
  // Storage -- pass a real link code to actually exercise the Supabase
  // edge function end to end.
  uploadLinkCode: __ENV.UPLOAD_LINK_CODE || 'test-code',

  // Real, seeded test-user credentials for the dashboard-usage scenario
  // (needs a genuine Supabase Auth session; there is no login bypass).
  testUserEmail: __ENV.TEST_USER_EMAIL || '',
  testUserPassword: __ENV.TEST_USER_PASSWORD || '',

  // initiate-push-login needs a phone number belonging to a profiles row
  // with has_kavach_app=true, authenticator_enabled=true, and a non-null
  // fcm_token to actually exercise the FCM send path (see
  // supabase/functions/initiate-push-login/index.ts). Any 10-digit
  // number works for the non-push branches (rate limiting, lookup miss).
  pushTestPhonePrefix: __ENV.PUSH_TEST_PHONE_PREFIX || '9',
};
