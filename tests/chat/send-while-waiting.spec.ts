// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

test.describe('TokoKita chat', () => {
  test('Sending while waiting for a reply', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    const send = page.getByRole('button', { name: 'Kirim' });

    // 1. Send first message and check state
    await input.fill('What is your shipping time?');
    await input.press('Enter');
    await expect(page.locator('.typing')).toHaveCount(1);
    await expect(send).toBeDisabled();
    await expect(input).toBeEnabled();
    await expect(input).toHaveValue('');

    // 2. While waiting, try sending a second message
    await input.fill('second while waiting');
    await input.press('Enter');
    await send.click({ force: true });
    await expect(page.locator('.msg.customer')).toHaveCount(1);
    await expect(input).toHaveValue('second while waiting');

    // 3. Wait for reply, then send normally
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    await expect(send).toBeEnabled();
    await expect(input).toBeFocused();
    await expect(page.locator('.msg.bot:not(.typing)')).toHaveCount(1);
    await input.press('Enter');
    await expect(page.locator('.msg.customer')).toHaveCount(2);
    await expect(page.locator('.msg.customer').nth(1)).toHaveText('second while waiting');
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    await expect(page.locator('.msg.bot:not(.typing)')).toHaveCount(2);
    await expect(page.locator('.msg.bot:not(.typing)').nth(1)).not.toBeEmpty();
    await expect(page.locator('.error')).toHaveCount(0);
  });
});
