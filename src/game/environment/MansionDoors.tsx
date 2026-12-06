import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../systems/progression/gameStore';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import type { DoorDefinition } from '../../types/game';
import { MANSION_DOORS } from './MansionData';
import { getMansionTextures } from './ProceduralTextures';

interface SingleDoorProps {
  door: DoorDefinition;
  isOpen: boolean;
  isUnlocked: boolean;
  shadows: boolean;
}

function SingleDoor({ door, isOpen, isUnlocked, shadows }: SingleDoorProps) {
  const pivotRef = useRef<THREE.Group>(null);
  const textures = useMemo(() => getMansionTextures(), []);

  const halfW = door.size.x / 2;
  const targetAngle = isOpen ? Math.PI * 0.48 : 0;

  useFrame((_, delta) => {
    if (!pivotRef.current) return;
    const blend = 1 - Math.exp(-8.5 * Math.min(delta, 0.05));
    pivotRef.current.rotation.y += (targetAngle - pivotRef.current.rotation.y) * blend;
  });

  const isMetalDoor =
    door.id === 'door_corridor_lab' ||
    door.id === 'door_lab_basement' ||
    door.id === 'door_basement_exit';

  const beaconColor = isOpen
    ? '#34d399'
    : isUnlocked
      ? '#f59e0b'
      : '#ef4444';

  return (
    <group position={[door.position.x, door.position.y, door.position.z]} rotation={[0, door.rotationY, 0]}>
      {/* Door frame */}
      <mesh position={[-halfW - 0.08, door.size.y / 2, 0]}>
        <boxGeometry args={[0.18, door.size.y + 0.14, 0.28]} />
        <meshStandardMaterial color="#2a211b" roughness={0.7} />
      </mesh>
      <mesh position={[halfW + 0.08, door.size.y / 2, 0]}>
        <boxGeometry args={[0.18, door.size.y + 0.14, 0.28]} />
        <meshStandardMaterial color="#2a211b" roughness={0.7} />
      </mesh>
      <mesh position={[0, door.size.y + 0.07, 0]}>
        <boxGeometry args={[door.size.x + 0.36, 0.18, 0.28]} />
        <meshStandardMaterial color="#2a211b" roughness={0.7} />
      </mesh>

      {/* Above-doorway guide lantern so doors & paths are clearly visible from afar */}
      <mesh position={[0, door.size.y + 0.24, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.32]} />
        <meshStandardMaterial
          color={beaconColor}
          emissive={beaconColor}
          emissiveIntensity={1.8}
          roughness={0.3}
        />
      </mesh>

      {/* Hinge pivot on left edge */}
      <group ref={pivotRef} position={[-halfW, 0, 0]}>
        <mesh position={[halfW, door.size.y / 2, 0]} castShadow={shadows} receiveShadow={shadows}>
          <boxGeometry args={[door.size.x, door.size.y, door.size.z]} />
          <meshStandardMaterial
            map={isMetalDoor ? textures.rustedMetal : textures.darkWoodTrim}
            roughness={isMetalDoor ? 0.5 : 0.72}
            metalness={isMetalDoor ? 0.55 : 0.12}
          />
        </mesh>
        {/* Handle & lock status LED */}
        <mesh position={[door.size.x - 0.22, 1.15, door.size.z / 2 + 0.04]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#d4af64" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[door.size.x - 0.22, 1.15, -door.size.z / 2 - 0.04]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color="#d4af64" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[door.size.x - 0.22, 1.45, door.size.z / 2 + 0.03]}>
          <boxGeometry args={[0.1, 0.1, 0.04]} />
          <meshStandardMaterial
            color={beaconColor}
            emissive={beaconColor}
            emissiveIntensity={1.8}
          />
        </mesh>
      </group>
    </group>
  );
}

export function MansionDoors() {
  const openDoorIds = useGameStore((s) => s.openDoorIds);
  const unlockedDoorIds = useGameStore((s) => s.unlockedDoorIds);
  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const shadows = graphicsQuality !== 'low';

  return (
    <group>
      {MANSION_DOORS.map((door) => (
        <SingleDoor
          key={door.id}
          door={door}
          isOpen={openDoorIds.includes(door.id)}
          isUnlocked={unlockedDoorIds.includes(door.id) || !door.locked}
          shadows={shadows}
        />
      ))}
    </group>
  );
}
