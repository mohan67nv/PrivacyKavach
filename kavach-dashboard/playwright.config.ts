import { defineConfig, devices } from '@playwright/test';

// Sprint 10 Story 4: dashboard integration tests for the core workflows.
// CI's dashboard-ci.yml 'e2e' job has run `npx playwright test || echo
// "No Playwright tests found"` for a while with no config or spec files
// at all -- a permanent no-op that always reported success without
// testing anything. This file and e2e/*.spec.ts make that job real.
//
// HARD SAFETY GUARD: kavach-dashboard/.env.local points at the real,
// hosted production Supabase project. The webServer below always starts
// Next.js with NODE_ENV=test, which makes Next.js skip .env.local
// entirely (documented Next.js behavior) in favor of .env.test --
// pointed at the local Supabase CLI stack instead. This assertion is a
// second, independent check on top of that -- if NEXT_PUBLIC_SUPABASE_URL
// somehow still resolves to the known production hostname when this
// config loads, refuse to run at all, the same standing rule this
// project's k6 load tests (load-tests/lib/config.js) already enforce.
const PRODUCTION_HOSTNAME = 'wdfcnjhvfhabxewsnwvs.supabase.co';
if (process.env.NEXT_PUBLIC_SUPABASE_URL?.includes(PRODUCTION_HOSTNAME)) {
  throw new Error(
    `REFUSING TO RUN: NEXT_PUBLIC_SUPABASE_URL resolves to the known production Supabase project (${PRODUCTION_HOSTNAME}). ` +
    `Playwright E2E tests must only ever run against a local or staging backend.`
  );
}

const PORT = process.env.PLAYWRIGHT_PORT ?? '3100';
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Kept low deliberately: `next dev` compiles routes on demand, and
  // several workers hitting a single dev server instance concurrently
  // was observed to cause real timeouts/flakiness in this project's
  // sandboxed dev environment (verified: a login.spec.ts test failed
  // under 4 workers, passed reliably under 1). A production CI runner
  // may tolerate more; start conservative and raise it once that's
  // confirmed rather than assumed.
  workers: process.env.CI ? 2 : 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    // NODE_ENV=test -- see the safety guard comment above, this is the
    // actual mechanism that keeps .env.local (production) out of the
    // picture.
    command: `NODE_ENV=test PORT=${PORT} npm run dev`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NODE_ENV: 'test',
    },
  },
});
