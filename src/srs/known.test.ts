import { describe, expect, it } from 'vitest';
import { newCard, DAY } from './fsrs';
import { KNOWN_CHECK_DAYS, claimKnown, setPaused } from './known';

const now = Date.UTC(2026, 11, 25);

describe('claimKnown', () => {
  it('schedules an early check and does not use the daily new-word budget', () => {
    const c = claimKnown('w1', newCard('word.recog', 'w1', 'bridge', now, 7), now);
    expect(c).toMatchObject({ id: 'word.recog:w1', state: 2, origin: 'bridge', priority: 7, due: now + KNOWN_CHECK_DAYS * DAY });
    expect(c.introducedAt).toBeUndefined();
  });
});

describe('setPaused', () => {
  it('keeps progress when pausing and resuming', () => {
    const c = claimKnown('w1', undefined, now);
    const paused = setPaused('w1', c, true, now);
    expect(paused.suspended).toBe(true);
    expect(setPaused('w1', paused, false, now)).toEqual(c);
  });
  it('can pause a word that has no card yet', () => {
    expect(setPaused('w2', undefined, true, now)).toMatchObject({ state: 0, suspended: true });
  });
});
