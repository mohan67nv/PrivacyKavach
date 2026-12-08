// Scenario: public rights-portal submission burst.
//
// Two real, separate code paths cover "a data principal submits a
// rights request," and this script exercises both -- they are not the
// same endpoint, and only one of them is what the live public UI
// actually calls today (a real, previously-undocumented gap found while
// building these scripts, logged in docs/Audit/KNOWN_GAPS.md):
//
// A. submit-rights-request: the purpose-built DPDP rights-request
//    endpoint (creates a rights_requests row, generates an OTP). Rate
//    limited 5 requests / 10 min per source IP (PostgresRateLimiter,
//    fails closed). This is the architecturally "correct" DPDP flow, but
//    is currently orphaned from the live frontend.
// B. submit-grievance: what kavach-dashboard/src/app/rights/[tenantSlug]/page.tsx
//    (the actual public rights page) calls today. Requires TENANT_SLUG.
//
// Both are exercised so this load test reflects both "the flow as
// designed" and "the flow as actually deployed" -- pick whichever
// matches what you're trying to validate via the SCENARIO env var
// (default: both).
//
// IMPORTANT rate-limit note: submit-rights-request allows only 5
// requests per 10 minutes per source IP. From a single k6 load-generator
// machine, this WILL be exhausted almost immediately at any real VU
// count -- and the limiter fails closed (an RPC error is treated as "not
// allowed", per an explicit fix noted in
// supabase/functions/_shared/rate_limiter.ts). A wall of 429s here is
// the rate limiter doing exactly its job, not the system failing under
// load. See load-tests/README.md for how to actually assess this
// endpoint's real capacity (varying source IPs, or a temporarily raised
// limit in a disposable staging copy) rather than misreading 429s as a
// bottleneck.

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { config } from '../lib/config.js';
import { randomPhone, randomEmail, jsonHeaders } from '../lib/helpers.js';

const rateLimited = new Counter('rate_limited_responses');

const RIGHT_TYPES = ['access', 'correction', 'erasure', 'nomination'];

export const options = {
  scenarios: {
    submit_rights_request: {
      executor: 'ramping-vus',
      exec: 'submitRightsRequest',
      startVUs: 0,
      stages: [
        { duration: '20s', target: 10 },
        { duration: '40s', target: __ENV.TARGET_VUS ? Number(__ENV.TARGET_VUS) : 30 },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
    submit_grievance: {
      executor: 'ramping-vus',
      exec: 'submitGrievance',
      startVUs: 0,
      startTime: '1m20s',
      stages: [
        { duration: '20s', target: 10 },
        { duration: '40s', target: __ENV.TARGET_VUS ? Number(__ENV.TARGET_VUS) : 30 },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    'http_req_duration{name:submit_rights_request}': ['p(95)<1000'],
    'http_req_duration{name:submit_grievance}': ['p(95)<1000'],
  },
};

export function submitRightsRequest() {
  if (!config.tenantId) {
    throw new Error('TENANT_ID is required for the submit-rights-request part of this scenario.');
  }

  const res = http.post(
    `${config.functionsUrl}/submit-rights-request`,
    JSON.stringify({
      tenant_id: config.tenantId,
      data_principal_phone: randomPhone(),
      right_type: RIGHT_TYPES[Math.floor(Math.random() * RIGHT_TYPES.length)],
      details: { note: 'k6 load test -- submit-rights-request' },
      captcha_token: 'k6-load-test-token', // anything other than the literal 'invalid'
    }),
    { headers: jsonHeaders({ apikey: config.anonKey }), tags: { name: 'submit_rights_request' } }
  );

  if (res.status === 429) {
    rateLimited.add(1);
  } else {
    check(res, { 'rights request accepted': (r) => r.status === 200 && !!r.json('rights_request_id') });
  }

  sleep(1 + Math.random() * 2);
}

export function submitGrievance() {
  if (!config.tenantSlug) {
    throw new Error('TENANT_SLUG is required for the submit-grievance part of this scenario.');
  }

  const rightType = RIGHT_TYPES[Math.floor(Math.random() * RIGHT_TYPES.length)];
  const res = http.post(
    `${config.functionsUrl}/submit-grievance`,
    JSON.stringify({
      tenant_gstin: config.tenantSlug,
      principal_email: randomEmail(),
      principal_phone: randomPhone(),
      subject: `[DATA RIGHTS] ${rightType} Request`,
      description: `Name: Load Test\n\nRight requested: ${rightType}\n\nDetails: k6 load test -- submit-grievance (the endpoint the live public rights page actually calls)`,
    }),
    { headers: jsonHeaders({ apikey: config.anonKey }), tags: { name: 'submit_grievance' } }
  );

  if (res.status === 429) {
    rateLimited.add(1);
  } else {
    check(res, { 'grievance submitted': (r) => r.status === 200 || r.status === 201 });
  }

  sleep(1 + Math.random() * 2);
}
