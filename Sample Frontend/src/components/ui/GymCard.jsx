import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, MapPin, Star } from 'lucide-react';
import { formatINR, getFacilityIcon, getGymCover } from '../../utils/ui';
import { playClickSound } from '../../utils/sound';

export default function GymCard({ gym, isFavourite = false, onToggleFavourite, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = getGymCover(gym);
  const accent = gym?.theme_color || '#10409C';

  const handleFavClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    playClickSound();
    onToggleFavourite?.(gym.id);
  };

  return (
    <Link
      to={`/gym/${gym.slug}`}
      onClick={() => playClickSound()}
      style={{ '--accent': accent }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-white/45 bg-white/80 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-white/75 hover:bg-white/90 hover:shadow-lg ${className}`}
    >
      {/* 16:10 photo header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#032568]">
        {!imgFailed ? (
          <img
            src={coverUrl}
            alt={`${gym.name} interior`}
            width={640}
            height={400}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: `radial-gradient(circle at 25% 25%, #1B51A2, #032568 85%)`,
            }}
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25"
        />

        {/* Top badges */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#0C0D10] shadow-sm backdrop-blur-md">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" strokeWidth={1.5} />
              {Number(gym.rating || 4.7).toFixed(1)}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-md ${
                gym.open_now
                  ? 'bg-emerald-500/90 text-white'
                  : 'bg-black/70 text-white/90'
              }`}
            >
              {gym.open_now ? 'Open now' : 'Closed'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleFavClick}
            aria-label={
              isFavourite ? `Remove ${gym.name} from favourites` : `Save ${gym.name} to favourites`
            }
            aria-pressed={isFavourite}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#0C0D10] shadow-sm backdrop-blur-md transition-colors hover:bg-white"
          >
            <Heart
              className="h-4 w-4"
              strokeWidth={1.8}
              fill={isFavourite ? '#032568' : 'none'}
              style={isFavourite ? { color: '#032568' } : undefined}
            />
          </button>
        </div>

        {/* Thin club color accent rule */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-[3px] w-16 transition-all duration-300 group-hover:w-full"
          style={{ backgroundColor: accent }}
        />
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-grotesk text-xl font-semibold tracking-tight text-[#0C0D10]">
          {gym.name}
        </h3>
        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#6B7280]">
          <MapPin className="h-4 w-4 shrink-0 text-[#123E98]" strokeWidth={1.6} />
          <span className="truncate">{gym.area}</span>
        </p>

        {/* 3 facility chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(gym.facilities || []).slice(0, 3).map((fac) => {
            const Icon = getFacilityIcon(fac.icon);
            return (
              <span
                key={fac.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F1F3] px-2.5 py-1 text-xs font-medium text-[#374151]"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#123E98]" strokeWidth={1.6} />
                <span className="max-w-[110px] truncate">{fac.name}</span>
              </span>
            );
          })}
        </div>

        {/* Footer price + CTA */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/[0.06] pt-4 mt-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B7280]">
              From
            </p>
            <p className="font-grotesk text-2xl font-semibold tracking-tight text-[#0C0D10]">
              {formatINR(gym.starting_price)}
              <span className="font-sans text-xs font-normal text-[#6B7280]">/mo</span>
            </p>
          </div>
          <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 text-xs font-semibold text-[#0C0D10] transition-colors group-hover:border-[#032568] group-hover:bg-[#032568] group-hover:text-white">
            View
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </span>
        </div>
      </div>
    </Link>
  );
}
