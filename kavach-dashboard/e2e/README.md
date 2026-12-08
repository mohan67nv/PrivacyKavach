# Dashboard E2E Tests (Playwright)

Sprint 10 Story 4. `.github/workflows/dashboard-ci.yml`'s `e2e` job
previously ran `npx playwright test || echo "No Playwright tests
found"` against no config and no spec files at all -- a permanent no-op
that always reported success without testing anything. `playwright.config.ts`
+ this directory make that job real.

## Standing safety rule

`kavach-dashboard/.env.local` points at the real, hosted production
Supabase project. `playwright.config.ts` always launches `next dev` with
`NODE_ENV=test`, which makes Next.js skip `.env.local` entirely in favor
of `.env.test` (checked in, pointing at the local Supabase CLI stack --
same well-known, non-secret local demo credentials used elsewhere in
this repo, e.g. `load-tests/`). The config also has an explicit runtime
check that refuses to start at all if `NEXT_PUBLIC_SUPABASE_URL`
resolves to the known production hostname. **These tests must never run
against production** -- same standing rule as `load-tests/`.

## What's covered, and what genuinely can't be from this environment

This environment has the local Supabase Postgres + Auth (GoTrue) +
PostgREST stack running (Kong on `localhost:54321`), but **no local Deno
Edge Functions runtime** (the Supabase CLI binary itself isn't
installed, only its Docker containers -- `supabase functions serve`
isn't available). Every one of this dashboard's real backend-driven
flows -- including the login page's own OTP/push-login step
(`supabase.functions.invoke('initiate-push-login', ...)`) -- calls a
custom edge function, not just Postgres/Auth/PostgREST directly. That
means:

- **Real, verified**: client-side rendering, form validation, and error
  states across the core workflow pages -- run for real via `next dev` +
  a real headless Chromium (also newly set up this sprint; verified it
  launches and runs correctly without needing a root-only
  `--with-deps` system-package install).
- **Real, verified, but proves the wrong thing on purpose**: where a
  spec exercises a flow that calls an edge function (e.g. submitting the
  login form), the assertion is that the page shows a clear, user-facing
  error rather than hanging or crashing when that function is
  unreachable -- a genuinely valid thing to test (error-handling
  behavior), clearly commented in the spec as testing *that*, not a full
  successful login.
- **Not verified from this environment, by construction**: any assertion
  that a backend-driven action actually *succeeds* end-to-end (OTP
  delivered and verified, a real rights request created, a real webhook
  fired). Running these specs against a real staging deployment (which
  has real edge functions deployed) would exercise the full path --
  that's a real gap between "these specs exist and pass here" and "the
  full workflow is proven end-to-end," worth closing before relying on
  this suite as the only signal before a release.

## Running locally

```bash
npm run test:e2e            # headless, matches CI
npm run test:e2e -- --ui    # interactive UI mode
```

Requires the local Supabase stack running (`docker ps` should show
`supabase_db_<project>`, `supabase_kong_<project>`, etc.) -- these tests
don't start that stack themselves.
