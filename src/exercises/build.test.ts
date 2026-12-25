import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { sentencePasses } from '../gate/coverage';
import { rng } from '../lib/rng';
import { newCard } from '../srs/fsrs';
import type { FSRSCardState } from '../state/types';
import { displayLevelFor } from '../ui/displayLevel';
import { buildRecognition, MAX_TEST_CHARS, readingLength } from './build';

const now = Date.UTC(2026, 11, 25);
const card = (id: string, patch: Partial<FSRSCardState> = {}): FSRSCardState =>
  ({ ...newCard('word.recog', id, 'curriculum', now), state: 2, stability: 30, reps: 4, ...patch });
const poolOf = (max: number) => new Set(content.vocab.filter((w) => w.hsk <= max).map((w) => w.id));

describe.each([['full', poolOf(5), 0.95], ['HSK 1-2', poolOf(2), 0.65]] as const)('word in a sentence, %s pool', (_name, pool, share) => {
  const words = content.vocab.filter((w) => pool.has(w.id));
  // Each word is left out of the pool while it is tested, as a new or forgotten word would be.
  const built = words.map((w) => {
    const others = new Set(pool);
    others.delete(w.id);
    return { w, others, ex: buildRecognition(card(w.id), content, others, false, rng(`b:${w.id}`)) };
  });

  it('tests most words in a sentence and the rest alone', () => {
    const withSentence = built.filter((b) => b.ex.context).length;
    expect(withSentence).toBeGreaterThan(words.length * share);
    expect(withSentence).toBeLessThan(words.length);
    for (const { w, ex } of built) expect(ex.instanceId).toBe(ex.context ? ex.context.id : `iso:${w.id}`);
  });

  it('shows the word once, whole, in a short sentence of known words', () => {
    for (const { w, others, ex } of built) {
      if (!ex.context) continue;
      const tokens = ex.context.tokens;
      const at = tokens.findIndex((t) => t.ref === w.id);
      const rest = tokens.filter((_, i) => i !== at);
      expect(tokens[at].t, ex.context.id).toBe(w.hanzi);
      expect(rest.some((t) => w.chars.some((c) => t.t.includes(c))), ex.context.id).toBe(false);
      for (const t of rest) {
        if (!['name', 'num', 'punct'].includes(t.kind)) expect(others.has(t.ref!), `${ex.context.id} ${t.t}`).toBe(true);
      }
      expect(readingLength(ex.context), ex.context.id).toBeLessThanOrEqual(MAX_TEST_CHARS);
    }
  });

  it('always shows the tested word bare', () => {
    for (const { w, others, ex } of built) {
      const token = ex.context?.tokens.find((t) => t.ref === w.id);
      if (!token) continue;
      for (const c of [undefined, card(w.id, { state: 0 }), card(w.id, { state: 1 }), card(w.id, { stability: 1 }), card(w.id, { state: 3 })]) {
        expect(displayLevelFor(token, w, c, others, now, w.id)).toBe('L2_BARE');
      }
    }
  });

  it('gives a new word an example whenever one passes the gate', () => {
    for (const { w, others } of built) {
      const passes = (content.sentencesByWord.get(w.id) ?? []).filter((s) => sentencePasses(s.tokens, others, new Set([w.id])));
      const { example } = buildRecognition(card(w.id, { state: 0, reps: 0 }), content, others, true, rng(`n:${w.id}`));
      if (passes.length) expect(passes, w.hanzi).toContain(example);
      else expect(example, w.hanzi).toBeUndefined();
    }
  });
});

describe('buildRecognition', () => {
  const pool = poolOf(5);
  const many = content.vocab.find((w) => (content.sentencesByWord.get(w.id) ?? []).length > 5
    && buildRecognition(card(w.id), content, pool, false, rng('a')).context)!;

  it('is the same for the same seed', () => {
    const build = () => buildRecognition(card(many.id), content, pool, true, rng('s'));
    expect(build()).toEqual(build());
  });

  it('goes through every suitable sentence before repeating one, then still finds one', () => {
    const seen: string[] = [];
    for (;;) {
      const { instanceId } = buildRecognition(card(many.id, { recentInstanceIds: seen }), content, pool, false, rng(`${seen.length}`));
      expect(instanceId.startsWith('iso:')).toBe(false);
      if (seen.includes(instanceId)) break;
      seen.push(instanceId);
    }
    expect(seen.length).toBeGreaterThan(1);
  });
});
