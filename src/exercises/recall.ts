/** Recall: see the meaning, pick the Chinese word from four similar ones. For words that are already well known. */
import type { Content } from '../content';
import type { AnnotatedSentence, VocabItem } from '../content/types';
import type { FSRSCardState } from '../state/types';
import { sentencePasses } from '../gate/coverage';
import { type Rng, shuffle } from '../lib/rng';
import { lookalikeWords, meaningsOf } from './options';
import { areSynonyms } from './synonyms';

export interface RecallExercise {
  kind: 'recall';
  /** The word's own `word.recog` card: recall replaces some of its reviews rather than adding more. */
  cardId: string;
  word: VocabItem;
  options: VocabItem[];
  answer: number;
  context?: AnnotatedSentence;
  instanceId: string;
}

export const RECALL_STABILITY_DAYS = 14;
const MIN_POOL = 30;

/** Every other review of a well-known word, so reading the hanzi is still tested too. */
export function shouldRecall(card: FSRSCardState): boolean {
  return card.facet === 'word.recog' && card.state === 2 && card.stability >= RECALL_STABILITY_DAYS && card.reps % 2 === 1;
}

const HAN = /\p{Script=Han}/u;

/** The meaning shown as the question. Notes that quote Chinese, like "(一边…一边) while", would give the answer away. */
export function recallPrompt(word: VocabItem): string {
  return word.senses[0].gloss
    .replace(/\([^)]*\)/g, (note) => (HAN.test(note) ? '' : note))
    .replace(/[\p{Script=Han}…]+/gu, '')
    .replace(/\s+/g, ' ').trim();
}

const FILLER = new Set(['the', 'and', 'for', 'with', 'not', 'one', 'someone', 'something', 'sb', 'sth', 'very', 'more', 'out', 'from', 'into', 'that', 'this', 'up', 'be', 'to', 'of', 'in', 'on', 'at', 'a', 'an', 'it', 'as', 'or', 'by', 'off', 'is']);
const keywords = (gloss: string) => meaningsOf(gloss).flatMap((m) => m.split(/[^a-z']+/)).filter((w) => w.length > 1 && !FILLER.has(w));

/** A word's meanings and key words, worked out once: every question compares its word with all the known ones. */
const senseCache = new WeakMap<VocabItem, { meanings: Set<string>; words: Set<string> }>();
function sensesOf(w: VocabItem) {
  let c = senseCache.get(w);
  if (!c) {
    const glosses = w.senses.map((s) => s.gloss);
    c = { meanings: new Set(glosses.flatMap(meaningsOf)), words: new Set(glosses.flatMap(keywords)) };
    senseCache.set(w, c);
  }
  return c;
}
const overlap = (a: Set<string>, b: Set<string>) => { for (const x of a) if (b.has(x)) return true; return false; };

/** Could `other` also be a right answer? Any shared meaning or key word counts, so near-synonyms are kept out. */
export function couldAlsoFit(word: VocabItem, other: VocabItem): boolean {
  if (areSynonyms(word.id, other.id)) return true;
  const a = sensesOf(word);
  const b = sensesOf(other);
  return overlap(a.meanings, b.meanings) || overlap(a.words, b.words);
}

/** The word appears once, whole, and none of its characters show up elsewhere in the sentence. */
export function hidesCleanly(s: AnnotatedSentence, word: VocabItem): boolean {
  const target = s.tokens.filter((t) => t.ref === word.id);
  if (target.length !== 1 || target[0].t !== word.hanzi) return false;
  const rest = s.tokens.filter((t) => t !== target[0]).map((t) => t.t).join('');
  return !word.chars.some((c) => rest.includes(c));
}

/** The sentence with the word replaced by a gap that has no pinyin and nothing to look up. */
export function blankSentence(s: AnnotatedSentence, wordId: string): AnnotatedSentence {
  return { ...s, tokens: s.tokens.map((t) => (t.ref === wordId ? { t: '＿＿', kind: 'gap' as const } : t)) };
}

export function buildRecall(
  card: FSRSCardState, content: Content, pool: ReadonlySet<string>, r: Rng,
): RecallExercise | null {
  const word = content.vocabById.get(card.itemId);
  if (!word || !recallPrompt(word)) return null;

  const known = [...pool].map((id) => content.vocabById.get(id)).filter((w): w is VocabItem => !!w);
  const looks = new Set(lookalikeWords(word, content).map((w) => w.id));
  const candidates = new Map((known.length >= MIN_POOL ? known : content.foundation).map((w) => [w.id, w]));
  // Similar-looking words are worth showing even before they're known, if they're no harder than this one.
  for (const w of [...lookalikeWords(word, content), ...word.chars.flatMap((c) => content.wordsByChar.get(c) ?? [])]) {
    if (w.hsk <= word.hsk) candidates.set(w.id, w);
  }

  const score = (w: VocabItem) =>
    (looks.has(w.id) ? 5 : 0) + (w.chars.some((c) => word.chars.includes(c)) ? 4 : 0)
    + (w.chars.length === word.chars.length ? 3 : 0) + (w.senses[0].pos === word.senses[0].pos ? 2 : 0) + (pool.has(w.id) ? 2 : 0);
  const ranked = shuffle([...candidates.values()].filter((w) => w.id !== word.id && !couldAlsoFit(word, w)), r)
    .map((w) => ({ w, s: score(w) })).sort((a, b) => b.s - a.s);

  const used = new Set([word.hanzi]);
  const wrong: VocabItem[] = [];
  for (const { w } of ranked) {
    if (wrong.length === 3) break;
    if (used.has(w.hanzi)) continue;
    used.add(w.hanzi);
    wrong.push(w);
  }
  if (wrong.length < 3) return null;

  const sentences = (content.sentencesByWord.get(word.id) ?? [])
    .filter((s) => hidesCleanly(s, word) && sentencePasses(s.tokens, pool, new Set([word.id])));
  const fresh = sentences.filter((s) => !card.recentInstanceIds.includes(s.id));
  const context = shuffle(fresh.length ? fresh : sentences, r)[0] as AnnotatedSentence | undefined;

  const options = shuffle([word, ...wrong], r);
  return {
    kind: 'recall', cardId: card.id, word, options, answer: options.indexOf(word), context,
    instanceId: context?.id ?? `recall:${word.id}`,
  };
}
