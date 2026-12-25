import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { content } from '../content';
import type { GrammarPattern, VocabItem } from '../content/types';
import {
  addTwin, advance, buildCurrent, endSession, logFreePeek, markKnown, presented, startSession, submitExtra, submitGrammar, submitLookalike, submitRecall, submitRecognition,
  type Exercise, type GrammarAttempt, type LiveSession, type Outcome, type PeekRecord,
} from '../srs/controller';
import { lookalikeErrorCode, type LookalikeExercise, type RecognitionExercise } from '../exercises/build';
import { exerciseFor } from '../srs/session';
import { KNOWN_CHECK_DAYS } from '../srs/known';
import { restWord, trickyHelp, type TrickyHelp } from '../srs/tricky';
import type { SessionMode } from '../state/types';
import { BackupPrompt } from './BackupPrompt';
import { RecallView } from './RecallView';
import { TrickyCard } from './TrickyCard';
import { GrammarExerciseView, Prompt, Verdict, heroSize } from './GrammarExerciseView';
import { RuleCard, RuleSheet, errorInfo } from '../ui/grammarKit';
import { PeekSheet, WordDetail, CharBreakdown } from '../ui/PeekSheet';
import { PinyinText, SentenceView, type TokenTap } from '../ui/Hanzi';
import { Bar, Button, Card, OptionButton, Page, Pill, TopBar, type OptionState } from '../ui/kit';
import { autoSay, play, stopSpeaking } from '../ui/effects';
import { Confetti, CountUp } from '../ui/Celebrate';
import { createStopwatch } from '../lib/stopwatch';

interface Props { mode: SessionMode; onExit: () => void }

const TITLE: Record<SessionMode, string> = { normal: 'Session', quick: '5-minute session', flight: 'Long session' };

type Peek = { word?: VocabItem; name?: { t: string; pinyin?: string; glossEn?: string } } | null;

