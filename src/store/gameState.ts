import { BadgeId, BadgeInfo, GameState, LeaderboardEntry, LevelProgress, QuestionBank } from '../types/game';
import { DEFAULT_QUESTION_BANK } from '../data/questionBank';

export const STORAGE_KEY = 'the-kalam-files-v1';
export const QUESTION_BANK_KEY = 'the-kalam-files-qbank-v2';

export const BADGE_CATALOG: Record<BadgeId, BadgeInfo> = {
  bronze: {
    id: 'bronze',
    title: 'Bronze Detective',
    subtitle: 'Score 500+ points in the investigation',
    color: '#cd7f32',
    icon: 'shield',
  },
  silver: {
    id: 'silver',
    title: 'Silver Detective',
    subtitle: 'Score 1,800+ points & unlock 3+ files',
    color: '#cbd5e1',
    icon: 'award',
  },
  gold: {
    id: 'gold',
    title: 'Gold Detective',
    subtitle: 'Score 3,500+ points or ace Level 5 first try',
    color: '#f5b942',
    icon: 'medal',
  },
  master: {
    id: 'master',
    title: 'Master Detective',
    subtitle: 'Complete all 6 files & solve THE KALAM FILES',
    color: '#38bdf8',
    icon: 'crown',
  },
  'timeline-ace': {
    id: 'timeline-ace',
    title: 'Chronology Ace',
    subtitle: 'Reconstructed Kalam’s day perfectly on the first try',
    color: '#34d399',
    icon: 'clock',
  },
  'streak-hunter': {
    id: 'streak-hunter',
    title: 'Sharp Streak',
    subtitle: 'Achieved 5 consecutive correct clues',
    color: '#fb7185',
    icon: 'flame',
  },
};

export function createInitialLevel(id: number, unlocked = false): LevelProgress {
  return {
    id,
    unlocked,
    completed: false,
    score: 0,
    correct: 0,
    incorrect: 0,
    hintsUsed: 0,
    bestStreak: 0,
    attempts: 0,
    timeTakenSec: 0,
    evidenceCollected: [],
    scoredKeys: [],
  };
}

export function createInitialState(preserveLeaderboard: LeaderboardEntry[] = [], preserveSettings?: GameState['settings']): GameState {
  return {
    player: null,
    levels: {
      1: createInitialLevel(1, true),
      2: createInitialLevel(2, false),
      3: createInitialLevel(3, false),
      4: createInitialLevel(4, false),
      5: createInitialLevel(5, false),
      6: createInitialLevel(6, false),
    },
    totalScore: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    totalHints: 0,
    unlockedBadges: [],
    settings: preserveSettings ?? {
      timersEnabled: true,
      projectorMode: false,
      soundMuted: false,
      musicEnabled: false,
      defaultMode: 'individual',
    },
    leaderboard: preserveLeaderboard,
    caseSolved: false,
  };
}

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      levels: {
        ...base.levels,
        ...(parsed.levels ?? {}),
      },
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
      },
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveGameState(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadQuestionBank(): QuestionBank {
  try {
    const raw = localStorage.getItem(QUESTION_BANK_KEY);
    if (!raw) return DEFAULT_QUESTION_BANK;
    const parsed = JSON.parse(raw) as Partial<QuestionBank>;
    return {
      ...DEFAULT_QUESTION_BANK,
      ...parsed,
    };
  } catch {
    return DEFAULT_QUESTION_BANK;
  }
}

export function saveQuestionBank(bank: QuestionBank) {
  try {
    localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify(bank));
  } catch {
    // Ignore storage errors
  }
}

export function resetQuestionBankStorage() {
  try {
    localStorage.removeItem(QUESTION_BANK_KEY);
  } catch {
    // Ignore
  }
}

export function getAccuracy(correct: number, incorrect: number): number {
  const total = correct + incorrect;
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function getRankTitle(state: GameState): string {
  if (state.unlockedBadges.includes('master') || state.caseSolved) return 'Master Detective';
  if (state.unlockedBadges.includes('gold') || state.totalScore >= 3500) return 'Gold Detective';
  if (state.unlockedBadges.includes('silver') || state.totalScore >= 1800) return 'Silver Detective';
  if (state.unlockedBadges.includes('bronze') || state.totalScore >= 500) return 'Bronze Detective';
  return 'Junior Detective';
}

export function evaluateNewBadges(state: GameState): BadgeId[] {
  const completedCount = Object.values(state.levels).filter((l) => l.completed).length;
  const fresh: BadgeId[] = [];
  const has = (b: BadgeId) => state.unlockedBadges.includes(b);

  if (!has('bronze') && state.totalScore >= 500) fresh.push('bronze');
  if (!has('silver') && state.totalScore >= 1800 && completedCount >= 2) fresh.push('silver');
  if (!has('gold') && (state.totalScore >= 3500 || state.levels[5]?.firstAttemptPerfect)) fresh.push('gold');
  if (!has('timeline-ace') && state.levels[5]?.firstAttemptPerfect) fresh.push('timeline-ace');
  if (!has('streak-hunter') && state.bestStreak >= 5) fresh.push('streak-hunter');
  if (!has('master') && (state.caseSolved || completedCount === 6)) fresh.push('master');

  return fresh;
}

export function recomputeTotals(levels: Record<number, LevelProgress>) {
  const vals = Object.values(levels);
  return {
    totalScore: vals.reduce((sum, l) => sum + l.score, 0),
    totalCorrect: vals.reduce((sum, l) => sum + l.correct, 0),
    totalIncorrect: vals.reduce((sum, l) => sum + l.incorrect, 0),
    totalHints: vals.reduce((sum, l) => sum + l.hintsUsed, 0),
  };
}
