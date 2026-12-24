/** Elapsed time that can be paused, e.g. while the app is in the background. Runs from creation. */
export function createStopwatch(clock: () => number = () => performance.now()) {
  let total = 0;
  let since: number | null = clock();
  return {
    /** Back to zero; stays paused if it was paused. */
    reset() { total = 0; if (since !== null) since = clock(); },
    pause() { if (since !== null) { total += clock() - since; since = null; } },
    resume() { since ??= clock(); },
    elapsed: () => total + (since === null ? 0 : clock() - since),
  };
}
