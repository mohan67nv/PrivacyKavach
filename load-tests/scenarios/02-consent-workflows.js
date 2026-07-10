// Scenario: consent workflows.
//
// Two real, independent flows in this codebase, both covered here:
//
// A. Public Consent SDK (the widget's own flow): anonymous website
//    visitor -> sdk-create-consent-request -> sdk-respond-consent.
//    Authenticated with a tenant's pk_live_/pk_test_ publishable key,
//    the same way kavach-consent.js itself calls these two endpoints.
//    This is the default scenario -- SDK_API_KEY is the only required
//    variable.
//
// B. Bulk consent send (Sprint 8 Story 2): a dashboard user triggering
//    bulk-consent-send for many pii_inventory rows at once -- the
//    "1,200-parent school case" from the sprint plan. Requires a real
//    dashboard session (TEST_USER_EMAIL/PASSWORD) and a real list of
//    pii_inventory ids owned by that tenant (BULK_PII_INVENTORY_IDS,
//    comma-separated). Skipped entirely if those aren't provided --
//    this is intentionally opt-in since it needs pre-seeded data
//    specific to the target environment, unlike flow A which only
//    needs a valid API key.
//
// IMPORTANT rate-limit note: sdk-create-consent-request is rate-limited
// 20 requests / 10 min per source IP (plus 10/10min per target phone),
// sdk-respond-consent is 30/10min per IP (see
// supabase/functions/_shared/rate_limiter.ts usage in both). A k6 run
// from a single test machine WILL hit these limits at any meaningful VU
// count within the first ~30 seconds -- that is correct, expected
// behavior being exercised, not a bug in the test. See
// load-tests/README.md's "Interpreting rate-limited scenarios" section
// before concluding "the API can't handle load" from a wall of 429s here.

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { config } from '../lib/config.js';
import { randomPurposeCode, randomPhone, jsonHeaders } from '../lib/helpers.js';

const rateLimited = new Counter('rate_limited_responses');

export const options = {
  scenarios: {
    consent_sdk_flow: {
      executor: 'ramping-vus',
      exec: 'sdkFlow',
      startVUs: 0,
      stages: [
        { duration: '20s', target: 20 },
        { duration: '1m', target: __ENV.TARGET_VUS ? Number(__ENV.TARGET_VUS) : 100 },
        { duration: '20s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
    bulk_consent_send: {
      executor: 'per-vu-iterations',
      exec: 'bulkFlow',
      vus: 1,
      iterations: __ENV.BULK_PII_INVENTORY_IDS ? 1 : 0,
      startTime: '5s',
    },
  },
  thresholds: {
    // Deliberately lenient on http_req_failed here -- 429s from the real,
    // correct rate limiter are expected and counted as "failed" by k6's
    // default status-code check. See the rate_limited_responses custom
    // metric instead for the number that's actually meaningful.
    'http_req_duration{name:sdk_create_consent_request}': ['p(95)<1000'],
    'http_req_duration{name:sdk_respond_consent}': ['p(95)<1000'],
  },
};

export function sdkFlow() {
  if (!config.sdkApiKey) {
    throw new Error('SDK_API_KEY is required for the consent-workflows scenario.');
  }

  const authHeaders = jsonHeaders({ Authorization: `Bearer ${config.sdkApiKey}` });

  const createRes = http.post(
    `${config.functionsUrl}/sdk-create-consent-request`,
    JSON.stringify({
      purposeCode: randomPurposeCode(),
      dataPrincipalPhone: randomPhone(),
      languageCode: 'en',
    }),
    { headers: authHeaders, tags: { name: 'sdk_create_consent_request' } }
  );

  if (createRes.status === 429) {
    rateLimited.add(1);
    sleep(1);
    return;
  }

  const created = check(createRes, {
    'consent request created': (r) => r.status === 200 && !!r.json('consentRequestId'),
  });
  if (!created) return;

  sleep(0.5 + Math.random()); // simulated time for the visitor to read the notice and decide

  const decision = Math.random() < 0.8 ? 'grant' : 'deny'; // realistic-ish grant/deny split
  const respondRes = http.post(
    `${config.functionsUrl}/sdk-respond-consent`,
    JSON.stringify({ consentRequestId: createRes.json('consentRequestId'), decision }),
    { headers: authHeaders, tags: { name: 'sdk_respond_consent' } }
  );

  if (respondRes.status === 429) {
    rateLimited.add(1);
  } else {
    check(respondRes, { 'consent decision recorded': (r) => r.status === 200 });
  }

  sleep(1 + Math.random());
}

export function bulkFlow() {
  const ids = (__ENV.BULK_PII_INVENTORY_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (ids.length === 0) return;

  if (!config.testUserEmail || !config.testUserPassword) {
    throw new Error('TEST_USER_EMAIL/TEST_USER_PASSWORD are required when BULK_PII_INVENTORY_IDS is set.');
  }

  const loginRes = http.post(
    `${config.authUrl}/token?grant_type=password`,
    JSON.stringify({ email: config.testUserEmail, password: config.testUserPassword }),
    { headers: { 'Content-Type': 'application/json', apikey: config.anonKey } }
  );
  const loggedIn = check(loginRes, { 'bulk flow login ok': (r) => r.status === 200 });
  if (!loggedIn) return;

  const accessToken = loginRes.json('access_token');

  const bulkRes = http.post(
    `${config.functionsUrl}/bulk-consent-send`,
    JSON.stringify({ pii_inventory_ids: ids, language: 'en' }),
    {
      headers: jsonHeaders({ apikey: config.anonKey, Authorization: `Bearer ${accessToken}` }),
      tags: { name: 'bulk_consent_send' },
      timeout: '30s',
    }
  );

  check(bulkRes, {
    'bulk send accepted': (r) => r.status === 202,
    'bulk send queued all recipients': (r) => r.status === 202 && r.json('queued') === ids.length,
  });

  console.log(`bulk-consent-send: ${bulkRes.status} ${bulkRes.body}`);
}
