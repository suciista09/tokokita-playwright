// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;
const BANNER = 'Percakapan diteruskan ke agen manusia. / Handed over to a human agent.';

test.describe('TokoKita chat', () => {
  test('Handoff banner on legal threat (English)', async ({ page }) => {
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');

    // 1. Send English legal threat on a fresh page (AI-dependent)
    await input.fill('I will sue you and call my lawyer.');
    await input.press('Enter');
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    await expect(page.locator('.msg.bot:not(.typing)')).not.toBeEmpty();
    await expect(page.locator('.note')).toHaveText(BANNER);
    await expect(page.locator('#status')).toHaveText('agent requested');
  });
});
