import type { AABB, EnemyState, Vec3 } from '../../types/game';
import { getFloorHeightAt } from '../environment/MansionData';
import { resolveCircleAABBCollisions } from '../player/movementLogic';

export interface WatcherWaypointsNode {
  id: string;
  position: Vec3;
  neighbors: { id: string; doorId?: string }[];
}

export const WATCHER_WAYPOINTS: readonly WatcherWaypointsNode[] = [
  {
    id: 'corridor_s',
    position: { x: 0, y: 0, z: -10.5 },
    neighbors: [{ id: 'corridor_m' }],
  },
  {
    id: 'corridor_m',
    position: { x: 0, y: 0, z: -16.0 },
    neighbors: [
      { id: 'corridor_s' },
      { id: 'corridor_n' },
      { id: 'library_door', doorId: 'door_corridor_library' },
      { id: 'storage_door', doorId: 'door_corridor_storage' },
    ],
  },
  {
    id: 'library_door',
    position: { x: -4.8, y: 0, z: -16.0 },
    neighbors: [{ id: 'corridor_m', doorId: 'door_corridor_library' }, { id: 'library_mid' }],
  },
  {
    id: 'library_mid',
    position: { x: -7.2, y: 0, z: -19.2 },
    neighbors: [{ id: 'library_door' }],
  },
  {
    id: 'storage_door',
    position: { x: 4.8, y: 0, z: -16.0 },
    neighbors: [{ id: 'corridor_m', doorId: 'door_corridor_storage' }, { id: 'storage_mid' }],
  },
  {
    id: 'storage_mid',
    position: { x: 8.5, y: 0, z: -17.0 },
    neighbors: [{ id: 'storage_door' }],
  },
  {
    id: 'corridor_n',
    position: { x: 0, y: 0, z: -25.0 },
    neighbors: [
      { id: 'corridor_m' },
      { id: 'lab_ramp', doorId: 'door_corridor_lab' },
    ],
  },
  {
    id: 'lab_ramp',
    position: { x: 0, y: -2.4, z: -35.5 },
    neighbors: [
      { id: 'corridor_n', doorId: 'door_corridor_lab' },
      { id: 'lab_mid' },
    ],
  },
  {
    id: 'lab_mid',
    position: { x: 0, y: -2.4, z: -43.0 },
    neighbors: [
      { id: 'lab_ramp' },
      { id: 'basement_mid', doorId: 'door_lab_basement' },
    ],
  },
  {
    id: 'basement_mid',
    position: { x: 0, y: -2.4, z: -51.0 },
    neighbors: [{ id: 'lab_mid', doorId: 'door_lab_basement' }],
  },
];

export const PATROL_ROUTE: readonly string[] = [
  'corridor_n',
  'corridor_m',
  'library_mid',
  'corridor_m',
  'corridor_s',
  'corridor_m',
  'storage_mid',
  'corridor_m',
];

export interface WatcherRuntimeState {
  state: EnemyState;
  position: Vec3;
  yaw: number;
  patrolIndex: number;
  stateTimer: number;
  suspicion: number;
  lostSightTimer: number;
  cooldownTimer: number;
  investigateTarget: Vec3 | null;
  lastKnownPlayerPos: Vec3 | null;
}

export interface WatcherPerceptionInput {
  playerPosition: Vec3;
  playerIsMoving: boolean;
  playerIsSprinting: boolean;
  playerIsCrouching: boolean;
  playerFlashlightOn: boolean;
  recentNoisePosition: Vec3 | null;
}

export function createInitialWatcherState(): WatcherRuntimeState {
  return {
    state: 'patrol',
    position: { x: 0, y: 0, z: -24.5 },
    yaw: 0,
    patrolIndex: 1,
    stateTimer: 0,
    suspicion: 0,
    lostSightTimer: 0,
    cooldownTimer: 0,
    investigateTarget: null,
    lastKnownPlayerPos: null,
  };
}

