'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_PROGRESS,
  loadProgress,
  markItemComplete,
  PieceSkin,
  saveProgress,
  UserProgress,
} from '@/lib/progress';
import { tabletopAudio } from '@/lib/audio';
import { AppShell } from '@/components/layout/AppShell';

interface AppContextValue {
  progress: UserProgress;
  skin: PieceSkin;
  setSkin: (skin: PieceSkin) => void;
  toggleSound: () => void;
  setCoachEnabled: (enabled: boolean) => void;
  completeChapter: (id: string) => void;
  solvePuzzle: (id: string) => void;
  completeLesson: (id: string) => void;
  recordGameResult: (won: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);

  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    tabletopAudio.setMuted(loaded.soundMuted);
  }, []);

  const setSkin = useCallback((skin: PieceSkin) => {
    setProgress((prev) => saveProgress({ ...prev, preferredSkin: skin }));
  }, []);

  const toggleSound = useCallback(() => {
    setProgress((prev) => {
      const nextMuted = !prev.soundMuted;
      tabletopAudio.setMuted(nextMuted);
      return saveProgress({ ...prev, soundMuted: nextMuted });
    });
  }, []);

  const setCoachEnabled = useCallback((enabled: boolean) => {
    setProgress((prev) => saveProgress({ ...prev, coachEnabled: enabled }));
  }, []);

  const completeChapter = useCallback((id: string) => {
    setProgress((prev) => markItemComplete(prev, 'completedChapters', id));
  }, []);

  const solvePuzzle = useCallback((id: string) => {
    setProgress((prev) => markItemComplete(prev, 'solvedPuzzles', id));
  }, []);

  const completeLesson = useCallback((id: string) => {
    setProgress((prev) => markItemComplete(prev, 'completedLessons', id));
  }, []);

  const recordGameResult = useCallback((won: boolean) => {
    setProgress((prev) =>
      saveProgress({
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWon: prev.gamesWon + (won ? 1 : 0),
      })
    );
  }, []);

  return (
    <AppContext.Provider
      value={{
        progress,
        skin: progress.preferredSkin,
        setSkin,
        toggleSound,
        setCoachEnabled,
        completeChapter,
        solvePuzzle,
        completeLesson,
        recordGameResult,
      }}
    >
      <AppShell
        skin={progress.preferredSkin}
        onSkinChange={setSkin}
        soundMuted={progress.soundMuted}
        onToggleSound={toggleSound}
        streakCount={progress.streakCount}
      >
        {children}
      </AppShell>
    </AppContext.Provider>
  );
}

export function useAppProgress(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppProgress must be used within AppProvider');
  }
  return ctx;
}
