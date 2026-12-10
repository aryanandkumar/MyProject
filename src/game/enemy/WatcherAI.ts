import type { AABB, EnemyState, Vec3 } from '../../types/game';
import { getFloorHeightAt } from '../environment/MansionData';
import { resolveCircleAABBCollisions } from '../player/movementLogic';

export interface WatcherWaypointsNode {
  id: string;
  position: Vec3;
  neighbors: { id: string; doorId?: string }[];
}

export const WATCHER_WAYPOINTS: readonly WatcherWaypointsNode[] = [
  { id: 'entrance', position: { x: 0, y: 0, z: -5.5 }, neighbors: [{ id: 'corridor_s', doorId: 'door_entrance_corridor' }] },
  { id: 'corridor_s', position: { x: 0, y: 0, z: -10.5 }, neighbors: [{ id: 'entrance', doorId: 'door_entrance_corridor' }, { id: 'corridor_m' }] },
  { id: 'corridor_m', position: { x: 0, y: 0, z: -16 }, neighbors: [{ id: 'corridor_s' }, { id: 'corridor_n' }, { id: 'library_door', doorId: 'door_corridor_library' }, { id: 'storage_door', doorId: 'door_corridor_storage' }] },
  { id: 'library_door', position: { x: -4.8, y: 0, z: -16 }, neighbors: [{ id: 'corridor_m', doorId: 'door_corridor_library' }, { id: 'library_mid' }, { id: 'library_table' }] },
  { id: 'library_mid', position: { x: -8.5, y: 0, z: -19.2 }, neighbors: [{ id: 'library_door' }, { id: 'library_table' }] },
  { id: 'library_table', position: { x: -11.5, y: 0, z: -16.5 }, neighbors: [{ id: 'library_mid' }, { id: 'library_door' }] },
  { id: 'storage_door', position: { x: 4.8, y: 0, z: -16 }, neighbors: [{ id: 'corridor_m', doorId: 'door_corridor_storage' }, { id: 'storage_mid' }] },
  { id: 'storage_mid', position: { x: 8.5, y: 0, z: -17 }, neighbors: [{ id: 'storage_door' }, { id: 'storage_back' }] },
  { id: 'storage_back', position: { x: 8.5, y: 0, z: -20.2 }, neighbors: [{ id: 'storage_mid' }] },
  { id: 'corridor_n', position: { x: 0, y: 0, z: -25 }, neighbors: [{ id: 'corridor_m' }, { id: 'lab_ramp', doorId: 'door_corridor_lab' }] },
  { id: 'lab_ramp', position: { x: 0, y: -0.8, z: -31 }, neighbors: [{ id: 'corridor_n', doorId: 'door_corridor_lab' }, { id: 'lab_south' }] },
  { id: 'lab_south', position: { x: 0, y: -2.4, z: -35.5 }, neighbors: [{ id: 'lab_ramp' }, { id: 'lab_mid' }, { id: 'lab_west' }, { id: 'lab_east' }] },
  { id: 'lab_mid', position: { x: 0, y: -2.4, z: -40 }, neighbors: [{ id: 'lab_south' }, { id: 'lab_north' }] },
  { id: 'lab_west', position: { x: -5, y: -2.4, z: -40 }, neighbors: [{ id: 'lab_south' }, { id: 'lab_mid' }] },
  { id: 'lab_east', position: { x: 5, y: -2.4, z: -40 }, neighbors: [{ id: 'lab_south' }, { id: 'lab_mid' }] },
  { id: 'lab_north', position: { x: 0, y: -2.4, z: -43.5 }, neighbors: [{ id: 'lab_mid' }, { id: 'basement_mid', doorId: 'door_lab_basement' }] },
  { id: 'basement_mid', position: { x: 0, y: -2.4, z: -48.5 }, neighbors: [{ id: 'lab_north', doorId: 'door_lab_basement' }, { id: 'basement_west' }, { id: 'basement_east' }, { id: 'basement_exit' }] },
  { id: 'basement_west', position: { x: -4.5, y: -2.4, z: -55 }, neighbors: [{ id: 'basement_mid' }, { id: 'basement_exit' }] },
  { id: 'basement_east', position: { x: 4.5, y: -2.4, z: -55 }, neighbors: [{ id: 'basement_mid' }, { id: 'basement_exit' }] },
  { id: 'basement_exit', position: { x: 0, y: -2.4, z: -58 }, neighbors: [{ id: 'basement_mid' }, { id: 'basement_west' }, { id: 'basement_east' }, { id: 'exit_tunnel', doorId: 'door_basement_exit' }] },
  { id: 'exit_tunnel', position: { x: 0, y: -2.4, z: -62.5 }, neighbors: [{ id: 'basement_exit', doorId: 'door_basement_exit' }] },
];

