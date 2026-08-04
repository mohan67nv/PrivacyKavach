import nextJest from 'next/jest.js'

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
/** @type {import('jest').Config} */
const config = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // e2e/ holds Playwright specs (run separately via `npx playwright test`,
  // see the "e2e" job in .github/workflows/dashboard-ci.yml) -- without
  // this, Jest's default testMatch also picks up *.spec.ts here and fails
  // every one of them with "Class extends value undefined is not a
  // constructor" (Playwright's `test`/`expect` executed under Jest's
  // runtime, not Playwright's). This had never been caught because
  // dashboard-ci.yml never actually ran against real work (see
  // docs/Audit/KNOWN_GAPS.md).
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/.next/', '<rootDir>/e2e/'],
}

export default createJestConfig(config)
