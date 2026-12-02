-- V1 Launch Readiness Phase 3 Story 3.7: schedule the four real,
-- correct, previously-never-scheduled functions that only had a
-- code-only path: check-sla-deadlines, check-evidence-staleness,
-- vendor-review-cron, check-consent-expiry.
--
-- pg_cron and pg_net are both already enabled on this project (Supabase
-- Cloud default) -- confirmed live, not assumed; CREATE EXTENSION IF NOT
-- EXISTS kept here anyway so this migration is self-contained on any
-- future project where they aren't yet enabled.
--
-- Auth: cron.schedule's job body is plain SQL, and calling an HTTPS edge
-- function needs a real bearer token in the request -- embedding a real
-- service_role key or CRON_SECRET as a literal in this file (committed
-- to git) would defeat the purpose of every other secret in this
-- codebase being kept out of version control. Instead this references
-- them by name via vault.decrypted_secrets, which were seeded once,
-- out-of-band, directly against the live project (see this migration's
-- own comments below for the exact names expected: 'service_role_key',
-- 'project_url', 'cron_secret'). A fresh environment replaying this
-- migration chain needs those three vault secrets seeded first -- see
-- docs/Audit/KNOWN_GAPS.md.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- check-sla-deadlines: verify_jwt=true at the gateway, no code-level
-- auth check of its own -- needs a real Authorization: Bearer
-- <service_role_key>. DPDP SLA breach detection (72hr rights-request,
-- 30-day grievance, breach-notification deadlines) -- hourly is frequent
-- enough that a breach is caught within an hour of crossing its
-- deadline, not frequent enough to be wasteful.
SELECT cron.schedule(
  'check-sla-deadlines-hourly',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/check-sla-deadlines',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);

-- vendor-review-cron: same auth shape as check-sla-deadlines. Vendor DPA
-- review cadence is a days-to-weeks concern, not hours -- daily.
SELECT cron.schedule(
  'vendor-review-cron-daily',
  '0 3 * * *',
  $$
  SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/vendor-review-cron',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);

-- check-consent-expiry: same auth shape. Consent validity windows are
-- day-granularity, not hour-granularity -- daily.
SELECT cron.schedule(
  'check-consent-expiry-daily',
  '0 4 * * *',
  $$
  SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/check-consent-expiry',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key')
    ),
    body := '{}'::jsonb
  );
  $$
);

-- check-evidence-staleness: verify_jwt=false at the gateway -- this
-- function checks its own x-cron-secret header against CRON_SECRET (see
-- that function's index.ts; the previous version of this check was dead
-- code -- an empty if-block that enforced nothing -- fixed alongside
-- this migration). Evidence staleness (60/90-day thresholds) is a daily
-- concern.
SELECT cron.schedule(
  'check-evidence-staleness-daily',
  '0 5 * * *',
  $$
  SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/check-evidence-staleness',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
