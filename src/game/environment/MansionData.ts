import type { AABB, AreaId, DoorDefinition, Vec3 } from '../../types/game';

/**
 * Complete 6-Area Connected Mansion Layout:
 *
 * 1. Entrance Hall:        X [-7, 7],    Z [-8, 8],    Y = 0
 * 2. Main Corridor:        X [-3, 3],    Z [-28, -8],  Y = 0
 * 3. Library (West):       X [-15, -3],  Z [-23, -11], Y = 0
 * 4. Storage Room (East):  X [3, 12],    Z [-22, -12], Y = 0
 * 5. Lab Descent Ramp:     X [-2, 2],    Z [-34, -28], Y slopes 0 -> -2.4
 * 6. Underground Lab:      X [-8, 8],    Z [-46, -34], Y = -2.4
 * 7. Basement:             X [-7, 7],    Z [-60, -46], Y = -2.4
 * 8. Secret Exit Tunnel:   X [-1.6, 1.6],Z [-65, -60], Y = -2.4
 */

export const MANSION_STATIC_COLLIDERS: readonly AABB[] = [
  // === 1. ENTRANCE HALL (X [-7, 7], Z [-8, 8]) ===
  // North wall split around doorway X [-1.1, 1.1] at Z = -8
  { id: 'eh_north_w', minX: -7.5, maxX: -1.1, minY: -3, maxY: 5, minZ: -8.2, maxZ: -7.85 },
  { id: 'eh_north_e', minX: 1.1, maxX: 7.5, minY: -3, maxY: 5, minZ: -8.2, maxZ: -7.85 },
  { id: 'eh_south', minX: -7.5, maxX: 7.5, minY: -3, maxY: 5, minZ: 7.85, maxZ: 8.5 },
  { id: 'eh_west', minX: -7.5, maxX: -6.9, minY: -3, maxY: 5, minZ: -8.3, maxZ: 8.3 },
  { id: 'eh_east', minX: 6.9, maxX: 7.5, minY: -3, maxY: 5, minZ: -8.3, maxZ: 8.3 },

  // Entrance Hall pillars & furniture
  { id: 'eh_pillar_nw', minX: -4.1, maxX: -3.3, minY: 0, maxY: 4.6, minZ: -4.1, maxZ: -3.3 },
  { id: 'eh_pillar_ne', minX: 3.3, maxX: 4.1, minY: 0, maxY: 4.6, minZ: -4.1, maxZ: -3.3 },
  { id: 'eh_pillar_sw', minX: -4.1, maxX: -3.3, minY: 0, maxY: 4.6, minZ: 3.3, maxZ: 4.1 },
  { id: 'eh_pillar_se', minX: 3.3, maxX: 4.1, minY: 0, maxY: 4.6, minZ: 3.3, maxZ: 4.1 },
  { id: 'eh_table_east', minX: 4.9, maxX: 6.7, minY: 0, maxY: 1.1, minZ: -1.6, maxZ: 1.6 },
  { id: 'eh_trunk_west', minX: -6.6, maxX: -5.1, minY: 0, maxY: 0.9, minZ: 1.5, maxZ: 3.1 },

  // === 2. MAIN CORRIDOR (X [-3, 3], Z [-28, -8]) ===
  // West wall split around Library doorway Z [-17.1, -14.9]
  { id: 'mc_west_s', minX: -3.25, maxX: -2.9, minY: -3, maxY: 5, minZ: -14.9, maxZ: -7.9 },
  { id: 'mc_west_n', minX: -3.25, maxX: -2.9, minY: -3, maxY: 5, minZ: -28.2, maxZ: -17.1 },
  // East wall split around Storage doorway Z [-17.1, -14.9]
  { id: 'mc_east_s', minX: 2.9, maxX: 3.25, minY: -3, maxY: 5, minZ: -14.9, maxZ: -7.9 },
  { id: 'mc_east_n', minX: 2.9, maxX: 3.25, minY: -3, maxY: 5, minZ: -28.2, maxZ: -17.1 },
  // North wall split around Lab doorway X [-1.1, 1.1] at Z = -28
  { id: 'mc_north_w', minX: -3.3, maxX: -1.1, minY: -3, maxY: 5, minZ: -28.25, maxZ: -27.85 },
  { id: 'mc_north_e', minX: 1.1, maxX: 3.3, minY: -3, maxY: 5, minZ: -28.25, maxZ: -27.85 },
  // Corridor side table
  { id: 'mc_console_e', minX: 2.1, maxX: 2.9, minY: 0, maxY: 1.0, minZ: -23.5, maxZ: -21.5 },

  // === 3. LIBRARY (X [-15, -3], Z [-23, -11]) ===
  { id: 'lib_north', minX: -15.4, maxX: -2.9, minY: 0, maxY: 5, minZ: -23.4, maxZ: -22.9 },
  { id: 'lib_south', minX: -15.4, maxX: -2.9, minY: 0, maxY: 5, minZ: -11.1, maxZ: -10.6 },
  { id: 'lib_west', minX: -15.4, maxX: -14.9, minY: 0, maxY: 5, minZ: -23.4, maxZ: -10.6 },
  // Bookshelves & reading table
  { id: 'lib_shelf_n', minX: -13.6, maxX: -6.4, minY: 0, maxY: 3.0, minZ: -22.8, maxZ: -21.9 },
  { id: 'lib_shelf_w', minX: -14.8, maxX: -13.9, minY: 0, maxY: 3.0, minZ: -20.5, maxZ: -13.5 },
  { id: 'lib_table', minX: -10.5, maxX: -7.5, minY: 0, maxY: 0.95, minZ: -17.8, maxZ: -15.2 },

  // === 4. STORAGE ROOM (X [3, 12], Z [-22, -12]) ===
  { id: 'sto_north', minX: 2.9, maxX: 12.4, minY: 0, maxY: 5, minZ: -22.4, maxZ: -21.9 },
  { id: 'sto_south', minX: 2.9, maxX: 12.4, minY: 0, maxY: 5, minZ: -12.1, maxZ: -11.6 },
  { id: 'sto_east', minX: 11.9, maxX: 12.4, minY: 0, maxY: 5, minZ: -22.4, maxZ: -11.6 },
  // Storage shelves & crates
  { id: 'sto_crate_1', minX: 6.2, maxX: 7.7, minY: 0, maxY: 1.4, minZ: -21.3, maxZ: -19.8 },
  { id: 'sto_crate_2', minX: 9.8, maxX: 11.5, minY: 0, maxY: 1.8, minZ: -15.0, maxZ: -13.0 },
  { id: 'sto_rack', minX: 10.6, maxX: 11.8, minY: 0, maxY: 2.6, minZ: -21.4, maxZ: -17.0 },

  // === 5. LAB DESCENT RAMP (X [-2, 2], Z [-34, -28]) ===
  { id: 'ramp_west', minX: -2.4, maxX: -1.9, minY: -3.5, maxY: 4, minZ: -34.2, maxZ: -27.9 },
  { id: 'ramp_east', minX: 1.9, maxX: 2.4, minY: -3.5, maxY: 4, minZ: -34.2, maxZ: -27.9 },

  // === 6. UNDERGROUND LABORATORY (X [-8, 8], Z [-46, -34], Y = -2.4) ===
  // South wall split around ramp X [-2, 2]
  { id: 'lab_south_w', minX: -8.4, maxX: -1.9, minY: -3.5, maxY: 2.5, minZ: -34.2, maxZ: -33.8 },
  { id: 'lab_south_e', minX: 1.9, maxX: 8.4, minY: -3.5, maxY: 2.5, minZ: -34.2, maxZ: -33.8 },
  // North wall split around Basement doorway X [-1.1, 1.1] at Z = -46
  { id: 'lab_north_w', minX: -8.4, maxX: -1.1, minY: -3.5, maxY: 2.5, minZ: -46.25, maxZ: -45.85 },
  { id: 'lab_north_e', minX: 1.1, maxX: 8.4, minY: -3.5, maxY: 2.5, minZ: -46.25, maxZ: -45.85 },
  { id: 'lab_west', minX: -8.4, maxX: -7.9, minY: -3.5, maxY: 2.5, minZ: -46.3, maxZ: -33.8 },
  { id: 'lab_east', minX: 7.9, maxX: 8.4, minY: -3.5, maxY: 2.5, minZ: -46.3, maxZ: -33.8 },
  // Lab benches & containment tubes
  { id: 'lab_bench_w', minX: -6.8, maxX: -4.2, minY: -2.5, maxY: -1.3, minZ: -42.5, maxZ: -38.5 },
  { id: 'lab_tube_e1', minX: 4.5, maxX: 6.1, minY: -2.5, maxY: 1.2, minZ: -38.5, maxZ: -36.9 },
  { id: 'lab_tube_e2', minX: 4.5, maxX: 6.1, minY: -2.5, maxY: 1.2, minZ: -43.5, maxZ: -41.9 },

  // === 7. BASEMENT (X [-7, 7], Z [-60, -46], Y = -2.4) ===
  { id: 'base_west', minX: -7.4, maxX: -6.9, minY: -3.5, maxY: 2.5, minZ: -60.3, maxZ: -45.8 },
  { id: 'base_east', minX: 6.9, maxX: 7.4, minY: -3.5, maxY: 2.5, minZ: -60.3, maxZ: -45.8 },
  // North wall split around Secret Exit X [-1.1, 1.1] at Z = -60
  { id: 'base_north_w', minX: -7.4, maxX: -1.1, minY: -3.5, maxY: 2.5, minZ: -60.3, maxZ: -59.85 },
  { id: 'base_north_e', minX: 1.1, maxX: 7.4, minY: -3.5, maxY: 2.5, minZ: -60.3, maxZ: -59.85 },
  // Boiler & crates
  { id: 'base_boiler_w', minX: -6.5, maxX: -4.3, minY: -2.5, maxY: 0.4, minZ: -55.0, maxZ: -52.0 },
  { id: 'base_crates_e', minX: 4.2, maxX: 6.5, minY: -2.5, maxY: -0.7, minZ: -53.5, maxZ: -50.5 },

  // === 8. SECRET EXIT TUNNEL (X [-1.6, 1.6], Z [-65, -60], Y = -2.4) ===
  { id: 'exit_west', minX: -2.0, maxX: -1.5, minY: -3.5, maxY: 2.5, minZ: -65.2, maxZ: -59.8 },
  { id: 'exit_east', minX: 1.5, maxX: 2.0, minY: -3.5, maxY: 2.5, minZ: -65.2, maxZ: -59.8 },
  { id: 'exit_end', minX: -2.0, maxX: 2.0, minY: -3.5, maxY: 2.5, minZ: -65.4, maxZ: -64.9 },
];

