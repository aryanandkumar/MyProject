import { describe, expect, it } from 'vitest';
import {
  createInitialWatcherState,
  findNextWaypointStep,
  hasLineOfSight,
  stepWatcherAI,
} from '../../src/game/enemy/WatcherAI';
import { getActiveMansionColliders } from '../../src/game/environment/MansionData';
import { useGameStore } from '../../src/systems/progression/gameStore';

describe('WatcherAI (7-state FSM, LOS, sound & navigation)', () => {
  it('blocks line-of-sight through walls and closed doors', () => {
    const collidersClosed = getActiveMansionColliders([]);
    // Across closed Entrance-Corridor door (z=-8)
    expect(
      hasLineOfSight({ x: 0, y: 0, z: -12 }, { x: 0, y: 0, z: -5 }, collidersClosed)
    ).toBe(false);

    // Through Library west wall (x=-3)
    expect(
      hasLineOfSight({ x: 0, y: 0, z: -12 }, { x: -7, y: 0, z: -12 }, collidersClosed)
    ).toBe(false);

    // Clear corridor line-of-sight when corridor door is open
    const collidersOpen = getActiveMansionColliders(['door_entrance_corridor']);
    expect(
      hasLineOfSight({ x: 0, y: 0, z: -16 }, { x: 0, y: 0, z: -10 }, collidersOpen)
    ).toBe(true);
  });

  it('transitions patrol -> idle -> patrol cleanly', () => {
    const colliders = getActiveMansionColliders(['door_entrance_corridor']);
    let ai = createInitialWatcherState();
    ai.position = { x: 0, y: 0, z: -17.0 };
    ai.patrolIndex = 1; // walking toward corridor_m at z=-16

    const seenStates = new Set<string>();
    for (let i = 0; i < 80; i++) {
      ai = stepWatcherAI(
        ai,
        {
          playerPosition: { x: 0, y: 0, z: 4 },
          playerIsMoving: false,
          playerIsSprinting: false,
          playerIsCrouching: false,
          playerFlashlightOn: false,
          recentNoisePosition: null,
        },
        colliders,
        ['door_entrance_corridor'],
        0.04
      ).nextState;
      seenStates.add(ai.state);
    }
    expect(seenStates.has('idle')).toBe(true);
    expect(ai.state).toBe('patrol');
  });

  it('transitions suspicious -> investigating -> searching -> returning on sound awareness', () => {
    const colliders = getActiveMansionColliders([
      'door_entrance_corridor',
      'door_corridor_library',
      'door_corridor_storage',
    ]);
    let ai = createInitialWatcherState();
    ai.position = { x: 0, y: 0, z: -16 };

    const seenStates = new Set<string>([ai.state]);
    const noisePos = { x: 0, y: 0, z: -11.5 };

    // Emit noise once, then stay silent behind cover (Entrance Hall)
    for (let i = 0; i < 320; i++) {
      const res = stepWatcherAI(
        ai,
        {
          playerPosition: { x: 0, y: 0, z: 4 },
          playerIsMoving: false,
          playerIsSprinting: false,
          playerIsCrouching: false,
          playerFlashlightOn: false,
          recentNoisePosition: i < 30 ? noisePos : null,
        },
        colliders,
        ['door_entrance_corridor', 'door_corridor_library', 'door_corridor_storage'],
        0.05
      );
      ai = res.nextState;
      seenStates.add(ai.state);
    }

    expect(seenStates.has('suspicious')).toBe(true);
    expect(seenStates.has('investigating')).toBe(true);
    expect(seenStates.has('searching')).toBe(true);
    expect(seenStates.has('returning')).toBe(true);
  });

  it('transitions to chasing on direct sight and catches close player', () => {
    const colliders = getActiveMansionColliders(['door_entrance_corridor']);
    let ai = createInitialWatcherState();
    ai.position = { x: 0, y: 0, z: -14 };

    let caught = false;
    for (let i = 0; i < 100; i++) {
      const res = stepWatcherAI(
        ai,
        {
          playerPosition: { x: 0, y: 0, z: -11 },
          playerIsMoving: false,
          playerIsSprinting: false,
          playerIsCrouching: false,
          playerFlashlightOn: true,
          recentNoisePosition: null,
        },
        colliders,
        ['door_entrance_corridor'],
        0.05
      );
      ai = res.nextState;
      if (res.caughtPlayer) {
        caught = true;
        break;
      }
    }
    expect(ai.state).toBe('chasing');
    expect(caught).toBe(true);
  });

  it('routes through open doors via waypoint graph and respects closed doors', () => {
    const stepClosed = findNextWaypointStep(
      { x: 0, y: 0, z: -16 },
      { x: -7.2, y: 0, z: -19.2 },
      []
    );
    // Cannot enter Library if door_corridor_library is closed
    expect(stepClosed.x).toBe(0);

    const stepOpen = findNextWaypointStep(
      { x: 0, y: 0, z: -16 },
      { x: -7.2, y: 0, z: -19.2 },
      ['door_corridor_library']
    );
    expect(stepOpen.x).toBeLessThan(0);
  });

  it('supports Game Over and checkpoint respawn preserving unlocked doors', () => {
    const store = useGameStore.getState();
    store.startNewGame();
    store.unlockDoor('door_entrance_corridor');
    store.triggerGameOver();
    expect(useGameStore.getState().phase).toBe('gameover');

    useGameStore.getState().respawnAtCheckpoint();
    expect(useGameStore.getState().phase).toBe('playing');
    expect(useGameStore.getState().unlockedDoorIds).toContain('door_entrance_corridor');
  });
});
