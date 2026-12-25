import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { syllabify } from '../content/pinyin';
import type { VocabItem } from '../content/types';
import { rng } from '../lib/rng';
import { buildListeningRound, type ListeningItem } from './listening';
import { couldAlsoFit, recallPrompt } from './recall';

const ids = (f: (w: VocabItem) => boolean) => new Set(content.vocab.filter(f).map((w) => w.id));
const POOLS: Record<string, Set<string>> = {
  'HSK 1-2': ids((w) => w.hsk <= 2),
  'unit 3': ids((w) => w.hsk <= 2 || (w.unit ?? 99) <= 3),
  everything: ids(() => true),
  'HSK 1 nouns': ids((w) => w.hsk === 1 && w.senses[0].pos === 'n'), // too little for sentences: single words
};
const SEEDS = Array.from({ length: 40 }, (_, i) => `seed${i}`);
const rounds = Object.entries(POOLS).flatMap(([name, pool]) => SEEDS.map((seed) => ({ name, pool, seed, round: buildListeningRound(content, pool, rng(seed)) })));
const items = rounds.flatMap((x) => x.round.map((item) => ({ ...x, item })));

const plain = (p: string) => p.toLowerCase().replace(/ /g, '').normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC');
const soundsOfEnglish = new Map<string, Set<string>>();
for (const s of content.sentences) {
  const p = plain(s.tokens.map((t) => t.pinyin ?? content.vocabById.get(t.ref ?? '')?.pinyin ?? '').join(''));
  soundsOfEnglish.set(s.en, (soundsOfEnglish.get(s.en) ?? new Set()).add(p));
}
const unisex = (en: string) => en.toLowerCase().replace(/\b(she|it)\b/g, 'he').replace(/\b(her|hers|him|its)\b/g, 'his');
const sentenceById = new Map(content.sentences.map((s) => [s.id, s]));
const wordFor = (i: ListeningItem) => content.vocabById.get(i.id)!;

describe('buildListeningRound', () => {
  it('fills a round, with no repeats', () => {
    for (const { name, seed, round } of rounds) {
      expect(round.length, `${name} ${seed}`).toBe(10);
      expect(new Set(round.map((i) => i.text)).size).toBe(10);
      if (name !== 'HSK 1 nouns') expect(round.every((i) => i.kind === 'sentence')).toBe(true);
    }
    expect(items.some(({ item }) => item.kind === 'word')).toBe(true);
  });

  it('spreads over different patterns', () => {
    for (const { name, round } of rounds.filter((x) => x.name === 'everything')) {
      const patterns = round.flatMap((i) => sentenceById.get(i.id)!.patternIds.filter((p) => p !== 'VOCAB'));
      expect(new Set(patterns).size, name).toBe(patterns.length);
    }
  });

  it('gives four different options in plain English, one of them right', () => {
    for (const { item } of items) {
      expect(new Set(item.options.map(unisex)).size, item.text).toBe(4);
      const right = item.kind === 'word' ? recallPrompt(wordFor(item)) : sentenceById.get(item.id)!.en;
      expect(item.options[item.answer]).toBe(right);
      for (const o of item.options) expect(o).not.toMatch(/\p{Script=Han}|^\s*$/u);
    }
  });

  it('uses known words only, the target word too', () => {
    for (const { item, pool } of items) {
      if (item.kind === 'word') { expect(pool.has(item.id)).toBe(true); continue; }
      for (const t of sentenceById.get(item.id)!.tokens) if (t.kind !== 'punct') expect(pool.has(t.ref!), item.text).toBe(true);
    }
  });

  it('never offers two sentences that sound the same', () => {
    for (const { item } of items.filter((x) => x.item.kind === 'sentence')) {
      const right = soundsOfEnglish.get(item.options[item.answer])!;
      item.options.forEach((o, i) => {
        if (i !== item.answer) for (const p of soundsOfEnglish.get(o)!) expect(right.has(p), `${item.text} / ${o}`).toBe(false);
      });
    }
  });

  it('keeps words with several readings, homophones and near-synonyms out of single-word items', () => {
    for (const { item, pool } of items.filter((x) => x.item.kind === 'word')) {
      const w = wordFor(item);
      expect(content.vocab.filter((v) => v.hanzi === w.hanzi || v.pinyin === w.pinyin)).toEqual([w]);
      if (w.chars.length === 1) expect(content.charById.get(w.hanzi)?.pinyin.length ?? 1, w.hanzi).toBe(1);
      item.options.forEach((o, i) => {
        if (i === item.answer) return;
        const sources = content.vocab.filter((v) => pool.has(v.id) && recallPrompt(v) === o);
        expect(sources.some((v) => plain(v.pinyin) !== plain(w.pinyin) && !couldAlsoFit(w, v)), `${w.hanzi} / ${o}`).toBe(true);
      });
    }
  });

  it('has pinyin that fits every word it shows', () => {
    for (const { item } of items) for (const t of item.tokens) if (t.pinyin) expect(syllabify(t.pinyin, t.t), `${item.text} ${t.t}`).not.toBeNull();
  });

  it("doesn't give the answer away by its length", () => {
    const longest = items.filter(({ item }) => item.options.every((o, i) => i === item.answer || o.length < item.options[item.answer].length)).length;
    expect(longest / items.length).toBeGreaterThan(0.1);
    expect(longest / items.length).toBeLessThan(0.4);
  });

  it('is the same for the same seed and empty when too little is known', () => {
    expect(buildListeningRound(content, POOLS.everything, rng('a'))).toEqual(buildListeningRound(content, POOLS.everything, rng('a')));
    expect(buildListeningRound(content, new Set(), rng('a'))).toEqual([]);
    expect(buildListeningRound(content, new Set(['w_mao', 'w_gou']), rng('a'))).toEqual([]);
  });
});
