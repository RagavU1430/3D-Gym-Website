import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import GymCard from '../components/ui/GymCard';
import GymShowcaseReel from '../components/ui/GymShowcaseReel';
import ModalSheet from '../components/ui/ModalSheet';
import EnquiryForm from '../components/ui/EnquiryForm';
import { GymCardSkeleton } from '../components/ui/Skeleton';
import { getGyms } from '../services/api';
import { prefersReducedMotion } from '../utils/device';
import { setPageMeta } from '../utils/seo';
import { formatINR, readFavourites, toggleFavouriteId } from '../utils/ui';

export default function GymsDirectoryPage({ onToast }) {
  const [searchParams] = useSearchParams();
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favourites, setFavourites] = useState(() => readFavourites());

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [openOnly, setOpenOnly] = useState(searchParams.get('open') === '1');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('max')) || 2000);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [sortBy, setSortBy] = useState('rating');
  const [viewMode, setViewMode] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [trialOpen, setTrialOpen] = useState(false);

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const tryPlay = () => {
      if (prefersReducedMotion() || document.hidden) return;
      video.muted = true;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    if (prefersReducedMotion()) {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek error before metadata loads
      }
      return undefined;
    }

    tryPlay();

    const onVisibility = () => {
      if (document.hidden) video.pause();
      else tryPlay();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const scrollToGymsList = () => {
    const el = document.getElementById('gyms-list');
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    setPageMeta({
      title: 'All Gyms Directory — GYMVERSE',
      description:
        'Filter local unisex fitness clubs by area, price range, facilities, open hours, and rating.',
    });
    let cancelled = false;
    getGyms()
      .then((data) => {
        if (!cancelled) setGyms(Array.isArray(data) ? data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const areas = useMemo(
    () => Array.from(new Set(gyms.map((g) => g.area).filter(Boolean))).sort(),
    [gyms]
  );

  const allFacilities = useMemo(() => {
    const map = new Map();
    gyms.forEach((g) =>
      (g.facilities || []).forEach((f) => {
        if (f.name) map.set(f.name, f.name);
      })
    );
    return Array.from(map.values()).slice(0, 12);
  }, [gyms]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = gyms.filter((g) => {
      if (area && g.area !== area) return false;
      if (openOnly && !g.open_now) return false;
      if (Number(g.starting_price) > maxPrice) return false;
      if (selectedFacilities.length > 0) {
        const names = (g.facilities || []).map((f) => f.name.toLowerCase());
        const ok = selectedFacilities.every((sf) => names.includes(sf.toLowerCase()));
        if (!ok) return false;
      }
      if (q) {
        const blob = [
          g.name,
          g.area,
          g.tagline,
          g.address,
          ...(g.facilities || []).map((f) => f.name),
          ...(g.classes || []).map((c) => c.name),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'price_asc') return Number(a.starting_price) - Number(b.starting_price);
      if (sortBy === 'price_desc') return Number(b.starting_price) - Number(a.starting_price);
      return Number(b.rating || 0) - Number(a.rating || 0);
    });
  }, [gyms, query, area, openOnly, maxPrice, selectedFacilities, sortBy]);

  const toggleFacility = (name) => {
    setSelectedFacilities((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setArea('');
    setOpenOnly(false);
    setMaxPrice(2000);
    setSelectedFacilities([]);
    setSortBy('rating');
  };

  const activeFilterCount =
    (area ? 1 : 0) + (openOnly ? 1 : 0) + (maxPrice < 2000 ? 1 : 0) + selectedFacilities.length;

  const handleToggleFav = (id) => {
    const res = toggleFavouriteId(id);
    setFavourites(res.list);
    onToast?.(res.added ? 'Saved to favourites' : 'Removed from favourites');
  };

  const FilterControls = (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="dir-area"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#6B7280]"
        >
          Area
        </label>
        <select
          id="dir-area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-black/10 bg-[#F8F9FB] px-3.5 text-sm text-[#0C0D10] focus:border-[#032568] focus:outline-none"
        >
          <option value="">All areas</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-[#6B7280]">Max Price / mo</span>
          <span className="font-semibold text-[#032568]">{formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={600}
          max={2000}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum monthly price"
          className="w-full accent-[#032568]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-[#6B7280]">
          <span>Rs 600</span>
          <span>Rs 2,000+</span>
        </div>
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-black/10 bg-[#F8F9FB] px-3.5">
        <span className="text-sm font-medium text-[#0C0D10]">Open now only</span>
        <input
          type="checkbox"
          checked={openOnly}
          onChange={(e) => setOpenOnly(e.target.checked)}
          className="h-5 w-5 accent-[#032568]"
        />
      </label>

      {allFacilities.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            Facilities
          </p>
          <div className="flex flex-wrap gap-2">
            {allFacilities.map((name) => {
              const active = selectedFacilities.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleFacility(name)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#032568] bg-[#032568] text-white'
                      : 'border-black/10 bg-[#F8F9FB] text-[#374151] hover:border-[#032568]'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="dir-sort"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#6B7280]"
        >
          Sort By
        </label>
        <select
          id="dir-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-black/10 bg-[#F8F9FB] px-3.5 text-sm text-[#0C0D10] focus:border-[#032568] focus:outline-none"
        >
          <option value="rating">Highest Rated</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="btn-volta-outline-dark w-full text-sm"
      >
        Reset all filters
      </button>
    </div>
  );

  return (
    <div
      className="min-h-[100svh] bg-[#F1F1F3] text-[#0C0D10]"
      style={{ '--accent': '#10409C', '--accent-secondary': '#032568' }}
    >
      <Navbar transparentOverHero onOpenTrial={() => setTrialOpen(true)} />

      {/* FIXED BACKGROUND VIDEO LAYER (stays pinned behind hero while gyms list scrolls over) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#032568]" aria-hidden="true">
        <video
          ref={videoRef}
          src="/assets/girl-vid.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#021844]/72 via-[#0A2D75]/44 to-[#021844]/84" />
      </div>

      {/* FULL-SCREEN VIDEO HERO (90vh) */}
      <section
        ref={heroRef}
        className="relative z-10 flex h-[90vh] min-h-[540px] w-full flex-col items-center justify-center overflow-hidden px-4 text-center text-white sm:px-6 lg:px-8"
        aria-label="Find your gym hero"
      >

        <div className="relative z-10 mx-auto max-w-5xl">
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="font-volta-display text-white"
            style={{ fontSize: 'clamp(3.25rem, 11vw, 9.5rem)', lineHeight: 0.94 }}
          >
            FIND YOUR GYM
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-5 max-w-xl text-base text-white/85 sm:text-lg"
          >
            Explore all our gyms near you and start building today.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={scrollToGymsList}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/35 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
            >
              Browse Gyms
            </button>
            <button
              type="button"
              onClick={() => setTrialOpen(true)}
              className="btn-volta-white inline-flex min-h-[48px] items-center justify-center px-7 text-sm"
            >
              Free Trial
            </button>
          </motion.div>
        </div>

        {/* Scroll-down arrow */}
        <button
          type="button"
          onClick={scrollToGymsList}
          aria-label="Scroll down to gyms list"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-white/25 bg-white/10 p-2.5 text-white/90 backdrop-blur transition-colors hover:bg-white/20"
        >
          <ChevronDown className="h-5 w-5 animate-bounce" strokeWidth={1.8} />
        </button>
      </section>

      {/* Translucent deep-cobalt frosted sheet (feathered top edge removes any hard blur line) */}
      <div
        className="relative z-10 -mt-24 pt-24 text-white"
        style={{
          background:
            'linear-gradient(to bottom, rgba(3,27,74,0) 0%, rgba(3,27,74,0.68) 120px, rgba(3,27,74,0.72) 100%)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 110px, black 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 110px, black 100%)',
        }}
      >
      <main
        id="gyms-list"
        className="mx-auto max-w-7xl scroll-mt-16 px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-16"
      >
        {/* Page Heading */}
        <header className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#93C5FD]">
            Directory
          </p>
          <h1
            className="font-grotesk mt-1 font-normal tracking-tight text-white"
            style={{ fontSize: 'clamp(2.4rem, 6vw, 4.2rem)', lineHeight: 1.05 }}
          >
            All <span className="text-white/60">Gyms</span>
          </h1>
        </header>

        {/* Spotlight Reel (shown when no filters/search are active) */}
        {!loading && gyms.length > 0 && !query.trim() && activeFilterCount === 0 && (
          <section
            className="-mx-4 mb-8 overflow-x-clip sm:-mx-6 lg:-mx-8"
            aria-label="Spotlight clubs"
          >
            <GymShowcaseReel gyms={gyms} variant="compact" durationSeconds={36} />
          </section>
        )}

        {/* Sticky Search + Pill Controls Bar */}
        <div className="sticky top-16 z-20 -mx-4 mb-6 border-y border-white/30 bg-white/80 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:rounded-[24px] lg:border lg:px-4 lg:shadow-sm">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search gyms, areas, classes..."
                aria-label="Search gyms"
                className="min-h-[44px] w-full rounded-full border border-black/10 bg-[#F1F1F3] pl-10 pr-4 text-sm text-[#0C0D10] placeholder:text-[#6B7280] focus:border-[#032568] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="btn-volta-outline-dark inline-flex items-center gap-2 px-4 text-sm lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#032568] px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="flex items-center rounded-full border border-black/10 bg-[#F1F1F3] p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                  viewMode === 'grid' ? 'bg-[#032568] text-white' : 'text-[#525866]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                aria-label="Map view"
                aria-pressed={viewMode === 'map'}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                  viewMode === 'map' ? 'bg-[#032568] text-white' : 'text-[#525866]'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>

          <div className="no-scrollbar mt-3 flex items-center justify-between gap-3 overflow-x-auto pb-0.5 text-xs">
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setOpenOnly((v) => !v)}
                aria-pressed={openOnly}
                className={`min-h-[34px] rounded-full border px-3 font-medium transition-colors ${
                  openOnly
                    ? 'border-[#032568] bg-[#032568] text-white'
                    : 'border-black/10 bg-[#F1F1F3] text-[#374151] hover:border-[#032568]'
                }`}
              >
                Open now
              </button>
              <button
                type="button"
                onClick={() => setMaxPrice((v) => (v === 1500 ? 2000 : 1500))}
                aria-pressed={maxPrice === 1500}
                className={`min-h-[34px] rounded-full border px-3 font-medium transition-colors ${
                  maxPrice === 1500
                    ? 'border-[#032568] bg-[#032568] text-white'
                    : 'border-black/10 bg-[#F1F1F3] text-[#374151] hover:border-[#032568]'
                }`}
              >
                Under Rs 1,500
              </button>
              <span className="hidden text-[#6B7280] sm:inline">
                · {loading ? 'Loading...' : `${filtered.length} club${filtered.length === 1 ? '' : 's'}`}
              </span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#032568] px-1.5 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </div>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#123E98] hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-[24px] border border-white/45 bg-white/80 p-5 shadow-sm backdrop-blur-md">
              <h2 className="mb-4 font-grotesk text-xl font-semibold text-[#0C0D10]">Filters</h2>
              {FilterControls}
            </div>
          </aside>

          {/* Results Area */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {[1, 2, 3, 4].map((k) => (
                  <GymCardSkeleton key={k} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-[24px] border border-white/45 bg-white/80 px-6 py-16 text-center shadow-sm backdrop-blur-md">
                <h2 className="font-grotesk text-2xl font-semibold text-[#0C0D10]">
                  No gyms match
                </h2>
                <p className="mt-2 text-sm text-[#6B7280]">
                  Try widening your price slider or clearing a facility filter.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#032568] px-6 text-sm font-semibold text-white hover:bg-[#123E98]"
                >
                  Reset Filters
                </button>
              </div>
            ) : viewMode === 'map' ? (
              <div className="rounded-[24px] border border-white/45 bg-white/80 p-6 shadow-sm backdrop-blur-md">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-grotesk text-xl font-semibold text-[#0C0D10]">Map Preview</h2>
                  <span className="rounded-full bg-[#F1F1F3] px-3 py-1 text-xs font-medium text-[#6B7280]">
                    Location overview
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {filtered.map((g) => (
                    <Link
                      key={g.id}
                      to={`/gym/${g.slug}`}
                      className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#F8F9FB] p-3.5 transition-colors hover:border-[#032568]"
                    >
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: g.theme_color || '#032568' }}
                      >
                        <MapPin className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-grotesk text-base font-semibold text-[#0C0D10]">
                          {g.name}
                        </p>
                        <p className="truncate text-xs text-[#6B7280]">
                          {g.area} · {g.lat?.toFixed(3)}, {g.lng?.toFixed(3)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#032568]">
                        {formatINR(g.starting_price)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {filtered.map((gym) => (
                  <GymCard
                    key={gym.id}
                    gym={gym}
                    isFavourite={favourites.includes(gym.id)}
                    onToggleFavourite={handleToggleFav}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      </div>

      {/* Mobile Filters Bottom Sheet */}
      <ModalSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter Gyms"
        subtitle={`${filtered.length} matching club${filtered.length === 1 ? '' : 's'}`}
      >
        {FilterControls}
        <button
          type="button"
          onClick={() => setFiltersOpen(false)}
          className="mt-4 min-h-[46px] w-full rounded-full bg-[#032568] text-sm font-semibold text-white"
        >
          Show {filtered.length} Results
        </button>
      </ModalSheet>

      {/* Free Trial Modal */}
      <ModalSheet
        open={trialOpen}
        onClose={() => setTrialOpen(false)}
        title="Book a Free Trial"
        subtitle="Pick a club and claim a 7-day pass with zero commitment."
      >
        <EnquiryForm
          gymId={gyms[0]?.id || 'iron-forge'}
          gymName={gyms[0]?.name || 'GYMVERSE Partner Club'}
          plans={gyms[0]?.plans || []}
          prefillPlan="Free Trial"
          onSuccess={() => {
            onToast?.('Trial pass request submitted!');
            window.setTimeout(() => setTrialOpen(false), 1200);
          }}
        />
      </ModalSheet>
    </div>
  );
}
