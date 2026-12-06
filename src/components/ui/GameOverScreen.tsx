import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';

export function GameOverScreen() {
  const respawnAtCheckpoint = useGameStore((s) => s.respawnAtCheckpoint);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0a0405]/95 p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Caught by The Watcher"
      data-testid="gameover-screen"
    >
      <div className="w-full max-w-md border border-[#8b1e24]/80 bg-[#11090b] p-8 text-center shadow-2xl animate-fade-in">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#b91c1c]">
          Signal Lost
        </p>
        <h1 className="mt-2 text-3xl font-black uppercase tracking-[0.18em] text-stone-100">
          The Watcher Found You
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-stone-400">
          Cold hands drag you back toward the dark. Stay crouched in shadows, watch your
          flashlight beam, and listen before stepping into the corridor.
        </p>

        <div className="mt-7 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              respawnAtCheckpoint();
            }}
            data-testid="gameover-respawn"
            className="cursor-pointer border border-[#b91c1c] bg-[#8b1e24]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:bg-[#8b1e24]/70"
          >
            Wake at Last Safe Point
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              startNewGame();
            }}
            data-testid="gameover-newgame"
            className="cursor-pointer border border-stone-700 bg-stone-900 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-stone-300 hover:border-stone-500"
          >
            Restart From Beginning
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              returnToMenu();
            }}
            data-testid="gameover-menu"
            className="cursor-pointer border border-stone-800 bg-black/60 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-stone-400 hover:text-stone-200"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
