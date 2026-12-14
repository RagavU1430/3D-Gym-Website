import React, { useEffect, useState } from 'react';
import { Tag, Timer, ArrowRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';

function computeTimeLeft(validTill) {
  const normalized =
    typeof validTill === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(validTill.trim())
      ? `${validTill.trim()}T23:59:59`
      : validTill;
  const target = new Date(normalized).getTime();
  if (Number.isNaN(target)) {
    return { expired: false, days: 12, hours: 8, minutes: 30, seconds: 0 };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { expired: false, days, hours, minutes, seconds };
}

function pad2(num) {
  return String(num).padStart(2, '0');
}

function CountdownBox({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-slate-100 border border-slate-200 py-2 px-1">
      <span className="font-display text-2xl leading-none text-slate-900">
        {pad2(value)}
      </span>
      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-600 mt-1">
        {label}
      </span>
    </div>
  );
}

export default function OffersPanel({ gym }) {
  const setActivePanel = useAppStore((s) => s.setActivePanel);
  const [, setTick] = useState(0);
  const offers = gym?.offers || [];

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (offers.length === 0) {
    return (
      <div className="text-sm text-slate-600 py-8 text-center">
        No active flash promos right now. Ask at reception for student or couple discounts!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600">
        Limited-time launch &amp; seasonal deals. Lock your spot before the timer hits zero.
      </p>

      <div className="space-y-3.5">
        {offers.map((offer) => {
          const left = computeTimeLeft(offer.valid_till);
          return (
            <div
              key={offer.id}
              className="rounded-2xl p-4 bg-white border border-slate-200 relative overflow-hidden shadow-sm"
              style={{
                boxShadow: '0 8px 24px color-mix(in srgb, var(--gym) 14%, rgba(15,23,42,0.06))',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--gym) 16%, #FFFFFF)',
                      color: 'var(--gym-ink)',
                    }}
                  >
                    <Tag className="w-3 h-3" />
                    {offer.discount}
                  </span>
                  <h3 className="font-display text-2xl tracking-wide text-slate-900 mt-2 leading-tight">
                    {offer.title}
                  </h3>
                </div>
              </div>

              {/* Countdown */}
              <div className="mt-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-700 mb-2">
                  <Timer
                    className="w-3.5 h-3.5"
                    style={{ color: 'var(--gym-ink)' }}
                  />
                  <span>
                    {left.expired ? 'Offer ended' : `Ends ${offer.valid_till}`}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <CountdownBox value={left.days} label="Days" />
                  <CountdownBox value={left.hours} label="Hrs" />
                  <CountdownBox value={left.minutes} label="Min" />
                  <CountdownBox value={left.seconds} label="Sec" />
                </div>
              </div>

              <button
                type="button"
                disabled={left.expired}
                onClick={() => {
                  playClickSound();
                  setActivePanel('enquiry', `Offer: ${offer.title} (${offer.discount})`);
                }}
                className="mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider gym-btn flex items-center justify-center gap-2 transition disabled:opacity-40"
              >
                <span>Claim offer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
