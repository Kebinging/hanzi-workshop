import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { WorkshopDB } from '../db/db';
import type { ErrorLog, ReviewLog } from '../state/types';
import { currentItem, startOfDay, startSession, submitRecall } from './controller';
import { DAY, seededReviewCard } from './fsrs';
import { REST_DAYS, TRICKY_WINDOW_DAYS, restWord, trickyHelp } from './tricky';

const NOW = Date.UTC(2026, 11, 25, 10);
const [word, a, b, c] = ['图书馆', '爱', '学校', '老师'].map((h) => content.vocab.find((w) => w.hanzi === h)!);
const cardId = `word.recog:${word.id}`;

const miss = (ts: number, over: Partial<ReviewLog> = {}): ReviewLog => ({
  cardId, ts, rating: 1, stateBefore: 2, stabilityBefore: 5, difficultyBefore: 5, elapsedDays: 1,
  exerciseKind: 'recognition', instanceId: 'x', latencyMs: 4000, peeks: 0, ...over,
});
const wrong = (daysAgo: number, itemIds: string[], over: Partial<ErrorLog> = {}): ErrorLog => ({
  ts: NOW - daysAgo * DAY, attemptId: 'x', exerciseKind: 'recognition', instanceId: 'x', codes: ['LEX.MEANING'],
  itemIds, learnerAnswer: '', expected: '', ...over,
});
const THREE_DAYS = [miss(NOW), miss(NOW - 5 * DAY), miss(NOW - 9 * DAY)];

async function setup(name: string, reviews: ReviewLog[] = [], errors: ErrorLog[] = []) {
  const d = new WorkshopDB(`test-tricky-${name}`);
  await d.cards.put(seededReviewCard('word.recog', word.id, 'curriculum', NOW - 30 * DAY, 20, 1));
  const s = await startSession(content, 'normal', NOW, d);
  await d.reviews.bulkAdd(reviews);
  await d.errors.bulkAdd(errors);
  return { d, s, help: () => trickyHelp(s, word.id, content, NOW, d) };
}

describe('trickyHelp', () => {
  it('needs misses on three different days', async () => {
    expect(await (await setup('two', THREE_DAYS.slice(1))).help()).toBeNull();
    const { s, help: get } = await setup('three', THREE_DAYS);
    s.pool = new Set(content.vocab.map((w) => w.id));
    const help = await get();
    expect(help).toMatchObject({ missedDays: 3 });
    expect(help!.mixUp).toBeUndefined();
    expect(content.sentencesByWord.get(word.id)).toContain(help!.example);
  });

  it('counts a study day once, rolling over at 04:00', async () => {
    const day = startOfDay(NOW);
    const sameDay = [miss(day), miss(day + 60_000), miss(day + DAY - 60_000)]; // the last is 03:59 the next morning
    expect(await (await setup('same-day', [...sameDay, miss(day - 60_000)])).help()).toBeNull();
    expect(await (await setup('rollover', [...sameDay, miss(day - 60_000), miss(day - 2 * DAY)])).help()).toMatchObject({ missedDays: 3 });
  });

  it('ignores peeks, first sights, old misses, right answers and other cards', async () => {
    const ignored = [
      miss(NOW - 20 * DAY, { instanceId: 'peek' }), miss(NOW - 21 * DAY, { stateBefore: 0 }),
      miss(NOW - (TRICKY_WINDOW_DAYS + 1) * DAY), miss(NOW - 22 * DAY, { rating: 2 }),
      miss(NOW - 23 * DAY, { cardId: `word.recog:${a.id}` }),
    ];
    expect(await (await setup('ignored', [...THREE_DAYS.slice(1), ...ignored])).help()).toBeNull();
  });
});

describe('mixUp', () => {
  const mixUp = async (name: string, errors: ErrorLog[]) => (await (await setup(`mix-${name}`, THREE_DAYS, errors)).help())!.mixUp?.hanzi;

  it('is the word picked most often, at least twice', async () => {
    expect(await mixUp('once', [wrong(1, [word.id, a.id]), wrong(2, [word.id, b.id])])).toBeUndefined();
    expect(await mixUp('most', [
      wrong(1, [word.id, b.id]), wrong(2, [word.id, b.id]),
      ...[3, 4, 5].map((n) => wrong(n, [word.id, a.id], { exerciseKind: 'recall' })),
    ])).toBe(a.hanzi);
  });

  it('gives a tie to the latest, whatever order they were saved in', async () => {
    expect(await mixUp('tie', [
      wrong(1, [word.id, a.id]), wrong(2, [word.id, b.id]), wrong(3, [word.id, b.id]), wrong(8, [word.id, a.id]),
    ])).toBe(a.hanzi);
  });

  it('ignores everything that is not a wrong pick for this word', async () => {
    const twice = (itemIds: string[], over?: Partial<ErrorLog>) => [wrong(1, itemIds, over), wrong(2, itemIds, over)];
    expect(await mixUp('noise', [
      ...twice([word.id], { codes: ['META.DONT_KNOW'] }),
      ...twice([word.id, 'no-such-word']),
      ...twice([a.id, word.id]),
      ...twice([word.id, a.id], { exerciseKind: 'lookalike' }),
      ...[61, 62].map((n) => wrong(n, [word.id, a.id])),
      wrong(1, [word.id, a.id, c.id]), wrong(2, [word.id, b.id, c.id]),
    ])).toBeUndefined();
  });
});

describe('restWord', () => {
  it('moves only the due date, and drops only later repeats from the queue', async () => {
    const { d, s } = await setup('rest');
    s.index = s.queue.findIndex((q) => q.cardId === cardId);
    const item = currentItem(s)!;
    await submitRecall(s, {
      kind: 'recall', cardId, word, options: [word, a], answer: 0, instanceId: 'recall:x',
    }, 1, 5000, [], NOW, d);
    s.queue.unshift({ ...item });
    s.index++;
    s.queue.push({ ...item, extraKey: 'drill:x' }, { ...item });
    const others = s.queue.filter((q) => q.cardId !== cardId);
    expect(s.queue.filter((q) => q.cardId === cardId)).toHaveLength(5); // earlier, current, requeued, extra, later
    const before = (await d.cards.get(cardId))!;
    await restWord(s, word.id, NOW, d);
    const after = await d.cards.get(cardId);
    expect(after).toEqual({ ...before, due: NOW + REST_DAYS * DAY });
    expect(s.cards.get(cardId)).toEqual(after);
    expect(currentItem(s)).toBe(item);
    expect(s.queue.filter((q) => q.cardId === cardId).map((q) => q.extraKey)).toEqual([undefined, undefined, 'drill:x']);
    expect(s.queue.filter((q) => q.cardId !== cardId)).toEqual(others);

    const has = async (days: number) => (await startSession(content, 'normal', NOW + days * DAY, d)).queue.some((q) => q.cardId === cardId);
    expect(await has(1)).toBe(false);
    expect(await has(15)).toBe(true);
  });

  it('never brings a later date closer', async () => {
    const { d, s } = await setup('later');
    const due = NOW + 40 * DAY;
    await d.cards.update(cardId, { due });
    await restWord(s, word.id, NOW, d);
    expect((await d.cards.get(cardId))!.due).toBe(due);
  });
});
