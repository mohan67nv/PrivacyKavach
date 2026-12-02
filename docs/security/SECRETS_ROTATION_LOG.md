# Secrets Rotation Log

Tracks credential-exposure findings and their remediation status. No secret values are ever recorded here — only what was affected, when, and what action was taken. This is the runbook artifact referenced by Sprint 0 of `docs/Audit/SPRINT_PLAN_V4.md`.

---

## 2026-07-09 — Sprint 0 security foundation

### Finding 1: `copilot-query/index.ts` hardcoded provider key fallbacks

- **What:** `Deno.env.get('COHERE_API_KEY') || "<literal key>"` and the same pattern for `DEEPSEEK_API_KEY`, at lines 138 and 141.
- **Exposure scope:** This file was never committed to git (confirmed via `git log --all -- supabase/functions/copilot-query/index.ts` returning empty and `git ls-files` not listing it). The exposure was local-working-directory only, plus visible in an AI assistant conversation transcript during the audit that discovered it.
- **Code fix:** Hardcoded fallback literals removed. The function now fails closed — if the env var is absent, it throws inside the existing try/catch, which triggers the same Cohere→DeepSeek fallback path that already existed for any other failure, rather than silently using a baked-in key.
- **Manual action required:** Rotate the Cohere and DeepSeek keys anyway, since they were displayed in this session's conversation history. ⬜ Not yet done — requires the Cohere console and the Azure AI resource console (`mnv-cursor-resource`, `mnv-codecto-resource`).

### Finding 2: `CREDENTIALS.md` — live production credentials in a plaintext file

- **What:** Supabase service-role key, Supabase anon key, DB password, Cloudflare R2 access key + secret key + API token, Vercel access token, 2Factor API key.
- **Exposure scope:** This file is listed in `.gitignore` (line 15) and was never committed (`git log --all -- CREDENTIALS.md` returns empty). It exists only on the local filesystem. It was, however, read and its contents displayed during this session's audit — meaning those values are present in this conversation's history even though they were never in git.
- **Code fix:** None needed — the file is correctly gitignored already. No change made to the file itself.
- **Manual action required — rotate all of the following (external dashboards only, cannot be done by the assistant):**
  - ⬜ Supabase service-role key + anon key (Supabase project settings → API)
  - ⬜ Supabase DB password
  - ⬜ Cloudflare R2 access key ID + secret access key + API token
  - ⬜ Vercel access token
  - ⬜ 2Factor.in API key
  - After rotating, update `CREDENTIALS.md` locally and any deployed environment variables (Supabase secrets, Vercel project env vars) — do not commit the file; it is gitignored by design.

### Finding 3: `db_cluster-27-01-2026@19-47-13.backup.gz` — committed database backup

- **What:** A `pg_dumpall` cluster backup (94KB compressed / ~600KB raw), containing schema, roles, and **58 tables' worth of `COPY` blocks**, including 7 rows in `auth.users` (with `encrypted_password` hashes), 7 `auth.identities`, 5 `profiles`, 2 `tenants`, 1 `ca_partnerships` row.
- **Data sensitivity assessment:** The `auth.users` rows use `@test.com` and `phone.kavach.app` placeholder addresses, consistent with seed/test data rather than real customer accounts. Password values are hashed (not plaintext), consistent with Postgres/Supabase `encrypted_password` storage. This lowers real-world harm but does not eliminate the exposure.
- **Exposure scope:** Committed in a single commit (`08034b4`, message: "Implement Surety Document Onboarding with PDF sign, UI tweaks, and mobile signature handoff" — an unrelated commit message, suggesting the file was swept in accidentally, likely via a broad `git add`). Present in the **current tree tip** of all three remote branches on the private GitHub repo `mohan67nv/PrivacyKavach`: `main`, `dev`, `kavach-v1`.
- **Code fix (done, this session):** `git rm --cached` on the current `dev` branch — stops the file from being tracked going forward. `.gitignore` updated with `*.backup.gz`, `*.backup`, `*.dump`, `*.sql.gz`, `db_cluster-*` to prevent recurrence.
- **Not yet fixed:** The file remains recoverable from git history on `main`, `dev`, and `kavach-v1` until history is rewritten and force-pushed. **This requires explicit founder confirmation before proceeding** (destructive, rewrites shared branch history on a real remote). See the open question raised in-session; track the decision and outcome here once resolved.
  - ⬜ Confirm no other local clones/collaborators depend on the current history of these branches.
  - ⬜ Run history purge (`git filter-repo --path "db_cluster-27-01-2026@19-47-13.backup.gz" --invert-paths`) across `main`, `dev`, `kavach-v1`.
  - ⬜ Force-push all three branches.
  - ⬜ Since real (if only test) password hashes were exposed, consider rotating/deleting the corresponding Supabase Auth test users regardless of history-purge timing.

