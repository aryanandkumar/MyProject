import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../../src/config/gameConfig';
import {
  loadPersistedSettings,
  sanitizeSettings,
  useSettingsStore,
} from '../../src/systems/settings/settingsStore';

describe('settingsStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.getState().resetSettings();
  });

  it('sanitizes untrusted or malformed settings safely', () => {
    const cleaned = sanitizeSettings({
      masterVolume: 99,
      musicVolume: -5,
      sfxVolume: 'loud',
      muted: 'yes',
      mouseSensitivity: Number.NaN,
      brightness: 100,
      graphicsQuality: 'ultra-hacked',
      reducedMotion: 1,
    });

    expect(cleaned.masterVolume).toBe(1);
    expect(cleaned.musicVolume).toBe(0);
    expect(cleaned.sfxVolume).toBe(DEFAULT_SETTINGS.sfxVolume);
    expect(cleaned.muted).toBe(DEFAULT_SETTINGS.muted);
    expect(cleaned.mouseSensitivity).toBe(DEFAULT_SETTINGS.mouseSensitivity);
    expect(cleaned.brightness).toBe(1.6);
    expect(cleaned.graphicsQuality).toBe(DEFAULT_SETTINGS.graphicsQuality);
    expect(cleaned.reducedMotion).toBe(DEFAULT_SETTINGS.reducedMotion);
  });

  it('recovers gracefully from corrupted JSON in localStorage', () => {
    localStorage.setItem(STORAGE_KEYS.settings, '{broken-json');
    const loaded = loadPersistedSettings();
    expect(loaded).toEqual(DEFAULT_SETTINGS);
  });

  it('persists valid settings updates to localStorage', () => {
    useSettingsStore.getState().updateSettings({
      masterVolume: 0.4,
      graphicsQuality: 'high',
      reducedMotion: true,
    });
    const loaded = loadPersistedSettings();
    expect(loaded.masterVolume).toBe(0.4);
    expect(loaded.graphicsQuality).toBe('high');
    expect(loaded.reducedMotion).toBe(true);
  });
});
