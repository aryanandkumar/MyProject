import { useEffect } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { CreditsModal } from './components/ui/CreditsModal';
import { GameOverScreen } from './components/ui/GameOverScreen';
import { HowToPlayModal } from './components/ui/HowToPlayModal';
import { InventoryModal } from './components/ui/InventoryModal';
import { MainMenu } from './components/ui/MainMenu';
import { NoteModal } from './components/ui/NoteModal';
import { PauseMenu } from './components/ui/PauseMenu';
import { PuzzleModal } from './components/ui/PuzzleModal';
import { SettingsModal } from './components/ui/SettingsModal';
import { VictoryScreen } from './components/ui/VictoryScreen';
import { disposeMansionTextures } from './game/environment/ProceduralTextures';
import { audioEngine } from './systems/audio/AudioEngine';
import { HorrorDirector } from './systems/audio/HorrorDirector';
import { useGameStore } from './systems/progression/gameStore';
import { useSettingsStore } from './systems/settings/settingsStore';

export function App() {
  const phase = useGameStore((s) => s.phase);
  const menuModal = useGameStore((s) => s.menuModal);
  const setMenuModal = useGameStore((s) => s.setMenuModal);
  const inventoryOpen = useGameStore((s) => s.inventoryOpen);
  const activePuzzle = useGameStore((s) => s.activePuzzle);
  const activeNote = useGameStore((s) => s.activeNote);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  // Sync audio settings whenever settings store updates
  const settings = useSettingsStore();
  useEffect(() => {
    audioEngine.applySettings(settings);
  }, [settings]);

  // Clean up procedural GPU textures and audio context on unmount
  useEffect(() => {
    return () => {
      disposeMansionTextures();
      audioEngine.dispose();
    };
  }, []);

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden bg-[#070709] text-stone-200 ${
        reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      <GameCanvas />
      <HorrorDirector />

      {phase === 'menu' && <MainMenu />}

      {phase === 'menu' && menuModal === 'settings' && (
        <SettingsModal onClose={() => setMenuModal('none')} />
      )}
      {phase === 'menu' && menuModal === 'howToPlay' && (
        <HowToPlayModal onClose={() => setMenuModal('none')} />
      )}
      {phase === 'menu' && menuModal === 'credits' && (
        <CreditsModal onClose={() => setMenuModal('none')} />
      )}

      {phase === 'playing' && inventoryOpen && <InventoryModal />}
      {phase === 'playing' && activePuzzle !== null && <PuzzleModal />}
      {phase === 'playing' && activeNote !== null && <NoteModal />}

      {phase === 'paused' && <PauseMenu />}
      {phase === 'gameover' && <GameOverScreen />}
      {phase === 'victory' && <VictoryScreen />}
    </div>
  );
}

export default App;
