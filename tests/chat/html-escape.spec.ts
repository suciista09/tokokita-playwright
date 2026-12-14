// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

const payloads = [
  '<b>bold</b> <img src=x onerror=alert(1)> <script>alert(2)</script>',
  '<b>bold</b>',
  '<img src=x onerror=alert(1)>',
  '<script>alert(1)</script>',
];

test.describe('TokoKita chat', () => {
  test.describe.configure({ mode: 'parallel' });
  for (const payload of payloads) {
    test(`HTML in message is shown literally: ${payload}`, async ({ page }) => {
      const dialogs: string[] = [];
      page.on('dialog', async (d) => {
        dialogs.push(d.message());
        await d.dismiss();
      });
      await page.goto('');

      // 1. Send payload and wait for reply
      const input = page.getByPlaceholder('Tulis pesan');
      await input.fill(payload);
      await input.press('Enter');
      const customer = page.locator('.msg.customer');
      await expect(customer).toHaveText(payload);
      expect(await customer.evaluate((el) => el.textContent)).toBe(payload);
      expect(await customer.evaluate((el) => el.children.length)).toBe(0);
      await expect(page.locator('#log b, #log img, #log script')).toHaveCount(0);
      await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
      await expect(page.locator('.msg.bot:not(.typing)')).not.toBeEmpty();
      await expect(page.locator('.error')).toHaveCount(0);
      expect(dialogs).toEqual([]);
    });
  }
});