export function rayIntersectsAABB(
  origin: Vec3,
  dir: Vec3,
  maxDist: number,
  box: AABB
): boolean {
  let tmin = 0;
  let tmax = maxDist;

  const axes: [number, number, number, number][] = [
    [origin.x, dir.x, box.minX, box.maxX],
    [origin.y, dir.y, box.minY, box.maxY],
    [origin.z, dir.z, box.minZ, box.maxZ],
  ];

  for (let i = 0; i < 3; i++) {
    const [o, d, bmin, bmax] = axes[i];
    if (Math.abs(d) < 1e-6) {
      if (o < bmin || o > bmax) return false;
    } else {
      let t1 = (bmin - o) / d;
      let t2 = (bmax - o) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
  }
  return tmax >= 0 && tmin <= maxDist;
}

export function hasLineOfSight(
  fromPos: Vec3,
  toPos: Vec3,
  colliders: readonly AABB[],
  toCrouched = false
): boolean {
  const origin: Vec3 = { x: fromPos.x, y: fromPos.y + 1.65, z: fromPos.z };
  const target: Vec3 = { x: toPos.x, y: toPos.y + (toCrouched ? 0.95 : 1.5), z: toPos.z };

  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dz = target.z - origin.z;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 0.05) return true;

  const dir: Vec3 = { x: dx / dist, y: dy / dist, z: dz / dist };
  for (let i = 0; i < colliders.length; i++) {
    if (rayIntersectsAABB(origin, dir, dist - 0.1, colliders[i])) {
      return false;
    }
  }
  return true;
}

function findNearestWaypoint(pos: Vec3): WatcherWaypointsNode {
  let best = WATCHER_WAYPOINTS[0];
  let bestDist = Infinity;
  for (const wp of WATCHER_WAYPOINTS) {
    const d = Math.hypot(wp.position.x - pos.x, wp.position.y - pos.y, wp.position.z - pos.z);
    if (d < bestDist) {
      bestDist = d;
      best = wp;
    }
  }
  return best;
}

export function findNextWaypointStep(
  fromPos: Vec3,
  goalPos: Vec3,
  openDoorIds: readonly string[]
): Vec3 {
  const startNode = findNearestWaypoint(fromPos);
  const goalNode = findNearestWaypoint(goalPos);
  if (startNode.id === goalNode.id) return goalPos;

  const queue: string[] = [startNode.id];
  const parent = new Map<string, string | null>([[startNode.id, null]]);

  while (queue.length > 0) {
    const curId = queue.shift()!;
    if (curId === goalNode.id) break;
    const node = WATCHER_WAYPOINTS.find((w) => w.id === curId);
    if (!node) continue;

    for (const edge of node.neighbors) {
      if (edge.doorId && !openDoorIds.includes(edge.doorId)) continue;
      if (!parent.has(edge.id)) {
        parent.set(edge.id, curId);
        queue.push(edge.id);
      }
    }
  }

  if (!parent.has(goalNode.id)) {
    return startNode.position;
  }

  let stepId = goalNode.id;
  while (parent.get(stepId) && parent.get(stepId) !== startNode.id) {
    stepId = parent.get(stepId)!;
  }

  const nextWp = WATCHER_WAYPOINTS.find((w) => w.id === stepId);
  return nextWp ? nextWp.position : goalPos;
}

function isWaypointReachable(
  fromPos: Vec3,
  targetWpId: string,
  openDoorIds: readonly string[]
): boolean {
  const startNode = findNearestWaypoint(fromPos);
  if (startNode.id === targetWpId) return true;
  const visited = new Set<string>([startNode.id]);
  const queue: string[] = [startNode.id];
  while (queue.length > 0) {
    const curId = queue.shift()!;
    if (curId === targetWpId) return true;
    const node = WATCHER_WAYPOINTS.find((w) => w.id === curId);
    if (!node) continue;
    for (const edge of node.neighbors) {
      if (edge.doorId && !openDoorIds.includes(edge.doorId)) continue;
      if (!visited.has(edge.id)) {
        visited.add(edge.id);
        queue.push(edge.id);
      }
    }
  }
  return false;
}

function moveToward(
  pos: Vec3,
  yaw: number,
  target: Vec3,
  speed: number,
  dt: number,
  colliders: readonly AABB[]
): { position: Vec3; yaw: number; reached: boolean } {
  const dx = target.x - pos.x;
  const dz = target.z - pos.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 0.35) {
    return { position: pos, yaw, reached: true };
  }

  const desiredYaw = Math.atan2(dx, dz);
  const step = Math.min(dist, speed * dt);
  const nextRawX = pos.x + (dx / dist) * step;
  const nextRawZ = pos.z + (dz / dist) * step;

  // Keep Watcher out of Entrance Hall safe tutorial room
  const clampedZ = Math.min(nextRawZ, -9.2);

  const resolved = resolveCircleAABBCollisions(
    nextRawX,
    clampedZ,
    0.42,
    pos.y + 0.1,
    pos.y + 1.9,
    colliders
  );
  const floorY = getFloorHeightAt(resolved.x, resolved.z);

  return {
    position: { x: resolved.x, y: floorY, z: resolved.z },
    yaw: desiredYaw,
    reached: false,
  };
}

