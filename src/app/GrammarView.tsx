import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { content } from '../content';
import { db } from '../db/db';
import { retrievability } from '../srs/fsrs';
import { Card, Page, Pill, SectionTitle, TopBar } from '../ui/kit';
import { RuleCard } from '../ui/grammarKit';
import { MasteryRing } from '../ui/PeekSheet';

/** Rule-card pages for every shipped unit (spec 6, M2). */
export function GrammarView() {
  const units = content.bundle.syllabus.units.filter((u) => u.available);
  const [open, setOpen] = useState<string | null>(null);
  const cards = useLiveQuery(() => db.cards.where('facet').equals('gram.form').toArray(), []);
  const now = Date.now();
  const byId = new Map((cards ?? []).map((c) => [c.itemId, c]));

  return (
    <div className="min-h-dvh">
      <TopBar title="Grammar" />
      <Page>
        <div className="space-y-7">
          {units.map((u) => (
            <section key={u.unit}>
              <SectionTitle>{content.unitLabel(u.unit)} · <span className="han">{u.titleZh}</span> · {u.theme}</SectionTitle>
              <div className="space-y-3">
                {content.unitPatterns(u.unit).map((g) => {
                  const c = byId.get(g.id);
                  const status = !c || c.state === 0 ? 'not started' : c.state === 2 ? 'in review' : 'learning';
                  return (
                    <Card key={g.id} className="!p-0">
                      <button type="button" className="press flex w-full items-center gap-3 rounded-3xl p-5 text-left" onClick={() => setOpen(open === g.id ? null : g.id)} aria-expanded={open === g.id}>
                        <div className="min-w-0 flex-1">
                          <div className="text-lg font-semibold">{g.title}</div>
                          <div className="han text-base text-ink-2">{g.titleZh}</div>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <Pill tone={status === 'in review' ? 'good' : status === 'learning' ? 'accent' : 'neutral'}>{status}</Pill>
                            <span className="text-xs text-ink-3">{g.id}</span>
                          </div>
                        </div>
                        {c?.state === 2 && <MasteryRing value={retrievability(c, now)} />}
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden
                          className={`shrink-0 text-ink-3 transition-transform duration-200 ease-out motion-reduce:transition-none ${open === g.id ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
                      </button>
                      {open === g.id && <div className="border-t border-line p-5"><RuleCard pattern={g} heading={false} /></div>}
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </Page>
    </div>
  );
}
