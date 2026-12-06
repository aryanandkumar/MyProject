import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSettingsStore } from '../../systems/settings/settingsStore';

interface FlickeringLightProps {
  position: [number, number, number];
  color?: string;
  baseIntensity?: number;
  distance?: number;
  seed?: number;
  castShadow?: boolean;
  flickerStrength?: number;
}

export function FlickeringLight({
  position,
  color = '#f0b26c',
  baseIntensity = 5.5,
  distance = 17,
  seed = 1,
  castShadow = false,
  flickerStrength = 0.16,
}: FlickeringLightProps) {
  const lightRef = useRef<THREE.PointLight>(null);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  useFrame((state) => {
    if (!lightRef.current) return;
    if (reducedMotion) {
      lightRef.current.intensity = baseIntensity;
      return;
    }
    const t = state.clock.elapsedTime + seed * 13.7;
    const wave =
      Math.sin(t * 5.2) * 0.45 + Math.sin(t * 11.3) * 0.35 + Math.sin(t * 2.1) * 0.2;
    const dip = Math.sin(t * 0.7) > 0.96 ? -0.25 : 0;
    lightRef.current.intensity = Math.max(
      baseIntensity * 0.55,
      baseIntensity * (1 + wave * flickerStrength + dip)
    );
  });

  return (
    <group position={position}>
      <pointLight
        ref={lightRef}
        color={color}
        intensity={baseIntensity}
        distance={distance}
        decay={1.4}
        castShadow={castShadow}
        shadow-bias={-0.002}
      />
      {/* Brass sconce fixture */}
      <mesh>
        <boxGeometry args={[0.12, 0.24, 0.12]} />
        <meshStandardMaterial color="#3b2f24" metalness={0.65} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.14, 0.04]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.8}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
