import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { rng } from '../lib/rng';
import { buildMeaningQuestion, meaningsOf } from './options';

describe('meaning questions', () => {
  it('splits a gloss into meanings', () => {
    expect(meaningsOf('happy, glad')).toEqual(['happy', 'glad']);
    expect(meaningsOf('can (learned skill); will')).toEqual(['can', 'will']);
    expect(meaningsOf('vegetables')).toEqual(meaningsOf('vegetable'));
    expect(meaningsOf('glass')).toEqual(['glass']);
  });

  it('every word gets four options, and no wrong one shares a meaning with the answer', () => {
    for (const w of content.vocab) {
      const q = buildMeaningQuestion(w, content.vocab, content, rng(`t:${w.id}`));
      expect(q.options.length).toBe(4);
      const right = new Set(meaningsOf(w.senses[0].gloss));
      const clash = q.options.filter((o, i) => i !== q.answer && meaningsOf(o.gloss).some((m) => right.has(m)));
      expect(clash, w.hanzi).toEqual([]);
    }
  });
});
