import { create } from 'zustand';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../../config/gameConfig';
import type { GameSettings, GraphicsQuality } from '../../types/game';
import { safeGetStorageItem, safeSetStorageItem } from '../../utils/storage';

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function validateGraphicsQuality(val: unknown): GraphicsQuality {
  if (val === 'low' || val === 'medium' || val === 'high') {
    return val;
  }
  return DEFAULT_SETTINGS.graphicsQuality;
}

export function sanitizeSettings(raw: unknown): GameSettings {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    masterVolume: clampNumber(obj.masterVolume, 0, 1, DEFAULT_SETTINGS.masterVolume),
    musicVolume: clampNumber(obj.musicVolume, 0, 1, DEFAULT_SETTINGS.musicVolume),
    sfxVolume: clampNumber(obj.sfxVolume, 0, 1, DEFAULT_SETTINGS.sfxVolume),
    muted: typeof obj.muted === 'boolean' ? obj.muted : DEFAULT_SETTINGS.muted,
    mouseSensitivity: clampNumber(obj.mouseSensitivity, 0.2, 2.5, DEFAULT_SETTINGS.mouseSensitivity),
    brightness: clampNumber(obj.brightness, 0.6, 1.6, DEFAULT_SETTINGS.brightness),
    graphicsQuality: validateGraphicsQuality(obj.graphicsQuality),
    reducedMotion:
      typeof obj.reducedMotion === 'boolean' ? obj.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
  };
}

export function loadPersistedSettings(): GameSettings {
  const rawJson = safeGetStorageItem(STORAGE_KEYS.settings);
  if (!rawJson) return { ...DEFAULT_SETTINGS };
  try {
    const parsed: unknown = JSON.parse(rawJson);
    return sanitizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

interface SettingsState extends GameSettings {
  updateSettings: (partial: Partial<GameSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const initial = loadPersistedSettings();

  const persist = (next: GameSettings) => {
    safeSetStorageItem(STORAGE_KEYS.settings, JSON.stringify(next));
  };

  return {
    ...initial,
    updateSettings: (partial) => {
      const current: GameSettings = {
        masterVolume: get().masterVolume,
        musicVolume: get().musicVolume,
        sfxVolume: get().sfxVolume,
        muted: get().muted,
        mouseSensitivity: get().mouseSensitivity,
        brightness: get().brightness,
        graphicsQuality: get().graphicsQuality,
        reducedMotion: get().reducedMotion,
      };
      const next = sanitizeSettings({ ...current, ...partial });
      set(next);
      persist(next);
    },
    resetSettings: () => {
      const next = { ...DEFAULT_SETTINGS };
      set(next);
      persist(next);
    },
  };
});
