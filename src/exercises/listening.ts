/** Listening: hear a known sentence or word, pick its meaning. Practice only, so nothing here touches the schedule. */
import type { Content } from '../content';
import type { AnnotatedSentence, VocabItem } from '../content/types';
import { toNumbered } from '../content/pinyin';
import { type Rng, shuffle } from '../lib/rng';
import { meaningsOf } from './options';
import { couldAlsoFit, recallPrompt } from './recall';

export interface ListeningItem {
  kind: 'sentence' | 'word';
  /** Sentence id or word id. */
  id: string;
  /** What the phone says. */
  text: string;
  options: string[];
  answer: number;
  /** For showing the Chinese afterwards. Punctuation has no pinyin. */
  tokens: { t: string; pinyin?: string }[];
}

const HAN = /\p{Script=Han}/u;
/** What one can hold in memory by ear. */
const MIN_CHARS = 4;
const MAX_CHARS = 12;
/** Enough to choose from, and keeps a round quick however many sentences are known. */
const MAX_CANDIDATES = 80;

/** Sound without tones, so 他/她/它, 在/再 and 买/卖 all count as alike. 儿 endings are ignored. */
const soundOf = (hanzi: string, pinyin: string) => {
  const s = pinyin.toLowerCase().replace(/ /g, '');
  return toNumbered(hanzi.endsWith('儿') ? s.replace(/r$/, '') : s).replace(/\d/g, '');
};
const exactSound = (w: VocabItem) => toNumbered(w.pinyin.toLowerCase()).replace(/ /g, '');

// ---------------- Sentences ----------------

const CONTENT_POS = new Set(['n', 'v', 'vsep', 'adj', 'num']);
/** Too general to tell two sentences apart. */
const LIGHT = new Set(['是', '有', '没有', '一', '人', '来', '去', '好', '觉得', '说', '做', '要', '想', '为', '起来', '下来', '出来']);

const STOP = new Set(('a an the this that these those i you he she it we they me him her us them my your his its our their mine yours hers '
  + 'is are was were be been being am do does did done have has had will would can could should may might must shall '
  + 's t re ve ll d m don didn doesn isn aren wasn weren won couldn wouldn hasn haven not no to of in on at for with from by as and or but '
  + 'so if then than very really too just there here what who how when where which go goes going went get got one some any all').split(' '));
/** The words that carry an English sentence's meaning. He, she and it sound the same in Chinese, so they never count. */
function englishKey(en: string): Set<string> {
  return new Set(en.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w))
    .map((w) => w.replace(/(ing|ed|es|s|ly)$/, (end) => (w.length - end.length >= 3 ? '' : end))));
}

interface Heard {
  s: AnnotatedSentence;
  text: string;
  sound: string;
  words: VocabItem[];
  english: Set<string>;
  tokens: ListeningItem['tokens'];
}

/** Worked out once per sentence: only which words are known changes between rounds. */
const heardCache = new WeakMap<AnnotatedSentence, Heard | null>();
function heard(s: AnnotatedSentence, content: Content): Heard | null {
  let h = heardCache.get(s);
  if (h === undefined) { h = prepare(s, content); heardCache.set(s, h); }
  return h;
}

