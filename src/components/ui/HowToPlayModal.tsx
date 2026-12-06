import { useEffect } from 'react';
import { audioEngine } from '../../systems/audio/AudioEngine';

interface HowToPlayModalProps {
  onClose: () => void;
}

const DESKTOP_CONTROLS = [
  ['W / A / S / D', 'Move forward, back, strafe left & right'],
  ['Click + Drag / Arrow Keys', 'Look & turn camera (cursor stays visible)'],
  ['Shift', 'Sprint (consumes stamina & creates louder footsteps)'],
  ['C', 'Toggle Crouch (quieter movement)'],
  ['E (or click prompt)', 'Interact / Unlock doors / Read clues / Solve puzzles'],
  ['F', 'Toggle Flashlight'],
  ['I or Tab', 'Open Inventory & Clues'],
  ['Esc', 'Pause Game'],
];

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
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

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
      data-testid="howto-modal"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto border border-stone-700/80 bg-[#101114] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <h2 id="howto-title" className="text-xl font-bold uppercase tracking-[0.22em] text-stone-100">
            How to Play
          </h2>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              onClose();
            }}
            className="cursor-pointer border border-stone-700 px-3 py-1 text-xs uppercase tracking-widest text-stone-300 hover:border-[#8b1e24]"
          >
            Close
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm text-stone-300">
          <p className="leading-relaxed text-stone-400">
            You wake trapped inside an abandoned manor with no memory of how you arrived.
            Explore darkened wings, gather clues and keys, solve environmental puzzles, and
            reach the secret exit without letting <span className="text-stone-200">The Watcher</span> corner you.
          </p>

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b91c1c]">
              Desktop Controls
            </h3>
            <div className="divide-y divide-stone-800/80 border border-stone-800 bg-[#0b0c0e]">
              {DESKTOP_CONTROLS.map(([key, desc]) => (
                <div key={key} className="flex items-center justify-between gap-4 px-3.5 py-2">
                  <kbd className="rounded border border-stone-700 bg-stone-900 px-2 py-0.5 font-mono text-xs text-stone-200">
                    {key}
                  </kbd>
                  <span className="text-right text-xs text-stone-400">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#b91c1c]">
              Mobile &amp; Tablet Controls
            </h3>
            <p className="text-xs leading-relaxed text-stone-400">
              On touch devices, use the left virtual joystick to move, drag the right side of the
              screen to look around, and tap the on-screen Sprint, Crouch, Flashlight, and Interact
              buttons.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
