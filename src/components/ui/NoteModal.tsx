import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';

export function NoteModal() {
  const activeNote = useGameStore((s) => s.activeNote);
  const closeNote = useGameStore((s) => s.closeNote);

  if (!activeNote) return null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={activeNote.title}
      data-testid="note-modal"
    >
      <div className="w-full max-w-md border border-amber-900/50 bg-[#171411] p-6 shadow-2xl">
        <p className="text-[11px] uppercase tracking-[0.28em] text-amber-500/80">
          Recovered Clue
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-wide text-stone-100">
          {activeNote.title}
        </h2>
        <p className="mt-4 border-l-2 border-amber-800/60 pl-4 font-serif text-sm leading-relaxed text-stone-300">
          {activeNote.body}
        </p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              closeNote();
            }}
            data-testid="note-close"
            className="cursor-pointer border border-stone-600 px-4 py-2 text-xs uppercase tracking-widest text-stone-200 hover:border-amber-600"
          >
            Keep in Bag
          </button>
        </div>
      </div>
    </div>
  );
}
