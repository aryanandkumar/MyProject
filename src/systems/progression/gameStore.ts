import { create } from 'zustand';
import { FLASHLIGHT_CONFIG, PLAYER_CONFIG, SPAWN_POINT } from '../../config/gameConfig';
import type {
  AreaId,
  EnemyState,
  GamePhase,
  InventoryItem,
  MenuModal,
  PuzzleId,
  Vec3,
} from '../../types/game';
import { clearSaveData, loadSaveData, writeSaveData } from '../save/SaveManager';

export interface ActivePrompt {
  id: string;
  text: string;
}

export interface ReadableNote {
  id: string;
  title: string;
  body: string;
}

export interface GameStoreState {
  phase: GamePhase;
  menuModal: MenuModal;
  hasSave: boolean;
  pointerLocked: boolean;
  stamina: number;
  playerIsMoving: boolean;
  isSprinting: boolean;
  isCrouching: boolean;
  isFlashlightOn: boolean;
  battery: number;
  currentArea: AreaId;
  playerPosition: Vec3;
  playerYaw: number;
  objectiveText: string;
  statusBanner: string | null;
  runId: number;
  elapsedSeconds: number;
  touchModeEnabled: boolean;

  // Enemy AI & Checkpoint telemetry
  watcherState: EnemyState;
  watcherDistance: number;
  recentNoisePos: Vec3 | null;
  checkpointPos: Vec3;
  respawnNonce: number;

  // Doors, inventory, puzzles, notes
  openDoorIds: string[];
  unlockedDoorIds: string[];
  collectedWorldItems: string[];
  inventory: InventoryItem[];
  completedPuzzles: PuzzleId[];
  activePrompt: ActivePrompt | null;
  activePuzzle: PuzzleId | null;
  inventoryOpen: boolean;
  activeNote: ReadableNote | null;

  setMenuModal: (modal: MenuModal) => void;
  startNewGame: () => void;
  continueGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  returnToMenu: () => void;
  triggerVictory: () => void;
  triggerGameOver: () => void;
  respawnAtCheckpoint: () => void;
  updateWatcherTelemetry: (state: EnemyState, distance: number) => void;
  emitNoise: (pos: Vec3) => void;
  clearNoise: () => void;
  setPointerLocked: (locked: boolean) => void;
  setTouchModeEnabled: (enabled: boolean) => void;
  toggleFlashlight: () => void;
  drainBattery: (amount: number) => void;
  rechargeBattery: (amount: number) => void;
  addElapsedTime: (dt: number) => void;
  updatePlayerRuntime: (payload: {
    stamina: number;
    isMoving: boolean;
    isSprinting: boolean;
    isCrouching: boolean;
    position: Vec3;
    yaw: number;
    currentArea: AreaId;
  }) => void;
  setStatusBanner: (msg: string | null) => void;
  setObjectiveText: (text: string) => void;
  setActivePrompt: (prompt: ActivePrompt | null) => void;
  unlockDoor: (doorId: string) => void;
  toggleDoorOpen: (doorId: string) => void;
  collectItem: (worldId: string, item: Omit<InventoryItem, 'quantity'>) => boolean;
  consumeItem: (itemId: string) => boolean;
  hasInventoryItem: (itemId: string) => boolean;
  openPuzzle: (puzzleId: PuzzleId) => void;
  closePuzzle: () => void;
  markPuzzleComplete: (puzzleId: PuzzleId) => void;
  isPuzzleComplete: (puzzleId: PuzzleId) => boolean;
  toggleInventory: () => void;
  closeInventory: () => void;
  openNote: (note: ReadableNote) => void;
  closeNote: () => void;
  setCheckpoint: (pos: Vec3) => void;
  saveProgress: (silent?: boolean) => boolean;
  refreshHasSave: () => void;
}

function detectInitialSave(): boolean {
  return loadSaveData().status === 'ok';
}

function releasePointerLockIfActive(): void {
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try {
      document.exitPointerLock();
    } catch {
      // Ignore
    }
  }
}

