import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
  MapPin,
  Star,
} from 'lucide-react';
import { prefersReducedMotion } from '../../utils/device';
import { playClickSound } from '../../utils/sound';
import { formatINR, getFacilityIcon, getGymCover } from '../../utils/ui';

function ShowcasePosterCard({
  gym,
  index,
  isFavourite,
  onToggleFavourite,
  compact = false,
  isDuplicate = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = getGymCover(gym);
  const accent = gym?.theme_color || '#C6FF3D';
  const orderLabel = String((index % 99) + 1).padStart(2, '0');

  const handleFavClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    playClickSound();
    onToggleFavourite?.(gym.id);
  };

  if (compact) {
    return (
      <Link
        to={`/gym/${gym.slug}`}
        tabIndex={isDuplicate ? -1 : undefined}
        aria-hidden={isDuplicate ? 'true' : undefined}
        onClick={() => playClickSound()}
        style={{ '--accent': accent }}
        className="group relative block aspect-[16/10] w-[265px] shrink-0 snap-start overflow-hidden rounded-[18px] border border-white/10 bg-[#17171A] transition-colors duration-300 hover:border-[var(--accent)] sm:w-[290px]"
      >
        {!imgFailed ? (
          <img
            src={coverUrl}
            alt={isDuplicate ? '' : `${gym.name} interior`}
            width={480}
            height={300}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="photo-mood h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: `radial-gradient(circle at 25% 25%, color-mix(in srgb, ${accent} 34%, #17171A), #0A0A0B 82%)`,
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/95 via-[#0A0A0B]/35 to-black/25"
        />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-[#F4F4F5] backdrop-blur-md">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" strokeWidth={1.5} />
            {Number(gym.rating || 4.7).toFixed(1)}
          </span>
          <span
            className="h-2.5 w-2.5 rounded-full shadow-[0_0_12px_var(--accent)]"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-display-tight truncate text-2xl tracking-wide text-[#F4F4F5]">
            {gym.name}
          </p>
          <div className="mt-1 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1 text-[#9B9BA4]">
              <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
              <span className="truncate">{gym.area}</span>
            </span>
            <span className="shrink-0 font-bold text-[#F4F4F5]">
              {formatINR(gym.starting_price)}
              <span className="font-normal text-[#9B9BA4]">/mo</span>
            </span>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-[3px] w-12 transition-all duration-300 group-hover:w-full"
          style={{ backgroundColor: accent }}
        />
      </Link>
    );
  }

  return (
    <Link
      to={`/gym/${gym.slug}`}
      tabIndex={isDuplicate ? -1 : undefined}
      aria-hidden={isDuplicate ? 'true' : undefined}
      onClick={() => playClickSound()}
      style={{ '--accent': accent }}
      className="group relative flex aspect-[4/5] w-[78vw] max-w-[310px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[24px] border border-white/10 bg-[#181C22] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-[var(--accent)] sm:w-[330px] sm:max-w-none lg:w-[360px]"
    >
      {/* Full-bleed campaign image */}
      {!imgFailed ? (
        <img
          src={coverUrl}
          alt={isDuplicate ? '' : `${gym.name} interior`}
          width={640}
          height={800}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="photo-mood absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <div
          className="absolute inset-0 h-full w-full"
          style={{
            background: `radial-gradient(circle at 25% 20%, color-mix(in srgb, ${accent} 36%, #17171A), #0A0A0B 82%)`,
          }}
        />
      )}

      {/* Editorial dark vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/35 to-[#0A0A0B]/60"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at 50% 100%, color-mix(in srgb, ${accent} 22%, transparent), transparent 60%)`,
        }}
      />

      {/* Top metadata row */}
      <div className="relative z-10 flex items-start justify-between gap-2 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-xs font-semibold text-[#F4F4F5] backdrop-blur-md"
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" strokeWidth={1.5} />
            {Number(gym.rating || 4.7).toFixed(1)}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-md ${
              gym.open_now
                ? 'border border-emerald-400/35 bg-emerald-500/20 text-emerald-300'
                : 'border border-white/15 bg-black/70 text-[#9B9BA4]'
            }`}
          >
            {gym.open_now ? 'Open now' : 'Closed'}
          </span>
        </div>

        {onToggleFavourite && !isDuplicate && (
          <button
            type="button"
            onClick={handleFavClick}
            aria-label={
              isFavourite ? `Remove ${gym.name} from favourites` : `Save ${gym.name} to favourites`
            }
            aria-pressed={isFavourite}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/65 text-[#F4F4F5] backdrop-blur-md transition-colors hover:border-[var(--accent)]"
          >
            <Heart
              className="h-4 w-4"
              strokeWidth={1.75}
              fill={isFavourite ? accent : 'none'}
              style={isFavourite ? { color: accent } : undefined}
            />
          </button>
        )}
      </div>

      {/* Bottom editorial overlay */}
      <div className="relative z-10 p-5 sm:p-6">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className="font-display text-lg tracking-wider"
            style={{ color: accent }}
          >
            {orderLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-[#F4F4F5]/90 backdrop-blur-md">
            <MapPin className="h-3 w-3 shrink-0" style={{ color: accent }} />
            <span className="max-w-[130px] truncate">{gym.area}</span>
          </span>
        </div>

        <h3 className="font-display-tight text-[2rem] leading-[0.95] text-[#F4F4F5] sm:text-[2.35rem]">
          {gym.name}
        </h3>

        {gym.tagline && (
          <p className="mt-2 line-clamp-2 text-sm text-[#F4F4F5]/75">{gym.tagline}</p>
        )}

        {/* Facility icons strip */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(gym.facilities || []).slice(0, 2).map((fac) => {
            const Icon = getFacilityIcon(fac.icon);
            return (
              <span
                key={fac.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-[#F4F4F5]/90 backdrop-blur-md"
              >
                <Icon className="h-3 w-3 shrink-0" strokeWidth={1.6} style={{ color: accent }} />
                <span className="max-w-[96px] truncate">{fac.name}</span>
              </span>
            );
          })}
        </div>

        {/* Footer price + CTA pill */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B9BA4]">
              Starting from
            </p>
            <p className="font-display text-2xl tracking-wide text-[#F4F4F5]">
              {formatINR(gym.starting_price)}
              <span className="font-sans text-xs font-medium text-[#9B9BA4]">/mo</span>
            </p>
          </div>

          <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-4 text-xs font-bold uppercase tracking-wider text-[#F4F4F5] backdrop-blur-md transition-all duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[#0A0A0B]">
            Explore
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>

      {/* Bottom club color accent bar */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-0 z-20 h-[4px] w-16 transition-all duration-500 group-hover:w-full"
        style={{ backgroundColor: accent }}
      />
    </Link>
  );
}

export default function GymShowcaseReel({
  gyms = [],
  favourites = [],
  onToggleFavourite,
  variant = 'feature',
  durationSeconds,
}) {
  const scrollRef = useRef(null);
  const reducedMotion = prefersReducedMotion();
  const compact = variant === 'compact';

  if (!gyms.length) return null;

  const trackDuration = `${durationSeconds || (compact ? 38 : 48)}s`;

  const scrollByAmount = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = compact ? 300 : 340;
    el.scrollBy({ left: dir * step, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="w-full">
      {/* Desktop: seamless auto-scrolling editorial reel */}
      {!reducedMotion && (
        <div
          className="showcase-reel-wrapper hidden md:block"
          aria-label="Scrolling showcase of partner gyms"
        >
          <div className="reel-edge-fade overflow-hidden py-2">
            <div
              className="animate-showcase-reel gap-5 pr-5 lg:gap-6 lg:pr-6"
              style={{ '--reel-duration': trackDuration }}
            >
              {gyms.map((gym, idx) => (
                <ShowcasePosterCard
                  key={`primary-${gym.id}`}
                  gym={gym}
                  index={idx}
                  compact={compact}
                  isFavourite={favourites.includes(gym.id)}
                  onToggleFavourite={onToggleFavourite}
                />
              ))}
              {gyms.map((gym, idx) => (
                <ShowcasePosterCard
                  key={`dup-${gym.id}`}
                  gym={gym}
                  index={idx}
                  compact={compact}
                  isDuplicate
                />
              ))}
            </div>
          </div>

          <div className="mx-auto mt-3 flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/75">
              Hover any club to pause · {gyms.length} partner arenas
            </p>
          </div>
        </div>
      )}

      {/* Mobile (always) + Desktop fallback when prefers-reduced-motion is enabled */}
      <div className={reducedMotion ? 'block' : 'md:hidden'}>
        <div
          ref={scrollRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8"
        >
          {gyms.map((gym, idx) => (
            <ShowcasePosterCard
              key={gym.id}
              gym={gym}
              index={idx}
              compact={compact}
              isFavourite={favourites.includes(gym.id)}
              onToggleFavourite={onToggleFavourite}
            />
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.16em] text-white/75">
            Swipe to explore · {gyms.length} gyms
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Scroll gyms left"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/15 bg-white text-[#0C0D10] hover:border-[#0C0D10]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Scroll gyms right"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0C0D10] text-white hover:bg-[#032568]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
