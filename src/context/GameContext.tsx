import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeId,
  GameSettings,
  GameState,
  LeaderboardEntry,
  PlayMode,
  QuestionBank,
  ScreenId,
} from '../types/game';
import {
  createInitialLevel,
  createInitialState,
  evaluateNewBadges,
  getAccuracy,
  getRankTitle,
  loadGameState,
  loadQuestionBank,
  recomputeTotals,
  resetQuestionBankStorage,
  saveGameState,
  saveQuestionBank,
} from '../store/gameState';
import { sound } from '../utils/sound';

interface RecordEventPayload {
  levelId: number;
  questionKey: string;
  points: number;
  isCorrect: boolean;
  hintUsed?: boolean;
  evidenceItem?: string;
  elapsedSec?: number;
}

interface GameContextValue {
  state: GameState;
  bank: QuestionBank;
  screen: ScreenId;
  navigate: (screen: ScreenId) => void;
  recentBadge: BadgeId | null;
  dismissBadge: () => void;
  registerPlayer: (name: string, teamName: string, mode: PlayMode) => void;
  recordEvent: (payload: RecordEventPayload) => boolean;
  completeLevel: (levelId: number, options?: { bonusPoints?: number; evidenceItem?: string; firstAttemptPerfect?: boolean }) => void;
  restartLevel: (levelId: number) => void;
  resetFullGame: (keepLeaderboard?: boolean) => void;
  updateSettings: (patch: Partial<GameSettings>) => void;
  markCaseSolved: () => void;
  recordLeaderboardEntry: () => void;
  resetLeaderboard: () => void;
  updateQuestionBank: (next: QuestionBank) => void;
  resetQuestionBank: () => void;
  unlockAllLevelsForTeacher: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [bank, setBank] = useState<QuestionBank>(() => loadQuestionBank());
  const [screen, setScreen] = useState<ScreenId>('menu');
  const [recentBadge, setRecentBadge] = useState<BadgeId | null>(null);
  const badgeQueueRef = useRef<BadgeId[]>([]);

  // Persist game state
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // Sync audio settings
  useEffect(() => {
    sound.setMuted(state.settings.soundMuted);
    sound.setMusicEnabled(state.settings.musicEnabled);
  }, [state.settings.soundMuted, state.settings.musicEnabled]);

  // Sync projector mode class on body
  useEffect(() => {
    if (state.settings.projectorMode) {
      document.body.classList.add('projector-mode');
    } else {
      document.body.classList.remove('projector-mode');
    }
  }, [state.settings.projectorMode]);

  const enqueueBadges = useCallback((badges: BadgeId[]) => {
    if (badges.length === 0) return;
    badgeQueueRef.current = [...badgeQueueRef.current, ...badges];
    setRecentBadge((curr) => curr ?? badgeQueueRef.current.shift() ?? null);
  }, []);

  const dismissBadge = useCallback(() => {
    const next = badgeQueueRef.current.shift() ?? null;
    setRecentBadge(next);
  }, []);

  // Auto-dismiss badge toast after 4.2s
  useEffect(() => {
    if (!recentBadge) return;
    const t = window.setTimeout(dismissBadge, 4200);
    return () => window.clearTimeout(t);
  }, [recentBadge, dismissBadge]);

