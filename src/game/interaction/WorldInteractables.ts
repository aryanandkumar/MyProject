import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';
import type { InventoryItem, Vec3 } from '../../types/game';
import { getDoorWorldCenter, MANSION_DOORS } from '../environment/MansionData';
import type { InteractableTarget } from './InteractionDetector';

export interface WorldPickupDef {
  worldId: string;
  item: Omit<InventoryItem, 'quantity'>;
  position: Vec3;
  color: string;
  noteTitle?: string;
  noteBody?: string;
}

export const WORLD_PICKUPS: readonly WorldPickupDef[] = [
  {
    worldId: 'pickup_mansion_key',
    item: {
      id: 'mansion_key',
      name: 'Brass Mansion Key',
      description: 'An ornate tarnished brass key engraved with the Blackwood crest.',
      category: 'key',
      unique: true,
    },
    position: { x: 5.55, y: 1.06, z: 0.95 },
    color: '#c89d54',
  },
  {
    worldId: 'pickup_note_entrance',
    item: {
      id: 'note_entrance',
      name: 'Torn Diary Page #1',
      description: 'The Master locked the north Corridor Oak Door and left the Brass Key on the east table.',
      category: 'clue',
      unique: true,
    },
    position: { x: -5.8, y: 0.92, z: 2.3 },
    color: '#d4c9b2',
    noteTitle: 'Torn Diary Page #1',
    noteBody:
      'November 14 — The front doors are barred from the inside. Whatever stalks the upper corridor cannot bear the cellar cold, yet the north oak door is bolted. I hid the Brass Mansion Key on the east reception table before fleeing.',
  },
  {
    worldId: 'pickup_note_library',
    item: {
      id: 'note_library',
      name: 'Torn Diary Page #2',
      description: 'Book alignment clue: Dawn (Crimson), Eclipse (Obsidian), Decay (Emerald), Ashes (Ivory).',
      category: 'clue',
      unique: true,
    },
    position: { x: -9.0, y: 1.0, z: -16.5 },
    color: '#d4c9b2',
    noteTitle: 'Torn Diary Page #2',
    noteBody:
      'Blackwood hid his Laboratory Access Card inside the north bookshelf. To spring the secret compartment, align the four volumes by age: First Dawn (Crimson), Night of Eclipse (Obsidian), Age of Decay (Emerald), and Book of Ashes (Ivory).',
  },
  {
    worldId: 'pickup_battery_storage',
    item: {
      id: 'battery_cell',
      name: 'Lithium Battery Cell',
      description: 'Spare high-capacity flashlight cell (+45% charge). Use from Bag [I].',
      category: 'consumable',
      unique: false,
    },
    position: { x: 6.95, y: 1.46, z: -20.5 },
    color: '#4ea86d',
  },
  {
    worldId: 'pickup_note_storage',
    item: {
      id: 'note_storage',
      name: 'Maintenance Note',
      description: 'Circuit clue: Deliver 12V total using Rails A (+6V), B (+4V), and C (+2V). Leave D (+8V) off.',
      category: 'clue',
      unique: true,
    },
    position: { x: 10.65, y: 1.85, z: -14.0 },
    color: '#d4c9b2',
    noteTitle: 'Storage Maintenance Note',
    noteBody:
      'Sub-Level Security Door power relay is tripped. To restore 12V without blowing the fuse, engage Rails A (+6V), B (+4V), and C (+2V). Leave Auxiliary Rail D (+8V) switched OFF.',
  },
  {
    worldId: 'pickup_note_lab',
    item: {
      id: 'note_lab',
      name: 'Lab Research Log',
      description: 'Containment terminal rune sequence: Moon -> Eye -> Key -> Crown.',
      category: 'clue',
      unique: true,
    },
    position: { x: -5.5, y: -1.35, z: -40.5 },
    color: '#9ec4bb',
    noteTitle: 'Laboratory Research Log — Subject Zero',
    noteBody:
      'The entity—we call it The Watcher—responds to noise and light. Should containment fail, enter the Basement Override Sequence into the north terminal: MOON -> EYE -> KEY -> CROWN.',
  },
  {
    worldId: 'pickup_escape_relic',
    item: {
      id: 'escape_relic',
      name: 'Iron Gate Lever',
      description: 'Heavy forged crank required to unseal the Secret Exit Gate in the Basement.',
      category: 'quest',
      unique: true,
    },
    position: { x: 5.3, y: -1.65, z: -52.0 },
    color: '#b84f4f',
  },
  {
    worldId: 'pickup_note_basement',
    item: {
      id: 'note_basement',
      name: 'Boiler Ledger',
      description: 'Secret Exit Gate tumbler code stamped on Boiler 3: 3 - 1 - 4.',
      category: 'clue',
      unique: true,
    },
    position: { x: -4.2, y: -1.35, z: -53.5 },
    color: '#d4c9b2',
    noteTitle: 'Basement Boiler Ledger',
    noteBody:
      'The Secret Exit Gate leads beneath the garden wall to freedom. Insert the Iron Gate Lever and set the three pressure tumblers to match Boiler 3 calibration: 3 - 1 - 4.',
  },
];

