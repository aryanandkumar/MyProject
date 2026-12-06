# HORROR ESCAPE: THE LAST EXIT

A browser-based 3D first-person psychological horror escape game built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **Tailwind CSS**, **Zustand**, and the **Web Audio API**.

All 3D architectural textures and atmospheric sound effects are procedurally generated in-browser with deterministic fallbacks—there are no external asset dependencies that can break at runtime.

---

## Features

- **Cinematic Main Menu**: Live 3D mansion backdrop with slow orbital camera, Play, Continue, New Game, Settings, How to Play, Credits, and full keyboard navigation.
- **6 Interconnected Mansion Areas**:
  1. **Entrance Hall** — Safe starting tutorial area, Brass Mansion Key, Torn Diary Page #1.
  2. **Main Corridor** — Flickering lights, connecting wings, and The Watcher's main patrol loop.
  3. **Library** — Chronicle Book Arrangement puzzle revealing the Laboratory Access Card.
  4. **Storage Room** — Spare Lithium Battery Cell and the 12V Electrical Circuit Breaker puzzle.
  5. **Underground Laboratory** — Sloped descent ramp, containment tubes, and the Rune Symbol Sequence terminal.
  6. **Basement & Secret Exit** — Iron Gate Lever, Boiler Ledger clue, Final Escape Tumbler Mechanism, and the Secret Exit Tunnel.
- **5 Clue-Backed Puzzles**: Every puzzle has discoverable in-world notes, clear feedback, validation, and reset support.
- **The Watcher (7-State Enemy AI)**: `idle`, `patrol`, `suspicious`, `investigating`, `searching`, `chasing`, and `returning`, with wall-occluded line-of-sight raycasting, sound awareness (sprinting vs. crouching vs. door creaks), and waypoint navigation.
- **Procedural Horror Audio**: Web Audio API ambience, footsteps, door creaks, locked rattles, distant thuds/whispers, Watcher alert stings, heartbeat, and chase pulse—strictly gated until user gesture with Master/Music/SFX volume controls and Mute.
- **Save & Progression System**: Schema-versioned `localStorage` autosave checkpoints and manual Pause Menu saving, strict untrusted-data validation, and corrupted-save recovery.
- **Desktop & Mobile Support**: Pointer-lock mouse look + keyboard controls on desktop, plus responsive virtual joystick, drag-to-look surface, and contextual touch buttons on mobile/tablet devices.
- **Performance & Accessibility**: Low/Medium/High graphics presets, brightness slider, look sensitivity slider, reduced-motion mode, fullscreen toggle, and clean GPU/audio resource disposal.

---

## Controls

### Desktop
| Key | Action |
| --- | --- |
| `W / A / S / D` | Move forward, back, strafe left & right |
| `Click + Drag` or `Arrow Keys` | Look & turn camera (cursor remains visible) |
| `Shift` | Sprint (consumes stamina, louder footsteps) |
| `C` | Toggle Crouch (quieter movement) |
| `E` (or click prompt) | Interact / Open doors / Read notes / Puzzles |
| `F` | Toggle Flashlight |
| `I` or `Tab` | Open / Close Inventory & Clues |
| `Esc` | Close active modal or Pause Game |

### Mobile / Tablet
- **Left Virtual Joystick**: Move
- **Right Screen Drag**: Look around
- **On-Screen Buttons**: `Interact` (contextual), `Light`, `Sprint`, `Crouch`, `Bag [I]`, `Pause`

---

## Project Structure

```text
├── public/icons/                 # SVG favicon
├── src/
│   ├── config/gameConfig.ts      # Centralized tunable gameplay & graphics constants
│   ├── types/game.ts             # Shared TypeScript interfaces
│   ├── components/
│   │   ├── GameCanvas.tsx        # R3F Canvas, WebGL ErrorBoundary, brightness filter
│   │   └── ui/                   # MainMenu, Settings, HowToPlay, Credits, HUD, Inventory, Puzzles, Pause, GameOver, Victory, MobileControls
│   ├── game/
│   │   ├── player/               # movementLogic.ts (pure physics/AABB), FirstPersonController.tsx
│   │   ├── enemy/                # WatcherAI.ts (7-state FSM & LOS), WatcherEntity.tsx
│   │   ├── environment/          # MansionData.ts, MansionLevel.tsx, MansionDoors.tsx, ProceduralTextures.ts, DustParticles.tsx, FlickeringLight.tsx
│   │   ├── interaction/          # InteractionDetector.ts, WorldInteractables.ts
│   │   └── puzzles/              # PuzzleEngine.ts
│   ├── systems/
│   │   ├── audio/                # AudioEngine.ts, HorrorDirector.tsx
│   │   ├── progression/          # gameStore.ts (Zustand state)
│   │   ├── save/                 # SaveManager.ts (versioned + validated persistence)
│   │   └── settings/             # settingsStore.ts
│   ├── styles/index.css          # Tailwind v4 + custom animations + reduced-motion rules
│   └── utils/storage.ts          # Safe localStorage helpers
└── tests/
    ├── unit/                     # Vitest + React Testing Library unit/component suites
    └── e2e/                      # Playwright browser tests (Desktop & Mobile Chrome)
```

---

## Extending the Game

- **Add a new area or door**: Add wall AABBs to `MANSION_STATIC_COLLIDERS` and door specs to `MANSION_DOORS` in `src/game/environment/MansionData.ts`, update `getAreaAtPosition`, and add matching geometry in `src/game/environment/MansionLevel.tsx`.
- **Add a new item or note**: Append an entry to `WORLD_PICKUPS` in `src/game/interaction/WorldInteractables.ts`. Unique quest items automatically prevent duplicates.
- **Add a new puzzle**: Add its `PuzzleId` to `src/types/game.ts`, register metadata and pure validation logic in `src/game/puzzles/PuzzleEngine.ts`, and add its UI section in `src/components/ui/PuzzleModal.tsx`.
- **Adjust difficulty or enemy patrol**: Tune speeds, ranges, and waypoints in `src/config/gameConfig.ts` and `src/game/enemy/WatcherAI.ts`.

---

## Installation & Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Typecheck
npm run lint

# Run unit & component tests (Vitest)
npm test

# Run browser E2E tests (Playwright)
npm run test:e2e
```

---

## Production Build & Deployment

```bash
npm run build
npm run preview
```

The production build outputs static assets to `dist/`, ready to deploy on any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, or Nginx). No backend service is required.
