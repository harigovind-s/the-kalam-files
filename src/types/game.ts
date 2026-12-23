export type ScreenId =
  | 'menu'
  | 'register'
  | 'dashboard'
  | 'level1'
  | 'level2'
  | 'level3'
  | 'level4'
  | 'level5'
  | 'level6'
  | 'teacher'
  | 'leaderboard'
  | 'certificate'
  | 'how-to-play'
  | 'objectives';

export type PlayMode = 'individual' | 'team';

export type BadgeId =
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'master'
  | 'timeline-ace'
  | 'streak-hunter';

export interface BadgeInfo {
  id: BadgeId;
  title: string;
  subtitle: string;
  color: string;
  icon: string;
}

export interface PlayerProfile {
  detectiveName: string;
  teamName: string;
  mode: PlayMode;
  startedAt: string;
  completedAt?: string;
}

export interface LevelProgress {
  id: number;
  unlocked: boolean;
  completed: boolean;
  score: number;
  correct: number;
  incorrect: number;
  hintsUsed: number;
  bestStreak: number;
  attempts: number;
  timeTakenSec: number;
  evidenceCollected: string[];
  scoredKeys: string[]; // Prevent double scoring
  firstAttemptPerfect?: boolean;
}

export interface GameSettings {
  timersEnabled: boolean;
  projectorMode: boolean;
  soundMuted: boolean;
  musicEnabled: boolean;
  defaultMode: PlayMode;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  teamName?: string;
  mode: PlayMode;
  score: number;
  accuracy: number;
  completedLevels: number;
  rankTitle: string;
  date: string;
}

export interface GameState {
  player: PlayerProfile | null;
  levels: Record<number, LevelProgress>;
  totalScore: number;
  currentStreak: number;
  bestStreak: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalHints: number;
  unlockedBadges: BadgeId[];
  settings: GameSettings;
  leaderboard: LeaderboardEntry[];
  caseSolved: boolean;
  caseSolvedAt?: string;
}

/* ===========================
   QUESTION BANK TYPES
   =========================== */

export interface Level1Question {
  id: string;
  clueNumber: number;
  question: string;
  answer: string; // Uppercase A-Z (spaces optional)
  hideRatio: number; // ~0.40, ~0.60, ~0.72
  maskedIndices: number[]; // Deterministic hidden letter positions so clues stay consistent
  hint: string;
  explanation: string;
  category: string;
}

export interface VocabPair {
  id: string;
  word: string;
  meaning: string;
  contextHint: string;
  pronunciation?: string;
  syllables?: string;
  visualCue?: string;
  visualKey?: 'sanctions' | 'editorials' | 'crescendo' | 'rationing' | 'humility';
  chapterExample?: string;
}

export interface WordSearchWord {
  word: string;
  clue: string;
}

export interface TwinSuspectQuestion {
  id: string;
  type: 'synonym' | 'antonym';
  difficulty: 1 | 2 | 3;
  word: string;
  contextSentence: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type GrammarFormat = 'find-mistake' | 'correct-word' | 'rearrange' | 'choose-tense';

export interface GrammarQuestion {
  id: string;
  format: GrammarFormat;
  topic: string;
  prompt: string;
  // For find-mistake
  sentenceWords?: string[];
  wrongWordIndex?: number;
  replacementOptions?: string[];
  correctReplacement?: string;
  // For correct-word
  sentenceWithBlank?: string;
  options?: string[];
  correctOption?: string;
  // For rearrange
  scrambledWords?: string[];
  correctSentence?: string;
  explanation: string;
  rule?: string;
  ruleExample?: string;
}

export interface RoutineStep {
  id: string;
  order: number; // 1 to 10
  title: string;
  description: string;
  periodLabel: string; // e.g., "Early Morning", "Morning", "Daytime", "Evening"
  skyStage: number; // 0 (predawn) -> 1 (dusk)
  clockHour: number; // Purely visual symbolic progression along day arc
  chapterLink: string;
}

export interface Level6Question {
  id: string;
  type: 'mcq' | 'short-answer';
  difficulty: 'standard' | 'challenging';
  question: string;
  options?: string[];
  correctIndex?: number;
  acceptedKeywords?: string[]; // For short-answer checks
  sampleAnswer: string;
  explanation: string;
  codeLetter: string; // Letter revealed toward final secret code
}

export interface QuestionBank {
  level1: Level1Question[];
  level2Pairs: VocabPair[];
  level2WordSearch: WordSearchWord[];
  level3Synonyms: TwinSuspectQuestion[];
  level3Antonyms: TwinSuspectQuestion[];
  level4: GrammarQuestion[];
  level5: RoutineStep[];
  level6: Level6Question[];
  level6SecretCode: string;
}
