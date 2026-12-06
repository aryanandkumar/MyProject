import {
  FLASHLIGHT_CONFIG,
  SAVE_SCHEMA_VERSION,
  STORAGE_KEYS,
} from '../../config/gameConfig';
import type { InventoryItem, PuzzleId, Vec3 } from '../../types/game';
import {
  safeGetStorageItem,
  safeRemoveStorageItem,
  safeSetStorageItem,
} from '../../utils/storage';

export interface SaveGamePayload {
  version: number;
  savedAt: number;
  checkpointPos: Vec3;
  playerPosition: Vec3;
  playerYaw: number;
  battery: number;
  elapsedSeconds: number;
  unlockedDoorIds: string[];
  openDoorIds: string[];
  collectedWorldItems: string[];
  inventory: InventoryItem[];
  completedPuzzles: PuzzleId[];
  objectiveText: string;
}

export type SaveLoadResult =
  | { status: 'ok'; data: SaveGamePayload }
  | { status: 'missing' }
  | { status: 'corrupted' };

const VALID_PUZZLE_IDS: ReadonlySet<PuzzleId> = new Set([
  'entrance_door_key',
  'library_books',
  'electrical_circuit',
  'symbol_sequence',
  'final_escape',
]);

const VALID_CATEGORIES: ReadonlySet<InventoryItem['category']> = new Set([
  'key',
  'tool',
  'clue',
  'consumable',
  'quest',
]);

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function validateVec3(raw: unknown): Vec3 | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (!isFiniteNumber(obj.x) || !isFiniteNumber(obj.y) || !isFiniteNumber(obj.z)) {
    return null;
  }
  return {
    x: Math.max(-20, Math.min(20, obj.x)),
    y: Math.max(-5, Math.min(5, obj.y)),
    z: Math.max(-68, Math.min(12, obj.z)),
  };
}

function validateStringArray(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length > 100) return null;
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string' || item.length === 0 || item.length > 80) return null;
    if (!out.includes(item)) out.push(item);
  }
  return out;
}

function validateInventory(raw: unknown): InventoryItem[] | null {
  if (!Array.isArray(raw) || raw.length > 50) return null;
  const out: InventoryItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
    const obj = entry as Record<string, unknown>;
    if (
      typeof obj.id !== 'string' ||
      typeof obj.name !== 'string' ||
      typeof obj.description !== 'string' ||
      typeof obj.category !== 'string' ||
      !VALID_CATEGORIES.has(obj.category as InventoryItem['category']) ||
      typeof obj.unique !== 'boolean' ||
      !isFiniteNumber(obj.quantity) ||
      obj.quantity < 1 ||
      obj.quantity > 99
    ) {
      return null;
    }
    out.push({
      id: obj.id.slice(0, 64),
      name: obj.name.slice(0, 80),
      description: obj.description.slice(0, 400),
      category: obj.category as InventoryItem['category'],
      unique: obj.unique,
      quantity: Math.floor(obj.quantity),
    });
  }
  return out;
}

export function validateSaveData(raw: unknown): SaveGamePayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  if (obj.version !== SAVE_SCHEMA_VERSION) return null;
  if (!isFiniteNumber(obj.savedAt) || obj.savedAt <= 0) return null;

  const checkpointPos = validateVec3(obj.checkpointPos);
  const playerPosition = validateVec3(obj.playerPosition);
  if (!checkpointPos || !playerPosition) return null;

  if (!isFiniteNumber(obj.playerYaw)) return null;
  if (!isFiniteNumber(obj.battery)) return null;
  if (!isFiniteNumber(obj.elapsedSeconds) || obj.elapsedSeconds < 0) return null;

  const unlockedDoorIds = validateStringArray(obj.unlockedDoorIds);
  const openDoorIds = validateStringArray(obj.openDoorIds);
  const collectedWorldItems = validateStringArray(obj.collectedWorldItems);
  const inventory = validateInventory(obj.inventory);
  if (!unlockedDoorIds || !openDoorIds || !collectedWorldItems || !inventory) {
    return null;
  }

  if (!Array.isArray(obj.completedPuzzles) || obj.completedPuzzles.length > 20) {
    return null;
  }
  const completedPuzzles: PuzzleId[] = [];
  for (const p of obj.completedPuzzles) {
    if (typeof p !== 'string' || !VALID_PUZZLE_IDS.has(p as PuzzleId)) return null;
    if (!completedPuzzles.includes(p as PuzzleId)) completedPuzzles.push(p as PuzzleId);
  }

  const objectiveText =
    typeof obj.objectiveText === 'string' && obj.objectiveText.length > 0
      ? obj.objectiveText.slice(0, 240)
      : 'Explore the mansion and find the Last Exit.';

  return {
    version: SAVE_SCHEMA_VERSION,
    savedAt: obj.savedAt,
    checkpointPos,
    playerPosition,
    playerYaw: obj.playerYaw,
    battery: Math.max(0, Math.min(FLASHLIGHT_CONFIG.maxBattery, obj.battery)),
    elapsedSeconds: obj.elapsedSeconds,
    unlockedDoorIds,
    openDoorIds,
    collectedWorldItems,
    inventory,
    completedPuzzles,
    objectiveText,
  };
}

export function writeSaveData(payload: Omit<SaveGamePayload, 'version' | 'savedAt'>): boolean {
  const full: SaveGamePayload = {
    version: SAVE_SCHEMA_VERSION,
    savedAt: Date.now(),
    ...payload,
  };
  return safeSetStorageItem(STORAGE_KEYS.save, JSON.stringify(full));
}

export function loadSaveData(): SaveLoadResult {
  const rawJson = safeGetStorageItem(STORAGE_KEYS.save);
  if (rawJson === null || rawJson.length === 0) {
    return { status: 'missing' };
  }
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const validated = validateSaveData(parsed);
    if (!validated) {
      return { status: 'corrupted' };
    }
    return { status: 'ok', data: validated };
  } catch {
    return { status: 'corrupted' };
  }
}

export function clearSaveData(): boolean {
  return safeRemoveStorageItem(STORAGE_KEYS.save);
}