export const MANSION_DOORS: readonly DoorDefinition[] = [
  {
    id: 'door_entrance_corridor',
    label: 'Corridor Oak Door',
    position: { x: 0, y: 0, z: -8.0 },
    size: { x: 2.0, y: 2.7, z: 0.14 },
    rotationY: 0,
    locked: true,
    requiredItemId: 'mansion_key',
    requiredPuzzleId: 'entrance_door_key',
    areaA: 'entrance_hall',
    areaB: 'main_corridor',
  },
  {
    id: 'door_corridor_library',
    label: 'Library Door',
    position: { x: -3.0, y: 0, z: -16.0 },
    size: { x: 2.0, y: 2.7, z: 0.14 },
    rotationY: Math.PI / 2,
    locked: false,
    areaA: 'main_corridor',
    areaB: 'library',
  },
  {
    id: 'door_corridor_storage',
    label: 'Storage Room Door',
    position: { x: 3.0, y: 0, z: -16.0 },
    size: { x: 2.0, y: 2.7, z: 0.14 },
    rotationY: Math.PI / 2,
    locked: false,
    areaA: 'main_corridor',
    areaB: 'storage_room',
  },
  {
    id: 'door_corridor_lab',
    label: 'Laboratory Security Door',
    position: { x: 0, y: 0, z: -28.0 },
    size: { x: 2.0, y: 2.7, z: 0.16 },
    rotationY: 0,
    locked: true,
    requiredItemId: 'lab_card',
    requiredPuzzleId: 'electrical_circuit',
    areaA: 'main_corridor',
    areaB: 'underground_lab',
  },
  {
    id: 'door_lab_basement',
    label: 'Basement Blast Door',
    position: { x: 0, y: -2.4, z: -46.0 },
    size: { x: 2.0, y: 2.7, z: 0.16 },
    rotationY: 0,
    locked: true,
    requiredPuzzleId: 'symbol_sequence',
    areaA: 'underground_lab',
    areaB: 'basement',
  },
  {
    id: 'door_basement_exit',
    label: 'Secret Exit Gate',
    position: { x: 0, y: -2.4, z: -60.0 },
    size: { x: 2.0, y: 2.7, z: 0.18 },
    rotationY: 0,
    locked: true,
    requiredItemId: 'escape_relic',
    requiredPuzzleId: 'final_escape',
    areaA: 'basement',
    areaB: 'basement',
  },
];