export function SessionView({ mode, onExit }: Props) {
  const [s, setS] = useState<LiveSession | null>(null);
  const [ex, setEx] = useState<Exercise | null>(null);
  const [outcome, setOutcome] = useState<(Outcome & { choice: number | 'dk' }) | null>(null);
  const [help, setHelp] = useState<TrickyHelp | null>(null);
  const [resting, setResting] = useState(false);
  const undoRest = useRef<(() => Promise<void>) | null>(null);
  const [done, setDone] = useState(false);
  const [peek, setPeek] = useState<Peek>(null);
  const [rule, setRule] = useState<GrammarPattern | null>(null);
  const [, force] = useState(0);
  const peeks = useRef<PeekRecord[]>([]);
  const [watch] = useState(() => createStopwatch());
  const changedAt = useRef(0);  // when the buttons on screen last changed
  const switching = useRef(false);
  const busy = useRef(false);   // an answer is being saved: ignore further taps
  const [error, setError] = useState<unknown>(null);

  const load = useCallback((live: LiveSession) => {
    let next: Exercise | null;
    try { next = buildCurrent(live, content); } catch (e) { setError(e ?? new Error('Unknown error')); return; }
    peeks.current = [];
    busy.current = false;
    setOutcome(null);
    setHelp(null);
    setResting(false);
    undoRest.current = null;
    changedAt.current = Date.now();
    setEx(next);
    watch.reset();
    if (!next) {
      void endSession(live);
      setDone(true);
    }
  }, [watch]);

  // Time with the app in the background (phone locked, another app) isn't thinking time.
  useEffect(() => {
    const onVisibility = () => (document.hidden ? watch.pause() : watch.resume());
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [watch]);

  useEffect(() => {
    let alive = true;
    void startSession(content, mode).then((live) => {
      if (!alive) return;
      setS(live);
      load(live);
    }).catch((e: unknown) => { if (alive) setError(e ?? new Error('Unknown error')); });
    return () => { alive = false; };
  }, [mode, load]);

  if (error) throw error; // shown by the ErrorBoundary
  if (!s) return <Page><p className="py-20 text-center text-ink-3">Preparing session…</p></Page>;
  if (done || !ex) return <Summary s={s} onExit={onExit} />;

  const item = s.queue[s.index];
  const isPresentation = item?.mode === 'new';
  const now = Date.now();

  const onTap = (t: TokenTap) => {
    if (t.token.kind === 'name') { setPeek({ name: t.token }); return; }
    if (!t.word) return;
    if (!outcome && (ex.kind === 'recognition' || ex.kind === 'recall') && t.word.id === ex.word.id) return; // answer first
    if (!outcome && !isPresentation) peeks.current.push({ wordId: t.word.id, level: t.level, target: t.token.kind === 'target' });
    else void logFreePeek({ wordId: t.word.id, level: t.level });
    setPeek({ word: t.word });
  };

  /** The second half of a double tap would land on whatever button has just appeared there. */
  const tooSoon = () => Date.now() - changedAt.current < 400;

  const setRest = async (on: boolean) => {
    if (switching.current || (ex.kind !== 'recognition' && ex.kind !== 'recall')) return;
    switching.current = true;
    try {
      if (on) undoRest.current = await restWord(s, ex.word.id);
      else await undoRest.current?.();
      setResting(on);
      force((n) => n + 1); // the queue got shorter or longer
    } catch (e) { setError(e ?? new Error('Unknown error')); }
    switching.current = false;
  };

  const next = () => {
    if (isPresentation && busy.current) return; // "I know this" is being saved
    if (switching.current || tooSoon()) return;
    stopSpeaking();
    if (isPresentation) presented(s);
    else advance(s);
    force((n) => n + 1);
    load(s);
  };

  /** Skip a new word the learner already knows; it is checked again in a few days. */
  const knowIt = async () => {
    if (busy.current || tooSoon()) return;
    busy.current = true;
    play('tap');
    stopSpeaking();
    try {
      await markKnown(s, content);
      force((n) => n + 1);
      load(s); // also releases `busy`
    } catch (e) { setError(e ?? new Error('Unknown error')); }
  };

  /** Save an answer once, however many times it is tapped. */
  const saveAnswer = async (choice: number | 'dk', submit: (latencyMs: number) => Promise<Outcome>) => {
    if (outcome || busy.current || tooSoon()) return;
    busy.current = true;
    try {
      const res = await submit(watch.elapsed());
      if (!res.correct && (ex.kind === 'recognition' || ex.kind === 'recall')) setHelp(await trickyHelp(s, ex.word.id, content));
      changedAt.current = Date.now();
      setOutcome({ ...res, choice });
      if (choice !== 'dk') play(res.correct ? 'correct' : 'wrong');
      autoSay(spokenAnswer(ex));
    } catch (e) { setError(e ?? new Error('Unknown error')); }
  };

  const answerRecognition = async (choice: number | 'dk') => {
    if (ex.kind !== 'recognition') return;
    await saveAnswer(choice, (latency) => submitRecognition(s, ex, choice, latency, peeks.current));
  };
  const answerRecall = async (choice: number | 'dk') => {
    if (ex.kind !== 'recall') return;
    await saveAnswer(choice, (latency) => submitRecall(s, ex, choice, latency, peeks.current));
  };
  const answerLookalike = async (choice: number) => {
    if (ex.kind !== 'lookalike') return;
    await saveAnswer(choice, (latency) => (item?.extraKey
      ? submitExtra(s, ex, content, {
          correct: choice === ex.answer, codes: choice === ex.answer ? [] : [lookalikeErrorCode(ex.set)],
          learnerAnswer: ex.options[choice], expected: ex.char,
        })
      : submitLookalike(s, ex, choice, latency)));
  };

  const answerGrammar = async (a: Omit<GrammarAttempt, 'latencyMs'>) => {
    if (ex.kind === 'recognition' || ex.kind === 'recall' || ex.kind === 'lookalike') return;
    await saveAnswer(0, (latency) => (item?.extraKey
      ? submitExtra(s, ex, content, a)
      : submitGrammar(s, ex, { ...a, latencyMs: latency }, peeks.current)));
  };

  const canTwin = !!outcome && !outcome.correct && !item?.extraKey && !isPresentation &&
    (ex.kind === 'slot' || ex.kind === 'transform' || ex.kind === 'pair' || ex.kind === 'cloze');
  const tryTwin = () => {
    if (tooSoon()) return;
    if (ex.kind === 'slot' || ex.kind === 'transform' || ex.kind === 'pair' || ex.kind === 'cloze') {
      addTwin(s, ex, outcome?.codes[0] ?? 'ORDER.GENERAL', content);
    }
    next();
  };

  const tricky = help && (ex.kind === 'recognition' || ex.kind === 'recall') && (
    <TrickyCard help={help} word={ex.word} s={s} now={now} showExample={!ex.context} resting={resting} onRest={(on) => void setRest(on)} onTap={onTap} />
  );

  const total = s.queue.length;
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        title={TITLE[mode]}
        onBack={() => { void endSession(s); onExit(); }}
        right={<span className="pr-3 text-sm font-semibold tabular-nums text-ink-2">{Math.min(s.index + 1, total)}/{total}</span>}
      />
      <Bar value={s.index} max={total} className="rounded-none" />
      <Page>
        {item?.drill && <DrillBanner code={item.drill.code} index={item.drill.index} total={item.drill.total} />}
        {item?.twinCode && <p className="mb-3 text-sm text-ink-2">Twin — same pattern, another sentence. Not scored.</p>}
        {isPresentation
          ? <Presentation ex={ex} s={s} now={now} onTap={onTap} />
          : ex.kind === 'recognition'
            ? <Recognition ex={ex} s={s} now={now} outcome={outcome} help={tricky} onAnswer={answerRecognition} onTap={onTap} />
            : ex.kind === 'recall'
              ? <RecallView ex={ex} s={s} now={now} outcome={outcome} help={tricky} onAnswer={answerRecall} onTap={onTap} />
            : ex.kind === 'lookalike'
              ? <Lookalike ex={ex} outcome={outcome} onAnswer={answerLookalike} />
              : <GrammarExerciseView key={`${s.index}:${ex.instanceId}`} ex={ex} cards={s.cards} pool={s.pool} now={now}
                  onTap={onTap} onDone={(a) => void answerGrammar(a)} onRule={setRule} resolved={!!outcome} />}
      </Page>
      {(isPresentation || outcome) && (
        <div role="region" aria-label="Next" className="chrome chrome-bottom fixed inset-x-0 bottom-0 z-10 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
          <div className="mx-auto max-w-xl">
            {isPresentation && ex.kind === 'recognition' ? (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => void knowIt()}>I know this</Button>
                <Button onClick={next}>Got it</Button>
              </div>
            ) : canTwin ? (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={tryTwin}>Try a twin</Button>
                <Button onClick={next}>Continue</Button>
              </div>
            ) : (
              <Button className="w-full" onClick={next}>{isPresentation ? 'Got it' : 'Continue'}</Button>
            )}
          </div>
        </div>
      )}
      {rule && <RuleSheet pattern={rule} onClose={() => setRule(null)} />}
      {peek && (
        <PeekSheet word={peek.word} name={peek.name} card={peek.word ? s.cards.get(`word.recog:${peek.word.id}`) : undefined}
          now={now} hide={!isPresentation && !outcome && (ex.kind === 'recognition' || ex.kind === 'recall') ? ex.word.chars : undefined}
          onClose={() => setPeek(null)} />
      )}
    </div>
  );
}