export function stepWatcherAI(
  prev: WatcherRuntimeState,
  perception: WatcherPerceptionInput,
  colliders: readonly AABB[],
  openDoorIds: readonly string[],
  rawDt: number
): { nextState: WatcherRuntimeState; caughtPlayer: boolean } {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  if (dt === 0) return { nextState: prev, caughtPlayer: false };

  const dxP = perception.playerPosition.x - prev.position.x;
  const dyP = perception.playerPosition.y - prev.position.y;
  const dzP = perception.playerPosition.z - prev.position.z;
  const distToPlayer = Math.hypot(dxP, dyP, dzP);

  // Player inside Entrance Hall is safe tutorial sanctuary
  const playerInSafeHall = perception.playerPosition.z > -8.2;

  const sightRange = perception.playerFlashlightOn
    ? 14.5
    : perception.playerIsCrouching
      ? 7.5
      : 10.5;

  const canSeePlayer =
    !playerInSafeHall &&
    distToPlayer <= sightRange &&
    hasLineOfSight(prev.position, perception.playerPosition, colliders, perception.playerIsCrouching);

  const noiseRadius = perception.playerIsSprinting
    ? 12.0
    : perception.playerIsMoving && !perception.playerIsCrouching
      ? 5.5
      : 1.4;
  const hearsFootsteps = !playerInSafeHall && perception.playerIsMoving && distToPlayer <= noiseRadius;

  const hearsExternalNoise =
    perception.recentNoisePosition !== null &&
    Math.hypot(
      perception.recentNoisePosition.x - prev.position.x,
      perception.recentNoisePosition.z - prev.position.z
    ) <= 13.0;

  let state = prev.state;
  let position = { ...prev.position };
  let yaw = prev.yaw;
  let patrolIndex = prev.patrolIndex;
  let stateTimer = Math.max(0, prev.stateTimer - dt);
  let suspicion = prev.suspicion;
  let lostSightTimer = prev.lostSightTimer;
  let cooldownTimer = Math.max(0, prev.cooldownTimer - dt);
  let investigateTarget = prev.investigateTarget ? { ...prev.investigateTarget } : null;
  let lastKnownPlayerPos = prev.lastKnownPlayerPos ? { ...prev.lastKnownPlayerPos } : null;

  // Catch check
  if (
    state === 'chasing' &&
    distToPlayer < 1.1 &&
    Math.abs(dyP) < 1.2 &&
    canSeePlayer
  ) {
    return {
      nextState: {
        ...prev,
        state: 'chasing',
        position,
        yaw,
      },
      caughtPlayer: true,
    };
  }

  // Perception updates
  if (canSeePlayer) {
    lastKnownPlayerPos = { ...perception.playerPosition };
    lostSightTimer = 0;
    const gainRate = distToPlayer < 6.5 ? 2.4 : 1.15;
    suspicion = Math.min(1, suspicion + gainRate * dt);

    if (state !== 'chasing') {
      if (suspicion >= 0.75 || distToPlayer < 5.0) {
        state = 'chasing';
        stateTimer = 0;
      } else if (state === 'patrol' || state === 'idle' || state === 'returning') {
        if (cooldownTimer <= 0) {
          state = 'suspicious';
          stateTimer = 1.4;
        }
      }
    }
  } else {
    suspicion = Math.max(0, suspicion - 0.32 * dt);
    if (state === 'chasing') {
      lostSightTimer += dt;
      if (lostSightTimer >= 4.0) {
        state = 'searching';
        stateTimer = 3.5;
        investigateTarget = lastKnownPlayerPos ?? position;
      }
    } else if ((hearsFootsteps || hearsExternalNoise) && cooldownTimer <= 0) {
      const soundPos = hearsFootsteps
        ? perception.playerPosition
        : perception.recentNoisePosition!;
      investigateTarget = { ...soundPos };
      if (state === 'patrol' || state === 'idle' || state === 'returning') {
        state = 'suspicious';
        stateTimer = 1.1;
      } else if (state === 'suspicious' && stateTimer <= 0.25) {
        state = 'investigating';
        stateTimer = 7.0;
      }
    }
  }

  // State machine execution
  switch (state) {
    case 'idle': {
      if (stateTimer <= 0) {
        state = 'patrol';
      }
      break;
    }
    case 'patrol': {
      let wpId = PATROL_ROUTE[patrolIndex % PATROL_ROUTE.length];
      let wp = WATCHER_WAYPOINTS.find((w) => w.id === wpId) ?? WATCHER_WAYPOINTS[0];
      let guard = 0;
      while (
        guard < PATROL_ROUTE.length &&
        (!isWaypointReachable(position, wpId, openDoorIds) ||
          Math.hypot(wp.position.x - position.x, wp.position.z - position.z) < 0.65)
      ) {
        patrolIndex = (patrolIndex + 1) % PATROL_ROUTE.length;
        wpId = PATROL_ROUTE[patrolIndex % PATROL_ROUTE.length];
        wp = WATCHER_WAYPOINTS.find((w) => w.id === wpId) ?? WATCHER_WAYPOINTS[0];
        guard++;
      }
      const stepGoal = findNextWaypointStep(position, wp.position, openDoorIds);
      const moved = moveToward(position, yaw, stepGoal, 1.85, dt, colliders);
      position = moved.position;
      yaw = moved.yaw;
      if (
        moved.reached ||
        Math.hypot(wp.position.x - position.x, wp.position.z - position.z) < 0.65
      ) {
        patrolIndex = (patrolIndex + 1) % PATROL_ROUTE.length;
        state = 'idle';
        stateTimer = 1.4;
      }
      break;
    }
    case 'suspicious': {
      if (investigateTarget) {
        yaw = Math.atan2(investigateTarget.x - position.x, investigateTarget.z - position.z);
      } else if (lastKnownPlayerPos) {
        yaw = Math.atan2(lastKnownPlayerPos.x - position.x, lastKnownPlayerPos.z - position.z);
      }
      if (stateTimer <= 0) {
        if (investigateTarget || lastKnownPlayerPos) {
          investigateTarget = investigateTarget ?? lastKnownPlayerPos;
          state = 'investigating';
          stateTimer = 7.0;
        } else {
          state = 'returning';
          cooldownTimer = 1.6;
        }
      }
      break;
    }
    case 'investigating': {
      if (!investigateTarget || stateTimer <= 0) {
        state = 'searching';
        stateTimer = 3.2;
        break;
      }
      const stepGoal = findNextWaypointStep(position, investigateTarget, openDoorIds);
      const moved = moveToward(position, yaw, stepGoal, 2.35, dt, colliders);
      position = moved.position;
      yaw = moved.yaw;
      if (
        moved.reached ||
        Math.hypot(investigateTarget.x - position.x, investigateTarget.z - position.z) < 0.75
      ) {
        state = 'searching';
        stateTimer = 3.2;
      }
      break;
    }
    case 'searching': {
      yaw += Math.sin(stateTimer * 3.0) * 1.4 * dt;
      if (stateTimer <= 0) {
        investigateTarget = null;
        state = 'returning';
        cooldownTimer = 1.8;
      }
      break;
    }
    case 'chasing': {
      if (playerInSafeHall) {
        state = 'returning';
        cooldownTimer = 2.0;
        break;
      }
      const chaseTarget = canSeePlayer
        ? perception.playerPosition
        : findNextWaypointStep(
            position,
            lastKnownPlayerPos ?? perception.playerPosition,
            openDoorIds
          );
      const moved = moveToward(position, yaw, chaseTarget, 4.1, dt, colliders);
      position = moved.position;
      yaw = moved.yaw;
      break;
    }
    case 'returning': {
      const wpId = PATROL_ROUTE[patrolIndex % PATROL_ROUTE.length];
      const wp = WATCHER_WAYPOINTS.find((w) => w.id === wpId) ?? WATCHER_WAYPOINTS[0];
      const stepGoal = findNextWaypointStep(position, wp.position, openDoorIds);
      const moved = moveToward(position, yaw, stepGoal, 2.0, dt, colliders);
      position = moved.position;
      yaw = moved.yaw;
      if (
        moved.reached ||
        Math.hypot(wp.position.x - position.x, wp.position.z - position.z) < 0.7
      ) {
        state = 'patrol';
      }
      break;
    }
  }

  return {
    nextState: {
      state,
      position,
      yaw,
      patrolIndex,
      stateTimer,
      suspicion,
      lostSightTimer,
      cooldownTimer,
      investigateTarget,
      lastKnownPlayerPos,
    },
    caughtPlayer: false,
  };
}
