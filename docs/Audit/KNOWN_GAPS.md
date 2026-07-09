# Known Gaps

Running log of implementation gaps discovered while doing *other* work —
things that were noticed, deliberately not fixed in the moment (out of
scope for the task at hand), and need to be picked up later. Not a full
audit; see `AUDIT_REPORT_V4.md` and `SPRINT_PLAN_V4.md` for those. Add an
entry whenever something like this turns up; remove it once fixed (note
the fix in the relevant commit instead of leaving a stale entry here).

---

## Terraform scaffold under `infra/terraform/` is unverified

- **Where:** `infra/terraform/`.
- **What's wrong:** Sprint 2 Story 5 asks for a Terraform "start" (finishes
  Sprint 10). The scaffold (provider/backend/variables + a `supabase_settings`
  resource) was written with no Terraform CLI and no Supabase Personal
  Access Token available in the environment it was written in, so it has
  never been `terraform init`'d, `plan`'d, `import`'d, or `apply`'d. The
  `auth`/`database` setting blocks are deliberately left commented out
  rather than guessed, because a wrong `auth` JSON payload applied to the
  live project could break sessions/signups/redirects.
- **Why it matters:** Don't treat this as tested infrastructure. It's
  structure and documentation, not a verified config.
- **Suggested fix:** Follow `infra/terraform/README.md`'s import-then-plan
  procedure before ever running `apply` against the real project.
- **Discovered:** 2026-07-09, while scaffolding it.
- **Status:** Open, by design until someone with real Terraform CLI +
  Supabase PAT access runs the import/plan steps.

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
    -- don't exist, referenced by `dashboard/copilot`, `scanner`,
    `scanner/results`.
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
