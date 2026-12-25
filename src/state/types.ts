// Persisted user-state types (Dexie). Mirrors docs/SPEC.md §5.3.

export type Track = 'lexical' | 'syntactic';
export type Facet = 'word.recog' | 'word.produce' | 'char.form' | 'gram.form' | 'gram.use';
export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
export type CardStateCode = 0 | 1 | 2 | 3; // New, Learning, Review, Relearning
export type ExerciseKind =
  | 'slot_builder' | 'minimal_pair' | 'transform' | 'cloze' | 'reading' | 'recognition' | 'lookalike' | 'recall';
export type DisplayLevel = 'L0_FULL' | 'L1_PINYIN' | 'L2_BARE';

export interface FSRSCardState {
  id: string;            // `${facet}:${itemId}`
  itemId: string;
  track: Track;
  facet: Facet;
  origin: 'curriculum' | 'bridge' | 'diagnostic' | 'remedial';
  due: number;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: CardStateCode;
  last_review?: number;
  recentInstanceIds: string[];
  suspended?: boolean;
  priority?: number;     // bridge priority (higher = sooner)
  introducedAt?: number; // first review of a new item
}

export interface ReviewLog {
  id?: number;
  cardId: string;
  ts: number;
  rating: Rating;
  stateBefore: CardStateCode;
  stabilityBefore: number;
  difficultyBefore: number;
  elapsedDays: number;
  exerciseKind: ExerciseKind;
  instanceId: string;
  latencyMs: number;
  peeks: number;
}

export interface ErrorLog {
  id?: number;
  ts: number;
  attemptId: string;
  exerciseKind: ExerciseKind;
  instanceId: string;
  codes: string[];
  itemIds: string[];
  learnerAnswer: string;
  expected: string;
  remediated?: boolean;
}

export interface PeekEvent {
  id?: number;
  ts: number;
  wordId: string;
  displayLevel: DisplayLevel;
  inGradedExercise: boolean;
}

export interface WeaknessState {
  code: string;
  score: number;
  updatedAt: number;
  itemIds: string[];
  lastDrillAt?: number;
}

export type BandOutcome = 'passed' | 'failed' | 'uncertain' | 'assumed' | 'untested';

export interface DiagnosticResult {
  id: 'latest';
  ts: number;
  bandOutcomes: Record<number, BandOutcome>;
  grammarClusters: Record<string, 'known' | 'weak'>;
  knownWords: number;
  bridgeWords: number;
  /** Calibration was skipped: HSK 1–2 is taken as known, not measured. */
  skipped?: boolean;
}

export interface Settings {
  id: 'singleton';
  newWordsPerDay: number;
  newGrammarPerDay: number;
  retention: { lexical: number; syntactic: number };
  hanziSizePx: number;
  xrayDefault: boolean;
  lastBackupAt?: number;
  backupReminderDays: number;
  contentVersion: string;
  theme: 'system' | 'light' | 'dark';
  effects: boolean;      // sounds and vibration
  speech: boolean;       // say answers aloud with the device's own voice
}

/** quick = about five minutes; flight = a long one. */
export type SessionMode = 'normal' | 'quick' | 'flight';

export interface SessionRecord {
  id?: number;
  startedAt: number;
  endedAt?: number;
  mode: SessionMode;
  reviewed: number;
  introduced: number;
  again: number;
}

/** One completed read of a passage (spec 3.5). */
export interface ReadingRecord {
  id?: number;
  passageId: string;
  ts: number;
  correct: number;
  total: number;
  usedXray: boolean;
}

/** A remedial micro-drill or "try a twin" result (spec 4.4). `relief` is subtracted from the code's weakness score, decaying over time. */
export interface DrillRecord {
  id?: number;
  code: string;
  ts: number;
  kind: 'drill' | 'twin';
  correct: number;
  total: number;
  relief: number;
}

export interface Snapshot {
  id?: number;
  ts: number;
  reason: string;
  payload: string; // serialised BackupFile
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'singleton',
  newWordsPerDay: 12,
  newGrammarPerDay: 1,
  retention: { lexical: 0.9, syntactic: 0.88 },
  hanziSizePx: 22,
  xrayDefault: false,
  backupReminderDays: 7,
  contentVersion: '',
  theme: 'system',
  effects: true,
  speech: true,
};
