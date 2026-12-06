import { expect, test } from '@playwright/test';

test.describe('Milestone 2: Mansion Doors, Interactions & Flashlight Battery', () => {
  test('player walks to locked Corridor door, triggers locked prompt, and flashlight drains battery', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop keyboard navigation test');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByTestId('menu-new-game').click();
    await expect(page.getByTestId('game-hud')).toBeVisible();

    const initialBattery = await page.getByTestId('hud-battery').textContent();

    // Hold W + Shift until reaching the Corridor Oak Door interaction range
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await expect(page.getByTestId('hud-interact-prompt')).toContainText('Corridor Oak Door', {
      timeout: 15000,
    });
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');

    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('hud-banner')).toContainText('locked');

    const laterBattery = await page.getByTestId('hud-battery').textContent();
    expect(laterBattery).not.toBe(initialBattery);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
