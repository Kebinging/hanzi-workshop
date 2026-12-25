/** Word search over the whole vocabulary. Pure. */
import type { VocabItem } from '../content/types';

interface Entry { word: VocabItem; hanzi: string; pinyin: string[]; glosses: string[]; words: string[] }
export type WordIndex = Entry[];

const squash = (s: string) => s.toLowerCase().replace(/[\s'’\-·]/g, '');
/** ü, v and u: all become v; other tone marks are dropped. */
const plain = (s: string) => squash(s).replace(/u:/g, 'v').normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
const english = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function buildWordIndex(vocab: readonly VocabItem[]): WordIndex {
  return vocab.map((word) => {
    const bare = plain(word.pinyin);
    const numbered = plain(word.pinyinNum);
    const glosses = word.senses.flatMap((s) => s.gloss.split(/[;,/]/)).map(english).filter(Boolean)
      .flatMap((g) => (g.startsWith('to ') ? [g, g.slice(3)] : [g]));
    return {
      word, hanzi: word.hanzi, glosses,
      // Marked, bare and numbered spellings; people often leave out the neutral tone's 5, or type u for ü.
      pinyin: [...new Set([squash(word.pinyin).normalize('NFC'), bare, bare.replace(/v/g, 'u'), numbered, numbered.replace(/5/g, '')])],
      words: [...new Set(glosses.flatMap((g) => g.split(' ')))],
    };
  });
}

/** 0 exact, 1 prefix, 2 contains, 3 no match. */
function rank(text: string, q: string): number {
  if (!q) return 3;
  return text === q ? 0 : text.startsWith(q) ? 1 : text.includes(q) ? 2 : 3;
}
const best = (texts: string[], q: string) => texts.reduce((m, t) => Math.min(m, rank(t, q)), 3);

/** Best matches first; ties stay in syllabus order. An empty query returns everything. */
export function searchWords(index: WordIndex, query: string): VocabItem[] {
  const raw = query.trim();
  if (!raw) return index.map((e) => e.word);
  const hanzi = raw.replace(/\s/g, '');
  const marked = squash(raw).normalize('NFC');
  const bare = plain(raw);
  // Typed tone marks are respected: "mǎi" shouldn't list 卖. A lone ü isn't a tone mark.
  const hasTones = /[\u0300\u0301\u0304\u030c]/.test(raw.normalize('NFD'));
  const en = english(raw);
  const buckets: VocabItem[][] = [[], [], []];
  for (const e of index) {
    const gloss = Math.min(best(e.glosses, en), Math.max(1, best(e.words, en)));
    const r = Math.min(rank(e.hanzi, hanzi), best(e.pinyin, hasTones ? marked : bare), gloss);
    if (r < 3) buckets[r].push(e.word);
  }
  return buckets.flat();
}
