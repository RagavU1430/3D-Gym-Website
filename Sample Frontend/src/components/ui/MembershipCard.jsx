import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, CreditCard, MapPin, QrCode, Sparkles } from 'lucide-react';
import { prefersReducedMotion } from '../../utils/device';
import { playClickSound } from '../../utils/sound';

function getTierLabel(plan, idx) {
  const months = Number(plan?.duration_months);
  if (months === 1) return 'Monthly';
  if (months === 3) return 'Quarterly';
  if (months === 12) return 'Yearly';
  return plan?.name || `Tier ${idx + 1}`;
}

export default function MembershipCard({
  gym,
  selectedPlan = null,
  plans = null,
  onSelectPlan,
  onClaim,
  compact = false,
  interactiveTilt = true,
  theme = 'auto',
  className = '',
}) {
  const location = useLocation();
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  const isDark =
    theme === 'dark' || (theme === 'auto' && location.pathname === '/');

  const resolvedPlans = Array.isArray(plans) ? plans : gym?.plans || [];
  const activePlan =
    selectedPlan ||
    resolvedPlans.find((p) => Number(p.duration_months) === 3) ||
    resolvedPlans[0] ||
    null;

  const themeColor = gym?.theme_color || '#19E3FF';
  const clubName = gym?.name || 'GYMVERSE CLUB';
  const clubArea = gym?.area || 'All-Access Network';
  const priceDisplay = activePlan?.price ?? gym?.starting_price ?? 999;
  const durationMonths = Number(activePlan?.duration_months || 1);
  const durationLabel =
    durationMonths === 1 ? 'month' : durationMonths === 12 ? 'year' : `${durationMonths} mos`;
  const perks = (activePlan?.features || []).slice(0, 3);
  const inkColor = isDark
    ? themeColor
    : `color-mix(in srgb, ${themeColor} 68%, #0F172A)`;

  const handleMouseMove = (e) => {
    if (!interactiveTilt || compact || prefersReducedMotion() || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 12;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  if (compact) {
    return (
      <div
        style={{
          '--gym': themeColor,
          boxShadow: isDark
            ? `0 12px 32px rgba(0,0,0,0.65), 0 0 22px color-mix(in srgb, ${themeColor} 28%, transparent)`
            : `0 10px 28px rgba(15,23,42,0.12), 0 0 18px color-mix(in srgb, ${themeColor} 20%, transparent)`,
          borderColor: `color-mix(in srgb, ${themeColor} 50%, ${isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)'})`,
        }}
        className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3.5 py-2.5 text-left transition-transform duration-200 hover:-translate-y-0.5 ${
          isDark
            ? 'bg-gradient-to-br from-[#1b1c26] via-[#101118] to-[#08080c] text-white'
            : 'bg-gradient-to-br from-white via-[#F8FAFC] to-[#E2E8F0] text-slate-900'
        } ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1"
          style={{ backgroundColor: themeColor, boxShadow: `0 0 14px ${themeColor}` }}
        />
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
            isDark ? 'border-white/15 bg-black/50' : 'border-slate-200 bg-white'
          }`}
          style={{ color: inkColor }}
        >
          <CreditCard className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: inkColor }}>
            Membership Pass
          </p>
          <p className={`max-w-[140px] truncate text-xs font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {clubName}
          </p>
        </div>
        <span
          className={`ml-1 rounded-lg border px-2 py-1 font-mono text-[11px] font-bold ${
            isDark
              ? 'border-white/10 bg-white/5 text-white'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          Rs {priceDisplay}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        '--gym': themeColor,
        transform: tilt.active
          ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1.01, 1.01, 1.01)`
          : 'perspective(950px) rotateX(0deg) rotateY(0deg)',
        borderColor: `color-mix(in srgb, ${themeColor} 55%, ${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)'})`,
        boxShadow: isDark
          ? `0 24px 60px rgba(0, 0, 0, 0.72), 0 0 36px color-mix(in srgb, ${themeColor} 24%, transparent)`
          : `0 20px 50px rgba(15, 23, 42, 0.12), 0 0 28px color-mix(in srgb, ${themeColor} 18%, transparent)`,
      }}
      className={`relative overflow-hidden rounded-2xl border p-5 transition-transform duration-200 ease-out sm:p-6 ${
        isDark
          ? 'bg-gradient-to-br from-[#1d1f2b] via-[#11121a] to-[#08080c] text-white'
          : 'bg-gradient-to-br from-white via-[#F8FAFC] to-[#E2E8F0] text-slate-900'
      } ${className}`}
    >
      {/* Holographic light sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 0.9 : 0.45,
          background: isDark
            ? `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in srgb, ${themeColor} 28%, transparent), transparent 55%), linear-gradient(125deg, rgba(255,255,255,0.08) 0%, transparent 40%, color-mix(in srgb, ${themeColor} 14%, transparent) 100%)`
            : `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in srgb, ${themeColor} 22%, transparent), transparent 58%), linear-gradient(125deg, rgba(255,255,255,0.75) 0%, transparent 45%, color-mix(in srgb, ${themeColor} 14%, transparent) 100%)`,
        }}
      />

      {/* Top neon edge strip */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: themeColor, boxShadow: `0 0 20px ${themeColor}` }}
      />

      <div className="relative z-10 flex flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {gym?.logo_url ? (
              <img
                src={gym.logo_url}
                alt={`${clubName} logo`}
                className={`h-11 w-11 shrink-0 rounded-xl border object-cover ${
                  isDark ? 'border-white/15 bg-black/50' : 'border-slate-200 bg-slate-900'
                }`}
              />
            ) : (
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-display text-lg ${
                  isDark ? 'border-white/15 bg-black/50' : 'border-slate-200 bg-white'
                }`}
                style={{ color: inkColor }}
              >
                {clubName.slice(0, 2)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" style={{ color: inkColor }} />
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.22em]"
                  style={{ color: inkColor }}
                >
                  GYMVERSE PASS
                </span>
              </div>
              <h3
                className={`font-display text-2xl leading-none tracking-wider sm:text-3xl ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {clubName}
              </h3>
              <p
                className={`mt-0.5 inline-flex items-center gap-1 text-[11px] ${
                  isDark ? 'text-[#9A9AA8]' : 'text-slate-600'
                }`}
              >
                <MapPin className="h-3 w-3" style={{ color: inkColor }} />
                {clubArea}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest ${
              isDark
                ? 'border-white/15 bg-white/5 text-white/85'
                : 'border-slate-300 bg-white/95 text-slate-700'
            }`}
          >
            {isDark ? 'TITANIUM' : 'PEARL PASS'}
          </span>
        </div>

        {/* Tier switcher */}
        {resolvedPlans.length > 0 && (
          <div role="group" aria-label="Select membership tier" className="flex flex-wrap gap-1.5">
            {resolvedPlans.map((plan, idx) => {
              const isSelected = activePlan?.id === plan.id;
              return (
                <button
                  key={plan.id || idx}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    onSelectPlan?.(plan);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    isSelected
                      ? 'text-[#0B0B10]'
                      : isDark
                        ? 'border border-white/10 bg-white/5 text-[#9A9AA8] hover:text-white'
                        : 'border border-slate-300 bg-white text-slate-700 hover:text-slate-900'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: themeColor, boxShadow: `0 0 14px ${themeColor}55` }
                      : undefined
                  }
                >
                  {getTierLabel(plan, idx)}
                </button>
              );
            })}
          </div>
        )}

        {/* Price + QR Pass */}
        <div
          className={`flex items-end justify-between gap-4 rounded-xl border p-3.5 ${
            isDark ? 'border-white/10 bg-black/45' : 'border-slate-200 bg-white/95'
          }`}
        >
          <div>
            <p
              className={`text-[11px] uppercase tracking-wider ${
                isDark ? 'text-[#9A9AA8]' : 'text-slate-500'
              }`}
            >
              {activePlan?.name || 'All-Access Membership'}
            </p>
            <p
              className={`mt-0.5 font-display text-3xl leading-none sm:text-4xl ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Rs {priceDisplay}
              <span
                className={`font-sans text-xs font-normal ${
                  isDark ? 'text-[#9A9AA8]' : 'text-slate-500'
                }`}
              >
                {' '}
                / {durationLabel}
              </span>
            </p>
          </div>

          <div
            className={`flex flex-col items-center rounded-lg border px-2.5 py-1.5 ${
              isDark ? 'border-white/15 bg-[#0B0B10]' : 'border-slate-200 bg-slate-50'
            }`}
          >
            <QrCode className="h-7 w-7" style={{ color: inkColor }} />
            <span
              className={`mt-0.5 font-mono text-[9px] tracking-widest ${
                isDark ? 'text-[#9A9AA8]' : 'text-slate-600'
              }`}
            >
              {(gym?.slug || 'GYM').slice(0, 6).toUpperCase()}
            </span>
          </div>
        </div>

        {/* Perks + Claim CTA */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <ul className={`space-y-1 text-xs ${isDark ? 'text-white/85' : 'text-slate-700'}`}>
            {(perks.length > 0
              ? perks
              : ['Full gym floor access', 'Locker & recovery access', 'Free 1-day trial pass']
            ).map((feat, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0" style={{ color: inkColor }} />
                <span className="truncate">{feat}</span>
              </li>
            ))}
          </ul>

          {onClaim && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onClaim(activePlan);
              }}
              className="gym-btn shrink-0 rounded-xl px-4 py-2.5 text-xs uppercase tracking-wider transition-transform active:scale-95"
            >
              Claim Pass
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
