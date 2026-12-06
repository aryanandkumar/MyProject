import { Component, type ErrorInfo, type ReactNode, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { GRAPHICS_PRESETS, PLAYER_CONFIG } from '../config/gameConfig';
import { MansionLevel } from '../game/environment/MansionLevel';
import { MenuBackdropScene } from '../game/environment/MenuBackdropScene';
import {
  FirstPersonController,
  type TouchLookDelta,
} from '../game/player/FirstPersonController';
import { useGameStore } from '../systems/progression/gameStore';
import { useSettingsStore } from '../systems/settings/settingsStore';
import { GameHUD } from './ui/GameHUD';
import { MobileControls } from './ui/MobileControls';

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Prevent unhandled React tree crash if WebGL context cannot initialize
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#0b0d10] p-6 text-center text-sm text-stone-300">
          3D Viewport unavailable on this device/browser context.
        </div>
      );
    }
    return this.props.children;
  }
}

export function GameCanvas() {
  const phase = useGameStore((s) => s.phase);
  const touchModeEnabled = useGameStore((s) => s.touchModeEnabled);
  const setTouchModeEnabled = useGameStore((s) => s.setTouchModeEnabled);

  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const brightness = useSettingsStore((s) => s.brightness);
  const preset = GRAPHICS_PRESETS[graphicsQuality];

  const containerRef = useRef<HTMLDivElement>(null);
  const touchInputRef = useRef({ moveX: 0, moveY: 0, sprint: false, crouch: false });
  const touchLookRef = useRef<TouchLookDelta>({ dx: 0, dy: 0 });

  useEffect(() => {
    const checkTouch = () => {
      const isTouch =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 768;
      setTouchModeEnabled(isTouch);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, [setTouchModeEnabled]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-[#0b0d10] ${
        phase === 'playing' && !touchModeEnabled ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      style={{ filter: `brightness(${brightness})` }}
      data-testid="game-viewport"
    >
      <WebGLErrorBoundary>
        <Canvas
          shadows={preset.shadows}
          dpr={preset.dpr}
          camera={{ fov: PLAYER_CONFIG.fov, near: 0.1, far: 85, position: [0, 1.68, 5.4] }}
        >
          {phase === 'menu' ? (
            <MenuBackdropScene />
          ) : (
            <>
              <MansionLevel />
              <FirstPersonController
                touchInputRef={touchInputRef}
                touchLookRef={touchLookRef}
              />
            </>
          )}
        </Canvas>
      </WebGLErrorBoundary>

      {phase === 'playing' && (
        <>
          <GameHUD />
          {touchModeEnabled && (
            <MobileControls
              touchInputRef={touchInputRef}
              touchLookRef={touchLookRef}
            />
          )}
        </>
      )}
    </div>
  );
}
