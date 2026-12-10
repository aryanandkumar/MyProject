import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../systems/progression/gameStore';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import { getActiveMansionColliders } from '../environment/MansionData';
import { createInitialWatcherState, stepWatcherAI, type WatcherRuntimeState } from './WatcherAI';

export function WatcherEntity() {
  const phase = useGameStore((s) => s.phase); const runId = useGameStore((s) => s.runId); const respawnNonce = useGameStore((s) => s.respawnNonce); const openDoorIds = useGameStore((s) => s.openDoorIds);
  const updateWatcherTelemetry = useGameStore((s) => s.updateWatcherTelemetry); const triggerGameOver = useGameStore((s) => s.triggerGameOver); const clearNoise = useGameStore((s) => s.clearNoise); const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const aiRef = useRef<WatcherRuntimeState>(createInitialWatcherState()); const rootRef = useRef<THREE.Group>(null); const headRef = useRef<THREE.Group>(null); const leftArmRef = useRef<THREE.Mesh>(null); const rightArmRef = useRef<THREE.Mesh>(null); const leftEyeRef = useRef<THREE.MeshStandardMaterial>(null); const rightEyeRef = useRef<THREE.MeshStandardMaterial>(null); const syncAccumRef = useRef(0);
  const activeColliders = useMemo(() => getActiveMansionColliders(openDoorIds), [openDoorIds]);

  useEffect(() => { aiRef.current = createInitialWatcherState(); if (rootRef.current) { rootRef.current.position.set(aiRef.current.position.x, aiRef.current.position.y, aiRef.current.position.z); rootRef.current.rotation.y = aiRef.current.yaw; } }, [runId, respawnNonce]);

  useFrame((state, delta) => {
    if (phase !== 'playing') return;
    const store = useGameStore.getState(); if (store.activePuzzle || store.inventoryOpen || store.activeNote) return;
    const { nextState, caughtPlayer } = stepWatcherAI(aiRef.current, { playerPosition: store.playerPosition, playerIsMoving: store.playerIsMoving, playerIsSprinting: store.isSprinting, playerIsCrouching: store.isCrouching, playerFlashlightOn: store.isFlashlightOn, recentNoisePosition: store.recentNoisePos }, activeColliders, openDoorIds, delta);
    aiRef.current = nextState; if (store.recentNoisePos) clearNoise();
    if (caughtPlayer) { triggerGameOver(); return; }
    if (rootRef.current) { rootRef.current.position.set(nextState.position.x, nextState.position.y, nextState.position.z); rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, nextState.yaw, Math.min(1, delta * 6)); }

    const t = state.clock.elapsedTime; const moving = nextState.state === 'patrol' || nextState.state === 'investigating' || nextState.state === 'chasing' || nextState.state === 'returning';
    if (!reducedMotion) {
      if (headRef.current) { headRef.current.rotation.z = Math.sin(t * (nextState.state === 'chasing' ? 3.2 : 1.7)) * (nextState.state === 'chasing' ? 0.055 : 0.12); headRef.current.rotation.y = nextState.state === 'searching' ? Math.sin(t * 2.8) * 0.48 : Math.sin(t * 0.9) * 0.08; }
      if (leftArmRef.current && rightArmRef.current) { const swing = moving ? Math.sin(t * (nextState.state === 'chasing' ? 9.5 : 4.2)) * (nextState.state === 'chasing' ? 0.58 : 0.42) : Math.sin(t * 1.4) * 0.06; leftArmRef.current.rotation.x = swing; rightArmRef.current.rotation.x = -swing; }
      if (rootRef.current) rootRef.current.position.y = nextState.position.y + (moving && !reducedMotion ? Math.abs(Math.sin(t * (nextState.state === 'chasing' ? 9.5 : 4))) * 0.025 : 0);
    }
    const chasing = nextState.state === 'chasing'; const alert = nextState.state === 'suspicious' || nextState.state === 'investigating' || nextState.state === 'searching'; const eyeColor = chasing ? '#ff153f' : alert ? '#f0a23a' : '#8f2d32';
    for (const eye of [leftEyeRef.current, rightEyeRef.current]) if (eye) { eye.color.set(eyeColor); eye.emissive.set(eyeColor); eye.emissiveIntensity = chasing ? 4.2 : alert ? 2.5 : 1.1; }

    syncAccumRef.current += delta; if (syncAccumRef.current >= 0.08) { syncAccumRef.current = 0; const dist = Math.hypot(store.playerPosition.x - nextState.position.x, store.playerPosition.y - nextState.position.y, store.playerPosition.z - nextState.position.z); updateWatcherTelemetry(nextState.state, dist); }
  });

  return (
    <group ref={rootRef} position={[0, 0, -24.5]} name="watcher-entity">
      <mesh position={[0, 0.72, 0]} castShadow><cylinderGeometry args={[0.24, 0.42, 1.44, 12]} /><meshStandardMaterial color="#090a0d" roughness={0.98}/></mesh>
      <mesh position={[0, 1.48, 0.04]} castShadow><boxGeometry args={[0.68, 0.54, 0.36]} /><meshStandardMaterial color="#111318" roughness={0.88}/></mesh>
      <mesh ref={leftArmRef} position={[-0.42, 1.18, 0.06]} castShadow><capsuleGeometry args={[0.09, 0.82, 5, 8]} /><meshStandardMaterial color="#15171c" roughness={0.9}/></mesh>
      <mesh ref={rightArmRef} position={[0.42, 1.18, 0.06]} castShadow><capsuleGeometry args={[0.09, 0.82, 5, 8]} /><meshStandardMaterial color="#15171c" roughness={0.9}/></mesh>
      <group ref={headRef} position={[0, 1.91, 0.08]}>
        <mesh castShadow><sphereGeometry args={[0.21, 16, 12]} /><meshStandardMaterial color="#25272b" roughness={0.82}/></mesh>
        <mesh position={[-0.07, 0.02, 0.185]}><sphereGeometry args={[0.028, 8, 8]} /><meshStandardMaterial ref={leftEyeRef} color="#8f2d32" emissive="#8f2d32" emissiveIntensity={1.1}/></mesh>
        <mesh position={[0.07, 0.02, 0.185]}><sphereGeometry args={[0.028, 8, 8]} /><meshStandardMaterial ref={rightEyeRef} color="#8f2d32" emissive="#8f2d32" emissiveIntensity={1.1}/></mesh>
      </group>
    </group>
  );
}