export const LIBRARY_BOOKSHELF_POS: Vec3 = { x: -10.0, y: 1.4, z: -21.8 };
export const STORAGE_BREAKER_POS: Vec3 = { x: 11.4, y: 1.4, z: -19.2 };
export const LAB_CONSOLE_POSITION: Vec3 = { x: -2.0, y: -1.2, z: -45.6 };
export const FINAL_ESCAPE_POS: Vec3 = { x: 1.7, y: -1.2, z: -59.6 };

export function buildActiveInteractables(): InteractableTarget[] {
  const state = useGameStore.getState();
  const targets: InteractableTarget[] = [];

  for (const door of MANSION_DOORS) {
    const isUnlocked = state.unlockedDoorIds.includes(door.id) || !door.locked;
    const isOpen = state.openDoorIds.includes(door.id);

    let prompt: string;
    if (isOpen) {
      prompt = `[E] Close ${door.label}`;
    } else if (isUnlocked) {
      prompt = `[E] Open ${door.label}`;
    } else if (door.id === 'door_corridor_lab') {
      const hasCard = state.hasInventoryItem('lab_card');
      const hasPower = state.completedPuzzles.includes('electrical_circuit');
      if (hasCard && hasPower) {
        prompt = `[E] Unlock ${door.label}`;
      } else if (!hasPower && !hasCard) {
        prompt = `${door.label} — Locked (Needs Power & Access Card)`;
      } else if (!hasPower) {
        prompt = `${door.label} — Unpowered (Restore Power in Storage)`;
      } else {
        prompt = `${door.label} — Locked (Needs Lab Access Card)`;
      }
    } else if (door.requiredItemId && state.hasInventoryItem(door.requiredItemId)) {
      prompt = `[E] Unlock ${door.label}`;
    } else if (door.id === 'door_lab_basement') {
      prompt = `${door.label} — Sealed (Solve Lab Terminal)`;
    } else if (door.id === 'door_basement_exit') {
      prompt = `${door.label} — Sealed (Operate Exit Mechanism)`;
    } else {
      prompt = `${door.label} — Locked`;
    }

    targets.push({
      id: `door:${door.id}`,
      position: getDoorWorldCenter(door),
      prompt,
      maxDistance: 2.85,
      minDot: 0.65,
    });
  }

  for (const pickup of WORLD_PICKUPS) {
    if (state.collectedWorldItems.includes(pickup.worldId)) continue;
    targets.push({
      id: `pickup:${pickup.worldId}`,
      position: pickup.position,
      prompt: pickup.noteTitle
        ? `[E] Read ${pickup.noteTitle}`
        : `[E] Take ${pickup.item.name}`,
      maxDistance: 2.75,
      minDot: 0.66,
    });
  }

  if (!state.completedPuzzles.includes('library_books')) {
    targets.push({
      id: 'station:library_bookshelf',
      position: LIBRARY_BOOKSHELF_POS,
      prompt: '[E] Inspect Chronicle Bookshelf',
      maxDistance: 2.85,
      minDot: 0.65,
    });
  }

  if (!state.completedPuzzles.includes('electrical_circuit')) {
    targets.push({
      id: 'station:storage_breaker',
      position: STORAGE_BREAKER_POS,
      prompt: '[E] Inspect Electrical Breaker Box',
      maxDistance: 2.85,
      minDot: 0.65,
    });
  }

  if (!state.completedPuzzles.includes('symbol_sequence')) {
    targets.push({
      id: 'station:lab_override',
      position: LAB_CONSOLE_POSITION,
      prompt: '[E] Access Containment Override Terminal',
      maxDistance: 2.85,
      minDot: 0.65,
    });
  }

  if (!state.completedPuzzles.includes('final_escape')) {
    targets.push({
      id: 'station:final_escape',
      position: FINAL_ESCAPE_POS,
      prompt: '[E] Operate Secret Exit Mechanism',
      maxDistance: 2.85,
      minDot: 0.65,
    });
  }

  return targets;
}

