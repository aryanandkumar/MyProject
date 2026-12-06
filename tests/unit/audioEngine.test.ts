import { describe, expect, it } from 'vitest';
import { audioEngine } from '../../src/systems/audio/AudioEngine';

describe('AudioEngine safety & fallbacks', () => {
  it('handles calls gracefully even when Web Audio API is unavailable (jsdom)', () => {
    expect(() => {
      audioEngine.unlock();
      audioEngine.applySettings({
        masterVolume: 0.5,
        musicVolume: 0.4,
        sfxVolume: 0.6,
        muted: false,
      });
      audioEngine.startAmbience('menu');
      audioEngine.playUiClick();
      audioEngine.playFootstep(false, false);
      audioEngine.playDoorCreak(true);
      audioEngine.playLockedRattle();
      audioEngine.playPickup();
      audioEngine.playPuzzleSolved();
      audioEngine.playPuzzleError();
      audioEngine.playDistantThud();
      audioEngine.playDistantWhisper();
      audioEngine.playWatcherAlert();
      audioEngine.playHeartbeat(0.8);
      audioEngine.startChaseMusic();
      audioEngine.stopChaseMusic();
      audioEngine.stopAmbience();
      audioEngine.dispose();
    }).not.toThrow();
  });
});
