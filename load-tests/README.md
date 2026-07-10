# Load Testing (k6)

Sprint 8 Story 1. Five scenarios covering dashboard usage, consent
workflows, rights requests, uploads, and notifications, matching the
sprint plan's stated goal: replace "we believe it scales" with a stated,
tested concurrency profile.

## Hard constraint: never run against production

**These scripts must never be executed against the live production
Supabase project or the production dashboard.** This isn't a one-time
instruction, it's a standing rule for this entire directory. Controlled
load testing happens deliberately, against local or staging, before any
production release -- not by accident from a copy-pasted command.

Every script imports `lib/config.js`, which hard-refuses to run at all if
`SUPABASE_URL` or `APP_URL` resolves to this project's known production
Supabase hostname. That's a backstop against a stale env var, not a
substitute for knowing what you're pointing these at. If you're not sure
whether an environment is safe to load-test, don't run these against it
until you are.

## What's real here, and what isn't (verification status)

Every scenario is grounded in the actual, traced code path it exercises
-- not invented endpoints. See each script's top-of-file comment for the
specific investigation behind it. Verification differs by scenario:

- **`01-dashboard-usage.js`: verified end-to-end against a real,
  non-production Supabase stack.** Running this script against a clean
  migration replay is what found and led to fixing three severe,
  previously-unknown RLS bugs (see below) -- confirmed fixed, then
  confirmed the scenario passes cleanly (100% success, 0 failures) from
  a from-scratch migration replay.
