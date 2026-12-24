import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { DAY, newCard, seededReviewCard } from '../srs/fsrs';
import { computeStats } from './stats';

const NOW = Date.UTC(2026, 10, 15, 10);
const grammar = (unit: number) => content.unitPatterns(unit).map((g) => newCard('gram.form', g.id, 'curriculum', NOW));

describe('progress targets', () => {
  it('cover every level up to the one being studied', () => {
    const at = (units: number[]) => computeStats(units.flatMap(grammar), [], content, NOW);
    expect(at([1]).grammarTarget).toBe(96);
    expect(at([1, 13]).grammarTarget).toBe(168);
    const last = at([1, 13, 36]);
    expect(last.level).toBe(5);
    expect(last.wordsTarget).toBe(content.vocab.length);
    expect(last.charsTarget).toBe(content.bundle.chars.length);
  });

  it('a word queued early from Reading does not move the learner to its unit', () => {
    const s = computeStats([...grammar(1), newCard('word.recog', content.unitWords(36)[0].id, 'curriculum', NOW)], [], content, NOW);
    expect(s.level).toBe(3);
    expect(s.unitProgress.map((u) => u.unit)).toEqual([1]);
  });

  it('known words above the level, and cards for removed content, are not counted', () => {
    const known = (id: string) => seededReviewCard('word.recog', id, 'curriculum', NOW, 30, 20);
    const s = computeStats([
      ...grammar(1), known(content.unitWords(1)[0].id), known(content.unitWords(36)[0].id),
      seededReviewCard('word.recog', 'w_retired', 'curriculum', NOW - 9 * DAY, 30, 1),
    ], [], content, NOW);
    expect(s.wordsKnown).toBe(1);
    expect(s.dueNow).toBe(0);
  });
});
