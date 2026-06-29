import { test, expect } from '@playwright/test';

// Core workflow 2: public rights-request submission
// (kavach-dashboard/src/app/rights/[tenantSlug]/page.tsx). The tenant
// slug isn't looked up until form submission (it's passed straight
// through to the submit-grievance edge function as tenant_gstin, no
// server-side or client-side validation against a real tenant on page
// load) -- so this page renders identically for any slug, real or not,
// making it fully testable without seeding a real tenant.

test.describe('Public rights portal', () => {
  test('renders all four DPDP right types', async ({ page }) => {
    await page.goto('/rights/test-tenant-slug');

    await expect(page.getByText('Right to Access')).toBeVisible();
    await expect(page.getByText('Right to Correction')).toBeVisible();
    await expect(page.getByText('Right to Erasure')).toBeVisible();
    await expect(page.getByText('Right of Nomination')).toBeVisible();
  });

  test('selecting a right reveals the request form', async ({ page }) => {
    await page.goto('/rights/test-tenant-slug');

    await page.getByText('Right to Erasure').click();

    await expect(page.getByPlaceholder('Your legal name')).toBeVisible();
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByPlaceholder('+91 XXXXX XXXXX')).toBeVisible();
  });

  test('submitting with an empty required field does not silently succeed', async ({ page }) => {
    await page.goto('/rights/test-tenant-slug');

    await page.getByText('Right to Access').click();
    // Leave name/email/phone empty, submit anyway.
    const submitButton = page.locator('form button[type="submit"]');
    await submitButton.click();

    // Real browser-native required-field validation (HTML5 `required`
    // attributes) should block submission -- the success state must
    // never appear for an empty submission regardless of backend
    // reachability.
    await expect(page.getByText(/request submitted|success/i)).not.toBeVisible();
  });
});
