import { useState } from 'react';
import { Award, CalendarCheck } from 'lucide-react';
import { getTrainerPhoto } from '../../utils/ui';
import { playClickSound } from '../../utils/sound';

export default function TrainerCard({ trainer, index = 0, gymName, onBook }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = getTrainerPhoto(trainer, index);
  const initials = String(trainer?.name || 'C')
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#17171A] transition-colors hover:border-[var(--accent)]">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#121214]">
        {!imgFailed ? (
          <img
            src={photo}
            alt={`${trainer.name}, ${trainer.speciality || 'Fitness Coach'}`}
            width={480}
            height={640}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="photo-mood h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center font-display text-6xl text-white/30"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, color-mix(in srgb, var(--accent) 26%, #17171A), #0A0A0B 80%)',
            }}
          >
            {initials}
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#17171A] to-transparent"
        />
        {trainer.experience && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-[#F4F4F5] backdrop-blur">
            <Award className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} strokeWidth={1.75} />
            {trainer.experience}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display-tight text-2xl text-[#F4F4F5]">{trainer.name}</h3>
        <p className="mt-1 text-sm font-medium" style={{ color: 'var(--accent)' }}>
          {trainer.speciality || 'Strength & Conditioning'}
        </p>
        {gymName && <p className="mt-1 text-xs text-[#9B9BA4]">{gymName}</p>}

        {onBook && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onBook(trainer);
            }}
            className="btn-outline mt-4 inline-flex w-full items-center justify-center gap-2 px-4 text-xs uppercase tracking-wider"
          >
            <CalendarCheck className="h-4 w-4" strokeWidth={1.75} />
            Book Session
          </button>
        )}
      </div>
    </div>
  );
}
