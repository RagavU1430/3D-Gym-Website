import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  Search,
} from 'lucide-react';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import GymShowcaseReel from '../components/ui/GymShowcaseReel';
import ModalSheet from '../components/ui/ModalSheet';
import EnquiryForm from '../components/ui/EnquiryForm';
import GPayModal from '../components/ui/GPayModal';
import { GymCardSkeleton } from '../components/ui/Skeleton';
import { APP_CONFIG } from '../config';
import { getGyms } from '../services/api';
import { prefersReducedMotion } from '../utils/device';
import { setPageMeta } from '../utils/seo';
import {
  formatINR,
  getTrainerPhoto,
  readFavourites,
  toggleFavouriteId,
} from '../utils/ui';

const GOALS = ['Strength', 'Weight loss', 'Muscle gain', 'Mobility', 'Cardio'];

const PHILOSOPHY = [
  {
    num: '01',
    title: 'Coached, not crowded',
    desc: 'Every partner club is vetted for floor space, clean unisex facilities, and attentive coaching.',
  },
  {
    num: '02',
    title: 'Progress you can see',
    desc: 'Compare exact monthly rates, live class schedules, and real coaches before you step inside.',
  },
  {
    num: '03',
    title: 'Open when you are',
    desc: 'Early lifts at 5 AM or late conditioning past 10 PM—pick clubs that fit your routine.',
  },
];

const MEMBERSHIP_TIERS = [
  {
    id: 'volta-basic',
    name: 'Basic',
    monthly: 999,
    yearlyMonthly: 799,
    duration_months: 1,
    subtitle: 'Per month, cancel anytime',
    features: [
      'Gym floor 5am–11pm',
      'Clean unisex lockers & showers',
      'One intro session with a coach',
    ],
    cta: 'Choose Basic',
    featured: false,
  },
  {
    id: 'volta-pro',
    name: 'Pro',
    monthly: 1499,
    yearlyMonthly: 1199,
    duration_months: 1,
    subtitle: 'Per month, cancel anytime',
    features: [
      '24/7 access across partner clubs',
      'Unlimited group classes',
      'Monthly body-composition scan',
      'Recovery lounge twice a week',
    ],
    cta: 'Choose Pro',
    featured: true,
  },
  {
    id: 'volta-elite',
    name: 'Elite',
    monthly: 2999,
    yearlyMonthly: 2399,
    duration_months: 1,
    subtitle: 'Per month, cancel anytime',
    features: [
      'Everything in Pro',
      'Four personal training sessions / mo',
      'Custom nutrition plan',
      'Unlimited recovery lounge access',
    ],
    cta: 'Choose Elite',
    featured: false,
  },
];

