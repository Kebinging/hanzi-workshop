import type { FSRSCardState } from '../state/types';
import { buildExposurePool } from '../gate/pool';

export type WordStatus = 'new' | 'learning' | 'known' | 'paused';

/** Where a word stands. "Known" is the exposure pool's definition, so it agrees with the progress counts. */
export function wordStatus(card: FSRSCardState | undefined, now: number): WordStatus {
  if (card?.suspended) return 'paused';
  if (!card || card.state === 0) return 'new';
  return buildExposurePool([card], now).has(card.itemId) ? 'known' : 'learning';
}
