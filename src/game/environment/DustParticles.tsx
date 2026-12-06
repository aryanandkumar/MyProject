import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSettingsStore } from '../../systems/settings/settingsStore';

interface DustParticlesProps {
  count: number;
  bounds?: [number, number, number];
  origin?: [number, number, number];
}

export function DustParticles({
  count,
  bounds = [12, 4, 14],
  origin = [0, 2.1, 0],
}: DustParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = origin[0] + (Math.random() - 0.5) * bounds[0];
      pos[i * 3 + 1] = origin[1] + (Math.random() - 0.5) * bounds[1];
      pos[i * 3 + 2] = origin[2] + (Math.random() - 0.5) * bounds[2];
      spd[i] = 0.08 + Math.random() * 0.16;
    }
    return { positions: pos, speeds: spd };
  }, [count, bounds, origin]);

  useFrame((state, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    const minY = origin[1] - bounds[1] * 0.5;
    const maxY = origin[1] + bounds[1] * 0.5;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      arr[idx] += Math.sin(t * 0.4 + i) * 0.0018;
      arr[idx + 1] += speeds[i] * delta;
      if (arr[idx + 1] > maxY) {
        arr[idx + 1] = minY;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#c8bfb0"
        size={0.035}
        transparent
        opacity={0.35}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
