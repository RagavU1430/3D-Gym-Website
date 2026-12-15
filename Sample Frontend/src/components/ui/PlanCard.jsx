import { ArrowUpRight, Check, QrCode, Sparkles } from 'lucide-react';
import { formatINR } from '../../utils/ui';
import { playClickSound } from '../../utils/sound';

export default function PlanCard({ plan, isBestValue = false, onChoose, onPay }) {
  const months = Math.max(1, Number(plan?.duration_months || 1));
  const perMonth = Math.round(Number(plan?.price || 0) / months);

  return (
    <div
      className={`relative flex h-full flex-col rounded-[20px] border p-6 transition-colors ${
        isBestValue
          ? 'border-[var(--accent)] bg-[#181C22]'
          : 'border-white/[0.08] bg-[#12151A]'
      }`}
    >
      {isBestValue && (
        <span
          className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B0D10]"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
          Best Value
        </span>
      )}

      <h3 className="font-display-tight text-3xl text-[#F5F7FA]">{plan.name}</h3>
      <p className="mt-1 text-sm text-[#94A3B8]">
        {months === 1 ? '1 month access' : `${months} months · ${formatINR(perMonth)}/mo`}
      </p>

      <div className="mt-5 flex items-baseline gap-1.5 border-b border-white/[0.08] pb-5">
        <span className="font-display-tight text-5xl text-[#F5F7FA]">
          {formatINR(plan.price)}
        </span>
        <span className="text-xs text-[#94A3B8]">total</span>
      </div>

      <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#F5F7FA]/90">
        {(plan.features || []).map((feat, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={2}
              style={{ color: 'var(--accent)' }}
            />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 space-y-2">
        {onPay && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onPay(plan);
            }}
            className="btn-accent flex w-full items-center justify-center gap-2 px-5 py-3 text-sm uppercase tracking-wider"
          >
            <QrCode className="h-4 w-4" strokeWidth={2} />
            Pay {formatINR(plan.price)} via GPay
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onChoose?.(plan);
          }}
          className="btn-outline flex w-full items-center justify-center gap-1.5 px-5 py-3 text-sm uppercase tracking-wider"
        >
          Enquire First
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
