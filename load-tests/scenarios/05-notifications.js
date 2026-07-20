// Scenario: notification burst.
//
// There is no public "send a notification" endpoint to hit directly --
// confirmed by investigation, both real notification-producing paths in
// this codebase are: (a) an internal, CRON_SECRET-gated cron worker
// (consent-notification-worker), not something a load test should call,
// and (b) queue tables fed by DB triggers, drained by cron-invoked
// dispatchers. So this scenario exercises the two genuinely real,
// reachable trigger points instead of guessing at a fake endpoint:
//
// A. initiate-push-login: the one public, unauthenticated endpoint that
//    synchronously calls sendFCMNotification() (supabase/functions/_shared/fcm.ts)
//    -- real push sends happen here, directly on the request path, for
//    any phone number matching a profiles row with has_kavach_app=true,
//    authenticator_enabled=true, and a non-null fcm_token. Rate limited
//    10 requests / 10 min per IP AND per phone (same PostgresRateLimiter
//    pattern as elsewhere) -- expect 429s at any real VU count from a
//    single test machine, same caveat as the rights-requests scenario.
//
// B. webhook_delivery_queue drain rate (optional, needs SERVICE_ROLE_KEY):
//    consent_artifacts status changes and rights_requests status changes
//    both enqueue real rows into webhook_delivery_queue via DB triggers
//    (enqueue_consent_webhook, enqueue_rights_webhook). Run
//    02-consent-workflows.js first (or alongside, via k6's --paused / a
//    shared test run) to actually populate the queue, then this
//    scenario periodically invokes webhook-dispatcher itself (the real
//    drain worker, claim_webhook_jobs SKIP LOCKED RPC under the hood) to
//    measure real processed/failed throughput. Skipped entirely without
//    SERVICE_ROLE_KEY -- webhook-dispatcher requires a valid JWT
//    (verify_jwt defaults true, no explicit config.toml entry for it)
//    and there's no public way to trigger a drain otherwise.

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { config } from '../lib/config.js';
import { randomPhone, jsonHeaders } from '../lib/helpers.js';

const rateLimited = new Counter('rate_limited_responses');
const webhooksProcessed = new Counter('webhooks_processed');
const webhooksFailed = new Counter('webhooks_failed');

export const options = {
  scenarios: {
    push_login_burst: {
      executor: 'ramping-vus',
      exec: 'pushLoginBurst',
      startVUs: 0,
      stages: [
        { duration: '20s', target: 10 },
        { duration: '40s', target: __ENV.TARGET_VUS ? Number(__ENV.TARGET_VUS) : 30 },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
    webhook_drain: {
      executor: 'constant-vus',
      exec: 'webhookDrain',
      vus: __ENV.SERVICE_ROLE_KEY ? 1 : 0,
      duration: '70s',
    },
  },
  thresholds: {
    'http_req_duration{name:initiate_push_login}': ['p(95)<1000'],
  },
};

export function pushLoginBurst() {
  const phone = randomPhone(config.pushTestPhonePrefix);

  const res = http.post(
    `${config.functionsUrl}/initiate-push-login`,
    JSON.stringify({ phone, deviceInfo: { source: 'k6-load-test' } }),
    { headers: jsonHeaders({ apikey: config.anonKey }), tags: { name: 'initiate_push_login' } }
  );

  if (res.status === 429) {
    rateLimited.add(1);
  } else {
    check(res, {
      'push-login request handled': (r) => r.status === 200,
    });
  }

  sleep(1 + Math.random() * 2);
}

export function webhookDrain() {
  const serviceRoleKey = __ENV.SERVICE_ROLE_KEY;
  if (!serviceRoleKey) return;

  const res = http.post(
    `${config.functionsUrl}/webhook-dispatcher`,
    null,
    {
      headers: jsonHeaders({ apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` }),
      tags: { name: 'webhook_dispatcher_drain' },
      timeout: '30s',
    }
  );

  const ok = check(res, { 'drain call succeeded': (r) => r.status === 200 });
  if (ok) {
    const body = res.json();
    if (body) {
      webhooksProcessed.add(body.processed || 0);
      webhooksFailed.add(body.failed || 0);
    }
  }

  sleep(2); // drain worker is meant to run periodically, not in a tight loop
}
