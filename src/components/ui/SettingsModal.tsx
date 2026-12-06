import { useEffect } from 'react';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import type { GraphicsQuality } from '../../types/game';

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const settings = useSettingsStore();

  useEffect(() => {
    audioEngine.applySettings(settings);
  }, [settings]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in headless or embedded contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      data-testid="settings-modal"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto border border-stone-700/80 bg-[#101114] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <h2 id="settings-title" className="text-xl font-bold uppercase tracking-[0.22em] text-stone-100">
            Settings
          </h2>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              onClose();
            }}
            data-testid="settings-close"
            className="cursor-pointer border border-stone-700 px-3 py-1 text-xs uppercase tracking-widest text-stone-300 hover:border-[#8b1e24] hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          {/* Audio section */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b91c1c]">
              Audio
            </h3>

            <label className="flex items-center justify-between gap-4">
              <span className="text-stone-300">Mute All Audio</span>
              <input
                type="checkbox"
                checked={settings.muted}
                onChange={(e) => settings.updateSettings({ muted: e.target.checked })}
                data-testid="setting-muted"
                className="h-4 w-4 accent-[#8b1e24]"
              />
            </label>

            <SliderRow
              label="Master Volume"
              value={settings.masterVolume}
              min={0}
              max={1}
              step={0.05}
              display={`${Math.round(settings.masterVolume * 100)}%`}
              testId="setting-master-volume"
              onChange={(v) => settings.updateSettings({ masterVolume: v })}
            />
            <SliderRow
              label="Music & Ambience"
              value={settings.musicVolume}
              min={0}
              max={1}
              step={0.05}
              display={`${Math.round(settings.musicVolume * 100)}%`}
              testId="setting-music-volume"
              onChange={(v) => settings.updateSettings({ musicVolume: v })}
            />
            <SliderRow
              label="Sound Effects"
              value={settings.sfxVolume}
              min={0}
              max={1}
              step={0.05}
              display={`${Math.round(settings.sfxVolume * 100)}%`}
              testId="setting-sfx-volume"
              onChange={(v) => settings.updateSettings({ sfxVolume: v })}
            />
          </section>

          {/* Controls & Visuals */}
          <section className="space-y-3 border-t border-stone-800 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b91c1c]">
              Controls &amp; Display
            </h3>

            <SliderRow
              label="Look Sensitivity"
              value={settings.mouseSensitivity}
              min={0.2}
              max={2.5}
              step={0.1}
              display={`${settings.mouseSensitivity.toFixed(1)}x`}
              testId="setting-sensitivity"
              onChange={(v) => settings.updateSettings({ mouseSensitivity: v })}
            />

            <SliderRow
              label="Brightness"
              value={settings.brightness}
              min={0.6}
              max={1.6}
              step={0.05}
              display={`${Math.round(settings.brightness * 100)}%`}
              testId="setting-brightness"
              onChange={(v) => settings.updateSettings({ brightness: v })}
            />

            <div className="flex items-center justify-between gap-4">
              <span className="text-stone-300">Graphics Quality</span>
              <div className="flex gap-1.5">
                {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    data-testid={`setting-quality-${q}`}
                    onClick={() => {
                      audioEngine.playUiClick();
                      settings.updateSettings({ graphicsQuality: q });
                    }}
                    className={`cursor-pointer border px-3 py-1 text-xs uppercase tracking-wider ${
                      settings.graphicsQuality === q
                        ? 'border-[#b91c1c] bg-[#8b1e24]/40 text-white'
                        : 'border-stone-700 bg-stone-900 text-stone-400 hover:border-stone-500'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between gap-4">
              <span className="text-stone-300">Reduced Motion</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => settings.updateSettings({ reducedMotion: e.target.checked })}
                data-testid="setting-reduced-motion"
                className="h-4 w-4 accent-[#8b1e24]"
              />
            </label>

            <div className="flex items-center justify-between gap-4">
              <span className="text-stone-300">Display Mode</span>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="cursor-pointer border border-stone-700 px-3 py-1 text-xs uppercase tracking-wider text-stone-200 hover:border-[#8b1e24]"
              >
                Toggle Fullscreen
              </button>
            </div>
          </section>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-stone-800 pt-4">
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              settings.resetSettings();
            }}
            data-testid="settings-reset"
            className="cursor-pointer text-xs uppercase tracking-wider text-stone-400 hover:text-stone-200"
          >
            Reset to Defaults
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              onClose();
            }}
            className="cursor-pointer border border-[#8b1e24] bg-[#8b1e24]/30 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#8b1e24]/50"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  testId: string;
  onChange: (value: number) => void;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  display,
  testId,
  onChange,
}: SliderRowProps) {
  return (
    <label className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-stone-300">{label}</span>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          data-testid={testId}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-36 accent-[#8b1e24]"
        />
        <span className="w-12 text-right font-mono text-xs text-stone-400">{display}</span>
      </div>
    </label>
  );
}