export const PATROL_ROUTE: readonly string[] = [
  'entrance', 'corridor_s', 'corridor_m', 'library_mid', 'corridor_m', 'storage_back',
  'corridor_m', 'corridor_n', 'lab_south', 'lab_west', 'lab_mid', 'lab_east',
  'lab_north', 'basement_mid', 'basement_west', 'basement_exit', 'basement_east', 'basement_mid', 'lab_north', 'lab_mid', 'lab_south', 'corridor_n', 'corridor_m', 'corridor_s',
];

export interface WatcherRuntimeState { state: EnemyState; position: Vec3; yaw: number; patrolIndex: number; stateTimer: number; suspicion: number; lostSightTimer: number; cooldownTimer: number; investigateTarget: Vec3 | null; lastKnownPlayerPos: Vec3 | null; }
export interface WatcherPerceptionInput { playerPosition: Vec3; playerIsMoving: boolean; playerIsSprinting: boolean; playerIsCrouching: boolean; playerFlashlightOn: boolean; recentNoisePosition: Vec3 | null; }

export function createInitialWatcherState(): WatcherRuntimeState {
  return { state: 'patrol', position: { x: 0, y: 0, z: -24.5 }, yaw: 0, patrolIndex: 1, stateTimer: 0, suspicion: 0, lostSightTimer: 0, cooldownTimer: 0, investigateTarget: null, lastKnownPlayerPos: null };
}

export function rayIntersectsAABB(origin: Vec3, dir: Vec3, maxDist: number, box: AABB): boolean {
  let tmin = 0, tmax = maxDist;
  const axes: [number, number, number, number][] = [[origin.x, dir.x, box.minX, box.maxX], [origin.y, dir.y, box.minY, box.maxY], [origin.z, dir.z, box.minZ, box.maxZ]];
  for (const [o, d, bmin, bmax] of axes) {
    if (Math.abs(d) < 1e-6) { if (o < bmin || o > bmax) return false; }
    else { let t1 = (bmin - o) / d, t2 = (bmax - o) / d; if (t1 > t2) [t1, t2] = [t2, t1]; tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return false; }
  }
  return tmax >= 0 && tmin <= maxDist;
}

export function hasLineOfSight(fromPos: Vec3, toPos: Vec3, colliders: readonly AABB[], toCrouched = false): boolean {
  const origin = { x: fromPos.x, y: fromPos.y + 1.65, z: fromPos.z }; const target = { x: toPos.x, y: toPos.y + (toCrouched ? 0.95 : 1.5), z: toPos.z }; const dx = target.x - origin.x, dy = target.y - origin.y, dz = target.z - origin.z; const dist = Math.hypot(dx, dy, dz); if (dist < 0.05) return true;
  const dir = { x: dx / dist, y: dy / dist, z: dz / dist }; return !colliders.some((box) => rayIntersectsAABB(origin, dir, dist - 0.1, box));
}

function findNearestWaypoint(pos: Vec3): WatcherWaypointsNode { let best = WATCHER_WAYPOINTS[0]; let bestDist = Infinity; for (const wp of WATCHER_WAYPOINTS) { const d = Math.hypot(wp.position.x - pos.x, wp.position.y - pos.y, wp.position.z - pos.z); if (d < bestDist) { bestDist = d; best = wp; } } return best; }

export function findNextWaypointStep(fromPos: Vec3, goalPos: Vec3, openDoorIds: readonly string[]): Vec3 {
  const start = findNearestWaypoint(fromPos), goal = findNearestWaypoint(goalPos); if (start.id === goal.id) return goalPos;
  const queue = [start.id], parent = new Map<string, string | null>([[start.id, null]]);
  while (queue.length) { const cur = queue.shift()!; if (cur === goal.id) break; const node = WATCHER_WAYPOINTS.find(w => w.id === cur); if (!node) continue; for (const edge of node.neighbors) { if (edge.doorId && !openDoorIds.includes(edge.doorId)) continue; if (!parent.has(edge.id)) { parent.set(edge.id, cur); queue.push(edge.id); } } }
  if (!parent.has(goal.id)) return start.position;
  let step = goal.id; while (parent.get(step) && parent.get(step) !== start.id) step = parent.get(step)!;
  return (WATCHER_WAYPOINTS.find(w => w.id === step) ?? goal).position;
}

