// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect, type Page } from '@playwright/test';

async function mockStatus(page: Page, status: number) {
  await page.route('**/chat', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    await route.fulfill({ status });
  });
}

async function expectErrorState(page: Page, text: string) {
  const input = page.getByPlaceholder('Tulis pesan');
  await expect(page.locator('div.error')).toHaveText(text);
  await expect(page.locator('.typing')).toHaveCount(0);
  await expect(page.locator('.msg.bot')).toHaveCount(0);
  await expect(page.locator('.msg.customer')).toHaveText('Halo');
  await expect(input).toHaveValue('Halo');
  await expect(page.getByRole('button', { name: 'Kirim' })).toBeEnabled();
  await expect(input).toBeFocused();
}

test.describe('TokoKita chat', () => {
  test('Server error shows error message and restores input', async ({ page }) => {
    await mockStatus(page, 500);
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    await input.fill('Halo');
    await input.press('Enter');
    await expectErrorState(page, 'Maaf, terjadi kesalahan. Coba lagi. (Server error 500)');
  });

  test('Validation error 422 shows invalid message text', async ({ page }) => {
    await mockStatus(page, 422);
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    await input.fill('Halo');
    await input.press('Enter');
    await expectErrorState(page, 'Maaf, terjadi kesalahan. Coba lagi. (Pesan tidak valid.)');
  });

  test('Recovery after an error when server succeeds', async ({ page }) => {
    await mockStatus(page, 500);
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    await input.fill('Halo');
    await input.press('Enter');
    await expectErrorState(page, 'Maaf, terjadi kesalahan. Coba lagi. (Server error 500)');

    await page.unroute('**/chat');
    await page.route('**/chat', async (route) => {
      if (route.request().method() !== 'POST') return route.fallback();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ answer: 'Mock reply', needs_human: false }),
      });
    });
    await input.press('Enter');
    await expect(page.locator('.msg.bot:not(.typing)')).toHaveCount(1);
    await expect(page.locator('.msg.bot:not(.typing)')).not.toBeEmpty();
    await expect(page.locator('.typing')).toHaveCount(0);
    await expect(input).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Kirim' })).toBeEnabled();
  });
});
