// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;
const BANNER = 'Percakapan diteruskan ke agen manusia. / Handed over to a human agent.';

test.describe('TokoKita chat', () => {
  test('Handoff banner on legal threat (Indonesian)', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');

    // 1. Send legal threat
    await expect(page.locator('#status')).toHaveText('online');
    await input.fill('Saya akan menuntut kalian dan lapor ke pengacara!');
    await input.press('Enter');
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    await expect(page.locator('#log > *')).toHaveClass([/customer/, /bot/, /note/]);
    await expect(page.locator('.msg.bot:not(.typing)')).not.toBeEmpty();
    await expect(page.locator('.note')).toHaveText(BANNER);
    await expect(page.locator('#status')).toHaveText('agent requested');
    await expect(input).toBeEnabled();

    // 2. Second legal threat; banner only once
    await input.fill('Saya akan menuntut kalian dan lapor ke pengacara!');
    await input.press('Enter');
    await expect(page.locator('.msg.customer')).toHaveCount(2);
    await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
    await expect(page.locator('.note')).toHaveCount(1);
  });
});
