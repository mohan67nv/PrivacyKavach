// Scenario: document uploads via the public web-upload-link flow.
//
// Real, traced end-to-end path (Sprint 8 investigation): the public
// upload page (kavach-dashboard/src/app/u/[linkCode]/page.tsx) posts
// multipart/form-data to the Next.js API route
// /api/process-web-upload, which forwards it server-to-server to the
// Supabase edge function process-web-upload using the service-role key
// -- the end user never needs a login, only a valid, unexpired
// upload_links.link_code. This is the actually-exercised path; two
// separate presigned-URL generators (api/r2-upload, generate-upload-url)
// exist in the codebase but have no callers anywhere in the frontend, so
// they're not what a real upload burst looks like today.
//
// Default target: APP_URL (the Next.js app), not SUPABASE_URL directly
// -- process-web-upload is only reachable through the Next.js route in
// the real flow (it forwards with the service-role key, which this
// script correctly never needs to know).
//
// Safe zero-setup default: UPLOAD_LINK_CODE defaults to "test-code",
// which kavach-dashboard/src/app/api/process-web-upload/route.ts
// recognizes as a local-only mock (only when APP_URL's host is
// localhost/a private IP) and returns a canned 200 without touching
// Supabase Storage or the database at all. That's sufficient to load-test
// the Next.js layer itself (routing, multipart parsing, the 1.5s
// simulated-latency mock) but NOT the real edge function or Storage
// write. Pass a real, pre-seeded upload_links.link_code via
// UPLOAD_LINK_CODE to exercise the real end-to-end path, including
// Supabase Storage -- do this only against local/staging, per this
// entire suite's standing constraint (see lib/config.js's production
// hostname guard, which covers SUPABASE_URL; this scenario's real-path
// mode also depends on APP_URL pointing somewhere non-production).

import http from 'k6/http';
import { check, sleep } from 'k6';
import { config } from '../lib/config.js';

const SAMPLE_PDF_BYTES = open('../fixtures/sample-upload.pdf', 'b');

export const options = {
  scenarios: {
    upload_burst: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '20s', target: 5 },
        { duration: '40s', target: __ENV.TARGET_VUS ? Number(__ENV.TARGET_VUS) : 20 },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<3000'], // uploads are expected to be slower than a JSON API call
  },
};

export default function () {
  const formData = {
    linkCode: config.uploadLinkCode,
    file_0: http.file(SAMPLE_PDF_BYTES, `k6-load-test-${__VU}-${__ITER}.pdf`, 'application/pdf'),
  };

  const res = http.post(`${config.appUrl}/api/process-web-upload`, formData, {
    tags: { name: 'process_web_upload' },
    timeout: '30s',
  });

  check(res, {
    'upload accepted': (r) => r.status === 200,
    'upload response has expected shape': (r) => {
      const body = r.json();
      return body && body.success === true && typeof body.filesUploaded === 'number';
    },
  });

  sleep(1 + Math.random() * 2);
}
