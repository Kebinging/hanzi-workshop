import { useEffect, useState } from 'react';

/** One short burst of confetti when a session is finished. Hidden under reduced motion (see index.css). */
export function Confetti() {
  const [bits] = useState(() => Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2 + Math.random() * 0.4;
    const reach = 90 + Math.random() * 130;
    return {
      x: `${Math.cos(angle) * reach}px`, y: `${Math.sin(angle) * reach * 0.8 - 60}px`, r: `${Math.random() * 720 - 360}deg`,
      color: ['var(--accent)', 'var(--tone4)', 'var(--good)', 'var(--tone2)'][i % 4], delay: `${Math.random() * 90}ms`,
    };
  }));
  return (
    <div className="confetti pointer-events-none fixed inset-x-0 top-40 z-20 mx-auto h-0 w-0" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} style={{ '--x': b.x, '--y': b.y, '--r': b.r, background: b.color, animationDelay: b.delay } as React.CSSProperties} />
      ))}
    </div>
  );
}

/** A number that counts up to its value once. */
export function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? value : 0));
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 700);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <><span aria-hidden>{shown}{suffix}</span><span className="sr-only">{value}{suffix}</span></>;
}
