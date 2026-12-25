export type PieceSkin = 'story' | 'hybrid' | 'classic';

export interface UserProgress {
  completedChapters: string[];
  solvedPuzzles: string[];
  completedLessons: string[];
  gamesWon: number;
  gamesPlayed: number;
  preferredSkin: PieceSkin;
  soundMuted: boolean;
  coachEnabled: boolean;
  streakCount: number;
  lastActiveDate: string | null;
}

const STORAGE_KEY = 'river_and_palace_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  completedChapters: [],
  solvedPuzzles: [],
  completedLessons: [],
  gamesWon: 0,
  gamesPlayed: 0,
  preferredSkin: 'hybrid',
  soundMuted: false,
  coachEnabled: true,
  streakCount: 1,
  lastActiveDate: null,
};

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedChapters: Array.isArray(parsed.completedChapters)
        ? parsed.completedChapters
        : [],
      solvedPuzzles: Array.isArray(parsed.solvedPuzzles) ? parsed.solvedPuzzles : [],
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(next: UserProgress): UserProgress {
  if (typeof window === 'undefined') return next;
  const today = getTodayKey();
  const updated: UserProgress = {
    ...next,
    lastActiveDate: today,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function markItemComplete(
  current: UserProgress,
  bucket: 'completedChapters' | 'solvedPuzzles' | 'completedLessons',
  id: string
): UserProgress {
  if (current[bucket].includes(id)) return current;
  const today = getTodayKey();
  const isNewDay = current.lastActiveDate && current.lastActiveDate !== today;
  const next: UserProgress = {
    ...current,
    [bucket]: [...current[bucket], id],
    streakCount: isNewDay ? current.streakCount + 1 : Math.max(1, current.streakCount),
    lastActiveDate: today,
  };
  return saveProgress(next);
}
