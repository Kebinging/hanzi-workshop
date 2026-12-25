import type { CSSProperties } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getSettings } from '../db/db';
import { content } from '../content';
import { computeStats } from './stats';
import { DAY } from '../srs/fsrs';
import { Bar, Card, Page } from '../ui/kit';
import type { Route } from './App';

export function HomeView({ go }: { go: (r: Route) => void }) {
  const data = useLiveQuery(async () => {
    const [cards, reviews, settings, errors] = await Promise.all([
      db.cards.toArray(), db.reviews.toArray(), getSettings(), db.errors.where('ts').above(Date.now() - 30 * DAY).toArray(),
    ]);
    return { stats: computeStats(cards, reviews, content, Date.now()), settings, hasCards: cards.length > 0, errors };
  }, []);
  if (!data) return null;
  const { stats, settings } = data;
  const backupStale = data.hasCards && (!settings.lastBackupAt || Date.now() - settings.lastBackupAt > settings.backupReminderDays * DAY);
  const unit = stats.unitProgress[stats.unitProgress.length - 1];
  const unitInfo = content.bundle.syllabus.units.find((u) => u.unit === unit?.unit);

  const waiting = stats.newWaiting + stats.bridgeWaiting;

  return (
    <Page>
      <div className="mb-4 flex items-center justify-between gap-3 pt-[env(safe-area-inset-top)]">
        <h1 className="px-1 text-3xl font-bold">Today</h1>
        <div className="flex shrink-0 gap-2">
        <button type="button" onClick={() => go('words')} className="press flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-ink" aria-label="Search words">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.500 4.500" /></svg>
        </button>
        <button type="button" onClick={() => go('settings')} className="press flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-ink" aria-label="Settings">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>
        </button>
        </div>
      </div>

      <section aria-label="Today's session" className="relative mb-4 overflow-hidden rounded-[28px] bg-hero p-6 text-white">
        <span aria-hidden className="han pointer-events-none absolute -right-6 -top-8 select-none text-[11rem] font-bold leading-none text-white/10">学</span>
        <div className="relative">
          <p className="text-7xl font-bold leading-none tracking-tighter tabular-nums">{stats.dueNow}</p>
          <p className="mt-1 text-lg font-semibold">{stats.dueNow === 1 ? 'review' : 'reviews'} due</p>
          <p className="mt-1 text-sm text-white/90">
            {waiting > 0 ? `New today: up to ${settings.newWordsPerDay} words, ${settings.newGrammarPerDay} grammar` : 'No new items waiting'}
          </p>
          <button type="button" onClick={() => go('session')} className="press mt-6 min-h-14 w-full rounded-2xl bg-white text-lg font-bold text-[#9c1d26]">Start session</button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([['quick', '5 minutes'], ['flight', 'Long session']] as const).map(([route, label]) => (
              <button key={route} type="button" onClick={() => go(route)} className="press min-h-12 rounded-2xl bg-white/15 px-2 text-base font-semibold text-white">{label}</button>
            ))}
          </div>
        </div>
      </section>

      {backupStale && (
        <button type="button" onClick={() => go('settings')} className="press mb-4 flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl bg-warn-soft px-5 py-3 text-left text-sm font-semibold text-warn">
          <span>{settings.lastBackupAt ? `Last backup ${Math.floor((Date.now() - settings.lastBackupAt) / DAY)} days ago` : 'No backup yet'}</span>
          <span className="shrink-0">Back up</span>
        </button>
      )}

      <button type="button" onClick={() => go('listen')} className="press card mb-4 flex min-h-14 w-full items-center justify-between gap-3 rounded-3xl bg-surface px-5 py-3 text-left">
        <span><span className="block text-lg font-semibold">Listening</span><span className="block text-sm text-ink-2">Train your ear: meaning and tones</span></span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink-3" aria-hidden><path d="M9 6l6 6-6 6" /></svg>
      </button>

      <Card className="mb-4">
        <div className="mb-4 flex items-baseline justify-between"><h2 className="text-lg font-semibold">Your progress</h2><span className="text-sm text-ink-2">Up to HSK {stats.level}</span></div>
        <div className="grid grid-cols-3 gap-2">
          <Ring label="Words" value={stats.wordsKnown} max={stats.wordsTarget} color="var(--accent)" />
          <Ring label="Characters" value={stats.charsRecognised} max={stats.charsTarget} color="var(--tone4)" />
          <Ring label="Grammar" value={stats.grammarMastered} max={stats.grammarTarget} color="var(--good)" />
        </div>
      </Card>

      {unit && unitInfo && (
        <Card>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">{content.unitLabel(unit.unit)}</h2>
            <span className="shrink-0 text-sm tabular-nums text-ink-2">{unit.known} / {unit.total} words</span>
          </div>
          <p className="text-sm text-ink-2">{unitInfo.theme}</p>
          <Bar value={unit.known} max={unit.total} className="mt-3" />
        </Card>
      )}
    </Page>
  );
}

function Ring({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const c = 2 * Math.PI * 34;
  const part = max ? Math.min(1, value / max) : 0;
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative h-20 w-20">
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden>
          <circle cx="40" cy="40" r="34" fill="none" stroke="var(--surface-2)" strokeWidth="8" />
          {part > 0 && <circle cx="40" cy="40" r="34" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${c * part} ${c}`} className="ring-in" style={{ '--c': c * part } as CSSProperties} transform="rotate(-90 40 40)" />}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold tabular-nums">{value}</span>
      </div>
      <span className="mt-2 text-sm font-semibold">{label}</span>
      <span className="text-xs tabular-nums text-ink-2">of {max}</span>
    </div>
  );
}
