import { useEffect } from 'react';
import { PLAYER_CONFIG } from '../../config/gameConfig';
import { executeInteraction } from '../../game/interaction/WorldInteractables';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';
import { MansionMinimap } from './MansionMinimap';

const AREA_LABELS: Record<string, string> = {
  entrance_hall: 'Entrance Hall',
  main_corridor: 'Main Corridor',
  library: 'Library',
  storage_room: 'Storage Room',
  underground_lab: 'Underground Laboratory',
  basement: 'Basement',
};

export function GameHUD() {
  const stamina = useGameStore((s) => s.stamina);
  const isCrouching = useGameStore((s) => s.isCrouching);
  const isFlashlightOn = useGameStore((s) => s.isFlashlightOn);
  const battery = useGameStore((s) => s.battery);
  const currentArea = useGameStore((s) => s.currentArea);
  const playerPosition = useGameStore((s) => s.playerPosition);
  const watcherState = useGameStore((s) => s.watcherState);
  const watcherDistance = useGameStore((s) => s.watcherDistance);
  const objectiveText = useGameStore((s) => s.objectiveText);
  const statusBanner = useGameStore((s) => s.statusBanner);
  const activePrompt = useGameStore((s) => s.activePrompt);
  const inventoryCount = useGameStore((s) => s.inventory.length);
  const touchModeEnabled = useGameStore((s) => s.touchModeEnabled);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const toggleInventory = useGameStore((s) => s.toggleInventory);
  const toggleFlashlight = useGameStore((s) => s.toggleFlashlight);
  const saveProgress = useGameStore((s) => s.saveProgress);
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const setStatusBanner = useGameStore((s) => s.setStatusBanner);

  const isChasing = watcherState === 'chasing';
  const isAlert =
    watcherState === 'suspicious' ||
    watcherState === 'investigating' ||
    watcherState === 'searching';
  const closePresence = watcherDistance < 14;

  useEffect(() => {
    if (!statusBanner) return;
    const timer = window.setTimeout(() => setStatusBanner(null), 5000);
    return () => window.clearTimeout(timer);
  }, [statusBanner, setStatusBanner]);

  const staminaPct = Math.round((stamina / PLAYER_CONFIG.maxStamina) * 100);
  const batteryPct = Math.round(battery);

  const handleExitGame = () => {
    audioEngine.playUiClick();
    saveProgress(true);
    returnToMenu();
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-5"
      data-testid="game-hud"
      data-player-pos={`${playerPosition.x.toFixed(2)},${playerPosition.z.toFixed(2)}`}
    >
      {/* Subtle atmospheric vignette */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-300"
        style={{
          background: isChasing
            ? 'radial-gradient(circle at center, transparent 45%, rgba(155, 22, 30, 0.65) 100%)'
            : isAlert && closePresence
              ? 'radial-gradient(circle at center, transparent 52%, rgba(110, 52, 18, 0.5) 100%)'
              : 'radial-gradient(circle at center, transparent 60%, rgba(7, 9, 12, 0.48) 100%)',
        }}
        data-testid="hud-vignette"
      />

      {/* Top row: Area / Objective + Minimap + Action Controls (Bag / Pause / Exit) */}
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <MansionMinimap />
          <div className="max-w-xs rounded-md border border-stone-700/80 border-l-4 border-l-[#dc2626] bg-[#0b0d10]/85 px-3.5 py-2.5 shadow-lg backdrop-blur-sm">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-400"
              data-testid="hud-area"
            >
              {AREA_LABELS[currentArea] ?? currentArea}
            </p>
            <p className="mt-1 text-xs leading-snug text-stone-100" data-testid="hud-objective">
              {objectiveText}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              toggleInventory();
            }}
            data-testid="hud-bag-btn"
            className="pointer-events-auto cursor-pointer rounded-md border border-stone-600 bg-[#12151a]/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-stone-100 shadow hover:border-amber-500 hover:bg-[#1b1f26]"
          >
            Bag [I] ({inventoryCount})
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playUiClick();
              pauseGame();
            }}
            data-testid="hud-pause-btn"
            className="pointer-events-auto cursor-pointer rounded-md border border-stone-600 bg-[#12151a]/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-stone-100 shadow hover:border-stone-400 hover:bg-[#1b1f26]"
          >
            Pause [Esc]
          </button>
          <button
            type="button"
            onClick={handleExitGame}
            data-testid="hud-exit-btn"
            className="pointer-events-auto cursor-pointer rounded-md border border-[#9e232a] bg-[#6e171c]/85 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow hover:bg-[#9e232a]"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Center Reticle + Status Banner + Clickable Interaction Prompt */}
      <div className="relative flex flex-col items-center justify-center gap-3">
        {statusBanner && (
          <div
            className="max-w-md rounded-md border border-amber-600/60 bg-[#0d1014]/92 px-4 py-2 text-center text-xs font-medium tracking-wide text-stone-100 shadow-lg animate-fade-in"
            data-testid="hud-banner"
          >
            {statusBanner}
          </div>
        )}

        {/* Crisp center reticle */}
        <div className="h-2 w-2 rounded-full border border-white/80 bg-white/60 shadow-[0_0_8px_rgba(255,255,255,0.6)]" />

        {activePrompt && (
          <button
            type="button"
            onClick={() => executeInteraction(activePrompt.id)}
            className="pointer-events-auto cursor-pointer rounded-md border border-amber-500/80 bg-[#101318]/92 px-4 py-2 text-xs font-semibold tracking-wider text-amber-100 shadow-lg transition hover:border-amber-300 hover:bg-[#1c2129]"
            data-testid="hud-interact-prompt"
          >
            {activePrompt.text}
          </button>
        )}
      </div>

      {/* Bottom row: Stamina + Controls Guide + Flashlight */}
      <div className="relative flex items-end justify-between gap-4">
        <div className="w-48 space-y-1.5 rounded-md border border-stone-700/80 bg-[#0b0d10]/85 px-3.5 py-2.5 shadow-lg backdrop-blur-sm">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-300">
            <span>Stamina</span>
            <span data-testid="hud-posture" className={isCrouching ? 'text-amber-300' : 'text-stone-200'}>
              {isCrouching ? 'Crouched' : 'Standing'}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-xs bg-stone-800">
            <div
              className={`h-full transition-[width] duration-100 ${
                staminaPct < 25 ? 'bg-red-500' : 'bg-stone-200'
              }`}
              style={{ width: `${staminaPct}%` }}
              data-testid="hud-stamina-bar"
            />
          </div>
        </div>

        {!touchModeEnabled && (
          <div className="hidden lg:flex items-center gap-3 rounded-md border border-stone-700/70 bg-[#0b0d10]/80 px-4 py-2 text-[11px] text-stone-300 backdrop-blur-sm">
            <span><strong className="text-stone-100">WASD</strong> Move</span>
            <span className="text-stone-600">•</span>
            <span><strong className="text-stone-100">Drag / Arrows</strong> Look</span>
            <span className="text-stone-600">•</span>
            <span><strong className="text-stone-100">E</strong> Interact</span>
            <span className="text-stone-600">•</span>
            <span><strong className="text-stone-100">F</strong> Light</span>
            <span className="text-stone-600">•</span>
            <span><strong className="text-stone-100">C</strong> Crouch</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            toggleFlashlight();
            audioEngine.playFlashlightToggle();
          }}
          className="pointer-events-auto w-40 cursor-pointer rounded-md border border-stone-700/80 bg-[#0b0d10]/85 px-3.5 py-2.5 text-right shadow-lg backdrop-blur-sm hover:border-amber-500/70"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-300">
            Flashlight [F]:{' '}
            <span
              className={isFlashlightOn ? 'text-amber-300' : 'text-stone-400'}
              data-testid="hud-flashlight-state"
            >
              {isFlashlightOn ? 'ON' : 'OFF'}
            </span>
          </p>
          <div className="mt-1.5 flex items-center justify-end gap-2">
            <div className="h-2 w-20 overflow-hidden rounded-xs bg-stone-800">
              <div
                className={`h-full ${batteryPct < 20 ? 'bg-red-500' : 'bg-amber-400'}`}
                style={{ width: `${batteryPct}%` }}
              />
            </div>
            <span className="font-mono text-xs font-semibold text-stone-100" data-testid="hud-battery">
              {batteryPct}%
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
