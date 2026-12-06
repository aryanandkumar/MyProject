import { expect, test } from '@playwright/test';

test.describe('Milestone 1: Menu, 3D Backdrop, FPS Movement, Settings & Pause', () => {
  test('desktop flow: menu -> modals -> new game -> movement -> pause/resume with zero console errors', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop-specific keyboard test');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/');

    // Main menu & 3D canvas visible
    await expect(page.getByRole('heading', { name: /HORROR ESCAPE/i })).toBeVisible();
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.getByTestId('menu-play')).toBeEnabled();
    await expect(page.getByTestId('menu-continue')).toBeDisabled();
    await expect(page.getByTestId('menu-new-game')).toBeEnabled();

    // Open & test Settings persistence
    await page.getByTestId('menu-settings').click();
    await expect(page.getByTestId('settings-modal')).toBeVisible();
    await page.getByTestId('setting-quality-low').click();
    await page.getByTestId('settings-close').click();
    await expect(page.getByTestId('settings-modal')).toBeHidden();

    // Open How to Play & Credits
    await page.getByTestId('menu-how-to-play').click();
    await expect(page.getByTestId('howto-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('howto-modal')).toBeHidden();

    await page.getByTestId('menu-credits').click();
    await expect(page.getByTestId('credits-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('credits-modal')).toBeHidden();

    // Start New Game
    await page.getByTestId('menu-new-game').click();
    await expect(page.getByTestId('game-hud')).toBeVisible();
    await expect(page.getByTestId('hud-area')).toHaveText('Entrance Hall');
    await expect(page.getByTestId('hud-minimap')).toBeVisible();
    await expect(page.getByTestId('hud-exit-btn')).toBeVisible();

    // Clicking viewport keeps cursor visible/unlocked (no pointer lock)
    await page.getByTestId('game-viewport').click();
    const isLocked = await page.evaluate(() => document.pointerLockElement !== null);
    expect(isLocked).toBe(false);

    const initialPos = await page.getByTestId('game-hud').getAttribute('data-player-pos');
    expect(initialPos).toBeTruthy();

    // Move forward + sprint until position updates
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await expect
      .poll(async () => await page.getByTestId('game-hud').getAttribute('data-player-pos'), {
        timeout: 8000,
      })
      .not.toBe(initialPos);
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');

    // Toggle Crouch (C) and Flashlight (F)
    await page.keyboard.press('KeyC');
    await expect(page.getByTestId('hud-posture')).toHaveText('Crouched');
    await page.keyboard.press('KeyF');
    await expect(page.getByTestId('hud-flashlight-state')).toHaveText('OFF');

    // Pause and Resume via Escape
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('pause-menu')).toBeVisible();
    await page.getByTestId('pause-resume').click();
    await expect(page.getByTestId('pause-menu')).toBeHidden();

    // Pause -> Main Menu
    await page.keyboard.press('Escape');
    await page.getByTestId('pause-main-menu').click();
    await expect(page.getByTestId('menu-new-game')).toBeVisible();

    // Start again and test direct Exit Game button from HUD
    await page.getByTestId('menu-new-game').click();
    await expect(page.getByTestId('hud-exit-btn')).toBeVisible();
    await page.getByTestId('hud-exit-btn').click();
    await expect(page.getByTestId('menu-new-game')).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('mobile flow: responsive menu and touch controls render cleanly', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chrome', 'Mobile-specific viewport test');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('menu-new-game')).toBeVisible();
    await page.getByTestId('menu-new-game').tap();

    await expect(page.getByTestId('game-hud')).toBeVisible();
    await expect(page.getByTestId('mobile-controls')).toBeVisible();
    await expect(page.getByTestId('mobile-joystick')).toBeVisible();

    await page.getByTestId('mobile-flashlight-btn').tap();
    await expect(page.getByTestId('hud-flashlight-state')).toHaveText('OFF');

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
