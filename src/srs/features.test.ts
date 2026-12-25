import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { WorkshopDB } from '../db/db';
import { DEFAULT_SETTINGS } from '../state/types';
import type { RecallExercise } from '../exercises/recall';
import { computeStats } from '../app/stats';
import { DAY, newCard, seededReviewCard } from './fsrs';
import { KNOWN_CHECK_DAYS } from './known';
import { planSession } from './session';
import { QUICK_MS, buildCurrent, currentItem, markKnown, startSession, submitRecall, submitRecognition } from './controller';

const NOW = Date.UTC(2026, 11, 25, 10);

describe('markKnown', () => {
  it('schedules a check, backfills one new word, and ignores a double tap', async () => {
    const d = new WorkshopDB('test-known');
    const s = await startSession(content, 'normal', NOW, d);
    const { cardId } = currentItem(s)!;
    const queued = new Set(s.queue.map((q) => q.cardId));
    const length = s.queue.length;
    await Promise.all([markKnown(s, content, NOW, d), markKnown(s, content, NOW, d)]);
    expect(await d.cards.get(cardId)).toMatchObject({ state: 2, due: NOW + KNOWN_CHECK_DAYS * DAY });
    expect(s.index).toBe(1);
    expect(s.claimed).toHaveLength(1);
    expect(s.pool.has(cardId.slice('word.recog:'.length))).toBe(true);
    expect(s.queue).toHaveLength(length + 1);
    expect(s.queue.at(-1)).toMatchObject({ mode: 'new', exercise: 'recognition' });
    expect(queued.has(s.queue.at(-1)!.cardId)).toBe(false);
    expect(s.stats).toMatchObject({ reviewed: 0, introduced: 0 });
  });

  it('never overwrites a word that has been reviewed meanwhile', async () => {
    const d = new WorkshopDB('test-known-reviewed');
    const s = await startSession(content, 'normal', NOW, d);
    const { cardId } = currentItem(s)!;
    const reviewed = seededReviewCard('word.recog', cardId.slice('word.recog:'.length), 'curriculum', NOW, 77, 60);
    await d.cards.put(reviewed);
    await markKnown(s, content, NOW, d);
    expect(await d.cards.get(cardId)).toEqual(reviewed);
  });
});

describe('quick session', () => {
  const none = { words: 0, chars: 0, grammar: 0, bridgeGrammar: 0, grammarUse: 0 };

  it('takes the 12 most urgent reviews and at most two new words', () => {
    const words = content.vocab.slice(0, 40).map((w) => w.id);
    const due = words.slice(0, 30).map((id, i) => seededReviewCard('word.recog', id, 'curriculum', NOW - 30 * DAY, 5 + i, 1));
    const fresh = [
      ...words.slice(30).map((id) => newCard('word.recog', id, 'curriculum', NOW)),
      newCard('char.form', '己', 'curriculum', NOW), newCard('gram.form', 'G12-01', 'bridge', NOW),
    ];
    const plan = planSession({
      cards: [...due].reverse().concat(fresh), now: NOW, settings: DEFAULT_SETTINGS, introducedToday: none, againRate7d: 0, mode: 'quick', content,
    });
    expect(plan.items.filter((q) => q.mode === 'review').map((q) => q.cardId)).toEqual(due.slice(0, 12).map((c) => c.id));
    expect(plan.items.filter((q) => q.mode === 'new').map((q) => q.exercise)).toEqual(['recognition', 'recognition']);
  });

  it('stops after five minutes of study, not counting a long absence', async () => {
    const s = await startSession(content, 'quick', NOW, new WorkshopDB('test-quick'));
    expect(buildCurrent(s, content, NOW)).not.toBeNull();
    const back = NOW + 3 * 3_600_000; // phone locked for three hours
    expect(buildCurrent(s, content, back)).not.toBeNull();
    let t = back;
    while (t < back + QUICK_MS - 60_000) {
      expect(buildCurrent(s, content, t)).not.toBeNull();
      t += 30_000;
    }
    expect(buildCurrent(s, content, t)).toBeNull();
  });
});

describe('submitRecall', () => {
  const word = (hanzi: string) => content.vocab.find((w) => w.hanzi === hanzi)!;

  it('rates the word card and names the kind of mistake', async () => {
    const d = new WorkshopDB('test-recall');
    const target = word('图书馆');
    await d.cards.put(seededReviewCard('word.recog', target.id, 'curriculum', NOW - 30 * DAY, 20, 1));
    const s = await startSession(content, 'normal', NOW, d);
    s.index = s.queue.findIndex((q) => q.cardId === `word.recog:${target.id}`);
    const sharing = content.vocab.find((w) => w.id !== target.id && w.chars.includes('书'))!;
    const other = content.vocab.find((w) => w.hanzi === '爱')!;
    const ex: RecallExercise = {
      kind: 'recall', cardId: `word.recog:${target.id}`, word: target, options: [target, sharing, other], answer: 0, instanceId: 'recall:x',
    };
    expect((await submitRecall(s, ex, 0, 5000, [], NOW, d)).rating).toBe(3);
    expect((await submitRecall(s, ex, 1, 5000, [], NOW, d)).codes).toEqual(['ORTHO.LOOKALIKE']);
    expect((await submitRecall(s, ex, 2, 5000, [], NOW, d)).codes).toEqual(['LEX.MEANING']);
    expect(await submitRecall(s, ex, 'dk', 5000, [], NOW, d)).toMatchObject({ rating: 1, codes: ['META.DONT_KNOW'] });
    expect((await d.reviews.toArray()).map((r) => [r.cardId, r.exerciseKind])).toEqual(Array(4).fill([ex.cardId, 'recall']));
  });
});

describe('submitRecognition', () => {
  it('allows time to read the sentence before calling an answer slow', async () => {
    const d = new WorkshopDB('test-sentence-time');
    const w = content.vocab.find((x) => x.hanzi === '图书馆')!;
    await d.cards.put(seededReviewCard('word.recog', w.id, 'curriculum', NOW - 30 * DAY, 20, 1));
    const s = await startSession(content, 'normal', NOW, d);
    s.index = s.queue.findIndex((q) => q.cardId === `word.recog:${w.id}`);
    const base = {
      kind: 'recognition' as const, cardId: `word.recog:${w.id}`, word: w, isNew: false, instanceId: 'x',
      question: { options: [{ wordId: w.id, gloss: 'library', lookalike: false }], answer: 0 },
    };
    expect((await submitRecognition(s, { ...base, context: content.sentences[0] }, 0, 10_000, [], NOW, d)).rating).toBe(3);
    expect((await submitRecognition(s, base, 0, 10_000, [], NOW, d)).rating).toBe(2);
  });
});

describe('stats', () => {
  it('leaves paused words out of the waiting counts', () => {
    const [a, b] = content.vocab;
    const cards = [newCard('word.recog', a.id, 'curriculum', NOW), { ...newCard('word.recog', b.id, 'bridge', NOW), suspended: true }];
    expect(computeStats(cards, [], content, NOW)).toMatchObject({ newWaiting: 1, bridgeWaiting: 0 });
  });
});
