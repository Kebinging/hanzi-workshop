import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { toNumbered, toneOf } from '../content/pinyin';
import type { VocabItem } from '../content/types';
import { rng } from '../lib/rng';
import { buildToneRound, withTone } from './tones';

const ids = (f: (w: VocabItem) => boolean) => new Set(content.vocab.filter(f).map((w) => w.id));
const POOLS = { 'HSK 1': ids((w) => w.hsk === 1), 'HSK 1-2': ids((w) => w.hsk <= 2), everything: ids(() => true) };
const SEEDS = Array.from({ length: 60 }, (_, i) => `seed${i}`);
const rounds = Object.entries(POOLS).flatMap(([name, pool]) => SEEDS.map((seed) => ({ name, pool, round: buildToneRound(content, pool, rng(seed)) })));
const items = rounds.flatMap((x) => x.round);
/** What one hears: a third tone before another becomes a second. */
const heard = (p: string) => toNumbered(p).replace(/3(?= \D+3)/g, '2');
const only = (hanzi: string) => buildToneRound(content, ids((w) => w.hanzi === hanzi), rng('a'));

describe('withTone', () => {
  it('puts the mark on the right vowel', () => {
    const cases: [string, number, string][] = [
      ['mai', 3, 'mǎi'], ['xué', 4, 'xuè'], ['dōu', 3, 'dǒu'], ['shuǐ', 2, 'shuí'], ['liù', 1, 'liū'], ['guó', 1, 'guō'], ['lǜ', 2, 'lǘ'],
      ['nǚ', 1, 'nǖ'], ['nüè', 3, 'nüě'], ['xióng', 4, 'xiòng'], ['zhuāng', 3, 'zhuǎng'], ['jiǔ', 4, 'jiù'], ['èr', 2, 'ér'], ['ān', 3, 'ǎn'], ['yīng', 4, 'yìng'],
    ];
    for (const [from, tone, to] of cases) expect(withTone(from, tone)).toBe(to);
  });

  it('gives back every syllable of the word list', () => {
    for (const w of content.vocab) for (const s of w.pinyin.split(' ')) if (toneOf(s) !== 5) expect(withTone(s, toneOf(s)), w.hanzi).toBe(s);
  });
});

describe('buildToneRound', () => {
  it('fills a round with known words, none twice, mostly of two syllables', () => {
    for (const { name, pool, round } of rounds) {
      expect(round.length, name).toBe(10);
      expect(new Set(round.map((i) => i.id)).size).toBe(10);
      for (const i of round) expect(pool.has(i.id)).toBe(true);
      expect(round.filter((i) => [...i.text].length === 2).length, name).toBeGreaterThanOrEqual(7);
    }
  });

  it('offers four different sounds, the right one marked, each one tone away', () => {
    for (const i of items) {
      expect(i.options[i.answer]).toBe(content.vocabById.get(i.id)!.pinyin);
      expect(i.options.length).toBe(4);
      expect(new Set(i.options.map(heard)).size, i.options.join()).toBe(4);
      const right = toNumbered(i.options[i.answer]).split(' ');
      i.options.forEach((o, n) => {
        const s = toNumbered(o).split(' ');
        expect(s.map((x) => x.slice(0, -1))).toEqual(right.map((x) => x.slice(0, -1)));
        expect(s.filter((x, k) => x !== right[k]).length).toBe(n === i.answer ? 0 : 1);
        expect(heard(o), o).toBe(toNumbered(o)); // no option changes when spoken
        s.forEach((x, k) => expect(x.endsWith('5')).toBe(right[k].endsWith('5')));
      });
    }
  });

  it('leaves out words whose tones may change', () => {
    for (const i of items) {
      expect(i.text).not.toMatch(/[一不]|儿$/);
      expect([...i.text].length).toBeLessThanOrEqual(3);
      expect(i.meaning).toBeTruthy();
      if ([...i.text].length === 1) expect(content.charById.get(i.text)?.pinyin.length ?? 1, i.text).toBe(1);
    }
    for (const w of ['水果', '不错', '一起', '画儿', '女儿', '长', '还', '过去', '东西', '哪里', '知道', '妻子', '星期', '吗']) {
      expect(content.vocab.some((v) => v.hanzi === w), w).toBe(true);
      expect(only(w), w).toEqual([]);
    }
    for (const w of ['买', '苹果', '老师', '妈妈', '杯子', '图书馆']) expect(only(w).length, w).toBe(1);
  });

  it('asks each tone about equally often', () => {
    for (const { name, round } of rounds.filter((x) => x.name === 'everything')) {
      for (const n of [0, 1, 2, 3]) expect(round.filter((i) => i.answer === n).length, name).toBeGreaterThanOrEqual(2);
    }
  });

  it('is the same for the same seed and empty when nothing is known', () => {
    expect(buildToneRound(content, POOLS.everything, rng('a'))).toEqual(buildToneRound(content, POOLS.everything, rng('a')));
    expect(buildToneRound(content, new Set(), rng('a'))).toEqual([]);
  });
});
