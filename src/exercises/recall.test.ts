import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { rng } from '../lib/rng';
import { newCard } from '../srs/fsrs';
import type { FSRSCardState } from '../state/types';
import { lookalikeWords, meaningsOf } from './options';
import { blankSentence, buildRecall, couldAlsoFit, recallPrompt, shouldRecall } from './recall';

const now = Date.UTC(2026, 11, 25);
const card = (id: string, patch: Partial<FSRSCardState> = {}): FSRSCardState =>
  ({ ...newCard('word.recog', id, 'curriculum', now), state: 2, stability: 30, reps: 5, ...patch });
const pool = new Set(content.vocab.map((w) => w.id));
const built = content.vocab.map((w) => ({ w, ex: buildRecall(card(w.id), content, pool, rng(`r:${w.id}`)) }));

describe('shouldRecall', () => {
  it('alternates for stable words only', () => {
    expect([4, 5, 6, 7].map((reps) => shouldRecall(card('x', { reps })))).toEqual([false, true, false, true]);
    expect(shouldRecall(card('x', { stability: 13 }))).toBe(false);
    expect(shouldRecall(card('x', { state: 3 }))).toBe(false);
  });
});

describe('buildRecall', () => {
  it('works for nearly every word', () => {
    expect(built.filter((b) => b.ex).length).toBeGreaterThan(content.vocab.length * 0.98);
  });

  it('gives four different words, one right, none sharing its meaning', () => {
    for (const { w, ex } of built) {
      if (!ex) continue;
      expect(new Set(ex.options.map((o) => o.hanzi)).size, w.hanzi).toBe(4);
      expect(ex.options[ex.answer].id).toBe(w.id);
      const right = new Set(meaningsOf(w.senses[0].gloss));
      for (const o of ex.options) {
        if (o.id === w.id) continue;
        expect(meaningsOf(o.senses[0].gloss).some((m) => right.has(m)), `${w.hanzi} / ${o.hanzi}`).toBe(false);
      }
    }
  });

  it('uses a look-alike when a sound one exists', () => {
    let checked = 0;
    for (const { w, ex } of built) {
      const looks = lookalikeWords(w, content).filter((l) => l.hanzi !== w.hanzi && !couldAlsoFit(w, l));
      if (!ex || !looks.length) continue;
      checked++;
      expect(ex.options.some((o) => o.id !== w.id && (looks.includes(o) || o.chars.some((c) => w.chars.includes(c)))), w.hanzi).toBe(true);
    }
    expect(checked).toBeGreaterThan(20);
  });

  it('never shows the answer in the question or the gapped sentence', () => {
    for (const { w, ex } of built) {
      if (!ex) continue;
      expect(recallPrompt(w)).not.toMatch(/\p{Script=Han}/u);
      if (!ex.context) continue;
      const shown = blankSentence(ex.context, w.id);
      expect(w.chars.some((c) => shown.tokens.some((t) => t.t.includes(c))), ex.context.id).toBe(false);
      expect(shown.tokens.filter((t) => t.kind === 'gap')).toEqual([{ t: '＿＿', kind: 'gap' }]);
    }
  });

  it('is the same for the same seed', () => {
    const id = content.vocab[100].id;
    expect(buildRecall(card(id), content, pool, rng('s'))).toEqual(buildRecall(card(id), content, pool, rng('s')));
  });
});
