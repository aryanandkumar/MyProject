import { describe, expect, it } from 'vitest';
import { createInitialWatcherState, findNextWaypointStep, hasLineOfSight, stepWatcherAI, WATCHER_WAYPOINTS } from '../../src/game/enemy/WatcherAI';
import { getActiveMansionColliders } from '../../src/game/environment/MansionData';

describe('Watcher AI full-mansion roaming', () => {
  it('includes routes for every mansion area', () => {
    const ids = WATCHER_WAYPOINTS.map(w => w.id);
    for (const id of ['entrance', 'library_mid', 'storage_back', 'lab_east', 'basement_east', 'exit_tunnel']) expect(ids).toContain(id);
  });

  it('cannot cross closed doors', () => {
    expect(findNextWaypointStep({ x: 0, y: 0, z: -16 }, { x: 0, y: -2.4, z: -40 }, ['door_entrance_corridor', 'door_corridor_library', 'door_corridor_storage']).z).toBeGreaterThan(-16);
  });

  it('routes to lower floors after all required doors are open', () => {
    const open = ['door_entrance_corridor','door_corridor_library','door_corridor_storage','door_corridor_lab','door_lab_basement','door_basement_exit'];
    const step = findNextWaypointStep({ x: 0, y: 0, z: -16 }, { x: 0, y: -2.4, z: -62 }, open);
    expect(step.z).toBeLessThan(-16);
  });

  it('blocks line of sight through walls', () => {
    const colliders = getActiveMansionColliders(['door_entrance_corridor','door_corridor_library','door_corridor_storage']);
    expect(hasLineOfSight({ x: 0, y: 0, z: -16 }, { x: -7, y: 0, z: -16 }, colliders)).toBe(false);
  });

  it('chases a visible player in the corridor', () => {
    let ai = createInitialWatcherState(); ai.position = { x: 0, y: 0, z: -14 }; let caught = false;
    for (let i = 0; i < 100; i++) { const result = stepWatcherAI(ai, { playerPosition: { x: 0, y: 0, z: -11 }, playerIsMoving: false, playerIsSprinting: false, playerIsCrouching: false, playerFlashlightOn: true, recentNoisePosition: null }, getActiveMansionColliders(['door_entrance_corridor']), ['door_entrance_corridor'], 0.05); ai = result.nextState; if (result.caughtPlayer) caught = true; }
    expect(ai.state).toBe('chasing'); expect(caught).toBe(true);
  });
});
