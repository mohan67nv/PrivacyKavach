// Scenario: dashboard usage.
//
// Sprint plan calls for "1,000 concurrent dashboard opens." Real finding
// from investigating the actual dashboard (Sprint 8): every page under
// kavach-dashboard/src/app/dashboard/ is a 'use client' component -- data
// is fetched in-browser via the Supabase JS client after hydration, not
// server-rendered. A plain k6 HTTP GET against a dashboard route only
// returns the Next.js HTML/JS shell; it does not execute the page's own
// client-side fetches (k6 has no JS engine in the page, only in the test
// script itself).
//
// So this scenario deliberately targets the two things that ARE real,
// server-side load under a dashboard-open burst, matching what
// kavach-dashboard/src/middleware.ts and the client components actually
// do against Supabase:
//   1. Auth session validation (middleware calls this on every matched
//      /dashboard/* request) -- GET /auth/v1/user with the session token.
//   2. The profiles role lookup middleware does right after.
//   3. A representative set of the PostgREST reads the real client
//      components issue post-hydration (consent_artifacts, rights_requests,
//      pii_inventory) -- the follow-on load k6 itself can't trigger by
//      hitting the page route, so it's issued directly here instead.
//
// This measures real backend load faithfully; it does not measure
// Next.js's own page-rendering performance (a separate, legitimate thing
// to test, just not what's bottlenecked by "1,000 people open the
// dashboard at once" from a backend-capacity point of view).
//
// Needs a real, seeded test user (TEST_USER_EMAIL / TEST_USER_PASSWORD)
// -- there is no login bypass anywhere in this codebase (confirmed by
// investigation; the only "test-code" bypass that exists is scoped to
// the public web-upload-link flow, not dashboard auth).

import http from 'k6/http';
import { check, sleep, fail } from 'k6';
import { config } from '../lib/config.js';

export const options = {
  scenarios: {
    dashboard_opens: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50 },
        { duration: '1m', target: __ENV.TARGET_VUS ? Number(__ENV.TARGET_VUS) : 1000 },
        { duration: '2m', target: __ENV.TARGET_VUS ? Number(__ENV.TARGET_VUS) : 1000 },
        { duration: '30s', target: 0 },
      ],
      gracefulRampDown: '15s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<800'],
  },
};

export function setup() {
  if (!config.testUserEmail || !config.testUserPassword) {
    fail(
      'TEST_USER_EMAIL and TEST_USER_PASSWORD are required for this scenario. ' +
      'Seed a real test user in the target environment first -- there is no ' +
      'dashboard login bypass to fall back on.'
    );
  }

  const res = http.post(
    `${config.authUrl}/token?grant_type=password`,
    JSON.stringify({ email: config.testUserEmail, password: config.testUserPassword }),
    { headers: { 'Content-Type': 'application/json', apikey: config.anonKey } }
  );

  const ok = check(res, {
    'login succeeded': (r) => r.status === 200 && !!r.json('access_token'),
  });
  if (!ok) {
    fail(`Could not authenticate TEST_USER_EMAIL against ${config.authUrl}: ${res.status} ${res.body}`);
  }

  return { accessToken: res.json('access_token'), userId: res.json('user.id') };
}

export default function (data) {
  const authHeaders = {
    apikey: config.anonKey,
    Authorization: `Bearer ${data.accessToken}`,
  };

  // 1. What middleware does on every /dashboard/* request: validate the
  // session.
  const sessionRes = http.get(`${config.authUrl}/user`, { headers: authHeaders, tags: { name: 'auth_get_user' } });
  check(sessionRes, { 'session valid': (r) => r.status === 200 });

  // 2. Middleware's role lookup.
  const profileRes = http.get(
    `${config.restUrl}/profiles?id=eq.${data.userId}&select=role,tenant_id`,
    { headers: authHeaders, tags: { name: 'profiles_lookup' } }
  );
  check(profileRes, { 'profile lookup ok': (r) => r.status === 200 });

  sleep(0.2); // page shell/asset load, roughly

  // 3. Representative client-side reads a real dashboard page issues
  // after hydration (consent timeline, rights queue, vault inventory --
  // the three heaviest list views per the dashboard's own page code).
  const batch = http.batch([
    ['GET', `${config.restUrl}/consent_artifacts?select=id,status,purpose_code,created_at&order=created_at.desc&limit=20`, null, { headers: authHeaders, tags: { name: 'consent_artifacts_list' } }],
    ['GET', `${config.restUrl}/rights_requests?select=id,status,right_type,due_at&order=due_at.asc&limit=20`, null, { headers: authHeaders, tags: { name: 'rights_requests_list' } }],
    ['GET', `${config.restUrl}/pii_inventory?select=id,document_type,consent_status&order=created_at.desc&limit=20`, null, { headers: authHeaders, tags: { name: 'pii_inventory_list' } }],
  ]);

  check(batch[0], { 'consent_artifacts list ok': (r) => r.status === 200 });
  check(batch[1], { 'rights_requests list ok': (r) => r.status === 200 });
  check(batch[2], { 'pii_inventory list ok': (r) => r.status === 200 });

  sleep(1 + Math.random() * 2); // think time between page interactions
}
