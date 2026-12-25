import { useEffect, useRef, useState, type ReactNode } from 'react';
import { content } from '../content';
import { db } from '../db/db';
import { buildListeningRound, type ListeningItem } from '../exercises/listening';
import { buildToneRound, type ToneItem } from '../exercises/tones';
import { rng } from '../lib/rng';
import { readingPool } from '../reading/reading';
import { autoSay, play, say, stopSpeaking, useCanSpeak } from '../ui/effects';
import { WordRuby } from '../ui/Hanzi';
import { Bar, Button, Card, OptionButton, Page, TopBar } from '../ui/kit';
import { Prompt, Verdict } from './GrammarExerciseView';

const SLOW = 0.55;
/** Fewer questions than this isn't worth calling a round. */
const MIN_ROUND = 4;
/** The second half of a double tap must not answer the next question or skip the feedback. */
const DOUBLE_TAP_MS = 400;
const VOICE_WAIT_MS = 2000;

/** Whether the phone can speak Mandarin: undefined while its voices may still be loading. */
function useVoice(): boolean | undefined {
  const canSpeak = useCanSpeak();
  const [found, setFound] = useState(canSpeak);
  const [waited, setWaited] = useState(false);
  const [, look] = useState(0);
  if (canSpeak && !found) setFound(true); // and it stays found, so a hiccup can't end a round
  useEffect(() => {
    if (found) return;
    const wait = setTimeout(() => setWaited(true), VOICE_WAIT_MS);
    const poll = setInterval(() => look((n) => n + 1), 500); // some phones never announce new voices
    return () => { clearTimeout(wait); clearInterval(poll); };
  }, [found]);
  return found || (waited ? false : undefined);
}

/** Hear it, pick the meaning or the tones. Practice only: it reads the cards but saves nothing. */
export function ListeningView({ onExit }: { onExit: () => void }) {
  const voice = useVoice();
  const [pool, setPool] = useState<ReadonlySet<string> | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let alive = true;
    db.cards.toArray()
      .then((cards) => { if (alive) setPool(readingPool(cards, content, Date.now())); })
      .catch((e: unknown) => { if (alive) setError(e ?? new Error('Unknown error')); });
    return () => { alive = false; };
  }, []);

  if (error) throw error; // shown by the ErrorBoundary
  if (voice === false) return <Shell onExit={onExit}><NoVoice /></Shell>;
  if (!voice || !pool) return <Shell onExit={onExit}><p className="py-20 text-center text-ink-3">Getting ready…</p></Shell>;
  return <Round pool={pool} onExit={onExit} />;
}

function Shell({ onExit, children }: { onExit: () => void; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar title="Listening" onBack={onExit} />
      <Page>{children}</Page>
    </div>
  );
}

function NoVoice() {
  return (
    <Card className="space-y-3">
      <p className="text-xl font-semibold">Your phone needs a Chinese voice</p>
      <p className="text-base text-ink-2">It’s free, and works offline once installed. On Android:</p>
      <ol className="list-decimal space-y-2 pl-6 text-base">
        <li>Open Settings and search for “Text-to-speech output”.</li>
        <li>Choose Speech Services by Google.</li>
        <li>Open its settings and tap “Install voice data”.</li>
        <li>Download Chinese (China).</li>
        <li>Close this app and open it again.</li>
      </ol>
      <p className="text-sm text-ink-2">Menu names differ a little between phones.</p>
    </Card>
  );
}

type Mode = 'meaning' | 'tones';
type Item = ListeningItem | ToneItem;

const newRound = (pool: ReadonlySet<string>, mode: Mode): Item[] => {
  const r = rng(`listening:${Date.now()}`);
  return mode === 'tones' ? buildToneRound(content, pool, r) : buildListeningRound(content, pool, r);
};

function ModePicker({ mode, onPick }: { mode: Mode; onPick: (m: Mode) => void }) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-2xl bg-surface-2 p-1" role="group" aria-label="Listen for">
      {(['meaning', 'tones'] as const).map((m) => (
        <button key={m} type="button" onClick={() => { if (m !== mode) onPick(m); }} aria-pressed={m === mode}
          className={`press min-h-11 rounded-xl px-3 text-base capitalize ${m === mode ? 'bg-accent font-semibold text-accent-ink' : 'text-ink-2'}`}>{m}</button>
      ))}
    </div>
  );
}

