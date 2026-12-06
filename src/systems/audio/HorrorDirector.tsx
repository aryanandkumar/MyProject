import { useEffect, useRef } from 'react';
import { useGameStore } from '../progression/gameStore';
import type { AreaId } from '../../types/game';
import { audioEngine } from './AudioEngine';

export function HorrorDirector() {
  const phase = useGameStore((s) => s.phase);
  const currentArea = useGameStore((s) => s.currentArea);
  const watcherState = useGameStore((s) => s.watcherState);
  const watcherDistance = useGameStore((s) => s.watcherDistance);
  const runId = useGameStore((s) => s.runId);
  const setStatusBanner = useGameStore((s) => s.setStatusBanner);
  const setCheckpoint = useGameStore((s) => s.setCheckpoint);

  const visitedAreasRef = useRef<Set<AreaId>>(new Set(['entrance_hall']));
  const prevWatcherStateRef = useRef(watcherState);

  useEffect(() => {
    visitedAreasRef.current = new Set(['entrance_hall']);
  }, [runId]);

  // Switch ambience / chase music cleanly based on game phase & Watcher state
  useEffect(() => {
    if (phase === 'playing') {
      audioEngine.startAmbience('mansion');
      if (watcherState === 'chasing') {
        audioEngine.startChaseMusic();
      } else {
        audioEngine.stopChaseMusic();
      }
    } else {
      audioEngine.stopChaseMusic();
      if (phase === 'menu') {
        audioEngine.startAmbience('menu');
      }
    }
  }, [phase, watcherState]);

  // Alert sting & heartbeat when Watcher notices player or stalks nearby
  useEffect(() => {
    if (phase !== 'playing') return;
    if (
      prevWatcherStateRef.current !== 'suspicious' &&
      watcherState === 'suspicious' &&
      watcherDistance < 16
    ) {
      audioEngine.playWatcherAlert();
    }
    prevWatcherStateRef.current = watcherState;

    if (watcherDistance < 11 && watcherState !== 'chasing') {
      audioEngine.playHeartbeat(Math.max(0.25, 1 - watcherDistance / 11));
    }
  }, [phase, watcherState, watcherDistance]);

  // First-visit atmospheric horror events per mansion area
  useEffect(() => {
    if (phase !== 'playing') return;
    if (visitedAreasRef.current.has(currentArea)) return;
    visitedAreasRef.current.add(currentArea);

    if (currentArea === 'main_corridor') {
      audioEngine.playDistantThud();
      setCheckpoint({ x: 0, y: 0, z: -6.2 }); // Safe threshold in Entrance Hall
      setStatusBanner('Heavy footsteps echo somewhere ahead in the dark corridor...');
    } else if (currentArea === 'library') {
      audioEngine.playDistantWhisper();
      setStatusBanner('A cold draft brushes past the bookshelves.');
    } else if (currentArea === 'storage_room') {
      audioEngine.playDistantThud();
    } else if (currentArea === 'underground_lab') {
      audioEngine.playDistantWhisper();
      setCheckpoint({ x: 0, y: -2.4, z: -35.2 });
      setStatusBanner('Checkpoint reached. Sub-Level Laboratory: emergency lights hum weakly.');
    } else if (currentArea === 'basement') {
      audioEngine.playDistantThud();
      setCheckpoint({ x: 0, y: -2.4, z: -47.2 });
      setStatusBanner('Checkpoint reached. The Basement smells of rust and damp stone.');
    }
  }, [phase, currentArea, setStatusBanner, setCheckpoint]);

  return null;
}