  const navigate = useCallback((next: ScreenId) => {
    sound.click();
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const registerPlayer = useCallback((detectiveName: string, teamName: string, mode: PlayMode) => {
    sound.evidenceUnlock();
    setState((prev) => ({
      ...prev,
      player: {
        detectiveName: detectiveName.trim() || 'Junior Detective',
        teamName: teamName.trim(),
        mode,
        startedAt: new Date().toISOString(),
      },
      settings: {
        ...prev.settings,
        defaultMode: mode,
      },
    }));
    setScreen('dashboard');
  }, []);

  const upsertLeaderboard = (prev: GameState): LeaderboardEntry[] => {
    if (!prev.player) return prev.leaderboard;
    const id = `${prev.player.detectiveName}-${prev.player.teamName}-${prev.player.startedAt}`;
    const completedLevels = Object.values(prev.levels).filter((l) => l.completed).length;
    const entry: LeaderboardEntry = {
      id,
      name: prev.player.detectiveName,
      teamName: prev.player.teamName || undefined,
      mode: prev.player.mode,
      score: prev.totalScore,
      accuracy: getAccuracy(prev.totalCorrect, prev.totalIncorrect),
      completedLevels,
      rankTitle: getRankTitle(prev),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    const filtered = prev.leaderboard.filter((item) => item.id !== id);
    return [...filtered, entry].sort((a, b) => b.score - a.score || b.accuracy - a.accuracy).slice(0, 20);
  };

  /**
   * Awards points at most ONCE per questionKey inside a level (no double scoring).
   */
  const recordEvent = useCallback(
    ({ levelId, questionKey, points, isCorrect, hintUsed, evidenceItem, elapsedSec }: RecordEventPayload): boolean => {
      let awarded = false;
      setState((prev) => {
        const level = prev.levels[levelId] ?? createInitialLevel(levelId, true);
        if (level.scoredKeys.includes(questionKey)) {
          return prev;
        }
        awarded = true;
        const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
        const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
        const nextLevelBestStreak = Math.max(level.bestStreak, isCorrect ? level.bestStreak + 1 : 0);

        const nextEvidence =
          evidenceItem && !level.evidenceCollected.includes(evidenceItem)
            ? [...level.evidenceCollected, evidenceItem]
            : level.evidenceCollected;

        const updatedLevels = {
          ...prev.levels,
          [levelId]: {
            ...level,
            score: level.score + Math.max(0, points),
            correct: level.correct + (isCorrect ? 1 : 0),
            incorrect: level.incorrect + (isCorrect ? 0 : 1),
            hintsUsed: level.hintsUsed + (hintUsed ? 1 : 0),
            bestStreak: nextLevelBestStreak,
            timeTakenSec: level.timeTakenSec + (elapsedSec ?? 0),
            evidenceCollected: nextEvidence,
            scoredKeys: [...level.scoredKeys, questionKey],
          },
        };

        const totals = recomputeTotals(updatedLevels);
        const nextState: GameState = {
          ...prev,
          levels: updatedLevels,
          ...totals,
          currentStreak: nextStreak,
          bestStreak: nextBestStreak,
        };

        const freshBadges = evaluateNewBadges(nextState);
        if (freshBadges.length > 0) {
          nextState.unlockedBadges = [...nextState.unlockedBadges, ...freshBadges];
          window.setTimeout(() => enqueueBadges(freshBadges), 220);
        }
        nextState.leaderboard = upsertLeaderboard(nextState);
        return nextState;
      });
      return awarded;
    },
    [enqueueBadges]
  );

  const completeLevel = useCallback(
    (
      levelId: number,
      options?: { bonusPoints?: number; evidenceItem?: string; firstAttemptPerfect?: boolean }
    ) => {
      sound.levelComplete();
      setState((prev) => {
        const level = prev.levels[levelId] ?? createInitialLevel(levelId, true);
        const bonusKey = `level-${levelId}-completion-bonus`;
        const canAwardBonus = (options?.bonusPoints ?? 0) > 0 && !level.scoredKeys.includes(bonusKey);

        const nextEvidence =
          options?.evidenceItem && !level.evidenceCollected.includes(options.evidenceItem)
            ? [...level.evidenceCollected, options.evidenceItem]
            : level.evidenceCollected;

        const updatedLevels = {
          ...prev.levels,
          [levelId]: {
            ...level,
            completed: true,
            attempts: level.attempts + 1,
            score: level.score + (canAwardBonus ? options!.bonusPoints! : 0),
            evidenceCollected: nextEvidence,
            scoredKeys: canAwardBonus ? [...level.scoredKeys, bonusKey] : level.scoredKeys,
            firstAttemptPerfect: level.firstAttemptPerfect || options?.firstAttemptPerfect || false,
          },
        };

        // Unlock next level progressively
        if (levelId < 6 && updatedLevels[levelId + 1]) {
          updatedLevels[levelId + 1] = {
            ...updatedLevels[levelId + 1],
            unlocked: true,
          };
        }

        const totals = recomputeTotals(updatedLevels);
        const nextState: GameState = {
          ...prev,
          levels: updatedLevels,
          ...totals,
        };

        const freshBadges = evaluateNewBadges(nextState);
        if (freshBadges.length > 0) {
          nextState.unlockedBadges = [...nextState.unlockedBadges, ...freshBadges];
          window.setTimeout(() => enqueueBadges(freshBadges), 300);
        }
        nextState.leaderboard = upsertLeaderboard(nextState);
        return nextState;
      });
    },
    [enqueueBadges]
  );

  const restartLevel = useCallback((levelId: number) => {
    sound.click();
    setState((prev) => {
      const existing = prev.levels[levelId];
      const updatedLevels = {
        ...prev.levels,
        [levelId]: {
          ...createInitialLevel(levelId, existing?.unlocked ?? levelId === 1),
          attempts: existing?.attempts ?? 0,
        },
      };
      const totals = recomputeTotals(updatedLevels);
      return {
        ...prev,
        levels: updatedLevels,
        ...totals,
      };
    });
  }, []);

  const resetFullGame = useCallback((keepLeaderboard = true) => {
    sound.click();
    setState((prev) =>
      createInitialState(keepLeaderboard ? prev.leaderboard : [], prev.settings)
    );
    setScreen('menu');
  }, []);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const markCaseSolved = useCallback(() => {
    sound.caseSolved();
    setState((prev) => {
      const solvedAt = prev.caseSolvedAt ?? new Date().toISOString();
      const updatedLevels = {
        ...prev.levels,
        6: {
          ...prev.levels[6],
          completed: true,
          unlocked: true,
        },
      };
      const nextState: GameState = {
        ...prev,
        levels: updatedLevels,
        caseSolved: true,
        caseSolvedAt: solvedAt,
        player: prev.player ? { ...prev.player, completedAt: solvedAt } : prev.player,
      };
      const freshBadges = evaluateNewBadges(nextState);
      if (freshBadges.length > 0) {
        nextState.unlockedBadges = [...nextState.unlockedBadges, ...freshBadges];
        window.setTimeout(() => enqueueBadges(freshBadges), 450);
      }
      nextState.leaderboard = upsertLeaderboard(nextState);
      return nextState;
    });
  }, [enqueueBadges]);

  const recordLeaderboardEntry = useCallback(() => {
    setState((prev) => ({
      ...prev,
      leaderboard: upsertLeaderboard(prev),
    }));
  }, []);

  const resetLeaderboard = useCallback(() => {
    sound.click();
    setState((prev) => ({
      ...prev,
      leaderboard: [],
    }));
  }, []);

  const updateQuestionBank = useCallback((next: QuestionBank) => {
    setBank(next);
    saveQuestionBank(next);
  }, []);

  const resetQuestionBank = useCallback(() => {
    resetQuestionBankStorage();
    const fresh = loadQuestionBank();
    setBank(fresh);
  }, []);

  const unlockAllLevelsForTeacher = useCallback(() => {
    sound.evidenceUnlock();
    setState((prev) => {
      const updated = { ...prev.levels };
      for (let i = 1; i <= 6; i++) {
        updated[i] = { ...updated[i], unlocked: true };
      }
      return { ...prev, levels: updated };
    });
  }, []);

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      bank,
      screen,
      navigate,
      recentBadge,
      dismissBadge,
      registerPlayer,
      recordEvent,
      completeLevel,
      restartLevel,
      resetFullGame,
      updateSettings,
      markCaseSolved,
      recordLeaderboardEntry,
      resetLeaderboard,
      updateQuestionBank,
      resetQuestionBank,
      unlockAllLevelsForTeacher,
    }),
    [
      state,
      bank,
      screen,
      navigate,
      recentBadge,
      dismissBadge,
      registerPlayer,
      recordEvent,
      completeLevel,
      restartLevel,
      resetFullGame,
      updateSettings,
      markCaseSolved,
      recordLeaderboardEntry,
      resetLeaderboard,
      updateQuestionBank,
      resetQuestionBank,
      unlockAllLevelsForTeacher,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside GameProvider');
  }
  return ctx;
}
