import { describe, expect, it } from 'vitest';
import { PLAYER_CONFIG } from '../../src/config/gameConfig';
import { ENTRANCE_HALL_COLLIDERS } from '../../src/game/environment/EntranceHallData';
import {
  clampPitch,
  computeDesiredMoveVector,
  createInitialPlayerPhysics,
  normalizeYaw,
  stepPlayerMovement,
} from '../../src/game/player/movementLogic';
import type { PlayerInputState } from '../../src/types/game';

const idleInput: PlayerInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  crouch: false,
  moveX: 0,
  moveY: 0,
};

describe('movementLogic', () => {
  it('moves player forward along -Z when yaw is 0', () => {
    let state = createInitialPlayerPhysics({ x: 0, y: 0, z: 4 }, 0);
    const input = { ...idleInput, forward: true };
    for (let i = 0; i < 20; i++) {
      state = stepPlayerMovement(state, input, ENTRANCE_HALL_COLLIDERS, 0.03);
    }
    expect(state.position.z).toBeLessThan(4);
    expect(Math.abs(state.position.x)).toBeLessThan(0.01);
    expect(state.isMoving).toBe(true);
  });

  it('prevents walking through Entrance Hall walls', () => {
    let state = createInitialPlayerPhysics({ x: 0, y: 0, z: -7.2 }, 0);
    const input = { ...idleInput, forward: true, sprint: true };
    for (let i = 0; i < 60; i++) {
      state = stepPlayerMovement(state, input, ENTRANCE_HALL_COLLIDERS, 0.03);
    }
    // North wall inner face is at -7.9, player radius is 0.38 -> z must remain >= -7.52
    expect(state.position.z).toBeGreaterThanOrEqual(-7.55);
  });

  it('drains stamina while sprinting and regenerates when walking/standing', () => {
    let state = createInitialPlayerPhysics({ x: 0, y: 0, z: 5 }, 0);
    const sprintInput = { ...idleInput, forward: true, sprint: true };

    for (let i = 0; i < 40; i++) {
      state = stepPlayerMovement(state, sprintInput, ENTRANCE_HALL_COLLIDERS, 0.05);
    }
    expect(state.stamina).toBeLessThan(PLAYER_CONFIG.maxStamina);

    const drained = state.stamina;
    for (let i = 0; i < 30; i++) {
      state = stepPlayerMovement(state, idleInput, ENTRANCE_HALL_COLLIDERS, 0.05);
    }
    expect(state.stamina).toBeGreaterThan(drained);
  });

  it('lowers eye height smoothly when crouching and prevents sprinting', () => {
    let state = createInitialPlayerPhysics({ x: 0, y: 0, z: 4 }, 0);
    const crouchInput = { ...idleInput, forward: true, sprint: true, crouch: true };
    for (let i = 0; i < 30; i++) {
      state = stepPlayerMovement(state, crouchInput, ENTRANCE_HALL_COLLIDERS, 0.04);
    }
    expect(state.isCrouching).toBe(true);
    expect(state.isSprinting).toBe(false);
    expect(state.eyeHeight).toBeLessThan(PLAYER_CONFIG.standingEyeHeight - 0.3);
    expect(state.eyeHeight).toBeGreaterThanOrEqual(PLAYER_CONFIG.crouchEyeHeight - 0.01);
  });

  it('clamps pitch and normalizes yaw cleanly', () => {
    expect(clampPitch(10)).toBe(PLAYER_CONFIG.maxPitch);
    expect(clampPitch(-10)).toBe(PLAYER_CONFIG.minPitch);
    expect(normalizeYaw(Math.PI * 3)).toBeCloseTo(Math.PI, 4);
  });

  it('normalizes diagonal input vectors so diagonal speed does not exceed straight speed', () => {
    const dir = computeDesiredMoveVector(
      { ...idleInput, forward: true, right: true },
      0
    );
    expect(Math.hypot(dir.x, dir.z)).toBeCloseTo(1, 5);
  });
});