export function getDoorCollider(door: DoorDefinition): AABB {
  const isRotated = Math.abs(Math.sin(door.rotationY)) > 0.7;
  const halfX = (isRotated ? door.size.z : door.size.x) / 2;
  const halfZ = (isRotated ? door.size.x : door.size.z) / 2;
  return {
    id: `collider_${door.id}`,
    minX: door.position.x - halfX,
    maxX: door.position.x + halfX,
    minY: door.position.y,
    maxY: door.position.y + door.size.y,
    minZ: door.position.z - halfZ,
    maxZ: door.position.z + halfZ,
  };
}

export function getActiveMansionColliders(openDoorIds: readonly string[]): AABB[] {
  const closedDoors = MANSION_DOORS.filter((d) => !openDoorIds.includes(d.id)).map(
    getDoorCollider
  );
  return [...MANSION_STATIC_COLLIDERS, ...closedDoors];
}

export function getFloorHeightAt(_x: number, z: number): number {
  if (z >= -28.0) return 0;
  if (z <= -34.0) return -2.4;
  const t = (-28.0 - z) / 6.0;
  return -2.4 * t;
}

export function getAreaAtPosition(x: number, z: number): AreaId {
  if (z > -8.0) return 'entrance_hall';
  if (x < -3.0 && z >= -23.5 && z <= -10.5) return 'library';
  if (x > 3.0 && z >= -22.5 && z <= -11.5) return 'storage_room';
  if (z >= -31.0) return 'main_corridor';
  if (z >= -46.0) return 'underground_lab';
  return 'basement';
}

export function getDoorWorldCenter(door: DoorDefinition): Vec3 {
  return {
    x: door.position.x,
    y: door.position.y + 1.3,
    z: door.position.z,
  };
}
