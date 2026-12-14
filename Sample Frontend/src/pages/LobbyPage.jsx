import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Car,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Dumbbell,
  Flame,
  HeartPulse,
  Home,
  LayoutGrid,
  Lock,
  LogIn,
  MapPin,
  RotateCcw,
  RotateCw,
  Search,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  Sparkles,
  Star,
  Tag,
  Timer,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  X,
  Zap,
  Eye,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import Lobby from '../components/3d/Lobby';
import Loader from '../components/3d/Loader';
import { getGyms, submitEnquiry } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { playClickSound, playHoverSound, playTransitionSound } from '../utils/sound';
import { createFpsMonitor, prefersReducedMotion } from '../utils/device';
import { setPageMeta } from '../utils/seo';

const FACILITY_ICONS = {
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

function getFacilityIcon(name) {
  return FACILITY_ICONS[name] || Dumbbell;
}

// Reference city-center coordinate for "Near me" filter
const CENTER_COORDS = { lat: 9.9252, lng: 78.112 };

function approxDistanceKm(gym) {
  if (typeof gym?.lat !== 'number' || typeof gym?.lng !== 'number') return 99;
  const dLat = (gym.lat - CENTER_COORDS.lat) * 111;
  const dLng = (gym.lng - CENTER_COORDS.lng) * 109;
  return Math.sqrt(dLat * dLat + dLng * dLng);
}

export default function LobbyPage() {
  const navigate = useNavigate();
  const lobbyRef = useRef(null);
  const searchInputRef = useRef(null);
  const touchStartRef = useRef(null);

  const [gyms, setGyms] = useState([]);
  const [loadingGyms, setLoadingGyms] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    nearMe: false,
    openNow: false,
    under1500: false,
  });
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Quick Free Trial modal state
  const [trialOpen, setTrialOpen] = useState(false);
  const [trialGymId, setTrialGymId] = useState('');
  const [trialForm, setTrialForm] = useState({ name: '', phone: '', message: '' });
  const [trialError, setTrialError] = useState('');
  const [trialSubmitting, setTrialSubmitting] = useState(false);
  const [trialSuccess, setTrialSuccess] = useState(false);

  const activeGymIndex = useAppStore((s) => s.activeGymIndex);
  const setActiveGymIndex = useAppStore((s) => s.setActiveGymIndex);
  const soundOn = useAppStore((s) => s.soundOn);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const quality = useAppStore((s) => s.quality);
  const setQuality = useAppStore((s) => s.setQuality);
  const setView = useAppStore((s) => s.setView);
  const showLowPerfToast = useAppStore((s) => s.showLowPerfToast);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);

  useEffect(() => {
    setView('3d');
    setPageMeta({
      title: 'GYMVERSE — Pick Your Gym. Walk In.',
      description:
        'Explore 8 local fitness clubs in an interactive 3D neon corridor. Compare memberships, facilities, trainers, and book a free trial.',
    });
  }, [setView]);

  // Load gyms once on mount
  useEffect(() => {
    let active = true;
    getGyms()
      .then((list) => {
        if (!active) return;
        const activeList = (list || []).filter((g) => g.is_active !== false);
        setGyms(activeList);
        if (useAppStore.getState().activeGymIndex >= activeList.length) {
          setActiveGymIndex(0);
        }
      })
      .finally(() => {
        if (active) setLoadingGyms(false);
      });
    return () => {
      active = false;
    };
  }, [setActiveGymIndex]);

  // Monitor FPS on high quality and gracefully downgrade if slow
  useEffect(() => {
    if (quality !== 'high') return undefined;
    const stop = createFpsMonitor(() => {
      setQuality('low');
      showLowPerfToast();
    });
    return stop;
  }, [quality, setQuality, showLowPerfToast]);

  // Compute filtered gyms
  const filteredGyms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return gyms.filter((gym) => {
      if (q) {
        const matchText =
          (gym.name || '').toLowerCase().includes(q) ||
          (gym.area || '').toLowerCase().includes(q);
        if (!matchText) return false;
      }
      if (filters.openNow && !gym.open_now) return false;
      if (filters.under1500 && Number(gym.starting_price) > 1500) return false;
      if (filters.nearMe && approxDistanceKm(gym) > 2.4) return false;
      return true;
    });
  }, [gyms, searchQuery, filters]);

  const filteredIds = useMemo(
    () => new Set(filteredGyms.map((g) => g.id)),
    [filteredGyms]
  );

  // Snap active gym to first matching door whenever filters exclude current door
  useEffect(() => {
    if (!gyms.length || !filteredGyms.length) return;
    const current = gyms[activeGymIndex];
    if (!current || !filteredIds.has(current.id)) {
      const nextIdx = gyms.findIndex((g) => filteredIds.has(g.id));
      if (nextIdx !== -1) setActiveGymIndex(nextIdx);
    }
  }, [gyms, filteredGyms, filteredIds, activeGymIndex, setActiveGymIndex]);

  const activeGym = gyms[activeGymIndex] || gyms[0] || null;

  // Sync CSS --gym variable to active gym's theme_color
  useEffect(() => {
    if (activeGym?.theme_color && typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--gym', activeGym.theme_color);
    }
  }, [activeGym]);

  const cycleGym = useCallback(
    (dir) => {
      if (!gyms.length) return;
      playClickSound();
      const pool = filteredGyms.length > 0 ? filteredGyms : gyms;
      const currentPos = pool.findIndex((g) => g.id === activeGym?.id);
      const nextPoolIdx =
        currentPos === -1
          ? 0
          : (currentPos + dir + pool.length) % pool.length;
      const targetId = pool[nextPoolIdx].id;
      const actualIdx = gyms.findIndex((g) => g.id === targetId);
      if (actualIdx !== -1) {
        setActiveGymIndex(actualIdx);
      }
    },
    [gyms, filteredGyms, activeGym, setActiveGymIndex]
  );

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (trialOpen) {
        if (e.key === 'Escape') setTrialOpen(false);
        return;
      }
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        cycleGym(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cycleGym(-1);
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        playClickSound();
        lobbyRef.current?.rotateSide(0.45);
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        playClickSound();
        lobbyRef.current?.rotateSide(-0.45);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        playClickSound();
        lobbyRef.current?.resetView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cycleGym, trialOpen]);

  const handleEnterGym = useCallback(
    (gym) => {
      if (!gym) return;
      navigate(`/gym/${gym.slug}`);
    },
    [navigate]
  );

  const handlePrimaryEnterClick = () => {
    if (!activeGym) return;
    playClickSound();
    if (prefersReducedMotion()) {
      playTransitionSound();
      navigate(`/gym/${activeGym.slug}`);
      return;
    }
    lobbyRef.current?.enterGymAt(activeGymIndex);
  };

  const handleOpenTrial = () => {
    playClickSound();
    setTrialGymId(activeGym?.id || gyms[0]?.id || '');
    setTrialError('');
    setTrialSuccess(false);
    setTrialOpen(true);
  };

  const handleTrialSubmit = async (e) => {
    e.preventDefault();
    setTrialError('');
    if (!trialForm.name.trim()) {
      setTrialError('Please enter your name.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(trialForm.phone.trim())) {
      setTrialError('Please enter a valid phone number.');
      return;
    }
    const targetGymId = trialGymId || activeGym?.id;
    if (!targetGymId) return;

    setTrialSubmitting(true);
    try {
      await submitEnquiry(targetGymId, {
        name: trialForm.name.trim(),
        phone: trialForm.phone.trim(),
        plan_interest: 'Free Trial Pass',
        message: trialForm.message.trim() || 'Requested 1-day free trial from 3D Lobby.',
      });
      playTransitionSound();
      setTrialSuccess(true);
      setTrialForm({ name: '', phone: '', message: '' });
    } catch (err) {
      setTrialError(err?.message || 'Could not submit trial request.');
    } finally {
      setTrialSubmitting(false);
    }
  };

  // Touch swipe left/right support
  const onTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const onTouchEnd = (e) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      cycleGym(dx < 0 ? 1 : -1);
    }
  };

  const toggleFilter = (key) => {
    playClickSound();
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSwitch2D = () => {
    playClickSound();
    setView('2d');
    navigate('/gyms');
  };

  const handleSoundToggle = () => {
    toggleSound();
    // Play sound if toggling on
    if (!soundOn) {
      setTimeout(() => playClickSound(), 10);
    }
  };

  const activeColor = activeGym?.theme_color || '#FF3B3B';

  return (
    <div
      className="viewport-lock select-none bg-[#08080D]"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Branded 3D Loader Overlay */}
      <Loader
        label="ENTERING GYMVERSE"
        subtitle="Lighting up 8 local gym arenas..."
        themeColor={activeColor}
        forceShow={loadingGyms}
      />

      {/* 3D Lobby Canvas */}
      <div className="absolute inset-0 z-0">
        {gyms.length > 0 && (
          <Lobby
            ref={lobbyRef}
            gyms={gyms}
            filteredIds={filteredIds}
            activeGymIndex={activeGymIndex}
            onSelectGymIndex={setActiveGymIndex}
            onEnterGym={handleEnterGym}
          />
        )}
      </div>

      {/* Subtle edge vignette overlay for HUD contrast */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(8,8,13,0.68) 100%)',
        }}
      />

      {/* TOP HUD */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2.5 p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Logo & Headline */}
          <div className="pointer-events-auto flex items-center gap-3">
            <Link
              to="/"
              onClick={() => {
                playClickSound();
                setSearchQuery('');
                setFilters({ nearMe: false, openNow: false, under1500: false });
              }}
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#15151C]/80 px-3 py-2 backdrop-blur-md transition-colors hover:border-white/25"
              style={{
                boxShadow: '0 0 20px color-mix(in srgb, var(--gym) 25%, transparent)',
              }}
            >
              <Dumbbell className="h-5 w-5" style={{ color: activeColor }} />
              <span className="font-display text-2xl tracking-[0.14em] text-white leading-none">
                GYMVERSE
              </span>
            </Link>

            <div className="hidden lg:block">
              <h1 className="font-display text-2xl tracking-wider text-white leading-none">
                Pick your gym. Walk in.
              </h1>
              <p className="text-[11px] text-[#9A9AA8]">
                Click any doorway, use arrow keys, or swipe to explore 8 clubs
              </p>
            </div>
          </div>

          {/* Search & Actions */}
          <div className="pointer-events-auto flex items-center gap-2">
            {/* Desktop search input */}
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9AA8]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gym or area..."
                aria-label="Search gyms by name or area"
                className="w-52 rounded-xl border border-white/15 bg-[#15151C]/85 py-2 pl-8 pr-3 text-xs text-white placeholder-[#9A9AA8] backdrop-blur-md focus:border-[var(--gym)] focus:outline-none md:w-60"
              />
            </div>

            <button
              type="button"
              onClick={handleOpenTrial}
              className="gym-btn rounded-xl px-3.5 py-2 text-xs uppercase tracking-wider transition-transform active:scale-95"
            >
              Free trial
            </button>

            <Link
              to="/admin/login"
              onClick={() => playClickSound()}
              className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-[#15151C]/80 px-3 py-2 text-xs font-medium text-white/90 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/10 sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5" style={{ color: activeColor }} />
              Gym owner login
            </Link>
          </div>
        </div>

        {/* Mobile expandable search + Headline */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="lg:hidden">
            <h1 className="font-display text-xl tracking-wider text-white drop-shadow">
              Pick your gym. Walk in.
            </h1>
          </div>

          {mobileSearchOpen && (
            <div className="pointer-events-auto relative sm:hidden">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9AA8]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gym or area..."
                aria-label="Search gyms by name or area"
                className="w-full rounded-xl border border-white/15 bg-[#15151C]/90 py-2 pl-8 pr-8 text-xs text-white placeholder-[#9A9AA8] backdrop-blur-md focus:border-[var(--gym)] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setMobileSearchOpen(false)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9A9AA8] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Filter Chips */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            {[
              { key: 'nearMe', label: 'Near me' },
              { key: 'openNow', label: 'Open now' },
              { key: 'under1500', label: 'Under Rs 1500' },
            ].map((chip) => {
              const active = filters[chip.key];
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => toggleFilter(chip.key)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-all backdrop-blur-md ${
                    active
                      ? 'text-[#0B0B10]'
                      : 'border-white/15 bg-[#15151C]/75 text-white/85 hover:border-white/30'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: activeColor,
                          borderColor: activeColor,
                          boxShadow: `0 0 16px ${activeColor}66`,
                        }
                      : undefined
                  }
                >
                  {chip.label}
                </button>
              );
            })}

            {(searchQuery || filters.nearMe || filters.openNow || filters.under1500) && (
              <span className="ml-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-[#9A9AA8] backdrop-blur-md">
                {filteredGyms.length} / {gyms.length} matching
              </span>
            )}
          </div>

          {/* Subtle camera side look controls (Q / E / Reset) */}
          <div className="pointer-events-auto flex items-center gap-1 self-start rounded-full border border-white/15 bg-[#15151C]/80 px-1.5 py-1 backdrop-blur-md sm:self-auto">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                lobbyRef.current?.rotateSide(0.45);
              }}
              aria-label="Look left along corridor (Q)"
              title="Look Left (Q)"
              className="flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" style={{ color: activeColor }} />
              <span className="hidden md:inline">Look L</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                lobbyRef.current?.resetView();
              }}
              aria-label="Reset camera view (R)"
              title="Reset Look (R)"
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9A9AA8] transition-colors hover:bg-white/10 hover:text-white"
            >
              Center
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                lobbyRef.current?.rotateSide(-0.45);
              }}
              aria-label="Look right along corridor (E)"
              title="Look Right (E)"
              className="flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              <span className="hidden md:inline">Look R</span>
              <RotateCw className="h-3 w-3" style={{ color: activeColor }} />
            </button>
          </div>
        </div>
      </header>

      {/* LEFT / RIGHT CORRIDOR NAVIGATION ARROWS */}
      <div className="pointer-events-none absolute inset-y-0 left-2 right-2 z-20 flex items-center justify-between sm:left-5 sm:right-5">
        <button
          type="button"
          onClick={() => cycleGym(-1)}
          onMouseEnter={() => playHoverSound()}
          aria-label="Previous gym"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#15151C]/75 text-white backdrop-blur-md transition-all hover:scale-105 hover:border-[var(--gym)] sm:h-12 sm:w-12"
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>

        <button
          type="button"
          onClick={() => cycleGym(1)}
          onMouseEnter={() => playHoverSound()}
          aria-label="Next gym"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#15151C]/75 text-white backdrop-blur-md transition-all hover:scale-105 hover:border-[var(--gym)] sm:h-12 sm:w-12"
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
      </div>

      {/* BOTTOM HUD: Featured Gym Glass Card + Mini-map dots + Bottom-right toggles + Mobile bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-3 pb-16 sm:px-6 sm:pb-5">
        {/* Mini-map dots */}
        {gyms.length > 0 && (
          <div
            className="pointer-events-auto mb-2.5 flex items-center gap-2 rounded-full border border-white/10 bg-[#15151C]/80 px-3 py-1.5 backdrop-blur-md"
            role="tablist"
            aria-label="Select gym door"
          >
            {gyms.map((g, idx) => {
              const isCurrent = idx === activeGymIndex;
              const matches = filteredIds.has(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Focus ${g.name}`}
                  title={g.name}
                  onClick={() => {
                    playClickSound();
                    setActiveGymIndex(idx);
                  }}
                  className="h-2.5 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/60"
                  style={{
                    width: isCurrent ? '22px' : '10px',
                    backgroundColor: isCurrent
                      ? g.theme_color
                      : matches
                      ? 'rgba(255,255,255,0.35)'
                      : 'rgba(255,255,255,0.12)',
                    boxShadow: isCurrent ? `0 0 12px ${g.theme_color}` : 'none',
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Featured Gym Glass Card (Bottom Center / Mobile Sheet) */}
        {activeGym && (
          <article
            className="pointer-events-auto glass-panel gym-glow-border w-full max-w-xl p-3.5 sm:p-4"
            aria-label={`Featured gym: ${activeGym.name}`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-xl tracking-wider text-white sm:text-2xl">
                    {activeGym.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-bold text-amber-300">
                    <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                    {Number(activeGym.rating || 4.7).toFixed(1)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      activeGym.open_now
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {activeGym.open_now ? 'Open now' : 'Closed'}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#9A9AA8]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" style={{ color: activeColor }} />
                    {activeGym.area}
                  </span>
                  <span className="font-semibold text-white">
                    from Rs {activeGym.starting_price}/month
                  </span>
                </div>

                {/* 3 Facility Icons */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {(activeGym.facilities || []).slice(0, 3).map((fac) => {
                    const Icon = getFacilityIcon(fac.icon);
                    return (
                      <span
                        key={fac.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] text-white/85"
                      >
                        <Icon className="h-3.5 w-3.5" style={{ color: activeColor }} />
                        <span className="truncate max-w-[130px]">{fac.name}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Card CTAs */}
              <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
                <button
                  type="button"
                  onClick={handlePrimaryEnterClick}
                  className="gym-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs uppercase tracking-wider transition-transform active:scale-95 sm:flex-none"
                >
                  ENTER GYM
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    navigate(`/gym/${activeGym.slug}?panel=gallery`);
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/90 transition-colors hover:border-white/30 hover:bg-white/10 sm:flex-none"
                >
                  <Eye className="h-3.5 w-3.5" style={{ color: activeColor }} />
                  360 preview
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Bottom-right Sound & 2D View Toggles (Desktop/Tablet) */}
        <div className="pointer-events-auto fixed bottom-5 right-5 z-20 hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={handleSoundToggle}
            aria-label={soundOn ? 'Mute UI sound effects' : 'Enable UI sound effects'}
            title={soundOn ? 'Sound On' : 'Sound Muted'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#15151C]/85 text-white/90 backdrop-blur-md transition-colors hover:border-[var(--gym)]"
          >
            {soundOn ? (
              <Volume2 className="h-4 w-4" style={{ color: activeColor }} />
            ) : (
              <VolumeX className="h-4 w-4 text-[#9A9AA8]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleSwitch2D}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#15151C]/85 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-[var(--gym)]"
          >
            <LayoutGrid className="h-3.5 w-3.5" style={{ color: activeColor }} />
            2D view
          </button>
        </div>
      </div>

      {/* MOBILE BOTTOM ICON BAR */}
      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/10 bg-[#0B0B10]/95 px-2 py-2 backdrop-blur-xl sm:hidden"
      >
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setSearchQuery('');
            setFilters({ nearMe: false, openNow: false, under1500: false });
          }}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium text-white"
        >
          <Home className="h-4 w-4" style={{ color: activeColor }} />
          Home
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            setMobileSearchOpen((v) => !v);
            setTimeout(() => searchInputRef.current?.focus(), 40);
          }}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium text-[#9A9AA8] hover:text-white"
        >
          <Search className="h-4 w-4" />
          Search
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            if (activeGym) navigate(`/gym/${activeGym.slug}?panel=offers`);
          }}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium text-[#9A9AA8] hover:text-white"
        >
          <Tag className="h-4 w-4" />
          Offers
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            openMembershipModal(activeGym?.slug || null);
          }}
          aria-label="Membership Pass"
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium text-[#9A9AA8] hover:text-white"
        >
          <CreditCard className="h-4 w-4" style={{ color: activeColor }} />
          Pass
        </button>

        <button
          type="button"
          onClick={handleSwitch2D}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium text-[#9A9AA8] hover:text-white"
        >
          <LayoutGrid className="h-4 w-4" />
          2D View
        </button>

        <Link
          to="/admin/login"
          onClick={() => playClickSound()}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium text-[#9A9AA8] hover:text-white"
        >
          <LogIn className="h-4 w-4" />
          Login
        </Link>
      </nav>

      {/* FREE TRIAL QUICK MODAL */}
      {trialOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trial-modal-title"
        >
          <div className="glass-panel gym-glow-border w-full max-w-md p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="trial-modal-title"
                  className="font-display text-2xl tracking-wider text-white"
                >
                  Book a Free Trial Pass
                </h2>
                <p className="mt-0.5 text-xs text-[#9A9AA8]">
                  Walk in and test the equipment before joining.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrialOpen(false)}
                aria-label="Close free trial modal"
                className="rounded-lg p-1.5 text-[#9A9AA8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {trialSuccess ? (
              <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                <p className="mt-2 text-sm font-semibold text-white">
                  Trial request received!
                </p>
                <p className="mt-1 text-xs text-[#9A9AA8]">
                  The gym desk will confirm your slot on phone/WhatsApp shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setTrialOpen(false)}
                  className="gym-btn mt-4 rounded-xl px-5 py-2 text-xs uppercase tracking-wider"
                >
                  Back to Lobby
                </button>
              </div>
            ) : (
              <form onSubmit={handleTrialSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9A9AA8]">
                    Select Gym
                  </label>
                  <select
                    value={trialGymId}
                    onChange={(e) => setTrialGymId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B10] px-3 py-2 text-sm text-white focus:border-[var(--gym)] focus:outline-none"
                  >
                    {gyms.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} — {g.area}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9A9AA8]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={trialForm.name}
                    onChange={(e) =>
                      setTrialForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="e.g. Karthik S"
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B10] px-3 py-2 text-sm text-white placeholder-[#9A9AA8]/60 focus:border-[var(--gym)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9A9AA8]">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={trialForm.phone}
                    onChange={(e) =>
                      setTrialForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B10] px-3 py-2 text-sm text-white placeholder-[#9A9AA8]/60 focus:border-[var(--gym)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9A9AA8]">
                    Preferred Time / Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={trialForm.message}
                    onChange={(e) =>
                      setTrialForm((f) => ({ ...f, message: e.target.value }))
                    }
                    placeholder="Morning 6:30 AM or evening session..."
                    className="w-full rounded-xl border border-white/15 bg-[#0B0B10] px-3 py-2 text-sm text-white placeholder-[#9A9AA8]/60 focus:border-[var(--gym)] focus:outline-none"
                  />
                </div>

                {trialError && (
                  <p className="text-xs font-medium text-rose-400" role="alert">
                    {trialError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setTrialOpen(false)}
                    className="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={trialSubmitting}
                    className="gym-btn rounded-xl px-5 py-2 text-xs uppercase tracking-wider disabled:opacity-50"
                  >
                    {trialSubmitting ? 'Sending...' : 'Request Pass'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ACCESSIBLE FOCUSABLE CONTROLS FOR EACH 3D GYM DOOR */}
      <nav aria-label="Gym doors accessible controls" className="sr-only">
        <h2>Select and Enter a Gym Door</h2>
        {gyms.map((gym, idx) => (
          <div key={gym.id}>
            <button
              type="button"
              onFocus={() => setActiveGymIndex(idx)}
              onClick={() => handleEnterGym(gym)}
            >
              Enter {gym.name} in {gym.area} (from Rs {gym.starting_price} per month,
              rating {gym.rating})
            </button>
          </div>
        ))}
      </nav>

      {/* HIDDEN SEMANTIC SEO SECTION LISTING ALL GYMS */}
      <section className="sr-only" aria-label="GYMVERSE Gym Directory Overview">
        <h2>GYMVERSE Local Fitness Clubs Directory</h2>
        <p>
          Explore 8 local gyms across Madurai and Tamil Nadu neighborhoods with
          interactive 3D tours, membership plans, trainers, schedules, and offers.
        </p>
        <ul>
          {gyms.map((gym) => (
            <li key={gym.id}>
              <h3>{gym.name}</h3>
              <p>{gym.tagline}</p>
              <p>
                Area: {gym.area} — Address: {gym.address}
              </p>
              <p>
                Rating: {gym.rating} out of 5. Starting from Rs {gym.starting_price}
                /month. {gym.open_now ? 'Open now.' : 'Currently closed.'}
              </p>
              <p>
                Facilities: {(gym.facilities || []).map((f) => f.name).join(', ')}
              </p>
              <Link to={`/gym/${gym.slug}`}>Visit {gym.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
