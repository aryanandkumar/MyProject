import { useEffect, useState } from 'react';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';
import { HowToPlayModal } from './HowToPlayModal';
import { SettingsModal } from './SettingsModal';

export function PauseMenu() {
  const resumeGame = useGameStore((s) => s.resumeGame);
  const saveProgress = useGameStore((s) => s.saveProgress);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const [subModal, setSubModal] = useState<'none' | 'settings' | 'howToPlay'>('none');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && subModal === 'none') {
        e.preventDefault();
        resumeGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [resumeGame, subModal]);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Paused"
      data-testid="pause-menu"
    >
      <div className="w-full max-w-sm border border-stone-700/80 bg-[#101114]/95 p-6 shadow-2xl">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b91c1c]">Game Paused</p>
        <h2 className="mt-1 text-2xl font-bold uppercase tracking-[0.2em] text-stone-100">
          Paused
        </h2>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            data-testid="pause-resume"
            onClick={() => {
              audioEngine.playUiClick();
              resumeGame();
            }}
            className="cursor-pointer border border-[#8b1e24] bg-[#8b1e24]/30 px-4 py-2.5 text-left text-sm font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#8b1e24]/50"
          >
            Resume
          </button>

          <button
            type="button"
            data-testid="pause-save"
            onClick={() => {
              audioEngine.playUiClick();
              const ok = saveProgress(false);
              setSaveFeedback(ok ? 'Progress saved.' : 'Storage unavailable.');
            }}
            className="cursor-pointer border border-stone-800 bg-stone-900/70 px-4 py-2.5 text-left text-sm uppercase tracking-[0.18em] text-stone-200 hover:border-stone-600"
          >
            {saveFeedback ?? 'Save Progress'}
          </button>

          <button
            type="button"
            data-testid="pause-settings"
            onClick={() => {
              audioEngine.playUiClick();
              setSubModal('settings');
            }}
            className="cursor-pointer border border-stone-800 bg-stone-900/70 px-4 py-2.5 text-left text-sm uppercase tracking-[0.18em] text-stone-200 hover:border-stone-600"
          >
            Settings
          </button>

          <button
            type="button"
            data-testid="pause-howto"
            onClick={() => {
              audioEngine.playUiClick();
              setSubModal('howToPlay');
            }}
            className="cursor-pointer border border-stone-800 bg-stone-900/70 px-4 py-2.5 text-left text-sm uppercase tracking-[0.18em] text-stone-200 hover:border-stone-600"
          >
            How to Play
          </button>

          <button
            type="button"
            data-testid="pause-restart"
            onClick={() => {
              audioEngine.playUiClick();
              startNewGame();
            }}
            className="cursor-pointer border border-stone-800 bg-stone-900/70 px-4 py-2.5 text-left text-sm uppercase tracking-[0.18em] text-stone-200 hover:border-stone-600"
          >
            Restart
          </button>

          <button
            type="button"
            data-testid="pause-main-menu"
            onClick={() => {
              audioEngine.playUiClick();
              returnToMenu();
            }}
            className="cursor-pointer border border-[#9e232a]/80 bg-[#6e171c]/50 px-4 py-2.5 text-left text-sm font-semibold uppercase tracking-[0.18em] text-stone-100 hover:bg-[#9e232a]/70"
          >
            Exit to Main Menu
          </button>
        </div>
      </div>

      {subModal === 'settings' && <SettingsModal onClose={() => setSubModal('none')} />}
      {subModal === 'howToPlay' && <HowToPlayModal onClose={() => setSubModal('none')} />}
    </div>
  );
}
