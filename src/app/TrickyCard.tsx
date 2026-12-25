import type { VocabItem } from '../content/types';
import type { LiveSession } from '../srs/controller';
import { REST_DAYS, type TrickyHelp } from '../srs/tricky';
import { PinyinText, SentenceView, type TokenTap } from '../ui/Hanzi';
import { Card, Switch } from '../ui/kit';

/** Extra help after missing a word that has been missed on several days. */
export function TrickyCard({ help, word, s, now, showExample, resting, onRest, onTap }: {
  help: TrickyHelp; word: VocabItem; s: LiveSession; now: number; showExample: boolean;
  resting: boolean; onRest: (v: boolean) => void; onTap: (t: TokenTap) => void;
}) {
  const { mixUp, example } = help;
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">This one keeps slipping</h2>
        <p className="text-sm text-ink-2">Missed on {help.missedDays} different days lately.</p>
      </div>
      {mixUp && (
        <div>
          <p className="mb-2 text-sm text-ink-2">You often mix these up:</p>
          <div className="grid grid-cols-2 gap-2">
            {[word, mixUp].map((w) => (
              <div key={w.id} className="rounded-2xl bg-surface-2 p-3">
                <div lang="zh-CN" className="han text-3xl leading-tight">{w.hanzi}</div>
                <PinyinText pinyin={w.pinyin} className="text-base font-medium" />
                <p className="text-sm text-ink-2">{w.senses[0].gloss}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {showExample && example && (
        <div>
          <SentenceView sentence={example} cards={s.cards} pool={s.pool} now={now} highlightWordId={word.id} onTap={onTap} />
          <p className="mt-1 text-sm text-ink-2">{example.en}</p>
        </div>
      )}
      <div className="border-t border-line pt-3">
        <Switch label="Take a break from it" note={`It comes back in ${REST_DAYS / 7} weeks.`} on={resting} onChange={onRest} />
      </div>
    </Card>
  );
}