### Finding 4: `restore_log.txt` — tracked psql restore output

- **What:** 1,888 lines of `psql` restore command output (line numbers, statement types, Postgres error messages). Checked for embedded secrets/connection strings — none found; this is operational noise, not a credential leak.
- **Code fix (done, this session):** `git rm --cached`, added to `.gitignore`. Low severity — bundled into this cleanup for hygiene, not as a security emergency.

### CI gap identified and closed

- **Finding:** `dashboard-ci.yml` already ran a trufflehog scan, but only on pushes/PRs touching `kavach-dashboard/**`. The other three workflows (`flutter-ci.yml`, `supabase-deploy.yml`, `fl-server-deploy.yml`) had no secret scanning at all. All four are path-filtered to their own subdirectory, so **no CI workflow would ever have been triggered by a repo-root file** like `CREDENTIALS.md` or the DB backup.
- **Fix (done, this session):** Added `.github/workflows/secret-scan.yml` — gitleaks, no path filter, runs on every push to `main`/`dev`/`kavach-v1` and every PR to `main`/`dev`. This is additive; the existing trufflehog step in `dashboard-ci.yml` is unchanged.

---

## Outstanding manual actions (cannot be done by an AI assistant — dashboard/console access required)

| # | Action | Owner | Status |
|---|---|---|---|
| 1 | Rotate Supabase service-role + anon keys, DB password | Founder | ⬜ |
| 2 | Rotate Cloudflare R2 access key, secret key, API token | Founder | ⬜ |
| 3 | Rotate Vercel access token | Founder | ⬜ |
| 4 | Rotate 2Factor.in API key | Founder | ⬜ |
| 5 | Rotate Cohere API key | Founder | ⬜ |
| 6 | Rotate DeepSeek API key (Azure AI resource) | Founder | ⬜ |
| 7 | Decide on git history purge for the DB backup exposure across `main`/`dev`/`kavach-v1` | Founder | ✅ Done (2026-07-09) |
| 8 | If purge approved: run `git filter-repo` + force-push all three branches | Assistant (on confirmation) | ✅ Done (2026-07-09) |
| 9 | Set a new `WHATSAPP_WEBHOOK_SECRET` Supabase secret, and configure the WhatsApp BSP (Gupshup/Meta) to send it back on every webhook POST (custom header `x-webhook-secret`, or a `?secret=` query param on the registered callback URL) | Founder | ⬜ **Blocking** — `whatsapp-webhook` and `autonomous-compliance-agent` now return 401 on POST without it (Sprint 1) |
| 10 | Set a new `HASH_SALT_SECRET` Supabase secret (any long random string) | Founder | ⬜ **Blocking** — `process-erasure`, `trigger-consent-bot`, `whatsapp-webhook` now throw if unset; replaces the old global `HASH_SALT` var (Sprint 1) |
| 11 | Create a Sentry project (dashboard) and set `NEXT_PUBLIC_SENTRY_DSN` + `SENTRY_DSN` in Vercel env vars | Founder | ⬜ Not blocking — dashboard Sentry init is env-gated no-op until set (Sprint 2) |
| 12 | Set `SENTRY_ORG` / `SENTRY_PROJECT` / `SENTRY_AUTH_TOKEN` in Vercel env vars (build-time only, for source map upload) | Founder | ⬜ Not blocking — source map upload is skipped entirely without `SENTRY_AUTH_TOKEN` (Sprint 2) |
| 13 | Set a `CRON_SECRET` Supabase secret (any long random string), then in Supabase Dashboard → Edge Functions → `compute-daily-trend-snapshot` → Add Cron Trigger: schedule e.g. `0 2 * * *` (daily), HTTP header `x-cron-secret: <the same value>` | Founder | ⬜ **Blocking for Sprint 6** — `compute-daily-trend-snapshot` returns 401 without the secret configured, and nothing calls this function without the Cron Trigger being set up (Sprint 6) |

---

## 2026-07-09 — Sprint 1 security hardening

### Finding: unauthenticated DPDP rights fulfillment (`process-erasure`, `process-access-request`, `process-correction`, `process-nomination`)

- **What:** all four accepted `tenant_id` (and for erasure, the raw document id) directly from an unauthenticated request body, or claimed to check an OTP but discarded/never invoked the check. Any caller with the app's public anon key could delete, read, or modify any tenant's data.
- **Fix:** wired all four to the existing `rights_requests` / `verification_sessions` OTP flow (`submit-rights-request` → `verify-rights-request`, which was already implemented correctly). Each function now requires a `rights_request_id` for a request already verified via OTP, and derives `tenant_id`/phone from that row server-side.
- **Schema change:** migration `20260722000000_sprint_1_nomination_right_type.sql` extends `rights_requests.right_type` to include `'nomination'`.

