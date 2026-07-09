# Known Gaps

Running log of implementation gaps discovered while doing *other* work —
things that were noticed, deliberately not fixed in the moment (out of
scope for the task at hand), and need to be picked up later. Not a full
audit; see `AUDIT_REPORT_V4.md` and `SPRINT_PLAN_V4.md` for those. Add an
entry whenever something like this turns up; remove it once fixed (note
the fix in the relevant commit instead of leaving a stale entry here).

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