function isWaypointReachable(fromPos: Vec3, targetId: string, openDoorIds: readonly string[]): boolean {
  const start = findNearestWaypoint(fromPos); if (start.id === targetId) return true; const visited = new Set([start.id]), queue = [start.id];
  while (queue.length) { const cur = queue.shift()!; if (cur === targetId) return true; const node = WATCHER_WAYPOINTS.find(w => w.id === cur); if (!node) continue; for (const edge of node.neighbors) { if (edge.doorId && !openDoorIds.includes(edge.doorId)) continue; if (!visited.has(edge.id)) { visited.add(edge.id); queue.push(edge.id); } } } return false;
}

function moveToward(pos: Vec3, yaw: number, target: Vec3, speed: number, dt: number, colliders: readonly AABB[]) {
  const dx = target.x - pos.x, dz = target.z - pos.z, dist = Math.hypot(dx, dz); if (dist < 0.35) return { position: pos, yaw, reached: true };
  const desiredYaw = Math.atan2(dx, dz), step = Math.min(dist, speed * dt), resolved = resolveCircleAABBCollisions(pos.x + dx / dist * step, pos.z + dz / dist * step, 0.42, pos.y + 0.1, pos.y + 1.9, colliders);
  return { position: { x: resolved.x, y: getFloorHeightAt(resolved.x, resolved.z), z: resolved.z }, yaw: desiredYaw, reached: false };
}

