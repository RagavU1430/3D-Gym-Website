import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/device';

export default function StatCounter({ value, suffix = '', label, light = false }) {
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));
  const ref = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(value);
      return undefined;
    }

    const el = ref.current;
    if (!el) return undefined;

    const runCount = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const duration = 900;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * value));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runCount();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={ref} className="min-w-0">
      <div
        className={`font-display-tight tabular-nums ${
          light ? 'text-[#F4F4F5]' : 'text-[var(--accent)]'
        }`}
        style={{ fontSize: 'clamp(1.75rem, 4.2vw, 2.75rem)' }}
      >
        {display.toLocaleString('en-IN')}
        {suffix}
      </div>
      <div className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#9B9BA4]">
        {label}
      </div>
    </div>
  );
}
