import { useEffect } from 'react';
import { GAME_VERSION } from '../../config/gameConfig';
import { audioEngine } from '../../systems/audio/AudioEngine';

interface CreditsModalProps {
  onClose: () => void;
}

export function CreditsModal({ onClose }: CreditsModalProps) {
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
      aria-labelledby="credits-title"
      data-testid="credits-modal"
    >
      <div className="w-full max-w-lg border border-stone-700/80 bg-[#101114] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <h2 id="credits-title" className="text-xl font-bold uppercase tracking-[0.22em] text-stone-100">
            Credits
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

        <div className="mt-5 space-y-4 text-sm text-stone-300">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#b91c1c]">Design &amp; Engineering</p>
            <p className="mt-1 text-stone-200">
              Built with React, TypeScript, Three.js, React Three Fiber, Tailwind CSS, Zustand, and
              the Web Audio API.
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#b91c1c]">Assets &amp; Soundscape</p>
            <p className="mt-1 text-stone-400">
              All architectural textures and atmospheric horror audio are procedurally synthesized
              in-browser for zero external asset dependency and instant reliability.
            </p>
          </div>
          <p className="border-t border-stone-800 pt-3 font-mono text-xs text-stone-500">
            Version {GAME_VERSION}
          </p>
        </div>
      </div>
    </div>
  );
}
