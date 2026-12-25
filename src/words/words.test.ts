import { describe, expect, it } from 'vitest';
import type { VocabItem } from '../content/types';
import { DAY, newCard, seededReviewCard } from '../srs/fsrs';
import { buildWordIndex, searchWords } from './search';
import { wordStatus } from './status';

const w = (id: string, hanzi: string, pinyin: string, pinyinNum: string, ...glosses: string[]) =>
  ({ id, hanzi, pinyin, pinyinNum, hsk: 3, chars: [...hanzi], semantic: [], senses: glosses.map((gloss) => ({ gloss, pos: 'n' })) }) as unknown as VocabItem;

const index = buildWordIndex([
  w('library', '图书馆', 'tú shū guǎn', 'tu2 shu1 guan3', 'library'),
  w('book', '书', 'shū', 'shu1', 'book'),
  w('buy', '买', 'mǎi', 'mai3', 'to buy'),
  w('sell', '卖', 'mài', 'mai4', 'sell'),
  w('female', '女', 'nǚ', 'nü3', 'female, woman'),
  w('friend', '朋友', 'péng you', 'peng2 you5', 'friend'),
  w('booking', '预订', 'yù dìng', 'yu4 ding4', 'booking; reservation'),
]);
const ids = (q: string) => searchWords(index, q).map((x) => x.id);

describe('searchWords', () => {
  it('finds hanzi, exact before contains', () => expect(ids('书')).toEqual(['book', 'library']));
  it('finds pinyin with and without tones, spaces and numbers', () => {
    for (const q of ['tushuguan', 'tu shu guan', 'tú shū guǎn', 'tu2shu1guan3', 'TuShu']) expect(ids(q)).toEqual(['library']);
    expect(ids('mai')).toEqual(['buy', 'sell']);
    expect(ids('mǎi')).toEqual(['buy']);
    expect(ids('mai4')).toEqual(['sell']);
    expect(ids('peng2you')).toEqual(['friend']);
  });
  it('accepts ü, v and u', () => { for (const q of ['nü', 'nv', 'nǚ', 'nv3', 'nu']) expect(ids(q)).toContain('female'); });
  it('finds English, exact before prefix', () => {
    expect(ids('book')).toEqual(['book', 'booking']);
    expect(ids('buy')).toEqual(['buy']);
    expect(ids('woman')).toEqual(['female']);
  });
  it('returns everything for an empty query and nothing for a miss', () => {
    expect(ids('  ')).toHaveLength(7);
    expect(ids('zzz')).toEqual([]);
    expect(ids('???')).toEqual([]);
  });
});

describe('wordStatus', () => {
  const now = Date.UTC(2026, 11, 25);
  const card = seededReviewCard('word.recog', 'x', 'curriculum', now, 10, 5);
  it('covers each state', () => {
    expect(wordStatus(undefined, now)).toBe('new');
    expect(wordStatus(newCard('word.recog', 'x', 'curriculum', now), now)).toBe('new');
    expect(wordStatus(card, now)).toBe('known');
    expect(wordStatus(card, now + 200 * DAY)).toBe('learning');
    expect(wordStatus({ ...card, suspended: true }, now)).toBe('paused');
  });
});
