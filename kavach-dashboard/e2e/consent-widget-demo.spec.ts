import { test, expect } from '@playwright/test';

// Core workflow 3: the embeddable Consent SDK widget
// (kavach-dashboard/public/sdk/kavach-consent.js + demo.html, built and
// versioned in Sprint 8). Static HTML, served directly by Next.js's
// public/ -- no server-side rendering, no tenant lookup on load, so
// this is testable without any backend at all for the client-side
// phone-validation step. The widget renders inside an open Shadow DOM
// (Playwright locators pierce open shadow roots automatically, no
// special config needed).

test.describe('Consent SDK widget demo page', () => {
  test('renders the widget with the phone-entry step', async ({ page }) => {
    await page.goto('/sdk/demo.html');

    await expect(page.getByText('Consent Required')).toBeVisible();
    await expect(page.getByPlaceholder('10-digit mobile number')).toBeVisible();
  });

  test('the phone field accepts input up to the widget\'s internal 10-digit/digits-only filter', async ({ page }) => {
    await page.goto('/sdk/demo.html');

    const phoneInput = page.getByPlaceholder('10-digit mobile number');
    await phoneInput.fill('abc987654321099');

    // kavach-consent.js's input listener now both filters its internal
    // state AND writes the filtered value back to the visible input
    // (`e.target.value = this._state.phone`) -- see KNOWN_GAPS.md,
    // fixed in V1 Launch Readiness Phase 2 Story 2.8. The native
    // maxlength="10" attribute truncates the raw fill to "abc9876543"
    // (10 chars) before the listener runs; the listener then strips the
    // non-digit "abc", leaving "9876543".
    await expect(phoneInput).toHaveValue('9876543');
  });

  test('submitting an invalid (short) phone number shows a client-side validation error without calling the backend', async ({ page }) => {
    await page.goto('/sdk/demo.html');

    await page.getByPlaceholder('10-digit mobile number').fill('987');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Enter a valid 10-digit phone number.')).toBeVisible();
  });
});
