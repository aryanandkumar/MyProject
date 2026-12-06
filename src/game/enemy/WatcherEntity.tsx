import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../systems/progression/gameStore';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import { getActiveMansionColliders } from '../environment/MansionData';
import {
  createInitialWatcherState,
  stepWatcherAI,
  type WatcherRuntimeState,
} from './WatcherAI';

export function WatcherEntity() {
  const phase = useGameStore((s) => s.phase);
  const runId = useGameStore((s) => s.runId);
  const respawnNonce = useGameStore((s) => s.respawnNonce);
  const openDoorIds = useGameStore((s) => s.openDoorIds);
  const updateWatcherTelemetry = useGameStore((s) => s.updateWatcherTelemetry);
  const triggerGameOver = useGameStore((s) => s.triggerGameOver);
  const clearNoise = useGameStore((s) => s.clearNoise);

  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  const aiRef = useRef<WatcherRuntimeState>(createInitialWatcherState());
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const eyeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const syncAccumRef = useRef(0);

  const activeColliders = useMemo(
    () => getActiveMansionColliders(openDoorIds),
    [openDoorIds]
  );

  // Reset Watcher position on New Game or Respawn
  useEffect(() => {
    aiRef.current = createInitialWatcherState();
    if (rootRef.current) {
      rootRef.current.position.set(
        aiRef.current.position.x,
        aiRef.current.position.y,
        aiRef.current.position.z
      );
      rootRef.current.rotation.y = aiRef.current.yaw;
    }
  }, [runId, respawnNonce]);

  useFrame((state, delta) => {
    if (phase !== 'playing') return;
    const store = useGameStore.getState();
    if (store.activePuzzle || store.inventoryOpen || store.activeNote) return;

    const { nextState, caughtPlayer } = stepWatcherAI(
      aiRef.current,
      {
        playerPosition: store.playerPosition,
        playerIsMoving: store.playerIsMoving,
        playerIsSprinting: store.isSprinting,
        playerIsCrouching: store.isCrouching,
        playerFlashlightOn: store.isFlashlightOn,
        recentNoisePosition: store.recentNoisePos,
      },
      activeColliders,
      openDoorIds,
      delta
    );
    aiRef.current = nextState;

    if (store.recentNoisePos) {
      clearNoise();
    }

    if (caughtPlayer) {
      triggerGameOver();
      return;
    }

    if (rootRef.current) {
      rootRef.current.position.set(
        nextState.position.x,
        nextState.position.y,
        nextState.position.z
      );
      rootRef.current.rotation.y = nextState.yaw;
    }

    // Procedural eerie animation
    const t = state.clock.elapsedTime;
    const isMoving =
      nextState.state === 'patrol' ||
      nextState.state === 'investigating' ||
      nextState.state === 'chasing' ||
      nextState.state === 'returning';
    const animSpeed = nextState.state === 'chasing' ? 10 : 4.2;

    if (!reducedMotion) {
      if (headRef.current) {
        headRef.current.rotation.z = Math.sin(t * 1.9) * 0.12;
        headRef.current.rotation.y =
          nextState.state === 'searching' ? Math.sin(t * 2.8) * 0.48 : Math.sin(t * 0.9) * 0.08;
      }
      if (leftArmRef.current && rightArmRef.current) {
        const swing = isMoving ? Math.sin(t * animSpeed) * 0.42 : Math.sin(t * 1.4) * 0.06;
        leftArmRef.current.rotation.x = swing;
        rightArmRef.current.rotation.x = -swing;
      }
    }

    if (eyeMatRef.current) {
      const chasing = nextState.state === 'chasing';
      const alert =
        nextState.state === 'suspicious' ||
        nextState.state === 'investigating' ||
        nextState.state === 'searching';
      const eyeColor = chasing ? '#ef233c' : alert ? '#e08e36' : '#8f2d32';
      eyeMatRef.current.color.set(eyeColor);
      eyeMatRef.current.emissive.set(eyeColor);
      eyeMatRef.current.emissiveIntensity = chasing ? 3.2 : alert ? 2.1 : 1.1;
    }

    syncAccumRef.current += delta;
    if (syncAccumRef.current >= 0.08) {
      syncAccumRef.current = 0;
      const dist = Math.hypot(
        store.playerPosition.x - nextState.position.x,
        store.playerPosition.y - nextState.position.y,
        store.playerPosition.z - nextState.position.z
      );
      updateWatcherTelemetry(nextState.state, dist);
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, -24.5]} name="watcher-entity">
      {/* Tattered cloak lower body */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.4, 1.44, 10]} />
        <meshStandardMaterial color="#0c0d10" roughness={0.95} />
      </mesh>
      {/* Hunched shoulders / upper torso */}
      <mesh position={[0, 1.48, 0.04]} castShadow>
        <boxGeometry args={[0.64, 0.52, 0.34]} />
        <meshStandardMaterial color="#121318" roughness={0.9} />
      </mesh>
      {/* Left & Right elongated arms */}
      <mesh ref={leftArmRef} position={[-0.38, 1.25, 0.06]} castShadow>
        <boxGeometry args={[0.14, 0.92, 0.14]} />
        <meshStandardMaterial color="#16171c" roughness={0.9} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.38, 1.25, 0.06]} castShadow>
        <boxGeometry args={[0.14, 0.92, 0.14]} />
        <meshStandardMaterial color="#16171c" roughness={0.9} />
      </mesh>
      {/* Gaunt Head + Glowing Eyes */}
      <group ref={headRef} position={[0, 1.88, 0.08]}>
        <mesh castShadow>
          <sphereGeometry args={[0.19, 12, 12]} />
          <meshStandardMaterial color="#232528" roughness={0.85} />
        </mesh>
        <mesh position={[-0.065, 0.02, 0.17]}>
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshStandardMaterial
            ref={eyeMatRef}
            color="#8f2d32"
            emissive="#8f2d32"
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh position={[0.065, 0.02, 0.17]}>
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshStandardMaterial
            color="#8f2d32"
            emissive="#8f2d32"
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>
    </group>
  );
}
