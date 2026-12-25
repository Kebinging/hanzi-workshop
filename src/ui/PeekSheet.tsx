import type { CharItem, VocabItem } from '../content/types';
import type { FSRSCardState } from '../state/types';
import { content } from '../content';
import { PinyinText } from './Hanzi';
import { Pill, Sheet, SpeakButton } from './kit';
import { retrievability } from '../srs/fsrs';

const POS_LABEL: Record<string, string> = {
  n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction', mw: 'measure word',
  pron: 'pronoun', num: 'number', part: 'particle', aux: 'modal verb', loc: 'location word', intj: 'interjection', vsep: 'separable verb',
};

/** `hide`: characters of a word still being tested. Anything here that explains one of them is left out. */
export function CharBreakdown({ char, hide = [] }: { char: CharItem; hide?: string[] }) {
  const set = char.confusableSet ? content.confusableById.get(char.confusableSet) : undefined;
  return (
    <div className="flex gap-4 rounded-2xl bg-surface-2 p-4">
      <div className="han text-5xl leading-none">{char.id}</div>
      <div className="min-w-0 flex-1 text-sm">
        <div className="text-ink-2">
          Radical <span className="han text-lg text-ink">{char.radical.char}</span>
          {char.radical.meaning && !hide.includes(char.radical.char) ? <span> · {char.radical.meaning}</span> : null}
        </div>
        {char.components.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-ink-2">
            {char.components.map((c, i) => (
              <span key={i}>
                <span className="han text-lg text-ink">{c.char}</span>
                {c.meaning && !hide.includes(c.char) ? <span> {c.meaning}</span> : null}
              </span>
            ))}
          </div>
        )}
        {set && (
          <div className="mt-2 rounded-xl bg-warn-soft px-3 py-2 text-warn">
            Look-alike: {set.chars.filter((c) => c !== char.id).map((c) => <span key={c} className="han mx-0.5 text-lg">≠{c}</span>)}
            {char.diffHint && !hide.some((c) => char.diffHint!.includes(c)) ? <div className="text-sm">{char.diffHint}</div> : null}
          </div>
        )}
      </div>
    </div>
  );
}

export function MasteryRing({ value }: { value: number }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-label={`Recall ${Math.round(value * 100)}%`}>
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--line)" strokeWidth="4" />
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--good)" strokeWidth="4" strokeDasharray={`${c * value} ${c}`}
        transform="rotate(-90 18 18)" strokeLinecap="round" />
    </svg>
  );
}

export function WordDetail({ word, card, now, hide = [] }: { word: VocabItem; card?: FSRSCardState; now: number; hide?: string[] }) {
  const sense = word.senses[0];
  // Notes like "(从来不: never)" would explain 不.
  const gloss = sense.gloss.replace(/\s*\([^)]*\)/g, (note) => (hide.some((c) => note.includes(c)) ? '' : note)).trim();
  const r = card ? retrievability(card, now) : 0;
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div lang="zh-CN" className="han text-6xl leading-tight">{word.hanzi}</div>
          <PinyinText pinyin={word.pinyin} className="text-2xl font-medium" />
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <SpeakButton text={word.hanzi} />
          <Pill>{word.unit ? content.unitLabel(word.unit).replace(/^Unit/, `HSK ${word.hsk} · Unit`) : `HSK ${word.hsk}`}</Pill>
          {card && card.state === 2 && <MasteryRing value={r} />}
        </div>
      </div>
      <p className="mt-3 text-2xl font-semibold">{gloss}</p>
      <p className="mt-0.5 text-sm text-ink-2">{POS_LABEL[sense.pos] ?? sense.pos}{word.separable ? ' — can split: e.g. 见了面' : ''}</p>
      <div className="mt-4 space-y-2">
        {[...new Set(word.chars)].map((c) => {
          const ci = content.charById.get(c);
          return ci ? <CharBreakdown key={c} char={ci} hide={hide} /> : null;
        })}
      </div>
    </div>
  );
}

interface PeekSheetProps {
  word?: VocabItem;
  name?: { t: string; pinyin?: string; glossEn?: string };
  card?: FSRSCardState;
  now: number;
  hide?: string[];
  onClose: () => void;
}

/** Bottom sheet for tap-to-peek (spec 1.3.3). */
export function PeekSheet({ word, name, card, now, hide, onClose }: PeekSheetProps) {
  return (
    <Sheet onClose={onClose} label={word?.hanzi ?? name?.t ?? 'Word details'}>
      {word ? <WordDetail word={word} card={card} now={now} hide={hide} /> : name ? (
        <div>
          <div lang="zh-CN" className="han text-5xl leading-tight">{name.t}</div>
          {name.pinyin && <div className="text-xl text-ink-2">{name.pinyin}</div>}
          <p className="mt-2 text-lg">{name.glossEn ?? 'Name'}</p>
        </div>
      ) : null}
    </Sheet>
  );
}
