import { useEffect, useState } from 'react';
import { content } from '../content';
import { db, getSettings } from '../db/db';
import { BACKUP_DONE, exportBackup, isBackupDue } from '../db/backup';
import { Button, Card } from '../ui/kit';

/** End-of-session offer to back up. Renders nothing unless a backup is due. */
export function BackupPrompt() {
  const [show, setShow] = useState(false);
  const [last, setLast] = useState<number | undefined>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  // Decided once, so the confirmation stays on screen after a backup is made.
  useEffect(() => {
    let alive = true;
    void Promise.all([getSettings(), db.reviews.count()]).then(([settings, reviews]) => {
      if (!alive) return;
      setLast(settings.lastBackupAt);
      setShow(isBackupDue(settings, reviews, Date.now()));
    }).catch(() => undefined); // a backup offer must never break the summary
    return () => { alive = false; };
  }, []);

  if (!show) return null;
  if (done) return <Card><p className="text-base font-semibold text-good" role="status">{done}</p></Card>;

  const backUp = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const how = await exportBackup(content.version);
      if (how !== 'cancelled') setDone(BACKUP_DONE[how]);
    } catch { setFailed(true); }
    setBusy(false);
  };

  return (
    <Card>
      <h2 className="text-lg font-semibold">Back up your progress</h2>
      <p className="mt-1 text-base text-ink-2">
        {last ? `Your last backup was on ${new Date(last).toLocaleDateString()}.` : 'You haven’t made a backup yet.'} Your progress is only on this phone.
      </p>
      {failed && <p className="mt-2 text-sm text-bad" role="alert">The backup didn’t work. Try again, or use Export in Settings.</p>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => setShow(false)}>Later</Button>
        <Button disabled={busy} onClick={() => void backUp()}>Back up</Button>
      </div>
    </Card>
  );
}
