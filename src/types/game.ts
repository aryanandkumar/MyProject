export type GamePhase = 'menu' | 'playing' | 'paused' | 'gameover' | 'victory';

export type MenuModal = 'none' | 'settings' | 'howToPlay' | 'credits';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type AreaId =
  | 'entrance_hall'
  | 'main_corridor'
  | 'library'
  | 'storage_room'
  | 'underground_lab'
  | 'basement';

export type EnemyState =
  | 'idle'
  | 'patrol'
  | 'suspicious'
  | 'investigating'
  | 'searching'
  | 'chasing'
  | 'returning';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface AABB {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  mouseSensitivity: number;
  brightness: number;
  graphicsQuality: GraphicsQuality;
  reducedMotion: boolean;
}

export interface PlayerInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  crouch: boolean;
  moveX: number; // -1..1 (mobile virtual joystick horizontal)
  moveY: number; // -1..1 (mobile virtual joystick vertical, +1 = forward)
}

export interface PlayerTelemetry {
  position: Vec3;
  yaw: number;
  pitch: number;
  isMoving: boolean;
  isSprinting: boolean;
  isCrouching: boolean;
  currentArea: AreaId;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  category: 'key' | 'tool' | 'clue' | 'consumable' | 'quest';
  unique: boolean;
  quantity: number;
}

export type PuzzleId =
  | 'entrance_door_key'
  | 'library_books'
  | 'electrical_circuit'
  | 'symbol_sequence'
  | 'final_escape';

export interface DoorDefinition {
  id: string;
  label: string;
  position: Vec3;
  size: Vec3;
  rotationY: number;
  locked: boolean;
  requiredItemId?: string;
  requiredPuzzleId?: PuzzleId;
  areaA: AreaId;
  areaB: AreaId;
}

export interface GameObjective {
  id: string;
  title: string;
  hint: string;
  completed: boolean;
}
