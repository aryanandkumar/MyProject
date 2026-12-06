import { PLAYER_CONFIG } from '../../config/gameConfig';
import type { Vec3 } from '../../types/game';

export interface InteractableTarget {
  id: string;
  position: Vec3;
  prompt: string;
  maxDistance?: number;
  minDot?: number;
}

export interface DetectedInteractable {
  id: string;
  prompt: string;
  distance: number;
}

export function detectBestInteractable(
  eyePosition: Vec3,
  lookDirection: Vec3,
  targets: readonly InteractableTarget[]
): DetectedInteractable | null {
  let best: DetectedInteractable | null = null;
  let bestScore = -Infinity;

  const lookLen = Math.hypot(lookDirection.x, lookDirection.y, lookDirection.z);
  if (lookLen < 1e-5) return null;
  const lx = lookDirection.x / lookLen;
  const ly = lookDirection.y / lookLen;
  const lz = lookDirection.z / lookLen;

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    const dx = t.position.x - eyePosition.x;
    const dy = t.position.y - eyePosition.y;
    const dz = t.position.z - eyePosition.z;
    const dist = Math.hypot(dx, dy, dz);
    const maxDist = t.maxDistance ?? PLAYER_CONFIG.interactRange;

    if (dist > maxDist || dist < 0.05) continue;

    const dot = (dx * lx + dy * ly + dz * lz) / dist;
    const minDot = t.minDot ?? 0.68;
    if (dot < minDot) continue;

    // Prefer targets closely centered in crosshair and near the player
    const score = dot * 2.0 - dist / maxDist;
    if (score > bestScore) {
      bestScore = score;
      best = {
        id: t.id,
        prompt: t.prompt,
        distance: dist,
      };
    }
  }

  return best;
}
