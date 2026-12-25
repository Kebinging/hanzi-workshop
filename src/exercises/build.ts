/** Exercise builders for M1: word recognition and look-alike character discrimination. */
import type { Content } from '../content';
import type { AnnotatedSentence, ConfusableSet, VocabItem } from '../content/types';
import type { FSRSCardState } from '../state/types';
import { sentencePasses } from '../gate/coverage';
import { type Rng, shuffle } from '../lib/rng';
import { buildMeaningQuestion, type MeaningQuestion } from './options';
import { hidesCleanly } from './recall';

export interface RecognitionExercise {
  kind: 'recognition';
  cardId: string;
  word: VocabItem;
  isNew: boolean;
  /** The sentence the word is tested in; without one the word is tested alone. */
  context?: AnnotatedSentence;
  /** Example for a new word's presentation. It isn't a test, so its rules are looser. */
  example?: AnnotatedSentence;
  question: MeaningQuestion;
  instanceId: string;
}

export interface LookalikeExercise {
  kind: 'lookalike';
  cardId: string;
  char: string;
  set: ConfusableSet;
  word: VocabItem;
  blankIndex: number;
  options: string[];
  answer: number;
  instanceId: string;
}

/** Longest sentence a word is tested in, without punctuation: it has to be read well within the 8 seconds before "Hard". */
export const MAX_TEST_CHARS = 14;

/** Characters to read in a sentence, punctuation aside. */
export const readingLength = (s: AnnotatedSentence) =>
  s.tokens.reduce((n, t) => n + (t.kind === 'punct' ? 0 : [...t.t].length), 0);

/** Short, every other word known (the coverage gate would let unknown 'target' words through), and the word appears just once. */
function canTestIn(s: AnnotatedSentence, word: VocabItem, pool: ReadonlySet<string>): boolean {
  return readingLength(s) <= MAX_TEST_CHARS && hidesCleanly(s, word)
    && s.tokens.every((t) => t.kind === 'name' || t.kind === 'num' || t.kind === 'punct' || t.ref === word.id || (!!t.ref && pool.has(t.ref)));
}

/** One of the sentences, avoiding recent instances where possible. */
function pickFresh(sentences: AnnotatedSentence[], card: FSRSCardState, r: Rng): AnnotatedSentence | undefined {
  const fresh = sentences.filter((s) => !card.recentInstanceIds.includes(s.id));
  return shuffle(fresh.length ? fresh : sentences, r)[0];
}

/** An example sentence that passes the coverage gate with the new word exempt. */
export function pickExample(
  word: VocabItem, card: FSRSCardState, content: Content, pool: ReadonlySet<string>, r: Rng,
): AnnotatedSentence | undefined {
  const exempt = new Set([word.id]);
  return pickFresh((content.sentencesByWord.get(word.id) ?? []).filter((s) => sentencePasses(s.tokens, pool, exempt)), card, r);
}

export function buildRecognition(
  card: FSRSCardState, content: Content, pool: ReadonlySet<string>, isNew: boolean, r: Rng,
): RecognitionExercise {
  const word = content.vocabById.get(card.itemId)!;
  const context = pickFresh((content.sentencesByWord.get(word.id) ?? []).filter((s) => canTestIn(s, word, pool)), card, r);
  const poolWords = [...pool].map((id) => content.vocabById.get(id)!).filter(Boolean);
  const candidates = poolWords.length >= 30 ? poolWords : content.foundation;
  return {
    kind: 'recognition', cardId: card.id, word, isNew, context,
    question: buildMeaningQuestion(word, candidates, content, r),
    // `isNew` also covers the first test after the presentation, so both sentences are always built.
    example: isNew ? pickExample(word, card, content, pool, r) : undefined,
    instanceId: context?.id ?? `iso:${word.id}`,
  };
}

export function buildLookalike(
  card: FSRSCardState, content: Content, pool: ReadonlySet<string>, r: Rng,
): LookalikeExercise | null {
  const char = card.itemId;
  const set = content.confusableSetOf(char);
  if (!set) return null;
  const words = content.wordsByChar.get(char) ?? [];
  const known = words.filter((w) => pool.has(w.id));
  const fresh = (known.length ? known : words).filter((w) => !card.recentInstanceIds.includes(`la:${w.id}`));
  const word = shuffle(fresh.length ? fresh : known.length ? known : words, r)[0];
  if (!word) return null;
  const options = shuffle(set.chars, r);
  return {
    kind: 'lookalike', cardId: card.id, char, set, word,
    blankIndex: word.chars.indexOf(char), options, answer: options.indexOf(char), instanceId: `la:${word.id}`,
  };
}

/** Error code for a wrong look-alike pick (spec 4.1). */
export function lookalikeErrorCode(set: ConfusableSet): string {
  if (set.kind === 'homophone') return 'ORTHO.HOMOPHONE';
  if (set.kind === 'antonym_form') return 'ORTHO.ANTONYM_FORM';
  return 'ORTHO.LOOKALIKE';
}
