import { useMemo } from 'react';
import { GRAPHICS_PRESETS, PALETTE } from '../../config/gameConfig';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import { DustParticles } from './DustParticles';
import { ENTRANCE_HALL_BOUNDS } from './EntranceHallData';
import { FlickeringLight } from './FlickeringLight';
import { getMansionTextures } from './ProceduralTextures';

export function EntranceHall() {
  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const brightness = useSettingsStore((s) => s.brightness);
  const preset = GRAPHICS_PRESETS[graphicsQuality];
  const textures = useMemo(() => getMansionTextures(), []);

  const { width, depth, height } = ENTRANCE_HALL_BOUNDS;
  const halfW = width / 2;
  const halfD = depth / 2;

  const ambientIntensity = 0.62 * brightness;

  return (
    <group>
      {/* Atmospheric fog and subtle fill lighting */}
      <color attach="background" args={[PALETTE.deepBlack]} />
      <fogExp2 attach="fog" args={[PALETTE.fogColor, preset.fogDensity]} />
      <ambientLight intensity={ambientIntensity} color="#b4beb9" />
      <hemisphereLight args={['#6e7d78', '#33241a', 0.68 * brightness]} />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow={preset.shadows}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={textures.woodFloor} roughness={0.82} metalness={0.05} />
      </mesh>

      {/* Center faded crimson carpet runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow={preset.shadows}>
        <planeGeometry args={[2.5, depth - 1.2]} />
        <meshStandardMaterial map={textures.carpetRunner} roughness={0.94} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.95} />
      </mesh>

      {/* Ceiling wooden beams */}
      {[-5.2, -1.7, 1.7, 5.2].map((zPos) => (
        <mesh key={zPos} position={[0, height - 0.14, zPos]} castShadow={preset.shadows}>
          <boxGeometry args={[width, 0.28, 0.34]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.8} />
        </mesh>
      ))}

      {/* Perimeter Walls */}
      {/* North Wall */}
      <mesh position={[0, height / 2, -halfD]} receiveShadow={preset.shadows}>
        <boxGeometry args={[width, height, 0.25]} />
        <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
      </mesh>
      {/* South Wall */}
      <mesh position={[0, height / 2, halfD]} receiveShadow={preset.shadows}>
        <boxGeometry args={[width, height, 0.25]} />
        <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
      </mesh>
      {/* West Wall */}
      <mesh position={[-halfW, height / 2, 0]} receiveShadow={preset.shadows}>
        <boxGeometry args={[0.25, height, depth]} />
        <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
      </mesh>
      {/* East Wall */}
      <mesh position={[halfW, height / 2, 0]} receiveShadow={preset.shadows}>
        <boxGeometry args={[0.25, height, depth]} />
        <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
      </mesh>

      {/* Wainscoting lower wood paneling */}
      <mesh position={[0, 0.55, -halfD + 0.14]}>
        <boxGeometry args={[width - 0.2, 1.1, 0.06]} />
        <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.55, halfD - 0.14]}>
        <boxGeometry args={[width - 0.2, 1.1, 0.06]} />
        <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.78} />
      </mesh>
      <mesh position={[-halfW + 0.14, 0.55, 0]}>
        <boxGeometry args={[0.06, 1.1, depth - 0.2]} />
        <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.78} />
      </mesh>
      <mesh position={[halfW - 0.14, 0.55, 0]}>
        <boxGeometry args={[0.06, 1.1, depth - 0.2]} />
        <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.78} />
      </mesh>

      {/* North Locked Corridor Door (target for Milestone 2 expansion) */}
      <group position={[0, 0, -halfD + 0.16]}>
        <mesh position={[0, 1.35, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
          <boxGeometry args={[1.6, 2.7, 0.12]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.72} />
        </mesh>
        {/* Door frame */}
        <mesh position={[-0.88, 1.4, 0.03]}>
          <boxGeometry args={[0.16, 2.85, 0.16]} />
          <meshStandardMaterial color="#17110d" roughness={0.7} />
        </mesh>
        <mesh position={[0.88, 1.4, 0.03]}>
          <boxGeometry args={[0.16, 2.85, 0.16]} />
          <meshStandardMaterial color="#17110d" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.82, 0.03]}>
          <boxGeometry args={[1.92, 0.18, 0.16]} />
          <meshStandardMaterial color="#17110d" roughness={0.7} />
        </mesh>
        {/* Brass doorknob */}
        <mesh position={[0.56, 1.15, 0.1]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#8d7244" metalness={0.8} roughness={0.35} />
        </mesh>
      </group>

      {/* South Heavy Barred Front Entrance Double Doors */}
      <group position={[0, 0, halfD - 0.16]}>
        <mesh position={[-0.65, 1.45, 0]} castShadow={preset.shadows}>
          <boxGeometry args={[1.25, 2.9, 0.12]} />
          <meshStandardMaterial color="#211611" roughness={0.78} />
        </mesh>
        <mesh position={[0.65, 1.45, 0]} castShadow={preset.shadows}>
          <boxGeometry args={[1.25, 2.9, 0.12]} />
          <meshStandardMaterial color="#211611" roughness={0.78} />
        </mesh>
        {/* Heavy iron bar across front doors */}
        <mesh position={[0, 1.3, -0.09]}>
          <boxGeometry args={[2.5, 0.12, 0.08]} />
          <meshStandardMaterial color="#27292c" metalness={0.7} roughness={0.5} />
        </mesh>
      </group>

      {/* Four Stone Pillars */}
      {[
        [-3.7, -3.7],
        [3.7, -3.7],
        [-3.7, 3.7],
        [3.7, 3.7],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, height / 2, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
            <boxGeometry args={[0.72, height, 0.72]} />
            <meshStandardMaterial map={textures.stonePillar} roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.92, 0.36, 0.92]} />
            <meshStandardMaterial color="#1e1f22" roughness={0.9} />
          </mesh>
          <mesh position={[0, height - 0.18, 0]}>
            <boxGeometry args={[0.92, 0.36, 0.92]} />
            <meshStandardMaterial color="#1e1f22" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Ornate Side Table (East) */}
      <group position={[5.8, 0, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
          <boxGeometry args={[1.4, 0.12, 2.8]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.7} />
        </mesh>
        {[
          [-0.58, -1.25],
          [0.58, -1.25],
          [-0.58, 1.25],
          [0.58, 1.25],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.45, lz]} castShadow={preset.shadows}>
            <boxGeometry args={[0.12, 0.9, 0.12]} />
            <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.75} />
          </mesh>
        ))}
        {/* Note paper & brass candlestick prop */}
        <mesh position={[-0.2, 1.02, 0.25]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[0.32, 0.015, 0.42]} />
          <meshStandardMaterial color="#b7ab94" roughness={0.9} />
        </mesh>
        <mesh position={[0.15, 1.15, -0.4]}>
          <cylinderGeometry args={[0.05, 0.09, 0.28, 10]} />
          <meshStandardMaterial color="#7b6136" metalness={0.7} roughness={0.4} />
        </mesh>
      </group>

      {/* Fallen Trunk / Crate (West) */}
      <mesh position={[-5.85, 0.44, 2.3]} rotation={[0, 0.14, 0]} castShadow={preset.shadows}>
        <boxGeometry args={[1.25, 0.88, 1.4]} />
        <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.85} />
      </mesh>

      {/* Framed Crooked Painting on West Wall */}
      <group position={[-halfW + 0.16, 2.25, -1.8]} rotation={[0, Math.PI / 2, 0.06]}>
        <mesh>
          <boxGeometry args={[1.6, 2.0, 0.08]} />
          <meshStandardMaterial color="#2a1d14" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.32, 1.72]} />
          <meshStandardMaterial color="#181c18" roughness={0.9} />
        </mesh>
      </group>

      {/* Atmospheric Flickering Sconces */}
      <FlickeringLight
        position={[-halfW + 0.24, 2.35, -3.5]}
        color={PALETTE.warmSconce}
        baseIntensity={6.5 * brightness}
        distance={18}
        seed={1}
        castShadow={preset.shadows}
      />
      <FlickeringLight
        position={[halfW - 0.24, 2.35, -3.5]}
        color={PALETTE.warmSconce}
        baseIntensity={6.0 * brightness}
        distance={18}
        seed={2}
      />
      <FlickeringLight
        position={[-halfW + 0.24, 2.35, 3.8]}
        color={PALETTE.coldLamp}
        baseIntensity={4.8 * brightness}
        distance={16}
        seed={3}
      />
      <FlickeringLight
        position={[halfW - 0.24, 2.35, 3.8]}
        color={PALETTE.warmSconce}
        baseIntensity={5.5 * brightness}
        distance={16}
        seed={4}
      />

      {/* Overhead chandelier glow */}
      <pointLight
        position={[0, height - 0.6, 0]}
        color="#d8ccb8"
        intensity={5.5 * brightness}
        distance={20}
        decay={1.3}
      />

      {/* Dust Motes */}
      <DustParticles count={preset.dustCount} bounds={[12, 3.8, 14]} origin={[0, 2.0, 0]} />
    </group>
  );
}
