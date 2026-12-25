import { useDeferredValue, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { content } from '../content';
import type { VocabItem } from '../content/types';
import { db } from '../db/db';
import { buildExposurePool } from '../gate/pool';
import { claimKnown, nextCheckInDays, setPaused } from '../srs/known';
import type { FSRSCardState } from '../state/types';
import { PinyinText, SentenceView } from '../ui/Hanzi';
import { WordDetail } from '../ui/PeekSheet';
import { Button, Page, Pill, Sheet, SpeakButton, TopBar, type Tone } from '../ui/kit';
import { buildWordIndex, searchWords, type WordIndex } from '../words/search';
import { wordStatus, type WordStatus } from '../words/status';

const PAGE = 60;
const STATUS: Record<WordStatus, { label: string; tone: Tone }> = {
  new: { label: 'New', tone: 'neutral' }, learning: { label: 'Learning', tone: 'accent' },
  known: { label: 'Known', tone: 'good' }, paused: { label: 'Paused', tone: 'warn' },
};
type Filter = 'all' | 'learning' | 'known' | 'paused';
const FILTERS: Filter[] = ['all', 'learning', 'known', 'paused'];

let cachedIndex: WordIndex | undefined;
const wordIndex = () => (cachedIndex ??= buildWordIndex(content.vocab));

/** Change a word's card from what is stored now, never from what the screen last showed. */
async function updateWord(wordId: string, change: (c: FSRSCardState | undefined) => FSRSCardState | undefined) {
  await db.transaction('rw', db.cards, async () => {
    const next = change(await db.cards.get(`word.recog:${wordId}`));
    if (next) await db.cards.put(next);
  });
}

export function WordsView({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<VocabItem | null>(null);
  const deferred = useDeferredValue(query);
  const data = useLiveQuery(async () => {
    const now = Date.now();
    const cards = await db.cards.where('facet').equals('word.recog').toArray();
    return { cards: new Map(cards.map((c) => [c.id, c])), pool: buildExposurePool(cards, now), now };
  }, []);

  const matches = useMemo(() => searchWords(wordIndex(), deferred), [deferred]);
  const rows = useMemo(() => {
    if (!data) return [];
    return matches
      .map((word) => ({ word, status: wordStatus(data.cards.get(`word.recog:${word.id}`), data.now) }))
      .filter((r) => filter === 'all' || r.status === filter);
  }, [matches, data, filter]);

  if (!data) return null;
  return (
    <div className="min-h-dvh">
      <TopBar title="Words" onBack={onBack} />
      <Page>
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }}
          placeholder="Hanzi, pinyin or English" aria-label="Search words" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search"
          className="min-h-14 w-full rounded-2xl border-[1.5px] border-control bg-surface px-4 text-lg text-ink placeholder:text-ink-3" />

        <div className="mt-3 grid grid-cols-4 gap-1.5" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setLimit(PAGE); }}
              className={`press min-h-12 rounded-full px-1 text-sm font-semibold capitalize ${filter === f ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-ink-2'}`}>{f}</button>
          ))}
        </div>

        <p className="mb-2 mt-4 px-1 text-sm text-ink-2" role="status">{rows.length} word{rows.length === 1 ? '' : 's'}</p>

        {rows.length === 0 ? (
          <div className="card rounded-3xl bg-surface p-6 text-center">
            <p className="text-lg font-semibold">{deferred.trim() ? 'No words found' : 'Nothing here yet'}</p>
            <p className="mt-1 text-base text-ink-2">
              {!deferred.trim() ? (filter === 'paused' ? 'Words you pause will show up here.' : 'Words will show up here as you study.')
                : filter !== 'all' ? 'Try the All filter, or a different spelling.' : 'Try the hanzi, pinyin without tones, or one English word.'}
            </p>
          </div>
        ) : (
          <ul className="card divide-y divide-line overflow-hidden rounded-3xl bg-surface">
            {rows.slice(0, limit).map(({ word, status }) => (
              <li key={word.id}>
                <button type="button" onClick={() => setOpen(word)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span lang="zh-CN" className="han text-2xl font-medium">{word.hanzi}</span>
                      <PinyinText pinyin={word.pinyin} className="text-base" />
                    </span>
                    <span className="block truncate text-sm text-ink-2">{word.senses[0].gloss}</span>
                  </span>
                  <Pill tone={STATUS[status].tone}>{STATUS[status].label}</Pill>
                </button>
              </li>
            ))}
          </ul>
        )}
        {rows.length > limit && <Button variant="secondary" className="mt-4 w-full" onClick={() => setLimit(limit + PAGE)}>Show more</Button>}
      </Page>
      {open && <WordSheet key={open.id} word={open} cards={data.cards} pool={data.pool} now={data.now} onClose={() => setOpen(null)} />}
    </div>
  );
}

function WordSheet({ word, cards, pool, now, onClose }: {
  word: VocabItem; cards: Map<string, FSRSCardState>; pool: ReadonlySet<string>; now: number; onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const card = cards.get(`word.recog:${word.id}`);
  const status = wordStatus(card, now);
  const started = !!card && card.state !== 0;
  const sentences = (content.sentencesByWord.get(word.id) ?? []).slice(0, 5);

  const change = async (fn: (c: FSRSCardState | undefined) => FSRSCardState | undefined) => {
    setBusy(true);
    setFailed(false);
    try { await updateWord(word.id, fn); } catch { setFailed(true); }
    setBusy(false);
  };
  const days = card && started ? nextCheckInDays(card, now) : 0;
  const next = status === 'paused' ? 'Paused. It won’t be reviewed and doesn’t count as known.'
    : !started ? 'You haven’t started this word yet.'
      : days === 0 ? 'Ready to review now.' : `Next check in ${days} day${days === 1 ? '' : 's'}.`;

  return (
    <Sheet onClose={onClose} label={word.hanzi}>
      <WordDetail word={word} card={card} now={now} />

      <p className="mt-5 text-base font-semibold" role="status">{next}</p>
      <div className="mt-3 grid gap-2">
        {!started && status !== 'paused' && (
          <Button disabled={busy} onClick={() => void change((c) => (c && c.state !== 0 ? undefined : claimKnown(word.id, c, Date.now())))}>I already know this</Button>
        )}
        <Button variant="secondary" disabled={busy} onClick={() => void change((c) => setPaused(word.id, c, status !== 'paused', Date.now()))}>
          {status === 'paused' ? 'Resume this word' : 'Pause this word'}
        </Button>
      </div>
      {status !== 'paused' && <p className="mt-2 text-sm text-ink-2">Paused words aren’t reviewed and stop counting as known. You can resume any time.</p>}
      {failed && <p className="mt-2 text-sm text-bad" role="alert">That couldn’t be saved. Please try again.</p>}

      {sentences.length > 0 && (
        <section className="mt-6">
          <h2 className="text-lg font-semibold">Examples</h2>
          <ul className="divide-y divide-line">
            {sentences.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <SentenceView sentence={s} cards={cards} pool={pool} now={now} highlightWordId={word.id} />
                  <p className="text-sm text-ink-2">{s.en}</p>
                </div>
                <SpeakButton text={s.tokens.map((t) => t.t).join('')} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Sheet>
  );
}
