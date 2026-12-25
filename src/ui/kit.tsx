import { say, useCanSpeak } from './effects';
import { useCallback, useEffect, useRef, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink',
  secondary: 'bg-surface-2 text-ink',
  ghost: 'bg-transparent text-accent',
  danger: 'bg-bad-soft text-bad',
};

export function Button({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...rest}
      className={`press min-h-13 rounded-2xl px-5 py-3 text-base font-semibold disabled:opacity-40 ${VARIANT[variant]} ${className}`}
    />
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card rounded-3xl bg-surface p-5 ${className}`}>{children}</div>;
}

/** Heading above a group of cards. */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 px-1 text-sm font-semibold text-ink-2">{children}</h2>;
}

export type Tone = 'neutral' | 'accent' | 'good' | 'bad' | 'warn';
const PILL: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-ink-2', accent: 'bg-accent-soft text-accent', good: 'bg-good-soft text-good',
  bad: 'bg-bad-soft text-bad', warn: 'bg-warn-soft text-warn',
};
export function Pill({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${PILL[tone]}`}>{children}</span>;
}

export type OptionState = 'idle' | 'picked' | 'correct' | 'wrong' | 'dim';
const OPTION: Record<OptionState, string> = {
  idle: 'bg-surface border-control', picked: 'bg-accent-soft border-accent', correct: 'bg-good-soft border-good',
  wrong: 'bg-bad-soft border-bad', dim: 'bg-surface border-line opacity-55',
};
/** An answer choice. A tick or cross backs up the colour. `tile` is for short hanzi answers shown side by side. */
export function OptionButton({ state = 'idle', tile = false, className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & {
  state?: OptionState; tile?: boolean;
}) {
  const mark = state === 'correct' ? 'M5 12.5l4.5 4.5L19 7.5' : state === 'wrong' ? 'M7 7l10 10M17 7L7 17' : null;
  return (
    <button type="button" {...rest}
      className={`press relative flex min-h-14 items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-base text-ink ${tile ? 'justify-center text-center' : 'text-left'} ${OPTION[state]} ${state === 'correct' ? 'pop' : state === 'wrong' ? 'shake' : ''} ${className}`}>
      <span className={tile ? '' : 'min-w-0 flex-1'}>{children}</span>
      {mark && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
          className={`shrink-0 ${state === 'correct' ? 'text-good' : 'text-bad'} ${tile ? 'absolute right-2 top-2' : ''}`}
          role="img" aria-label={state === 'correct' ? 'Correct answer' : 'Your answer, wrong'}><path className="draw" pathLength={1} d={mark} /></svg>
      )}
    </button>
  );
}

