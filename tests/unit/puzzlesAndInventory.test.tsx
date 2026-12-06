import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { InventoryModal } from '../../src/components/ui/InventoryModal';
import { PuzzleModal } from '../../src/components/ui/PuzzleModal';
import {
  computeCircuitVoltage,
  validateElectricalCircuit,
  validateFinalEscape,
  validateLibraryBooks,
  validateSymbolSequence,
} from '../../src/game/puzzles/PuzzleEngine';
import { useGameStore } from '../../src/systems/progression/gameStore';

describe('PuzzleEngine & Inventory', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame();
  });

  it('validates all puzzle solutions accurately', () => {
    expect(validateLibraryBooks(['crimson', 'obsidian', 'emerald', 'ivory'])).toBe(true);
    expect(validateLibraryBooks(['emerald', 'crimson', 'obsidian', 'ivory'])).toBe(false);

    expect(computeCircuitVoltage({ A: true, B: true, C: true, D: false })).toBe(12);
    expect(validateElectricalCircuit({ A: true, B: true, C: true, D: false })).toBe(true);
    expect(validateElectricalCircuit({ A: false, B: true, C: false, D: true })).toBe(false);

    expect(validateSymbolSequence(['moon', 'eye', 'key', 'crown'])).toBe(true);
    expect(validateSymbolSequence(['eye', 'moon', 'key', 'crown'])).toBe(false);

    expect(validateFinalEscape([3, 1, 4], true)).toBe(true);
    expect(validateFinalEscape([3, 1, 4], false)).toBe(false);
    expect(validateFinalEscape([1, 2, 3], true)).toBe(false);
  });

  it('prevents duplicate unique quest items and allows consuming battery cells', () => {
    const store = useGameStore.getState();
    const first = store.collectItem('k1', {
      id: 'mansion_key',
      name: 'Brass Mansion Key',
      description: 'Key',
      category: 'key',
      unique: true,
    });
    const dup = store.collectItem('k2', {
      id: 'mansion_key',
      name: 'Brass Mansion Key',
      description: 'Key',
      category: 'key',
      unique: true,
    });
    expect(first).toBe(true);
    expect(dup).toBe(false);

    store.drainBattery(50);
    store.collectItem('b1', {
      id: 'battery_cell',
      name: 'Lithium Battery Cell',
      description: 'Cell',
      category: 'consumable',
      unique: false,
    });

    render(<InventoryModal />);
    fireEvent.click(screen.getByTestId('inv-item-battery_cell'));
    fireEvent.click(screen.getByTestId('inv-use-battery'));
    expect(useGameStore.getState().battery).toBeGreaterThan(90);
  });

  it('solves Library Books, Electrical Circuit, Symbol Sequence, and Final Escape UIs', () => {
    // 1. Library Books
    useGameStore.getState().openPuzzle('library_books');
    const { rerender } = render(<PuzzleModal />);
    fireEvent.click(screen.getByTestId('book-crimson'));
    fireEvent.click(screen.getByTestId('book-obsidian'));
    fireEvent.click(screen.getByTestId('book-emerald'));
    fireEvent.click(screen.getByTestId('book-ivory'));
    expect(useGameStore.getState().completedPuzzles).toContain('library_books');
    expect(useGameStore.getState().hasInventoryItem('lab_card')).toBe(true);

    // 2. Electrical Circuit
    act(() => {
      useGameStore.getState().openPuzzle('electrical_circuit');
    });
    rerender(<PuzzleModal />);
    fireEvent.click(screen.getByTestId('breaker-A'));
    fireEvent.click(screen.getByTestId('breaker-B'));
    fireEvent.click(screen.getByTestId('breaker-C'));
    expect(screen.getByTestId('circuit-voltage')).toHaveTextContent('12V / 12V');
    fireEvent.click(screen.getByTestId('circuit-submit'));
    expect(useGameStore.getState().completedPuzzles).toContain('electrical_circuit');

    // 3. Symbol Sequence
    act(() => {
      useGameStore.getState().openPuzzle('symbol_sequence');
    });
    rerender(<PuzzleModal />);
    fireEvent.click(screen.getByTestId('symbol-moon'));
    fireEvent.click(screen.getByTestId('symbol-eye'));
    fireEvent.click(screen.getByTestId('symbol-key'));
    fireEvent.click(screen.getByTestId('symbol-crown'));
    expect(useGameStore.getState().completedPuzzles).toContain('symbol_sequence');
    expect(useGameStore.getState().unlockedDoorIds).toContain('door_lab_basement');

    // 4. Final Escape
    act(() => {
      useGameStore.getState().collectItem('pickup_escape_relic', {
        id: 'escape_relic',
        name: 'Iron Gate Lever',
        description: 'Lever',
        category: 'quest',
        unique: true,
      });
      useGameStore.getState().openPuzzle('final_escape');
    });
    rerender(<PuzzleModal />);
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByTestId('tumbler-inc-0'));
    fireEvent.click(screen.getByTestId('tumbler-inc-1'));
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByTestId('tumbler-inc-2'));
    fireEvent.click(screen.getByTestId('final-escape-submit'));
    expect(useGameStore.getState().completedPuzzles).toContain('final_escape');
    expect(useGameStore.getState().unlockedDoorIds).toContain('door_basement_exit');
  });
});