export function stepWatcherAI(prev: WatcherRuntimeState, perception: WatcherPerceptionInput, colliders: readonly AABB[], openDoorIds: readonly string[], rawDt: number): { nextState: WatcherRuntimeState; caughtPlayer: boolean } {
  const dt = Math.min(Math.max(rawDt, 0), 0.05); if (!dt) return { nextState: prev, caughtPlayer: false };
  const dx = perception.playerPosition.x - prev.position.x, dy = perception.playerPosition.y - prev.position.y, dz = perception.playerPosition.z - prev.position.z, distToPlayer = Math.hypot(dx, dy, dz);
  const sightRange = perception.playerFlashlightOn ? 15 : perception.playerIsCrouching ? 7 : 11;
  const canSeePlayer = distToPlayer <= sightRange && hasLineOfSight(prev.position, perception.playerPosition, colliders, perception.playerIsCrouching);
  const noiseRadius = perception.playerIsSprinting ? 14 : perception.playerIsMoving && !perception.playerIsCrouching ? 7 : 1.8;
  const hearsFootsteps = perception.playerIsMoving && distToPlayer <= noiseRadius;
  const hearsExternalNoise = perception.recentNoisePosition !== null && Math.hypot(perception.recentNoisePosition.x - prev.position.x, perception.recentNoisePosition.z - prev.position.z) <= 14;

  let state = prev.state, position = { ...prev.position }, yaw = prev.yaw, patrolIndex = prev.patrolIndex;
  let stateTimer = Math.max(0, prev.stateTimer - dt), suspicion = prev.suspicion, lostSightTimer = prev.lostSightTimer, cooldownTimer = Math.max(0, prev.cooldownTimer - dt);
  let investigateTarget = prev.investigateTarget ? { ...prev.investigateTarget } : null, lastKnownPlayerPos = prev.lastKnownPlayerPos ? { ...prev.lastKnownPlayerPos } : null;

  if (state === 'chasing' && distToPlayer < 1.05 && Math.abs(dy) < 1.2 && canSeePlayer) return { nextState: { ...prev, state: 'chasing', position, yaw }, caughtPlayer: true };

  if (canSeePlayer) {
    lastKnownPlayerPos = { ...perception.playerPosition }; lostSightTimer = 0; const gain = distToPlayer < 6.5 ? 2.8 : 1.2; suspicion = Math.min(1, suspicion + gain * dt);
    if (suspicion >= 0.72 || distToPlayer < 5.5) { state = 'chasing'; stateTimer = 0; }
    else if ((state === 'patrol' || state === 'idle' || state === 'returning') && cooldownTimer <= 0) { state = 'suspicious'; stateTimer = 1.2; }
  } else {
    suspicion = Math.max(0, suspicion - 0.38 * dt);
    if (state === 'chasing') { lostSightTimer += dt; if (lostSightTimer >= 4.5) { state = 'searching'; stateTimer = 4; investigateTarget = lastKnownPlayerPos ?? position; } }
    else if ((hearsFootsteps || hearsExternalNoise) && cooldownTimer <= 0) {
      investigateTarget = hearsFootsteps ? { ...perception.playerPosition } : { ...perception.recentNoisePosition! };
      if (state === 'patrol' || state === 'idle' || state === 'returning') { state = 'suspicious'; stateTimer = 1.1; }
      else if (state === 'suspicious' && stateTimer <= 0.25) { state = 'investigating'; stateTimer = 8; }
    }
  }

  switch (state) {
    case 'idle': if (stateTimer <= 0) state = 'patrol'; break;
    case 'patrol': {
      let wpId = PATROL_ROUTE[patrolIndex % PATROL_ROUTE.length], wp = WATCHER_WAYPOINTS.find(w => w.id === wpId) ?? WATCHER_WAYPOINTS[0]; let guard = 0;
      while (guard++ < PATROL_ROUTE.length && (!isWaypointReachable(position, wpId, openDoorIds) || Math.hypot(wp.position.x - position.x, wp.position.z - position.z) < 0.65)) { patrolIndex = (patrolIndex + 1) % PATROL_ROUTE.length; wpId = PATROL_ROUTE[patrolIndex % PATROL_ROUTE.length]; wp = WATCHER_WAYPOINTS.find(w => w.id === wpId) ?? WATCHER_WAYPOINTS[0]; }
      const moved = moveToward(position, yaw, findNextWaypointStep(position, wp.position, openDoorIds), 1.9, dt, colliders); position = moved.position; yaw = moved.yaw;
      if (moved.reached || Math.hypot(wp.position.x - position.x, wp.position.z - position.z) < 0.65) { patrolIndex = (patrolIndex + 1) % PATROL_ROUTE.length; state = 'idle'; stateTimer = 1.1 + (patrolIndex % 3) * 0.35; }
      break;
    }
    case 'suspicious': {
      if (investigateTarget) yaw = Math.atan2(investigateTarget.x - position.x, investigateTarget.z - position.z); else if (lastKnownPlayerPos) yaw = Math.atan2(lastKnownPlayerPos.x - position.x, lastKnownPlayerPos.z - position.z);
      if (stateTimer <= 0) { if (investigateTarget || lastKnownPlayerPos) { investigateTarget ??= lastKnownPlayerPos; state = 'investigating'; stateTimer = 8; } else { state = 'returning'; cooldownTimer = 1.8; } } break;
    }
    case 'investigating': {
      if (!investigateTarget || stateTimer <= 0) { state = 'searching'; stateTimer = 4; break; }
      const moved = moveToward(position, yaw, findNextWaypointStep(position, investigateTarget, openDoorIds), 2.45, dt, colliders); position = moved.position; yaw = moved.yaw;
      if (moved.reached || Math.hypot(investigateTarget.x - position.x, investigateTarget.z - position.z) < 0.75) { state = 'searching'; stateTimer = 4; } break;
    }
    case 'searching': { yaw += Math.sin(stateTimer * 2.6) * 1.25 * dt; if (stateTimer <= 0) { investigateTarget = null; state = 'returning'; cooldownTimer = 2; } break; }
    case 'chasing': {
      const chaseTarget = canSeePlayer ? perception.playerPosition : findNextWaypointStep(position, lastKnownPlayerPos ?? perception.playerPosition, openDoorIds);
      const moved = moveToward(position, yaw, chaseTarget, distToPlayer > 9 ? 4.6 : 3.8, dt, colliders); position = moved.position; yaw = moved.yaw; break;
    }
    case 'returning': {
      const wpId = PATROL_ROUTE[patrolIndex % PATROL_ROUTE.length], wp = WATCHER_WAYPOINTS.find(w => w.id === wpId) ?? WATCHER_WAYPOINTS[0]; const moved = moveToward(position, yaw, findNextWaypointStep(position, wp.position, openDoorIds), 2.1, dt, colliders); position = moved.position; yaw = moved.yaw;
      if (moved.reached || Math.hypot(wp.position.x - position.x, wp.position.z - position.z) < 0.7) state = 'patrol'; break;
    }
  }
  return { nextState: { state, position, yaw, patrolIndex, stateTimer, suspicion, lostSightTimer, cooldownTimer, investigateTarget, lastKnownPlayerPos }, caughtPlayer: false };
}
