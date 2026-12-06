import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import { EntranceHall } from './EntranceHall';

export function MenuBackdropScene() {
  const { camera } = useThree();
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const lookTarget = useRef(new THREE.Vector3(0, 1.55, -6.5));

  useFrame((state) => {
    if (reducedMotion) {
      camera.position.set(0.4, 1.75, 5.2);
      lookTarget.current.set(0, 1.5, -5.5);
      camera.lookAt(lookTarget.current);
      return;
    }

    const t = state.clock.elapsedTime * 0.14;
    camera.position.x = Math.sin(t) * 1.45;
    camera.position.y = 1.65 + Math.sin(t * 1.7) * 0.12;
    camera.position.z = 5.4 - ((Math.sin(t * 0.5) + 1) * 0.5) * 2.8;

    lookTarget.current.set(Math.sin(t * 0.7) * 0.8, 1.45, -6.5);
    camera.lookAt(lookTarget.current);
  });

  return <EntranceHall />;
}
