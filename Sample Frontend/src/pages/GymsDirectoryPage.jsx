import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Box,
  Car,
  Clock,
  Dumbbell,
  Filter,
  Flame,
  HeartPulse,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  Sparkles,
  Star,
  Tag,
  Timer,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import Navbar from '../components/ui/Navbar';
import MembershipCard from '../components/ui/MembershipCard';
import { getGyms } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';
import { setPageMeta } from '../utils/seo';

const ICON_MAP = {
  Activity,
  Car,
  Dumbbell,
  Flame,
  HeartPulse,
  Lock,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  Sparkles,
  Timer,
  Users,
  Wifi,
  Zap,
};

const PRICE_OPTIONS = [
  { label: 'Any price', value: '' },
  { label: 'Under Rs 900', value: '900' },
  { label: 'Under Rs 1200', value: '1200' },
  { label: 'Under Rs 1500', value: '1500' },
];

export default function GymsDirectoryPage() {
  const navigate = useNavigate();
  const setView = useAppStore((s) => s.setView);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);

  const [gyms, setGyms] = useState([]);
  const [featuredPassIndex, setFeaturedPassIndex] = useState(0);
  const [selectedCardPlan, setSelectedCardPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    setView('2d');
    setPageMeta({
      title: 'All Gyms Directory (2D) — GYMVERSE',
      description:
        'Browse all local fitness clubs in fast 2D mode. Filter by area, open status, and monthly membership price.',
    });
  }, [setView]);

  const loadGyms = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getGyms();
      setGyms(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Failed to load gyms directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGyms();
  }, []);

  const areas = useMemo(() => {
    const set = new Set(gyms.map((g) => g.area).filter(Boolean));
    return Array.from(set).sort();
  }, [gyms]);

  const filteredGyms = useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : null;

    return gyms.filter((gym) => {
      if (areaFilter && gym.area !== areaFilter) return false;
      if (openOnly && !gym.open_now) return false;
      if (maxP !== null && Number(gym.starting_price) > maxP) return false;

      if (q) {
        const haystack = [
          gym.name,
          gym.area,
          gym.tagline,
          gym.address,
          ...(gym.facilities || []).map((f) => f.name),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [gyms, search, areaFilter, openOnly, maxPrice]);

  const hasActiveFilters = Boolean(search || areaFilter || openOnly || maxPrice);

  const clearFilters = () => {
    playClickSound();
    setSearch('');
    setAreaFilter('');
    setOpenOnly(false);
    setMaxPrice('');
  };

  const handle3DLobby = () => {
    playClickSound();
    setView('3d');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900" style={{ '--gym': '#19E3FF' }}>
      <Navbar onSwitchTo3D={handle3DLobby} backToLobby />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Editorial Hero Showcase */}
        <section className="glass-panel relative overflow-hidden">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="relative z-10 flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Accessible 2D Directory
                </p>
                <h1 className="mt-4 font-display text-4xl tracking-wider text-slate-900 sm:text-6xl">
                  LOCAL FITNESS CLUBS
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  Compare transparent membership plans, training zones, coaches, and live schedules
                  across every neighborhood club—or step straight into any interactive 3D studio.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handle3DLobby}
                  className="gym-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs uppercase tracking-wider"
                >
                  <Box className="h-4 w-4" />
                  3D View Lobby
                </button>
                <a
                  href="#directory-grid"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-800 hover:bg-slate-50"
                >
                  Browse {gyms.length || 8} Clubs
                </a>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-3 border-t border-slate-200/80 pt-5">
                <div>
                  <p className="font-display text-2xl text-slate-900 sm:text-3xl">
                    {gyms.length || 8} Curated
                  </p>
                  <p className="text-[11px] font-medium text-slate-600">Partner Fitness Clubs</p>
                </div>
                <div>
                  <p className="font-display text-2xl text-slate-900 sm:text-3xl">3D &amp; 2D</p>
                  <p className="text-[11px] font-medium text-slate-600">Instant Studio Tours</p>
                </div>
                <div>
                  <p className="font-display text-2xl text-slate-900 sm:text-3xl">Free Trial</p>
                  <p className="text-[11px] font-medium text-slate-600">1-Tap Direct Booking</p>
                </div>
              </div>
            </div>

            <div className="relative min-h-[240px] overflow-hidden bg-slate-900 lg:col-span-5">
              <img
                src="/images/hero-studio.jpg"
                alt="Sunlit architectural gym floor inside GYMVERSE"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/15 to-transparent lg:bg-gradient-to-r lg:from-white/30 lg:via-transparent lg:to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-sky-700">
                    Architectural Spotlight
                  </p>
                  <p className="text-xs font-semibold text-slate-900">
                    Walk the 3D Corridor or Compare in 2D
                  </p>
                </div>
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-bold text-white">
                  Rs 699+
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Membership Card Spotlight */}
        {gyms.length > 0 && (
          <section
            aria-label="Digital membership card preview"
            className="glass-panel mt-6 grid items-center gap-6 p-5 lg:grid-cols-12 lg:p-6"
          >
            <div className="space-y-3 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                Digital All-Access Pass
              </p>
              <h2 className="font-display text-3xl tracking-wide text-slate-900">
                CLAIM YOUR GYMVERSE CARD
              </h2>
              <p className="text-sm text-slate-600">
                Preview any club&apos;s holographic membership pass, compare Monthly, Quarterly, or
                Yearly tiers, and activate a free trial at reception.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {gyms.slice(0, 4).map((g, idx) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setFeaturedPassIndex(idx);
                      setSelectedCardPlan(null);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      featuredPassIndex === idx
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-100 text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7">
              <MembershipCard
                gym={gyms[featuredPassIndex] || gyms[0]}
                selectedPlan={selectedCardPlan}
                plans={(gyms[featuredPassIndex] || gyms[0])?.plans || []}
                onSelectPlan={setSelectedCardPlan}
                onClaim={() => openMembershipModal((gyms[featuredPassIndex] || gyms[0])?.slug)}
                theme="light"
              />
            </div>
          </section>
        )}

        {/* Filters bar */}
        <section
          aria-label="Filter gyms"
          className="glass-panel mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-center"
        >
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="gym-search" className="sr-only">
              Search gyms by name, area, or facility
            </label>
            <input
              id="gym-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, area, or equipment..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="area-filter" className="sr-only">
              Filter by area
            </label>
            <select
              id="area-filter"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            >
              <option value="">All Areas</option>
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="price-filter" className="sr-only">
              Filter by maximum starting price
            </label>
            <select
              id="price-filter"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            >
              {PRICE_OPTIONS.map((opt) => (
                <option key={opt.value || 'any'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 lg:col-span-2 lg:justify-end">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setOpenOnly((v) => !v);
              }}
              aria-pressed={openOnly}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors lg:flex-initial ${
                openOnly
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:text-slate-900'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Open now
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label="Clear all filters"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-xs text-slate-700 hover:text-slate-900"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </section>

        {/* Results status */}
        {!loading && !error && (
          <div className="mt-5 flex items-center justify-between text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5" />
              Showing <strong className="text-slate-900">{filteredGyms.length}</strong> of {gyms.length}{' '}
              gyms
            </span>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-200/60"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="glass-panel mt-8 p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={loadGyms}
              className="gym-btn mt-4 rounded-xl px-5 py-2 text-xs uppercase tracking-wider"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredGyms.length === 0 && (
          <div className="glass-panel mt-8 p-10 text-center">
            <Dumbbell className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 font-display text-2xl tracking-wide text-slate-900">
              NO MATCHING GYMS
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Try widening your search query, area, or price filter.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="gym-btn mt-5 rounded-xl px-5 py-2.5 text-xs uppercase tracking-wider"
            >
              Show All Gyms
            </button>
          </div>
        )}

        {/* Gym Grid */}
        {!loading && !error && filteredGyms.length > 0 && (
          <section
            id="directory-grid"
            aria-label="Gyms list"
            className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredGyms.map((gym) => {
              const topFacilities = (gym.facilities || []).slice(0, 3);
              const activeOffer = (gym.offers || [])[0];
              const gymInk = `color-mix(in srgb, ${gym.theme_color || '#FF3B3B'} 68%, #0F172A)`;
              const cardCover =
                gym.cover_image ||
                gym.gallery?.find((g) => g.type === 'photo')?.url ||
                '/images/hero-studio.jpg';
              return (
                <article
                  key={gym.id}
                  style={{ '--gym': gym.theme_color || '#FF3B3B' }}
                  className="glass-panel group relative flex flex-col justify-between overflow-hidden transition-transform duration-200 hover:-translate-y-1"
                >
                  {/* 16:10 Image Header */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                    <img
                      src={cardCover}
                      alt={`${gym.name} training floor`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"
                    />
                    {/* Top club color accent bar */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1"
                      style={{
                        backgroundColor: 'var(--gym)',
                        boxShadow: '0 0 18px var(--gym)',
                      }}
                    />
                    {/* Floating pills */}
                    <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                          gym.open_now
                            ? 'border-emerald-300/60 bg-white/95 text-emerald-800'
                            : 'border-slate-300/60 bg-white/95 text-slate-700'
                        }`}
                      >
                        {gym.open_now ? 'Open now' : 'Closed'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-amber-700 backdrop-blur-md">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        {gym.rating}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {gym.logo_url ? (
                          <img
                            src={gym.logo_url}
                            alt={`${gym.name} logo`}
                            className="h-10 w-10 shrink-0 rounded-xl border border-white/25 bg-slate-900 object-cover shadow-md"
                          />
                        ) : (
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-slate-900/90 font-display text-lg"
                            style={{ color: gym.theme_color || '#FF3B3B' }}
                          >
                            {gym.name?.slice(0, 2)}
                          </div>
                        )}
                        <div>
                          <h2 className="font-display text-2xl leading-none tracking-wide text-white drop-shadow">
                            <Link
                              to={`/gym/${gym.slug}?view=2d`}
                              onClick={playClickSound}
                              className="hover:underline focus:outline-none focus-visible:underline"
                            >
                              {gym.name}
                            </Link>
                          </h2>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-white/90">
                            <MapPin className="h-3 w-3" style={{ color: gym.theme_color }} />
                            {gym.area}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{gym.tagline}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {gym.about}
                      </p>

                      {/* Facilities */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {topFacilities.map((fac) => {
                          const Icon = ICON_MAP[fac.icon] || Dumbbell;
                          return (
                            <span
                              key={fac.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700"
                            >
                              <Icon className="h-3 w-3" style={{ color: gymInk }} />
                              {fac.name}
                            </span>
                          );
                        })}
                      </div>

                      {activeOffer && (
                        <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-800">
                          <Tag className="h-3 w-3" style={{ color: gymInk }} />
                          <span>
                            {activeOffer.title}:{' '}
                            <strong style={{ color: gymInk }}>{activeOffer.discount}</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 border-t border-slate-200 pt-4">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-slate-600">Memberships from</span>
                        <span className="text-base font-bold text-slate-900">
                          Rs {gym.starting_price}
                          <span className="text-xs font-normal text-slate-600">/mo</span>
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        <Link
                          to={`/gym/${gym.slug}?view=2d`}
                          onClick={playClickSound}
                          className="gym-btn inline-flex items-center justify-center rounded-xl px-3 py-2.5 text-center text-xs uppercase tracking-wider"
                        >
                          Explore 2D
                        </Link>
                        <Link
                          to={`/gym/${gym.slug}`}
                          onClick={() => {
                            playClickSound();
                            setView('3d');
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-800 transition-colors hover:bg-slate-50"
                        >
                          <Box className="h-3.5 w-3.5" style={{ color: gymInk }} />
                          3D Room
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
