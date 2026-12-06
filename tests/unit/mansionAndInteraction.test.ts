import { describe, expect, it } from 'vitest';
import {
  getActiveMansionColliders,
  getAreaAtPosition,
  getFloorHeightAt,
  MANSION_DOORS,
} from '../../src/game/environment/MansionData';
import { detectBestInteractable } from '../../src/game/interaction/InteractionDetector';
import { executeInteraction } from '../../src/game/interaction/WorldInteractables';
import { useGameStore } from '../../src/systems/progression/gameStore';

describe('MansionData & Interaction System', () => {
  it('detects all 6 mansion areas accurately', () => {
    expect(getAreaAtPosition(0, 4)).toBe('entrance_hall');
    expect(getAreaAtPosition(0, -15)).toBe('main_corridor');
    expect(getAreaAtPosition(-8, -16)).toBe('library');
    expect(getAreaAtPosition(7, -17)).toBe('storage_room');
    expect(getAreaAtPosition(0, -39)).toBe('underground_lab');
    expect(getAreaAtPosition(0, -52)).toBe('basement');
  });

  it('smoothly interpolates floor height down the Underground Lab ramp', () => {
    expect(getFloorHeightAt(0, -28)).toBe(0);
    expect(getFloorHeightAt(0, -31)).toBeCloseTo(-1.2, 4);
    expect(getFloorHeightAt(0, -34)).toBe(-2.4);
  });

  it('removes door collider when door is opened', () => {
    const closedCount = getActiveMansionColliders([]).length;
    const openCount = getActiveMansionColliders(['door_entrance_corridor']).length;
    expect(openCount).toBe(closedCount - 1);
    expect(MANSION_DOORS.length).toBe(6);
  });

  it('detects closest aligned interactable within range', () => {
    const hit = detectBestInteractable(
      { x: 0, y: 1.6, z: -6.0 },
      { x: 0, y: 0, z: -1 },
      [
        { id: 'far', position: { x: 0, y: 1.6, z: -14 }, prompt: 'Far' },
        { id: 'door', position: { x: 0, y: 1.3, z: -8 }, prompt: '[E] Door' },
      ]
    );
    expect(hit?.id).toBe('door');
  });

  it('unlocks Corridor Oak Door after collecting Brass Mansion Key', () => {
    useGameStore.getState().startNewGame();
    executeInteraction('door:door_entrance_corridor');
    expect(useGameStore.getState().openDoorIds).not.toContain('door_entrance_corridor');

    executeInteraction('pickup:pickup_mansion_key');
    expect(useGameStore.getState().hasInventoryItem('mansion_key')).toBe(true);

    executeInteraction('door:door_entrance_corridor');
    expect(useGameStore.getState().unlockedDoorIds).toContain('door_entrance_corridor');
    expect(useGameStore.getState().openDoorIds).toContain('door_entrance_corridor');
  });
});
