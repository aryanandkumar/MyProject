import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SAVE_SCHEMA_VERSION, STORAGE_KEYS } from '../../src/config/gameConfig';
import {
  clearSaveData,
  loadSaveData,
  validateSaveData,
  writeSaveData,
} from '../../src/systems/save/SaveManager';
import { useGameStore } from '../../src/systems/progression/gameStore';

describe('SaveManager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and loads valid game progress cleanly', () => {
    const ok = writeSaveData({
      checkpointPos: { x: 0, y: 0, z: -6.2 },
      playerPosition: { x: 1.5, y: 0, z: -12 },
      playerYaw: 0.4,
      battery: 78,
      elapsedSeconds: 45,
      unlockedDoorIds: ['door_entrance_corridor'],
      openDoorIds: ['door_entrance_corridor'],
      collectedWorldItems: ['pickup_mansion_key'],
      inventory: [
        {
          id: 'mansion_key',
          name: 'Brass Mansion Key',
          description: 'Key',
          category: 'key',
          unique: true,
          quantity: 1,
        },
      ],
      completedPuzzles: ['entrance_door_key'],
      objectiveText: 'Explore Main Corridor.',
    });
    expect(ok).toBe(true);

    const res = loadSaveData();
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.data.battery).toBe(78);
      expect(res.data.completedPuzzles).toContain('entrance_door_key');
      expect(res.data.inventory[0].id).toBe('mansion_key');
    }
  });

  it('rejects corrupted JSON and mismatched schema versions safely', () => {
    localStorage.setItem(STORAGE_KEYS.save, '{corrupt!!');
    expect(loadSaveData().status).toBe('corrupted');

    localStorage.setItem(
      STORAGE_KEYS.save,
      JSON.stringify({ version: SAVE_SCHEMA_VERSION + 99, savedAt: Date.now() })
    );
    expect(loadSaveData().status).toBe('corrupted');
  });

  it('rejects untrusted payloads with invalid puzzle IDs or malformed inventory', () => {
    expect(
      validateSaveData({
        version: SAVE_SCHEMA_VERSION,
        savedAt: Date.now(),
        checkpointPos: { x: 0, y: 0, z: 0 },
        playerPosition: { x: 0, y: 0, z: 0 },
        playerYaw: 0,
        battery: 80,
        elapsedSeconds: 10,
        unlockedDoorIds: [],
        openDoorIds: [],
        collectedWorldItems: [],
        inventory: [],
        completedPuzzles: ['hacked_puzzle'],
        objectiveText: 'Go',
      })
    ).toBeNull();

    expect(
      validateSaveData({
        version: SAVE_SCHEMA_VERSION,
        savedAt: Date.now(),
        checkpointPos: { x: 0, y: 0, z: 0 },
        playerPosition: { x: 0, y: 0, z: 0 },
        playerYaw: 0,
        battery: 80,
        elapsedSeconds: 10,
        unlockedDoorIds: [],
        openDoorIds: [],
        collectedWorldItems: [],
        inventory: [{ id: 'bad', category: 'weapon' }],
        completedPuzzles: [],
        objectiveText: 'Go',
      })
    ).toBeNull();
  });

  it('handles unavailable localStorage without throwing', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(useGameStore.getState().saveProgress(true)).toBe(false);
    spy.mockRestore();
    clearSaveData();
  });

  it('hydrates store cleanly via continueGame after reload', () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().unlockDoor('door_entrance_corridor');
    useGameStore.getState().markPuzzleComplete('library_books');
    useGameStore.getState().saveProgress(true);

    // Reset in-memory store to menu, then continue
    useGameStore.getState().returnToMenu();
    useGameStore.setState({ unlockedDoorIds: [], completedPuzzles: [] });
    useGameStore.getState().continueGame();

    expect(useGameStore.getState().phase).toBe('playing');
    expect(useGameStore.getState().unlockedDoorIds).toContain('door_entrance_corridor');
    expect(useGameStore.getState().completedPuzzles).toContain('library_books');
  });
});