function Round({ pool, onExit }: { pool: ReadonlySet<string>; onExit: () => void }) {
  const [mode, setMode] = useState<Mode>('meaning');
  const [items, setItems] = useState(() => newRound(pool, mode));
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);
  const start = (m: Mode) => { setMode(m); setItems(newRound(pool, m)); setIndex(0); setRight(0); };
  const picker = <ModePicker mode={mode} onPick={start} />;

  if (items.length < MIN_ROUND) {
    return (
      <Shell onExit={onExit}>
        {picker}
        <Card className="mt-5"><p className="text-lg">Learn a few more words first, then come back to listen.</p></Card>
      </Shell>
    );
  }
  const item = items.at(index);
  if (!item) {
    return (
      <Shell onExit={onExit}>
        {picker}
        <div className="py-12 text-center">
          <p className="text-4xl font-semibold tabular-nums">{right} of {items.length}</p>
          <p className="mt-3 text-base text-ink-2">Just practice: your reviews don’t change.</p>
        </div>
        <div className="grid gap-2">
          <Button onClick={() => start(mode)}>Another round</Button>
          <Button variant="secondary" onClick={onExit}>Done</Button>
        </div>
      </Shell>
    );
  }
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar title="Listening" onBack={onExit}
        right={<span className="pr-3 text-sm font-semibold tabular-nums text-ink-2">{index + 1}/{items.length}</span>} />
      <Bar value={index} max={items.length} className="rounded-none" />
      <Question key={`${item.kind}:${item.id}`} item={item} picker={index === 0 && picker} onAnswer={(ok) => { if (ok) setRight((n) => n + 1); }}
        onNext={() => { setIndex((n) => n + 1); window.scrollTo(0, 0); }} />
    </div>
  );
}

function Question({ item, picker, onAnswer, onNext }: {
  item: Item; picker: ReactNode; onAnswer: (correct: boolean) => void; onNext: () => void;
}) {
  const tones = item.kind === 'tones';
  const [choice, setChoice] = useState<number | null>(null);
  const changedAt = useRef(0);
  const result = useRef<HTMLDivElement>(null);
  const answered = choice !== null;
  const correct = choice === item.answer;

  useEffect(() => {
    changedAt.current = Date.now();
    say(item.text, 300);
    return stopSpeaking;
  }, [item]);

  // On a small screen the Chinese would sit behind the Continue bar.
  useEffect(() => {
    if (!answered) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    result.current?.scrollIntoView({ block: 'end', behavior: still ? 'auto' : 'smooth' });
  }, [answered]);

  /** False for a tap that came too soon after the last change. */
  const settled = () => {
    if (Date.now() - changedAt.current < DOUBLE_TAP_MS) return false;
    changedAt.current = Date.now();
    return true;
  };
  const answer = (i: number) => {
    if (answered || !settled()) return;
    stopSpeaking(); // so the answer sound isn't talked over
    setChoice(i);
    onAnswer(i === item.answer);
    play(i === item.answer ? 'correct' : 'wrong');
    autoSay(item.text);
  };
  const next = () => {
    if (!settled()) return;
    stopSpeaking();
    onNext();
  };

  return (
    <>
      <Page>
        <div className="space-y-5">
          {/* Hidden, not removed, once answered: the options must not jump. */}
          {picker && <div className={answered ? 'invisible' : ''}>{picker}</div>}
          <Prompt>{tones ? 'Which tones did you hear?' : 'What did you hear?'}</Prompt>
          {/* No Chinese in the page before the answer, labels included. */}
          <div className="flex flex-col items-center gap-2 py-2">
            <button type="button" onClick={() => say(item.text)} aria-label="Play again"
              className="press flex h-24 w-24 items-center justify-center rounded-full bg-accent text-accent-ink">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11" /></svg>
            </button>
            <Button variant="ghost" onClick={() => say(item.text, 0, SLOW)}>Slower</Button>
          </div>
          <div className={`grid gap-2 ${tones ? 'grid-cols-2' : ''}`}>
            {item.options.map((o, i) => (
              <OptionButton key={o} tile={tones} className={tones ? 'min-h-16 text-xl' : ''} lang={tones ? 'zh-Latn' : undefined} disabled={answered} onClick={() => answer(i)}
                state={!answered ? 'idle' : i === item.answer ? 'correct' : i === choice ? 'wrong' : 'dim'}>{o}</OptionButton>
            ))}
          </div>
          {answered && (
            <div ref={result} className="scroll-mb-32"><Card>
              <Verdict correct={correct} />
              <p lang="zh-CN" className="han hz mt-1 leading-[2.4]">
                {item.tokens.map((t, i) => <WordRuby key={i} hanzi={t.t} pinyin={t.pinyin} showPinyin />)}
              </p>
              <p className="mt-2 text-base text-ink-2">{tones ? item.meaning : item.options[item.answer]}</p>
            </Card></div>
          )}
        </div>
      </Page>
      {answered && (
        <div role="region" aria-label="Next" className="chrome chrome-bottom fixed inset-x-0 bottom-0 z-10 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
          <div className="mx-auto max-w-xl"><Button className="w-full" onClick={next}>Continue</Button></div>
        </div>
      )}
    </>
  );
}
