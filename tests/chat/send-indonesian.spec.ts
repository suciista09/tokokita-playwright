// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

test.describe('TokoKita chat', () => {
  test('Send message in Bahasa Indonesia', async ({ page }) => {
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    const message = 'Halo, bagaimana cara mengajukan refund?';

    // 1. Fresh page load; hint visible, header online
    await expect(page.locator('#hint')).toBeVisible();
    await expect(page.locator('#hint')).toContainText('Tanya soal refund, pengiriman, atau voucher.');
    await expect(page.locator('#hint')).toContainText('Ask about refunds, shipping or vouchers.');
    await expect(page.locator('#status')).toHaveText('online');

    // 2. Type message and click Kirim
    await input.fill(message);
    await page.getByRole('button', { name: 'Kirim' }).click();
    await expect(page.locator('.msg.customer')).toHaveText(message);
    await expect(page.locator('#hint')).toHaveCount(0);
    await expect(input).toHaveValue('');

    // 3. Wait for typing indicator to disappear
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    await expect(page.locator('.msg.customer')).toHaveCount(1);
    const bot = page.locator('.msg.bot:not(.typing)');
    await expect(bot).toHaveCount(1);
    await expect(bot).not.toBeEmpty();
    // Bot comes after customer
    await expect(page.locator('#log > *')).toHaveClass([/customer/, /bot/]);
    // (Manual) reply language should be Indonesian
    await expect(page.getByRole('button', { name: 'Kirim' })).toBeEnabled();
    await expect(input).toBeFocused();
    await expect(page.locator('.error')).toHaveCount(0);
    await expect(page.locator('.note')).toHaveCount(0);
    await expect(page.locator('#status')).toHaveText('online');
  });
});
