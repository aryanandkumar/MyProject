# HORROR ESCAPE: THE LAST EXIT — Architecture & Implementation Plan

## Vision & Design Pillars
A self-contained, production-quality 3D first-person psychological horror escape game built with React, TypeScript, Three.js / React Three Fiber, Tailwind CSS, Zustand, and Web Audio API. All textures and audio are procedurally generated with deterministic fallbacks so zero external asset URLs can ever break.

## Visual Identity
- Deep black (`#070709`), dark charcoal (`#141519`), muted aged wood (`#3b2b22`), desaturated moss/slate (`#232c26`), subtle blood-crimson accents (`#8b1e24` / `#b91c1c`).
- Minimal diegetic-leaning HUD, atmospheric exponential fog, flickering warm/cold sconce lights, volumetric dust motes, dynamic flashlight cone.

## Folder Structure
- `src/config/` — Centralized gameplay constants, level coordinates, puzzle definitions, graphics presets (`low`, `medium`, `high`).
- `src/types/` — Shared TypeScript interfaces for game state, player, doors, interactables, inventory, puzzles, enemy AI, saves, and settings.
- `src/systems/` — Non-React core systems:
  - `audio/` (`AudioEngine.ts`) — Procedural Web Audio synthesizer (ambience, footsteps, doors, chimes, heartbeats, chase pulse) with autoplay gating and per-channel gain.
  - `settings/` (`settingsStore.ts`) — Validated settings store persisted safely to `localStorage`.
  - `progression/` (`gameStore.ts`) — Game phase, player state, inventory, puzzle states, objectives, checkpoints, enemy telemetry.
  - `save/` (`SaveManager.ts`) — Schema-versioned save/load, corrupted-save recovery, unavailable storage handling.
- `src/game/` — 3D R3F components & simulation logic:
  - `player/` (`movementLogic.ts`, `FirstPersonController.tsx`) — Pure physics/AABB collision + R3F pointer-lock & mobile controller.
  - `environment/` (`ProceduralTextures.ts`, `MansionData.ts`, `EntranceHall.tsx`, `MansionLevel.tsx`, `MenuBackdropScene.tsx`, `DustParticles.tsx`, `FlickeringLight.tsx`)
  - `interaction/` (`InteractionSystem.tsx`) — Raycast/proximity interactable detection.
  - `inventory/` (`InventoryItems.ts`) — Item catalog & quest-item uniqueness rules.
  - `puzzles/` (`PuzzleEngine.ts`, puzzle modals/3D handlers) — 5 interconnected puzzles.
  - `enemy/` (`WatcherAI.ts`, `WatcherEntity.tsx`) — 7-state finite state machine (`idle`, `patrol`, `suspicious`, `investigating`, `searching`, `chasing`, `returning`) with LOS raycasting & sound awareness.
- `src/components/ui/` — MainMenu, SettingsModal, HowToPlayModal, CreditsModal, PauseMenu, HUD, InventoryDrawer, InspectModal, PuzzleOverlays, MobileControls, GameOverScreen, VictoryScreen.
- `tests/` — Vitest unit tests (`tests/unit/`) and Playwright E2E tests (`tests/e2e/`).

## Milestones
1. **Milestone 1**: Project setup, Main Menu (cinematic 3D mansion backdrop, keyboard nav, sub-modals, audio unlock), Entrance Hall 3D room, FPS movement (WASD, sprint, crouch, gravity, wall collision, pointer-lock + mobile hook), Pause menu, Unit + E2E tests.
2. **Milestone 2**: Complete 6-area connected Mansion layout (Entrance Hall, Main Corridor, Library, Storage Room, Underground Laboratory, Basement/Secret Exit), AABB collision system, interactive swinging/locked doors, dynamic Flashlight with battery drain & toggle (`F`).
3. **Milestone 3**: Inventory system (add/remove/inspect/unique quest items), 5-puzzle architecture (Key & Locked Door, Library Book Arrangement, Electrical Circuit Breaker, Hidden Symbol Sequence, Final Escape Mechanism), objective tracker.
4. **Milestone 4**: Enemy AI ("THE WATCHER") with 7 states, patrol waypoints, wall-occluded LOS, sound detection, procedural 3D Watcher mesh + animations, detection tension vignette, game-over / checkpoint respawn.
5. **Milestone 5**: Full Web Audio horror soundscape (ambience, footsteps, creaking doors, Watcher breathing/chase music, puzzle chimes), scripted atmospheric horror events (flickering blackout, distant footsteps, whispers), UI polish.
6. **Milestone 6**: Versioned Save/Load system (Continue, New Game, autosave checkpoints, corrupted-save recovery), full Mobile touch controls (virtual joystick, touch-look, action buttons), adaptive graphics optimization & disposal.
7. **Milestone 7**: End-to-end playthrough verification in Playwright (desktop + mobile), console error sweep, production build, comprehensive README.