export function executeInteraction(targetId: string): void {
  const store = useGameStore.getState();

  if (targetId.startsWith('door:')) {
    const doorId = targetId.slice('door:'.length);
    const door = MANSION_DOORS.find((d) => d.id === doorId);
    if (!door) return;

    const isUnlocked = store.unlockedDoorIds.includes(door.id) || !door.locked;
    const isOpen = store.openDoorIds.includes(door.id);

    if (isUnlocked) {
      store.toggleDoorOpen(door.id);
      store.emitNoise(door.position);
      audioEngine.playDoorCreak(!isOpen);
      return;
    }

    if (door.id === 'door_corridor_lab') {
      const hasCard = store.hasInventoryItem('lab_card');
      const hasPower = store.completedPuzzles.includes('electrical_circuit');
      if (hasCard && hasPower) {
        store.unlockDoor(door.id);
        store.toggleDoorOpen(door.id);
        audioEngine.playDoorCreak(true);
        store.setStatusBanner('Laboratory Security Door unlocked.');
        store.setObjectiveText('Descend into the Underground Laboratory and unlock the Basement.');
      } else {
        audioEngine.playLockedRattle();
        store.setStatusBanner(
          !hasPower && !hasCard
            ? 'Needs both Storage Room power and the Library Lab Access Card.'
            : !hasPower
              ? 'Power is out! Restore 12V power at the Storage Room breaker.'
              : 'Requires the Laboratory Access Card hidden in the Library.'
        );
      }
      return;
    }

    if (door.requiredItemId && store.hasInventoryItem(door.requiredItemId)) {
      store.unlockDoor(door.id);
      store.toggleDoorOpen(door.id);
      if (door.requiredPuzzleId) {
        store.markPuzzleComplete(door.requiredPuzzleId);
      }
      audioEngine.playDoorCreak(true);
      store.setStatusBanner(`Unlocked ${door.label}.`);
      if (door.id === 'door_entrance_corridor') {
        store.setObjectiveText(
          'Explore the Library (West) for the Lab Card and Storage Room (East) to restore power.'
        );
      }
      return;
    }

    audioEngine.playLockedRattle();
    store.setStatusBanner(`${door.label} is locked.`);
    return;
  }

  if (targetId.startsWith('pickup:')) {
    const worldId = targetId.slice('pickup:'.length);
    const pickup = WORLD_PICKUPS.find((p) => p.worldId === worldId);
    if (!pickup) return;

    const added = store.collectItem(pickup.worldId, pickup.item);
    if (!added) return;

    audioEngine.playPickup();
    if (pickup.noteTitle && pickup.noteBody) {
      store.openNote({
        id: pickup.item.id,
        title: pickup.noteTitle,
        body: pickup.noteBody,
      });
      return;
    }

    if (pickup.item.id === 'battery_cell') {
      store.setStatusBanner('Collected Battery Cell. Open Bag [I] anytime to recharge.');
      return;
    }

    store.setStatusBanner(`Picked up ${pickup.item.name}.`);
    if (pickup.item.id === 'mansion_key') {
      store.setObjectiveText('Unlock the Corridor Oak Door to the north.');
    } else if (pickup.item.id === 'escape_relic') {
      store.setObjectiveText('Use the Secret Exit Mechanism beside the north gate in the Basement.');
    }
    return;
  }

  if (targetId === 'station:library_bookshelf') {
    store.openPuzzle('library_books');
    return;
  }
  if (targetId === 'station:storage_breaker') {
    store.openPuzzle('electrical_circuit');
    return;
  }
  if (targetId === 'station:lab_override') {
    store.openPuzzle('symbol_sequence');
    return;
  }
  if (targetId === 'station:final_escape') {
    store.openPuzzle('final_escape');
  }
}