/** The Chinese to hear once an answer is in: never before, or it would give the reading away. */
function spokenAnswer(ex: Exercise | null): string {
  switch (ex?.kind) {
    case 'recognition':
    case 'recall':
    case 'lookalike': return ex.word.hanzi;
    case 'slot':
    case 'transform': return ex.sentence.tokens.map((t) => t.t).join('');
    case 'cloze': return ex.item.sentence.tokens.map((t) => t.t).join('');
    case 'judgement': return ex.options[ex.answer];
    default: return '';
  }
}

function DrillBanner({ code, index, total }: { code: string; index: number; total: number }) {
  const info = errorInfo(code);
  return (
    <div className="mb-4 rounded-2xl bg-warn-soft p-4 text-warn">
      <div className="text-xs font-semibold">Focus drill · {index + 1}/{total}</div>
      <div className="text-lg font-semibold">{info?.title ?? code}</div>
      {index === 0 && info && <div className="text-sm">{info.explanation} You’ve tripped on this a few times lately, so here are five targeted items.</div>}
    </div>
  );
}

function optionState(answered: boolean, correct: boolean, picked: boolean): OptionState {
  if (!answered) return 'idle';
  return correct ? 'correct' : picked ? 'wrong' : 'dim';
}

function Presentation({ ex, s, now, onTap }: { ex: Exercise; s: LiveSession; now: number; onTap: (t: TokenTap) => void }) {
  if (ex.kind === 'lookalike') {
    return (
      <div className="space-y-3">
        <Pill tone="accent">New · look-alike characters</Pill>
        <p className="text-ink-2">These characters are easy to mix up. Notice the difference:</p>
        {ex.set.chars.map((c) => {
          const ci = content.charById.get(c);
          return ci ? <CharBreakdown key={c} char={ci} /> : (
            <div key={c} className="rounded-2xl bg-surface-2 p-4"><span className="han text-5xl">{c}</span> <span className="text-sm text-ink-2">{ex.set.hints[c]}</span></div>
          );
        })}
      </div>
    );
  }
  if (ex.kind !== 'recognition') {
    if (ex.kind === 'judgement' || ex.kind === 'recall') return null;
    return (
      <div className="space-y-3">
        <Pill tone="accent">New grammar point</Pill>
        <Card><RuleCard pattern={ex.pattern} /></Card>
      </div>
    );
  }
  const card = s.cards.get(ex.cardId);
  return (
    <div className="space-y-4">
      <Pill tone={card?.origin === 'bridge' ? 'warn' : 'accent'}>{card?.origin === 'bridge' ? 'Foundation gap' : 'New word'}</Pill>
      <Card><WordDetail word={ex.word} card={card} now={now} /></Card>
      {ex.example && (
        <Card>
          <SentenceView sentence={ex.example} cards={s.cards} pool={s.pool} now={now} highlightWordId={ex.word.id} onTap={onTap} />
          <p className="mt-2 text-sm text-ink-2">{ex.example.en}</p>
        </Card>
      )}
    </div>
  );
}