export function Bar({ value, max, className = '' }: { value: number; max: number; className?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-surface-2 ${className}`} role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className="bar-fill h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Translucent bar that content scrolls under. Without `onBack` it is a tab's own title. */
export function TopBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="chrome chrome-top sticky top-0 z-10 flex min-h-14 items-center gap-1 px-2 pt-[env(safe-area-inset-top)]">
      {onBack ? (
        <button type="button" onClick={onBack} className="press flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-accent" aria-label="Back">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
      ) : <span className="w-2 shrink-0" />}
      <h1 className={`min-w-0 flex-1 truncate py-1 font-semibold ${onBack ? 'text-lg' : 'text-2xl'}`}>{title}</h1>
      {right}
    </header>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-4">{children}</main>;
}

/** Says Chinese text aloud. Hidden when the device has no offline Mandarin voice. */
export function SpeakButton({ text, className = '' }: { text: string; className?: string }) {
  if (!useCanSpeak()) return null;
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); say(text); }} aria-label={`Hear ${text}`}
      className={`press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent ${className}`}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11" /></svg>
    </button>
  );
}

export function Switch({ label, note, on, onChange }: { label: string; note?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-12 w-full items-center justify-between gap-4 text-left">
      <span className="min-w-0"><span className="block">{label}</span>{note && <span className="mt-0.5 block text-sm text-ink-2">{note}</span>}</span>
      <span className={`flex h-8 w-13 shrink-0 items-center rounded-full p-1 transition-colors ${on ? 'bg-good' : 'bg-control'}`}>
        <span className={`h-6 w-6 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${on ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}

export type Tab = 'home' | 'reading' | 'grammar' | 'progress';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Today', icon: 'M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z' },
  { id: 'reading', label: 'Reading', icon: 'M12 6.5C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zm0 0V20' },
  { id: 'grammar', label: 'Grammar', icon: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h10v6H4zM16 13h4v6h-4z' },
  { id: 'progress', label: 'Progress', icon: 'M5 20v-7M12 20V5M19 20v-11' },
];
export function TabBar({ current, onGo }: { current: Tab; onGo: (t: Tab) => void }) {
  return (
    <nav aria-label="Main" className="chrome chrome-bottom fixed inset-x-0 bottom-0 z-10 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-xl grid-cols-4">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => onGo(t.id)} aria-current={t.id === current ? 'page' : undefined}
            className={`press flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${t.id === current ? 'text-accent' : 'text-ink-2'}`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={t.icon} /></svg>
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Bottom sheet. Drag the handle down to dismiss: it follows the finger, keeps its speed on release,
 * and can be caught mid-flight. Content below the handle scrolls normally.
 */
export function Sheet({ onClose, label, children }: { onClose: () => void; label: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const y = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{ from: number; at: number; t: number; v: number } | null>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  const paint = useCallback((v: number) => {
    y.current = v;
    const h = panel.current?.offsetHeight || 1;
    if (panel.current) panel.current.style.transform = `translateY(${v}px)`;
    if (scrim.current) scrim.current.style.opacity = String(1 - Math.min(1, Math.max(0, v / h)));
  }, []);

  /** Critically damped spring from wherever the sheet is now. */
  const spring = useCallback((target: number, velocity: number, done?: () => void) => {
    cancelAnimationFrame(frame.current);
    if (reducedMotion()) { paint(target); done?.(); return; }
    const w = (2 * Math.PI) / 0.32;
    const x0 = y.current - target;
    const b = velocity + w * x0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.max(0, now - start) / 1000;
      const x = (x0 + b * t) * Math.exp(-w * t);
      if (t > 0.6 || (t > 0.05 && Math.abs(x) < 0.5)) { paint(target); done?.(); return; }
      paint(target + x);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [paint]);

  const close = useCallback((velocity = 0) => {
    spring(panel.current?.offsetHeight ?? 0, velocity, () => closeRef.current());
  }, [spring]);

  useEffect(() => {
    paint(panel.current?.offsetHeight ?? 0);
    spring(0, 0);
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    // The phone's back button closes the sheet, not the page behind it (Chrome 126+).
    const Watcher = (window as { CloseWatcher?: new () => { onclose: (() => void) | null; destroy(): void } }).CloseWatcher;
    const watcher = Watcher && new Watcher();
    if (watcher) watcher.onclose = () => close();
    return () => {
      watcher?.destroy();
      cancelAnimationFrame(frame.current);
      window.removeEventListener('keydown', onKey);
      before?.focus?.({ preventScroll: true });
    };
  }, [paint, spring, close]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(frame.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { from: e.clientY - y.current, at: e.clientY, t: e.timeStamp, v: 0 };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dt = e.timeStamp - d.t;
    if (dt > 0) d.v = 0.6 * (((e.clientY - d.at) / dt) * 1000) + 0.4 * d.v;
    d.at = e.clientY;
    d.t = e.timeStamp;
    const raw = e.clientY - d.from;
    paint(raw < 0 ? raw * 0.2 : raw); // resist upwards
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const v = e.timeStamp - d.t > 80 ? 0 : d.v;
    const h = panel.current?.offsetHeight ?? 1;
    if (y.current + v * 0.2 > h / 2) close(v);
    else spring(0, v);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={label}>
      <div ref={scrim} className="absolute inset-0 bg-black/45" style={{ opacity: 0 }} onClick={() => close()} />
      <div ref={panel} tabIndex={-1} style={{ transform: 'translateY(100%)' }}
        className="sheet relative flex max-h-[85dvh] w-full max-w-xl flex-col rounded-t-[28px] bg-surface outline-none">
        <div className="flex shrink-0 cursor-grab touch-none justify-center pb-3 pt-3" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <div className="h-1.5 w-10 rounded-full bg-control" />
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
        <div className="shrink-0 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2">
          <Button variant="secondary" className="w-full" onClick={() => close()}>Close</Button>
        </div>
      </div>
    </div>
  );
}
