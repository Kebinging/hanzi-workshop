import { useMemo, useRef, useState } from 'react';
import { content } from '../content';
import { answer, canResume, currentItem, progress, seedsForSkip, seedsFromDiagnostic, startDiagnostic, type DiagItem, type DiagnosticSeeds, type DiagState } from '../diagnostic/engine';
import { useLiveQuery } from 'dexie-react-hooks';
import { restoreBackup, validateBackup, type BackupFile, type BackupSummary } from '../db/backup';
import { db } from '../db/db';
import type { DiagnosticResult } from '../state/types';
import { Button, Card, OptionButton, Page, TopBar } from '../ui/kit';
import { Prompt, heroSize } from './GrammarExerciseView';

const STORAGE_KEY = 'hw-diagnostic-progress';

function loadSaved(): DiagState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const s = raw ? (JSON.parse(raw) as DiagState) : null;
    return s && canResume(s, content) ? s : null;
  } catch { return null; }
}
function save(s: DiagState | null) {
  try {
    if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* storage unavailable: progress just isn't resumable */ }
}

/** Write diagnostic seeds, never overwriting cards that already have >= 3 real reviews (spec 1.2.4). */
async function applySeeds({ cards, result }: DiagnosticSeeds): Promise<DiagnosticResult> {
  await db.transaction('rw', db.cards, db.diagnostic, async () => {
    const existing = new Map((await db.cards.toArray()).map((c) => [c.id, c]));
    await db.cards.bulkPut(cards.filter((c) => (existing.get(c.id)?.reps ?? 0) < 3)
      .map((c) => (existing.get(c.id)?.suspended ? { ...c, suspended: true } : c))); // paused words stay paused
    await db.diagnostic.put(result);
  });
  return result;
}

export function DiagnosticView({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState<DiagState | null>(() => loadSaved());
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [paused, setPaused] = useState(false); // back on the first screen, answers kept
  const item = useMemo(() => (s ? currentItem(s, content) : null), [s]);

  const answeredAt = useRef(0);
  const respond = (it: DiagItem, res: Parameters<typeof answer>[3]) => {
    if (!s || Date.now() - answeredAt.current < 300) return; // the second half of a double tap
    answeredAt.current = Date.now();
    const next = answer(s, content, it, res);
    setS(next);
    save(next);
  };

  const finish = async () => {
    if (!s) return;
    setSaving(true);
    setResult(await applySeeds(seedsFromDiagnostic(s, content, Date.now())));
    save(null);
    setSaving(false);
  };

  if (result) {
    const weak = Object.entries(result.grammarClusters).filter(([, v]) => v === 'weak').map(([k]) => content.clusters.find((c) => c.id === k)?.title ?? k);
    return (
      <div className="min-h-dvh">
        <TopBar title="Calibration done" />
        <Page>
          <div className="space-y-4">
            <Card>
              <div className="text-5xl font-semibold tabular-nums tracking-tight">{result.knownWords}<span className="text-2xl text-ink-3"> / 500</span></div>
              <p className="mt-1 text-ink-2">HSK 1–2 words you already know. They'll come back for review just before you'd forget them.</p>
            </Card>
            <Card>
              <div className="text-5xl font-semibold tabular-nums tracking-tight">{result.bridgeWords}</div>
              <p className="mt-1 text-ink-2">foundation gaps. They'll be slipped into your HSK 3 sessions — at most 8 a day, the ones Unit 1 needs first.</p>
            </Card>
            <Card>
              <h2 className="mb-1 text-lg font-semibold">Grammar</h2>
              {weak.length ? (
                <>
                  <p className="text-ink-2">To shore up — one of these is slipped into your sessions each day:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">{weak.map((w) => <li key={w}>{w}</li>)}</ul>
                </>
              ) : <p className="text-ink-2">All 12 foundation grammar areas look solid.</p>}
            </Card>
            <BandChart outcomes={result.bandOutcomes} />
            <Button className="w-full" onClick={onDone}>Start learning</Button>
          </div>
        </Page>
      </div>
    );
  }

  if (!s || paused) {
    return (
      <div className="min-h-dvh">
        <TopBar title="Calibration" />
        <Page>
          <div className="space-y-4">
            <h2 className="han pt-2 text-3xl font-semibold">先看看你的基础</h2>
            <p className="text-ink-2">A quick check of the 500 HSK 1–2 words and core grammar, so the app skips what you already know and quietly fills the gaps.</p>
            <Card><ul className="list-disc space-y-2 pl-5 text-ink-2">
              <li>About 10 minutes. You can leave and resume.</li>
              <li>No pinyin — read the characters.</li>
              <li>Use <b>I don't know</b> rather than guessing; guesses make the calibration worse.</li>
            </ul></Card>
            <Button className="w-full" onClick={() => {
              if (s) { setPaused(false); return; }
              const st = startDiagnostic(content, `diag-${Date.now()}`); setS(st); save(st);
            }}>{s ? 'Continue' : 'Begin'}</Button>
            <WayOut onDone={() => { save(null); onDone(); }} />
          </div>
        </Page>
      </div>
    );
  }

  const p = progress(s);
  if (!item) {
    return (
      <div className="min-h-dvh">
        <TopBar title="Calibration" />
        <Page>
          <Card><p>All done. Saving your results…</p></Card>
          <Button className="mt-4 w-full" disabled={saving} onClick={() => void finish()}>See results</Button>
        </Page>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <TopBar title={p.label} onBack={() => setPaused(true)} right={<span className="pr-3 text-sm font-semibold tabular-nums text-ink-2">step {s.step + 1}</span>} />
      <Page>
        <PhaseDots phase={s.phase} />
        {item.kind === 'lex' && (
          <div className="space-y-5">
            <Prompt>What does it mean?</Prompt>
            <Hero hanzi={content.vocabById.get(item.wordId)?.hanzi ?? ''} />
            <div className="grid gap-2">
              {item.question.options.map((o, i) => (
                <OptionButton key={`${s.step}-${i}`} onClick={() => respond(item, { kind: 'lex', choice: i })}>{o.gloss}</OptionButton>
              ))}
              <Button variant="ghost" onClick={() => respond(item, { kind: 'lex', choice: 'dk' })}>I don't know</Button>
            </div>
          </div>
        )}
        {item.kind === 'sweep' && (
          <div className="space-y-6">
            <Prompt note="Be honest — some answers get checked.">Do you know what this means?</Prompt>
            <Hero hanzi={content.vocabById.get(item.wordId)?.hanzi ?? ''} />
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => respond(item, { kind: 'sweep', know: false })}>Don't know</Button>
              <Button onClick={() => respond(item, { kind: 'sweep', know: true })}>Know it</Button>
            </div>
          </div>
        )}
        {item.kind === 'gram' && (
          <div className="space-y-4">
            <Prompt>Which sentence is correct?</Prompt>
            <div className="grid gap-2">
              {item.options.map((o, i) => (
                <OptionButton key={`${s.step}-${i}`} onClick={() => respond(item, { kind: 'gram', choice: i })}><span className="han text-xl">{o}</span></OptionButton>
              ))}
            </div>
          </div>
        )}
      </Page>
    </div>
  );
}

/** Leaving calibration: back to the app when there is progress, otherwise skip it or restore a backup. */
function WayOut({ onDone }: { onDone: () => void }) {
  const hasProgress = useLiveQuery(async () => (await db.cards.count()) > 0, []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<{ file: BackupFile; summary: BackupSummary } | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  if (hasProgress === undefined) return null;
  if (hasProgress) {
    return (
      <div>
        <Button variant="secondary" className="w-full" onClick={onDone}>Skip, back to the app</Button>
        <p className="mt-2 px-1 text-sm text-ink-2">Your progress is here and won’t change.</p>
      </div>
    );
  }

  const run = async (job: () => Promise<unknown>, failed: string) => {
    if (busy) return;
    setBusy(true);
    try { await job(); onDone(); } catch { setMsg(failed); setBusy(false); }
  };
  const pick = async (f: File | undefined) => {
    if (!f) return;
    setMsg(null);
    try {
      const v = await validateBackup(JSON.parse(await f.text()));
      if (v.ok) setPending({ file: v.file, summary: v.summary });
      else setMsg(v.error);
    } catch { setMsg('Could not read that file.'); }
  };

  return (
    <div className="space-y-4">
      <div>
        <Button variant="secondary" className="w-full" disabled={busy}
          onClick={() => void run(() => applySeeds(seedsForSkip(content, Date.now())), 'That didn’t work. Please try again.')}>Skip calibration</Button>
        <p className="mt-2 px-1 text-sm text-ink-2">HSK 1–2 will count as known. Words you don’t know will come up in reviews.</p>
      </div>
      <Card>
        <h2 className="text-lg font-semibold">Used the app before?</h2>
        {pending ? (
          <>
            <p className="mt-1 text-base text-ink-2">{pending.summary.cards} cards and {pending.summary.reviews} reviews, saved {new Date(pending.summary.exportedAt).toLocaleString()}.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="secondary" disabled={busy} onClick={() => setPending(null)}>Cancel</Button>
              <Button disabled={busy} onClick={() => void run(() => restoreBackup(pending.file), 'The backup could not be restored.')}>Restore</Button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-1 text-base text-ink-2">There’s no progress saved here. If you have a backup file, restore it instead.</p>
            <Button variant="secondary" className="mt-4 w-full" onClick={() => picker.current?.click()}>Restore a backup</Button>
          </>
        )}
        <input ref={picker} type="file" accept="application/json,.json" className="hidden" aria-label="Backup file"
          onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        {msg && <p className="mt-3 text-sm text-bad" role="alert">{msg}</p>}
      </Card>
    </div>
  );
}

function Hero({ hanzi }: { hanzi: string }) {
  return <div lang="zh-CN" className="han whitespace-nowrap py-8 text-center font-medium leading-tight text-ink no-select" style={{ fontSize: heroSize(hanzi) }}>{hanzi}</div>;
}

function PhaseDots({ phase }: { phase: DiagState['phase'] }) {
  const phases: DiagState['phase'][] = ['walk', 'sweep', 'grammar'];
  const idx = phases.indexOf(phase);
  return (
    <div className="mb-5 flex gap-1.5" aria-hidden>
      {phases.map((ph, i) => <div key={ph} className={`h-1.5 flex-1 rounded-full ${i <= idx ? 'bg-accent' : 'bg-surface-2'}`} />)}
    </div>
  );
}

function BandChart({ outcomes }: { outcomes: Record<number, string> }) {
  const colour = (o: string) => (o === 'passed' || o === 'assumed' ? 'bg-good' : o === 'failed' ? 'bg-bad' : 'bg-line');
  return (
    <Card>
      <h2 className="mb-3 text-lg font-semibold">Vocabulary bands (easy → hard)</h2>
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((b) => (
          <div key={b} className="flex flex-1 flex-col items-center gap-1">
            <div className={`h-8 w-full rounded ${colour(outcomes[b])}`} title={outcomes[b]} />
            <span className="text-xs text-ink-2">{b}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-ink-2">Green: known · Red: gaps found · Grey: not reached (treated as gaps)</p>
    </Card>
  );
}
