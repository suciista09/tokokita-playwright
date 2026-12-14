// spec: specs/tokokita-chat.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('TokoKita chat', () => {
  test('Empty and whitespace-only messages are not sent', async ({ page }) => {
    const chatRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().endsWith('/chat')) chatRequests.push(req.method());
    });
    await page.goto('');
    const input = page.getByPlaceholder('Tulis pesan');
    const send = page.getByRole('button', { name: 'Kirim' });

    // 1. Kirim is not disabled; click with empty textbox
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.locator('.msg')).toHaveCount(0);
    await expect(page.locator('#hint')).toBeVisible();
    expect(chatRequests).toHaveLength(0);

    // 2. Whitespace only: Enter, then click Kirim
    await input.fill('   ');
    await input.press('Enter');
    await send.click();
    await expect(page.locator('.msg')).toHaveCount(0);
    await expect(page.locator('.typing')).toHaveCount(0);
    await expect(input).toHaveValue('   ');
    expect(chatRequests).toHaveLength(0);

    // 3. Only newlines via Shift+Enter, then Enter
    await input.fill('');
    await input.click();
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.press('Enter');
    await expect(page.locator('.msg')).toHaveCount(0);
    expect(chatRequests).toHaveLength(0);
  });
});
