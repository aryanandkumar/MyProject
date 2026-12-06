# Changelog

All notable changes to **HORROR ESCAPE: THE LAST EXIT** will be documented in this file.

## [1.1.0] - Visibility, Minimap, Visible Cursor & HUD Upgrade
- Stopped local preview server so nothing runs on `127.0.0.1:4173`.
- Removed pointer-lock cursor hiding on desktop/laptop; added click-and-drag mouse look plus Arrow key camera turning while keeping the cursor visible at all times.
- Added live 2D Manor Floorplan Minimap (`MansionMinimap.tsx`) with color-coded doorways and player facing indicator.
- Upgraded lighting, fog readability, doorway guide beacons, pickup light shafts, carpet cross-paths, and flashlight intensity/distance (`decay: 1.1`) for clear visibility across all 6 rooms.
- Added always-visible `Exit Game` button and clickable `[E]` interaction prompt in `GameHUD.tsx`.

## [1.0.0] - Milestone 7 (Verified Production Release)
- Completed full end-to-end playthrough verification in Playwright (Entrance Hall key pickup -> Corridor transition, Basement Final Escape -> Victory Screen) with zero console or page errors.
- Verified production bundle (`tsc -b && vite build`) and all 32 unit/component tests + 7 E2E specs.
- Authored complete `README.md` covering controls, architecture, extensibility, testing, and deployment.

## [0.6.0] - Milestone 6 (Verified)
- Implemented schema-versioned `SaveManager.ts`, autosave checkpoints, manual save in Pause Menu, Continue game hydration, and corrupted-save recovery.

## [0.5.0] - Milestone 5 (Verified)
- Expanded `AudioEngine.ts` with distant thuds, whispers, Watcher alert sting, heartbeat, and chase pulse, plus `HorrorDirector.tsx`.

## [0.4.0] - Milestone 4 (Verified)
- Implemented 7-state Watcher AI, LOS raycasting, sound awareness, 3D entity animations, and Game Over / Respawn flow.

## [0.3.0] - Milestone 3 (Verified)
- Implemented Inventory UI, 5 clue-backed puzzles, readable Torn Diary Pages, and Victory Screen.

## [0.2.0] - Milestone 2 (Verified)
- Built 6 interconnected mansion areas, animated doors, interaction detection, and flashlight battery drain.

## [0.1.0] - Milestone 1 (Verified)
- Initialized project, Main Menu with 3D backdrop, FPS controls, settings, and Pause Menu.
