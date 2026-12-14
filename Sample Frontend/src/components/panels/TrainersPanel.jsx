import React, { useState } from 'react';
import { Award, CalendarPlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';

function TrainerAvatar({ trainer }) {
  const [imgError, setImgError] = useState(false);

  if (trainer.photo_url && !imgError) {
    return (
      <div className="w-20 aspect-[3/4] rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 shadow-sm">
        <img
          src={trainer.photo_url}
          alt={trainer.name}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  const initials = (trainer.name || 'Coach')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="w-20 aspect-[3/4] rounded-2xl flex items-center justify-center shrink-0 border border-slate-200 font-display text-2xl tracking-wider text-white shadow-sm"
      style={{
        background:
          'linear-gradient(135deg, color-mix(in srgb, var(--gym) 75%, #0F172A), #1E293B)',
      }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export default function TrainersPanel({ gym }) {
  const setActivePanel = useAppStore((s) => s.setActivePanel);
  const trainers = gym?.trainers || [];

  if (trainers.length === 0) {
    return (
      <div className="text-sm text-slate-600 py-8 text-center">
        Trainer roster is being updated. Enquire at reception for 1-on-1 coaching.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600">
        Certified strength, conditioning, and mobility coaches available for 1-on-1 sessions.
      </p>

      <div className="space-y-3">
        {trainers.map((trainer) => (
          <div
            key={trainer.id}
            className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 shadow-sm transition"
          >
            <div className="flex items-start gap-3.5">
              <TrainerAvatar trainer={trainer} />

              <div className="min-w-0 flex-1 py-0.5">
                <h3 className="font-display text-xl tracking-wide text-slate-900 leading-none truncate">
                  {trainer.name}
                </h3>

                <span
                  className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--gym) 16%, #FFFFFF)',
                    color: 'var(--gym-ink)',
                  }}
                >
                  <Award className="w-3 h-3 shrink-0" />
                  <span className="truncate">{trainer.experience}</span>
                </span>

                <p className="text-xs text-slate-600 mt-1.5">{trainer.speciality}</p>

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setActivePanel('enquiry', `Personal Training — ${trainer.name}`);
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider gym-btn transition"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Book session</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