### Finding: `autonomous-compliance-agent` autonomously executed erasure with zero verification

- **What:** a single inbound WhatsApp-style message containing "delete" triggered immediate, unauthenticated key-shredding and record erasure — no OTP, no webhook signature check, no human confirmation. Directly violated the "no autonomous rights fulfillment" principle in `PRODUCT_OS.md`. It was also already accidentally non-functional (`kms_keys` table and `pii_inventory.data_principal_id` column referenced by the old code don't exist).
- **Fix:** redesigned into a two-step confirm flow — first message creates a pending `rights_requests` row and sends an OTP; a follow-up reply with that OTP triggers real fulfillment via the same verified `process-erasure`/`process-access-request` functions. Added the same shared-secret webhook check as `whatsapp-webhook`.

### Finding: pre-existing broken import

- `process-access-request`, `process-correction`, `process-nomination`, and `submit-rights-request` all imported `corsHeaders` from `../_shared/cors.ts`, a file that doesn't exist anywhere in the repo. Fixed by inlining `corsHeaders`, matching every other function.

---

## 2026-07-09 — Sprint 2 observability

### Change: Sentry added to the dashboard (`kavach-dashboard`)

- `instrumentation-client.ts` (browser), `instrumentation.ts` `register()` (server + edge runtime) — both guarded on `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN` being set; no-op otherwise, same pattern as the mobile app's existing Sentry hook.
- `src/app/global-error.tsx` — new App Router root error boundary, reports to Sentry via `captureException`.
- `next.config.js` wrapped with `withSentryConfig`; source map upload is skipped entirely unless `SENTRY_AUTH_TOKEN` is set (no build-time behavior change without it).
- See outstanding actions #11–12 above for the env vars needed to actually turn this on.

### Finding: `npm run build` fails outright, unrelated to this change

- Verified before and after the Sentry work — same failure either way. Full details in `docs/Audit/KNOWN_GAPS.md`. Flagging here too since it means there's no working production build to smoke-test *any* of this against yet.

### Change: Sentry forwarding added to the shared edge function logger

- `supabase/functions/_shared/logger.ts`'s `StdoutLogger.error()` now also forwards to Sentry when `SENTRY_DSN` is set, using a hand-rolled call to Sentry's plain envelope HTTP endpoint rather than importing an SDK -- no local Deno toolchain exists here to verify a remote esm.sh import resolves and typechecks, and a bad import in a module this widely shared (imported by many functions) would take down every one of them at cold start. The envelope POST is wrapped in try/catch and uses `EdgeRuntime.waitUntil()` when available so it can never break or block the actual response, and a malformed envelope is simply dropped by Sentry rather than erroring.
- Set the **same** `SENTRY_DSN` Supabase secret used for the dashboard's server-side init (outstanding action #11) to enable this for edge functions too -- no separate secret needed.
- Only functions that call `createLogger()`/`StdoutLogger` benefit from this; most existing functions still use raw inline `console.error`/`try-catch` and were not retrofitted (out of scope for this pass -- would be a large, mechanical, low-value change without a real Sentry account to verify against yet).

---

## 2026-07-09 — Sprint 6 predictive risk scoring

### Change: first real cron job in this codebase, needs a manual scheduling step

- `compute-daily-trend-snapshot` is a genuinely new kind of function for this repo: meant to run unattended, once daily, across every tenant. It checks an `x-cron-secret` header against a `CRON_SECRET` Supabase secret and returns 401 without it -- fails closed, same discipline as every other public/service endpoint added this project.
- Supabase's actual scheduling mechanism is a Dashboard action (Edge Functions → this function → Add Cron Trigger), not something expressible in a migration or committable to git -- same category of manual step as PITR (`docs/Audit/KNOWN_GAPS.md`) and the Sentry env vars above. See outstanding action #13.
- Also discovered while researching this: `check-sla-deadlines`, `check-evidence-staleness`, `vendor-review-cron`, and `check-consent-expiry` are **all** unscheduled too -- none of them has ever run in this codebase's history (no `pg_cron`, no GitHub Actions cron, no dashboard trigger for any of them, confirmed by grepping every migration and workflow file). `compute-daily-trend-snapshot` is the first of these five to actually get wired up. The other four are logged in `KNOWN_GAPS.md` rather than fixed here -- scheduling all five at once, now that the mechanism is established, is a reasonable follow-up but is auditing/fixing four functions' internals that weren't touched this sprint.
