/** Mastery metrics (spec 1.6). Pure. */
import type { Content } from '../content';
import type { FSRSCardState, ReviewLog } from '../state/types';
import { buildExposurePool } from '../gate/pool';
import { DAY } from '../srs/fsrs';
import { exerciseFor } from '../srs/session';

export interface Stats {
  /** HSK level being studied; the targets count everything up to and including it. */
  level: number;
  wordsKnown: number;
  wordsTarget: number;
  charsRecognised: number;
  charsTarget: number;
  grammarMastered: number;
  grammarTarget: number;
  dueNow: number;
  newWaiting: number;
  bridgeWaiting: number;
  retention30d: { lexical: number | null; syntactic: number | null };
  unitProgress: { unit: number; known: number; total: number }[];
}

export function computeStats(allCards: FSRSCardState[], reviews: ReviewLog[], c: Content, now: number): Stats {
  const cards = allCards.filter((x) => c.hasCardItem(x));
  const pool = buildExposurePool(cards, now);
  const byId = new Map(cards.map((x) => [x.id, x]));

  // Units reached: grammar cards are only created when a unit unlocks (word cards can be queued early from Reading).
  const reached = new Set(cards.filter((x) => x.facet === 'gram.form').map((x) => c.grammarById.get(x.itemId)?.unit).filter(Boolean));
  const units = c.bundle.syllabus.units.filter((u) => u.available && reached.has(u.unit));
  const level = Math.max(3, ...units.map((u) => u.hsk));

  let charsRecognised = 0;
  for (const ch of c.bundle.chars) {
    if (ch.hsk > level) continue;
    const words = c.wordsByChar.get(ch.id) ?? [];
    const known = words.filter((w) => pool.has(w.id)).length;
    const form = byId.get(`char.form:${ch.id}`);
    if (known >= Math.min(2, words.length) || form?.state === 2) charsRecognised++;
  }

  // Mastered = form stable for 21+ days, and use too where the pattern has a use card.
  const gramStable = (itemId: string) => {
    const form = byId.get(`gram.form:${itemId}`);
    const use = byId.get(`gram.use:${itemId}`);
    return form?.state === 2 && form.stability >= 21 && (!use || (use.state === 2 && use.stability >= 21));
  };
  const grammarMastered = c.bundle.grammar.filter((g) => g.hsk <= level && gramStable(g.id)).length;

  const since = now - 30 * DAY;
  const ret = (track: 'lexical' | 'syntactic') => {
    const rs = reviews.filter((r) => r.ts >= since && r.stateBefore === 2 && (track === 'syntactic') === r.cardId.startsWith('gram.'));
    return rs.length < 10 ? null : rs.filter((r) => r.rating > 1).length / rs.length;
  };

  const unitProgress = units.map((u) => {
    const words = c.unitWords(u.unit);
    return { unit: u.unit, known: words.filter((w) => pool.has(w.id)).length, total: words.length };
  });

  return {
    level,
    wordsKnown: c.vocab.filter((w) => w.hsk <= level && pool.has(w.id)).length,
    wordsTarget: c.vocab.filter((w) => w.hsk <= level).length,
    charsRecognised,
    charsTarget: c.bundle.chars.filter((ch) => ch.hsk <= level).length,
    grammarMastered,
    grammarTarget: c.bundle.grammar.filter((g) => g.hsk <= level).length,
    dueNow: cards.filter((x) => !x.suspended && x.state !== 0 && x.due <= now && exerciseFor(x)).length,
    newWaiting: cards.filter((x) => !x.suspended && x.state === 0 && exerciseFor(x) && x.origin !== 'bridge').length,
    bridgeWaiting: cards.filter((x) => !x.suspended && x.state === 0 && exerciseFor(x) && x.origin === 'bridge').length,
    retention30d: { lexical: ret('lexical'), syntactic: ret('syntactic') },
    unitProgress,
  };
}
