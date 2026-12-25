/** Words that keep being missed: what might help, and putting one off for a while. */
import type { Content } from '../content';
import type { AnnotatedSentence, VocabItem } from '../content/types';
import { db, type WorkshopDB } from '../db/db';
import { pickExample } from '../exercises/build';
import { rng } from '../lib/rng';
import { startOfDay, type LiveSession } from './controller';
import { DAY } from './fsrs';

/** Missed on this many different days = tricky. */
export const TRICKY_DAYS = 3;
export const TRICKY_WINDOW_DAYS = 60;
export const REST_DAYS = 14;

export interface TrickyHelp {
  missedDays: number;
  /** The word it keeps being mistaken for. */
  mixUp?: VocabItem;
  example?: AnnotatedSentence;
}

/** Help for a word that keeps being missed, or null. Call it after a wrong answer is saved. */
export async function trickyHelp(
  s: LiveSession, wordId: string, content: Content, now = Date.now(), d: WorkshopDB = db,
): Promise<TrickyHelp | null> {
  const since = now - TRICKY_WINDOW_DAYS * DAY;
  const cardId = `word.recog:${wordId}`;
  const logs = await d.reviews.where('cardId').equals(cardId).toArray();
  // The first ever sight of a word isn't forgetting it, and a peek isn't an answer.
  const missedDays = new Set(logs
    .filter((r) => r.ts >= since && r.rating === 1 && r.stateBefore !== 0 && r.instanceId !== 'peek')
    .map((r) => startOfDay(r.ts))).size;
  if (missedDays < TRICKY_DAYS) return null;

  const errors = await d.errors.where('itemIds').equals(wordId)
    .filter((e) => e.ts >= since && (e.exerciseKind === 'recognition' || e.exerciseKind === 'recall')
      && e.itemIds[0] === wordId && !e.codes.includes('META.DONT_KNOW'))
    .sortBy('ts');
  const picks = new Map<string, number>();
  let mixUp: VocabItem | undefined;
  let most = 2; // one wrong pick is chance, not a mix-up
  for (const { itemIds: [, picked] } of errors) {
    const other = content.vocabById.get(picked);
    if (!other) continue;
    const n = (picks.get(picked) ?? 0) + 1;
    picks.set(picked, n);
    if (n >= most) { most = n; mixUp = other; } // oldest first, so the latest wins a tie
  }

  const word = content.vocabById.get(wordId);
  const card = s.cards.get(cardId);
  const example = word && card && pickExample(word, card, content, s.pool, rng(`tricky:${wordId}:${card.reps}`));
  return { missedDays, mixUp, example };
}

/** Put a word off for REST_DAYS. Its progress is kept, and it leaves the rest of this session. Returns the way to undo it. */
export async function restWord(s: LiveSession, wordId: string, now = Date.now(), d: WorkshopDB = db): Promise<() => Promise<void>> {
  const cardId = `word.recog:${wordId}`;
  const before = await d.cards.get(cardId);
  if (!before) return async () => {};
  const setDue = async (due: number) => {
    await d.cards.update(cardId, { due });
    s.cards.set(cardId, { ...before, due });
  };
  const queue = s.queue;
  await setDue(Math.max(before.due, now + REST_DAYS * DAY));
  s.queue = s.queue.filter((q, i) => i <= s.index || q.cardId !== cardId || !!q.extraKey);
  return async () => { await setDue(before.due); s.queue = queue; };
}
