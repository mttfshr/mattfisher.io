import { test, expect } from '@playwright/test';

test.describe('Setup Verification', () => {
  test('dev server is running', async ({ page }) => {
    // Navigate to homepage
    await page.goto('/');
    
    // Check that we can load the page
    await expect(page).toHaveTitle(/mattfisher.io/i);
  });

  test('basic navigation works', async ({ page }) => {
    await page.goto('/');
    
    // Verify page loaded successfully
    const response = await page.goto('/');
    expect(response?.status()).toBeLessThan(400);
  });
});
