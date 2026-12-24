import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { WorkshopDB } from '../db/db';
import { DAY, seededReviewCard } from './fsrs';
import { buildCurrent, startSession, submitGrammar, type PeekRecord } from './controller';

const NOW = Date.UTC(2026, 10, 15, 10);
const known = () => content.vocab.map((w) => seededReviewCard('word.recog', w.id, 'diagnostic', NOW, 30, 20));

describe('session runtime', () => {
  it('ignores cards whose content was removed, without deleting them', async () => {
    const d = new WorkshopDB('test-retired');
    await d.cards.bulkPut([
      seededReviewCard('word.recog', 'w_retired', 'curriculum', NOW - 9 * DAY, 1, 1),
      seededReviewCard('gram.form', 'G9-99', 'curriculum', NOW - 9 * DAY, 1, 1),
      seededReviewCard('word.recog', 'w_anjing', 'curriculum', NOW - 9 * DAY, 5, 1),
    ]);
    const s = await startSession(content, 'normal', NOW, d);
    expect(s.plan.dueCount).toBe(1);
    expect(buildCurrent(s, content)?.cardId).toBe('word.recog:w_anjing');
    expect(await d.cards.get('word.recog:w_retired')).toBeDefined();
  });

  it('peeking at the tested pattern caps a correct answer at Hard', async () => {
    const rate = async (name: string, peeks: PeekRecord[]) => {
      const d = new WorkshopDB(name);
      await d.cards.bulkPut([...known(), seededReviewCard('gram.form', 'G3-01', 'curriculum', NOW - 9 * DAY, 5, 1)]);
      const s = await startSession(content, 'normal', NOW, d);
      s.index = s.queue.findIndex((q) => q.cardId === 'gram.form:G3-01');
      const ex = buildCurrent(s, content)!;
      if (ex.kind !== 'slot' && ex.kind !== 'transform') throw new Error(ex.kind);
      return (await submitGrammar(s, ex, { correct: true, wrongTries: 0, codes: [], learnerAnswer: '', expected: '', latencyMs: 20_000 }, peeks, NOW, d)).rating;
    };
    const peek = { wordId: content.vocab[0].id, level: 'L1_PINYIN' as const };
    expect(await rate('test-peek-other', [{ ...peek, target: false }])).toBe(3);
    expect(await rate('test-peek-target', [{ ...peek, target: true }])).toBe(2);
  });
});
