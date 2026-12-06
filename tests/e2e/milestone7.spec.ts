import { expect, test } from '@playwright/test';

async function getPlayerXZ(page: import('@playwright/test').Page): Promise<{ x: number; z: number }> {
  const raw = await page.getByTestId('game-hud').getAttribute('data-player-pos');
  const [xStr, zStr] = (raw ?? '0,0').split(',');
  return { x: parseFloat(xStr), z: parseFloat(zStr) };
}

test.describe('Milestone 7: Full Playthrough, Corridor Transition & Escape Victory', () => {
  test('collects Brass Mansion Key, unlocks Corridor Oak Door, and enters Main Corridor', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop playthrough test');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByTestId('menu-new-game').click();
    await expect(page.getByTestId('game-hud')).toBeVisible();

    // Strafe right until aligned in front of East table (x >= 5.0)
    await page.keyboard.down('KeyD');
    await expect
      .poll(async () => (await getPlayerXZ(page)).x, { timeout: 10000 })
      .toBeGreaterThanOrEqual(5.0);
    await page.keyboard.up('KeyD');

    // Walk north until Brass Mansion Key prompt appears
    await page.keyboard.down('KeyW');
    await expect(page.getByTestId('hud-interact-prompt')).toContainText('Brass Mansion Key', {
      timeout: 12000,
    });
    await page.keyboard.up('KeyW');

    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('hud-bag-btn')).toContainText('(2)');

    // Strafe back left to center (x <= 0.35) and sprint north to Corridor Oak Door
    await page.keyboard.down('KeyA');
    await expect
      .poll(async () => (await getPlayerXZ(page)).x, { timeout: 10000 })
      .toBeLessThanOrEqual(0.35);
    await page.keyboard.up('KeyA');

    await page.keyboard.down('KeyW');
    await page.keyboard.down('ShiftLeft');
    await expect(page.getByTestId('hud-interact-prompt')).toContainText('Corridor Oak Door', {
      timeout: 15000,
    });
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW');

    // Unlock and open Corridor Oak Door, then walk into Main Corridor
    await page.keyboard.press('KeyE');
    await page.keyboard.down('KeyW');
    await expect(page.getByTestId('hud-area')).toHaveText('Main Corridor', {
      timeout: 12000,
    });
    await page.keyboard.up('KeyW');

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('completes Final Escape Mechanism in Basement and reaches Victory Screen', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop victory test');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');

    // Seed validated save right before the Secret Exit Mechanism with Iron Gate Lever
    await page.evaluate(() => {
      const save = {
        version: 1,
        savedAt: Date.now(),
        checkpointPos: { x: 0, y: -2.4, z: -47.2 },
        playerPosition: { x: 1.6, y: -2.4, z: -57.7 },
        playerYaw: 0,
        battery: 85,
        elapsedSeconds: 124,
        unlockedDoorIds: [
          'door_entrance_corridor',
          'door_corridor_library',
          'door_corridor_storage',
          'door_corridor_lab',
          'door_lab_basement',
        ],
        openDoorIds: ['door_entrance_corridor', 'door_corridor_lab', 'door_lab_basement'],
        collectedWorldItems: ['pickup_mansion_key', 'pickup_escape_relic'],
        inventory: [
          {
            id: 'flashlight',
            name: 'Heavy-Duty Flashlight',
            description: 'Flashlight',
            category: 'tool',
            unique: true,
            quantity: 1,
          },
          {
            id: 'escape_relic',
            name: 'Iron Gate Lever',
            description: 'Lever',
            category: 'quest',
            unique: true,
            quantity: 1,
          },
        ],
        completedPuzzles: [
          'entrance_door_key',
          'library_books',
          'electrical_circuit',
          'symbol_sequence',
        ],
        objectiveText: 'Operate the Secret Exit Mechanism.',
      };
      localStorage.setItem('horror_escape_save_v1', JSON.stringify(save));
    });

    await page.reload();
    await expect(page.getByTestId('menu-continue')).toBeEnabled();
    await page.getByTestId('menu-continue').click();

    await expect(page.getByTestId('hud-area')).toHaveText('Basement');
    await expect(page.getByTestId('hud-interact-prompt')).toContainText('Secret Exit Mechanism', {
      timeout: 8000,
    });

    // Open Final Escape puzzle and dial 3 - 1 - 4
    await page.keyboard.press('KeyE');
    await expect(page.getByTestId('puzzle-modal-final_escape')).toBeVisible();

    for (let i = 0; i < 3; i++) await page.getByTestId('tumbler-inc-0').click();
    await page.getByTestId('tumbler-inc-1').click();
    for (let i = 0; i < 4; i++) await page.getByTestId('tumbler-inc-2').click();
    await page.getByTestId('final-escape-submit').click();

    await expect(page.getByTestId('puzzle-modal-final_escape')).toBeHidden();

    // Strafe to tunnel center (x <= 0.35) and walk north through Secret Exit Gate
    await page.keyboard.down('KeyA');
    await expect
      .poll(async () => (await getPlayerXZ(page)).x, { timeout: 8000 })
      .toBeLessThanOrEqual(0.35);
    await page.keyboard.up('KeyA');

    await page.keyboard.down('KeyW');
    await expect(page.getByTestId('victory-screen')).toBeVisible({ timeout: 12000 });
    await page.keyboard.up('KeyW');

    await expect(page.getByTestId('victory-screen')).toContainText('You Escaped');

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