export default function HomePage({ onToast }) {
  const navigate = useNavigate();
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favourites, setFavourites] = useState(() => readFavourites());

  // Finder state
  const [area, setArea] = useState('');
  const [goal, setGoal] = useState('');

  // Coaches carousel state
  const [coachIdx, setCoachIdx] = useState(0);
  const [coachDir, setCoachDir] = useState(1);

  // Membership billing toggle
  const [billing, setBilling] = useState('monthly'); // 'monthly' | 'yearly'

  // Free pass email CTA state
  const [ctaEmail, setCtaEmail] = useState('');
  const [ctaDone, setCtaDone] = useState(false);

  // Modals
  const [trialOpen, setTrialOpen] = useState(false);
  const [payPlan, setPayPlan] = useState(null);

  // Full-screen hero background video (smooth fade-in once ready, zero stale-frame flash)
  const heroRef = useRef(null);
  const heroVideoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = heroVideoRef.current;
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
        // Ignore seek errors before metadata loads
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

  useEffect(() => {
    setPageMeta({
      title: 'GYMVERSE — Build Faster. Train Together.',
      description:
        'A unisex multi-gym platform built for real progress. Explore clubs, skilled coaches, live schedules, transparent pricing, and instant GPay passes.',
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

  const coachesList = useMemo(() => {
    const list = [];
    gyms.forEach((g) => {
      (g.trainers || []).slice(0, 1).forEach((t) => {
        list.push({
          ...t,
          gymName: g.name,
          gymSlug: g.slug,
        });
      });
    });
    return list.slice(0, 6);
  }, [gyms]);

  const activeCoach = coachesList[coachIdx % Math.max(1, coachesList.length)] || null;

  const scheduleRows = useMemo(() => {
    const rows = [];
    const fallbackSpots = [2, 7, 3, 8, 4];
    gyms.forEach((g) => {
      (g.classes || []).slice(0, 1).forEach((c) => {
        const coach = (g.trainers || []).find((t) => t.id === c.trainer_id);
        rows.push({
          id: `${g.id}-${c.id}`,
          time: c.time || '07:30 AM',
          name: c.name,
          meta: `${c.day || 'Mon'} · 60 min`,
          coach: coach?.name || 'Floor Coach',
          gymName: g.name,
          gymSlug: g.slug,
          spots: fallbackSpots[rows.length % fallbackSpots.length],
        });
      });
    });
    return rows.slice(0, 5);
  }, [gyms]);

  const handleToggleFav = (id) => {
    const res = toggleFavouriteId(id);
    setFavourites(res.list);
    onToast?.(res.added ? 'Saved to favourites' : 'Removed from favourites');
  };

  const handleFinderSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (area) params.set('area', area);
    if (goal) params.set('q', goal);
    navigate(`/gyms${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      navigate('/gyms');
      return;
    }
    onToast?.('Finding clubs near you...');
    navigator.geolocation.getCurrentPosition(
      () => navigate('/gyms'),
      () => navigate('/gyms'),
      { timeout: 3000 }
    );
  };

  const handleSelectTier = (tier) => {
    const price = billing === 'yearly' ? tier.yearlyMonthly * 12 : tier.monthly;
    const months = billing === 'yearly' ? 12 : 1;
    setPayPlan({
      id: tier.id,
      name: `${tier.name} (${billing === 'yearly' ? 'Yearly -20%' : 'Monthly'})`,
      price,
      duration_months: months,
    });
  };

  const handleCtaSubmit = (e) => {
    e.preventDefault();
    if (!ctaEmail.trim() || !ctaEmail.includes('@')) {
      onToast?.('Please enter a valid email address');
      return;
    }
    setCtaDone(true);
    onToast?.('Free 7-day pass reserved! Check your email.');
  };

  return (
    <div
      className="min-h-[100svh] bg-[#F1F1F3] text-[#0C0D10]"
      style={{ '--accent': '#10409C', '--accent-secondary': '#032568' }}
    >
      <Navbar transparentOverHero onOpenTrial={() => setTrialOpen(true)} />

      <main id="main-content">
        {/* FIXED BACKGROUND VIDEO LAYER (stays pinned behind hero while content scrolls over) */}
        <div className="volta-hero-bg pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <video
            ref={heroVideoRef}
            src="/assets/3d-vid.mp4"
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
          <div className="absolute inset-0 bg-gradient-to-b from-[#032568]/72 via-[#0A2D75]/44 to-[#032568]/82" />
        </div>

        {/* 1. VOLTA FULL-BLEED ROYAL-COBALT HERO */}
        <section
          ref={heroRef}
          className="relative z-10 flex min-h-[100svh] flex-col justify-between overflow-hidden px-4 pb-8 pt-24 text-white sm:px-6 lg:px-8 lg:pb-10"
        >

          {/* Top micro-annotations */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between text-[11px] font-medium uppercase tracking-[0.18em] text-white/75 sm:text-xs">
            <span>Open 24/7</span>
            <span className="hidden sm:inline">60+ Classes Every Week</span>
            <span>First Week Free</span>
          </div>

          {/* Centerpiece: Giant edge-to-edge display text */}
          <div className="relative z-10 mx-auto my-auto w-full max-w-7xl py-8">
            <div className="max-w-3xl">
              <h1
                className="font-volta-display text-white"
                style={{ fontSize: 'clamp(3.2rem, 11vw, 8.2rem)' }}
              >
                <motion.span
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55 }}
                  className="block"
                >
                  Build
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08 }}
                  className="block"
                >
                  Faster
                </motion.span>
              </h1>

              <p className="mt-4 max-w-md text-lg text-white/90 sm:text-xl">
                The unisex gym platform built for real{' '}
                <em className="font-semibold italic text-white">progress</em>.
              </p>

              {/* Compact inline club finder pill */}
              <form
                onSubmit={handleFinderSubmit}
                className="volta-glass mt-6 flex flex-col gap-2 rounded-[22px] p-2 sm:flex-row sm:items-center sm:rounded-full"
              >
                <select
                  aria-label="Select area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="min-h-[44px] flex-1 rounded-full bg-white/10 px-4 text-sm text-white focus:outline-none sm:bg-transparent"
                >
                  <option value="" className="text-[#0C0D10]">
                    All areas
                  </option>
                  {areas.map((a) => (
                    <option key={a} value={a} className="text-[#0C0D10]">
                      {a}
                    </option>
                  ))}
                </select>
                <span aria-hidden="true" className="hidden h-5 w-px bg-white/25 sm:block" />
                <select
                  aria-label="Select goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="min-h-[44px] flex-1 rounded-full bg-white/10 px-4 text-sm text-white focus:outline-none sm:bg-transparent"
                >
                  <option value="" className="text-[#0C0D10]">
                    Any goal
                  </option>
                  {GOALS.map((g) => (
                    <option key={g} value={g} className="text-[#0C0D10]">
                      {g}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="btn-volta-white inline-flex shrink-0 items-center justify-center gap-1.5 px-6 text-sm"
                >
                  <Search className="h-4 w-4" />
                  Search
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseLocation}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 text-xs font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Use current location
                </button>
                <Link
                  to="/gyms?open=1"
                  className="inline-flex min-h-[38px] items-center rounded-full border border-white/20 px-3.5 text-xs font-medium text-white/90 hover:bg-white/10"
                >
                  Open now
                </Link>
                <Link
                  to="/gyms?max=1500"
                  className="inline-flex min-h-[38px] items-center rounded-full border border-white/20 px-3.5 text-xs font-medium text-white/90 hover:bg-white/10"
                >
                  Under Rs 1,500
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom row: floating Volta glass stat card */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">
              {gyms.length || 8} Partner Clubs · Transparent GPay Pricing
            </p>

            <div className="volta-glass flex items-center gap-4 rounded-[22px] p-3.5 pr-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-grotesk text-3xl font-light tracking-tight text-white">
                    6K+
                  </span>
                  <div className="flex -space-x-1.5" aria-hidden="true">
                    {[0, 1, 2].map((ring) => (
                      <span
                        key={ring}
                        className="h-4 w-4 rounded-full border border-white/70 bg-[#123E98]/60"
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-0.5 text-[11px] text-white/80">
                  Active members across {gyms.length || 8} clubs
                </p>
              </div>
              <img
                src="/images/club-recovery.jpg"
                alt="Recovery lounge preview"
                className="h-14 w-12 rounded-xl object-cover"
              />
            </div>
          </div>
        </section>

        {/* TRANSLUCENT COBALT GLASS SHEET (feathered top edge removes any hard blur line) */}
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
        {/* 2. ABOUT / PHILOSOPHY SPLIT (Volta off-white canvas + notched corner badge) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="relative lg:col-span-6">
              <div className="relative overflow-hidden rounded-[28px] bg-[#032568]">
                <img
                  src="/images/club-strength.jpg"
                  alt="Architectural strength and conditioning club floor"
                  loading="lazy"
                  className="aspect-[4/4.3] w-full object-cover"
                />
                {/* Signature Volta notched corner badge cutout */}
                <div className="absolute bottom-0 right-0 rounded-tl-[26px] bg-[#F1F1F3] pl-3 pt-3">
                  <div className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0C0D10] shadow-sm">
                    {gyms.length || 8} Clubs
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#93C5FD]">
                About GYMVERSE
              </p>
              <h2 className="mt-3 text-3xl font-medium leading-[1.2] tracking-tight text-white sm:text-4xl">
                A unisex strength and conditioning network where every session is coached, every
                plan is transparent, and every member trains with purpose.
              </h2>

              <div className="mt-10 divide-y divide-white/15">
                {PHILOSOPHY.map((item) => (
                  <div key={item.num} className="flex items-start gap-5 py-5">
                    <span className="font-grotesk text-2xl font-light text-white/45">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-white/75">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. PARTNER CLUBS SHOWCASE REEL */}
        <section id="featured-gyms" className="overflow-x-clip py-12 lg:py-20">
          <div className="mx-auto mb-8 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#93C5FD]">
                Partner Clubs
              </p>
              <h2
                className="font-grotesk mt-2 font-normal tracking-tight text-white"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', lineHeight: 1.05 }}
              >
                Explore <span className="text-white/60">Every Club Near You</span>
              </h2>
            </div>
            <Link
              to="/gyms"
              className="btn-volta-white inline-flex items-center gap-2 px-5 text-sm"
            >
              View all gyms
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
              {[1, 2, 3].map((k) => (
                <GymCardSkeleton key={k} />
              ))}
            </div>
          ) : (
            <GymShowcaseReel
              gyms={gyms}
              favourites={favourites}
              onToggleFavourite={handleToggleFav}
              variant="feature"
            />
          )}
        </section>

        {/* 4. COACHES CAROUSEL (translucent gradient so video breathes behind) */}
        {activeCoach && (
          <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-[#032568]/45 to-transparent py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
              <span className="inline-flex rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
                Certified, full-time and on the floor
              </span>

              <h2
                className="font-grotesk mx-auto mt-6 max-w-4xl font-normal tracking-tight text-white"
                style={{ fontSize: 'clamp(2.2rem, 6vw, 4.6rem)', lineHeight: 1.02 }}
              >
                Skilled <span className="text-white/55">Quality-Focused</span> Instructor
              </h2>

              <div className="relative mx-auto mt-10 flex min-h-[380px] max-w-md items-center justify-center sm:min-h-[420px]">
                {/* Smoothly animated coach card */}
                <AnimatePresence mode="wait" custom={coachDir}>
                  <motion.div
                    key={`${activeCoach.gymSlug}-${activeCoach.id}`}
                    custom={coachDir}
                    initial={{ opacity: 0, x: coachDir * 64, scale: 0.94, rotate: coachDir * 3 }}
                    animate={{ opacity: 1, x: 0, scale: 1, rotate: -1.5 }}
                    exit={{ opacity: 0, x: -coachDir * 64, scale: 0.94, rotate: -coachDir * 3 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="w-[260px] overflow-hidden rounded-[26px] border border-white/15 bg-[#0C0D10] shadow-2xl sm:w-[300px]"
                  >
                    <div className="relative aspect-[3/4]">
                      <img
                        src={getTrainerPhoto(activeCoach, coachIdx)}
                        alt={activeCoach.name}
                        className="h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-left text-white">
                        <p className="text-lg font-semibold leading-tight">{activeCoach.name}</p>
                        <p className="mt-0.5 text-xs text-white/75">{activeCoach.speciality}</p>
                        <p className="mt-1 text-[11px] text-[#93C5FD]">{activeCoach.gymName}</p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Circular prev/next arrows + crisp white dots */}
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCoachDir(-1);
                    setCoachIdx((i) => (i - 1 + coachesList.length) % coachesList.length);
                  }}
                  aria-label="Previous coach"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white text-[#0C0D10] transition-transform hover:scale-105"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-1.5 px-2">
                  {coachesList.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setCoachDir(i >= coachIdx ? 1 : -1);
                        setCoachIdx(i);
                      }}
                      aria-label={`View coach ${i + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === coachIdx % coachesList.length
                          ? 'w-6 bg-white'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCoachDir(1);
                    setCoachIdx((i) => (i + 1) % coachesList.length);
                  }}
                  aria-label="Next coach"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0C0D10] text-white transition-transform hover:scale-105 hover:bg-[#123E98]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 5. CLASS SCHEDULE TIMETABLE (Clean white rounded card) */}
        {scheduleRows.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#93C5FD]">
                  Live Timetable
                </p>
                <h2
                  className="font-grotesk mt-2 font-normal tracking-tight text-white"
                  style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', lineHeight: 1.05 }}
                >
                  Today&apos;s <span className="text-white/60">Classes</span>
                </h2>
              </div>
            </div>

            <div className="overflow-hidden rounded-[28px] bg-white p-2 shadow-sm sm:p-4">
              <div className="divide-y divide-black/[0.06]">
                {scheduleRows.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-5 sm:gap-8">
                      <span className="w-20 shrink-0 text-sm font-semibold tabular-nums text-[#0C0D10]">
                        {row.time}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-[#0C0D10]">
                          {row.name}
                        </p>
                        <p className="truncate text-xs text-[#6B7280]">
                          {row.meta} · {row.gymName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6">
                      <span className="hidden text-sm text-[#525866] md:inline">{row.coach}</span>
                      <span
                        className={`text-xs font-medium ${
                          row.spots <= 3 ? 'text-amber-600' : 'text-[#6B7280]'
                        }`}
                      >
                        {row.spots} spots left
                      </span>
                      <Link
                        to={`/gym/${row.gymSlug}?tab=classes`}
                        className="btn-volta-outline-dark inline-flex min-h-[38px] items-center px-5 text-xs"
                      >
                        Book
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 6. MEMBERSHIP / PRICING (Volta toggle + Basic / Black PRO / Elite with exact GPay QR) */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#93C5FD]">
                Membership
              </p>
              <h2
                className="font-grotesk mt-2 font-normal tracking-tight text-white"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', lineHeight: 1.05 }}
              >
                Pick <span className="text-white/60">A Plan, Start Today</span>
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`min-h-[40px] rounded-full px-5 text-xs font-semibold transition-colors ${
                  billing === 'monthly' ? 'bg-[#0C0D10] text-white' : 'text-[#525866]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`min-h-[40px] rounded-full px-5 text-xs font-semibold transition-colors ${
                  billing === 'yearly' ? 'bg-[#0C0D10] text-white' : 'text-[#525866]'
                }`}
              >
                Yearly{' '}
                <span className={billing === 'yearly' ? 'text-[#93C5FD]' : 'text-[#123E98]'}>
                  -20%
                </span>
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {MEMBERSHIP_TIERS.map((tier) => {
              const displayPrice = billing === 'yearly' ? tier.yearlyMonthly : tier.monthly;
              return (
                <div
                  key={tier.id}
                  className={`relative flex flex-col rounded-[28px] p-7 sm:p-8 ${
                    tier.featured
                      ? 'bg-[#0C0D10] text-white shadow-xl'
                      : 'bg-white text-[#0C0D10] shadow-sm'
                  }`}
                >
                  {tier.featured && (
                    <span className="absolute right-5 top-5 rounded-full bg-[#123E98] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                      Most Popular
                    </span>
                  )}

                  <p
                    className={`text-xs font-bold uppercase tracking-[0.18em] ${
                      tier.featured ? 'text-white/60' : 'text-[#6B7280]'
                    }`}
                  >
                    {tier.name}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-grotesk text-5xl font-medium tracking-tight">
                      {formatINR(displayPrice)}
                    </span>
                    <span
                      className={`text-sm ${
                        tier.featured ? 'text-white/60' : 'text-[#6B7280]'
                      }`}
                    >
                      /mo
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 text-xs ${
                      tier.featured ? 'text-white/60' : 'text-[#6B7280]'
                    }`}
                  >
                    {billing === 'yearly'
                      ? `Billed ${formatINR(displayPrice * 12)}/year`
                      : tier.subtitle}
                  </p>

                  <div
                    className={`my-6 h-px ${
                      tier.featured ? 'bg-white/15' : 'bg-black/[0.08]'
                    }`}
                  />

                  <ul className="flex-1 space-y-3 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            tier.featured ? 'text-[#93C5FD]' : 'text-[#123E98]'
                          }`}
                          strokeWidth={2}
                        />
                        <span className={tier.featured ? 'text-white/85' : 'text-[#374151]'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => handleSelectTier(tier)}
                    className={`mt-8 w-full py-3 text-sm ${
                      tier.featured ? 'btn-volta-white' : 'btn-volta-outline-dark'
                    }`}
                  >
                    {tier.cta} · GPay
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. MASSIVE ROUNDED COBALT CTA BANNER */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="volta-cta-bg grid items-center gap-8 rounded-[32px] p-8 text-white sm:p-12 lg:grid-cols-12 lg:p-16">
            <div className="lg:col-span-7">
              <h2
                className="font-volta-display text-white"
                style={{ fontSize: 'clamp(2.4rem, 6vw, 4.8rem)' }}
              >
                Your first week is free
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                Seven days of full access, two coached classes and a movement assessment. No card
                required.
              </p>

              {ctaDone ? (
                <div className="mt-5 rounded-full bg-white/15 px-5 py-3 text-sm font-semibold text-white">
                  Pass reserved! Check your inbox for details.
                </div>
              ) : (
                <form
                  onSubmit={handleCtaSubmit}
                  className="mt-5 flex flex-col gap-2.5 sm:flex-row"
                >
                  <input
                    type="email"
                    value={ctaEmail}
                    onChange={(e) => setCtaEmail(e.target.value)}
                    placeholder="Your email"
                    aria-label="Your email"
                    className="min-h-[48px] flex-1 rounded-full border border-white/25 bg-white/10 px-5 text-sm text-white placeholder:text-white/65 focus:border-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-volta-white shrink-0 px-6 text-sm"
                  >
                    Claim Free Pass
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
        </div>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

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

      {/* Exact-Amount GPay / UPI Payment Modal */}
      <GPayModal
        open={Boolean(payPlan)}
        onClose={() => setPayPlan(null)}
        gym={gyms[0] || { id: 'gymverse', name: 'GYMVERSE', slug: 'gymverse' }}
        plan={payPlan}
        onSuccess={(msg) => onToast?.(msg)}
      />
    </div>
  );
}
