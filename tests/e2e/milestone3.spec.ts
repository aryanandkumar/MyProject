import { expect, test } from '@playwright/test';

test.describe('Milestone 3: Inventory & Inspection Flow', () => {
  test('opens inventory with I key, inspects flashlight, and closes cleanly', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop keyboard test');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByTestId('menu-new-game').click();
    await expect(page.getByTestId('game-hud')).toBeVisible();
    await expect(page.getByTestId('hud-bag-btn')).toContainText('(1)');

    // Open inventory via I key
    await page.keyboard.press('KeyI');
    await expect(page.getByTestId('inventory-modal')).toBeVisible();
    await expect(page.getByTestId('inv-item-flashlight')).toBeVisible();
    await expect(page.getByTestId('inventory-modal')).toContainText('Heavy-Duty Flashlight');

    // Close inventory via Escape
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('inventory-modal')).toBeHidden();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