- **`02` through `05`: syntax-verified, not functionally run end-to-end.**
  This environment has the local Supabase Postgres database, Auth, and
  PostgREST running, but no local Deno Edge Functions runtime (the
  Supabase CLI itself isn't installed here, only its Docker containers)
  -- so the custom edge functions these scenarios call
  (`sdk-create-consent-request`, `submit-rights-request`,
  `process-web-upload`, `initiate-push-login`, etc.) can't be invoked
  locally. Each script was run with `k6 run --vus 1 --iterations 1`
  against a deliberately unreachable address to confirm it parses and
  executes cleanly through its full request/check logic with no
  JavaScript errors -- real verification of script correctness, but not
  a substitute for running them against a real target before relying on
  the results. **Do that first run against local/staging, not
  production, and read the results with fresh eyes before trusting
  them.**

## Real bugs found by building and running these scripts

Load testing did exactly what it's for. Running `01-dashboard-usage.js`
against a clean migration replay surfaced three severe, previously
undiscovered RLS bugs -- all fixed as part of this story (source files
fixed + a production remediation migration,
`20260804000000_sprint_8_fix_profiles_rls_recursion.sql`, since editing
migration history can't retroactively fix a policy wherever it already
ran):

1. **`profiles` RLS infinite recursion (`002_rls_policies.sql`).** Two
   policies (`Users view tenant profiles`, `Owners update staff
   profiles`) did a raw `SELECT ... FROM profiles WHERE id = auth.uid()`
   inside their own USING clause -- a policy on `profiles` querying
   `profiles` again, re-triggering itself. Postgres detects this and
   raises `infinite recursion detected in policy for relation
   "profiles"` rather than hanging -- meaning every query hitting this
   policy (any authenticated user reading a tenant colleague's profile,
   or an owner/manager updating a staff member's profile) has always
   errored outright, on every environment, since this table's RLS was
   first enabled.
2. **Cross-table RLS recursion cycle (`ca_partnerships` +
   `profiles`).** `profiles`' `CAs view partner profiles` policy queries
   `ca_partnerships`; `ca_partnerships`' `Owners view tenant
   partnerships` policy queried `profiles` right back with the same raw
   subquery -- so querying `profiles` at all could recurse through
   `ca_partnerships` and back.
3. **`pii_inventory`'s `data_principal_vault_access` policy queried
   `auth.users` directly** (`SELECT phone FROM auth.users WHERE id =
   auth.uid()`). `auth.users` is Supabase Auth's own schema table; the
   `authenticated`/`anon` roles this policy runs as are never granted
   direct SELECT on it (a standard Supabase platform convention, not
   something this project configures) -- so this failed with `permission
   denied for table users` whenever evaluated, meaning every SELECT on
   `pii_inventory` as an authenticated user has always errored outright.

All three fixed by routing through the existing
`get_user_tenant_id()`/`get_user_role()` `SECURITY DEFINER` helper
functions (which don't re-trigger RLS, since they run with their owner's
privileges) or by reading `public.profiles` instead of `auth.users`. Full
detail in the migration files' own comments.

**Implication for the CI migration testing built in Story 4
(`.github/workflows/supabase-migration-tests.yml`):** that CI verifies
migrations *apply* cleanly (no SQL errors), not that the resulting RLS
policies actually work correctly for a real query under a real role. All
three bugs above passed CI (every `CREATE POLICY` statement is
syntactically valid) and were only caught by actually running an
authenticated query against the schema they produce. Worth knowing as a
real gap in what that CI currently proves, not a reason to distrust it
for what it does prove.

## Setup

1. Install k6 if you haven't (this session installed a static binary to
   `~/.local/bin/k6` rather than needing root/apt -- see [k6's install
   docs](https://grafana.com/docs/k6/latest/set-up/install-k6/) for other
   options).
2. Have a target Supabase environment running -- local (`supabase start`,
   or the Docker containers directly if the CLI isn't installed) or a
   real non-production staging project. Never production.
3. Seed whatever test data a given scenario needs (see each script's env
   var requirements below) -- these scripts assume real rows exist, they
   don't create tenants/users/API keys for you.

## Running a scenario

```bash
k6 run \
  -e SUPABASE_URL=http://localhost:54321 \
  -e TEST_USER_EMAIL=you@example.com \
  -e TEST_USER_PASSWORD='...' \
  scenarios/01-dashboard-usage.js
```

Every variable has a comment in `lib/config.js` explaining what it's for
and which scenario needs it. Quick reference:

| Variable | Used by | Required for |
|---|---|---|
| `SUPABASE_URL` | all | Supabase base URL. Defaults to the local CLI convention (`http://localhost:54321`). |
| `APP_URL` | 04 | Next.js dashboard base URL. Defaults to `http://localhost:3000`. |
| `SUPABASE_ANON_KEY` | all | Defaults to the well-known, non-secret local Supabase CLI demo anon key. Override for staging. |
| `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` | 01, 02 (bulk) | A real, seeded Supabase Auth user. There is no login bypass. |
| `SDK_API_KEY` | 02 | A real tenant `pk_test_.../pk_live_...` publishable key. |
| `TENANT_ID` | 03 | A real tenant UUID, for `submit-rights-request`. |
| `TENANT_SLUG` | 03 | A real tenant GSTIN/slug, for `submit-grievance` (what the live public rights page actually calls). |
| `UPLOAD_LINK_CODE` | 04 | Defaults to `test-code` -- the safe, zero-setup localhost-only mock (see the script's own comment). Pass a real, pre-seeded `upload_links.link_code` to exercise the real Supabase Storage path. |
| `BULK_PII_INVENTORY_IDS` | 02 | Comma-separated real `pii_inventory` ids owned by `TENANT_ID`'s tenant, to load-test `bulk-consent-send` (Sprint 8 Story 2 -- the "1,200-parent school case"). Skipped entirely if unset. |
| `PUSH_TEST_PHONE_PREFIX` | 05 | First digit of generated phone numbers. Cosmetic only. |
| `SERVICE_ROLE_KEY` | 05 | Optional. If set, periodically drains `webhook_delivery_queue` via `webhook-dispatcher` to measure real notification throughput. Skipped without it. |
| `TARGET_VUS` | all | Override the default peak virtual-user count for the main ramping stage. |

## Interpreting rate-limited scenarios

`02-consent-workflows.js`, `03-rights-requests.js`, and
`05-notifications.js` all hit endpoints with real, deliberate rate
limits (`sdk-create-consent-request`: 20/10min per IP + 10/10min per
phone; `sdk-respond-consent`: 30/10min per IP; `submit-rights-request`:
5/10min per IP; `initiate-push-login`: 10/10min per IP + per phone --
all via `PostgresRateLimiter`, which **fails closed**: if the rate-limit
check itself errors, the request is denied, not allowed). Running from a
single k6 load-generator machine means every request shares one source
IP, so these limits will be hit almost immediately at any real VU count.

**A wall of 429s from these scenarios is the rate limiter doing exactly
its job, not the system failing under load.** Each script counts these
separately via a `rate_limited_responses` custom metric specifically so
they don't get misread as failures in the summary output. To actually
assess an endpoint's *unthrottled* capacity, either:

- Run against a disposable staging copy with the rate limit temporarily
  raised (never do this against anything real), or
- Distribute load across multiple source IPs (k6 Cloud, or your own
  distributed runners) so the per-IP limit isn't what you're measuring.

## Results

`results/` is `.gitignore`d for raw run output (JSON/CSV summaries). Use
k6's built-in summary (default) for a quick read, or `--out
json=results/run-$(date +%s).json` for something you want to diff across
runs or feed into a dashboard.

## What "1,000 concurrent dashboard opens" and "1,200-recipient consent
send" actually measure here

Per the sprint plan's literal scenarios:

- **1,000 concurrent dashboard opens** → `01-dashboard-usage.js`,
  `TARGET_VUS=1000`. Measures real backend load (session validation,
  role lookup, the three heaviest list views), not Next.js's own
  page-rendering throughput -- see the script's own comment for why
  (every dashboard page is a client component; a plain HTTP GET doesn't
  execute its post-hydration Supabase calls the way a real browser
  would, so this scenario issues them directly instead).
- **1,200-parent school case** → `02-consent-workflows.js`'s
  `bulk_consent_send` sub-scenario, via `BULK_PII_INVENTORY_IDS` with
  1,200 real ids. Exercises the actual Sprint 8 Story 2 batching path
  (`bulk-consent-send` → `delivery_queues` → `consent-notification-worker`
  → one multi-row `consent_logs` insert per drained batch) -- already
  verified for the DB-insert portion specifically (1,200 rows, ~190ms,
  zero hash collisions, documented in that story's commit); this k6
  scenario measures the `bulk-consent-send` API's own response time
  under a real request, not a repeat of that DB-level test.
- **Public rights-portal submission burst** →
  `03-rights-requests.js`, both sub-scenarios.