const STARTING_FLASHLIGHT: InventoryItem = {
  id: 'flashlight',
  name: 'Heavy-Duty Flashlight',
  description: 'Press [F] to toggle beam. Keep spare battery cells on hand.',
  category: 'tool',
  unique: true,
  quantity: 1,
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  phase: 'menu',
  menuModal: 'none',
  hasSave: detectInitialSave(),
  pointerLocked: false,
  stamina: PLAYER_CONFIG.maxStamina,
  playerIsMoving: false,
  isSprinting: false,
  isCrouching: false,
  isFlashlightOn: true,
  battery: FLASHLIGHT_CONFIG.maxBattery,
  currentArea: 'entrance_hall',
  playerPosition: { ...SPAWN_POINT.position },
  playerYaw: SPAWN_POINT.yaw,
  objectiveText: 'Search the Entrance Hall for the Mansion Key to unlock the Main Corridor.',
  statusBanner: null,
  runId: 0,
  elapsedSeconds: 0,
  touchModeEnabled: false,

  watcherState: 'patrol',
  watcherDistance: 30,
  recentNoisePos: null,
  checkpointPos: { ...SPAWN_POINT.position },
  respawnNonce: 0,

  openDoorIds: [],
  unlockedDoorIds: ['door_corridor_library', 'door_corridor_storage'],
  collectedWorldItems: [],
  inventory: [{ ...STARTING_FLASHLIGHT }],
  completedPuzzles: [],
  activePrompt: null,
  activePuzzle: null,
  inventoryOpen: false,
  activeNote: null,

  setMenuModal: (modal) => set({ menuModal: modal }),

  startNewGame: () => {
    clearSaveData();
    set((state) => ({
      phase: 'playing',
      menuModal: 'none',
      hasSave: false,
      pointerLocked: false,
      stamina: PLAYER_CONFIG.maxStamina,
      playerIsMoving: false,
      isSprinting: false,
      isCrouching: false,
      isFlashlightOn: true,
      battery: FLASHLIGHT_CONFIG.maxBattery,
      currentArea: 'entrance_hall',
      playerPosition: { ...SPAWN_POINT.position },
      playerYaw: SPAWN_POINT.yaw,
      objectiveText: 'Search the Entrance Hall for the Mansion Key to unlock the Main Corridor.',
      statusBanner: 'You awaken in the cold Entrance Hall. Find a way out.',
      runId: state.runId + 1,
      elapsedSeconds: 0,
      watcherState: 'patrol',
      watcherDistance: 30,
      recentNoisePos: null,
      checkpointPos: { ...SPAWN_POINT.position },
      respawnNonce: 0,
      openDoorIds: [],
      unlockedDoorIds: ['door_corridor_library', 'door_corridor_storage'],
      collectedWorldItems: [],
      inventory: [{ ...STARTING_FLASHLIGHT }],
      completedPuzzles: [],
      activePrompt: null,
      activePuzzle: null,
      inventoryOpen: false,
      activeNote: null,
    }));
  },

  continueGame: () => {
    const res = loadSaveData();
    if (res.status === 'corrupted') {
      clearSaveData();
      set({
        hasSave: false,
        statusBanner: 'Saved file was corrupted and could not be loaded.',
      });
      return;
    }
    if (res.status !== 'ok') {
      set({ hasSave: false });
      return;
    }

    const d = res.data;
    set((state) => ({
      phase: 'playing',
      menuModal: 'none',
      pointerLocked: false,
      checkpointPos: d.checkpointPos,
      playerPosition: d.playerPosition,
      playerYaw: d.playerYaw,
      battery: d.battery,
      isFlashlightOn: d.battery > 0,
      elapsedSeconds: d.elapsedSeconds,
      unlockedDoorIds: d.unlockedDoorIds,
      openDoorIds: d.openDoorIds,
      collectedWorldItems: d.collectedWorldItems,
      inventory: d.inventory,
      completedPuzzles: d.completedPuzzles,
      objectiveText: d.objectiveText,
      watcherState: 'patrol',
      watcherDistance: 30,
      recentNoisePos: null,
      runId: state.runId + 1,
      statusBanner: 'Progress restored.',
      activePuzzle: null,
      inventoryOpen: false,
      activeNote: null,
    }));
  },

  pauseGame: () => {
    if (get().phase === 'playing') {
      releasePointerLockIfActive();
      set({
        phase: 'paused',
        pointerLocked: false,
        activePuzzle: null,
        inventoryOpen: false,
        activeNote: null,
      });
    }
  },

  resumeGame: () => {
    if (get().phase === 'paused') {
      set({ phase: 'playing' });
    }
  },

  returnToMenu: () => {
    releasePointerLockIfActive();
    set({
      phase: 'menu',
      menuModal: 'none',
      pointerLocked: false,
      statusBanner: null,
      activePrompt: null,
      activePuzzle: null,
      inventoryOpen: false,
      activeNote: null,
    });
  },

  triggerVictory: () => {
    releasePointerLockIfActive();
    set({
      phase: 'victory',
      pointerLocked: false,
      activePrompt: null,
      activePuzzle: null,
      inventoryOpen: false,
      activeNote: null,
    });
  },

  triggerGameOver: () => {
    releasePointerLockIfActive();
    set({
      phase: 'gameover',
      pointerLocked: false,
      activePrompt: null,
      activePuzzle: null,
      inventoryOpen: false,
      activeNote: null,
    });
  },

  respawnAtCheckpoint: () => {
    set((state) => ({
      phase: 'playing',
      pointerLocked: false,
      playerPosition: { ...state.checkpointPos },
      playerYaw: 0,
      stamina: PLAYER_CONFIG.maxStamina,
      battery: Math.max(state.battery, 40),
      isFlashlightOn: true,
      watcherState: 'patrol',
      watcherDistance: 30,
      recentNoisePos: null,
      respawnNonce: state.respawnNonce + 1,
      statusBanner: 'You narrowly slipped away and regained consciousness in safety.',
    }));
  },

  updateWatcherTelemetry: (watcherState, watcherDistance) =>
    set((s) =>
      s.watcherState === watcherState && Math.abs(s.watcherDistance - watcherDistance) < 0.4
        ? s
        : { watcherState, watcherDistance }
    ),

  emitNoise: (pos) => set({ recentNoisePos: { ...pos } }),
  clearNoise: () => set({ recentNoisePos: null }),

  setPointerLocked: (locked) => set({ pointerLocked: locked }),

  setTouchModeEnabled: (enabled) => set({ touchModeEnabled: enabled }),

  toggleFlashlight: () =>
    set((state) => {
      if (state.battery <= 0) {
        return {
          isFlashlightOn: false,
          statusBanner: 'Flashlight battery is depleted.',
        };
      }
      return { isFlashlightOn: !state.isFlashlightOn };
    }),

  drainBattery: (amount) =>
    set((state) => {
      if (!state.isFlashlightOn || state.battery <= 0) return state;
      const next = Math.max(0, state.battery - amount);
      return {
        battery: next,
        isFlashlightOn: next > 0 ? state.isFlashlightOn : false,
      };
    }),

  rechargeBattery: (amount) =>
    set((state) => ({
      battery: Math.min(FLASHLIGHT_CONFIG.maxBattery, state.battery + amount),
    })),

  addElapsedTime: (dt) =>
    set((state) => ({
      elapsedSeconds: state.elapsedSeconds + dt,
    })),

  updatePlayerRuntime: (payload) =>
    set({
      stamina: payload.stamina,
      playerIsMoving: payload.isMoving,
      isSprinting: payload.isSprinting,
      isCrouching: payload.isCrouching,
      playerPosition: payload.position,
      playerYaw: payload.yaw,
      currentArea: payload.currentArea,
    }),

  setStatusBanner: (msg) => set({ statusBanner: msg }),

  setObjectiveText: (text) => set({ objectiveText: text }),

  setActivePrompt: (prompt) => {
    const cur = get().activePrompt;
    if (cur?.id === prompt?.id && cur?.text === prompt?.text) return;
    set({ activePrompt: prompt });
  },

  unlockDoor: (doorId) => {
    set((state) => ({
      unlockedDoorIds: state.unlockedDoorIds.includes(doorId)
        ? state.unlockedDoorIds
        : [...state.unlockedDoorIds, doorId],
    }));
    get().saveProgress(true);
  },

  toggleDoorOpen: (doorId) =>
    set((state) => {
      const isOpen = state.openDoorIds.includes(doorId);
      return {
        openDoorIds: isOpen
          ? state.openDoorIds.filter((id) => id !== doorId)
          : [...state.openDoorIds, doorId],
      };
    }),

  collectItem: (worldId, item) => {
    const state = get();
    if (worldId && state.collectedWorldItems.includes(worldId)) return false;

    const existing = state.inventory.find((i) => i.id === item.id);
    if (existing && item.unique) {
      return false;
    }

    const nextInventory = existing
      ? state.inventory.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [...state.inventory, { ...item, quantity: 1 }];

    set({
      collectedWorldItems: worldId
        ? [...state.collectedWorldItems, worldId]
        : state.collectedWorldItems,
      inventory: nextInventory,
    });
    get().saveProgress(true);
    return true;
  },

  consumeItem: (itemId) => {
    const state = get();
    const existing = state.inventory.find((i) => i.id === itemId);
    if (!existing || existing.quantity <= 0) return false;

    const nextInventory =
      existing.quantity === 1
        ? state.inventory.filter((i) => i.id !== itemId)
        : state.inventory.map((i) =>
            i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
          );
    set({ inventory: nextInventory });
    return true;
  },

  hasInventoryItem: (itemId) => get().inventory.some((i) => i.id === itemId && i.quantity > 0),

  openPuzzle: (puzzleId) => {
    releasePointerLockIfActive();
    set({ activePuzzle: puzzleId, inventoryOpen: false, activeNote: null });
  },

  closePuzzle: () => set({ activePuzzle: null }),

  markPuzzleComplete: (puzzleId) => {
    set((state) => ({
      completedPuzzles: state.completedPuzzles.includes(puzzleId)
        ? state.completedPuzzles
        : [...state.completedPuzzles, puzzleId],
    }));
    get().saveProgress(true);
  },

  isPuzzleComplete: (puzzleId) => get().completedPuzzles.includes(puzzleId),

  toggleInventory: () =>
    set((state) => {
      const next = !state.inventoryOpen;
      if (next) releasePointerLockIfActive();
      return { inventoryOpen: next, activePuzzle: null, activeNote: null };
    }),

  closeInventory: () => set({ inventoryOpen: false }),

  openNote: (note) => {
    releasePointerLockIfActive();
    set({ activeNote: note, inventoryOpen: false, activePuzzle: null });
  },

  closeNote: () => set({ activeNote: null }),

  setCheckpoint: (pos) => {
    set({ checkpointPos: { ...pos } });
    get().saveProgress(true);
  },

  saveProgress: (silent = false) => {
    const s = get();
    if (s.phase !== 'playing' && s.phase !== 'paused') return false;
    const ok = writeSaveData({
      checkpointPos: s.checkpointPos,
      playerPosition: s.playerPosition,
      playerYaw: s.playerYaw,
      battery: s.battery,
      elapsedSeconds: s.elapsedSeconds,
      unlockedDoorIds: s.unlockedDoorIds,
      openDoorIds: s.openDoorIds,
      collectedWorldItems: s.collectedWorldItems,
      inventory: s.inventory,
      completedPuzzles: s.completedPuzzles,
      objectiveText: s.objectiveText,
    });
    if (ok) {
      set({
        hasSave: true,
        ...(silent ? {} : { statusBanner: 'Game progress saved.' }),
      });
    } else if (!silent) {
      set({ statusBanner: 'Storage unavailable — progress could not be saved.' });
    }
    return ok;
  },

  refreshHasSave: () => set({ hasSave: detectInitialSave() }),
}));
