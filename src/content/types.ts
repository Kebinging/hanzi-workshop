// Static content types (read-only bundles). Mirrors docs/SPEC.md §5.3.

export type HskLevel = 1 | 2 | 3 | 4 | 5;
export type POS =
  | 'n' | 'v' | 'adj' | 'adv' | 'prep' | 'conj' | 'mw' | 'pron'
  | 'num' | 'part' | 'aux' | 'loc' | 'intj' | 'vsep';
export type SlotCode =
  | 'TOP' | 'S' | 'T' | 'ADV' | 'MOD' | 'PP' | 'BA'
  | 'V' | 'ASP' | 'C' | 'O' | 'SF' | 'CONJ1' | 'CONJ2' | 'P';

export interface Sense {
  id: string;
  gloss: string;
  pos: POS;
  note?: string;
}

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;      // tone marks, syllables space-separated
  pinyinNum: string;   // "fang4 jia4"; neutral tone = 5
  hsk: HskLevel;
  unit?: number;
  band?: number;       // 1..10, HSK 1–2 diagnostic band
  senses: Sense[];
  chars: string[];
  separable?: { splitAfter: number };
  semantic: string[];
  confusableWith?: string[];
  provisional?: boolean;
}

export interface CharItem {
  id: string;          // the character itself
  pinyin: string[];
  hsk: HskLevel;
  radical: { char: string; meaning: string };
  decomposition: string; // IDS, or the char itself if atomic
  components: { char: string; meaning?: string }[];
  firstWord: string;
  confusableSet?: string;
  diffHint?: string;
}

export type OrderConstraint =
  | { kind: 'before'; a: SlotCode; b: SlotCode; code: string }
  | { kind: 'adjacent'; a: SlotCode; b: SlotCode; code: string }
  | { kind: 'required'; slot: SlotCode; code: string }
  | { kind: 'forbidden'; slot: SlotCode; when?: string; code: string }
  | { kind: 'pair'; a: string; b: string; code: string };

export type TokenKind = 'word' | 'target' | 'name' | 'num' | 'punct' | 'gloss' | 'gap';

export interface Token {
  t: string;
  ref?: string;
  kind: TokenKind;
  slot?: SlotCode;
  chunk?: number;
  glossEn?: string;    // for kind 'gloss' / 'name'
  pinyin?: string;     // for kind 'name' / 'gloss'
}

export interface ChunkAnnotation {
  start: number;
  end: number;
  type: 'clause' | 'subordinate' | 'topic' | 'comment' | 'complement'
    | 'ba' | 'bei' | 'time' | 'place' | 'modifier' | 'pair';
  pairId?: string;
  patternId?: string;
}

export interface AnnotatedSentence {
  id: string;
  tokens: Token[];
  en: string;
  zhParaphrase?: string;
  chunks?: ChunkAnnotation[];
  patternIds: string[];
  source: 'authored' | 'generated';
  alts?: string[];       // other accepted orders (plain text, no spaces)
}

export interface GrammarPattern {
  id: string;
  hsk: HskLevel;
  unit?: number;
  title: string;
  titleZh: string;
  summary: string;
  explanationMd: string;
  formula: SlotCode[];
  constraints: OrderConstraint[];
  requires: string[];
  contrasts?: string[];
  errorCodes: string[];
  examples: AnnotatedSentence[];
  instanceBank: AnnotatedSentence[];
  decoys: Decoy[];         // wrong tiles offered in Slot Builder / Transformation
  generated?: AnnotatedSentence[]; // build-time expansion of explicit-lexicon generators
  provisional?: boolean;
}

export interface Decoy { t: string; ref?: string; code: string; why: string }

export interface ClozeOption { t: string; correct: boolean; code?: string; why: string }

/** Cloze item derived from a pattern sentence (spec 3.4). `blank` = token index replaced by the gap. */
export interface ClozeItem {
  id: string;
  patternId: string;
  sentence: AnnotatedSentence;
  blank: number;
  options: ClozeOption[];
}