/** The sentence ready for listening, or null if it doesn't suit. */
function prepare(s: AnnotatedSentence, content: Content): Heard | null {
  const tokens: ListeningItem['tokens'] = [];
  const words = new Set<VocabItem>();
  let sound = '';
  let chars = 0;
  for (const t of s.tokens) {
    if (t.kind === 'punct') { tokens.push({ t: t.t }); continue; }
    // Names and figures aren't checked against known words, and in English they give the answer away.
    const w = (t.kind === 'word' || t.kind === 'target') && t.ref ? content.vocabById.get(t.ref) : undefined;
    if (!w) return null;
    const pinyin = t.pinyin ?? w.pinyin;
    tokens.push({ t: t.t, pinyin });
    sound += soundOf(t.t, pinyin);
    chars += [...t.t].length;
    if (CONTENT_POS.has(w.senses[0].pos) && !LIGHT.has(w.hanzi)) words.add(w);
  }
  if (chars < MIN_CHARS || chars > MAX_CHARS || !words.size || HAN.test(s.en) || /[([]/.test(s.en)) return null;
  const english = englishKey(s.en);
  if (!english.size) return null;
  return { s, text: tokens.map((t) => t.t).join(''), sound, words: [...words], english, tokens };
}

/** Words of `a` that `b` neither contains nor says in another way. */
const missing = (a: Heard, b: Heard) => a.words.filter((x) => !b.words.some((y) => x === y || couldAlsoFit(x, y))).length;

/** Could nobody take one for the other? They may share a topic, but each must say something the other doesn't. */
export function clearlyDifferent(a: Heard, b: Heard): boolean {
  if (a.sound === b.sound) return false;
  const shared = [...a.english].filter((w) => b.english.has(w)).length;
  if (shared > Math.min(a.english.size, b.english.size) / 2) return false;
  const x = missing(a, b);
  const y = missing(b, a);
  return x > 0 && y > 0 && x + y >= 3;
}

const ending = (en: string) => (en.trim().endsWith('?') ? '?' : '.');
const opening = (en: string) => en.toLowerCase().split(/[^a-z]+/)[0].replace(/^(he|she|it)$/, 'he');

function sentenceDistractors(h: Heard, all: Heard[], byWord: Map<string, Heard[]>, r: Rng): Heard[] | null {
  const ratio = (o: Heard) => Math.max(o.s.en.length, h.s.en.length) / Math.min(o.s.en.length, h.s.en.length);
  const picked: Heard[] = [];
  const take = (from: Heard[]) => {
    // A random slice from a random start, so big lists needn't be shuffled whole.
    const start = Math.floor(r() * from.length);
    const some = Array.from({ length: Math.min(MAX_CANDIDATES, from.length) }, (_, i) => from[(start + i * step(from.length)) % from.length]);
    const score = (o: Heard) => (ending(o.s.en) === ending(h.s.en) ? 3 : 0) + (opening(o.s.en) === opening(h.s.en) ? 1 : 0) - 3 * (ratio(o) - 1);
    const ranked = shuffle([...new Set(some)], r).map((o) => ({ o, n: score(o) })).sort((a, b) => b.n - a.n);
    for (const { o } of ranked) {
      if (picked.length === 3) return;
      if (ratio(o) <= 1.6 && [h, ...picked].every((p) => p.s.en !== o.s.en && clearlyDifferent(p, o))) picked.push(o);
    }
  };
  // One shared word for all four, so hearing just that word isn't enough and the answer isn't the odd one out.
  const anchors = shuffle(h.words, r).map((w) => byWord.get(w.id) ?? []).sort((a, b) => Number(b.length >= 8) - Number(a.length >= 8));
  if (anchors.length) take(anchors[0]);
  if (picked.length < 3) take(all);
  return picked.length === 3 ? picked : null;
}

/** A stride that visits a list evenly without repeats: a prime that doesn't divide its length. */
const step = (n: number) => [37, 41, 43].find((p) => n % p !== 0) ?? 1;

// ---------------- Single words ----------------

/** Characters with several common readings: alone, the phone's voice may pick the other one. */
export const POLYPHONES = new Set('得地长还了着行重乐觉教便差种倒数空干为只中当发分间相兴应弹背转假好少都大会和看几难切处调传量朝将薄血角结省卷藏曲散涨冲吐似称模落露壳挑扎圈系降尽更正要过没的喂哪那啊吧呢担强划待炸折钉铺磨晕宁咽');
const POLYPHONE_WORDS = new Set(['大意', '地道', '人家', '精神', '本事']);
const VAGUE_POS = new Set(['part', 'mw', 'prep', 'aux', 'intj', 'conj']);

/** The meaning can stand alone as an answer choice. */
const plainMeaning = (w: VocabItem) => !VAGUE_POS.has(w.senses[0].pos) && !HAN.test(w.senses[0].gloss) && !/[…=+]/.test(w.senses[0].gloss)
  && !/^\(/.test(w.senses[0].gloss) && meaningsOf(w.senses[0].gloss).length > 0;

/** Clear by ear: one reading, and no other word that sounds exactly the same. */
function clearAlone(w: VocabItem, content: Content, sounds: Map<string, number>, spellings: Map<string, number>): boolean {
  if (!plainMeaning(w) || spellings.get(w.hanzi) !== 1 || sounds.get(exactSound(w)) !== 1 || POLYPHONE_WORDS.has(w.hanzi)) return false;
  return [...w.hanzi].length > 1 || (!POLYPHONES.has(w.hanzi) && (content.charById.get(w.hanzi)?.pinyin.length ?? 1) < 2);
}

function wordDistractors(w: VocabItem, options: VocabItem[], r: Rng): VocabItem[] | null {
  const syllables = new Set(toNumbered(w.pinyin).replace(/\d/g, '').split(' '));
  const score = (o: VocabItem) => (o.senses[0].pos === w.senses[0].pos ? 4 : 0) + ([...o.hanzi].length === [...w.hanzi].length ? 1 : 0)
    + (toNumbered(o.pinyin).replace(/\d/g, '').split(' ').some((x) => syllables.has(x)) ? 1 : 0);
  const picked: VocabItem[] = [];
  const ranked = shuffle(options, r).slice(0, 4 * MAX_CANDIDATES).map((o) => ({ o, n: score(o) })).sort((a, b) => b.n - a.n);
  for (const { o } of ranked) {
    if (picked.length === 3) break;
    if ([w, ...picked].every((p) => p !== o && soundOf(p.hanzi, p.pinyin) !== soundOf(o.hanzi, o.pinyin)
      && recallPrompt(p) !== recallPrompt(o) && !couldAlsoFit(p, o))) picked.push(o);
  }
  return picked.length === 3 ? picked : null;
}

// ---------------- Round ----------------

const count = (xs: string[]) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>());

function withOptions(item: Omit<ListeningItem, 'options' | 'answer'>, right: string, wrong: string[], r: Rng): ListeningItem {
  const options = shuffle([right, ...wrong], r);
  return { ...item, options, answer: options.indexOf(right) };
}

/** Up to `size` items: known sentences first, filled up with single words. Empty if too little is known. */
export function buildListeningRound(content: Content, pool: ReadonlySet<string>, r: Rng, size = 10): ListeningItem[] {
  const out: ListeningItem[] = [];
  // Every word must be known, the target too (the coverage gate would let that one through).
  const all = content.sentences.filter((s) => s.tokens.every((t) => t.kind === 'punct' || (!!t.ref && pool.has(t.ref))))
    .map((s) => heard(s, content)).filter((h): h is Heard => !!h);
  const byWord = new Map<string, Heard[]>();
  for (const h of all) for (const w of h.words) {
    const list = byWord.get(w.id);
    if (list) list.push(h); else byWord.set(w.id, [h]);
  }

  // One sentence per grammar pattern and per main word; if that isn't enough, whatever else is known.
  const order = shuffle(all, r);
  const usedSounds = new Set<string>();
  const usedTopics = new Set<string>();
  for (const spread of [true, false]) {
    for (const h of order) {
      if (out.length >= size) break;
      const topics = [...h.s.patternIds.filter((p) => p !== 'VOCAB'), ...h.words.map((w) => w.id)];
      if (usedSounds.has(h.sound) || (spread && topics.some((t) => usedTopics.has(t)))) continue;
      const wrong = sentenceDistractors(h, all, byWord, r);
      if (!wrong) continue;
      usedSounds.add(h.sound);
      topics.forEach((t) => usedTopics.add(t));
      out.push(withOptions({ kind: 'sentence', id: h.s.id, text: h.text, tokens: h.tokens }, h.s.en, wrong.map((o) => o.s.en), r));
    }
  }
  if (out.length >= size) return out;

  const known = content.vocab.filter((w) => pool.has(w.id));
  const sounds = count(content.vocab.map(exactSound));
  const spellings = count(content.vocab.map((w) => w.hanzi));
  const options = known.filter(plainMeaning);
  for (const w of shuffle(known, r)) {
    if (out.length >= size) break;
    if (!clearAlone(w, content, sounds, spellings)) continue;
    const wrong = wordDistractors(w, options, r);
    if (wrong) out.push(withOptions({ kind: 'word', id: w.id, text: w.hanzi, tokens: [{ t: w.hanzi, pinyin: w.pinyin }] }, recallPrompt(w), wrong.map(recallPrompt), r));
  }
  return out;
}
