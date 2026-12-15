import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Tag } from 'lucide-react';
import { getCountdownParts } from '../../utils/ui';

export default function OfferCard({ offer, gymName, gymSlug, accentColor }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  void tick;
  const cd = getCountdownParts(offer?.valid_till);
  const accent = accentColor || 'var(--accent)';

  return (
    <div
      style={{ '--accent': accent }}
      className="relative flex h-full flex-col justify-between overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#17171A] p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: accent }}
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0A0A0B]"
            style={{ backgroundColor: accent }}
          >
            <Tag className="h-3.5 w-3.5" strokeWidth={2} />
            {offer.discount || 'Limited Offer'}
          </span>
          {gymName && <span className="text-xs font-medium text-[#9B9BA4]">{gymName}</span>}
        </div>

        <h3 className="mt-4 font-display-tight text-2xl text-[#F4F4F5] sm:text-3xl">
          {offer.title}
        </h3>
        {offer.valid_till && (
          <p className="mt-1 text-xs text-[#9B9BA4]">Valid till {offer.valid_till}</p>
        )}
      </div>

      <div className="relative mt-6">
        {cd.expired ? (
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">
            Offer ended
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'Days', val: cd.days },
              { label: 'Hrs', val: cd.hours },
              { label: 'Min', val: cd.mins },
              { label: 'Sec', val: cd.secs },
            ].map((slot) => (
              <div
                key={slot.label}
                className="rounded-xl border border-white/[0.08] bg-[#0A0A0B] py-2"
              >
                <div className="font-display text-xl tabular-nums text-[#F4F4F5]">
                  {String(slot.val).padStart(2, '0')}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-[#9B9BA4]">
                  {slot.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {gymSlug && (
          <Link
            to={`/gym/${gymSlug}`}
            className="btn-outline mt-4 inline-flex w-full items-center justify-center gap-1.5 px-4 text-xs uppercase tracking-wider"
          >
            Claim Offer
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        )}
      </div>
    </div>
  );
}
