import type { PuzzleId } from '../../types/game';

export interface PuzzleMeta {
  id: PuzzleId;
  title: string;
  objective: string;
  clueSummary: string;
}

export const PUZZLE_CATALOG: Record<PuzzleId, PuzzleMeta> = {
  entrance_door_key: {
    id: 'entrance_door_key',
    title: 'Locked Corridor Door',
    objective: 'Find the Brass Mansion Key in the Entrance Hall to unlock the north oak door.',
    clueSummary: 'Check the ornate reception table on the east side of the Entrance Hall.',
  },
  library_books: {
    id: 'library_books',
    title: 'Chronicle of Blackwood',
    objective: 'Arrange the four ancient volumes from earliest to final era to open the secret shelf.',
    clueSummary: 'Torn Diary Page #2: "Dawn (Crimson) -> Eclipse (Obsidian) -> Decay (Emerald) -> Ashes (Ivory)."',
  },
  electrical_circuit: {
    id: 'electrical_circuit',
    title: 'Sub-Level Power Breaker',
    objective: 'Engage the breaker switches to deliver exactly 12V to the Laboratory Security Door.',
    clueSummary: 'Storage Maintenance Note: "Engage Rails A (+6V), B (+4V), and C (+2V). Leave Aux D (+8V) isolated."',
  },
  symbol_sequence: {
    id: 'symbol_sequence',
    title: 'Containment Override Sequence',
    objective: 'Enter the 4-rune containment override code to unseal the Basement Blast Door.',
    clueSummary: 'Lab Research Log: "Observe the containment sequence: Moon -> Eye -> Key -> Crown."',
  },
  final_escape: {
    id: 'final_escape',
    title: 'The Last Exit Seal',
    objective: 'Insert the Iron Gate Lever and align the three pressure tumblers to unseal the Secret Exit.',
    clueSummary: 'Basement Boiler Ledger: "Tumbler alignment stamped on Boiler 3: 3 - 1 - 4."',
  },
};

export interface BookOption {
  id: 'crimson' | 'obsidian' | 'emerald' | 'ivory';
  title: string;
  color: string;
}

export const LIBRARY_BOOK_OPTIONS: readonly BookOption[] = [
  { id: 'emerald', title: 'Age of Decay', color: '#2b5941' },
  { id: 'ivory', title: 'Book of Ashes', color: '#a89f8d' },
  { id: 'crimson', title: 'First Dawn', color: '#7a2026' },
  { id: 'obsidian', title: 'Night of Eclipse', color: '#24252b' },
];

export const LIBRARY_SOLUTION: readonly string[] = ['crimson', 'obsidian', 'emerald', 'ivory'];

export function validateLibraryBooks(order: readonly string[]): boolean {
  if (order.length !== LIBRARY_SOLUTION.length) return false;
  return LIBRARY_SOLUTION.every((val, idx) => order[idx] === val);
}

export type BreakerId = 'A' | 'B' | 'C' | 'D';

export const BREAKER_VOLTAGES: Record<BreakerId, number> = {
  A: 6,
  B: 4,
  C: 2,
  D: 8,
};

export function computeCircuitVoltage(switches: Record<BreakerId, boolean>): number {
  return (Object.keys(BREAKER_VOLTAGES) as BreakerId[]).reduce(
    (sum, id) => (switches[id] ? sum + BREAKER_VOLTAGES[id] : sum),
    0
  );
}

export function validateElectricalCircuit(switches: Record<BreakerId, boolean>): boolean {
  return (
    computeCircuitVoltage(switches) === 12 &&
    switches.A &&
    switches.B &&
    switches.C &&
    !switches.D
  );
}

export interface SymbolOption {
  id: 'eye' | 'moon' | 'key' | 'crown' | 'flame' | 'skull';
  label: string;
  glyph: string;
}

export const SYMBOL_OPTIONS: readonly SymbolOption[] = [
  { id: 'eye', label: 'Eye', glyph: '◉' },
  { id: 'moon', label: 'Moon', glyph: '☾' },
  { id: 'key', label: 'Key', glyph: '⚷' },
  { id: 'crown', label: 'Crown', glyph: '♛' },
  { id: 'flame', label: 'Flame', glyph: '🜂' },
  { id: 'skull', label: 'Skull', glyph: '☠' },
];

export const SYMBOL_SOLUTION: readonly string[] = ['moon', 'eye', 'key', 'crown'];

export function validateSymbolSequence(seq: readonly string[]): boolean {
  if (seq.length !== SYMBOL_SOLUTION.length) return false;
  return SYMBOL_SOLUTION.every((val, idx) => seq[idx] === val);
}

export const FINAL_TUMBLER_SOLUTION: readonly [number, number, number] = [3, 1, 4];

export function validateFinalEscape(
  dials: readonly [number, number, number],
  hasLever: boolean
): boolean {
  if (!hasLever) return false;
  return (
    dials[0] === FINAL_TUMBLER_SOLUTION[0] &&
    dials[1] === FINAL_TUMBLER_SOLUTION[1] &&
    dials[2] === FINAL_TUMBLER_SOLUTION[2]
  );
}
