/** Learner-made choices about a word: "I already know this", and pausing. Pure. */
import type { FSRSCardState } from '../state/types';
import { DAY, newCard, seededReviewCard } from './fsrs';

/** A claimed word is checked again soon: long enough to be real recall, short enough to catch a mistake. */
export const KNOWN_CHECK_DAYS = 5;
const KNOWN_STABILITY = 10;

/** The word goes straight to Review. It never counts as "introduced", so it doesn't use up the daily new-word budget. */
export function claimKnown(wordId: string, existing: FSRSCardState | undefined, now: number): FSRSCardState {
  const c = seededReviewCard('word.recog', wordId, existing?.origin ?? 'curriculum', now, KNOWN_STABILITY, KNOWN_CHECK_DAYS);
  return { ...c, priority: existing?.priority, recentInstanceIds: existing?.recentInstanceIds ?? [] };
}

/** Pause or resume reviews of a word. Progress is kept; a word overdue on resume is simply due. */
export function setPaused(wordId: string, existing: FSRSCardState | undefined, paused: boolean, now: number): FSRSCardState {
  const card = { ...(existing ?? newCard('word.recog', wordId, 'curriculum', now)) };
  if (paused) card.suspended = true;
  else delete card.suspended;
  return card;
}

export const nextCheckInDays = (c: FSRSCardState, now: number) => Math.max(0, Math.ceil((c.due - now) / DAY));
