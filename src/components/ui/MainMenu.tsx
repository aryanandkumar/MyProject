import { useEffect, useRef, useState } from 'react';
import { GAME_SUBTITLE, GAME_TITLE } from '../../config/gameConfig';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';

interface MenuAction {
  id: string;
  label: string;
  disabled?: boolean;
  hint?: string;
  onSelect: () => void;
}

export function MainMenu() {
  const hasSave = useGameStore((s) => s.hasSave);
  const menuModal = useGameStore((s) => s.menuModal);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueGame = useGameStore((s) => s.continueGame);
  const setMenuModal = useGameStore((s) => s.setMenuModal);

  const [focusedIdx, setFocusedIdx] = useState(0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const unlockAudio = () => {
    audioEngine.unlock();
    audioEngine.startAmbience('menu');
    audioEngine.playUiClick();
  };

  const actions: MenuAction[] = [
    {
      id: 'play',
      label: 'Play',
      onSelect: () => {
        unlockAudio();
        if (hasSave) {
          continueGame();
        } else {
          startNewGame();
        }
      },
    },
    {
      id: 'continue',
      label: 'Continue',
      disabled: !hasSave,
      hint: hasSave ? 'Resume saved progress' : 'No saved game',
      onSelect: () => {
        unlockAudio();
        continueGame();
      },
    },
    {
      id: 'new-game',
      label: 'New Game',
      onSelect: () => {
        unlockAudio();
        startNewGame();
      },
    },
    {
      id: 'settings',
      label: 'Settings',
      onSelect: () => {
        unlockAudio();
        setMenuModal('settings');
      },
    },
    {
      id: 'how-to-play',
      label: 'How to Play',
      onSelect: () => {
        unlockAudio();
        setMenuModal('howToPlay');
      },
    },
    {
      id: 'credits',
      label: 'Credits',
      onSelect: () => {
        unlockAudio();
        setMenuModal('credits');
      },
    },
  ];

  useEffect(() => {
    if (menuModal !== 'none') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIdx((prev) => {
          let next = (prev + 1) % actions.length;
          while (actions[next].disabled && next !== prev) {
            next = (next + 1) % actions.length;
          }
          buttonRefs.current[next]?.focus();
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIdx((prev) => {
          let next = (prev - 1 + actions.length) % actions.length;
          while (actions[next].disabled && next !== prev) {
            next = (next - 1 + actions.length) % actions.length;
          }
          buttonRefs.current[next]?.focus();
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuModal, actions.length]);

  useEffect(() => {
    if (menuModal === 'none') {
      buttonRefs.current[focusedIdx]?.focus();
    }
  }, [menuModal, focusedIdx]);

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between bg-gradient-to-r from-[#090b0e]/92 via-[#0b0d10]/65 to-transparent p-6 sm:p-12 md:p-16"
      role="main"
      aria-label="Main Menu"
    >
      {/* Subtle atmospheric top bar */}
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.28em] text-stone-300">
        <span>Blackwood Manor • 1987</span>
        <span className="hidden sm:inline text-stone-400">Use ↑/↓ &amp; Enter or Mouse</span>
      </div>

      {/* Logo & Menu Navigation */}
      <div className="my-auto max-w-lg animate-fade-in">
        <div className="mb-8 border-l-2 border-[#8b1e24] pl-5">
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-[#b91c1c] animate-horror-pulse">
            Psychological Horror Escape
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-[0.14em] text-stone-100 sm:text-5xl md:text-6xl animate-subtle-flicker">
            {GAME_TITLE}
          </h1>
          <p className="mt-1.5 text-lg font-light tracking-[0.42em] text-stone-400 sm:text-xl">
            {GAME_SUBTITLE}
          </p>
        </div>

        <nav aria-label="Primary menu" className="flex flex-col gap-2.5">
          {actions.map((action, idx) => (
            <button
              key={action.id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              disabled={action.disabled}
              data-testid={`menu-${action.id}`}
              onFocus={() => setFocusedIdx(idx)}
              onClick={action.onSelect}
              className={`group flex items-center justify-between border px-5 py-3 text-left transition-all duration-200 focus:outline-none ${
                action.disabled
                  ? 'cursor-not-allowed border-stone-800/50 bg-stone-950/40 text-stone-600'
                  : 'cursor-pointer border-stone-800/80 bg-[#141519]/75 text-stone-200 hover:border-[#8b1e24] hover:bg-[#1b1416]/90 hover:pl-7 focus:border-[#b91c1c] focus:bg-[#1b1416]/95 focus:pl-7'
              }`}
            >
              <span className="text-sm font-semibold uppercase tracking-[0.2em] sm:text-base">
                {action.label}
              </span>
              {action.hint ? (
                <span className="text-[11px] uppercase tracking-wider text-stone-500">
                  {action.hint}
                </span>
              ) : (
                <span className="text-xs text-[#8b1e24] opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                  ▸
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
        <span>Press Esc in-game to pause</span>
        <span>Best experienced with audio enabled</span>
      </div>
    </div>
  );
}
