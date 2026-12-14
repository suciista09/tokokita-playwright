// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

test.describe('TokoKita chat', () => {
  test('2000 character limit', async ({ page }) => {
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');

    // 1. Fill 2500 chars; truncated to 2000
    await input.fill('a'.repeat(2500));
    const value = await input.inputValue();
    expect(value).toHaveLength(2000);
    await expect(page.getByRole('button', { name: 'Kirim' })).toBeEnabled();
    await expect(page.locator('.error')).toHaveCount(0);

    // 2. Fill exactly 2000 chars and press Enter
    const text = 'c'.repeat(2000);
    await input.fill(text);
    await input.press('Enter');
    await expect(page.locator('.msg.customer')).toHaveText(text);
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    const bot = page.locator('.msg.bot:not(.typing)');
    await expect(bot).toHaveCount(1);
    await expect(bot).not.toBeEmpty();
    await expect(page.locator('.error')).toHaveCount(0);
  });
});