function Recognition({ ex, s, now, outcome, help, onAnswer, onTap }: {
  ex: RecognitionExercise; s: LiveSession; now: number; outcome: (Outcome & { choice: number | 'dk' }) | null;
  help: ReactNode; onAnswer: (c: number | 'dk') => void; onTap: (t: TokenTap) => void;
}) {
  const card = s.cards.get(ex.cardId);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        {/* The word's reading takes the question's place once answered, so nothing below moves. */}
        <div className="grid min-h-7 items-center *:col-start-1 *:row-start-1">
          <div className={outcome && ex.context ? 'invisible' : ''}><Prompt>{ex.context ? 'What does the marked word mean?' : 'What does it mean?'}</Prompt></div>
          {outcome && ex.context && <PinyinText pinyin={ex.word.pinyin} className="text-lg font-semibold" />}
        </div>
        {card?.origin === 'bridge' && <Pill tone="warn">Foundation</Pill>}
      </div>
      {ex.context ? (
        <Card className="!px-4 !py-2">
          <SentenceView sentence={ex.context} cards={s.cards} pool={s.pool} now={now} testedWordId={outcome ? undefined : ex.word.id}
            markWordId={ex.word.id} onTap={onTap} className="!text-[length:calc(var(--hanzi-size)+6px)] !leading-[2.2]" />
        </Card>
      ) : (
        <div className="py-4 text-center">
          <div lang="zh-CN" className="han whitespace-nowrap font-medium leading-tight text-ink no-select" style={{ fontSize: heroSize(ex.word.hanzi) }}>{ex.word.hanzi}</div>
          <div className="mt-2 min-h-8">{outcome && <PinyinText pinyin={ex.word.pinyin} className="block text-2xl" />}</div>
        </div>
      )}
      <div className="grid gap-2">
        {ex.question.options.map((o, i) => {
          const isAnswer = i === ex.question.answer;
          const picked = outcome?.choice === i;
          return (
            <OptionButton key={i} state={optionState(!!outcome, isAnswer, picked)} disabled={!!outcome} onClick={() => onAnswer(i)}>
              {o.gloss}
              {outcome && picked && o.lookalike && !isAnswer && (
                <span className="mt-1 block text-sm text-bad">That's <span className="han">{content.vocabById.get(o.wordId)?.hanzi}</span> — a look-alike character.</span>
              )}
            </OptionButton>
          );
        })}
        {!outcome && <Button variant="ghost" onClick={() => onAnswer('dk')}>I don't know</Button>}
      </div>
      {help}
      {outcome && (
        <Card className="space-y-3">
          <Verdict correct={outcome.correct}>{outcome.correct ? 'Correct' : outcome.choice === 'dk' ? 'Here’s what it means' : 'Not quite'}</Verdict>
          {ex.context && <p className="text-base text-ink-2">{ex.context.en}</p>}
          <WordDetail word={ex.word} card={s.cards.get(ex.cardId)} now={now} />
        </Card>
      )}
    </div>
  );
}

