import { expect, test } from '@playwright/test';

test.describe('Milestone 6: Save, Reload & Continue Persistence', () => {
  test('saves progress in Pause Menu, persists across browser reload, and continues cleanly', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop save/continue test');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('menu-continue')).toBeDisabled();

    await page.getByTestId('menu-new-game').click();
    await expect(page.getByTestId('game-hud')).toBeVisible();

    // Move slightly forward and wait briefly for velocity damping to settle
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(450);
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(250);
    const savedPos = await page.getByTestId('game-hud').getAttribute('data-player-pos');

    // Pause and save progress
    await page.keyboard.press('Escape');
    await page.getByTestId('pause-save').click();
    await expect(page.getByTestId('pause-save')).toContainText('Progress saved');

    // Reload browser page -> Continue should now be enabled
    await page.reload();
    await expect(page.getByTestId('menu-continue')).toBeEnabled();
    await page.getByTestId('menu-continue').click();

    await expect(page.getByTestId('game-hud')).toBeVisible();
    const restoredPos = await page.getByTestId('game-hud').getAttribute('data-player-pos');
    expect(restoredPos).toBe(savedPos);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
