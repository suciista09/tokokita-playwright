// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BOT_REPLY_TIMEOUT = 30_000;

test.describe('TokoKita chat', () => {
  test('Multi-turn conversation keeps order and context', async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    const messages = ['Saya mau refund', 'Barang saya rusak', 'Apa yang tadi saya minta?'];

    // 1. Send three messages, waiting for each reply
    for (const m of messages) {
      await input.fill(m);
      await input.press('Enter');
      await expect(page.locator('.typing')).toHaveCount(0, { timeout: BOT_REPLY_TIMEOUT });
      await expect(page.getByRole('button', { name: 'Kirim' })).toBeEnabled();
    }

    await expect(page.locator('#log > *')).toHaveClass([
      /customer/, /bot/, /customer/, /bot/, /customer/, /bot/,
    ]);
    const customers = page.locator('.msg.customer');
    await expect(customers).toHaveCount(3);
    for (let i = 0; i < messages.length; i++) {
      await expect(customers.nth(i)).toHaveText(messages[i]);
    }
    const bots = page.locator('.msg.bot:not(.typing)');
    await expect(bots).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await expect(bots.nth(i)).not.toBeEmpty();
    }
    // (Manual) final reply should reference the refund / damaged item
    await expect(page.locator('.error')).toHaveCount(0);
  });
});
