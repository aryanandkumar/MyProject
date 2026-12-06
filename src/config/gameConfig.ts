import type { GameSettings, GraphicsQuality, Vec3 } from '../types/game';

export const GAME_TITLE = 'HORROR ESCAPE';
export const GAME_SUBTITLE = 'THE LAST EXIT';
export const GAME_VERSION = '0.1.0';
export const SAVE_SCHEMA_VERSION = 1;

export const PALETTE = {
  deepBlack: '#0b0d10',
  charcoal: '#171a20',
  slateGreen: '#28342d',
  mutedBrown: '#463328',
  agedPlaster: '#343632',
  crimsonAccent: '#9e232a',
  crimsonBright: '#dc2626',
  warmSconce: '#f0b26c',
  coldLamp: '#8cc4b4',
  fogColor: '#101419',
} as const;

export const PLAYER_CONFIG = {
  walkSpeed: 3.6,
  sprintSpeed: 6.0,
  crouchSpeed: 2.1,
  acceleration: 14.0,
  damping: 11.0,
  gravity: 18.0,
  standingEyeHeight: 1.68,
  crouchEyeHeight: 1.02,
  crouchTransitionSpeed: 9.0,
  colliderRadius: 0.38,
  colliderHeight: 1.75,
  maxStamina: 100,
  staminaDrainPerSec: 22,
  staminaRegenPerSec: 20,
  staminaExhaustThreshold: 12,
  fov: 70,
  minPitch: -Math.PI * 0.44,
  maxPitch: Math.PI * 0.44,
  baseLookSensitivity: 0.0038,
  keyTurnSpeed: 2.1,
  touchLookSensitivity: 0.0055,
  interactRange: 3.1,
} as const;

export const FLASHLIGHT_CONFIG = {
  maxBattery: 100,
  drainPerSec: 0.65,
  rechargePerBatteryItem: 45,
  lowBatteryThreshold: 20,
  intensity: 16.0,
  distance: 34,
  angle: Math.PI / 4.2,
  penumbra: 0.45,
} as const;

export const SPAWN_POINT: { position: Vec3; yaw: number } = {
  position: { x: 0, y: 0, z: 5.4 },
  yaw: 0,
};

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.75,
  musicVolume: 0.65,
  sfxVolume: 0.85,
  muted: false,
  mouseSensitivity: 1.0,
  brightness: 1.15,
  graphicsQuality: 'medium',
  reducedMotion: false,
};

export interface GraphicsPreset {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  dustCount: number;
  fogDensity: number;
}

export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPreset> = {
  low: {
    dpr: [0.85, 1],
    shadows: false,
    shadowMapSize: 512,
    dustCount: 40,
    fogDensity: 0.025,
  },
  medium: {
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 1024,
    dustCount: 85,
    fogDensity: 0.021,
  },
  high: {
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 2048,
    dustCount: 140,
    fogDensity: 0.017,
  },
};

export const STORAGE_KEYS = {
  settings: 'horror_escape_settings_v1',
  save: 'horror_escape_save_v1',
} as const;
