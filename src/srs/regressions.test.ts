import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { WorkshopDB } from '../db/db';
import { createBackup, listSnapshots, restoreBackup, validateBackup } from '../db/backup';
import { buildMeaningQuestion } from '../exercises/options';
import { SYNONYM_PAIRS } from '../exercises/synonyms';
import { rng } from '../lib/rng';
import { queueBlockingWords } from '../reading/reading';
import { DEFAULT_SETTINGS } from '../state/types';
import { MAX_SHOWN, SENTENCE_MS, advance, buildCurrent, startSession, submitRecall, submitRecognition } from './controller';
import { DAY, newCard, review, seededReviewCard } from './fsrs';
import { DEFAULT_LATENCY, adaptiveBounds } from './rating';
import { restWord } from './tricky';

const NOW = Date.UTC(2026, 11, 26, 10);
const ctx = { exerciseKind: 'recognition' as const, instanceId: 'x', latencyMs: 3000, peeks: 0 };
const [word, other] = ['图书馆', '爱'].map((h) => content.vocab.find((w) => w.hanzi === h)!);
const cardId = `word.recog:${word.id}`;

async function due(name: string) {
  const d = new WorkshopDB(`test-reg-${name}`);
  await d.cards.put(seededReviewCard('word.recog', word.id, 'curriculum', NOW - 30 * DAY, 20, 1));
  return d;
}

describe('scheduling', () => {
  it('only new words use up the daily new-word budget', () => {
    expect(review(seededReviewCard('word.recog', 'x', 'diagnostic', NOW - 9 * DAY, 10, 5), 3, NOW, DEFAULT_SETTINGS, ctx).card.introducedAt).toBeUndefined();
    const fresh = review(newCard('word.recog', 'x', 'curriculum', NOW), 3, NOW, DEFAULT_SETTINGS, ctx).card;
    expect(fresh.introducedAt).toBe(NOW);
    expect(review(fresh, 3, NOW + DAY, DEFAULT_SETTINGS, ctx).card.introducedAt).toBe(NOW);
  });

  it('a word missed every time leaves the session in the end', async () => {
    const d = await due('misses');
    const s = await startSession(content, 'normal', NOW, d);
    s.queue = s.queue.filter((q) => q.cardId === cardId);
    let asked = 0;
    while (asked < 50) {
      const ex = buildCurrent(s, content, NOW);
      if (!ex) break;
      if (ex.kind === 'recognition') await submitRecognition(s, ex, 'dk', 3000, [], NOW, d);
      else if (ex.kind === 'recall') await submitRecall(s, ex, 'dk', 3000, [], NOW, d);
      advance(s);
      asked++;
    }
    expect(asked).toBe(MAX_SHOWN);
  });

  it('measures the usual speed the way answers are timed', async () => {
    const d = await due('speed');
    const log = (instanceId: string, latencyMs: number, i: number) => ({
      cardId, ts: NOW - DAY - i, rating: 3 as const, stateBefore: 2 as const, stabilityBefore: 5, difficultyBefore: 5, elapsedDays: 1,
      exerciseKind: 'recognition' as const, instanceId, latencyMs, peeks: 0,
    });
    await d.reviews.bulkAdd([
      ...Array.from({ length: 12 }, (_, i) => log('G3-01:ex1', 3000 + SENTENCE_MS, i)),
      ...Array.from({ length: 12 }, (_, i) => log('iso:x', 3000, 20 + i)),
      ...Array.from({ length: 30 }, (_, i) => log('peek', 0, 40 + i)),
    ]);
    const s = await startSession(content, 'normal', NOW, d);
    expect(s.bounds.recognition).toEqual(adaptiveBounds('recognition', Array(24).fill(3000)));
    expect(s.bounds.recall).toEqual(DEFAULT_LATENCY.recall);
  });

  it('a break can be undone while the card is on screen', async () => {
    const d = await due('undo');
    const s = await startSession(content, 'normal', NOW, d);
    const before = await d.cards.get(cardId);
    const queue = s.queue;
    const undo = await restWord(s, word.id, NOW, d);
    expect((await d.cards.get(cardId))!.due).toBeGreaterThan(NOW + 13 * DAY);
    await undo();
    expect(await d.cards.get(cardId)).toEqual(before);
    expect(s.cards.get(cardId)).toEqual(before);
    expect(s.queue).toBe(queue);
  });
});

describe('backups', () => {
  it('never offers to go back to an empty app', async () => {
    const full = await due('full');
    const file = await createBackup('v', full, NOW);
    const empty = new WorkshopDB('test-reg-empty');
    expect((await validateBackup(await createBackup('v', empty, NOW))).ok).toBe(false);
    await restoreBackup(file, empty, NOW);
    expect(await listSnapshots(empty)).toEqual([]);
    await restoreBackup(file, empty, NOW + 1);
    expect(await listSnapshots(empty)).toHaveLength(1);
    // Saved by an earlier version.
    await empty.snapshots.add({ ts: NOW + 2, reason: 'before-import', payload: JSON.stringify(await createBackup('v', new WorkshopDB('test-reg-empty2'), NOW)) });
    expect(await listSnapshots(empty)).toHaveLength(1);
  });
});

describe('words', () => {
  it('queueing a paused word for a passage resumes it', () => {
    const paused = { ...seededReviewCard('word.recog', word.id, 'curriculum', NOW, 20, 9), suspended: true };
    const [c] = queueBlockingWords([word.id], new Map([[paused.id, paused]]), NOW);
    expect(c.suspended).toBeUndefined();
    expect(c.due).toBe(NOW);
  });

  it('a word that means the same is never a wrong answer', () => {
    for (const [a, b] of SYNONYM_PAIRS.slice(0, 40)) {
      const [x, y] = [content.vocabById.get(a)!, content.vocabById.get(b)!];
      const q = buildMeaningQuestion(x, [y, other, ...content.foundation], content, rng(a));
      expect(q.options.map((o) => o.wordId), `${x.hanzi} ${y.hanzi}`).not.toContain(b);
    }
  });
});