/** Contrastive minimal-pair item (spec 3.2). Options fill every gap token in order. */
export interface MinimalPairItem {
  id: string;
  contrast: string;
  patternIds: string[];
  context: AnnotatedSentence;
  options: { parts: string[]; correct: boolean; why: string; code?: string }[];
}

export type TransformSubtype = 'combine' | 'rewrite' | 'voice' | 'complement' | 'condition';

/** Sentence transformation (spec 3.3): source clause(s) + chip -> answer assembled from tiles. */
export interface TransformItem {
  id: string;
  patternId: string;
  subtype: TransformSubtype;
  inputs: AnnotatedSentence[];
  chip: string;
  answer: AnnotatedSentence;
  decoys: Decoy[];
}

export interface ErrorInfo { code: string; title: string; explanation: string; patternId?: string }

/** Explicit-lexicon generator for safe patterns (spec 5.5). */
export interface GeneratorSpec {
  id: string;
  patternId: string;
  /** Token template: "{S} 买/V 了/ASP {NUM} {OBJ}" — {X} draws from slots[X]. */
  template: string;
  en: string;           // "{S.en} bought {NUM.en} {OBJ.en}."
  slots: Record<string, { zh: string; en: string; slot?: SlotCode; tags?: string[] }[]>;
  /** Pairs of slot-option zh values that must agree (e.g. NUM+OBJ measure words), keyed "A|B". */
  agree?: Record<string, string[]>;
}

/** HSK 1–2 grammar diagnostic cluster with sentence-judgement items (M1 format). */
export interface GrammarCluster {
  id: string;          // "G12-01"
  title: string;
  summary: string;
  items: { options: string[]; answer: number; why: string }[];
}

export interface ConfusableSet {
  id: string;
  kind: 'lookalike' | 'homophone' | 'antonym_form';
  chars: string[];
  hints: Record<string, string>;
}

export interface UnitInfo {
  unit: number;
  hsk: HskLevel;
  title: string;
  titleZh: string;
  theme: string;
  patternIds: string[];
  available: boolean;  // content shipped in this build
}

export interface Syllabus {
  version: string;
  levels: { level: HskLevel; cumulativeWords: number; cumulativeChars: number; grammarPoints: number }[];
  units: UnitInfo[];
}

export type QuestionType = 'referent' | 'inference' | 'sequence' | 'truth' | 'function' | 'gist';

export interface TokenRange { paragraph: number; start: number; end: number }

export interface PassageQuestion {
  id: string;
  type: QuestionType;
  stem: Token[];
  options: Token[][];
  /** Index of the correct option; for 'sequence', the correct order of option indices. */
  answer: number[];
  why: string;
  evidence: TokenRange[];
}

/** Micro-reading passage (spec 3.5). */
export interface ReadingPassage {
  id: string;
  unit: number;
  review: boolean;      // cumulative review passage
  title: string;
  titleEn: string;
  genre: 'diary' | 'chat' | 'notice' | 'story' | 'dialogue' | 'explanation';
  charCount: number;
  paragraphs: { tokens: Token[]; chunks: ChunkAnnotation[] }[];
  patternIds: string[];
  questions: PassageQuestion[];
  /** Whole-text translation; short reads only. */
  en?: string;
}

export interface ContentBundle {
  passages: ReadingPassage[];
  /** Very short pieces (S01…) offered only when every word is known. */
  shortReads: ReadingPassage[];
  syllabus: Syllabus;
  vocab: VocabItem[];
  chars: CharItem[];
  grammar: GrammarPattern[];
  vocabExamples: AnnotatedSentence[];
  cloze: ClozeItem[];
  pairs: MinimalPairItem[];
  transforms: TransformItem[];
  errors: ErrorInfo[];
  generators: GeneratorSpec[];
  clusters: GrammarCluster[];
  confusables: ConfusableSet[];
}
