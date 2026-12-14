import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { prefersReducedMotion } from '../../utils/device';

export default function Loader({
  label = 'ENTERING GYMVERSE',
  subtitle = 'Preparing 3D fitness world...',
  themeColor,
  forceShow = false,
  lightMode = false,
}) {
  const { active, progress } = useProgress();
  const [minDelayDone, setMinDelayDone] = useState(() => prefersReducedMotion());
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setMinDelayDone(true);
      return;
    }
    const timer = setTimeout(() => setMinDelayDone(true), 420);
    return () => clearTimeout(timer);
  }, []);

  const isLoading = forceShow || active || !minDelayDone;

  useEffect(() => {
    if (!isLoading) {
      const fadeTimer = setTimeout(() => setDismissed(true), 320);
      return () => clearTimeout(fadeTimer);
    }
    setDismissed(false);
  }, [isLoading]);

  if (dismissed) return null;

  const pct = active ? Math.min(100, Math.max(8, Math.round(progress))) : minDelayDone ? 100 : 72;
  const accentStyle = themeColor ? { '--gym': themeColor } : undefined;

  return (
    <div
      style={accentStyle}
      role="status"
      aria-live="polite"
      aria-label="Loading 3D environment"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md transition-opacity duration-300 ${
        lightMode ? 'bg-[#F4F6FA]/95 text-slate-900' : 'bg-[#0B0B10]/95 text-white'
      } ${isLoading ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      <div className="relative flex flex-col items-center px-6 text-center max-w-sm w-full">
        {/* Neon emblem (dark slate badge in lightMode so bright neon colors always stay high-contrast) */}
        <div
          className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border ${
            lightMode ? 'border-slate-800 bg-slate-900 shadow-md' : 'border-white/15 bg-white/[0.04]'
          }`}
          style={{
            boxShadow: lightMode
              ? '0 10px 24px rgba(15, 23, 42, 0.18)'
              : '0 0 32px color-mix(in srgb, var(--gym) 30%, transparent)',
            borderColor: lightMode
              ? 'color-mix(in srgb, var(--gym) 70%, #0F172A)'
              : 'color-mix(in srgb, var(--gym) 55%, rgba(148,163,184,0.3))',
          }}
        >
          <span
            className="font-display text-2xl tracking-wider"
            style={{ color: 'var(--gym)' }}
          >
            GV
          </span>
        </div>

        <h2
          className={`font-display text-3xl sm:text-4xl tracking-[0.16em] ${
            lightMode ? 'text-slate-900' : 'text-white'
          }`}
        >
          GYMVERSE
        </h2>
        <p
          className={`mt-1 text-xs font-semibold uppercase tracking-[0.22em] ${
            lightMode ? 'text-slate-700' : 'text-[#9A9AA8]'
          }`}
        >
          {label}
        </p>

        {/* Progress track */}
        <div
          className={`mt-6 h-2 w-full overflow-hidden rounded-full ${
            lightMode ? 'bg-slate-200 border border-slate-300/80' : 'bg-white/10'
          }`}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${pct}%`,
              backgroundColor: 'var(--gym)',
              boxShadow: lightMode ? 'none' : '0 0 16px var(--gym)',
            }}
          />
        </div>

        <div
          className={`mt-2.5 flex w-full items-center justify-between text-[11px] font-medium ${
            lightMode ? 'text-slate-700' : 'text-[#9A9AA8]'
          }`}
        >
          <span>{subtitle}</span>
          <span
            className={`font-mono font-bold ${
              lightMode ? 'text-slate-900' : 'text-white'
            }`}
          >
            {pct}%
          </span>
        </div>
      </div>
    </div>
  );
}
