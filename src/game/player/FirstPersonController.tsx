import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FLASHLIGHT_CONFIG, PLAYER_CONFIG } from '../../config/gameConfig';
import { audioEngine } from '../../systems/audio/AudioEngine';
import { useGameStore } from '../../systems/progression/gameStore';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import type { PlayerInputState } from '../../types/game';
import {
  getActiveMansionColliders,
  getAreaAtPosition,
  getFloorHeightAt,
} from '../environment/MansionData';
import { detectBestInteractable } from '../interaction/InteractionDetector';
import {
  buildActiveInteractables,
  executeInteraction,
} from '../interaction/WorldInteractables';
import {
  clampPitch,
  createInitialPlayerPhysics,
  normalizeYaw,
  stepPlayerMovement,
} from './movementLogic';

export interface TouchLookDelta {
  dx: number;
  dy: number;
}

interface FirstPersonControllerProps {
  touchInputRef: React.MutableRefObject<{
    moveX: number;
    moveY: number;
    sprint: boolean;
    crouch: boolean;
  }>;
  touchLookRef: React.MutableRefObject<TouchLookDelta>;
}

export function FirstPersonController({
  touchInputRef,
  touchLookRef,
}: FirstPersonControllerProps) {
  const { camera, gl } = useThree();
  const phase = useGameStore((s) => s.phase);
  const runId = useGameStore((s) => s.runId);
  const respawnNonce = useGameStore((s) => s.respawnNonce);
  const isFlashlightOn = useGameStore((s) => s.isFlashlightOn);
  const battery = useGameStore((s) => s.battery);
  const openDoorIds = useGameStore((s) => s.openDoorIds);
  const toggleFlashlight = useGameStore((s) => s.toggleFlashlight);
  const drainBattery = useGameStore((s) => s.drainBattery);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const updatePlayerRuntime = useGameStore((s) => s.updatePlayerRuntime);
  const setActivePrompt = useGameStore((s) => s.setActivePrompt);
  const addElapsedTime = useGameStore((s) => s.addElapsedTime);
  const triggerVictory = useGameStore((s) => s.triggerVictory);

  const sensitivity = useSettingsStore((s) => s.mouseSensitivity);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  const physicsRef = useRef(
    createInitialPlayerPhysics(
      useGameStore.getState().playerPosition,
      useGameStore.getState().playerYaw
    )
  );
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    turnLeft: false,
    turnRight: false,
    lookUp: false,
    lookDown: false,
    sprint: false,
    crouch: false,
  });
  const dragLookRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const hudSyncAccumRef = useRef(0);
  const headBobPhaseRef = useRef(0);

  const spotLightRef = useRef<THREE.SpotLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);
  const lookDirVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const scene = camera.parent;
    if (!scene) return;
    scene.add(spotTarget);
    return () => {
      scene.remove(spotTarget);
    };
  }, [camera, spotTarget]);

  useEffect(() => {
    const storeState = useGameStore.getState();
    const spawn = storeState.playerPosition;
    const yaw = storeState.playerYaw;
    physicsRef.current = createInitialPlayerPhysics(spawn, yaw);
    camera.position.set(spawn.x, spawn.y + PLAYER_CONFIG.standingEyeHeight, spawn.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(0, yaw, 0);
  }, [runId, respawnNonce, camera]);

  // Keyboard & Mouse-Drag look (cursor stays visible and never locked)
  useEffect(() => {
    const resetKeys = () => {
      keysRef.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        turnLeft: false,
        turnRight: false,
        lookUp: false,
        lookDown: false,
        sprint: false,
        crouch: false,
      };
      dragLookRef.current.active = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const store = useGameStore.getState();
      if (store.phase !== 'playing') return;

      if (e.code === 'Escape') {
        e.preventDefault();
        if (store.activePuzzle) {
          store.closePuzzle();
          return;
        }
        if (store.inventoryOpen) {
          store.closeInventory();
          return;
        }
        if (store.activeNote) {
          store.closeNote();
          return;
        }
        pauseGame();
        return;
      }

      if (e.code === 'KeyI' || e.code === 'Tab') {
        e.preventDefault();
        if (!e.repeat && !store.activePuzzle && !store.activeNote) {
          resetKeys();
          store.toggleInventory();
        }
        return;
      }

      if (store.activePuzzle || store.inventoryOpen || store.activeNote) {
        return;
      }

      switch (e.code) {
        case 'KeyW':
          keysRef.current.forward = true;
          break;
        case 'KeyS':
          keysRef.current.backward = true;
          break;
        case 'KeyA':
          keysRef.current.left = true;
          break;
        case 'KeyD':
          keysRef.current.right = true;
          break;
        case 'ArrowLeft':
          e.preventDefault();
          keysRef.current.turnLeft = true;
          break;
        case 'ArrowRight':
          e.preventDefault();
          keysRef.current.turnRight = true;
          break;
        case 'ArrowUp':
          e.preventDefault();
          keysRef.current.lookUp = true;
          break;
        case 'ArrowDown':
          e.preventDefault();
          keysRef.current.lookDown = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.sprint = true;
          break;
        case 'KeyC':
          if (!e.repeat) {
            keysRef.current.crouch = !keysRef.current.crouch;
          }
          break;
        case 'KeyF':
          if (!e.repeat) {
            toggleFlashlight();
            audioEngine.playFlashlightToggle();
          }
          break;
        case 'KeyE':
          if (!e.repeat && store.activePrompt) {
            executeInteraction(store.activePrompt.id);
          }
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
          keysRef.current.forward = false;
          break;
        case 'KeyS':
          keysRef.current.backward = false;
          break;
        case 'KeyA':
          keysRef.current.left = false;
          break;
        case 'KeyD':
          keysRef.current.right = false;
          break;
        case 'ArrowLeft':
          keysRef.current.turnLeft = false;
          break;
        case 'ArrowRight':
          keysRef.current.turnRight = false;
          break;
        case 'ArrowUp':
          keysRef.current.lookUp = false;
          break;
        case 'ArrowDown':
          keysRef.current.lookDown = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.sprint = false;
          break;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.target !== gl.domElement) return;
      if (useGameStore.getState().phase !== 'playing') return;
      dragLookRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!dragLookRef.current.active) return;
      if (useGameStore.getState().phase !== 'playing') return;

      const dx = e.clientX - dragLookRef.current.lastX;
      const dy = e.clientY - dragLookRef.current.lastY;
      dragLookRef.current.lastX = e.clientX;
      dragLookRef.current.lastY = e.clientY;

      const sens = PLAYER_CONFIG.baseLookSensitivity * sensitivity;
      physicsRef.current.yaw = normalizeYaw(physicsRef.current.yaw - dx * sens);
      physicsRef.current.pitch = clampPitch(physicsRef.current.pitch - dy * sens);
    };

    const handlePointerUp = () => {
      dragLookRef.current.active = false;
    };

    const handleWindowBlur = () => {
      resetKeys();
    };

    const domEl = gl.domElement;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [gl.domElement, pauseGame, sensitivity, toggleFlashlight]);

  const activeColliders = useMemo(
    () => getActiveMansionColliders(openDoorIds),
    [openDoorIds]
  );

  useFrame((state, delta) => {
    if (phase !== 'playing') return;
    const modalOpen =
      useGameStore.getState().activePuzzle !== null ||
      useGameStore.getState().inventoryOpen ||
      useGameStore.getState().activeNote !== null;
    if (modalOpen) return;

    const clampedDt = Math.min(delta, 0.05);
    addElapsedTime(clampedDt);

    // Arrow key camera turning for effortless laptop/keyboard play
    const turnInput = (keysRef.current.turnLeft ? 1 : 0) - (keysRef.current.turnRight ? 1 : 0);
    const pitchInput = (keysRef.current.lookUp ? 1 : 0) - (keysRef.current.lookDown ? 1 : 0);
    if (turnInput !== 0) {
      physicsRef.current.yaw = normalizeYaw(
        physicsRef.current.yaw + turnInput * PLAYER_CONFIG.keyTurnSpeed * sensitivity * clampedDt
      );
    }
    if (pitchInput !== 0) {
      physicsRef.current.pitch = clampPitch(
        physicsRef.current.pitch + pitchInput * PLAYER_CONFIG.keyTurnSpeed * 0.75 * sensitivity * clampedDt
      );
    }

    // Mobile touch look delta
    if (touchLookRef.current.dx !== 0 || touchLookRef.current.dy !== 0) {
      const touchSens = PLAYER_CONFIG.touchLookSensitivity * sensitivity;
      physicsRef.current.yaw = normalizeYaw(
        physicsRef.current.yaw - touchLookRef.current.dx * touchSens
      );
      physicsRef.current.pitch = clampPitch(
        physicsRef.current.pitch - touchLookRef.current.dy * touchSens
      );
      touchLookRef.current.dx = 0;
      touchLookRef.current.dy = 0;
    }

    const input: PlayerInputState = {
      forward: keysRef.current.forward,
      backward: keysRef.current.backward,
      left: keysRef.current.left,
      right: keysRef.current.right,
      sprint: keysRef.current.sprint || touchInputRef.current.sprint,
      crouch: keysRef.current.crouch || touchInputRef.current.crouch,
      moveX: touchInputRef.current.moveX,
      moveY: touchInputRef.current.moveY,
    };

    const next = stepPlayerMovement(
      physicsRef.current,
      input,
      activeColliders,
      delta,
      getFloorHeightAt
    );
    physicsRef.current = next;

    let bobOffset = 0;
    if (next.isMoving && !reducedMotion) {
      const bobFreq = next.isSprinting ? 12 : next.isCrouching ? 6 : 8.5;
      const bobAmp = next.isSprinting ? 0.04 : next.isCrouching ? 0.015 : 0.024;
      headBobPhaseRef.current += delta * bobFreq;
      bobOffset = Math.sin(headBobPhaseRef.current) * bobAmp;
    } else {
      headBobPhaseRef.current = 0;
    }

    camera.position.set(
      next.position.x,
      next.position.y + next.eyeHeight + bobOffset,
      next.position.z
    );
    camera.rotation.order = 'YXZ';
    camera.rotation.set(next.pitch, next.yaw, 0);

    // Flashlight drain & low-battery flicker
    if (isFlashlightOn && battery > 0) {
      drainBattery(FLASHLIGHT_CONFIG.drainPerSec * clampedDt);
    }

    if (fillLightRef.current) {
      fillLightRef.current.position.copy(camera.position);
    }

    if (spotLightRef.current) {
      lookDirVec.set(0, 0, -1).applyEuler(camera.rotation);
      spotLightRef.current.position.copy(camera.position).add(new THREE.Vector3(0, -0.06, 0));
      spotTarget.position.copy(camera.position).add(lookDirVec.clone().multiplyScalar(12));
      spotTarget.updateMatrixWorld();
      spotLightRef.current.target = spotTarget;

      let lightIntensity =
        isFlashlightOn && battery > 0 ? FLASHLIGHT_CONFIG.intensity : 0;
      if (lightIntensity > 0 && battery < FLASHLIGHT_CONFIG.lowBatteryThreshold && !reducedMotion) {
        const flicker = Math.sin(state.clock.elapsedTime * 27) > 0.72 ? 0.35 : 1;
        lightIntensity *= flicker;
      }
      spotLightRef.current.intensity = lightIntensity;
    }

    if (next.isMoving) {
      audioEngine.playFootstep(next.isSprinting, next.isCrouching);
    }

    if (next.position.z <= -62.2) {
      triggerVictory();
      return;
    }

    hudSyncAccumRef.current += delta;
    if (hudSyncAccumRef.current >= 0.066) {
      hudSyncAccumRef.current = 0;
      const currentArea = getAreaAtPosition(next.position.x, next.position.z);
      updatePlayerRuntime({
        stamina: next.stamina,
        isMoving: next.isMoving,
        isSprinting: next.isSprinting,
        isCrouching: next.isCrouching,
        position: next.position,
        yaw: next.yaw,
        currentArea,
      });

      lookDirVec.set(0, 0, -1).applyEuler(camera.rotation);
      const best = detectBestInteractable(
        { x: camera.position.x, y: camera.position.y, z: camera.position.z },
        { x: lookDirVec.x, y: lookDirVec.y, z: lookDirVec.z },
        buildActiveInteractables()
      );
      setActivePrompt(best ? { id: best.id, text: best.prompt } : null);
    }
  });

  return (
    <>
      <pointLight
        ref={fillLightRef}
        color="#d8dfd8"
        intensity={2.4}
        distance={9}
        decay={1.4}
      />
      <spotLight
        ref={spotLightRef}
        color="#fff6e0"
        intensity={isFlashlightOn && battery > 0 ? FLASHLIGHT_CONFIG.intensity : 0}
        distance={FLASHLIGHT_CONFIG.distance}
        angle={FLASHLIGHT_CONFIG.angle}
        penumbra={FLASHLIGHT_CONFIG.penumbra}
        decay={1.1}
      />
    </>
  );
}
