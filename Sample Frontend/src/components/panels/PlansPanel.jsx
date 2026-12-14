import React, { useState } from 'react';
import { Check, Sparkles, ArrowRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { prefersReducedMotion } from '../../utils/device';
import { playClickSound, playHoverSound } from '../../utils/sound';

function TiltPlanCard({ plan, isBestValue, onChoose }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const reducedMotion = prefersReducedMotion();

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const perMonth = Math.round(plan.price / Math.max(1, plan.duration_months || 1));

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => playHoverSound()}
      style={{
        transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 160ms ease-out',
        borderColor: isBestValue ? 'var(--gym)' : undefined,
        boxShadow: isBestValue
          ? '0 12px 30px color-mix(in srgb, var(--gym) 20%, rgba(15,23,42,0.08))'
          : '0 4px 14px rgba(15,23,42,0.05)',
      }}
      className={`relative rounded-2xl p-4 border bg-white ${
        isBestValue ? 'border-2' : 'border-slate-200'
      }`}
    >
      {isBestValue && (
        <div
          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full mb-2.5"
          style={{
            backgroundColor: 'var(--gym)',
            color: '#0B0B10',
          }}
        >
          <Sparkles className="w-3 h-3" />
          Best Value
        </div>
      )}

      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h3 className="font-display text-2xl tracking-wide text-slate-900 leading-none">
            {plan.name}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            {plan.duration_months === 1
              ? '1 Month Access'
              : `${plan.duration_months} Months Access · Rs ${perMonth}/mo`}
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="font-display text-3xl text-slate-900 leading-none">
            Rs {plan.price?.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] font-medium text-slate-600">incl. taxes</span>
        </div>
      </div>

      {Array.isArray(plan.features) && plan.features.length > 0 && (
        <ul className="mt-3.5 space-y-1.5 border-t border-slate-200 pt-3">
          {plan.features.map((feat, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-800">
              <Check
                className="w-3.5 h-3.5 mt-0.5 shrink-0"
                style={{ color: 'var(--gym-ink)' }}
              />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => {
          playClickSound();
          onChoose(plan);
        }}
        className={`mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition ${
          isBestValue
            ? 'gym-btn'
            : 'bg-slate-900 hover:bg-slate-800 text-white'
        }`}
      >
        <span>Choose plan</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default function PlansPanel({ gym }) {
  const setActivePanel = useAppStore((s) => s.setActivePanel);
  const plans = gym?.plans || [];

  const bestValueId =
    plans.find((p) => p.duration_months === 3)?.id ||
    [...plans].sort((a, b) => (b.duration_months || 1) - (a.duration_months || 1))[0]?.id;

  const handleChoose = (plan) => {
    setActivePanel('enquiry', plan.name);
  };

  if (plans.length === 0) {
    return (
      <div className="text-sm text-slate-600 py-8 text-center">
        No membership plans listed yet. Ask at the reception desk for walk-in rates.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600">
        Zero hidden lock-ins. Pick a pass to book a free walk-in assessment or lock your rate.
      </p>

      <div className="space-y-3.5">
        {plans.map((plan) => (
          <TiltPlanCard
            key={plan.id}
            plan={plan}
            isBestValue={plan.id === bestValueId}
            onChoose={handleChoose}
          />
        ))}
      </div>
    </div>
  );
}
