import { PLAYER_CONFIG } from '../../config/gameConfig';
import type { AABB, PlayerInputState, Vec3 } from '../../types/game';

export interface PlayerPhysicsState {
  position: Vec3;
  velocity: Vec3;
  yaw: number;
  pitch: number;
  eyeHeight: number;
  stamina: number;
  exhausted: boolean;
  isGrounded: boolean;
  isMoving: boolean;
  isSprinting: boolean;
  isCrouching: boolean;
}

export function createInitialPlayerPhysics(position: Vec3, yaw = 0): PlayerPhysicsState {
  return {
    position: { ...position },
    velocity: { x: 0, y: 0, z: 0 },
    yaw,
    pitch: 0,
    eyeHeight: PLAYER_CONFIG.standingEyeHeight,
    stamina: PLAYER_CONFIG.maxStamina,
    exhausted: false,
    isGrounded: true,
    isMoving: false,
    isSprinting: false,
    isCrouching: false,
  };
}

export function clampPitch(pitch: number): number {
  return Math.max(PLAYER_CONFIG.minPitch, Math.min(PLAYER_CONFIG.maxPitch, pitch));
}

export function normalizeYaw(yaw: number): number {
  const twoPi = Math.PI * 2;
  let result = yaw % twoPi;
  if (result > Math.PI) result -= twoPi;
  if (result < -Math.PI) result += twoPi;
  return result;
}

export function computeDesiredMoveVector(
  input: PlayerInputState,
  yaw: number
): { x: number; z: number } {
  let localX = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.moveX;
  let localZ = (input.backward ? 1 : 0) - (input.forward ? 1 : 0) - input.moveY;

  const len = Math.hypot(localX, localZ);
  if (len > 1) {
    localX /= len;
    localZ /= len;
  }
  if (len < 0.001) {
    return { x: 0, z: 0 };
  }

  // Three.js camera forward with yaw: forward is (-sin(yaw), 0, -cos(yaw)), right is (cos(yaw), 0, -sin(yaw))
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  const worldX = localX * cosY + localZ * sinY;
  const worldZ = -localX * sinY + localZ * cosY;

  return { x: worldX, z: worldZ };
}

export function resolveCircleAABBCollisions(
  x: number,
  z: number,
  radius: number,
  playerMinY: number,
  playerMaxY: number,
  colliders: readonly AABB[]
): { x: number; z: number } {
  let outX = x;
  let outZ = z;

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (playerMaxY <= box.minY || playerMinY >= box.maxY) {
        continue;
      }

      const closestX = Math.max(box.minX, Math.min(outX, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(outZ, box.maxZ));

      const dx = outX - closestX;
      const dz = outZ - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          outX += (dx / dist) * overlap;
          outZ += (dz / dist) * overlap;
        } else {
          // Center is inside AABB; push out along minimum penetration axis
          const penLeft = Math.abs(outX - box.minX);
          const penRight = Math.abs(box.maxX - outX);
          const penFront = Math.abs(outZ - box.minZ);
          const penBack = Math.abs(box.maxZ - outZ);
          const minPen = Math.min(penLeft, penRight, penFront, penBack);

          if (minPen === penLeft) outX = box.minX - radius;
          else if (minPen === penRight) outX = box.maxX + radius;
          else if (minPen === penFront) outZ = box.minZ - radius;
          else outZ = box.maxZ + radius;
        }
      }
    }
  }

  return { x: outX, z: outZ };
}

export function stepPlayerMovement(
  prev: PlayerPhysicsState,
  input: PlayerInputState,
  colliders: readonly AABB[],
  rawDt: number,
  getFloorY: (x: number, z: number) => number = () => 0
): PlayerPhysicsState {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  if (dt === 0) return prev;

  const isCrouching = input.crouch;
  const moveDir = computeDesiredMoveVector(input, prev.yaw);
  const hasMoveInput = Math.hypot(moveDir.x, moveDir.z) > 0.01;

  let stamina = prev.stamina;
  let exhausted = prev.exhausted;

  const wantsSprint = input.sprint && !isCrouching && hasMoveInput;
  const canSprint = wantsSprint && !exhausted && stamina > 0.5;
  const isSprinting = canSprint;

  if (isSprinting) {
    stamina = Math.max(0, stamina - PLAYER_CONFIG.staminaDrainPerSec * dt);
    if (stamina <= 0.5) {
      exhausted = true;
    }
  } else {
    stamina = Math.min(
      PLAYER_CONFIG.maxStamina,
      stamina + PLAYER_CONFIG.staminaRegenPerSec * dt
    );
    if (exhausted && stamina >= PLAYER_CONFIG.staminaExhaustThreshold) {
      exhausted = false;
    }
  }

  const targetSpeed = isCrouching
    ? PLAYER_CONFIG.crouchSpeed
    : isSprinting
      ? PLAYER_CONFIG.sprintSpeed
      : PLAYER_CONFIG.walkSpeed;

  const targetVelX = moveDir.x * targetSpeed;
  const targetVelZ = moveDir.z * targetSpeed;

  const rate = hasMoveInput ? PLAYER_CONFIG.acceleration : PLAYER_CONFIG.damping;
  const blend = 1 - Math.exp(-rate * dt);

  let vx = prev.velocity.x + (targetVelX - prev.velocity.x) * blend;
  let vz = prev.velocity.z + (targetVelZ - prev.velocity.z) * blend;

  if (!hasMoveInput && Math.hypot(vx, vz) < 0.02) {
    vx = 0;
    vz = 0;
  }

  const nextRawX = prev.position.x + vx * dt;
  const nextRawZ = prev.position.z + vz * dt;

  const activeHeight = isCrouching ? 1.15 : PLAYER_CONFIG.colliderHeight;
  const resolved = resolveCircleAABBCollisions(
    nextRawX,
    nextRawZ,
    PLAYER_CONFIG.colliderRadius,
    prev.position.y + 0.05,
    prev.position.y + activeHeight,
    colliders
  );

  // Dampen velocity into walls
  if (Math.abs(resolved.x - nextRawX) > 0.0005) vx = 0;
  if (Math.abs(resolved.z - nextRawZ) > 0.0005) vz = 0;

  const floorY = getFloorY(resolved.x, resolved.z);
  let vy = prev.velocity.y - PLAYER_CONFIG.gravity * dt;
  let nextY = prev.position.y + vy * dt;
  let isGrounded = false;
  if (nextY <= floorY || (prev.isGrounded && prev.position.y - floorY <= 0.25 && floorY <= prev.position.y)) {
    nextY = floorY;
    vy = 0;
    isGrounded = true;
  }

  const targetEye = isCrouching
    ? PLAYER_CONFIG.crouchEyeHeight
    : PLAYER_CONFIG.standingEyeHeight;
  const eyeBlend = 1 - Math.exp(-PLAYER_CONFIG.crouchTransitionSpeed * dt);
  const eyeHeight = prev.eyeHeight + (targetEye - prev.eyeHeight) * eyeBlend;

  const horizontalSpeed = Math.hypot(vx, vz);

  return {
    position: { x: resolved.x, y: nextY, z: resolved.z },
    velocity: { x: vx, y: vy, z: vz },
    yaw: prev.yaw,
    pitch: prev.pitch,
    eyeHeight,
    stamina,
    exhausted,
    isGrounded,
    isMoving: horizontalSpeed > 0.25,
    isSprinting,
    isCrouching,
  };
}
