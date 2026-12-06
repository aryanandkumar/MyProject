import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';

export function VictoryScreen() {
  const elapsedSeconds = useGameStore((s) => s.elapsedSeconds);
  const completedPuzzles = useGameStore((s) => s.completedPuzzles);
  const inventory = useGameStore((s) => s.inventory);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = Math.floor(elapsedSeconds % 60);
  const formattedTime = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050706]/95 p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Escaped"
      data-testid="victory-screen"
    >
      <div className="w-full max-w-lg border border-emerald-900/60 bg-[#0b100d] p-8 text-center shadow-2xl animate-fade-in">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-500">
          The Last Exit
        </p>
        <h1 className="mt-2 text-3xl font-black uppercase tracking-[0.18em] text-stone-100 sm:text-4xl">
          You Escaped
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-stone-400">
          Cold night air rushes through the subterranean passage as Blackwood Manor falls
          silent behind you. Whatever still paces those darkened halls will never claim you.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 border-y border-stone-800 py-4">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-500">Time</p>
            <p className="mt-1 font-mono text-lg text-stone-200">{formattedTime}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-500">Puzzles</p>
            <p className="mt-1 font-mono text-lg text-stone-200">
              {completedPuzzles.length} / 5
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-500">Items</p>
            <p className="mt-1 font-mono text-lg text-stone-200">{inventory.length}</p>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              startNewGame();
            }}
            data-testid="victory-play-again"
            className="cursor-pointer border border-emerald-700 bg-emerald-950/60 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100 hover:bg-emerald-900/60"
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              returnToMenu();
            }}
            data-testid="victory-main-menu"
            className="cursor-pointer border border-stone-700 bg-stone-900 px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-stone-300 hover:border-stone-500"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