function Lookalike({ ex, outcome, onAnswer }: {
  ex: LookalikeExercise; outcome: (Outcome & { choice: number | 'dk' }) | null; onAnswer: (c: number) => void;
}) {
  return (
    <div className="space-y-5">
      <Prompt>Which character completes the word?</Prompt>
      <div className="py-6 text-center">
        <div className="han whitespace-nowrap font-medium leading-tight tracking-wider text-ink no-select" style={{ fontSize: heroSize(ex.word.hanzi) }}>
          {ex.word.chars.map((c, i) => (i === ex.blankIndex
            ? <span key={i} className={outcome ? (outcome.correct ? 'text-good' : 'text-bad') : 'text-ink-3'}>{outcome ? c : '□'}</span>
            : <span key={i}>{c}</span>))}
        </div>
        <PinyinText pinyin={ex.word.pinyin} className="mt-2 block text-2xl" />
        <p className="mt-1 text-base text-ink-2">{ex.word.senses[0].gloss}</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {ex.options.map((c, i) => {
          const isAnswer = i === ex.answer;
          const picked = outcome?.choice === i;
          return (
            <OptionButton key={c} tile state={optionState(!!outcome, isAnswer, picked)} disabled={!!outcome} onClick={() => onAnswer(i)}
              className="aspect-square !p-0"><span className="han text-5xl leading-none">{c}</span></OptionButton>
          );
        })}
      </div>
      {outcome && (
        <Card className="space-y-2">
          <Verdict correct={outcome.correct} />
          <ul className="space-y-1 text-base text-ink-2">
            {ex.set.chars.map((c) => <li key={c}>{ex.set.hints[c]}</li>)}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Summary({ s, onExit }: { s: LiveSession; onExit: () => void }) {
  const { reviewed, correct, introduced, again } = s.stats;
  useEffect(() => { if (reviewed > 0) play('finish'); }, [reviewed]);
  const claimed = [...new Set(s.claimed)];
  const [stillDue] = useState(() => {
    if (s.mode !== 'quick') return 0;
    const now = Date.now();
    return [...s.cards.values()].filter((c) => !c.suspended && c.state !== 0 && c.due <= now && exerciseFor(c)).length;
  });
  const uniq = (xs: string[]) => [...new Set(xs)].map((x) => content.vocabById.get(x)?.hanzi ?? x);
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar title="Session complete" onBack={onExit} />
      <Page>
        {reviewed === 0 && claimed.length === 0 ? (
          <Card>
            <p className="text-xl font-semibold">Nothing is due right now.</p>
            {s.plan.withheldReason && <p className="mt-2 text-base text-ink-2">{s.plan.withheldReason}</p>}
            <p className="mt-2 text-base text-ink-2">Your next reviews will appear when they're due — just before you'd forget them.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {reviewed > 0 && <Confetti />}
            {reviewed > 0 && <div className="grid grid-cols-3 gap-2 text-center">
              <Card className="!px-2"><div className="text-3xl font-semibold tabular-nums"><CountUp value={reviewed} /></div><div className="text-sm text-ink-2">answers</div></Card>
              <Card className="!px-2"><div className="text-3xl font-semibold tabular-nums"><CountUp value={Math.round((correct / reviewed) * 100)} suffix="%" /></div><div className="text-sm text-ink-2">recalled</div></Card>
              <Card className="!px-2"><div className="text-3xl font-semibold tabular-nums"><CountUp value={introduced} /></div><div className="text-sm text-ink-2">new items</div></Card>
            </div>}
            {stillDue > 0 && <p className="px-1 text-base text-ink-2">{stillDue} more review{stillDue === 1 ? ' is' : 's are'} ready whenever you want {stillDue === 1 ? 'it' : 'them'}.</p>}
            {s.plan.withheldReason && <div className="rounded-3xl bg-warn-soft p-5 text-warn">{s.plan.withheldReason}</div>}
            {s.strengthened.length > 0 && (
              <Card>
                <h2 className="mb-2 text-base font-semibold text-good">Got stronger</h2>
                <p className="han text-2xl leading-relaxed">{uniq(s.strengthened).join('　')}</p>
              </Card>
            )}
            {claimed.length > 0 && (
              <Card>
                <h2 className="mb-1 text-base font-semibold">Skipped: you know these</h2>
                <p className="mb-2 text-sm text-ink-2">I’ll check them again in {KNOWN_CHECK_DAYS} days.</p>
                <p lang="zh-CN" className="han text-2xl leading-relaxed">{claimed.join('　')}</p>
              </Card>
            )}
            {again > 0 && (
              <Card>
                <h2 className="mb-2 text-base font-semibold text-bad">Needs work — scheduled again soon</h2>
                <p className="han text-2xl leading-relaxed">{uniq(s.weakened).join('　')}</p>
              </Card>
            )}
          </div>
        )}
        <div className="mt-4"><BackupPrompt /></div>
        <Button className="mt-6 w-full" onClick={onExit}>Done</Button>
      </Page>
    </div>
  );
}
