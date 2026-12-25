import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { getSettings, updateSettings } from '../db/db';
import {
  BACKUP_DONE, exportBackup, listSnapshots, mergeBackup, restoreBackup, restoreSnapshot, validateBackup,
  type BackupFile, type BackupSummary,
} from '../db/backup';
import { play, useCanSpeak } from '../ui/effects';
import { content } from '../content';
import { Button, Card, Page, SectionTitle, SpeakButton, Switch, TopBar } from '../ui/kit';
import type { Settings } from '../state/types';

export function SettingsView({ onBack, onRecalibrate }: { onBack: () => void; onRecalibrate: () => void }) {
  const settings = useLiveQuery(() => getSettings(), []);
  const canSpeak = useCanSpeak();
  const snapshots = useLiveQuery(() => listSnapshots(), []);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [undoing, setUndoing] = useState<number | null>(null);
  const [pending, setPending] = useState<{ file: BackupFile; summary: BackupSummary } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null));
  }, []);

  if (!settings) return null;
  const set = (patch: Partial<Settings>) => void updateSettings(patch);

  const doExport = async () => {
    try {
      const how = await exportBackup(content.version);
      if (how !== 'cancelled') setMsg(BACKUP_DONE[how]);
    } catch { setMsg('The backup could not be created.'); }
  };

  const onPick = async (f: File | undefined) => {
    if (!f) return;
    try {
      const v = await validateBackup(JSON.parse(await f.text()));
      if (!v.ok) { setMsg(v.error); return; }
      setPending({ file: v.file, summary: v.summary });
    } catch {
      setMsg('Could not read that file.');
    }
  };

  const doImport = async (mode: 'merge' | 'replace') => {
    if (!pending) return;
    try {
      if (mode === 'merge') await mergeBackup(pending.file);
      else await restoreBackup(pending.file);
    } catch { setMsg('The import didn’t work, so nothing was changed. Your phone may be low on storage.'); return; }
    setPending(null);
    setMsg(mode === 'merge'
      ? 'Backup merged — for each item the most recent progress was kept. You can undo this below.'
      : 'Backup restored. You can undo this below.');
  };

  const undo = async (id: number) => {
    if (undoing !== id) { setUndoing(id); return; } // ask first: it replaces everything
    setUndoing(null);
    try {
      await restoreSnapshot(id);
      setMsg('Restored the data from before that import.');
    } catch { setMsg('That didn’t work, so nothing was changed.'); }
  };

  return (
    <div className="min-h-dvh">
      <TopBar title="Settings" onBack={onBack} />
      <Page>
        <div className="space-y-6">
          <section>
            <SectionTitle>Daily pace</SectionTitle>
            <Card>
            <Stepper label="New words per day" value={settings.newWordsPerDay} min={4} max={30} onChange={(v) => set({ newWordsPerDay: v })} />
            <div className="mt-4 border-t border-line pt-4">
              <Stepper label="New grammar points per day" value={settings.newGrammarPerDay} min={1} max={2} onChange={(v) => set({ newGrammarPerDay: v })} />
            </div>
            <p className="mt-2 text-sm text-ink-2">Words include foundation gaps (max 8/day). New items pause automatically if reviews pile up.</p>
            </Card>
          </section>

          <section>
            <SectionTitle>Display</SectionTitle>
            <Card>
            <Stepper label="Character size" value={settings.hanziSizePx} min={18} max={32} step={2} suffix="px" onChange={(v) => set({ hanziSizePx: v })} />
            <div className="mt-4 border-t border-line pt-4">
              <span id="theme-label">Theme</span>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-surface-2 p-1" role="group" aria-labelledby="theme-label">
                {(['system', 'light', 'dark'] as const).map((t) => (
                  <button key={t} type="button" onClick={() => set({ theme: t })} aria-pressed={settings.theme === t}
                    className={`press min-h-12 rounded-xl px-3 text-base capitalize ${settings.theme === t ? 'bg-accent font-semibold text-accent-ink' : 'text-ink-2'}`}>{t}</button>
                ))}
              </div>
            </div>
            <p className="han mt-4 text-ink" style={{ fontSize: settings.hanziSizePx }}>我刚才在图书馆看书。</p>
            </Card>
          </section>

          <section>
            <SectionTitle>Sound</SectionTitle>
            <Card>
              <Switch label="Sounds and vibration" on={settings.effects} onChange={(v) => { set({ effects: v }); if (v) setTimeout(() => play('correct'), 150); }} />
              <div className="mt-3 border-t border-line pt-3">
                {canSpeak ? (
                  <>
                    <Switch label="Say answers aloud" note="In Chinese, after you answer." on={settings.speech} onChange={(v) => set({ speech: v })} />
                    <div className="mt-3 flex items-center gap-3"><SpeakButton text="你好，我们开始学习吧。" /><span className="text-sm text-ink-2">Hear the voice</span></div>
                  </>
                ) : <p className="text-sm text-ink-2">To hear Chinese, install a Chinese voice in your phone’s text-to-speech settings, then reopen the app.</p>}
              </div>
            </Card>
          </section>

          <section>
            <SectionTitle>Backup</SectionTitle>
            <Card>
            <p className="mb-4 text-base text-ink-2">
              Everything lives only on this phone. {settings.lastBackupAt ? `Last backup: ${new Date(settings.lastBackupAt).toLocaleString()}.` : 'No backup yet.'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => void doExport()}>Export</Button>
              <Button variant="secondary" onClick={() => fileInput.current?.click()}>Import…</Button>
            </div>
            <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { void onPick(e.target.files?.[0]); e.target.value = ''; }} />
            {pending && (
              <div className="mt-3 rounded-2xl bg-warn-soft p-4 text-sm text-warn">
                <p className="font-medium">Import this backup?</p>
                <p className="mt-1">{pending.summary.cards} cards · {pending.summary.reviews} reviews · exported {new Date(pending.summary.exportedAt).toLocaleString()}</p>
                <p className="mt-1">Merge keeps the most recent progress from both; Replace swaps everything for the backup.</p>
                <div className="mt-3 grid gap-2">
                  <Button variant="secondary" onClick={() => setPending(null)}>Cancel</Button>
                  <Button onClick={() => void doImport('merge')}>Merge</Button>
                  <Button variant="danger" onClick={() => void doImport('replace')}>Replace</Button>
                </div>
              </div>
            )}
            {snapshots && snapshots.length > 0 && (
              <div className="mt-4 border-t border-line pt-3">
                <h3 className="mb-2 text-base font-semibold">Undo an import</h3>
                <ul className="space-y-2">
                  {snapshots.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-ink-2">Before import on {new Date(s.ts).toLocaleString()} · {s.cards} cards</span>
                      <Button variant="secondary" className="shrink-0 !min-h-12 !px-4 !py-2 !text-sm" onClick={() => void undo(s.id)}>{undoing === s.id ? 'Tap to confirm' : 'Restore'}</Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {msg && <p className="mt-3 text-sm text-ink-2" role="status">{msg}</p>}
            <p className="mt-4 text-sm text-ink-3">
              Storage protection: {persisted === null ? 'unknown' : persisted ? 'on — the browser won’t clear your data' : 'off — install the app to your home screen to enable it'}.
            </p>
            </Card>
          </section>

          <section>
            <SectionTitle>Recalibrate</SectionTitle>
            <Card>
            <p className="mb-4 text-base text-ink-2">Re-run the HSK 1–2 check. Words you've already reviewed 3+ times keep their history.</p>
            <Button variant="secondary" className="w-full" onClick={onRecalibrate}>Run calibration again</Button>
            </Card>
          </section>

          <section>
            <SectionTitle>About</SectionTitle>
            <Card>
            <p className="text-sm text-ink-2">
              Content v{content.version}. Word lists, glosses, character breakdowns and grammar notes were compiled for this app and are
              marked provisional until checked against an official HSK list. Works fully offline; nothing is sent anywhere.
            </p>
            </Card>
          </section>
        </div>
      </Page>
    </div>
  );
}

function Stepper({ label, value, min, max, step = 1, suffix = '', onChange }: {
  label: string; value: number; min: number; max: number; step?: number; suffix?: string; onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0">{label}</span>
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" className="press flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-2xl font-semibold text-ink disabled:opacity-40" disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} aria-label={`Decrease ${label}`}>−</button>
        <span className="w-14 text-center text-lg font-semibold tabular-nums">{value}{suffix}</span>
        <button type="button" className="press flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-2xl font-semibold text-ink disabled:opacity-40" disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} aria-label={`Increase ${label}`}>+</button>
      </div>
    </div>
  );
}
