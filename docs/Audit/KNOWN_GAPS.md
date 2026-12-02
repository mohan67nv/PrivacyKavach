# Known Gaps

Running log of implementation gaps discovered while doing *other* work —
things that were noticed, deliberately not fixed in the moment (out of
scope for the task at hand), and need to be picked up later. Not a full
audit; see `AUDIT_REPORT_V4.md` and `SPRINT_PLAN_V4.md` for those. Add an
entry whenever something like this turns up; remove it once fixed (note
the fix in the relevant commit instead of leaving a stale entry here).

---

## Terraform scaffold under `infra/terraform/` — CLI-verified in Sprint 10, still needs real credentials to apply

- **Where:** `infra/terraform/` and `infra/terraform/staging/`.
- **What's wrong (updated Sprint 10 Story 3):** Originally written with no
  Terraform CLI and no Supabase Personal Access Token available at all.
  Sprint 10 installed the real Terraform CLI and ran `terraform init` /
  `validate` / `plan -target=...` (with dummy `TF_VAR_*` values) against
  the real, downloaded `supabase/supabase` provider for both this
  directory's `supabase_settings` resource and a new
  `infra/terraform/staging/` module's `supabase_project` resource
  (confirmed to actually exist in the provider's schema via `terraform
  providers schema -json`, not assumed). Both modules are now confirmed
  syntactically valid and confirmed to plan cleanly with placeholder
  credentials. What's still genuinely unverified: whether
  `terraform import supabase_settings.production "$PROJECT_REF"` against
  the *real* project produces the diff the placeholder values in
  `settings.tf` assume, and whether `terraform apply` actually succeeds
  end-to-end -- both need a real Supabase Personal Access Token, which
  this environment still doesn't have. The `auth`/`database` setting
  blocks remain deliberately commented out rather than guessed.
- **Why it matters:** This is real progress, not just re-labeling --
  "syntactically valid Terraform using resources that really exist in the
  provider" is a meaningfully stronger claim than the original scaffold
  could make, and was worth verifying rather than assuming (this exact
  session found ~15 other bugs across Sprints 8-10 by insisting on real
  verification over assumed-correct code). But `apply` against the real
  project is still unproven.
- **Suggested fix:** Whoever has a real Supabase Personal Access Token +
  organization ID should run `infra/terraform/README.md`'s import-then-plan
  procedure for the settings module, and a `plan`/`apply` for the staging
  module (budget-aware -- creating a real project has a real recurring
  cost).
- **Discovered:** 2026-07-09 (original scaffold); re-verified and
  extended 2026-07-10 (Sprint 10 Story 3).
- **Status:** Open for `apply`; CLI/schema/plan-level verification done.

---

## `npm run build` fails outright -- dashboard cannot currently be deployed to production

- **Where:** `kavach-dashboard/`. Confirmed via both `next build` and
  `tsc --noEmit`.
- **What's wrong:** A production build fails on missing modules. At least:
  - `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` -- not installed,
    used by `src/app/api/r2-upload/route.ts`.
  - `@supabase/auth-helpers-nextjs` -- not installed (this package is
    deprecated upstream in favor of `@supabase/ssr`, which the rest of the
    app already uses), referenced by `dashboard/ca/upload-links`,
    `dashboard/consent`, `dashboard/dead-letter`, `dashboard/evidence`,
    `dashboard/owner/consent`, `dashboard/processing`,
    `dashboard/remediation`, `dashboard/rights/nominees`,
    `dashboard/settings/notifications`, `dashboard/timeline`,
    `dashboard/vault/review`, `dashboard/vendors`,
    `surety/upload/[linkCode]`.
  - `@/lib/supabaseClient`, `@/components/ui/{card,button,input,scroll-area}`
    -- don't exist, referenced by `scanner`, `scanner/results`.
    (`dashboard/copilot` had the same problem; fixed in Sprint 5 as part of
    rewriting it for real citation display -- it now uses the real
    `@/lib/supabase/client` + `@/lib/theme-context` conventions every other
    dashboard page uses, no shadcn/ui dependency.)
- **Why it matters:** This isn't a lint nitpick -- `next build` exits
  non-zero. Whatever CI/deploy pipeline exists for this app cannot
  currently produce a deployable production build at all. Every commit
  landing on `dev`/`main` right now is unverified against a real build.
- **Suggested fix:** Either install the missing packages (and for
  `@supabase/auth-helpers-nextjs`, migrate those pages to `@supabase/ssr`
  like the rest of the app instead of reviving a deprecated package) or
  remove/stub the pages that reference them if they're abandoned. Add a
  build check to CI so this can't silently regress again.
- **Discovered:** 2026-07-09, while verifying the new Sentry integration
  (`next.config.js`, `instrumentation(.client).ts`) didn't break the
  build -- it didn't; this failure is pre-existing and unrelated.
- **Status:** Open. Not caused by Sprint 2 work, but blocks verifying any
  future dashboard change against a real production build until fixed.

---

## Duplicate, broken, less-complete public upload page

- **Where:** `kavach-dashboard/src/app/surety/upload/[linkCode]/page.tsx`
  vs. the real one, `kavach-dashboard/src/app/u/[linkCode]/page.tsx` +
  `supabase/functions/process-web-upload`.
- **What's wrong:** Two entirely separate implementations of "upload a
  document via a public link" exist. `u/[linkCode]` is real: it POSTs to
  the `process-web-upload` edge function, which computes a real SHA-256
  file hash, creates a proper `consent_artifacts` row, and (as of Sprint
  3) enforces guardian consent for minors. `surety/upload/[linkCode]` is
  a separate, incomplete build: it imports `@supabase/auth-helpers-nextjs`
  (part of the broken-build gap above, deprecated upstream in favor of
  `@supabase/ssr`), inserts into `pii_inventory` directly from the browser
  with the anon key (relies on RLS permitting an anonymous insert, which
  the tenant-scoped `pii_inventory` policies almost certainly don't -- this
  would fail at runtime even if the build succeeded), and hardcodes
  `file_hash_sha256: 'pending-hash'` with a comment `// In prod, compute
  SHA256 of the file buffer... Simplified for demo`.
- **Why it matters:** Two upload entry points for the same purpose, one
  real and one fake, is exactly the "looks built but isn't wired in"
  pattern found repeatedly this session (fake login, fake role switcher,
  fake MFA toggle, duplicate push-auth implementations). Whoever links to
  `/surety/upload/...` instead of `/u/...` gets the broken one.
- **Suggested fix:** Confirm which route is actually linked to from
  wherever upload links are generated (`generate-upload-link` /
  `create-secure-link`), delete the other, and don't maintain two.
  Natural to fold into the future dashboard-UI pass.
- **Discovered:** 2026-07-09, while adding guardian-consent enforcement
  to the real upload path (Sprint 3 Story 2) and confirming which page
  actually calls `process-web-upload`.
- **Status:** Open.

---

## Public upload page claims client-side encryption it doesn't do

- **Where:** `kavach-dashboard/src/app/u/[linkCode]/page.tsx` (the real,
  currently-used public upload page).
- **What's wrong:** The UI displays "Zero-Trust Encryption Active --
  Your documents are encrypted entirely within your browser using
  military-grade ChaCha20-Poly1305. The server only receives unreadable
  mathematical data." `handleUpload` (lines ~181-209) does none of
  that -- it builds a plain `FormData` with the raw `File` object and
  POSTs it unencrypted to `/api/process-web-upload`, which forwards it
  unencrypted to the `process-web-upload` edge function. No
  client-side crypto of any kind runs anywhere in this file.
- **Why it matters:** This isn't a stub shown only to developers -- it's
  a specific, technical security claim shown to real end users (often
  people without a Kavach account, uploading sensitive ID/financial
  documents via a link someone sent them) about how their data is
  protected, and it's false. Worth prioritizing over most other gaps in
  this file since it's an active, user-facing misrepresentation, not
  just incomplete internal tooling.
- **Suggested fix:** Either implement real client-side encryption before
  upload (e.g. WebCrypto AES-GCM with a key derived/wrapped per
  tenant) to make the claim true, or remove/rewrite the copy to
  describe what actually happens (TLS in transit + server-side
  encryption at rest, if that's what's real -- verify before claiming
  it).
- **Discovered:** 2026-07-09, while adding guardian-consent enforcement
  to this same file (Sprint 3 Story 2).
- **Status:** Open.

---

## Marketing site footer is copy-pasted across ~18 pages with dead links

- **Where:** The exact same footer literal (logo column, `Legal` /
  `Resources` / `Developers` / `Product` / `Company` link columns, bottom
  bar) is duplicated verbatim in `kavach-dashboard/src/app/{trust-center,
  grievance-redressal, page, sla, impressum, contact-us, partners,
  data-principal-rights, developers, about-kavach, privacy-policy, docs,
  blog, pricing, faq, careers, terms-of-service, product}/page.tsx` --
  no shared `<Footer>` component.
- **What's wrong:** Several footer links have no real page behind them
  (`Documentation`, `API Reference`, `Guides`, `Examples`, `Changelog`
  under "Developers"; likely others under "Product" like `Database`,
  `Auth`, `Storage`, `Realtime`, which read like leftover Supabase
  boilerplate copy, not Kavach's actual product). Each social icon
  (`Twitter`, `Github`, `Linkedin`) links to `href="#"`.
- **Why it matters:** Fixing this properly means extracting one shared
  `<Footer>` component so it's fixed everywhere at once and can't drift
  again -- fixing a single page's copy (as was tempting while wiring
  `/developers`' real SDK content in Sprint 4) would just add a 19th
  inconsistent variant.
- **Suggested fix:** Extract `<Footer>` into a shared component, audit
  every link against real routes, remove/replace the ones with no
  backing (`Guides`, `Examples`, `Changelog`, the Supabase-flavored
  `Product` column), and fix the social links to real profiles or
  remove them.
- **Discovered:** 2026-07-09, while replacing `/developers`' fabricated
  SDK code samples and dead CTA buttons with real ones (Sprint 4).
- **Status:** Open.

---

## No trained on-device PII model -- genuine ML dependency, not an engineering gap

- **Where:** `kavach_app/lib/core/services/ai_classification_service.dart`
  (`TFLitePiiClassifierModel`), `kavach_app/assets/models/pii_model.tflite`
  (doesn't exist -- only `labels.txt` and `.gitkeep` are present).
- **What's wrong:** Sprint 5 ("AI/ML Foundation") asked for two things this
  environment genuinely cannot produce: (1) a trained TFLite document-image
  classifier, and (2) Platt/isotonic confidence calibration fit against a
  labeled dataset. Both need real labeled training data (document images by
  class) and a training pipeline -- neither exists here, and fabricating a
  placeholder `.tflite` file or a made-up calibration curve would be
  actively dishonest (a file that satisfies an "exists" check while
  classifying nothing correctly is worse than no file).
- **What *was* done instead** (everything achievable without training data):
  - Extracted a pluggable `PiiClassifierModel` interface so a real trained
    model can be swapped in later without touching the regex/keyword
    fallback logic at all (constructor-injected into `AIClassificationService`).
  - `PIIType` now covers all 16 `pii_document_type` DB values (was 12);
    added `insurance_card`/`student_id`/`biodata`/`income_proof`.
  - Fixed `TFLitePiiClassifierModel._mapLabelToType` to map all 12 label
    strings (was 7/12 -- `phone_number`, `email_address`, `address_proof`,
    `bulk_pii_list` fell through to `PIIType.none` even when the model
    *did* classify them correctly).
  - Structured regex added for passport, voter ID, phone, email (ported
    from `redact-pii`'s server-side patterns for phone/email so client and
    server agree), plus a provisional driving-license pattern. Keyword
    scoring added for the document types with no fixed ID format at all
    (bank statement, medical report, address proof, insurance card,
    student ID, biodata, income proof) -- explicitly lower confidence than
    a structured-format match, not the same flat number.
  - Confidence is no longer a single flat `0.95` for every match --
    differentiated by tier (regex-structured vs. keyword-scored) and
    documented as provisional pending real calibration, not asserted as
    correct.
  - `ModelStatus`/`ClassificationSource` now surfaced on every
    `PIIDetectionResult` so "no model available, this is a regex/keyword
    guess" is explicit and machine-readable, not just a debug-log line.
- **Suggested fix:** Commission or license a labeled Indian-document
  training set (Aadhaar/PAN/passport/etc. sample images, properly
  consented/synthetic), train a real TFLite classifier against it, and fit
  real calibration curves against held-out validation data. Until then,
  classification stays OCR+regex/keyword, which is what's actually shipped
  and correct today, not a stub pretending to be more.
- **Discovered:** 2026-07-09, scoping Sprint 5. Founder confirmed: do the
  architecture/integration work, log the model-training need as a genuine
  dependency rather than blocking or faking it.
- **Status:** Open, blocked on acquiring labeled training data.

---

## Four cron-shaped functions have never actually run (never scheduled)

- **Where:** `supabase/functions/check-sla-deadlines`,
  `check-evidence-staleness`, `vendor-review-cron`, `check-consent-expiry`.
- **What's wrong:** All four are real, written-to-loop-over-every-tenant
  functions (the "service-role + unfiltered query across all tenants on
  the target table's own timestamp column" idiom), but none of them is
  scheduled anywhere -- no `pg_cron`, no GitHub Actions cron, no Supabase
  Dashboard Cron Trigger. Confirmed by grepping every migration and
  workflow file. They've never executed outside a manual/ad-hoc invocation
  since being written.
- **Why it matters:** Rights/grievance requests never actually flip to
  `overdue` on their own, evidence never gets marked stale, vendors never
  get flagged for re-review, and expired consents never get marked
  expired -- all of the *logic* for these is real and correct, it just
  never runs.
- **Suggested fix:** `compute-daily-trend-snapshot` (Sprint 6) is the
  first function in this codebase to actually get a documented Cron
  Trigger setup path (`docs/security/SECRETS_ROTATION_LOG.md`, outstanding
  action #13) -- schedule these four the same way once that pattern is
  proven out. `check-consent-expiry` was also fixed for real (broken
  column references) in Sprint 4 but remained unscheduled even after the
  fix.
- **Discovered:** 2026-07-09, researching Sprint 6's own need for a first
  real cron job.
- **Status:** Open.

---

## `audit_ledger`'s `SLA_BREACH` action type was never added to the CHECK constraint

- **Where:** `supabase/functions/check-sla-deadlines/index.ts` calls
  `log_to_audit_ledger` with `p_action_type: 'SLA_BREACH'` in three places;
  `audit_ledger.action_type`'s CHECK constraint
  (`supabase/migrations/006_create_audit_ledger.sql`) lists a fixed set of
  values that does not include `'SLA_BREACH'`.
- **What's wrong:** Every one of those inserts violates the CHECK
  constraint and fails -- and `check-sla-deadlines` never inspects
  `.error` on that RPC call, so it fails silently, every time, forever.
  (Moot today anyway since the function has never been scheduled -- see
  the entry above -- but would still silently fail once it is.)
- **Why it matters:** SLA breaches would appear to be logged (the function
  reports success) but never actually reach the audit ledger.
- **Suggested fix:** Add `'SLA_BREACH'` to the CHECK constraint, and check
  `.error` on the RPC call so a future failure is at least visible in
  logs. Sprint 6's `compute-daily-trend-snapshot` deliberately avoided
  this path entirely -- it counts `rights_requests.status='overdue'` /
  `grievance_tickets.status='OVERDUE'` directly instead, both of which are
  correctly wired -- so nothing currently depends on this being fixed.
- **Discovered:** 2026-07-09, researching Sprint 6's SLA-breach trend
  metric.
- **Status:** Open.

---

## Mobile alert hub is a UI stub; FCM handler hardcoded to one message type

- **Where:** `kavach_app/lib/features/alerts/screens/alert_hub_screen.dart`
  (routed and reachable, but the entire body is
  `Center(child: Text('Alert Hub Screen Stub'))`);
  `kavach_app/lib/core/services/authenticator_service.dart`'s
  `_handleFCMMessage` hard-filters on
  `message.data['type'] != 'push_auth_challenge'` and silently drops
  everything else, including the new `compliance_risk_alert` type Sprint
  6's `compute-daily-trend-snapshot` now sends.
- **Why it matters:** Sprint 6's risk-alert push notifications currently
  arrive at the device (assuming `FCM_SERVER_KEY` + a registered
  `fcm_token`) but are dropped by the app before ever reaching UI, and
  there's no in-app screen to show them even if they weren't. Founder
  explicitly chose dashboard-first for this sprint (mobile alert hub +
  FCM dispatch is a real, substantial second pass, not something to force
  into the same pass).
- **Suggested fix:** Build `AlertHubScreen` for real (fetch
  `compliance_risk_alerts` for the signed-in tenant, matching the
  dashboard's `/dashboard/alerts` treatment), and either add a
  `compliance_risk_alert` branch to `_handleFCMMessage` or register a
  separate listener for non-auth message types.
- **Discovered:** 2026-07-09, Sprint 6 (predictive risk scoring).
- **Status:** Open, deferred to a mobile-focused pass per founder decision.

---

## Accessibility (WCAG AA) fixed on high-priority pages only, not all ~75

- **Where:** `kavach-dashboard/src/lib/theme-context.tsx` now has verified
  WCAG-AA-passing contrast tokens (`accentContrast`, `warningContrast`,
  `errorContrast`, `infoContrast`) and they're applied on login, register,
  dashboard layout (sidebar + both profile avatars), settings, alerts,
  copilot, and both error boundaries. **~29 more files** still use the
  failing `color: '#fff'` / `text-white` pattern on a `colors.accent`
  background -- get the current list with:
  `grep -rl "colors.accent" src/app --include=*.tsx | xargs grep -l "color: '#fff'\|text-white"`
  (run from `kavach-dashboard/`). Known ones include most of the public
  marketing pages (`page.tsx`, `pricing`, `faq`, `about-kavach`, `blog`,
  `careers`, `partners`, `docs`, `developers`, `product`, `privacy-policy`,
  `terms-of-service`, `impressum`, `contact-us`, `data-principal-rights`,
  `grievance-redressal`, `sla`, `trust-center`) and several more dashboard
  pages (`profile`, `vault`, `certificates`, `onboarding`, `team`,
  `clients/[id]`, `ca/*`).
- **What's wrong:** Same issue as the ones already fixed -- white text on
  the brand accent green fails WCAG AA contrast (as low as 2.0:1 in the
  default dark theme; needs 4.5:1).
- **Why it matters:** Real, verified accessibility failure (computed via
  actual WCAG relative-luminance contrast ratio, not guessed) on every
  primary CTA button on the pages that haven't been touched yet.
- **Suggested fix:** Same mechanical fix as the commits already made --
  replace `color: '#fff'`/`text-white` with `color: colors.accentContrast`
  (or `warningContrast`/`errorContrast`/`infoContrast` for those specific
  backgrounds) wherever it's paired with a semantic color background.
- **Also out of scope this pass:** a full manual accessibility review
  (keyboard nav, ARIA roles, icon-only buttons with no accessible name --
  found and fixed one real instance in `dashboard/settings/page.tsx` this
  way, worth checking the rest) across all ~75 pages. Lighthouse
  accessibility audits (real, verified, not simulated) were only run
  against `/login` and `/register` (both public, unauthenticated, score
  1.0/1.0) -- auditing authenticated dashboard pages the same way would
  require either creating real test users/sessions against the live
  Supabase project (declined -- this project's `.env.local` points at the
  real project, not a local/sandboxed one, and creating throwaway auth
  data there for a test run isn't something to do without asking first)
  or a proper local/staging Supabase instance to test against.
- **Discovered:** 2026-07-09, Sprint 7 (Dashboard & Mobile UX Hardening).
  Founder confirmed this scoping (representative sample + reusable
  components, not all 75 pages) explicitly.
- **Status:** Open, partially fixed.

---

## Mobile vault flows use hardcoded fake tenant/user IDs, not real auth state

- **Where:** `kavach_app/lib/features/share_receiver/share_receiver_screen.dart`,
  `guided_discovery_screen.dart`, `quick_scan_result_screen.dart` -- all
  three construct `VaultServiceConfig(tenantId: 'tenant_1', userId:
  'user_1')`, with `// TODO: Get from auth state` / `// TODO: User Auth
  State` comments already in the code acknowledging it.
- **What's wrong:** Every vault write from these three screens is
  attributed to a literal placeholder tenant/user, not whoever is actually
  signed in. Real DB writes (if RLS even permits an insert under a
  nonexistent tenant/user id at all) would be mis-attributed; more likely
  they fail outright against RLS.
- **Why it matters:** Found while wiring the offline upload queue (Sprint
  7 Story 3) into these same three files -- the queue/retry logic itself
  is correct and self-consistent (whatever id was used to enqueue is the
  same one used to retry), but it's built on top of this pre-existing
  stub. Not fixed here: the real tenant_id requires an async `profiles`
  lookup (not just a sync `Supabase.instance.client.auth.currentUser?.id`),
  which means restructuring these screens' `initState` -- a real, separate
  fix, riskier to make blind without a device to verify against.
- **Suggested fix:** Thread real auth state through (there's already an
  `authStateProvider` used correctly in `vault_provider.dart` -- these
  three screens should use the same pattern instead of hardcoding).
- **Discovered:** 2026-07-10, Sprint 7 (offline parity audit).
- **Status:** Open.

---

## Mobile offline queue has no background/connectivity-triggered retry

- **Where:** `kavach_app/lib/main.dart:15-29,76-79` (WorkManager
  `callbackDispatcher` is a literal stub -- "Process offline queue... But
  for this sprint, we just prove the framework works," just returns
  `true`; also confirmed no code anywhere ever calls
  `registerOneOffTask`/`registerPeriodicTask`, so the background isolate
  never runs at all today). `connectivity_plus: ^5.0.2` is a declared
  `pubspec.yaml` dependency with zero imports anywhere in `lib/`.
- **What's wrong:** Sprint 7 wired a real upload queue + retry
  (`VaultService.retryQueuedUploads()`, see the commits from
  2026-07-10) and calls it opportunistically when the three vault
  screens open -- but there's no trigger for the case where the app is
  already open and connectivity comes back mid-session, and no
  background retry for when the app isn't open at all.
- **Why it matters:** A file that fails to upload while the user is
  actively in the app, then regains connectivity without navigating away
  and back, sits queued until the next screen open. Not lost (the queue
  is durable), just not as prompt as it could be.
- **Suggested fix:** Wire `connectivity_plus`'s connectivity-change stream
  at the app-shell level to call `retryQueuedUploads()` for the signed-in
  tenant, and/or register a periodic WorkManager task
  (`registerPeriodicTask`, Android's minimum interval is 15 minutes) that
  reconstructs the needed services inside `callbackDispatcher`'s separate
  isolate and calls the same method. Deliberately not attempted in this
  pass -- background-isolate service reconstruction and real
  connectivity-transition behavior both need a real device/emulator to
  verify, which isn't available in this environment.
- **Discovered:** 2026-07-10, Sprint 7 (offline parity audit).
- **Status:** Open.

---

## Two mobile screens are literal stubs: Vault Explorer, Secure Viewer

- **Where:** `kavach_app/lib/features/vault/screens/vault_explorer_screen.dart`
  and `secure_viewer_screen.dart` -- both just render a single
  `Text('... Screen Stub')`.
- **Why it matters:** Checked both are reachable: `VaultOverviewScreen`
  is the main bottom-nav Vault tab (`app_shell.dart:66`, the primary,
  highest-traffic entry point -- confirmed this is the one Sprint 7's
  Hive-caching fix correctly targeted), `VaultExplorerScreen` is a
  secondary route (`router.dart:200`). Lower priority than it first
  looked, but still a dead screen on a real route.
- **Discovered:** 2026-07-10, Sprint 7 (offline parity audit).
- **Status:** Open.

---

## Dashboard vault page (`/dashboard/vault`) is entirely hardcoded mock data

- **Where:** `kavach-dashboard/src/app/dashboard/vault/page.tsx` -- the
  `documents: VaultDocument[]` array is a literal hardcoded list (comment
  directly above it reads "Real vault documents from Kavach," which is
  false). Tab counts (`{ id: 'all', label: 'All', count: 128 }` etc.) are
  hardcoded too, not derived from the (fake) document list.
- **Why it matters:** This is the main Vault page in the dashboard nav --
  a business owner or CA looking at "their" vault today is looking at
  fabricated Rajesh Sharma/Priya Patel/Dr. Vinay Gupta records, not their
  real `pii_inventory`. Blocks Sprint 7 Story 4's other half (real-time
  document sync -- "two sessions see each other's updates without a
  manual refresh"): real-time presence (who's viewing) was wired up for
  real since it only needs real signed-in identities, but subscribing to
  live document changes on top of a hardcoded array would be
  meaningless -- there's no live fetch state for a Postgres Changes
  event to invalidate.
- **Suggested fix:** Wire this page to a real `pii_inventory` fetch
  (RLS-scoped, matching the pattern `vault_provider.dart` already uses
  correctly on the mobile side), then add a `postgres_changes`
  subscription on `pii_inventory` scoped to the tenant to invalidate/
  refetch on remote insert/update -- completing Sprint 7 Story 4.
- **Discovered:** 2026-07-10, Sprint 7 (real-time presence), while wiring
  `usePresence`/`PresenceIndicator` into this exact page.
- **Status:** Open.

---

## Dashboard layout runs on a fake role switcher, not the real authenticated user

- **Where:** `kavach-dashboard/src/app/dashboard/layout.tsx`
- **What's wrong:** The sidebar/header never reads the logged-in user's
  actual profile. It hardcodes four demo identities (`Anil Sharma`,
  `Priya Patel`, `Rajesh Kumar`, `Amit Singh`) and a "Switch Role (Demo)"
  menu that just writes a role string to `localStorage` and routes to
  that role's dashboard. Name, label, and email shown in the UI are
  always one of these four, never the real profile row.
- **Why it matters:** Once real authentication is in place (it now is —
  see push login / OTP / MFA work), the dashboard chrome itself is still
  lying about who's logged in. Any screen that reads `currentUser` from
  this layout is showing fake data next to real, authenticated actions.
- **Suggested fix:** Fetch the real profile (`supabase.auth.getUser()` +
  a `profiles` row keyed on `id`) in the layout, derive `userRole` from
  `profiles.role` instead of the demo switcher, and remove the role-switch
  menu entirely (or gate it behind a real internal/dev-only flag if it's
  still useful for QA).
- **Discovered:** 2026-07-09, while wiring the real `signOut()` call into
  this same file's Sign Out button (commit `6659e7a`).
- **Status:** Open.

---

## No point-in-time recovery (PITR) / proven backup restore

- **Where:** Supabase project settings (not code).
- **What's wrong:** Sprint 2 (`SPRINT_PLAN_V4.md`) calls for enabling
  Supabase PITR, documenting RPO 24h / RTO 4h, and performing a real test
  restore. PITR is a paid-plan feature; the project isn't on a plan that
  has it yet.
- **Why it matters:** Right now there's no proven disaster-recovery path
  — a restore is assumed to work, not demonstrated. If the primary
  database is lost or corrupted, recovery time/data-loss window is
  unknown.
- **Suggested fix:** Once on a plan with PITR: enable it in Supabase
  project settings, write the RPO/RTO runbook, and actually perform +
  document a test restore (not just describe the theoretical procedure).
- **Discovered:** 2026-07-09, scoping Sprint 2 (Reliability &
  Observability). Founder confirmed: no Pro plan yet, planned within the
  next few weeks.
- **Status:** Open, blocked on plan upgrade.

---

## Two disconnected compliance-scoring systems, and dashboard overview pages are still mostly mock data

- **Where:** `supabase/migrations/003_functions.sql` (`calculate_compliance_score`,
  trigger `pii_inventory_compliance_trigger`) vs.
  `supabase/functions/evaluate-rules` + `compute-compliance-score` +
  `compliance_snapshot_history`; consumers:
  `kavach-dashboard/src/app/dashboard/solo/page.tsx`,
  `kavach-dashboard/src/app/dashboard/profile/page.tsx`,
  `kavach-dashboard/src/app/dashboard/ca/clients/page.tsx`.
- **What's wrong:** There are two independent compliance-scoring
  pipelines that don't talk to each other:
  1. **Legacy, live:** a `SECURITY DEFINER` trigger
     (`trigger_recalculate_compliance` → `calculate_compliance_score`)
     recalculates `tenants.compliance_score` automatically on every
     `pii_inventory` insert/update/delete. Simple formula (consent rate
     minus an anomaly penalty), but genuinely real-time and already
     correct. `ca/clients/page.tsx` already reads this column for real.
  2. **Newer, unused:** the rules-engine pair `evaluate-rules` /
     `compute-compliance-score`, scoring against the `dpdp_rules` table
     and writing `compliance_snapshot_history`. Nothing calls either
     function — not the dashboard, not a cron, not anything. It's dead
     code with a real implementation behind it.
  Meanwhile `solo/page.tsx` and `profile/page.tsx` don't read *either*
  system — they hardcode `complianceScore = 91` / `92`. `profile/page.tsx`
  is worse: the entire "profile" object (`Anil Sharma`, fake firm name,
  fake membership number) and the `complianceMetrics` breakdown are
  static mock data, same root problem as the fake role switcher above.
  `solo/page.tsx`'s `stats` (document counts, consents) and
  `recentActivity` feed are mock data too.
- **Why it matters:** Two things need deciding, not just coding: (a)
  whether the newer rules-engine score should replace the legacy trigger
  score as the source of truth (it's more sophisticated — configurable
  DPDP rules — but needs a real trigger/schedule to ever run), or the
  simpler live trigger stays canonical and the rules engine becomes a
  supplementary detailed breakdown; (b) fixing just the score number on
  `solo`/`profile` pages without fixing the mock data around it would
  make the page *more* misleading, not less (a real-looking number next
  to fake activity/stats).
- **Suggested fix:** Decide the scoring source of truth, then do this as
  part of the "proper dashboard UI" pass the founder already flagged
  wanting to do once other work is finalized — wire `solo`/`profile`/role
  dashboards to real tenant data (score, stats, activity) in one pass,
  not piecemeal.
- **Discovered:** 2026-07-09, scoping Sprint 2 Story 1 ("cache the
  compliance score off the dashboard load path") — that story assumed
  live on-load computation was happening; it isn't, the dashboard just
  shows fake numbers, so the story doesn't apply as written.
- **Status:** Open, deferred to a future dedicated dashboard-UI pass.

---

## 23 migration files (Sprints 6-18) were never committed to git before Sprint 8

- **Where:** `supabase/migrations/` — `20260708204000_consent_hash_trigger.sql`
  through `20260721000000_sprint_18_scanner_findings.sql` (23 files spanning
  roughly Sprint 6 through Sprint 18) showed up as untracked (`git status`)
  when this Sprint 8 commit was staged, despite being live, tested files
  already relied on throughout this session's local-Postgres migration
  replays.
- **What's wrong:** Whatever local checkout this work has been running in
  had these files on disk and applied to the local Supabase Docker Postgres
  instance, but they were never `git add`'d/committed in any prior sprint.
  Each sprint's commit only staged the specific new migration file(s) that
  sprint's story added (e.g. `099050d` only added the Sprint 8 hot-path
  index file), so files created as groundwork/scaffolding between named
  sprint stories were silently left out of every commit.
- **Why it matters:** A migration file that isn't in git can't be tested by
  CI, can't be code-reviewed, and isn't guaranteed to be what's actually
  running in any real deployed environment (local disk state and git state
  diverged silently). This directly undermines Sprint 8 Story 4's CI
  migration testing goal if left as-is — CI would only ever see the subset
  of migrations someone remembered to `git add`.
- **Suggested fix:** Done as part of this commit — all 23 files are now
  tracked. Going forward, verify `git status --short supabase/migrations/`
  is clean before ending any sprint that touches migrations, not just
  before committing the sprint's headline file.
- **Discovered:** 2026-07-10, staging the Sprint 8 `public.users` RLS bug
  fixes for commit and finding far more untracked files than were edited.
- **Status:** Fixed (files committed); process gap flagged for future
  sprints.

---

## `supabase/config.toml` has no `[db]`/`[api]`/`project_id` sections

- **Where:** `supabase/config.toml` — currently only has two
  `[functions.*]` blocks, nothing else.
- **What's wrong:** A fresh `supabase start` / `supabase db reset` from
  this checkout alone would have no `[db]` port, `[api]` port, or
  `project_id` to work from. The local Postgres stack used throughout
  Sprint 8's migration-replay work (`supabase_db_PrivacyKavach`, etc. —
  container names the Supabase CLI only generates from a `project_id` it
  read from *some* config) is clearly already running with a real
  configuration, so a fuller config existed at some point and either
  isn't checked in or was trimmed since. Not something to guess-fix by
  fabricating db/api port numbers or a project_id without knowing what
  was actually used to start the running stack.
- **Why it matters:** Anyone cloning this repo fresh and running
  `supabase start` cannot reproduce the local dev stack this session
  relied on. Doesn't block Sprint 8 Story 4's CI migration-testing (that
  CI uses a plain Postgres service container + direct `psql` replay,
  needs none of this). **Now blocks something real, though**: Sprint 10
  Story 4's new `.github/workflows/dashboard-ci.yml` `e2e` job runs
  `supabase start` to boot a local Supabase stack (Auth/Kong/PostgREST)
  for the new Playwright specs (`kavach-dashboard/e2e/`) to run against
  safely, deliberately instead of the job's old approach of building
  with real `secrets.SUPABASE_URL` (whatever project that actually
  points to couldn't be confirmed as non-production from this repo).
  That job is expected to fail in CI until this gap is fixed.
- **Suggested fix:** Whoever has the original local setup (or Supabase
  Cloud project settings to mirror) should add real `[db]`/`[api]`/
  `project_id` sections, ideally generated via `supabase init` /
  `supabase link` against the actual project rather than hand-typed.
- **Discovered:** 2026-07-10, scoping Sprint 8 Story 4's CI migration
  testing.
- **Status:** Open. No longer just a local-onboarding nicety --
  `dashboard-ci.yml`'s `e2e` job now depends on it directly (Sprint 10
  Story 4).

---

## No dashboard UI to trigger a consent send, single or bulk

- **Where:** `kavach-dashboard/src/app/dashboard/consent/page.tsx` (read-only
  timeline viewer), `kavach-dashboard/src/app/dashboard/owner/consent/page.tsx`
  (only action is revoke, no send/create action anywhere).
- **What's wrong:** Neither the pre-existing single-recipient send path
  (`trigger-consent-bot`) nor the new bulk path built for Sprint 8 Story 2
  (`bulk-consent-send` + `consent-notification-worker`) has a dashboard
  button/page that calls them. Both are real, working, callable edge
  functions with no UI trigger -- confirmed there was never one for the
  single-recipient path either before this sprint, so this isn't a
  regression, but it means the new bulk feature is API-only until a UI is
  built.
- **Why it matters:** A tenant admin can't actually kick off a "send
  consent request to 1,200 parents" batch from the product today, only
  via a direct authenticated API call. The backend now genuinely supports
  it (verified: a 1,200-row consent_logs batch insert completes in ~190ms
  with zero hash collisions), but that's not reachable from the UI yet.
- **Suggested fix:** Build a bulk-send page (recipient list from
  pii_inventory via multi-select or CSV, calls `bulk-consent-send`, polls
  `consent_send_batches` for progress) alongside a single-send action on
  the existing consent page. Also note: the bulk path doesn't accept a
  per-recipient guardian_phone override the way the single-send path
  does -- a batch containing minors needing guardian consent should still
  go through the single-send path per recipient until that's designed.
- **Discovered:** 2026-07-10, building Sprint 8 Story 2.
- **Status:** Open. Backend complete and verified; UI not built.

---

## `queue-consumer` edge function: unclear whether it's actually scheduled anywhere

- **Where:** `supabase/functions/queue-consumer/index.ts`.
- **What's wrong:** Unlike every other cron-invoked function in this
  codebase (`compute-daily-trend-snapshot`, and nominally
  `check-evidence-staleness`), this one has no `CRON_SECRET`/`x-cron-secret`
  check at all -- no auth guard of any kind. Its `webhook` and
  `consent_notification` branches are both permanent no-op stubs
  ("Simulating API call", `success = true` with no real work done), and
  both queue names are now handled for real elsewhere: `webhook` by the
  dedicated `webhook-dispatcher` (+ `claim_webhook_jobs` SKIP LOCKED RPC),
  `consent_notification` by the new `consent-notification-worker` (+
  `claim_delivery_jobs`, Sprint 8 Story 2). This function's claim query had
  no `queue_name` filter, so if it's invoked at all (from anywhere -- a
  Dashboard-configured Cron Trigger not visible from this checkout, or
  even an unauthenticated caller if `verify_jwt` isn't set on it), it
  could grab jobs meant for either dedicated worker first and silently
  mark them "completed" without ever actually sending anything.
- **Why it matters:** Left as-is, this could have silently broken the new
  bulk-consent-send feature the moment it started producing
  `consent_notification` jobs -- they'd occasionally get raced away by
  this stub and reported as sent when nothing was ever sent.
- **Suggested fix applied now:** its claim query excludes `queue_name IN
  ('webhook', 'consent_notification')`, so it can no longer touch jobs
  meant for either dedicated worker, regardless of whether/where it's
  scheduled. Did NOT add a `CRON_SECRET` requirement to it in this pass --
  if it genuinely is invoked somewhere today without one (can't verify
  Dashboard-configured Cron Triggers from this checkout), adding an auth
  requirement could break that invocation; that's a call for whoever has
  Dashboard access to make, not something to guess.
- **Discovered:** 2026-07-10, building Sprint 8 Story 2.
- **Status:** Query-filter fix applied (safe, additive-only). Whether to
  add cron-secret auth, or delete this function outright now that both
  its branches are permanently superseded, is still open.

---

## `consent-notification-worker` needs a manual Supabase Dashboard Cron Trigger

- **Where:** `supabase/functions/consent-notification-worker/index.ts`
  (new, Sprint 8 Story 2).
- **What's wrong:** This function does nothing unless something invokes
  it periodically -- it claims and processes one batch of queued
  `consent_notification` jobs per call, then returns. Cron Triggers on
  this project are configured directly in the Supabase Dashboard, not
  expressible in a migration file (same situation as
  `compute-daily-trend-snapshot`, established in Sprint 6). Nothing in
  this repo currently schedules it.
- **Why it matters:** `bulk-consent-send` will enqueue jobs correctly and
  return success, but recipients will never actually receive a WhatsApp
  message and `consent_send_batches` will stay stuck at `status: queued`
  forever until this is wired up.
- **Suggested fix:** In the Supabase Dashboard, add a Cron Trigger calling
  this function's URL every 1 minute (matching the existing
  `process_audit_ledger_queue` cron cadence in
  `20260707_pgmq_ledger.sql`) with header `x-cron-secret: $CRON_SECRET`,
  and confirm `CRON_SECRET`, `GUPSHUP_API_KEY`, `WHATSAPP_BUSINESS_NUMBER`
  are all set as function secrets.
- **Discovered:** 2026-07-10, building Sprint 8 Story 2.
- **Status:** Open, requires Dashboard access this checkout doesn't have.

---

## Same "never committed" pattern found in `supabase/functions/`, not just migrations

- **Where:** `supabase/functions/` -- at least `_shared/ConnectorInterface.ts`,
  `_shared/auth.ts`, `_shared/connectors/`, `_shared/event_writer.ts`,
  `check-evidence-staleness/`, `connector-worker/`, `generate-remediations/`,
  `queue-consumer/`, `redact-pii/`, `vendor-review-cron/`,
  `verify-rights-request/`, `webhook-dispatcher/`, `website-scanner/`, plus
  `supabase/tests/rules.test.ts`, are untracked (`git status`) as of this
  commit -- the same issue already found and fixed for 23 migration files
  earlier this sprint (see the "23 migration files... were never committed"
  entry above), now found in `supabase/functions/` too.
- **What's wrong:** `webhook-dispatcher` -- referenced repeatedly this
  sprint as "the established real, working pattern" for queue consumers
  (SKIP LOCKED batch-claim via `claim_webhook_jobs`), and directly relied
  on as prior art when designing `consent-notification-worker` -- has
  **zero commit history**. `supabase-deploy.yml`'s `deploy-functions` job
  loops over every directory under `functions/*/` and deploys it, so any
  environment's CI runner (which checks out from git, not from this local
  disk) would never have seen these functions at all -- they may only
  ever have run from whatever manual/local deploy state exists outside
  git history.
- **Why it matters:** Same as the migrations version of this gap --
  functions that aren't in git can't be code-reviewed, can't be tested by
  CI, and there's no guarantee the deployed version matches what's on
  disk here.
- **Suggested fix:** `_shared/auth.ts` was committed as part of this
  Sprint 8 Story 2 commit specifically because `bulk-consent-send` and
  `trigger-consent-bot` both depend on it -- leaving it untracked would
  have meant a fresh checkout couldn't build the very functions this
  commit adds. The rest were deliberately left untouched here (out of
  scope for "bulk consent batching," and bulk-committing ~10 unrelated
  function directories in that commit would blur its blast radius). A
  dedicated pass should `git add` the remaining ones after confirming
  each is actually the intended deployed version, same verification
  the migrations pass did before committing those.
- **Discovered:** 2026-07-10, staging the Sprint 8 Story 2 commit.
- **Status:** `_shared/auth.ts` fixed (committed, as a true dependency).
  The rest open.

---

## Sprint 8 Story 4's CI migration testing verifies migrations *apply*, not that resulting RLS policies actually *work*

- **Where:** `.github/workflows/supabase-migration-tests.yml`, and by
  extension every migration it's run against.
- **What's wrong:** That CI runs each migration file through `psql -v
  ON_ERROR_STOP=1` and checks it applies without a SQL error. A `CREATE
  POLICY` statement with a syntactically valid but logically broken
  USING clause (e.g. one that recurses, or references a table the
  querying role has no grant on) passes this CI cleanly -- the DDL
  itself is valid SQL. It's only caught by actually running an
  authenticated query against the resulting schema under the same role
  and RLS context a real user would have.
- **Why it matters:** Confirmed concretely, not hypothetically: building
  Sprint 8 Story 1's k6 load tests found three severe, previously-unknown
  RLS bugs this way (`profiles` self-referential recursion x2, a
  cross-table `profiles`/`ca_partnerships` recursion cycle, and
  `pii_inventory` querying `auth.users` with no grant to do so) -- all
  three had been silently passing this exact CI for as long as it's
  existed (since the commit before this one), because their `CREATE
  POLICY` statements were always valid DDL. Every one of them broke
  every real query that touched them, on every environment, from the
  moment they were created.
- **Suggested fix:** A meaningfully stronger CI check would additionally
  spin up PostgREST (or at least exercise a representative set of
  authenticated queries via `SET ROLE authenticated` + `SET request.jwt.claims`)
  against the replayed schema and assert real reads/writes succeed for a
  seeded test user -- not just that the migration files themselves parse.
- **Discovered:** 2026-07-10, building and running Sprint 8 Story 1's
  k6 load-test scripts against a clean local migration replay.
- **Status:** Partially fixed in Sprint 9 Story 2: a real, CI-wired
  tenant-isolation fuzz test (`supabase/tests/rls_fuzz/tenant_isolation_fuzz.sql`,
  run as a step in `supabase-migration-tests.yml`) now exercises real
  `SET ROLE authenticated` + `SET request.jwt.claims` queries against 10
  curated tables after every migration replay -- this is exactly the
  "meaningfully stronger CI check" suggested above, and building its
  seed data immediately found two more real bugs the same way (see the
  fuzz-suite-scope entry below). Coverage is 10 of ~45 RLS-enabled
  tenant-scoped tables, not exhaustive -- see that entry for the
  remaining gap.

---

## Local Supabase default role grants (anon/authenticated/service_role) aren't captured anywhere in this repo

- **Where:** Whatever bootstraps a Supabase project's standard `GRANT
  USAGE ON SCHEMA public TO anon, authenticated, service_role` +
  `ALTER DEFAULT PRIVILEGES ... GRANT ALL ON TABLES/ROUTINES/SEQUENCES`
  set -- not present in `supabase/migrations/` at all.
- **What's wrong:** These grants are what makes RLS-gated tables
  reachable by the `anon`/`authenticated` roles PostgREST executes
  queries as (RLS narrows what a granted role can see; without the grant
  at all, every query on that table is `permission denied`, full stop,
  regardless of policy correctness). On a real Supabase project (hosted
  or `supabase start`), the platform sets these up automatically once,
  outside of migrations. A `DROP SCHEMA public CASCADE` reset (used
  repeatedly this sprint for clean verification) wipes them locally,
  because nothing in this repo re-defines them.
  **Correction (2026-07-11):** re-verified against a truly
  from-scratch `public.ecr.aws/supabase/postgres:15.6.1.115` container
  running the *actual* full `supabase/migrations/*.sql` chain (not a
  `DROP SCHEMA public CASCADE` reset first) -- this image bakes
  `ALTER DEFAULT PRIVILEGES ... GRANT ALL ON TABLES/ROUTINES/SEQUENCES
  TO anon, authenticated, service_role` (plus schema `USAGE`) into
  `public` at container-bootstrap time, owned by `postgres`. Since no
  migration in this repo drops or recreates the `public` schema, those
  defaults survive the entire chain untouched -- the full 90-check
  tenant-isolation fuzz suite (`tenant_isolation_fuzz.sql`) passes
  clean with `grant_local_dev_roles.sql` never run. So CI's own replay
  scenario does **not** actually need this step; only a manual
  `DROP SCHEMA public CASCADE` local-dev reset does (confirmed by
  reproducing that exact scenario in the same container). The CI step
  is being kept anyway as a harmless, idempotent safety net (protects
  against a future base-image change silently dropping these defaults)
  and to keep one script as the single source of truth for the
  genuinely-needed local-dev case.
- **Why it matters:** Verifying the Story 1 RLS bug fixes required
  manually re-running the standard Supabase grant statements by hand
  after every clean-slate replay in this session -- they're not
  reproducible from this repo alone. If Sprint 8's CI migration testing
  is ever extended to actually exercise authenticated queries (see the
  entry above), it will hit exactly this same wall and need these grants
  added explicitly first.
- **Suggested fix:** Add a migration (or a documented one-time setup
  script, run once per fresh environment, not part of the replayable
  migration chain) with the standard grant statements, so a from-scratch
  replay -- local or CI -- produces a schema real queries can actually
  reach.
- **Discovered:** 2026-07-10, verifying the RLS recursion fixes for
  Sprint 8 Story 1 against a clean local replay -- the fixed policies
  still failed with unrelated `permission denied` errors until these
  grants were restored by hand.
- **Status:** V1 Phase 5 Story 5.3 (2026-07-11) added
  `supabase/scripts/grant_local_dev_roles.sql` as the single documented
  source of truth for these grants, used both by
  `supabase-migration-tests.yml`'s "Restore standard Supabase role
  grants" step and by local devs after a manual `DROP SCHEMA public
  CASCADE` reset. Per the correction above, the CI step itself turned
  out to be a no-op against the current base image (which already bakes
  the defaults in for a from-scratch chain replay that never drops
  `public`) -- kept as defense-in-depth, not because it's currently
  load-bearing. The local-dev `DROP SCHEMA public CASCADE` case remains
  genuinely load-bearing and is what the script exists for.

---

## Tenant-isolation fuzz suite covers 15 of ~45 RLS-enabled tenant-scoped tables

- **Where:** `supabase/tests/rls_fuzz/tenant_isolation_fuzz.sql` (Sprint
  9 Story 2; expanded in V1 Launch Readiness Phase 2 Story 2.7).
- **What's wrong:** The suite hand-seeds and checks 15 curated,
  PII/sensitive tables (`pii_inventory`, `consent_logs`,
  `consent_artifacts`, `rights_requests`, `audit_ledger`,
  `tenant_api_keys`, `vendors`, `remediation_tasks`, `grievance_tickets`,
  `evidence_items`, plus Story 2.7's `scanner_findings`,
  `knowledge_nodes`, `knowledge_edges`, `secure_links`, `upload_links`)
  rather than all ~45 RLS-enabled tables with a `tenant_id` column (or
  the further ~7 tables that are tenant-scoped indirectly via a join,
  e.g. `access_requests` via `client_id`). Building valid seed data for
  every table -- satisfying each one's specific NOT NULL columns, enum
  types, and FK chains -- is real, table-by-table effort beyond either
  story's budget.
- **Why it matters:** A regression in one of the ~30 still-uncovered
  tables' RLS policies would not be caught by this suite. The 15
  covered tables were chosen as the highest-value/most-sensitive, not
  because the rest are low-risk by any measured criteria.
- **Suggested fix:** Expand the seed/check pattern already established
  in the file (it's mechanical: seed one row per tenant satisfying the
  table's NOT NULL/FK constraints, add the table name to `v_tables`) to
  the remaining tables. No further specific priority ranking made for
  the next batch.
- **Discovered:** 2026-07-10, scoping Sprint 9 Story 2. Expanded
  2026-07-11 per Story 2.7 -- verified with a real 90-check run
  (15 tables x 6 viewer/tenant pairs) against a local Postgres replay
  matching CI's exact image, canary included, all passing.
- **Status:** Open (30 tables remain), partially addressed.

---

## Two more real, previously-unknown trigger bugs found building Sprint 9's fuzz-test seed data

- **Where:** `supabase/migrations/006_create_audit_ledger.sql` /
  `017_security_triggers.sql`, and `20260709000001_evidence_engine.sql`.
- **What's wrong:** (1) `audit_ledger.device_type`'s CHECK constraint
  never allowed `'system'`, the value `log_to_audit_ledger()` hardcodes
  for every trigger-initiated audit entry -- meaning all four of this
  codebase's "non-bypassable" audit triggers (`auto_audit_pii_vault` on
  every vault upload/update/delete, `gallery_wipe_audit`,
  `consent_artifact_hash_audit`, `erasure_status_audit`) have always
  aborted the write they were attached to, on any environment, since
  creation. (2) `trg_log_rights_compliance_event()` referenced
  `NEW.request_type`, a column that has never existed on
  `rights_requests` (real column: `right_type`) -- every insert or
  status-update on `rights_requests` has always failed the same way.
  Both found for real: building this sprint's fuzz-test seed data hit
  both on the very first insert attempt against a clean local replay,
  not from static analysis.
- **Why it matters:** These are unrelated to RLS/tenant isolation (the
  actual subject of Story 2) but are more severe in a different way --
  they don't leak data, they block the core vault-upload and
  rights-request workflows from ever completing at all, on every
  environment, silently (Postgres trigger exceptions abort the whole
  statement with no partial-success state, so this wasn't "logging
  failed but the upload succeeded" -- the upload itself has always
  failed).
- **Suggested fix:** Already fixed at source
  (`006_create_audit_ledger.sql`, `20260709000001_evidence_engine.sql`)
  plus a production remediation migration
  (`20260805000000_sprint_9_fix_audit_trigger_bugs.sql`). No further
  action needed unless production investigation reveals additional
  fallout from vault uploads having silently never succeeded before this
  fix -- worth a real production data check by whoever has DB access,
  not something inferable from this repo alone.
- **Discovered:** 2026-07-10, building Sprint 9 Story 2's fuzz test seed
  data.
- **Status:** Fixed (source + production remediation migration).

---

## Consent SDK widget's phone input doesn't visually filter as you type

- **Where:** `kavach-dashboard/public/sdk/kavach-consent.js`'s phone
  input listener (and the byte-identical `public/sdk/v1/` copy).
- **What was wrong:** `phoneInput.addEventListener('input', (e) => {
  this._state.phone = e.target.value.replace(/\D/g, '').slice(0, 10);
  });` filtered the widget's internal state (used correctly at submit
  time) but never wrote the filtered value back to the visible input,
  so a user typing `"abc9876543210"` saw exactly that in the field, not
  `"9876543210"`.
- **Fix:** V1 Launch Readiness Phase 2 Story 2.8 -- the listener now
  also sets `e.target.value = this._state.phone` after filtering.
  Deliberately not `this._render()` (the fix originally suggested here):
  that rebuilds the whole shadow DOM via `innerHTML` on every keystroke,
  which would drop focus/cursor position -- a worse regression than the
  cosmetic bug it would fix. Applied to both the SDK file and its `/v1/`
  duplicate.
- **Discovered:** 2026-07-10, writing Sprint 10 Story 4's Playwright
  E2E tests -- a test's own incorrect assumption about this behavior is
  what surfaced it.
- **Status:** Fixed, 2026-07-11.

---

## Sprint 11 (FL server security rebuild): real gates built and unit-tested, never exercised against a live distributed training run

- **Where:** `fl-server/server/{auth,privacy,model_registry,rate_limit,monitoring,fl_server,main,config}.py`
  (all six security/ML modules new this sprint, `main.py`/`fl_server.py`
  rewritten to wire them in), `fl-server/tests/` (55 tests, all passing).
- **What was built, for real:** Before this sprint, `fl-server` had zero
  auth, zero rate limiting, wide-open CORS
  (`allow_origins=["*"]` + `allow_credentials=True`, an invalid and
  dangerous combination), no differential privacy, and `_save_checkpoint`
  that wrote a `.txt` file containing just a round number and accuracy
  string ("In production, save actual model weights") -- no real model
  versioning, validation, or rollback existed at all. All of that is now
  real: SQLite-backed device API-key auth (shared between the FastAPI
  HTTP control plane and the Flower gRPC data plane -- the two-transport
  split matters because `Depends()` has no visibility into port 8081's
  raw gRPC traffic), real DP-SGD (per-client L2 clipping + calibrated
  Gaussian noise, applied *before* aggregation, with a per-device epsilon
  budget that's checked and atomically spent -- a device whose round cost
  would exceed its remaining budget is excluded from that round, not just
  logged), a real validation gate (`model_registry.validate_and_promote`
  rejects missing-accuracy/below-floor/regressive models, demotes the
  prior promoted version to `rolled_back` on a successful promotion --
  this last part was a real bug caught and fixed by testing: an earlier
  version of this function never demoted the old version, so two rows
  could carry `status='promoted'` simultaneously), real
  `numpy.savez_compressed` weight persistence + rollback, and structured
  JSON monitoring (`loguru`) backing a `GET /metrics` endpoint.
- **What's still a real, honest boundary:** `kavach_app`'s federated
  learning client (`federated_learning_service.dart`) is a disconnected
  mock hitting a nonexistent URL (pre-existing, not introduced this
  sprint) -- it does not send `device_key` inside its `FitRes`/
  `EvaluateRes` metrics, which is the mechanism `KavachStrategy._admit_clients`
  uses to authenticate a client at the gRPC layer (Flower's Strategy API
  has no equivalent of an HTTP Authorization header on that transport).
  Until the mobile client is built out to send it, **no real client
  currently clears this gate** -- every round would show 0 admitted
  clients against a live mobile fleet today. The gate itself is real and
  unit-tested against constructed `FitRes`/`EvaluateRes` fixtures
  (`fl-server/tests/test_fl_server.py`, 8 tests, including two that would
  have caught real bugs found while writing them -- see below), but has
  never been exercised against an actual multi-process Flower cluster or
  real network traffic, which this environment can't run. Similarly,
  `auth.verify_supabase_token`'s real network round-trip against a live
  Supabase Auth instance is untested from here (its *logic* -- fail on
  non-200, extract `id` -- is real and covered by unit tests against a
  stubbed transport, not a live call).
- **Two more real bugs found while writing `test_fl_server.py` against
  the live wiring (not found by inspection):** (1) the rate limiter
  originally keyed only on `device_id`, shared between `aggregate_fit`
  and `aggregate_evaluate` -- since a legitimately-participating device
  submits once to each per round, the second (evaluate) submission always
  tripped the "already submitted this window" rate limit and got
  rejected as abuse. Fixed by keying on `f"{device_id}:{phase}"`. (2)
  `PrivacyBudgetTracker.spend()`'s return value was silently discarded in
  `aggregate_fit` -- a device whose *this-round* epsilon cost would
  newly exceed its remaining budget was still admitted into aggregation
  (the pre-check, `is_exhausted()`, only catches budgets already fully
  spent by *prior* rounds, not the case where this round's cost is what
  tips them over). Fixed by checking `spend()`'s return value and
  excluding the client if it fails.
- **Also honest/conservative by design, not a bug:** `privacy.compose_epsilon`
  uses basic (linear) composition across rounds, documented in-code as
  conservative -- a real privacy accountant (RDP/moments-accountant
  composition, as in Abadi et al. 2016) would give a tighter, less
  pessimistic multi-round epsilon bound. `GET /model/download/{version}`
  still returns a JSON `download_url` pointer rather than streaming
  actual file bytes (same shape as the original stub) -- real file
  streaming/presigned URLs is a separate, explicitly out-of-scope piece.
- **Suggested fix:** Build out `kavach_app`'s FL client for real (it
  needs to actually call `POST /auth/register-device` once, using the
  app's existing Supabase session, then include the returned
  `device_key` in every `fit`/`evaluate` response's metrics) before any
  of this can be verified end-to-end against real devices. Until then,
  treat this sprint's work as "the server-side enforcement is real and
  independently correct" rather than "verified against production FL
  traffic."
- **Discovered:** 2026-07-10, Sprint 11.
- **Status:** Server-side security/ML infrastructure complete, unit-tested
  (55 passing tests), and wired into both transports. End-to-end
  verification against a live distributed training run blocked on the
  pre-existing disconnected mobile FL client (separate, larger piece of
  work, not attempted this sprint).

---

## V1 Launch Readiness Phase 1, Story 1.6: rights portal now wired to the real flow -- needs two external services provisioned before it's fully live

- **Where:** `kavach-dashboard/src/app/rights/[tenantSlug]/page.tsx`,
  `supabase/functions/submit-rights-request/index.ts`,
  `supabase/functions/submit-grievance/index.ts`.
- **What was wrong (three separate real bugs found wiring this one page):**
  1. The page called `submit-grievance` for DPDP rights requests instead
     of `submit-rights-request`, so rights requests were never
     OTP-verified, never SLA-tracked as rights requests, and never
     reached the Sprint 12 human-approval queue at `/dashboard/rights`.
  2. `submit-grievance` (and by extension, this page even after pointing
     it at the right function) used the **anon-key** Supabase client for
     both its `tenant_gstin` → `tenant_id` lookup and its
     `grievance_tickets` insert. Both tables have RLS enabled with **zero**
     anon-accessible policies -- confirmed against a live local replay:
     `SET LOCAL ROLE anon; SELECT ... FROM tenants` and the equivalent
     insert on `grievance_tickets` both return `permission denied`, not
     an empty/RLS-filtered result. This means `submit-grievance` has
     never successfully completed a submission from a real anonymous
     public caller. Fixed by switching to the service-role client
     (matching every other public submission function in this codebase)
     and adding the rate limiting it was also missing.
  3. `submit-rights-request`'s OTP delivery was `// Send OTP (Mock for
     Sprint 2)` -- `console.log` only, never an actual SMS. A real user
     could complete every step of the form correctly and still never
     receive a code. Fixed to send via 2Factor.in (same provider as
     `send-otp`/`verify-otp`), using a custom-OTP template call that
     keeps this function's own hash-and-verify session model rather than
     delegating to `verify-otp`'s Supabase-Auth-session-creating flow
     (wrong fit -- a data principal submitting a rights request isn't
     signing up for a Kavach account).
  Also replaced the captcha check, which only verified
  `captcha_token` was a non-empty string that wasn't literally
  `'invalid'` -- not real verification against any provider -- with real
  Cloudflare Turnstile server-side verification.
- **Also found and fixed in the same pass:** Sprint 12's
  `enforce_rights_request_human_approval` trigger was scoped too broadly
  -- it would have blocked `process-nomination`'s legitimate
  verified→completed auto-transition (nomination is a low-risk
  administrative registration, not a destructive/rights-affecting action,
  so PRODUCT_OS's human-review requirement doesn't apply to it the same
  way). Narrowed the trigger to `right_type IN ('access', 'correction',
  'erasure')`; added a 6th assertion to the CI gate test confirming
  nomination still auto-completes.
- **What's needed from you before this is fully live** (external service
  accounts this environment can't provision):
  - `TWOFACTOR_API_KEY` (likely already configured, shared with
    `send-otp`) and a real, DLT-approved `TWOFACTOR_OTP_TEMPLATE_NAME` on
    that 2Factor account -- defaults to `'OTP1'`, a common default, but
    not guaranteed to exist/be approved on your account. Confirm or
    register the real template name.
  - `TURNSTILE_SITE_KEY` (public, frontend -- set as
    `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) and `TURNSTILE_SECRET_KEY` (private,
    backend edge function secret) from a real Cloudflare Turnstile site.
    Until these are set, the captcha check fails closed (rejects every
    submission) rather than silently allowing them through.
- **Discovered:** 2026-07-10, `V1_LAUNCH_READINESS_PLAN.md` Phase 1,
  Story 1.6.
- **Status:** Code fixed and verified (build clean, SQL gate test passing
  6/6 assertions against a live local replay). Blocked on the two
  external service provisioning items above before the flow is usable by
  a real data principal end-to-end.

---

## V1 Launch Readiness Phase 1: a completely non-functional "onboarding" flow gave real users a false success confirmation for KYC document upload

- **Where:** `kavach-dashboard/src/app/dashboard/generate-link/page.tsx`,
  `kavach-dashboard/src/app/onboard/[token]/page.tsx`, and their supporting
  components `components/onboard/{ZeroTrustBadge,DocumentUploader,GlassSignaturePad}.tsx`
  (all removed by this fix).
- **What was wrong, found while fixing a narrower "false encryption claim"
  story (Phase 1, Story 1.2) and then following the thread further:**
  `dashboard/generate-link/page.tsx` was a **self-admittedly fake** link
  generator — its own code comment read `// In reality, this would call an
  Edge Function to create a short, expiring token...`, and it generated a
  literal `fakeToken` via `Math.random()` with zero backend call, pointing
  users at `/onboard/{fakeToken}`. That page *did* correctly validate
  against the real `upload_links` table when reached with a genuine
  `link_code` (via `/api/upload-link/[linkCode]`, shared with the real
  `/u/[linkCode]` flow) -- so it looked legitimate. But its actual document
  collection (`DocumentUploader.tsx`) never uploaded anything anywhere --
  `processFile()` was a 2-second `setTimeout` with no `fetch` call at all --
  and its final submission (`handleSubmit`) was explicitly
  `// Simulate WebCrypto in-browser encryption and upload` followed by a
  3-second `setTimeout`. After that fake delay, the success screen told a
  real user: **"Vaulted Successfully -- Your documents and signature were
  encrypted directly in your browser. {firmName} has been notified."**
  None of that was true. A real Aadhaar card, PAN card, and signature
  collected through this flow were held only in browser memory and
  discarded when the page closed -- never persisted, never sent to the
  requesting firm, while both the end user and (if they checked) the firm
  would have reasonably believed the exchange succeeded.
- **Why it matters:** this is the most severe finding across every sprint
  and gap so far in this project -- not a missing feature or a
  misleading marketing line, but an active false confirmation of receipt
  for real government-ID documents with silent, total data loss. If any
  CA/business had already generated and sent one of these links to a real
  client, that client's KYC documents were never actually collected.
- **Also found and fixed in the same pass:** `dashboard/generate-link` was
  listed as a public (no-auth) route in `middleware.ts` despite living
  under `/dashboard/`, and `/onboard/` was similarly public -- both
  removed from the public-routes bypass along with the pages themselves.
- **Suggested fix:** both fake pages and their three orphaned-after-removal
  components are deleted; `/u/[linkCode]` (the real, working upload flow,
  now the sole canonical one per the same Phase 1 pass) is what any future
  "generate a client upload link" UI should point to. If a richer
  onboarding experience (multi-document checklist, in-browser signature
  capture, PDF preview -- the real UX work `DocumentUploader.tsx` /
  `GlassSignaturePad.tsx` had already done well) is wanted later, it should
  be rebuilt as a real feature with an actual submission endpoint, not
  revived from the deleted version.
- **Discovered:** 2026-07-10, `V1_LAUNCH_READINESS_PLAN.md` Phase 1, Story
  1.2 (following the false-encryption-claim thread further than originally
  scoped once the pattern kept recurring).
- **Status:** Fixed (both fake pages and all three orphaned components
  removed; `middleware.ts` public-route list cleaned up to match).

---

## Sprint 12 (Autonomous Compliance Agent): a more severe auto-execution bug was found in `whatsapp-webhook`, not just `autonomous-compliance-agent`

- **Where:** `supabase/functions/whatsapp-webhook/index.ts` (the older,
  pre-existing consent-reply handler -- distinct from
  `autonomous-compliance-agent`), `supabase/functions/process-access-request/index.ts`,
  `supabase/migrations/20260810000000_sprint_12_agent_human_approval_gate.sql`,
  `supabase/functions/approve-rights-request/` (new),
  `supabase/functions/_shared/intent_classifier.ts` (new).
- **What was wrong, found by investigating the real code before rebuilding
  it (not assumed from the sprint plan's description):** the sprint plan's
  framing -- "keyword-based intent parsing feeding directly toward rights
  fulfillment with no confirmed human-in-the-loop step" -- undersold the
  actual severity. `autonomous-compliance-agent` (the named target) already
  had an OTP step before fulfillment, added in an earlier sprint. But
  `whatsapp-webhook`'s `triggerErasure`, triggered by a reply to an
  unrelated bulk consent-request WhatsApp message, had **zero** OTP or
  review step: any reply matching `.includes('delete'|'remove'|'deny'|
  'reject'|'no'|...)` (broad substring matching -- e.g. the word "know"
  contains "no") called `process-erasure` directly, causing real,
  permanent, irreversible deletion (R2 file + DB row) from a single
  ambiguous inbound message with no identity confirmation beyond a static
  shared webhook secret proving the message came from the real BSP relay.
  This was almost certainly the actual worst instance of the audit's
  concern, just not in the function the plan named.
- **What was fixed:** Both WhatsApp entry points (`autonomous-compliance-agent`
  and `whatsapp-webhook`) now only ever create/queue a `rights_requests`
  row -- neither calls `process-erasure`/`process-access-request` directly
  anymore. A new `approve-rights-request` function, requiring a real
  authenticated staff session (`requireAuth` + an owner-tier role or the
  existing, previously-dormant `can_approve_audit` permission), is the
  only path that can execute fulfillment. This is backstopped at the DB
  level, not just in application code: a new trigger
  (`enforce_rights_request_human_approval`) raises an exception if any
  `UPDATE` ever tries to move a request from `verified` to `completed`
  without `reviewed_by` already set -- verified for real against a live
  local Postgres (both the bypass-rejected and legitimate-approval paths),
  and covered by a repeatable CI test
  (`supabase/tests/rights_request_human_approval_gate.sql`, wired into
  `.github/workflows/supabase-migration-tests.yml`).
- **Second real, previously-unknown bug found in the same investigation:**
  `log_to_audit_ledger()`'s documented fallback for a NULL actor
  (`COALESCE(p_actor_id, '00000000-...-0000'::UUID)`, used by
  `process-access-request` for every single right-to-access request) has
  always thrown a foreign-key violation, because no `profiles` row with
  that well-known id ever existed -- confirmed for real against a local
  replay (`Key (actor_id)=(00000000-...) is not present in table
  "profiles"`), and `process-access-request` never checked the RPC's
  `.error`, so every access-fulfillment call has silently "succeeded" while
  its own audit-ledger entry never actually wrote. Fixed by seeding a real
  system service account (`auth.users` + `profiles`, same well-known id,
  no password so it can't sign in through any normal flow) in the same
  migration, and by checking `.error` in `process-access-request` now.
- **Real, honest boundaries not fixed this sprint:**
  - `_shared/intent_classifier.ts`'s real network calls to Cohere/DeepSeek
    (same Azure-hosted endpoints `copilot-query` already uses) are
    untested end-to-end from this environment -- no live API keys are
    configured here. The deterministic logic (JSON parsing, confidence
    thresholding, the safe "unknown" fallback on any failure mode) is
    covered by `supabase/tests/intent_classifier.test.ts`. Same boundary
    already documented for `auth.verify_supabase_token` in Sprint 11.
  - No Deno test runner is wired into any CI workflow in this repo at all
    (checked -- `rules.test.ts`/`prompt_guard.test.ts`/`trend_forecast.test.ts`
    predate this sprint and are in the same position: real, correct test
    code that has never actually been executed by CI). `intent_classifier.test.ts`
    follows the same pre-existing convention rather than introducing a new
    one; wiring `deno test` into CI would benefit all four files equally,
    not just this sprint's addition.
  - `approve-rights-request`'s `correction` branch has no automated
    fulfillment (unlike erasure/access) -- there's no existing
    `process-correction` function to call, and safely automating an
    arbitrary field edit isn't the same shape of problem as delete-this-
    row/read-these-rows. Approving a correction marks it `in_progress` and
    expects a staff member to make the actual data change manually, then
    mark it `completed` separately.
  - The WhatsApp agent's supervised rollout (`tenants.agent_enabled`,
    default `false`) means it serves zero tenants until someone opts one
    in -- by design (see `docs/product/AUTONOMOUS_AGENT_ROLLOUT_PLAN.md`),
    not a gap, but noted here so it's not mistaken for "deployed and
    live" without that explicit step.
- **Discovered:** 2026-07-10, Sprint 12.
- **Status:** Fixed (both auto-execution paths gated, system-actor FK bug
  fixed, DB-level enforcement verified against a live local replay).
  Network-dependent LLM classification and repo-wide Deno CI test
  execution remain open, pre-existing/parallel boundaries, not blocking.

---

## New Supabase project (`wdfcnjhvfhabxewsnwvs`) had zero Storage buckets -- every file upload had silently been going nowhere

- **Where:** Supabase Storage, project-level (not a code/migration
  issue -- buckets aren't created by SQL migrations in this codebase).
- **What was wrong:** Bootstrapping the new project (migrations,
  secrets, edge functions, dashboard/mobile/Vercel config) never
  provisioned any Storage buckets -- confirmed via `GET
  /storage/v1/bucket` returning `[]`. Four buckets are referenced across
  the codebase (`pii-vault`, `documents`, `kavach-vault`,
  `compliance-docs`) and none existed. Found while live-testing V1
  Launch Readiness Phase 2 Story 2.5 (virus scanning): a "successful"
  upload of a clean test file returned `filesUploaded: 0` with no error
  surfaced anywhere -- `process-web-upload`'s storage-upload and
  `pii_inventory`-insert failure paths only `console.error`'d and moved
  on, never reporting the failure back to the caller. This means no
  file upload has actually persisted anything on the new project since
  it was bootstrapped, for any function using Supabase Storage, and the
  UI/API response gave zero indication of that.
- **Why it matters:** A core product function (document vaulting --
  literally the product's reason to exist) was completely non-functional
  end-to-end, and would have stayed that way indefinitely with no error
  surfaced to a real user, a real support ticket, or this session,
  had virus-scan testing not incidentally exercised the actual upload path.
- **Fix:** Created all four buckets (private, not public) via the
  Storage API. Also fixed `process-web-upload`'s two silent-failure
  paths (storage upload error, `pii_inventory` insert error) to push
  into the same `rejectedFiles` response array the virus-scan rejection
  path already uses, so a caller can always tell what happened to each
  file instead of inferring success from an empty error field.
- **Discovered:** 2026-07-11, live-testing Phase 2 Story 2.5.
- **Status:** Fixed -- verified with a real EICAR-file rejection and a
  real clean-file upload against the live project (`filesUploaded: 1`
  on retest), all test data cleaned up afterward. Other functions that
  read/write these buckets (`get-vault-file`, `generate-download-url`,
  `remote-wipe`, etc.) were not individually re-tested here -- worth a
  broader smoke pass if further upload/download issues surface.

---

## Virus scanning (Phase 2 Story 2.5): EICAR detection is real and always active; unknown-malware scanning needs a real cloud AV account

- **Where:** `supabase/functions/_shared/virus_scan.ts`, wired into
  `process-web-upload` (the only function that receives raw file bytes
  through an edge function -- other upload paths hand the client a
  signed URL and upload directly to Storage, bypassing any edge
  function code entirely, so they aren't covered here).
- **What's wrong:** No Cloudmersive (or any cloud AV vendor) account
  exists in this environment to provision a real `CLOUDMERSIVE_API_KEY`
  -- same class of gap as Turnstile/2Factor before those were
  configured. Without that key, only the EICAR industry-standard
  self-test signature is checked; a real, novel malicious file that
  doesn't contain the EICAR string would currently pass. An earlier
  version of this fix failed closed on a missing key (rejected every
  upload, not just malicious ones) -- reverted after a live test showed
  it broke the entire upload feature with no cloud AV account
  provisioned; see `virus_scan.ts`'s own header comment for the full
  reasoning.
- **Why it matters:** Real unknown-malware protection is not yet live.
  The EICAR check is real and does work (verified live: an EICAR test
  file is rejected end-to-end through `process-web-upload`), but it
  only catches that one standardized test signature, not actual novel
  malware.
- **Suggested fix:** Provision a real Cloudmersive (or equivalent) API
  key and set it as `CLOUDMERSIVE_API_KEY` -- `scanWithCloudmersive()`
  is already wired up and ready, no code changes needed once a key
  exists.
- **Discovered:** 2026-07-11, V1 Launch Readiness Phase 2 Story 2.5.
- **Status:** Open -- blocked on an external cloud AV vendor account,
  same as the other "blocked on you" external-service gaps.

---

## Cron scheduling (Phase 3 Story 3.7): a live test surfaced a real, previously-unknown bug that would have corrupted rights_requests data

- **Where:** `supabase/functions/check-sla-deadlines/index.ts`, two
  `.not('status', 'in', '(...)')` PostgREST filters.
- **What was wrong:** Both filters were written with quoted, comma-space
  separated values -- `'("completed", "rejected", "overdue")'` and
  `'("RESOLVED", "CLOSED", "OVERDUE")'`. PostgREST's list syntax doesn't
  tolerate the space after the comma; it becomes part of the compared
  value. For `grievance_tickets.status` (a real Postgres ENUM), this
  hard-crashed the whole function with a 500 (`invalid input value for
  enum grievance_status: " "CLOSED""`) as soon as it reached that
  query -- meaning the breach_events check after it never ran either.
  For `rights_requests.status` (plain TEXT with a CHECK constraint, no
  enum), the same malformed filter wouldn't error at all -- it would
  silently treat every row as "not matching" the garbled list, meaning
  `NOT IN (garbled values)` evaluates true even for rows whose real
  status IS `completed` or `rejected`. This function had never been
  scheduled before Story 3.7, so this hadn't corrupted real data yet --
  but as of this story it now runs hourly, and would have started
  incorrectly re-flagging already-completed/rejected rights requests as
  overdue on its very first scheduled run.
- **Why it matters:** This is a correctness bug found only because
  Story 3.7's own live cron-trigger verification (manually invoking
  `net.http_post` against the function and inspecting the real response
  body) happened to run it for the first time ever. Nothing short of an
  actual invocation would have caught it -- the code reads as
  syntactically fine.
- **Fix:** Removed the quotes and the space:
  `'(completed,rejected,overdue)'` / `'(RESOLVED,CLOSED,OVERDUE)'`.
  Checked the rest of the codebase for the same pattern
  (`grep -rn "'in', '(\\""`) -- one more hit
  (`queue-consumer/index.ts`), verified live against the real PostgREST
  API with the exact same filter string (`curl` against
  `/rest/v1/delivery_queues`, HTTP 200, no parse error) -- that one has
  no space after the comma and is correctly formed, not a duplicate of
  this bug.
- **Discovered:** 2026-07-11 (2026-08-12 in this repo's fictional
  migration-date sequence), live-verifying Phase 3 Story 3.7's cron
  scheduling.
- **Status:** Fixed and redeployed; re-verified live (`{"success":true,
  "overdue_processed":0}`, no error) before the next scheduled hourly run.

---

## Cron scheduling (Phase 3 Story 3.7): calling edge functions from pg_cron needs Vault secrets seeded once, out-of-band

- **Where:** `supabase/migrations/20260812000001_v1_phase3_cron_scheduling.sql`.
- **What's true:** `cron.schedule()`'s job body is plain SQL executed via
  `pg_net.http_post`, and calling an HTTPS edge function needs a real
  bearer token / secret header in the request. Embedding a real
  `service_role` key or `CRON_SECRET` as a literal in a git-committed
  migration would defeat the purpose of keeping every other secret in
  this codebase out of version control. The migration instead reads
  three named Vault secrets at run time via `vault.decrypted_secrets`:
  `service_role_key`, `project_url`, `cron_secret`. These were seeded
  once, directly against the live project, via a temporary migration
  file that was applied then immediately deleted and never committed
  (same technique already used earlier in this session for staging
  `prod_secrets.env`) -- not part of this repo's history, by design.
  `cron_secret`'s value was freshly rotated during this same step (the
  original `CRON_SECRET` set during project bootstrap was never
  recorded anywhere retrievable -- `supabase secrets list` only shows a
  digest, not the real value -- and no Dashboard Cron Trigger had been
  manually configured yet to depend on the old value, per explicit
  confirmation earlier in this session that no manual setup had been
  done).
- **Why it matters:** A fresh environment replaying this migration
  chain from scratch will have the `cron.schedule()` calls succeed
  (they don't validate the secrets exist at schedule-time), but every
  actual cron *invocation* will fail closed with a null/malformed URL
  or Authorization header until these three Vault secrets are seeded.
- **Suggested fix:** No code fix needed -- this is a one-time manual
  step for any new environment. Document it in project setup docs (not
  present yet): `SELECT vault.create_secret(<value>, 'service_role_key',
  ...);` / `'project_url'` / `'cron_secret'` (matching the already-set
  `CRON_SECRET` function secret).
- **Discovered:** 2026-07-11, building Phase 3 Story 3.7.
- **Status:** Done for the current live project (`wdfcnjhvfhabxewsnwvs`)
  -- open as a documentation gap for reproducing this on a future
  fresh project.

---

## Mobile offline-queue retry (Phase 3 Story 3.5): built correctly by static reasoning, not verified on a real device/emulator

- **Where:** `kavach_app/lib/core/services/background_upload_retry.dart`
  (new), `main.dart`'s `callbackDispatcher`/`registerPeriodicTask`,
  `features/shell/app_shell.dart`'s `connectivity_plus` listener.
- **What's true:** `WorkManager`'s `callbackDispatcher` was a stub that
  returned `true` without processing anything; nothing ever called
  `registerPeriodicTask`; `connectivity_plus` was a declared-but-unused
  dependency. All three gaps are now real, wired code: a periodic
  (hourly, network-constrained) WorkManager task and a connectivity-
  regained listener both call `retryAllQueuedUploads()`, a new
  standalone function (deliberately not a `VaultService` method --
  retrying only re-uploads already-encrypted ciphertext, so it needs
  none of `VaultService`'s AI-classifier/encryption dependencies, just
  `UploadQueueService`/`R2StorageService`/`SupabaseService`) that
  re-initializes Supabase if needed (a WorkManager background isolate
  does not run `main()`, only `callbackDispatcher()`) and retries every
  tenant's queued uploads found in local storage.
- **Why it's a gap, not just "done":** This environment has no Android
  SDK/emulator (confirmed earlier bootstrapping this project -- `flutter
  doctor` shows the Android toolchain incomplete, and `flutter build
  web`/`flutter build linux` both fail for unrelated native-dependency
  reasons before ever reaching this code path). Every piece was verified
  by real static analysis (`flutter analyze`, zero issues across every
  touched file) and by reading the `workmanager`/`connectivity_plus`
  package source directly to confirm exact API signatures (initially
  wrote the `connectivity_plus` code against its v6+ List-based
  `onConnectivityChanged` API by mistake -- the installed version is
  5.0.2, whose stream returns a single `ConnectivityResult`; caught by
  checking the actual pub-cache source, not by running the app). None of
  that substitutes for the acceptance criterion this story itself states
  ("verified on a real device/emulator") -- specifically unverified:
  whether `flutter_secure_storage` (used transitively if a queued item's
  tenant needs key access) and `sqflite` behave correctly from inside a
  WorkManager background isolate on a real device, and whether a
  persisted Supabase session actually restores correctly when
  `Supabase.initialize()` is called fresh in that isolate.
- **Suggested fix:** Run on a real Android device/emulator: queue an
  upload while offline (e.g. airplane mode), confirm it retries (a)
  within a few seconds of reconnecting (the `app_shell.dart` listener)
  and (b) after force-closing the app and advancing past WorkManager's
  next scheduled window (the periodic task) -- ideally via `adb shell
  cmd jobscheduler run` to trigger it on demand rather than waiting an
  hour.
- **Discovered:** 2026-07-11, building Phase 3 Story 3.5.
- **Status:** Built and statically verified; real-device verification
  blocked on tooling this environment doesn't have (same class of gap as
  the FL server's "built and unit-tested, never exercised against a live
  distributed training run" entry above).

---

## `dpdp_rules.obligation_id` backfill matched zero rows since Sprint 10 -- found building the DPDP Readiness Assessment

- **Where:** `supabase/migrations/20260716000000_sprint_10_dpdp_rules.sql`, lines 41-48.
- **What was wrong:** The backfill `UPDATE ... WHERE (r.code = 'DPDP-S8-01' AND o.code = 'DPDP-8-RETENTION') OR ...` referenced `dpdp_obligations.code` values (`DPDP-8-RETENTION`, `DPDP-11-ERASURE`, `DPDP-12-GRIEVANCE`, `DPDP-17-CHILDREN`) that don't match any real seeded row -- the actual codes (from `20260711000000_sprint_6_evidence_seeds.sql`) all have an `S` before the section number and different suffixes (`DPDP-S8-DATA-FIDUCIARY`, `DPDP-S11-ERASURE`, `DPDP-S12-GRIEVANCE`, `DPDP-S9-CHILD-DATA`). Confirmed live against the deployed project: `SELECT code, obligation_id FROM dpdp_rules` showed `obligation_id` NULL for all 10 rows, from the day this migration first ran through V1 Launch Readiness Phase 4.
- **Why it matters:** Nothing in this codebase actually consumed `dpdp_rules.obligation_id` before this story (confirmed -- `evaluate-rules` didn't even select it), so this sat latent with no visible symptom. It became load-bearing the moment a UI needed to group rule results by obligation (the Readiness Assessment's checklist).
- **Fix:** New migration (`20260813000000_v1_phase4_fix_dpdp_rules_obligation_backfill.sql`) with corrected `o.code` values, mapped by what each rule's `condition_type` actually checks rather than by the rule's own code suffix -- two rule codes (`DPDP-S9-01`, `DPDP-S17-01`) were themselves seeded with a section number that doesn't match their real subject matter (`DPDP-S9-01` checks correction-request SLA, a Section 11 rights matter, not Section 9 children's data; `DPDP-S17-01` checks children's-consent-missing, which is Section 9, not Section 17 exemptions). Left those rule codes as-is -- renaming them has its own blast radius (anything that might match on the literal string) and is a separate concern from the FK being wrong. Also added `obligation_id` to `evaluate-rules`' `RuleResult` response shape (it computed the value but never returned it). Verified live: all 10 rules now have a real non-null `obligation_id`, confirmed via a fresh signed-in test session hitting `compute-compliance-score`.
- **Discovered:** 2026-07-11, building Phase 4 Story 4.2.
- **Status:** Fixed and verified live.

---

## `_shared/auth.ts`'s `requireAuth` never actually validated a real caller's token -- affected 17 functions, found building the Privacy Policy Generator

- **Where:** `supabase/functions/_shared/auth.ts`, `requireAuth()`.
- **What was wrong:** `requireAuth` created an anon-key Supabase client with the caller's `Authorization` header set via `{ global: { headers: { Authorization: authHeader } } }`, then called `authClient.auth.getUser()` with **no argument**. That call validates against the GoTrue client's own internal session state (set only by a real sign-in call on that exact client instance) -- it does NOT read the `Authorization` header from `global.headers`, which only applies to PostgREST/Storage HTTP calls, a separate code path. A freshly-constructed client with no sign-in call has no internal session, so `auth.getUser()` always failed with "Invalid or expired token" -- for every caller, regardless of how valid their real token was.
- **Why it matters:** 17 functions used this exact pattern: `approve-push-challenge`, `approve-rights-request`, `assess-breach`, `bulk-consent-send`, `close-breach`, `complete-registration`, `generate-evidence-bundle`, `generate-ropa`, `graph-query`, `notify-audit-request`, `notify-breach`, `report-breach`, `sdk-create-api-key`, `sdk-list-api-keys`, `sdk-revoke-api-key`, `trigger-consent-bot`, plus the new `generate-privacy-policy`. Every one of these has been unusable by any real authenticated dashboard user since it was written -- including rights-fulfillment approval, breach assessment/reporting, new-tenant registration completion, and the consent-send UI built earlier this same session (Story 3.4's "Send Consent Requests" modal, which calls `bulk-consent-send`/`trigger-consent-bot`, would have failed with 401/500 the first time a real user clicked "Send"). This sat completely undetected because every prior live test in this session against auth-dependent functions used either a service-role Bearer token (bypasses `requireAuth` entirely) or functions already rewritten to use the manual service-role + explicit `auth.getUser(token)` pattern (e.g. `evaluate-rules`/`compute-compliance-score`, `get-vault-file`) -- this was the first time this session tested a still-unmodified `requireAuth` function with a real user session token.
- **Fix:** Pass the token explicitly: `authClient.auth.getUser(authHeader.replace('Bearer ', ''))`. Confirmed the root cause directly (not just inferred) by calling GoTrue's raw `/auth/v1/user` endpoint with the identical token -- 200 OK, real user -- immediately before it failed through the SDK's no-argument call. Redeployed all 17 affected functions. Re-verified live with the same real signed-in session: `generate-privacy-policy` (200, real data) and `bulk-consent-send` (a real 400 business-logic rejection, not an auth failure, proving the auth layer now passes through to real logic) both now behave correctly.
- **Discovered:** 2026-07-11, building Phase 4 Story 4.1.
- **Status:** Fixed and verified live across multiple affected functions.

---

## CI's "Supabase Migration Tests" workflow silently broken since Sprint 12 merged -- found verifying Phase 5 Story 5.3

- **Where:** `.github/workflows/supabase-migration-tests.yml`, "Apply full up-migration chain" step; `supabase/migrations/20260810000000_sprint_12_agent_human_approval_gate.sql`, lines 32-45.
- **What was wrong:** That migration seeds a system service account by inserting into `auth.users` using an `email_confirmed_at` column. That's correct against a real Supabase target (hosted or `supabase start`, both of which run GoTrue's own schema migrations on top of the base image) -- but `public.ecr.aws/supabase/postgres:15.6.1.115`, the raw Postgres image CI tests against, ships an older GoTrue `auth.users` schema that only has `confirmed_at` (a plain column in this older schema; in the modern schema `confirmed_at` becomes a GENERATED column derived from `email_confirmed_at`/`phone_confirmed_at`). Every CI run of this workflow since the Sprint 12 commit merged (`b74038a`, 2026-07-10) failed at this exact step with `column "email_confirmed_at" of relation "users" does not exist` -- confirmed both by reproducing it locally against the identical image tag and by pulling the actual failed CI run logs (`gh run view`), which fail at the same "Apply full up-migration chain" step. Two pushes went out with this red: the Sprint 12 commit itself and the subsequent Phase 1 v1-readiness commit (`bc6659a`) -- neither was caught because Secret Scan (the other required check) still passed, and nothing in this session's workflow checked CI status on every push.
- **Why it matters:** This is a raw-image test-harness gap, not a bug in the migration itself (which is correct for every real deployment target) -- same category as the already-documented pgmq extension-unavailability skip in this same workflow. But left unfixed, it meant the migration-chain regression test (round-trip up/down migrations, the tenant-isolation fuzz suite, the Sprint 12 human-approval-gate test) hadn't actually run at all for two commits, silently losing the safety net those tests exist for.
- **Fix:** Added a "Shim auth.users to modern GoTrue schema" step before "Apply full up-migration chain" that runs `ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS email_confirmed_at timestamptz;` -- brings this raw image's `auth.users` in line with what a real Supabase deployment target already has, without touching the migration itself. Verified live: full chain (all non-pgmq migrations), the 90-check tenant-isolation fuzz suite, and the down/up round-trip all pass clean against a fresh container with this shim applied.
- **Discovered:** 2026-07-11, verifying Phase 5 Story 5.3's grants script against a from-scratch migration replay -- the chain wouldn't even complete far enough to test the grants question until this was found and fixed.
- **Status:** Fixed and confirmed live -- `gh run watch` on the actual pushed commit shows "Supabase Migration Tests" green end to end (including the new `deno-unit-tests` job added alongside this fix, see the Story 5.2 entry below).

---

## `sdk-create-consent-request` has never actually worked -- `consent_artifacts.data_fiduciary_id` never set -- found wiring up the mobile Consent SDK widget

- **Where:** `supabase/functions/sdk-create-consent-request/index.ts`; `supabase/functions/_shared/sdk_auth.ts`'s `requireApiKey()`.
- **What was wrong:** `consent_artifacts.data_fiduciary_id` is `UUID NOT NULL REFERENCES profiles(id)` (`008_create_consent_artifacts.sql`). `sdk-create-consent-request`'s insert never set it, and `requireApiKey()` never even selected `tenant_api_keys.created_by` (the only value that could plausibly fill it -- the user who issued the key). Every call to this endpoint failed with a generic `{"error": "Failed to create consent request"}`, the real Postgres `23502 null value in column "data_fiduciary_id"` error swallowed by the function's own catch-all. Confirmed live against the real deployed project: created a real tenant, a real Consent SDK API key via `sdk-create-api-key`, then called `sdk-create-consent-request` with that key exactly as `KavachConsentWidget`/the JS `<kavach-consent>` widget do -- reproduced the failure, then confirmed the exact constraint via a direct service-role insert attempt.
- **Why it matters:** This is the entry point for **both** consent-collection channels built on the Consent SDK -- the JS `<kavach-consent>` embeddable widget (a website-facing feature) and `kavach_app`'s `KavachConsentWidget` (built in Sprint 4, but never wired into any real screen until this same story -- see `docs/Audit/V1_LAUNCH_READINESS_PLAN.md` Phase 5 Story 5.1). Neither channel could ever have completed a single real consent request since the SDK schema migration first shipped -- this sat completely undetected because nothing had ever driven the endpoint with a real API key end-to-end before.
- **Fix:** `requireApiKey()` now selects and returns `created_by` as `createdBy`, and throws (fails loudly, rather than letting a downstream insert throw an opaque error) if a key somehow has no `created_by` -- the only real key-creation path (`sdk-create-api-key`) always sets it from the authenticated caller, so this should be unreachable, but the column is nullable at the schema level. `sdk-create-consent-request` now sets `data_fiduciary_id: createdBy`. Redeployed `sdk-create-consent-request` plus the other three functions bundling the shared `sdk_auth.ts` (`sdk-respond-consent`, `sdk-get-consent-status`, `sdk-revoke-api-key`) to keep them in sync.
- **Discovered:** 2026-07-11, building Phase 5 Story 5.1.
- **Status:** Fixed and verified live end-to-end (create-request -> grant), including confirming the resulting `consent_artifacts.data_fiduciary_id` and `consent_logs` rows are correct. Test data cleaned up (the tenant/profile/auth-user rows themselves are still present -- `audit_ledger`'s immutable FK correctly refused the cascade delete -- clearly labeled `ZZZ_TEST_DELETE_ME`, harmless).

---

## V1 Launch Readiness Plan Phase 5 (all stretch stories) complete

- **Where:** `docs/Audit/V1_LAUNCH_READINESS_PLAN.md`.
- **Status:** Stories 5.1 (mobile Consent SDK widget wiring, plus the `data_fiduciary_id` fix above), 5.2 (copilot hallucination-flagging, plus wiring the 51 previously-never-run `deno test` files into CI), and 5.3 (local dev role-grants script, plus the corrected finding and the `email_confirmed_at` CI fix above) are all done, committed, and pushed to `dev` as of 2026-07-11. All five phases of the plan are now complete.

---

## `dashboard-ci.yml` and `flutter-ci.yml` had never once run against real work -- branch trigger typo'd `develop`, actual branch is `dev`

- **Where:** `.github/workflows/dashboard-ci.yml`, `.github/workflows/flutter-ci.yml` -- both had `on.push.branches: [main, develop]`.
- **What was wrong:** `develop` was never a real branch in this repo (`git branch -a` has never had one; all work this entire project has happened on `dev`, confirmed via `gh run list --workflow=dashboard-ci.yml`/`flutter-ci.yml`, which show zero runs ever with `headBranch: "dev"` -- only `main` and `kavach-v1`, both mostly `failure`). Every dashboard and Flutter change across every sprint this whole project went out with neither workflow's lint/typecheck/analyze/test/build gates ever actually running.
- **Why it matters:** This is the same class of gap as the Sprint-12 `auth.users` CI break and the 51-never-run `deno test` files (see entries above) -- a real safety net that looked present in the repo but was silently inert. Fixing the trigger alone would not have been safe to just merge: running every step locally first surfaced several real, previously-undiscovered problems that would have gone straight to a red CI run (or worse, been silently tolerated if anyone had gotten used to ignoring this workflow):
  - `kavach_app/pubspec.yaml` was missing `qr_flutter`, which `crypto_stamp_engine.dart` (unwired, but present in the codebase) imports -- a hard compile error.
  - `vault_overview_screen.dart` had two live instances of a bug already fixed elsewhere (`vault_provider.dart`, Sprint-era fix): filtering/displaying consent status via a nonexistent `consent_granted` field instead of the real `consent_status` column. The Pending/Consented tab filters and each document's status chip have been showing wrong data since this file was written -- the Consented tab would always show zero documents, regardless of real consent state. The screen's own widget test had a stale fixture using the same wrong field name, which silently masked this for the per-card-chip test while the tab-count test failed loudly (a genuine `[E]` failure, not a flake) -- fixed both the screen and the test fixture.
  - `flutter test` needs `libsqlite3-dev` (the unversioned `.so` symlink `sqflite_common_ffi` `dlopen()`s) on the runner; not present on `ubuntu-latest` by default, only the runtime `libsqlite3-0` package is. Added an explicit install step.
  - `kavach-dashboard/jest.config.mjs` had no `e2e/` exclusion, so `npm test` was also trying to execute the Playwright specs under Jest and failing all three suites with `Class extends value undefined is not a constructor`.
  - A handful of pre-existing analyzer `info`-level issues (deprecated `withOpacity`, missing super parameters, a dangling library doc comment, one BuildContext-across-async-gap) were blocking `flutter analyze --fatal-warnings`, which treats a non-zero exit (any issue at all, not just warnings/errors) as failing.
  - `dashboard_router.dart` imports `zk_snark_dashboard_screen.dart`, which had never actually been committed -- invisible locally (the file was still physically present on disk from whenever it was written) but a hard compile error on any real clean checkout, including this newly-enabled CI job. Only caught by testing against an actual `git clone --branch dev`, not just the local working tree (which still had the file present and so looked fine). Committed it.
  - `e2e/consent-widget-demo.spec.ts`'s phone-input test still asserted the *old*, already-fixed widget bug (see the "Consent SDK widget's phone input doesn't visually filter as you type" entry above) -- never updated when that bug was actually fixed, so it had been failing since. Updated the assertion to match verified-real current behavior.
  - `consent_bottom_sheet_test.dart` failed all 4 of its tests in CI (Flutter 3.44.4, the pinned CI version) with "ListTile background color or ink splashes may be invisible" -- a real widget-structure issue (the outer `Container`'s `BoxDecoration` paints as a `DecoratedBox` ancestor that `RadioListTile` can't paint through) that this session's local Flutter 3.38.6 doesn't have the assertion for at all, so it was invisible to any local run. Fixed per Flutter's own recommended pattern: wrapped the content in `Material(type: MaterialType.transparency, ...)`.
- **Fix:** Branch trigger changed to `dev` in both workflows; every issue above fixed; every job's steps re-run either locally end-to-end (`flutter analyze --fatal-warnings`, `flutter test`, dashboard `lint`/`tsc`/`jest`/`build`, plus a real Playwright run for the e2e fix) or, for the SDK-version-specific ListTile issue that couldn't be reproduced locally, verified directly via the actual CI run.
- **Discovered:** 2026-07-11, verifying Phase 5's changes were actually covered by CI -- checking `gh run list` for the pushed commits led to noticing dashboard-ci/flutter-ci had never appeared for any `dev` push at all.
- **Status:** Fixed and confirmed live -- both "Flutter Tests" and "Dashboard Tests & Deploy" (all jobs: lint/test/e2e, test/integration-test) are fully green on `dev` for the first time in this project's history.

---

## `policy.violated` sits on the `domain` lane, not `audit` (S0.8)

- **What:** S0.1's frozen §A2 Event Catalog forward-declared `policy.violated`, `policy.evaluated`, `retention.warning`, `plan.changed`, `ai.generated` and `ai.cost_metered` on the **`domain`** lane. S0.8 implements their producers. While writing it I declared `policy.violated` on the **`audit`** lane instead — which is arguably where a compliance violation belongs, since it is a thing a regulator would want to see.
- **How it surfaced:** the migration's `ON CONFLICT (type) DO NOTHING` silently kept the DB's original `domain` lane while `catalog.ts` claimed `audit`. The DB↔catalog lockstep check caught the divergence (80 vs 86 types, then a lane diff). Worth noting that the conflict clause is exactly what let the divergence hide — a re-declaration is a no-op, not an error.
- **Resolution taken:** deferred to the frozen declaration (`domain`) rather than changing a frozen contract mid-implementation. Every event lands in the immutable, replayable `event_log` regardless of lane, so nothing is lost today; the lane governs consumer topology and lane-specific guarantees.
- **Open question (for an ADR, not a silent edit):** should `policy.violated` — and possibly `retention.warning` — move to the audit lane? An auditor arguably needs a tamper-evident record that a policy obligation was breached. Settle this before the Audit Center ships (S4.6).
- **Discovered:** 2026-07-12, S0.8.
- **Status:** Open — behaviour is correct and frozen-contract-compliant; the lane assignment is a design question logged rather than assumed.

---

## Client-side "zero trust" geo-fencing is security theater (found during S1.1)

- **What:** `kavach_app/lib/core/services/zero_trust_security_service.dart` (untracked, pre-existing) locks the app if a **plaintext `http://ip-api.com/json/`** call reports a country other than India, framed as DPDP compliance. Three problems: (1) the check is client-side, so an attacker simply doesn't run it; (2) it's plain HTTP to a third party, so the response is trivially spoofable and the request leaks the user's IP to an unrelated service; (3) on network failure it **fails open** by design. It also treats a local boolean (`unlockSession()`) as the security boundary — `session_lock_screen.dart` unlocks purely client-side, with no server involvement.
- **Why it matters:** none of this stops an attacker, and it *reads* like a control, which is worse than having no control — it's the kind of thing that ends up on a trust page.
- **What S1.1 did instead:** real server-side sessions (`platform.sessions`, revocable rows, `session_is_live` as the authority), AAL2 step-up that expires and fails closed on unknown actions, and remote wipe that destroys wrapped key material rather than asking the device nicely. `IdentityService` routes unlock through the key store and every dangerous action through `require_reauth` on the server.
- **Resolution (2026-07-12):** Removed the `ip-api.com` geo-fence and the `http` / `dart:convert` / `dart:async` imports it required. The file now contains only the 60-second background-timeout lock (valid UX behavior: locks the vault overlay after the app is backgrounded, biometric unlock via `SessionLockScreen`). If DPDP geo-restriction is genuinely required, the correct approach is server-side: the Edge Function inspects the request IP at session creation — the client cannot lie about it.
- **Status:** Closed.
- **Discovered:** 2026-07-12, S1.1.

## WebAuthn attestation is not yet verified (S1.1)

- **What:** `enroll_passkey` stores the credential id and public key and trusts the `sign_count`; it does not verify the authenticator's **attestation chain**. Clone detection (counter regression → revoke + audit) works, but we do not currently prove the authenticator is a genuine device of a known make.
- **Impact:** low for V1 (an attacker still needs the private key to authenticate), but it means we cannot enforce "hardware authenticators only" for enterprise workspaces.
- **Planned:** with the Security Center (S4.7), which is where authenticator policy belongs.
- **Status:** Open, accepted, recorded in ADR-0022.

---

## FR-2 tranche 1 (`surety_app` mobile): identity bootstrap + sessions/devices + reauth wired; biometric/passkey/remote-wipe UI, S1.2–S1.4 still not built

- **What:** Confirmed while starting FR-2 (frontend recovery plan, `implementation_plan_frontendui.md`) that the S1.1 backend (`20260827000000_platform_s1_1_identity.sql`) was fully real but **completely unreached by the mobile client**: FR-1's phone login (`send-otp`/`verify-otp` edge functions) only creates a Supabase Auth session via a bridging-email/magic-link trick against the legacy `public.profiles` table — it never calls `register_identity`, `start_session`, or anything else in the S1.1 identity engine. There was no `platform.identities`/`platform.sessions` row for any mobile user at all, so none of "sessions/devices, reauthentication, revoke" (the S1.1 exit criterion) could have worked on mobile regardless of the backend being done.
- **What this tranche built (real, tested, wired):** `IdentitySessionController` bootstraps `register_identity` + `start_session` the first time a Supabase session appears (idempotent across restarts via a cached session id in secure storage); a Sessions & Devices screen (list, revoke, "sign out of all other devices" — session revoke is not in `platform.sensitive_actions` so needs no step-up); a Sign-in methods screen (list/revoke factors, mirroring SF-1/SF-2 client-side so the button disables before a database error, not instead of it); a reauth step-up bottom sheet gating `revoke_factor` — it bridges to `require_reauth`/`complete_reauth` by re-proving the phone factor through the *existing* SMS OTP channel (calling the `verify-otp` edge function directly for its `success` flag, without redeeming a second Supabase session). 32/32 `flutter test` green (18 new), `flutter analyze` clean.
- **What's still open (real gaps, not yet built):**
  - **Biometric enrollment/unlock** (`enroll_biometric`) needs a `platform.device_keys` row (S0.5 key ceremonies) to bind to, and the mobile client has no device-key generation/enrollment wired at all yet (no asymmetric keypair generation, no `enroll_device_key` call). Building this only for identity purposes without the matching E2EE wrapped-key flow would be a half-integration — belongs with vault/E2EE client work (likely alongside FR-5/S2.2), not bolted onto identity alone.
  - **Passkey enrollment** (`enroll_passkey`/`verify_passkey`, WebAuthn) is realistically a web/dashboard-client feature, not native mobile — not attempted here.
  - **Remote wipe UI** (`order_remote_wipe`/`acknowledge_remote_wipe`) needs a real `device_key_id` for the *target* device, which again depends on the device-key client integration above. No fake/non-functional button was built for it.
  - **S1.2 (org/workspace/RBAC administration), S1.3 (invitations + private-vault linking), S1.4 (onboarding)** — the other three sprints FR-2 maps to — are untouched by this tranche. This was a deliberately bounded first slice (identity/session foundation), not the whole of FR-2.
- **Discovered:** 2026-07-16, starting FR-2.
- **Status:** Open (partial). See `IMPLEMENTATION_MASTER_PLAN.md` §21 FR-2 entry for the ledger record.

---

## FR-2 tranche 2 (`surety_app` mobile): workspace switcher built; no client-callable way to list a workspace's *other* members exists yet (S1.2)

- **What:** Starting S1.2 (organization/workspace/RBAC administration), read the S1.2 migration (`20260828000000_platform_s1_2_org_workspace_admin.sql`) and its S0.4 tenancy base (`20260821000000_platform_s0_4_tenancy_migration.sql`) closely. `public.memberships` and `public.membership_role_assignments` both carry a **self-only** RLS read policy (`memberships_self_read`: `user_id = auth.uid()`; `membership_role_assignments_self_read`: same, via the membership row) — unlike every other workspace-scoped table (`groups`, `roles`, `documents`, `jobs`, ...), which use the broader `user_has_workspace_membership(workspace_id)` check that lets any active member read workspace-scoped rows. Every `admin_*` RPC in the administration package (`assign_role`, `revoke_role`, `suspend_member`, `remove_member`, `reactivate_member`, `create_group`, ...) is a **mutation**; none of them, and no view/RPC anywhere in the migration, **returns a member roster**. There is currently no way for a client (mobile or dashboard) to safely list "who else is in this workspace" — an admin console literally cannot show a member list against this schema as written.
- **What this tranche built (real, tested, wired):** because listing *my own* memberships is fully RLS-safe today, built a real workspace switcher: `WorkspaceRepository.listMyMemberships()` joins `memberships` → `workspaces` → `organizations` → `membership_role_assignments` → `roles` (all self/own-workspace scoped, no new backend needed) and a Workspace Switcher screen (list, only `active`-status memberships are selectable, switches `activeWorkspaceProvider`). Reachable from More → Workspace. 8 new tests, all green.
- **Why it matters:** S1.2's own exit criterion is "members ... are CRUD-capable" — the R in CRUD (reading a roster) does not exist as a safe client operation yet. This blocks every admin-facing mobile/dashboard screen that needs to show a member list (invite management, role assignment UI, group membership UI) — not just this tranche's scope.
- **Resolution needed (not done here — this is a backend/RLS decision, not a UI gap):** either (a) add a `SECURITY DEFINER` RPC like `list_workspace_members(p_workspace_id)` that checks the caller is an active member (or admin, depending on the intended visibility rule) before returning rows, mirroring the `admin_*` RPC pattern already used for mutations, or (b) relax `memberships`/`membership_role_assignments` SELECT policies to `user_has_workspace_membership`-based like every other workspace table, if member-roster visibility to any member (not just admins) is the intended design. This is a genuine design decision (who should see the roster — any member, or only admins?) worth a short ADR note before writing the migration, not a silent pick.
- **Also open:** role CRUD (`admin_create_role`/`admin_update_role`/`admin_delete_role`/`admin_set_role_permissions`), group CRUD (`admin_create_group`/`admin_update_group`/`admin_archive_group`/`admin_add_group_member`/`admin_remove_group_member`/`admin_assign_group_role`/`admin_revoke_group_role`), member lifecycle actions (`admin_suspend_member`/`admin_remove_member`/`admin_reactivate_member`), the effective-permission inspector (`effective_permissions`), and organization creation (`create_organization`, likely belongs with S1.4 onboarding) — none attempted this tranche pending the roster-read decision above, since most of these UIs need to show a member/group list to be usable at all.
- **Discovered:** 2026-07-16, starting S1.2.
- **Status:** Open. See `IMPLEMENTATION_MASTER_PLAN.md` §21 FR-2 tranche 2 row and `FR0_EXECUTION_TRACKER.md`.

---

## The full migration chain has been broken since S6.4/S7.1 shipped — CI "green" claims for that period are not trustworthy

- **What:** Running `scripts/platform_local_chain.sh` (the same disposable-Postgres + full-chain script CI uses) to validate the FR-2 S1.2 member-roster migration below found the **full chain failing outright**, at two separate points, neither related to S1.2:
  1. `20260862000000_platform_s6_4_security_privacy.sql` inserts `preference_definitions` rows with `category` values `'security'` and `'legal'`. The table's CHECK constraint (`preference_definitions_category_check`, defined in S1.5, `20260831000000`) only allows `('appearance','accessibility','privacy','notification','advanced')` — neither `'security'` nor `'legal'` is in it. Every other sprint's preference inserts (grepped every category literal across the whole migration tree) already fit the original five; S6.4 is the only offender.
  2. `20260864000000_platform_s7_1_digilocker.sql` does `INSERT INTO platform.event_types(...) ... ON CONFLICT (type, version) DO NOTHING`, but `platform.event_types` (S0.1) has `type` as its **only** unique/primary key — there is no `(type, version)` constraint for `ON CONFLICT` to target. This fails on the migration's very first statement, meaning **this migration cannot ever have applied successfully**, anywhere, ever.
  Because the chain runner stops at the first failing file (matching CI's own behavior), neither bug could have been caught by a full chain run since S6.4 was added — and nothing after S6.4 (all of S6.5 through S7.1, M6-adjacent work) has been proven against a real full chain since.
- **Why it matters:** The §21 ledger and `project_sprint_execution_status` memory record Phases 0–5 (and S6/S7 artifacts) as "Complete" with specific pass counts. Those counts are real for each sprint's *own* isolated test run, but the **combined, ordered, full chain** — the thing CI actually applies to a fresh database, and the thing every "reproducible migration chain" claim in this repo depends on — has silently not completed successfully for some period. This is the same class of gap as the `develop`-vs-`dev` CI branch-trigger bug logged above: a safety net that looked present but was inert.
- **Fix applied (in scope, blocking):** Added `20260861100000_platform_fr2_preference_category_fix.sql` (a new migration, positioned before S6.4) extending the CHECK constraint to include `'security'` and `'legal'`. Corrected the `ON CONFLICT (type, version)` → `ON CONFLICT (type)` typo directly in `20260864000000_platform_s7_1_digilocker.sql` itself (edited in place, not via a follow-up migration) — justified only because this migration provably never succeeded even once (it fails on its first statement, so there is no applied production state to preserve). Verified: `scripts/platform_local_chain.sh` now applies clean, 124 files.
- **Found but NOT fixed (out of scope for FR-2/S1.2–S1.4 — logged for a dedicated remediation pass):** running `scripts/platform_regression.sh` against the now-clean chain surfaced three further pre-existing SQL failures plus two deno failures, all unrelated to S1.2/S1.3/S1.4:
  - `platform_s1_5_design_system.sql` check 6: expects exactly 6 accessibility-category preferences; S6.5 (`platform_s6_5_accessibility_launch.sql`) added more (`accessibility_auto_audit_on_deploy`, `accessibility_target_level`, ...), so the count is now stale.
  - `platform_s1_7_widgets.sql` check 1: expects exactly 15 first-party widgets in the registry; a later sprint added more.
  - `platform_s1_9_sync.sql`: expects exactly 10 sync events; a later sprint added more event types.
  - deno: "all 68 Edge Function entry points are represented by the security inventory baseline" — the inventory baseline is stale relative to the actual function count.
  - deno: "public source surfaces contain no prohibited categorical claims" — needs its own investigation; not diagnosed here.
  All five look like the same pattern: a sprint's own test hardcoded a count that was correct *at the time*, and a later sprint legitimately added more rows/functions without updating the earlier assertion — invisible until the full chain/suite could run end-to-end again, which (per above) it could not.
- **Discovered:** 2026-07-16, validating the FR-2 S1.2 member-roster migration.
- **Status:** Chain-breaking bugs (1) and (2) fixed and verified. The five stale-assertion/inventory findings remain open — recommend a dedicated remediation pass before trusting any "full regression green" claim going forward.

---

## FR-2: S1.2 member-roster gap resolved (backend RPC + mobile admin UI) — and a repeated `.ignore()` bug fixed across four screens

- **What:** Resolved the member-roster read gap logged above. Added `list_workspace_members(p_workspace_id)` (migration `20260865000000`, SQL test `platform_fr2_s1_2_member_roster.sql`, 5/5 checks: owner sees the full roster, plain member denied, non-member denied, cross-workspace isolation, removed members excluded). Deliberately requires owner/admin — mirrors the existing `effective_permissions` "inspect others" rule rather than opening the roster to every member; logged as a documented, revisitable design choice in the migration's own header comment. Registered as `ADMIN_RPC.listMembers` in `packages/platform/administration/index.ts` (deno contract test updated 18→19 endpoints).
- **Mobile UI built:** a Members screen (`lib/features/workspace/presentation/members_screen.dart`) — roster list, per-member action sheet (change system role, suspend/reactivate, remove), all gated by the RPC's own owner/admin check (a denial renders `SuretyStateView(kind: denied)`, no separate client-side role probe needed). Client-side mirrors of `roleLevel`/`canAssignRole`/`isAdminRole`/`isLastOwner`/`highestRole` (ADR-0024) disable actions before the server would refuse them.
- **Second, unrelated bug found and fixed while writing this screen's "denied" test:** `setState(() => _membersFuture = Future.value(const []))` — an arrow-function `setState` callback whose body is an *assignment expression* evaluates to the assigned value, so this callback returns a `Future`, which trips Flutter's own assertion against passing an async-returning closure to `setState`. This exact shape (`setState(() => _future = repository.list...())`) had already shipped in FR-2 tranche 1's Sessions & Devices and Sign-in-methods screens, and in tranche 2's Workspace Switcher screen — none of those screens' tests had exercised a *synchronous* repository rejection, so it was never triggered. Separately, even with a block-bodied `setState`, assigning a future that rejects synchronously (before its first `await`) to a field for `FutureBuilder` to consume later leaves a one-frame gap in which Dart's zone considers the rejection unhandled and reports it as an uncaught exception — reproduced by the Members screen's "denied" test. Fixed by computing the future outside `setState`, calling `.ignore()` on it (Dart's documented way to mark a future's error as deliberately handled elsewhere without changing what any later listener — here, `FutureBuilder` — observes), then assigning it inside a block-bodied `setState`. Applied to all four affected screens (`sessions_devices_screen.dart`, `security_factors_screen.dart`, `workspace_switcher_screen.dart`, `members_screen.dart`).
- **Also fixed while here:** `identity_repository.dart`'s `revokeFactor` matched `PostgrestException.code` against the symbolic string `'check_violation'`, but PostgREST returns the raw Postgres SQLSTATE (`'23514'`), not the symbolic ERRCODE name — the friendly "would lock you out of your own vault" message could never actually display; it always fell through to the generic message. Fixed to match `'23514'`. The new admin RPCs' error mapping (`workspace_repository.dart`) uses the correct SQLSTATE (`'42501'` for `insufficient_privilege`) from the start.
- **Deferred (logged, not built this tranche):** custom role CRUD (`admin_create_role`/`update`/`delete`/`admin_set_role_permissions`), group/department/team CRUD (`admin_create_group`/`update`/`archive`/`add_group_member`/`remove_group_member`/`assign_group_role`/`revoke_group_role`), and a dedicated effective-permissions inspector UI. The member roster + role-change + suspend/reactivate/remove flow was judged the highest-value, most load-bearing part of S1.2's exit criterion; role/group *template* management is a lower-priority follow-up.
- **Verification:** `flutter analyze` 0 issues; `flutter test` 53/53 (21 new across `workspace_admin_models_test.dart`, `members_screen_test.dart`, plus the switcher fake's updated interface).
- **Discovered/fixed:** 2026-07-16, resolving S1.2 per user request.
- **Status:** Resolved for the scope above. Role/group template CRUD remains open — see `IMPLEMENTATION_MASTER_PLAN.md` §21 for the ledger row.

---

## FR-2: S1.3 invitation-list gap resolved (same shape as S1.2's); mobile invitation UI built — three deliberate limitations

- **What:** S1.3 (`20260829000000_platform_s1_3_invitations.sql`) shipped a complete invitation lifecycle (`create_invitation`/`view_invitation`/`accept_invitation`/`resend_invitation`/`cancel_invitation`/`expire_stale_invitations`) but — same pattern as the S1.2 member roster — `platform.invitations` has **no RLS policy and no GRANT to `authenticated` at all**, so there was no way to list a workspace's pending invitations for an admin console. Resolved with `public.list_workspace_invitations(p_workspace_id)` (migration `20260866000000`, owner/admin only, same rule as `list_workspace_members`), SQL test `platform_fr2_s1_3_invitation_roster.sql` (5/5: owner sees full roster with role/channel attached, plain member denied, non-member denied, cross-workspace isolation, cancelled invitations still visible for lifecycle history). Registered as `INVITATION_RPC.list` (deno contract test 6→7 endpoints).
- **Mobile UI built:** an Invitations screen (list, create via a channel/contact/role sheet, resend, cancel — all real RPC calls, gated by the roster RPC's own authorization) and an Accept-invitation screen (paste a code → preview the target workspace name via `view_invitation` → accept via `accept_invitation`, then switches the active workspace to the one just joined). Reachable from More → Invitations / Join a workspace.
- **Private-vault linking needs no extra client code:** `accept_invitation` already auto-provisions a "Personal Vault" workspace server-side on first acceptance; it simply appears next time `WorkspaceRepository.listMyMemberships()` loads (built in FR-2 tranche 2) — no dedicated UI was needed for this part of S1.3's exit criterion.
- **Three deliberate limitations, not oversights:**
  1. **No automatic SMS/email/WhatsApp delivery.** The S1.3 migration's own header says channel delivery is "async via the job runtime (S0.7) — this sprint defines the contract, not the push infrastructure." Whether that worker actually exists and is wired was not checked (out of scope for this tranche). The mobile UI instead shows the generated invite code/token with a copy button for every channel, so an admin can share it however they choose — it does not claim to send anything automatically.
  2. **The CSV bulk-import channel is present in the channel picker but not functional as bulk import.** Selecting it shows the same single email-contact field as the email channel — it creates exactly one invitation, not a batch from an uploaded file. Included for completeness against the 6-channel contract, but real CSV bulk import (file picker → per-row `create_invitation` calls or a dedicated batch RPC) is not built.
  3. **No deep-link handling for invitation URLs.** `FR0_MOBILE_PRESERVATION_LEDGER.md` lists `invitation.accept` among the typed external actions still to define. Accepting today requires manually pasting the code into the Accept-invitation screen; tapping an emailed/texted link will not open the app directly to it.
- **Verification:** `flutter analyze` 0 issues; `flutter test` 73/73 (20 new); SQL: full local chain applies clean, new test 5/5, pre-existing `platform_s1_3_invitations.sql` 15/15 unaffected; deno `platform_s1_3_invitation_contract.test.ts` 10/10.
- **Discovered/fixed:** 2026-07-16, S1.3.
- **Status:** Resolved for the scope above (roster + create/resend/cancel/accept UI). CSV bulk import, deep-link handling, and verifying the channel-delivery worker remain open.

---

## FR-2 S1.4 (onboarding) built — real gap found between S1.4's template catalog and S1.2's role seeding

- **What:** Unlike S1.2/S1.3, S1.4's five RPCs (`start_onboarding`/`complete_onboarding_step`/`get_onboarding_progress`/`check_trial_eligibility`/`abandon_onboarding`) are all self-scoped (`auth.uid()`) and fully granted to `authenticated` — no roster-read gap here. `platform.template_descriptors` and `platform.onboarding_steps` have no RLS/GRANT either, but this is fine: both are static reference data (11 templates, 13 steps) that never changes at runtime, mirrored directly as Dart constants (`kCanonicalTemplates`/`kOnboardingSteps`) rather than fetched, same pattern as S1.3's `kInvitationChannels`.
- **Real gap found:** `platform.template_descriptors.roles` (e.g., Chartered Accountant's `["owner","admin","staff","assistant","client"]`) is **not wired to actual role creation**. `create_organization` (S1.2) only ever seeds from `platform.template_role_seeds`, which has exactly one entry (`'default'`, the generic 5 roles: owner/admin/member/viewer/external). Choosing "Chartered Accountant" in onboarding creates a workspace with the same generic 5 roles as choosing "Individual" — the CA-specific roles the template descriptor advertises do not actually get created. This is a real disconnect between the S1.4 template catalog (reference/display data) and the S1.2 role-seeding mechanism (the only one actually wired), not something this tranche introduced but one it surfaced by being the first to actually drive `create_organization` from a chosen template.
- **Mobile UI built:** `OnboardingScreen` — template picker (from the static catalog) → creates a workspace (`create_organization`) → `start_onboarding` → a generic step renderer driven by `current_step`/`next_step` from `complete_onboarding_step`, covering all 13 step keys (welcome, template confirmation, workspace-setup variants, privacy/E2EE/role/sector explanations, invite-team linking to the S1.3 Invitations screen, accessibility/trial choice steps, first-value completion). Resume: if the caller's first active membership has `status: in_progress` onboarding, the wizard reopens at `current_step` instead of the template picker.
- **Deliberate limitations, logged rather than silently skipped:**
  1. Template-specific role/capability/terminology/widget/policy seeding (the gap above) — onboarding always gets the generic 5 roles regardless of template.
  2. Resume only checks the caller's **first** active membership. A user with multiple workspaces, or an abandoned flow on a workspace that isn't their first, isn't specifically resumed — they'd see the template picker and could start a new workspace instead.
  3. The workspace-setup steps show the auto-generated name only; no rename affordance is wired (no `rename_workspace` RPC exists to call).
  4. The accessibility-choice step is explanatory text only; it does not link to a real accessibility/theme settings screen (none exists yet in this app).
  5. The trial-eligibility step calls the real `check_trial_eligibility` RPC and shows a truthful eligible/ineligible message, but does not offer to *start* a trial — that's S5.1 (Billing) scope.
  6. `abandon_onboarding` is not wired to any UI action (no explicit "cancel setup" button) — the state exists server-side but nothing in this tranche triggers it.
- **Verification:** `flutter analyze` 0 issues; `flutter test` 87/87 (14 new). No new SQL migration was needed — S1.4's backend had no read gap to resolve, unlike S1.2/S1.3.
- **Discovered/fixed:** 2026-07-16, S1.4 — the last of FR-2's four mapped sprints.
- **Status:** Onboarding flow built and working end-to-end for the generic-role path. The role/capability template-seeding disconnect (gap 1) is the most significant open item — it means template choice today only changes the onboarding *narrative*, not the workspace's actual roles/capabilities/terminology.

---

## Phone OTP login was completely broken for any number starting "91" — plus two stale-deploy findings, while debugging a live demo

- **What:** User reported "mobile OTP doesn't work" ahead of a live demo. Root-caused to three independent, stacked problems, found in order while debugging with the user's real phone number:
  1. **Missing secret.** `send-otp` requires `TWOFACTOR_SMS_TEMPLATE`; it was never actually set in the project (only a different, unrelated secret — `TWOFACTOR_OTP_TEMPLATE_NAME`, used by `submit-rights-request` — existed). Every `send-otp` call failed closed with "SMS template not configured." Fixed: set `TWOFACTOR_SMS_TEMPLATE=PrivacyKavach` (the template name already recorded as approved in `FR0_EXECUTION_TRACKER.md`'s `DEMO-AUTH-PROVIDER-001` note from an earlier session).
  2. **Stale deployments.** The live `send-otp` and `verify-otp` functions predated the 2026-07-16 fix that switched `send-otp` from 2Factor's `AUTOGEN` routing (which could select a voice call instead of SMS) to an explicit SMS-template call, and predated `verify-otp`'s dependency updates (shared Zod validation layer, 07-11/07-12). Fixed: redeployed both from current source.
  3. **A real, previously-undiscovered bug**, found only after (1) and (2) still didn't fix it and the actual 2Factor error was pulled from function logs via the Management API (`GET .../analytics/endpoints/logs.all` with a Logflare SQL query — the CLI has no `functions logs` subcommand in this version): `send-otp`, `verify-otp`, `initiate-push-login`, and `submit-rights-request` all normalized phone numbers with `if (!formattedPhone.startsWith("91")) formattedPhone = "91" + formattedPhone`. This is a false-positive trap: a huge fraction of real 10-digit Indian mobile numbers *themselves* start with the digits "9" and "1" (e.g. `9113087214`) with no country code at all. For those numbers the check saw `startsWith("91")` as already-true and never prepended the real country code, sending a bare 10-digit string to 2Factor, which requires 12–15 digits — producing "Invalid SMS destination", swallowed by the caller into a generic "Failed to send OTP by SMS" (400). The already-correct, length-based pattern existed in one other file (`generate-upload-link/index.ts`'s local `normalizePhone`) but was never reused.
- **Fix:** extracted the correct, length-driven logic into `supabase/functions/_shared/phone.ts` (`extractIndianNationalNumber`), used it in all four affected functions, added `supabase/tests/phone_test.ts` (4 cases including the exact regression number). `generate-upload-link`'s own local copy is still correct and was left as-is (not broken, just duplicated — a minor follow-up to de-duplicate, not urgent).
- **Verified live:** direct `curl` to `send-otp` with the regression number went from `400 {"error":"Failed to send OTP by SMS"}` to `200 {"success":true,...}` after the fix + redeploy; function logs confirm the phone was formatted correctly (`919113087214`, 12 digits) with no provider error following.
- **Discovered/fixed:** 2026-07-16, live demo debugging.
- **Status:** Fixed for `send-otp`/`verify-otp`/`initiate-push-login`/`submit-rights-request` (all redeployed). `generate-upload-link` de-duplication is optional cleanup, not a bug.

---

## Dashboard login appeared permanently stuck on "Continuing..." after the phone-number bug fix — root-caused to the browser session, not the app

- **What:** After fixing the phone-formatting bug above, the user reported the dashboard login button froze on "Continuing..." indefinitely. Investigated with the user's DevTools: Network tab showed no request to `initiate-push-login` at all (not even a failed one), and Console showed a `[Fast Refresh] rebuilding` entry plus unrelated browser-extension errors (`background.js`/`vendor.js`/`serviceWorker.js` — "No tab with id", "tabs.outgoing.message.ready" — not app code).
- **Diagnosis:** Reproduced the exact flow (same phone number, same dev server) in a clean headless Chromium via Playwright, with no extensions and no interrupted HMR session: `initiate-push-login` → 200, `send-otp` → 200, UI correctly advanced to "Verify & Login". Also independently confirmed the full chain — `verify-otp` returning a valid `tokenHash`, then redeeming that hash directly against Supabase Auth's `/auth/v1/verify` — returns a real `access_token`/`refresh_token`. The app and backend both work correctly.
- **Conclusion:** The stuck button was environmental to that browser tab, most likely Next.js Fast Refresh preserving a stale `loading: true` React state across an HMR reload that happened mid-request (a dev-mode-only quirk — would not occur in a production build, which has no Fast Refresh), possibly compounded by the interfering browser extension. Not a code defect; no fix applied here. If it recurs: hard-refresh (Ctrl+Shift+R) rather than relying on Fast Refresh, or test in an incognito window with extensions disabled.
- **Also hardened while here:** added the missing `Access-Control-Allow-Methods` CORS header to the four login-flow functions (`send-otp`, `verify-otp`, `initiate-push-login`, `push-login-status`) — confirmed via direct OPTIONS preflight requests that none of them set it, alongside ~54 other public functions repository-wide. Empirically this was **not** the cause of the stuck button (the Playwright repro succeeded without it — POST is a CORS-safelisted method), so the other ~54 functions were deliberately left untouched rather than mass-editing unrelated code on a hunch; worth a dedicated CORS-hardening pass later if a browser/spec edge case ever depends on it.
- **Discovered:** 2026-07-16, immediately after the phone-formatting fix above.
- **Status:** No app bug found; diagnosis closed. CORS header hardened for the 4 login-flow functions only.

---

## Successful OTP login could bounce back to `/login` — client-side `router.push()` raced Supabase's cookie persistence

- **What:** User reported entering a correct OTP, seeing the URL bar briefly show `/dashboard`, then landing back on `/login?redirect=%2Fdashboard` with no visible error — followed by "OTP expired or not found" on retry (expected: `verify-otp` deletes the `otp_sessions` row on success, so the first attempt had actually already succeeded).
- **Root cause:** `completeLoginRedirect()` in `kavach-dashboard/src/app/login/page.tsx` called `router.push(redirectTo)` immediately after `supabase.auth.verifyOtp()`/`mfa.verify()` resolved. `@supabase/ssr`'s browser client persists the new session to cookies asynchronously (via its internal `onAuthStateChange` listener), so the client-side RSC transition could reach `middleware.ts` before the cookie write landed — middleware saw no session and bounced back to `/login`.
- **Fix:** changed `completeLoginRedirect()` to `window.location.assign(redirectTo)` — a full navigation only ever fires after the cookie write is committed, since it's a fresh top-level request rather than a client-side transition. Removed the now-unused `router`/`useRouter` import as a result.
- **Verified:** `tsc --noEmit` clean, Jest 4/4 passing. Not yet confirmed by watching a live retry land on `/dashboard` (or `/mobile-only` for a `solo_owner` account) without bouncing.
- **Discovered/fixed:** 2026-07-16, same live-debugging session as the phone-formatting fix above.
- **Status:** Fixed, typecheck/unit-test verified, pending a live confirmation.

---

## The "Edge Function returned a non-2xx status code" error was never the real bug — the frontend was swallowing every backend error message behind one generic string

- **What:** Across this whole debugging session, multiple distinct backend failures (missing SMS template, invalid OTP, expired OTP session, rate limiting) all surfaced to the user as the exact same unhelpful toast: "Edge Function returned a non-2xx status code". This made every new report look like a recurrence of the same bug when most weren't.
- **Root cause:** `kavach-dashboard/src/app/login/page.tsx`'s three `supabase.functions.invoke(...)` call sites (`sendOtpFallback`, `handlePhoneSubmit`, `handleVerifyOTP`) did `if (fnError) throw fnError` and then read `err.message` in the catch block. supabase-js's `FunctionsHttpError` hardcodes `.message` to the generic string above — the actual backend error (e.g. `{"error":"Invalid OTP"}`, `{"error":"OTP expired or not found. Please request a new OTP."}`) is only available as JSON on `err.context` (the raw `Response`), which was never read.
- **How it was found:** a user report using a brand-new phone number (`9538779221`) hit the same generic error. Direct `curl` tests showed `initiate-push-login` and `send-otp` both returning clean `200`s for that number, ruling out the earlier phone-formatting bug for this case. Reading the frontend's catch blocks found the unwrap-nothing pattern; a `curl` to `verify-otp` with a deliberately wrong OTP confirmed the real body was `{"success":false,"verified":false,"error":"Invalid OTP"}` under an HTTP 400 — exactly the kind of message being discarded.
- **Fix:** added `resolveInvokeErrorMessage()` in `login/page.tsx`, which unwraps `FunctionsHttpError.context.json()` and prefers its `.error` string over the generic message; wired into all three catch blocks. `handleVerifyMFA`'s catch was left as-is (it only calls `supabase.auth.mfa.*`, whose `AuthApiError` already carries a real message, not a `FunctionsHttpError`).
- **Verified live:** headless Playwright run through the real login flow — submitted `9538779221`, reached the OTP step, submitted a deliberately wrong 6-digit code, and confirmed the page now renders **"Invalid OTP"** instead of the generic string.
- **Scope note:** ~15 other call sites across the dashboard (`scanner`, `dashboard/*`, `register`, `rights/[tenantSlug]`, etc.) use the same `functions.invoke` pattern and likely have the identical error-masking gap. Deliberately not touched in this pass — scoped to the login flow only, since that's what's under active demo/test — but this is a real, repo-wide pattern worth a dedicated cleanup pass (e.g. a shared `resolveInvokeErrorMessage` helper in a lib file, reused everywhere `functions.invoke` is called).
- **Discovered/fixed:** 2026-07-16, same live-debugging session.
- **Status:** Fixed and verified end-to-end for the login flow. Same pattern still present in ~15 other call sites elsewhere in the dashboard — logged here as a deferred follow-up, not fixed in this pass.

---

## The actual reason dashboard login always bounced back to `/login` (supersedes the "redirect race" entry above): `middleware.ts` used a cookie-adapter API shape the installed `@supabase/ssr` version doesn't support, so it never read the session cookie at all — for any account, any browser, ever

- **What:** Every login attempt throughout this entire debugging session — different phone numbers, different roles, fresh incognito windows, hard refreshes — ended the same way: a successful OTP verify followed by a bounce back to `/login?redirect=...` with no visible error. The earlier entry above attributed this to a client-side `router.push()`/cookie-persistence race and fixed it by switching to `window.location.assign()`. That fix was reasonable given the symptoms and is still good practice, but it did not actually fix the bug — it was never a timing race.
- **Root cause:** `kavach-dashboard/src/middleware.ts` built its Supabase server client with a `cookies: { getAll(), setAll() }` adapter — the API shape introduced in `@supabase/ssr@0.5+`. The version actually installed in this project is `@supabase/ssr@0.1.0` (`package.json` still pins `^0.1.0`), whose `createServerClient` only recognizes the older, singular `get`/`set`/`remove` cookie methods (confirmed by reading `node_modules/@supabase/ssr/dist/index.mjs` directly). When `cookies.get` isn't a function, `getItem` in that version's internal storage adapter just does `if (typeof cookies.get === "function") { ... }` and silently returns `undefined` otherwise — no error, no warning, no crash. So `supabase.auth.getSession()` inside middleware *always* resolved to no session, regardless of what cookie the browser actually sent. `kavach-dashboard/src/lib/supabase/server.ts` (used by server components/route handlers) already used the correct `get`/`set`/`remove` shape the whole time — only `middleware.ts`, the one file standing between login and the dashboard, had the mismatched shape.
- **How it was found:** after the "redirect race" fix still didn't resolve a fresh report, generated a real session server-side via the Admin API (`generate_link` + `/auth/v1/verify`), built the exact cookie `@supabase/ssr` would set, and sent it directly to `/dashboard` with plain `curl` — no browser involved. Got redirected to `/login` even with a fully valid, correctly-formed session cookie attached, which ruled out any client-side timing question entirely and pointed straight at middleware's server-side cookie parsing.
- **Fix:** rewrote `middleware.ts`'s cookie adapter to the `get`/`set`/`remove` shape (matching `lib/supabase/server.ts` and the installed 0.1.0 API), using the standard Next.js middleware pattern of re-issuing `NextResponse.next()` on every `set`/`remove` call so the outgoing response carries the refreshed cookie.
- **Verified live:** same `curl` repro as above, before/after — before the fix: `307` to `/login?redirect=%2Fdashboard` with a valid session cookie attached; after the fix: `307` to `/mobile-only` (correct, since this test account's role is `solo_owner`). `tsc --noEmit` clean, Jest 4/4 passing.
- **Discovered/fixed:** 2026-07-16, same live-debugging session, immediately after the error-masking fix above (which is what surfaced clean "no error" reports and forced looking past the frontend into middleware itself).
- **Status:** Fixed and verified via direct curl reproduction of the exact session-cookie shape the app produces. This was very likely the true root cause of most or all "stuck at login" / "bounced back to login" reports across this entire session, superseding the environmental/race explanations given earlier for those same symptoms.

---

## A phone number could get permanently stuck unable to register or log in, because a failed profile insert left an orphaned, unconfirmed `auth.users` row with no way to retry

- **What:** After the middleware fix above, a fresh test on phone `9538779221` still failed: a real OTP produced "failed to register something" on `/login`, then retrying on `/register` produced the generic "Edge Function returned a non-2xx status code". Direct inspection (via the Supabase Management API's database query endpoint, since the `admin/users` list endpoint is itself broken — see below) found **two** unconfirmed `auth.users` rows for this exact phone/bridging-email, both created `2026-01-21` — six months earlier, unrelated to this session — with **no matching `profiles` row** for either.
- **Root cause (data):** whatever created those two rows in January got as far as `auth.admin.createUser()` but never got a `profiles` row written, and was never cleaned up. Any later attempt to use that phone number hits `verify-otp`'s "does a profile exist for this phone?" check, finds none (correctly, since there is no profile), and tries `admin.createUser()` again with the same bridging email/phone — which now fails with `email_exists` / `"Phone number already registered by another user"`, surfaced as `{"error": "Failed to create user account"}` (500). The account was permanently stuck: not registered (no profile), but not available to register either (email/phone already claimed at the auth layer).
- **Root cause (code):** `verify-otp/index.ts`'s new-user path called `supabase.from('profiles').insert(...)` without ever checking the returned `error` — if that insert fails for any reason (RLS, constraint, transient DB error), the function sails on to `generateLink` and can still return `success: true`, or if a later step fails, leaves behind exactly this kind of confirmed-but-profileless orphan with no rollback. This is a generic gap, not specific to this one phone number — it could recur for any number whose profile insert fails after the auth user is created.
- **Fix (data):** deleted both orphaned `auth.users` rows for this phone number (ids `70784952-8051-4279-944d-fa7a91f472b6` and `0e880c89-2761-49e4-a6a8-fef279cfa97e`) after explicit user confirmation, since neither had a profile, a confirmed identity used for anything, or was less than 6 months stale. Confirmed via SQL that no other row references this phone/email afterward.
- **Fix (code):** `verify-otp/index.ts` now checks the `profiles.insert()` error; on failure it calls `supabase.auth.admin.deleteUser(userId)` to roll back the just-created auth user (mirroring the same rollback pattern `complete-registration/index.ts` already uses for its own tenant-creation step) and returns a real error instead of silently leaving an orphan.
- **Also extended:** the error-masking fix from the entry above (`resolveInvokeErrorMessage`) was only in `login/page.tsx`; this session's `/register` report hit the exact same masked-generic-error problem there. Extracted the helper into `src/lib/resolve-invoke-error.ts` and wired it into both `login/page.tsx` and `register/page.tsx`'s `functions.invoke` catch blocks.
- **Side finding, not fixed:** the `GET /auth/v1/admin/users` list endpoint 500s project-wide with `"Scan error on column index 3, name confirmation_token: converting NULL to string is unsupported"` — a GoTrue Go-client limitation when any `auth.users` row has `NULL` (rather than empty-string) token columns. Traced this to exactly one row, `system@internal.kavach` (the `00000000-...-000000000000` service/system account, role `super_admin`), created directly via SQL rather than through GoTrue's normal signup path. This endpoint is not called anywhere in the app or edge functions (`grep` confirmed) — it only affects admin tooling/diagnostics, not real users — so left as a documented, low-priority follow-up rather than editing `auth.users`' internal columns in this pass.
- **Verified:** `tsc --noEmit` clean, Jest 4/4 passing, `verify-otp` redeployed. Confirmed via SQL that `9538779221` has zero `auth.users` rows remaining, so a fresh registration attempt will take the normal new-user path.
- **Discovered/fixed:** 2026-07-16, same live-debugging session.
- **Status:** Fixed (rollback-on-failure in `verify-otp`, error-unwrapping extended to `/register`) and the specific blocking data cleaned up. The `admin/users` list endpoint issue is a separate, deferred, non-blocking finding.

---

## Business registration ("Create Account") was broken for every phone-based signup, not just one account: `tenants.primary_email` is `NOT NULL`, but `profiles.email` is never populated for phone signups

- **What:** With the previous two bugs fixed, a genuinely fresh registration attempt on `9538779221` got past OTP verification and reached the real underlying error: `"Failed to create business account"` (the literal message `complete-registration/index.ts` returns when its `tenants` insert fails).
- **Root cause:** `complete-registration/index.ts` set `primary_email: profile.email` on the `tenants` insert. But `verify-otp/index.ts`'s new-user `profiles.insert(...)` only ever sets `id`, `phone`, `role`, `created_at` — it never writes an `email` column value, so `profiles.email` is `null` for every user who signs up via phone (which is the app's only signup path). `tenants.primary_email` is `NOT NULL` with no default (confirmed via `information_schema.columns`), so this insert was guaranteed to fail with a constraint violation for every single registration attempt, not something specific to this phone number.
- **Fix:** `complete-registration/index.ts` now falls back to the authenticated user's real email (the synthetic bridging address `verify-otp` always sets on `auth.users`, e.g. `919538779221@phone.kavach.app`) via `supabase.auth.admin.getUserById(user_id)` whenever `profile.email` is null, and returns a clear 400 (`"Could not determine an email for this account"`) in the null-null case rather than letting a NOT NULL violation surface as an opaque 500.
- **Verified live:** built a real session for the test account via the Admin API (`generate_link` + `/auth/v1/verify`) and called `complete-registration` directly — got `{"success":true,"tenantId":"..."}` (200) after the fix, versus the tenant-insert failure before it. The test tenant and the profile's `tenant_id`/`role` it set were immediately rolled back afterward (deleted the tenant row, reset the profile to `tenant_id: null, role: solo_owner`) so it wouldn't block the account's real registration through the UI.
- **Verified:** `tsc --noEmit` clean, Jest 4/4 passing, `complete-registration` redeployed.
- **Discovered/fixed:** 2026-07-16, same live-debugging session, immediately after the orphaned-user fix above (which is what got a test account far enough to reach this step for the first time).
- **Status:** Fixed and verified via direct API call. This was very likely the actual blocker behind every prior report of registration silently failing, independent of any specific phone number.

---

## Added the second "upload link" portal type (onboarding + signature) — designed once, never built

- **What:** The product only ever had one upload-link type: a plain consent-checkbox document-drop portal at `/u/[linkCode]`. An archived design doc (`docs/archive/working_diagram.md`, "Secure Upload & Onboarding System") had already specified a second type — `/onboard/[token]` for client enrollment/signing, with a `portal_type`/`requires_signature`/`required_docs` schema change — but it was never implemented (confirmed via repo-wide grep: zero hits for those column names anywhere before this).
- **Built:**
  - Migration `20260867000000_upload_link_portal_types.sql`: adds `portal_type` (`'upload'|'onboard'`, default `'upload'`), `requires_signature`, `required_docs` to `upload_links`; adds `signature_url` to `consent_artifacts`; widens `consent_artifacts.consent_type`'s CHECK to add `'onboarding_signature'` while carrying forward every existing value including `'sdk_widget'` (added by an earlier sprint's Consent SDK migration — dropping it would have silently broken the SDK). Matching acceptance tests in `supabase/tests/upload_link_portal_types.sql`. Purely additive; every existing link/row keeps working unchanged.
  - `generate-upload-link` and `GET /api/upload-link/[linkCode]` extended to accept/return `portalType`/`requiresSignature`/`requiredDocs`; `full_url` now points at `/onboard/` instead of `/u/` when the portal type is `onboard`.
  - New public page `kavach-dashboard/src/app/onboard/[linkCode]/page.tsx`: no consent checkbox (the signature is the consent mechanism) — a required-documents checklist gates submission alongside a new `SignatureCapture` component (draw/type/upload, extracted from the *drawing logic only* of the orphaned `sign-mobile/[session_id]` prototype — its in-memory `/api/signature` persistence and QR-handoff mechanism were left untouched and unused, since the onboarding client is already on the device completing the flow).
  - `process-web-upload` extended: decodes/scans/stores the signature in the same `pii-vault` bucket, sets `consent_type: 'onboarding_signature'`, and soft-enforces `required_docs` server-side (via the existing `detectDocumentType()` heuristic, checked against incoming filenames *before* any writes, mirroring the client-side gate) — a public, unauthenticated endpoint, so the signature field is also size-capped (~2MB) before decoding, which files already got via their MIME allow-list but the signature field didn't until now.
  - Extracted `DocumentDropzoneQueue` (component) and `documentTypes.ts` (shared vocabulary) out of `/u/[linkCode]/page.tsx` so both portal pages share one drop/scan/queue implementation instead of forking it — verified `/u/[linkCode]`'s behavior was unchanged after the extraction before building on it.
  - `dashboard/ca/upload-links/page.tsx`: added a portal-type choice, required-signature/required-docs inputs, and a type badge on the links list.
- **Verified live:** real CA session (throwaway test account) generated one link of each type; confirmed `full_url` differs correctly (`/u/...` vs `/onboard/...`); walked the full `/onboard/[linkCode]` flow in a real browser (required-docs checklist correctly gates the submit button until every required type is matched *and* a signature is captured; submission succeeds and lands on the completion screen); confirmed the resulting `consent_artifacts` row has `consent_type='onboarding_signature'` and a populated `signature_url`, and `pii_inventory` has both documents correctly classified. Re-confirmed `/u/[linkCode]` still works end-to-end with a real generated link (not just the dev-mode mock). `tsc --noEmit` clean, Jest passing, both edge functions redeployed.
- **Known leftover:** one throwaway test CA profile (phone `+919000000003`, "E2E Test CA") could not be deleted during cleanup — `audit_ledger` (an intentionally immutable, hash-chained log) refuses to let a referenced `actor_id` be deleted, which is correct/intended behavior, not a bug. Left in place rather than force-deleting audit history; harmless (attached to a shared seed tenant, no real user impact).
- **Explicitly out of scope for this pass:** a CA-side viewer/download UI for the stored signature image (persisted correctly, not yet displayable anywhere); the hardcoded `kavach.in` domain (infra-level, unrelated); rewiring the orphaned `sign-mobile` mobile-handoff prototype.
- **Discovered/fixed:** 2026-07-16.
- **Status:** Both link types now live and verified end-to-end.
