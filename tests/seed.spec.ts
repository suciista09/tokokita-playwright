import { test, expect } from '@playwright/test';

test.describe('TokoKita chat', () => {
  test('seed', async ({ page }) => {
    await page.goto('');
    await expect(page.getByPlaceholder('Tulis pesan')).toBeVisible();
    await expect(page.locator('#hint')).toBeVisible();
  });
});
