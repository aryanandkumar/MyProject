import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { MainMenu } from '../../src/components/ui/MainMenu';
import { useGameStore } from '../../src/systems/progression/gameStore';

describe('MainMenu', () => {
  beforeEach(() => {
    localStorage.clear();
    useGameStore.getState().returnToMenu();
    useGameStore.setState({ hasSave: false, menuModal: 'none' });
  });

  it('renders required menu items and disables Continue when no save exists', () => {
    render(<MainMenu />);
    expect(screen.getByTestId('menu-play')).toBeEnabled();
    expect(screen.getByTestId('menu-continue')).toBeDisabled();
    expect(screen.getByTestId('menu-new-game')).toBeEnabled();
    expect(screen.getByTestId('menu-settings')).toBeEnabled();
    expect(screen.getByTestId('menu-how-to-play')).toBeEnabled();
    expect(screen.getByTestId('menu-credits')).toBeEnabled();
  });

  it('starts gameplay only when Play or New Game is explicitly clicked', () => {
    render(<MainMenu />);
    expect(useGameStore.getState().phase).toBe('menu');

    fireEvent.click(screen.getByTestId('menu-new-game'));
    expect(useGameStore.getState().phase).toBe('playing');
  });

  it('opens Settings modal when Settings button is clicked', () => {
    render(<MainMenu />);
    fireEvent.click(screen.getByTestId('menu-settings'));
    expect(useGameStore.getState().menuModal).toBe('settings');
  });
});
