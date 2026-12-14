// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

test.describe('TokoKita chat', () => {
  test('Typing indicator lifecycle', async ({ page }) => {
    await page.goto('');
    const send = page.getByRole('button', { name: 'Kirim' });

    // 1. Send via Kirim
    await page.getByPlaceholder('Tulis pesan').fill('Berapa lama pengiriman?');
    await send.click();
    const typing = page.locator('.msg.bot.typing');
    await expect(typing).toHaveText('mengetik…');
    await expect(send).toBeDisabled();
    await expect(page.locator('#log > *')).toHaveClass([/customer/, /typing/]);

    // 2. Wait for reply
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    const bot = page.locator('.msg.bot:not(.typing)');
    await expect(bot).toHaveCount(1);
    await expect(bot).not.toBeEmpty();
    await expect(send).toBeEnabled();
  });
});
