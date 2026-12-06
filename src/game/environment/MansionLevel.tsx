import { useMemo } from 'react';
import { GRAPHICS_PRESETS, PALETTE } from '../../config/gameConfig';
import { useGameStore } from '../../systems/progression/gameStore';
import { useSettingsStore } from '../../systems/settings/settingsStore';
import {
  FINAL_ESCAPE_POS,
  LAB_CONSOLE_POSITION,
  LIBRARY_BOOKSHELF_POS,
  STORAGE_BREAKER_POS,
  WORLD_PICKUPS,
} from '../interaction/WorldInteractables';
import { DustParticles } from './DustParticles';
import { FlickeringLight } from './FlickeringLight';
import { MansionDoors } from './MansionDoors';
import { getMansionTextures } from './ProceduralTextures';
import { WatcherEntity } from '../enemy/WatcherEntity';

export function MansionLevel() {
  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const brightness = useSettingsStore((s) => s.brightness);
  const collectedWorldItems = useGameStore((s) => s.collectedWorldItems);
  const completedPuzzles = useGameStore((s) => s.completedPuzzles);

  const preset = GRAPHICS_PRESETS[graphicsQuality];
  const textures = useMemo(() => getMansionTextures(), []);

  const ambientIntensity = 0.62 * brightness;
  const labUnlocked = completedPuzzles.includes('symbol_sequence');
  const booksSolved = completedPuzzles.includes('library_books');
  const powerSolved = completedPuzzles.includes('electrical_circuit');
  const exitSolved = completedPuzzles.includes('final_escape');

  return (
    <group>
      <color attach="background" args={[PALETTE.deepBlack]} />
      <fogExp2 attach="fog" args={[PALETTE.fogColor, preset.fogDensity]} />
      <ambientLight intensity={ambientIntensity} color="#b4beb9" />
      <hemisphereLight args={['#6e7d78', '#33241a', 0.68 * brightness]} />

      {/* ========================================================= */}
      {/* AREA 1: ENTRANCE HALL (X [-7, 7], Z [-8, 8], Y=0, H=4.6)  */}
      {/* ========================================================= */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow={preset.shadows}>
          <planeGeometry args={[14, 16]} />
          <meshStandardMaterial map={textures.woodFloor} roughness={0.82} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow={preset.shadows}>
          <planeGeometry args={[2.5, 14.8]} />
          <meshStandardMaterial map={textures.carpetRunner} roughness={0.94} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.6, 0]}>
          <planeGeometry args={[14, 16]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.95} />
        </mesh>
        {/* North wall split around Corridor doorway X [-1.1, 1.1] */}
        <mesh position={[-4.05, 2.3, -8]} receiveShadow={preset.shadows}>
          <boxGeometry args={[5.9, 4.6, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[4.05, 2.3, -8]} receiveShadow={preset.shadows}>
          <boxGeometry args={[5.9, 4.6, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.68, -8]}>
          <boxGeometry args={[2.2, 1.84, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        {/* South, West, East walls */}
        <mesh position={[0, 2.3, 8]} receiveShadow={preset.shadows}>
          <boxGeometry args={[14, 4.6, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[-7, 2.3, 0]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 4.6, 16]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[7, 2.3, 0]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 4.6, 16]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>

        {/* Pillars */}
        {[
          [-3.7, -3.7],
          [3.7, -3.7],
          [-3.7, 3.7],
          [3.7, 3.7],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 2.3, pz]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
            <boxGeometry args={[0.72, 4.6, 0.72]} />
            <meshStandardMaterial map={textures.stonePillar} roughness={0.86} />
          </mesh>
        ))}

        {/* East Side Table & West Trunk */}
        <mesh position={[5.8, 0.95, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
          <boxGeometry args={[1.4, 0.12, 2.8]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.7} />
        </mesh>
        <mesh position={[5.8, 0.45, 0]}>
          <boxGeometry args={[1.15, 0.9, 2.4]} />
          <meshStandardMaterial color="#18110d" roughness={0.8} />
        </mesh>
        <mesh position={[-5.85, 0.44, 2.3]} castShadow={preset.shadows}>
          <boxGeometry args={[1.25, 0.88, 1.4]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.85} />
        </mesh>

        <FlickeringLight
          position={[-6.76, 2.35, -3.5]}
          color={PALETTE.warmSconce}
          baseIntensity={6.5 * brightness}
          distance={18}
          seed={1}
          castShadow={preset.shadows}
        />
        <FlickeringLight
          position={[6.76, 2.35, 3.5]}
          color={PALETTE.warmSconce}
          baseIntensity={6.0 * brightness}
          distance={18}
          seed={2}
        />
        <pointLight
          position={[0, 4.1, 0]}
          color="#d8ccb8"
          intensity={5.5 * brightness}
          distance={20}
          decay={1.3}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 2: MAIN CORRIDOR (X [-3, 3], Z [-28, -8], Y=0, H=4)  */}
      {/* ========================================================= */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18]} receiveShadow={preset.shadows}>
          <planeGeometry args={[6, 20]} />
          <meshStandardMaterial map={textures.woodFloor} roughness={0.84} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -18]}>
          <planeGeometry args={[1.8, 18.8]} />
          <meshStandardMaterial map={textures.carpetRunner} roughness={0.95} />
        </mesh>
        {/* Cross-wing carpet path guiding left to Library and right to Storage Room */}
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.009, -16]}>
          <planeGeometry args={[1.6, 5.8]} />
          <meshStandardMaterial map={textures.carpetRunner} roughness={0.95} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.0, -18]}>
          <planeGeometry args={[6, 20]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.95} />
        </mesh>
        {/* West wall split around Library door Z [-17.1, -14.9] */}
        <mesh position={[-3, 2, -11.45]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 4, 6.9]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[-3, 2, -22.55]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 4, 10.9]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[-3, 3.38, -16]}>
          <boxGeometry args={[0.25, 1.24, 2.2]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        {/* East wall split around Storage door Z [-17.1, -14.9] */}
        <mesh position={[3, 2, -11.45]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 4, 6.9]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[3, 2, -22.55]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 4, 10.9]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[3, 3.38, -16]}>
          <boxGeometry args={[0.25, 1.24, 2.2]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        {/* North wall split around Lab door X [-1.1, 1.1] */}
        <mesh position={[-2.05, 2, -28]} receiveShadow={preset.shadows}>
          <boxGeometry args={[1.9, 4, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[2.05, 2, -28]} receiveShadow={preset.shadows}>
          <boxGeometry args={[1.9, 4, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.38, -28]}>
          <boxGeometry args={[2.2, 1.24, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        {/* Corridor console table */}
        <mesh position={[2.5, 0.5, -22.5]}>
          <boxGeometry args={[0.75, 1.0, 1.8]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.8} />
        </mesh>

        <FlickeringLight
          position={[-2.75, 2.5, -13]}
          color={PALETTE.warmSconce}
          baseIntensity={5.8 * brightness}
          distance={18}
          seed={5}
        />
        <FlickeringLight
          position={[2.75, 2.5, -23.5]}
          color={PALETTE.coldLamp}
          baseIntensity={5.5 * brightness}
          distance={18}
          seed={6}
          flickerStrength={0.22}
        />
        <pointLight
          position={[0, 3.6, -16]}
          color="#cfc3ae"
          intensity={4.5 * brightness}
          distance={16}
          decay={1.4}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 3: LIBRARY (X [-15, -3], Z [-23, -11], Y=0, H=4)     */}
      {/* ========================================================= */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0, -17]} receiveShadow={preset.shadows}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial map={textures.woodFloor} roughness={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[-9, 4, -17]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.95} />
        </mesh>
        <mesh position={[-9, 2, -23]} receiveShadow={preset.shadows}>
          <boxGeometry args={[12, 4, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[-9, 2, -11]} receiveShadow={preset.shadows}>
          <boxGeometry args={[12, 4, 0.25]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        <mesh position={[-15, 2, -17]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 4, 12]} />
          <meshStandardMaterial map={textures.wallpaper} roughness={0.88} />
        </mesh>
        {/* Bookshelves & Reading Table */}
        <mesh position={[-10, 1.5, -22.35]} castShadow={preset.shadows}>
          <boxGeometry args={[7.2, 3.0, 0.8]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.82} />
        </mesh>
        {/* Colored chronicle books on the north shelf */}
        <group position={[LIBRARY_BOOKSHELF_POS.x, 1.45, LIBRARY_BOOKSHELF_POS.z]}>
          {['#7a2026', '#24252b', '#2b5941', '#a89f8d'].map((c, idx) => (
            <mesh key={c} position={[-0.45 + idx * 0.3, 0, 0]}>
              <boxGeometry args={[0.18, 0.42, 0.25]} />
              <meshStandardMaterial
                color={c}
                emissive={booksSolved ? '#3a8c57' : c}
                emissiveIntensity={booksSolved ? 0.5 : 0.15}
              />
            </mesh>
          ))}
        </group>
        <mesh position={[-14.35, 1.5, -17]} castShadow={preset.shadows}>
          <boxGeometry args={[0.8, 3.0, 7.0]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.82} />
        </mesh>
        <mesh position={[-9, 0.48, -16.5]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
          <boxGeometry args={[2.6, 0.92, 2.2]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.75} />
        </mesh>

        <FlickeringLight
          position={[-9, 2.8, -16.5]}
          color={PALETTE.warmSconce}
          baseIntensity={6.8 * brightness}
          distance={18}
          seed={7}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 4: STORAGE ROOM (X [3, 12], Z [-22, -12], Y=0, H=3.6)*/}
      {/* ========================================================= */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.5, 0, -17]} receiveShadow={preset.shadows}>
          <planeGeometry args={[9, 10]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[7.5, 3.6, -17]}>
          <planeGeometry args={[9, 10]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.95} />
        </mesh>
        <mesh position={[7.5, 1.8, -22]} receiveShadow={preset.shadows}>
          <boxGeometry args={[9, 3.6, 0.25]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[7.5, 1.8, -12]} receiveShadow={preset.shadows}>
          <boxGeometry args={[9, 3.6, 0.25]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[12, 1.8, -17]} receiveShadow={preset.shadows}>
          <boxGeometry args={[0.25, 3.6, 10]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        {/* Crates & Rack */}
        <mesh position={[6.95, 0.7, -20.5]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
          <boxGeometry args={[1.4, 1.4, 1.4]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.88} />
        </mesh>
        <mesh position={[10.65, 0.9, -14]} castShadow={preset.shadows}>
          <boxGeometry args={[1.5, 1.8, 1.8]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.88} />
        </mesh>
        <mesh position={[11.2, 1.3, -19.2]}>
          <boxGeometry args={[1.0, 2.6, 4.2]} />
          <meshStandardMaterial map={textures.rustedMetal} roughness={0.7} />
        </mesh>
        {/* Storage Electrical Breaker Box */}
        <group position={[STORAGE_BREAKER_POS.x - 0.65, 1.4, STORAGE_BREAKER_POS.z]}>
          <mesh>
            <boxGeometry args={[0.25, 0.75, 0.65]} />
            <meshStandardMaterial map={textures.rustedMetal} roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[-0.14, 0.18, 0]}>
            <boxGeometry args={[0.04, 0.14, 0.28]} />
            <meshStandardMaterial
              color={powerSolved ? '#44aa66' : '#b83232'}
              emissive={powerSolved ? '#44aa66' : '#b83232'}
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>

        <FlickeringLight
          position={[7.5, 2.9, -17]}
          color="#d4b386"
          baseIntensity={5.2 * brightness}
          distance={16}
          seed={8}
          flickerStrength={0.2}
        />
      </group>

      {/* ========================================================= */}
      {/* AREA 5: LAB DESCENT RAMP (X [-2, 2], Z [-34, -28])        */}
      {/* ========================================================= */}
      <group>
        {/* Sloped floor from (z=-28, y=0) to (z=-34, y=-2.4): length = sqrt(6^2 + 2.4^2) = 6.462m, pitch = atan2(2.4, 6) = 0.3805 rad */}
        <mesh
          position={[0, -1.2, -31]}
          rotation={[Math.atan2(2.4, 6), 0, 0]}
          receiveShadow={preset.shadows}
        >
          <boxGeometry args={[4, 0.2, 6.5]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[-2, 0.2, -31]}>
          <boxGeometry args={[0.25, 5.6, 6.4]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[2, 0.2, -31]}>
          <boxGeometry args={[0.25, 5.6, 6.4]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.6, -31]} rotation={[Math.atan2(2.4, 6), 0, 0]}>
          <boxGeometry args={[4.2, 0.2, 6.6]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.95} />
        </mesh>
      </group>

      {/* ========================================================= */}
      {/* AREA 6: UNDERGROUND LAB (X [-8, 8], Z [-46, -34], Y=-2.4) */}
      {/* ========================================================= */}
      <group position={[0, -2.4, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} receiveShadow={preset.shadows}>
          <planeGeometry args={[16, 12]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.62} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.0, -40]}>
          <planeGeometry args={[16, 12]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.92} />
        </mesh>
        {/* South wall split around ramp X [-2, 2] */}
        <mesh position={[-5, 2, -34]}>
          <boxGeometry args={[6, 4, 0.25]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.75} />
        </mesh>
        <mesh position={[5, 2, -34]}>
          <boxGeometry args={[6, 4, 0.25]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.75} />
        </mesh>
        {/* North wall split around Basement door X [-1.1, 1.1] */}
        <mesh position={[-4.55, 2, -46]}>
          <boxGeometry args={[6.9, 4, 0.25]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.75} />
        </mesh>
        <mesh position={[4.55, 2, -46]}>
          <boxGeometry args={[6.9, 4, 0.25]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.75} />
        </mesh>
        <mesh position={[0, 3.38, -46]}>
          <boxGeometry args={[2.2, 1.24, 0.25]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.75} />
        </mesh>
        <mesh position={[-8, 2, -40]}>
          <boxGeometry args={[0.25, 4, 12]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.75} />
        </mesh>
        <mesh position={[8, 2, -40]}>
          <boxGeometry args={[0.25, 4, 12]} />
          <meshStandardMaterial map={textures.labTile} roughness={0.75} />
        </mesh>

        {/* Lab Bench & Containment Cylinders */}
        <mesh position={[-5.5, 0.5, -40.5]}>
          <boxGeometry args={[2.2, 1.0, 3.8]} />
          <meshStandardMaterial map={textures.rustedMetal} roughness={0.55} metalness={0.5} />
        </mesh>
        {[
          [5.3, -37.7],
          [5.3, -42.7],
        ].map(([tx, tz], i) => (
          <group key={i} position={[tx, 1.8, tz]}>
            <mesh>
              <cylinderGeometry args={[0.68, 0.68, 3.4, 16]} />
              <meshStandardMaterial
                color="#2a4f44"
                emissive="#1a3b31"
                emissiveIntensity={0.6}
                transparent
                opacity={0.72}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}

        {/* Lab Override Console */}
        <group position={[LAB_CONSOLE_POSITION.x, 1.0, LAB_CONSOLE_POSITION.z - 0.1]}>
          <mesh>
            <boxGeometry args={[0.85, 1.3, 0.45]} />
            <meshStandardMaterial map={textures.rustedMetal} roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.35, 0.24]}>
            <boxGeometry args={[0.5, 0.28, 0.04]} />
            <meshStandardMaterial
              color={labUnlocked ? '#44aa66' : '#b83232'}
              emissive={labUnlocked ? '#44aa66' : '#b83232'}
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>

        <FlickeringLight
          position={[0, 3.4, -40]}
          color={PALETTE.coldLamp}
          baseIntensity={6.8 * brightness}
          distance={20}
          seed={9}
        />
        <pointLight position={[0, 2.2, -31]} color="#9dc0b6" intensity={3.5 * brightness} distance={12} decay={1.4} />
      </group>

      {/* ========================================================= */}
      {/* AREA 7: BASEMENT & SECRET EXIT (Z [-65, -46], Y=-2.4)     */}
      {/* ========================================================= */}
      <group position={[0, -2.4, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -53]} receiveShadow={preset.shadows}>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.92} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.8, -53]}>
          <planeGeometry args={[14, 14]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.96} />
        </mesh>
        <mesh position={[-7, 1.9, -53]}>
          <boxGeometry args={[0.25, 3.8, 14]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[7, 1.9, -53]}>
          <boxGeometry args={[0.25, 3.8, 14]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        {/* North wall split around Exit Gate X [-1.1, 1.1] */}
        <mesh position={[-4.05, 1.9, -60]}>
          <boxGeometry args={[5.9, 3.8, 0.25]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[4.05, 1.9, -60]}>
          <boxGeometry args={[5.9, 3.8, 0.25]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.25, -60]}>
          <boxGeometry args={[2.2, 1.1, 0.25]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>

        {/* Boiler & Crates */}
        <mesh position={[-5.4, 1.4, -53.5]}>
          <cylinderGeometry args={[1.0, 1.0, 2.8, 14]} />
          <meshStandardMaterial map={textures.rustedMetal} roughness={0.7} metalness={0.5} />
        </mesh>
        <mesh position={[5.3, 0.35, -52.0]}>
          <boxGeometry args={[2.0, 0.7, 2.4]} />
          <meshStandardMaterial map={textures.darkWoodTrim} roughness={0.85} />
        </mesh>

        {/* Secret Exit Tunnel (Z [-65, -60]) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -62.5]}>
          <planeGeometry args={[3.2, 5]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.4, -62.5]}>
          <planeGeometry args={[3.2, 5]} />
          <meshStandardMaterial map={textures.ceilingPlaster} roughness={0.96} />
        </mesh>
        <mesh position={[-1.6, 1.7, -62.5]}>
          <boxGeometry args={[0.2, 3.4, 5]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[1.6, 1.7, -62.5]}>
          <boxGeometry args={[0.2, 3.4, 5]} />
          <meshStandardMaterial map={textures.stonePillar} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.7, -65]}>
          <boxGeometry args={[3.2, 3.4, 0.25]} />
          <meshStandardMaterial color="#8bb59b" emissive="#2c5942" emissiveIntensity={0.8} />
        </mesh>

        {/* Secret Exit Lock Mechanism */}
        <group position={[FINAL_ESCAPE_POS.x, 1.2, FINAL_ESCAPE_POS.z]}>
          <mesh>
            <boxGeometry args={[0.6, 0.9, 0.36]} />
            <meshStandardMaterial map={textures.rustedMetal} roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.2, 0.2]}>
            <boxGeometry args={[0.32, 0.2, 0.04]} />
            <meshStandardMaterial
              color={exitSolved ? '#44aa66' : '#b83232'}
              emissive={exitSolved ? '#44aa66' : '#b83232'}
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>

        <FlickeringLight
          position={[0, 3.1, -53]}
          color="#d98c6c"
          baseIntensity={5.8 * brightness}
          distance={18}
          seed={10}
        />
        <pointLight position={[0, 2.4, -63.5]} color="#88e0b2" intensity={5.2 * brightness} distance={12} decay={1.3} />
      </group>

      {/* Interactive Doors */}
      <MansionDoors />

      {/* Enemy AI: The Watcher */}
      <WatcherEntity />

      {/* Visible World Pickups with glowing beacon halos */}
      {WORLD_PICKUPS.map((pickup) => {
        if (collectedWorldItems.includes(pickup.worldId)) return null;
        return (
          <group
            key={pickup.worldId}
            position={[pickup.position.x, pickup.position.y, pickup.position.z]}
          >
            <mesh>
              <boxGeometry args={[0.3, 0.18, 0.3]} />
              <meshStandardMaterial
                color={pickup.color}
                emissive={pickup.color}
                emissiveIntensity={1.25}
                roughness={0.3}
                metalness={0.45}
              />
            </mesh>
            {/* Subtle vertical beacon shaft so pickups are unmistakable */}
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.015, 0.08, 0.75, 8]} />
              <meshStandardMaterial
                color={pickup.color}
                emissive={pickup.color}
                emissiveIntensity={1.5}
                transparent
                opacity={0.48}
              />
            </mesh>
          </group>
        );
      })}

      {/* Dust Motes */}
      <DustParticles count={preset.dustCount} bounds={[12, 3.8, 14]} origin={[0, 2.0, 0]} />
    </group>
  );
}
