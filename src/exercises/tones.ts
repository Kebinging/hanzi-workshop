/** Tone practice: hear a known word, pick its tones. Practice only, so nothing here touches the schedule. */
import type { Content } from '../content';
import { toneOf } from '../content/pinyin';
import type { VocabItem } from '../content/types';
import { type Rng, shuffle } from '../lib/rng';
import { POLYPHONES, type ListeningItem } from './listening';
import { recallPrompt } from './recall';

export interface ToneItem extends Omit<ListeningItem, 'kind'> {
  kind: 'tones';
  meaning: string;
}

const MARKS = ['', '\u0304', '\u0301', '\u030c', '\u0300'];

/** The same syllable with another tone (1–4): the mark goes on a or e, else the o of ou, else the last vowel. */
export function withTone(syllable: string, tone: number): string {
  const bare = syllable.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC');
  const main = bare.search(/[ae]/);
  const at = main >= 0 ? main : bare.includes('ou') ? bare.indexOf('o') : bare.search(/[iouü][^iouü]*$/);
  return (bare.slice(0, at + 1) + MARKS[tone] + bare.slice(at + 1)).normalize('NFC');
}

// ---------------- Words the phone may say with other tones than the ones we show ----------------

/** Alone, these have another common reading. */
const ambiguous = (c: string) => POLYPHONES.has(c) || '脏号'.includes(c);
const VAGUE_POS = new Set(['part', 'mw', 'prep', 'aux', 'intj', 'conj']);
/** Said with another tone in Taiwan, whose voice is used if a phone has no mainland one. */
const REGIONAL = /[期质识危微息惜播突击迹绩企究拥寂谊括泊储]/;
/** Another reading exists, or the last syllable is often said without its tone. */
const UNSTEADY = new Set(('大意 地道 人家 精神 本事 妻子 孙子 理发 多么 '
  + '没有 因为 知道 味道 西瓜 新鲜 干净 聪明 邻居 客人 工人 别人 父亲 母亲 前面 后面 外面 太阳 愿意 机会 熟悉 小心 注意 生日 '
  + '打算 照顾 座位 位置 态度 道理 会计 意见 反正 感激 孝顺 兄弟 似乎 值得 情绪 资格 家具 记载 供应 蝴蝶 逻辑').split(' '));

/** Neutral tones nobody would say in full: 子, 们, 么, and doubled words such as 妈妈. */
const plainNeutral = (chars: string[], i: number) => i > 0 && ('子们么'.includes(chars[i]) || chars[i] === chars[i - 1]);

/** The word's tones, or null if the voice may not say exactly these. */
function steadyTones(w: VocabItem, content: Content, spellings: Map<string, number>): number[] | null {
  const chars = [...w.hanzi];
  const tones = w.pinyin.split(' ').map(toneOf);
  if (!recallPrompt(w) || chars.length > 3 || tones.length !== chars.length || spellings.get(w.hanzi) !== 1) return null;
  if (/[一不]|[儿上里边]$/.test(w.hanzi) || REGIONAL.test(w.hanzi) || UNSTEADY.has(w.hanzi)) return null;
  if (tones.some((t, i) => (t === 5 && !plainNeutral(chars, i)) || (t === 3 && tones[i + 1] === 3))) return null; // 3+3 is said 2+3
  if (chars.length === 1 && (ambiguous(w.hanzi) || VAGUE_POS.has(w.senses[0].pos) || (content.charById.get(w.hanzi)?.pinyin.length ?? 1) > 1)) return null;
  return tones;
}

/**
 * Syllables that can take all four tones and stay four different sounds. Next to a third tone, a third tone
 * would change. In the middle of a longer word a second tone tends to sound like a first.
 */
const testable = (tones: number[]) => tones.map((_, i) => i)
  .filter((i) => tones[i] !== 5 && tones[i - 1] !== 3 && tones[i + 1] !== 3 && (i === 0 || i === tones.length - 1));

/** Up to `size` words, those of two syllables first. The options change one syllable only, and always run from first tone to fourth. */
export function buildToneRound(content: Content, pool: ReadonlySet<string>, r: Rng, size = 10): ToneItem[] {
  const spellings = new Map<string, number>();
  for (const w of content.vocab) spellings.set(w.hanzi, (spellings.get(w.hanzi) ?? 0) + 1);
  const all: { w: VocabItem; at: number; tone: number }[] = [];
  for (const w of shuffle(content.vocab.filter((v) => pool.has(v.id)), r)) {
    const tones = steadyTones(w, content, spellings);
    const at = tones && shuffle(testable(tones), r)[0];
    if (tones && at != null) all.push({ w, at, tone: tones[at] });
  }
  const other = (w: VocabItem) => Number([...w.hanzi].length !== 2);
  all.sort((a, b) => other(a.w) - other(b.w));

  const out: ToneItem[] = [];
  let turn: number[] = [];
  while (out.length < size && all.length) {
    // Each tone gets its turn: fourth tones are so common that guessing them would pay.
    if (!turn.length) turn = shuffle([1, 2, 3, 4], r);
    const tone = turn.pop();
    const [{ w, at, tone: right }] = all.splice(Math.max(0, all.findIndex((c) => c.tone === tone)), 1);
    const syllables = w.pinyin.split(' ');
    out.push({
      kind: 'tones', id: w.id, text: w.hanzi, tokens: [{ t: w.hanzi, pinyin: w.pinyin }], meaning: recallPrompt(w),
      options: [1, 2, 3, 4].map((t) => syllables.map((s, i) => (i === at ? withTone(s, t) : s)).join(' ')),
      answer: right - 1,
    });
  }
  return out;
}
