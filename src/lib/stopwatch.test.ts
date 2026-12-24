import { expect, it } from 'vitest';
import { createStopwatch } from './stopwatch';

it('leaves out paused time, and a reset while paused stays paused', () => {
  let t = 0;
  const w = createStopwatch(() => t);
  t = 2000; w.pause();
  t = 60_000; w.pause(); w.resume(); w.resume();
  t = 61_000;
  expect(w.elapsed()).toBe(3000);
  w.pause(); w.reset();
  t = 90_000;
  expect(w.elapsed()).toBe(0);
  w.resume(); t = 90_500;
  expect(w.elapsed()).toBe(500);
});
