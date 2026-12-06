import type { AABB } from '../../types/game';

/**
 * Entrance Hall architectural bounds for Milestone 1.
 * Room footprint: X in [-7, 7], Z in [-8, 8], Height = 4.6m.
 * In Milestone 2, the north doorway opens into the Main Corridor.
 */
export const ENTRANCE_HALL_BOUNDS = {
  width: 14,
  depth: 16,
  height: 4.6,
} as const;

export const ENTRANCE_HALL_COLLIDERS: readonly AABB[] = [
  // Perimeter walls (slightly thick to guarantee no tunneling)
  { id: 'eh_wall_north', minX: -7.5, maxX: 7.5, minY: 0, maxY: 5, minZ: -8.6, maxZ: -7.9 },
  { id: 'eh_wall_south', minX: -7.5, maxX: 7.5, minY: 0, maxY: 5, minZ: 7.9, maxZ: 8.6 },
  { id: 'eh_wall_west', minX: -7.6, maxX: -6.9, minY: 0, maxY: 5, minZ: -8.5, maxZ: 8.5 },
  { id: 'eh_wall_east', minX: 6.9, maxX: 7.6, minY: 0, maxY: 5, minZ: -8.5, maxZ: 8.5 },

  // Four marble/stone pillars flanking the hall
  { id: 'eh_pillar_nw', minX: -4.1, maxX: -3.3, minY: 0, maxY: 4.6, minZ: -4.1, maxZ: -3.3 },
  { id: 'eh_pillar_ne', minX: 3.3, maxX: 4.1, minY: 0, maxY: 4.6, minZ: -4.1, maxZ: -3.3 },
  { id: 'eh_pillar_sw', minX: -4.1, maxX: -3.3, minY: 0, maxY: 4.6, minZ: 3.3, maxZ: 4.1 },
  { id: 'eh_pillar_se', minX: 3.3, maxX: 4.1, minY: 0, maxY: 4.6, minZ: 3.3, maxZ: 4.1 },

  // Ornate wooden reception / side table near east wall
  { id: 'eh_table_east', minX: 4.9, maxX: 6.7, minY: 0, maxY: 1.1, minZ: -1.6, maxZ: 1.6 },
  // Fallen crate / trunk near west wall
  { id: 'eh_trunk_west', minX: -6.6, maxX: -5.1, minY: 0, maxY: 0.9, minZ: 1.5, maxZ: 3.1 },
];
