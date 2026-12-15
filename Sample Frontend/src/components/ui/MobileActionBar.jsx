import { MessageCircle, Phone, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/ui';
import { playClickSound } from '../../utils/sound';

export default function MobileActionBar({ gym, onFreeTrial }) {
  if (!gym) return null;

  const waUrl = buildWhatsAppUrl(
    gym.whatsapp || gym.phone,
    `Hi ${gym.name}, I found your club on GYMVERSE and would like to book a free trial.`
  );

  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0A0A0B]/95 px-4 pt-3 backdrop-blur-xl md:hidden">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onFreeTrial?.();
          }}
          className="btn-accent flex flex-1 items-center justify-center gap-2 px-4 text-sm"
        >
          <Sparkles className="h-4 w-4" strokeWidth={2} />
          Free Trial
        </button>

        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`WhatsApp ${gym.name}`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
        </a>

        <a
          href={`tel:${gym.phone || ''}`}
          aria-label={`Call ${gym.name}`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#17171A] text-[#F4F4F5]"
        >
          <Phone className="h-5 w-5" strokeWidth={1.75} />
        </a>
      </div>
    </div>
  );
}
