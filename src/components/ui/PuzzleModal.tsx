import { useState } from 'react';
import {
  type BreakerId,
  BREAKER_VOLTAGES,
  computeCircuitVoltage,
  LIBRARY_BOOK_OPTIONS,
  PUZZLE_CATALOG,
  SYMBOL_OPTIONS,
  validateElectricalCircuit,
  validateFinalEscape,
  validateLibraryBooks,
  validateSymbolSequence,
} from '../../game/puzzles/PuzzleEngine';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';

export function PuzzleModal() {
  const activePuzzle = useGameStore((s) => s.activePuzzle);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const markPuzzleComplete = useGameStore((s) => s.markPuzzleComplete);
  const collectItem = useGameStore((s) => s.collectItem);
  const unlockDoor = useGameStore((s) => s.unlockDoor);
  const toggleDoorOpen = useGameStore((s) => s.toggleDoorOpen);
  const hasInventoryItem = useGameStore((s) => s.hasInventoryItem);
  const setStatusBanner = useGameStore((s) => s.setStatusBanner);
  const setObjectiveText = useGameStore((s) => s.setObjectiveText);

  const [feedback, setFeedback] = useState<string | null>(null);

  // Puzzle 2: Library Books state
  const [bookOrder, setBookOrder] = useState<string[]>([]);

  // Puzzle 3: Electrical Circuit state
  const [switches, setSwitches] = useState<Record<BreakerId, boolean>>({
    A: false,
    B: false,
    C: false,
    D: false,
  });

  // Puzzle 4: Symbol Sequence state
  const [symbolSeq, setSymbolSeq] = useState<string[]>([]);

  // Puzzle 5: Final Escape tumblers
  const [dials, setDials] = useState<[number, number, number]>([0, 0, 0]);

  if (!activePuzzle) return null;
  const meta = PUZZLE_CATALOG[activePuzzle];

  const handleBookClick = (bookId: string) => {
    if (bookOrder.includes(bookId)) return;
    const next = [...bookOrder, bookId];
    setBookOrder(next);
    audioEngine.playUiClick();

    if (next.length === 4) {
      if (validateLibraryBooks(next)) {
        audioEngine.playPuzzleSolved();
        markPuzzleComplete('library_books');
        collectItem('secret_lab_card', {
          id: 'lab_card',
          name: 'Laboratory Access Card',
          description: 'Magnetic clearance card recovered from the Library secret compartment.',
          category: 'key',
          unique: true,
        });
        setStatusBanner('Secret compartment opened! Obtained Laboratory Access Card.');
        if (useGameStore.getState().completedPuzzles.includes('electrical_circuit')) {
          setObjectiveText('Unlock the Laboratory Security Door at the north end of the corridor.');
        } else {
          setObjectiveText('Restore power in the Storage Room (East) to unlock the Laboratory Door.');
        }
        closePuzzle();
      } else {
        audioEngine.playPuzzleError();
        setFeedback('The shelf mechanism clicks and resets. Check the chronological clue order.');
        setBookOrder([]);
      }
    }
  };

  const handleCircuitSubmit = () => {
    if (validateElectricalCircuit(switches)) {
      audioEngine.playPuzzleSolved();
      markPuzzleComplete('electrical_circuit');
      setStatusBanner('Sub-Level power restored (12V stable)!');
      if (hasInventoryItem('lab_card')) {
        setObjectiveText('Unlock the Laboratory Security Door at the north end of the corridor.');
      } else {
        setObjectiveText('Search the Library (West) for the Laboratory Access Card.');
      }
      closePuzzle();
    } else {
      audioEngine.playPuzzleError();
      setFeedback('Voltage mismatch — deliver exactly 12V using Rails A, B, and C without Aux D.');
    }
  };

  const handleSymbolClick = (symId: string) => {
    if (symbolSeq.length >= 4) return;
    const next = [...symbolSeq, symId];
    setSymbolSeq(next);
    audioEngine.playUiClick();

    if (next.length === 4) {
      if (validateSymbolSequence(next)) {
        audioEngine.playPuzzleSolved();
        markPuzzleComplete('symbol_sequence');
        unlockDoor('door_lab_basement');
        toggleDoorOpen('door_lab_basement');
        audioEngine.playDoorCreak(true);
        setStatusBanner('Containment override accepted! Basement Blast Door unsealed.');
        setObjectiveText('Enter the Basement and unseal the Secret Exit Gate.');
        closePuzzle();
      } else {
        audioEngine.playPuzzleError();
        setFeedback('Invalid rune sequence. Terminal reset.');
        setSymbolSeq([]);
      }
    }
  };

  const handleFinalSubmit = () => {
    const hasLever = hasInventoryItem('escape_relic');
    if (!hasLever) {
      audioEngine.playPuzzleError();
      setFeedback('Missing Iron Gate Lever! Search the crates in the Basement.');
      return;
    }
    if (validateFinalEscape(dials, hasLever)) {
      audioEngine.playPuzzleSolved();
      markPuzzleComplete('final_escape');
      unlockDoor('door_basement_exit');
      toggleDoorOpen('door_basement_exit');
      audioEngine.playDoorCreak(true);
      setStatusBanner('Secret Exit Gate unsealed! Walk into the tunnel to escape!');
      setObjectiveText('Proceed north through the Secret Exit Tunnel to freedom!');
      closePuzzle();
    } else {
      audioEngine.playPuzzleError();
      setFeedback('Tumblers misaligned. Check the Boiler Ledger calibration code.');
    }
  };

  const voltage = computeCircuitVoltage(switches);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      data-testid={`puzzle-modal-${activePuzzle}`}
    >
      <div className="w-full max-w-lg border border-stone-700/80 bg-[#101114] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#b91c1c]">
              Mechanism Puzzle
            </p>
            <h2 className="mt-1 text-xl font-bold uppercase tracking-[0.18em] text-stone-100">
              {meta.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              closePuzzle();
            }}
            data-testid="puzzle-close"
            className="cursor-pointer border border-stone-700 px-3 py-1 text-xs uppercase tracking-widest text-stone-300 hover:border-[#8b1e24]"
          >
            Close
          </button>
        </div>

        <p className="mt-4 text-sm text-stone-300">{meta.objective}</p>
        <p className="mt-2 border-l-2 border-stone-700 bg-black/40 px-3 py-2 text-xs text-stone-400">
          Hint: {meta.clueSummary}
        </p>

        {feedback && (
          <p
            className="mt-3 border border-[#8b1e24]/60 bg-[#8b1e24]/20 px-3 py-2 text-xs text-red-200"
            data-testid="puzzle-feedback"
          >
            {feedback}
          </p>
        )}

        {/* Puzzle 2: Library Books */}
        {activePuzzle === 'library_books' && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              {LIBRARY_BOOK_OPTIONS.map((book) => {
                const chosenIdx = bookOrder.indexOf(book.id);
                return (
                  <button
                    key={book.id}
                    type="button"
                    disabled={chosenIdx !== -1}
                    data-testid={`book-${book.id}`}
                    onClick={() => handleBookClick(book.id)}
                    className={`cursor-pointer border p-3 text-left transition ${
                      chosenIdx !== -1
                        ? 'border-emerald-700/70 bg-emerald-950/30 text-stone-400'
                        : 'border-stone-700 bg-[#0b0c0e] text-stone-200 hover:border-[#b91c1c]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-block h-4 w-4 border border-white/20"
                        style={{ backgroundColor: book.color }}
                      />
                      <span className="text-sm font-medium">{book.title}</span>
                    </div>
                    {chosenIdx !== -1 && (
                      <span className="mt-1 block font-mono text-[11px] text-emerald-400">
                        Slot #{chosenIdx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setBookOrder([]);
                setFeedback(null);
              }}
              data-testid="puzzle-reset"
              className="cursor-pointer text-xs uppercase tracking-widest text-stone-400 hover:text-white"
            >
              Reset Shelf
            </button>
          </div>
        )}

        {/* Puzzle 3: Electrical Circuit */}
        {activePuzzle === 'electrical_circuit' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between border border-stone-800 bg-black/50 px-4 py-2.5">
              <span className="text-xs uppercase tracking-widest text-stone-400">
                Active Load
              </span>
              <span
                className={`font-mono text-lg font-bold ${
                  voltage === 12 ? 'text-emerald-400' : 'text-amber-300'
                }`}
                data-testid="circuit-voltage"
              >
                {voltage}V / 12V
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(['A', 'B', 'C', 'D'] as BreakerId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`breaker-${id}`}
                  onClick={() => {
                    audioEngine.playUiClick();
                    setSwitches((prev) => ({ ...prev, [id]: !prev[id] }));
                  }}
                  className={`cursor-pointer border px-4 py-3 text-left transition ${
                    switches[id]
                      ? 'border-emerald-600 bg-emerald-950/40 text-emerald-100'
                      : 'border-stone-700 bg-[#0b0c0e] text-stone-400 hover:border-stone-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Rail {id}</span>
                    <span className="font-mono text-xs">+{BREAKER_VOLTAGES[id]}V</span>
                  </div>
                  <span className="mt-1 block text-[11px] uppercase tracking-wider">
                    {switches[id] ? 'ENGAGED' : 'OFF'}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setSwitches({ A: false, B: false, C: false, D: false });
                  setFeedback(null);
                }}
                data-testid="puzzle-reset"
                className="cursor-pointer text-xs uppercase tracking-widest text-stone-400 hover:text-white"
              >
                Reset Breakers
              </button>
              <button
                type="button"
                onClick={handleCircuitSubmit}
                data-testid="circuit-submit"
                className="cursor-pointer border border-[#8b1e24] bg-[#8b1e24]/40 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#8b1e24]/60"
              >
                Engage Relay
              </button>
            </div>
          </div>
        )}

        {/* Puzzle 4: Symbol Sequence */}
        {activePuzzle === 'symbol_sequence' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-center gap-3 border border-stone-800 bg-black/60 py-3">
              {[0, 1, 2, 3].map((slot) => {
                const sym = SYMBOL_OPTIONS.find((s) => s.id === symbolSeq[slot]);
                return (
                  <div
                    key={slot}
                    className="flex h-12 w-12 items-center justify-center border border-stone-700 bg-[#0b0c0e] text-xl text-stone-200"
                  >
                    {sym ? sym.glyph : '·'}
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {SYMBOL_OPTIONS.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  data-testid={`symbol-${sym.id}`}
                  onClick={() => handleSymbolClick(sym.id)}
                  className="flex cursor-pointer flex-col items-center border border-stone-700 bg-[#0b0c0e] py-3 text-stone-200 hover:border-[#b91c1c]"
                >
                  <span className="text-2xl">{sym.glyph}</span>
                  <span className="mt-1 text-[11px] uppercase tracking-wider text-stone-400">
                    {sym.label}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setSymbolSeq([]);
                setFeedback(null);
              }}
              data-testid="puzzle-reset"
              className="cursor-pointer text-xs uppercase tracking-widest text-stone-400 hover:text-white"
            >
              Clear Sequence
            </button>
          </div>
        )}

        {/* Puzzle 5: Final Escape Mechanism */}
        {activePuzzle === 'final_escape' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between border border-stone-800 bg-black/50 px-4 py-2 text-xs">
              <span className="uppercase tracking-wider text-stone-400">Iron Gate Lever</span>
              <span
                className={
                  hasInventoryItem('escape_relic') ? 'text-emerald-400' : 'text-red-400'
                }
              >
                {hasInventoryItem('escape_relic') ? 'INSTALLED' : 'NOT FOUND'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {dials.map((val, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center border border-stone-700 bg-[#0b0c0e] p-3"
                >
                  <span className="text-[10px] uppercase tracking-widest text-stone-500">
                    Tumbler {idx + 1}
                  </span>
                  <span
                    className="my-2 font-mono text-2xl font-bold text-stone-100"
                    data-testid={`tumbler-val-${idx}`}
                  >
                    {val}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      data-testid={`tumbler-dec-${idx}`}
                      onClick={() => {
                        audioEngine.playUiClick();
                        setDials((prev) => {
                          const copy: [number, number, number] = [...prev] as [
                            number,
                            number,
                            number,
                          ];
                          copy[idx] = (copy[idx] + 9) % 10;
                          return copy;
                        });
                      }}
                      className="cursor-pointer border border-stone-700 px-2.5 py-1 text-xs hover:border-stone-500"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      data-testid={`tumbler-inc-${idx}`}
                      onClick={() => {
                        audioEngine.playUiClick();
                        setDials((prev) => {
                          const copy: [number, number, number] = [...prev] as [
                            number,
                            number,
                            number,
                          ];
                          copy[idx] = (copy[idx] + 1) % 10;
                          return copy;
                        });
                      }}
                      className="cursor-pointer border border-stone-700 px-2.5 py-1 text-xs hover:border-stone-500"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setDials([0, 0, 0]);
                  setFeedback(null);
                }}
                data-testid="puzzle-reset"
                className="cursor-pointer text-xs uppercase tracking-widest text-stone-400 hover:text-white"
              >
                Reset Dials
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                data-testid="final-escape-submit"
                className="cursor-pointer border border-[#8b1e24] bg-[#8b1e24]/40 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#8b1e24]/60"
              >
                Pull Lever &amp; Unseal Gate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
