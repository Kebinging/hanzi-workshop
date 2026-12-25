import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { couldAlsoFit } from './recall';
import { SYNONYM_PAIRS } from './synonyms';

describe('synonyms', () => {
  it('only names words that exist', () => {
    expect(SYNONYM_PAIRS.flat().filter((id) => !content.vocabById.has(id))).toEqual([]);
  });
  it('keeps near-synonyms with different glosses out of the same question', () => {
    const word = (hanzi: string) => content.vocab.find((w) => w.hanzi === hanzi)!;
    expect(couldAlsoFit(word('故乡'), word('家乡'))).toBe(true);
    expect(couldAlsoFit(word('杯子'), word('瓶子'))).toBe(false);
  });
});
