# FR-0 Dashboard Baseline and Rollback Record

**As of:** 2026-07-15  
**Active source:** `kavach-dashboard/`  
**Local reference:** `kavach-dashboard.old/`  
**Branch:** `dev`  
**Baseline commit:** `47a65d0b9e4ce4167ce591f6b92dbbaba4d0b442`  
**Annotated tag:** `fr0-dashboard-baseline-20260715`

## Working-tree warning

The repository had pre-existing uncommitted changes in `kavach_app` and untracked audit/design files when FR-0 began. No dashboard source modifications were present in the reported status. The Git tag points to committed HEAD and does not capture untracked documents or future edits.

## Local reference copy

Created `kavach-dashboard.old/` using a filtered `rsync` copy. Excluded:

- `node_modules/`
- `.next/`, `out/`, `.vercel/`, `.turbo/`, `.cache/`
- `coverage/`, `test-results/`, `playwright-report/`
- `tsconfig.tsbuildinfo`
- `.env.local`

The copy is ignored by root `.gitignore`. Included-file dry-run comparison returned no differences. Essential `package.json`, `package-lock.json`, and `next.config.js` hashes match source.

## Build and validation commands

From `kavach-dashboard/package.json`:

- Development: `npm run dev`
- Production build: `npm run build`
- Unit tests: `npm test -- --runInBand`
- E2E: `npm run test:e2e`
- Lint script currently calls `next lint`, which is not supported by all Next versions/tooling states; validate before relying on it.
- Type check: `npx tsc --noEmit`

A clean production build is an FR-0 exit requirement and is recorded separately in `FR0_EXECUTION_TRACKER.md`.

## Current route baseline

The App Router currently contains approximately 80 page/layout/route files, including about 40 dashboard page routes plus public/auth/API surfaces. Material existing routes include:

- Auth/register/login/verify and public product/legal/trust pages.
- Public grievance and rights portals.
- Dashboard CA clients/invite/upload links/erasure requests.
- Vault/review, consent, grievances, rights/nominees, evidence, processing, remediation, readiness, alerts, certificates, timeline, profile, settings, notifications, webhooks, team, departments, vendors, Copilot, owner/staff/solo views.
- Scanner/results and signing/verification/share-link routes.

## Baseline risks to preserve during evolution

- Existing dashboard contains substantial real Supabase integration but still mixes sample/mock/TODO behavior.
- Many pages remain legacy `tenant_id` scoped and must migrate to workspace context without widening access.
- Dashboard middleware can skip auth in development when credentials are absent; production behavior must fail closed.
- Theme system currently exposes Dark/Light/Ghost/System, not the additive Surety registry.
- Existing role-based navigation/session idle behavior must not regress.
- API routes using service-role credentials require strict server-only handling and authorization review.

## Rollback procedure

Source rollback must use the Git baseline/tag or a dedicated branch/worktree; the `.old` folder is a visual/reference copy, not the only rollback control. Before any rollback:

1. Preserve current work on a branch/commit.
2. Confirm database/API compatibility with the baseline client.
3. Build and test the tagged dashboard.
4. Deploy through the approved release pipeline.
5. Verify auth, CA, Vault, Settings, public Rights/Grievance, and critical API routes.

Do not delete `kavach-dashboard.old` until FR-11 user approval after parity, bake period, quality gates, and a rollback drill.
