// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

const BANNER = 'Percakapan diteruskan ke agen manusia. / Handed over to a human agent.';

test.describe('TokoKita chat', () => {
  test('Handoff banner appears once when server flags needs_human', async ({ page }) => {
    await page.route('**/chat', async (route) => {
      if (route.request().method() !== 'POST') return route.fallback();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ answer: 'Mock reply', needs_human: true }),
      });
    });
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');

    // 1. First message
    await input.fill('Pesan pertama');
    await input.press('Enter');
    await expect(page.locator('.note')).toHaveCount(1);
    await expect(page.locator('#log > *')).toHaveClass([/customer/, /bot/, /note/]);
    await expect(page.locator('.msg.bot:not(.typing)')).not.toBeEmpty();
    await expect(page.locator('.note')).toHaveText(BANNER);
    await expect(page.locator('#status')).toHaveText('agent requested');
    await expect(input).toBeEnabled();

    // 2. Second message; capture request payload
    const secondText = 'Pesan kedua';
    await input.fill(secondText);
    const reqPromise = page.waitForRequest((r) => r.url().endsWith('/chat') && r.method() === 'POST');
    await input.press('Enter');
    const body = (await reqPromise).postDataJSON();
    expect(body.message).toBe(secondText);
    expect(body.history).toHaveLength(2);
    expect(body.history.map((h: { role: string }) => h.role)).toEqual(['customer', 'bot']);

    await expect(page.locator('.msg.bot:not(.typing)')).toHaveCount(2);
    await expect(page.locator('.typing')).toHaveCount(0);
    await expect(page.locator('.note')).toHaveCount(1);
    await expect(page.locator('#status')).toHaveText('agent requested');
  });
});
