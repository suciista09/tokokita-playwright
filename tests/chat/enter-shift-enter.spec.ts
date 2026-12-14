// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

test.describe('TokoKita chat', () => {
  test('Enter sends; Shift+Enter inserts newline', async ({ page }) => {
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');

    // 1. Type baris1, Shift+Enter, baris2
    await input.click();
    await page.keyboard.type('baris1');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('baris2');
    await expect(input).toHaveValue('baris1\nbaris2');
    await expect(page.locator('.msg.customer')).toHaveCount(0);
    await expect(page.locator('#hint')).toBeVisible();

    // 2. Press Enter
    await page.keyboard.press('Enter');
    await expect(page.locator('.msg.customer')).toHaveCount(1);
    await expect(page.locator('.msg.customer')).toHaveText('baris1\nbaris2');
    await expect(input).toHaveValue('');
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    const bot = page.locator('.msg.bot:not(.typing)');
    await expect(bot).toHaveCount(1);
    await expect(bot).not.toBeEmpty();
    await expect(page.locator('#log > *')).toHaveClass([/customer/, /bot/]);
    await expect(page.locator('.error')).toHaveCount(0);
  });
});
