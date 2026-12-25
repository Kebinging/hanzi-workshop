import type { ReactNode } from 'react';
import type { LiveSession, Outcome } from '../srs/controller';
import { blankSentence, recallPrompt, type RecallExercise } from '../exercises/recall';
import { PinyinText, SentenceView, type TokenTap } from '../ui/Hanzi';
import { WordDetail } from '../ui/PeekSheet';
import { Button, Card, OptionButton, Pill } from '../ui/kit';
import { Prompt, Verdict } from './GrammarExerciseView';

/** Meaning → hanzi: pick the word from four similar ones. */
export function RecallView({ ex, s, now, outcome, help, onAnswer, onTap }: {
  ex: RecallExercise; s: LiveSession; now: number; outcome: (Outcome & { choice: number | 'dk' }) | null;
  help: ReactNode; onAnswer: (c: number | 'dk') => void; onTap: (t: TokenTap) => void;
}) {
  const card = s.cards.get(ex.cardId);
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Prompt>Which word means this?</Prompt>
        {card?.origin === 'bridge' && <Pill tone="warn">Foundation</Pill>}
      </div>
      <p className="py-5 text-center text-3xl font-semibold text-balance">{recallPrompt(ex.word)}</p>
      {ex.context && (
        <Card>
          <SentenceView sentence={outcome ? ex.context : blankSentence(ex.context, ex.word.id)} cards={s.cards} pool={s.pool} now={now}
            highlightWordId={outcome ? ex.word.id : undefined} onTap={onTap} />
          {outcome && <p className="mt-2 text-sm text-ink-2">{ex.context.en}</p>}
        </Card>
      )}
      <div className="grid grid-cols-2 gap-2">
        {ex.options.map((o, i) => {
          const isAnswer = i === ex.answer;
          const picked = outcome?.choice === i;
          return (
            <OptionButton key={o.id} tile state={!outcome ? 'idle' : isAnswer ? 'correct' : picked ? 'wrong' : 'dim'} disabled={!!outcome}
              onClick={() => onAnswer(i)} className="min-h-20">
              <span lang="zh-CN" className="han block text-3xl leading-tight">{o.hanzi}</span>
              {outcome && picked && !isAnswer && (
                <span className="mt-1 block text-sm"><PinyinText pinyin={o.pinyin} /> <span className="block text-ink-2">{o.senses[0].gloss}</span></span>
              )}
            </OptionButton>
          );
        })}
      </div>
      {!outcome && <Button variant="ghost" className="w-full" onClick={() => onAnswer('dk')}>I don't know</Button>}
      {help}
      {outcome && (
        <Card className="space-y-3">
          <Verdict correct={outcome.correct}>{outcome.correct ? 'Correct' : outcome.choice === 'dk' ? 'Here’s the word' : 'Not quite'}</Verdict>
          <WordDetail word={ex.word} card={card} now={now} />
        </Card>
      )}
    </div>
  );
}
