// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

test.describe('TokoKita chat', () => {
  test('Send message in English', async ({ page }) => {
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    const message = 'What is your shipping time?';

    // 1. Type message and press Enter
    await input.fill(message);
    await input.press('Enter');
    await expect(page.locator('.msg.customer')).toHaveText(message);

    // 2. Wait for reply
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    const bot = page.locator('.msg.bot:not(.typing)');
    await expect(bot).toHaveCount(1);
    await expect(bot).not.toBeEmpty();
    await expect(page.locator('#log > *')).toHaveClass([/customer/, /bot/]);
    // (Manual) reply language should be English
    await expect(page.getByRole('button', { name: 'Kirim' })).toBeEnabled();
    await expect(page.locator('.error')).toHaveCount(0);
  });
});
