import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  Dumbbell,
  Flame,
  LayoutGrid,
  MessageSquare,
  RotateCcw,
  RotateCw,
  Tag,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getGymBySlug } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { createFpsMonitor, prefersReducedMotion } from '../utils/device';
import { setPageMeta } from '../utils/seo';
import { playClickSound } from '../utils/sound';
import Loader from '../components/3d/Loader';
import PanelShell from '../components/panels/PanelShell';
import PlansPanel from '../components/panels/PlansPanel';
import FacilitiesClassesPanel from '../components/panels/FacilitiesClassesPanel';
import TrainersPanel from '../components/panels/TrainersPanel';
import GalleryPanel from '../components/panels/GalleryPanel';
import OffersPanel from '../components/panels/OffersPanel';
import EnquiryContactPanel from '../components/panels/EnquiryContactPanel';
import Gym2DView from './Gym2DView';

const LazyGymRoom = lazy(() => import('../components/3d/GymRoom'));

const ROOM_HOTSPOTS = [
  {
    id: 'plans',
    panelKey: 'plans',
    label: 'Plans & Pricing',
    shortLabel: 'Plans',
    position: [-4.05, 1.55, -2.85],
    camera: { pos: [-1.75, 1.65, -0.95], look: [-4.35, 0.9, -3.1] },
  },
  {
    id: 'facilities',
    panelKey: 'facilities',
    label: 'Facilities & Classes',
    shortLabel: 'Classes',
    position: [3.85, 1.9, -2.55],
    camera: { pos: [1.35, 1.85, -0.35], look: [4.05, 1.15, -2.4] },
  },
  {
    id: 'trainers',
    panelKey: 'trainers',
    label: 'Trainers',
    shortLabel: 'Trainers',
    position: [-4.05, 1.95, 1.4],
    camera: { pos: [-1.45, 1.7, 2.0], look: [-4.25, 1.45, 1.4] },
  },
  {
    id: 'gallery',
    panelKey: 'gallery',
    label: 'Gallery & 360°',
    shortLabel: '360°',
    position: [-2.2, 1.85, -5.05],
    camera: { pos: [-2.0, 1.8, -2.2], look: [-2.2, 1.85, -5.8] },
  },
  {
    id: 'offers',
    panelKey: 'offers',
    label: 'Offers & Deals',
    shortLabel: 'Offers',
    position: [2.4, 1.85, -5.05],
    camera: { pos: [2.2, 1.85, -2.2], look: [2.4, 2.05, -5.8] },
  },
  {
    id: 'enquiry',
    panelKey: 'enquiry',
    label: 'Enquiry & Contact',
    shortLabel: 'Contact',
    position: [3.55, 1.65, 2.15],
    camera: { pos: [1.15, 1.65, 3.5], look: [3.85, 1.0, 2.2] },
  },
];

const HOTSPOT_ICONS = {
  plans: Dumbbell,
  facilities: Flame,
  trainers: Users,
  gallery: Compass,
  offers: Tag,
  enquiry: MessageSquare,
};

const PANEL_META = {
  plans: { title: 'MEMBERSHIP PLANS', badge: 'Plans & Passes' },
  facilities: { title: 'FACILITIES & CLASSES', badge: 'Equipment & Schedule' },
  trainers: { title: 'COACHING ROSTER', badge: 'Personal Trainers' },
  gallery: { title: 'CLUB GALLERY & 360°', badge: 'Virtual Tour' },
  offers: { title: 'LIMITED OFFERS', badge: 'Live Deals' },
  enquiry: { title: 'ENQUIRY & CONTACT', badge: 'Free Trial & Map' },
};

const VALID_PANELS = new Set(Object.keys(PANEL_META));
const MINI_MAP_SPOTS = ROOM_HOTSPOTS;
const SIDE_ROTATE_STEP = Math.PI / 4; // 45° smooth side turn per click / Q / E

export default function GymRoomPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const roomRef = useRef(null);

  const activePanel = useAppStore((s) => s.activePanel);
  const setActivePanel = useAppStore((s) => s.setActivePanel);
  const soundOn = useAppStore((s) => s.soundOn);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const setQuality = useAppStore((s) => s.setQuality);
  const showLowPerfToast = useAppStore((s) => s.showLowPerfToast);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);

  const [gym, setGym] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const queryView = searchParams.get('view');
  const queryPanel = searchParams.get('panel');
  const initialPanel = VALID_PANELS.has(queryPanel) ? queryPanel : null;
  const is2DMode = queryView === '2d' || (view === '2d' && queryView !== '3d');

  const [showIntro, setShowIntro] = useState(
    () => !prefersReducedMotion() && !initialPanel && !is2DMode
  );
  const [focusedStationIdx, setFocusedStationIdx] = useState(() => {
    if (!initialPanel) return 0;
    const found = ROOM_HOTSPOTS.findIndex((h) => h.panelKey === initialPanel);
    return found >= 0 ? found : 0;
  });

  // Load gym data by slug
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setActivePanel(null);

    getGymBySlug(slug)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setNotFound(true);
          setGym(null);
        } else {
          setGym(data);
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      setActivePanel(null);
    };
  }, [slug, setActivePanel]);

  // Apply --gym CSS custom property & SEO meta
  useEffect(() => {
    if (!gym) return undefined;
    const prevGymColor = document.documentElement.style.getPropertyValue('--gym');
    document.documentElement.style.setProperty('--gym', gym.theme_color || '#FF3B3B');
    setPageMeta({
      title: `${gym.name} (${gym.area}) — 3D Tour | GYMVERSE`,
      description: `${gym.tagline} Explore ${gym.name} in 3D: plans from Rs ${gym.starting_price}/mo, trainers, classes, and 360 tour.`,
    });

    return () => {
      if (prevGymColor) {
        document.documentElement.style.setProperty('--gym', prevGymColor);
      }
    };
  }, [gym]);

  // Open initial ?panel= if supplied
  useEffect(() => {
    if (!gym || !initialPanel || is2DMode) return;
    setActivePanel(initialPanel);
    setShowIntro(false);
  }, [gym, initialPanel, is2DMode, setActivePanel]);

  // Monitor FPS on 3D view and auto-degrade if low
  useEffect(() => {
    if (is2DMode) return undefined;
    return createFpsMonitor(() => {
      setQuality('low');
      showLowPerfToast();
    });
  }, [is2DMode, setQuality, showLowPerfToast]);

  const handleSelectStation = useCallback(
    (panelKey) => {
      const idx = ROOM_HOTSPOTS.findIndex((h) => h.panelKey === panelKey);
      if (idx >= 0) setFocusedStationIdx(idx);

      setShowIntro(false);
      setActivePanel(panelKey);
      roomRef.current?.flyToStation(panelKey);
    },
    [setActivePanel]
  );

  const handleClosePanel = useCallback(() => {
    setActivePanel(null);
    roomRef.current?.flyToOverview();
  }, [setActivePanel]);

  const handleSkipIntro = useCallback(() => {
    setShowIntro(false);
    roomRef.current?.skipIntro();
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleRotateSide = useCallback((deltaRad) => {
    playClickSound();
    roomRef.current?.rotateSide(deltaRad);
  }, []);

  const handleResetView = useCallback(() => {
    playClickSound();
    if (activePanel) {
      setActivePanel(null);
    }
    roomRef.current?.resetView();
  }, [activePanel, setActivePanel]);

  const cycleStation = useCallback(
    (delta) => {
      const nextIdx =
        (focusedStationIdx + delta + ROOM_HOTSPOTS.length) % ROOM_HOTSPOTS.length;
      const target = ROOM_HOTSPOTS[nextIdx];
      playClickSound();
      handleSelectStation(target.panelKey);
    },
    [focusedStationIdx, handleSelectStation]
  );

  // Keyboard navigation: Left/Right cycle hotspots, Q/E rotate camera side, R resets view, Esc skips intro
  useEffect(() => {
    if (is2DMode) return undefined;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape' && showIntro) {
        handleSkipIntro();
        return;
      }

      if (document.querySelector('[aria-label="Photo lightbox"]')) return;
      if (useAppStore.getState().membershipModalOpen) return;

      const lower = e.key.toLowerCase();
      if (lower === 'q') {
        e.preventDefault();
        handleRotateSide(SIDE_ROTATE_STEP);
      } else if (lower === 'e') {
        e.preventDefault();
        handleRotateSide(-SIDE_ROTATE_STEP);
      } else if (lower === 'r') {
        e.preventDefault();
        handleResetView();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        cycleStation(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cycleStation(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    cycleStation,
    handleResetView,
    handleRotateSide,
    handleSkipIntro,
    is2DMode,
    showIntro,
  ]);

  const switchTo2D = () => {
    playClickSound();
    setView('2d');
    setSearchParams({ view: '2d' });
  };

  const switchTo3D = () => {
    playClickSound();
    setView('3d');
    setSearchParams({});
  };

  if (loading) {
    return (
      <div className="viewport-lock bg-[#F4F6FA]">
        <Loader label="LOADING CLUB" subtitle={`Entering ${slug}...`} forceShow lightMode />
      </div>
    );
  }

  if (notFound || !gym) {
    return (
      <main className="min-h-screen bg-[#F4F6FA] text-slate-900 flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur-xl border border-slate-300 rounded-2xl shadow-xl max-w-md w-full p-8 text-center space-y-4">
          <h1 className="font-display text-4xl tracking-wider text-slate-900">
            CLUB NOT FOUND
          </h1>
          <p className="text-sm text-slate-600">
            We could not find a gym matching &ldquo;{slug}&rdquo;. Walk back to the lobby to pick an active club.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/"
              className="gym-btn px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider"
            >
              Back to 3D Lobby
            </Link>
            <Link
              to="/gyms"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider"
            >
              All Gyms
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (is2DMode) {
    return <Gym2DView gym={gym} onSwitchTo3D={switchTo3D} />;
  }

  const panelMeta = activePanel ? PANEL_META[activePanel] : null;

  const renderPanelContent = () => {
    switch (activePanel) {
      case 'plans':
        return <PlansPanel gym={gym} />;
      case 'facilities':
        return <FacilitiesClassesPanel gym={gym} />;
      case 'trainers':
        return <TrainersPanel gym={gym} />;
      case 'gallery':
        return <GalleryPanel gym={gym} />;
      case 'offers':
        return <OffersPanel gym={gym} />;
      case 'enquiry':
        return <EnquiryContactPanel gym={gym} />;
      default:
        return null;
    }
  };

  return (
    <main className="viewport-lock bg-[#EEF2F7] text-slate-900 select-none">
      {/* 3D Daylight Scene (lazy-loaded) */}
      <Suspense
        fallback={
          <Loader
            label={gym.name}
            subtitle="Building sunlit 3D studio..."
            themeColor={gym.theme_color}
            forceShow
            lightMode
          />
        }
      >
        <LazyGymRoom
          ref={roomRef}
          gym={gym}
          hotspots={ROOM_HOTSPOTS}
          activePanel={activePanel}
          initialPanel={initialPanel}
          onSelectStation={handleSelectStation}
          onIntroComplete={handleIntroComplete}
        />
      </Suspense>

      <Loader
        label={gym.name}
        subtitle={`Entering ${gym.area}...`}
        themeColor={gym.theme_color}
        lightMode
      />

      {/* Daylight Entrance Intro Overlay */}
      {showIntro && (
        <div
          onClick={handleSkipIntro}
          className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-white/90 backdrop-blur-md px-4 text-center cursor-pointer"
        >
          {gym.logo_url && (
            <img
              src={gym.logo_url}
              alt={`${gym.name} logo`}
              className="w-20 h-20 rounded-2xl mb-4 border border-slate-300 shadow-2xl"
              style={{
                boxShadow: `0 12px 32px ${gym.theme_color}44`,
              }}
            />
          )}
          <span
            className="text-[11px] font-bold uppercase tracking-[0.28em] mb-1.5"
            style={{ color: 'var(--gym-ink)' }}
          >
            {gym.area}
          </span>
          <h1 className="font-display text-4xl sm:text-6xl tracking-wider text-slate-900">
            {gym.name}
          </h1>
          <p className="text-sm font-medium text-slate-700 mt-1 max-w-md">{gym.tagline}</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playClickSound();
              handleSkipIntro();
            }}
            className="mt-6 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-xs font-semibold uppercase tracking-widest text-white shadow-lg transition"
          >
            Skip Intro (Esc)
          </button>
        </div>
      )}

      {/* Top Persistent Light HUD */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-20 flex items-center justify-between gap-2 p-3 sm:p-5">
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to="/"
            onClick={() => playClickSound()}
            className="bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg px-3 py-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:bg-white transition shrink-0"
          >
            <ArrowLeft
              className="w-4 h-4"
              style={{ color: 'var(--gym-ink)' }}
            />
            <span className="hidden sm:inline">Back to Lobby</span>
            <span className="sm:hidden">Lobby</span>
          </Link>

          <div className="bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg px-2.5 sm:px-3.5 py-2 rounded-xl flex items-center gap-2 sm:gap-2.5 min-w-0 max-w-[120px] sm:max-w-none">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{
                backgroundColor: 'var(--gym)',
                boxShadow: '0 0 8px var(--gym)',
              }}
            />
            <div className="min-w-0">
              <div className="font-display text-base sm:text-xl tracking-wider text-slate-900 leading-none truncate">
                {gym.name}
              </div>
              <div className="text-[10px] font-medium text-slate-700 truncate hidden sm:block">
                {gym.area} · From Rs {gym.starting_price}/mo
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              openMembershipModal(gym?.slug);
            }}
            aria-label="Open Membership Pass"
            className="bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-900 hover:bg-white flex items-center gap-1.5 transition"
          >
            <CreditCard
              className="w-3.5 h-3.5"
              style={{ color: 'var(--gym-ink)' }}
            />
            <span className="hidden sm:inline">Membership</span>
            <span className="sm:hidden">Pass</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setActivePanel('enquiry', 'Free Trial');
              roomRef.current?.flyToStation('enquiry');
            }}
            className="gym-btn px-2.5 sm:px-4 py-2 rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Book Free Trial</span>
            <span className="sm:hidden">Trial</span>
          </button>

          <button
            type="button"
            onClick={() => {
              toggleSound();
              playClickSound();
            }}
            aria-label={soundOn ? 'Mute UI sounds' : 'Enable UI sounds'}
            title={soundOn ? 'Sound On' : 'Sound Off'}
            className="bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg p-2.5 rounded-xl text-slate-800 hover:bg-white transition"
          >
            {soundOn ? (
              <Volume2
                className="w-4 h-4"
                style={{ color: 'var(--gym-ink)' }}
              />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-600" />
            )}
          </button>

          <button
            type="button"
            onClick={switchTo2D}
            aria-label="Switch to 2D view"
            className="bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg px-3 py-2 rounded-xl text-xs font-semibold text-slate-900 hover:bg-white flex items-center gap-1.5 transition"
          >
            <LayoutGrid
              className="w-3.5 h-3.5"
              style={{ color: 'var(--gym-ink)' }}
            />
            <span className="hidden sm:inline">2D View</span>
          </button>
        </div>
      </header>

      {/* Bottom HUD: Side Camera Rotation + Prev/Next Stations + 6-dot Room Mini-Map */}
      <div className="pointer-events-none fixed bottom-20 md:bottom-6 inset-x-0 z-20 flex flex-col sm:flex-row items-center justify-center gap-2 px-3">
        {/* Camera Side Look Controls (Q / E / R) */}
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg px-2.5 py-1.5 rounded-full flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleRotateSide(SIDE_ROTATE_STEP)}
            aria-label="Rotate camera left (Q)"
            title="Rotate Left (Q)"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-slate-100 text-[11px] font-semibold text-slate-800 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Look L</span>
          </button>

          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset camera view (R)"
            title="Reset View (R)"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-900 transition"
          >
            <Compass
              className="w-3.5 h-3.5"
              style={{ color: 'var(--gym-ink)' }}
            />
            <span>Center</span>
          </button>

          <button
            type="button"
            onClick={() => handleRotateSide(-SIDE_ROTATE_STEP)}
            aria-label="Rotate camera right (E)"
            title="Rotate Right (E)"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-slate-100 text-[11px] font-semibold text-slate-800 transition"
          >
            <span className="hidden lg:inline">Look R</span>
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Station Stepper + 6-dot mini-map */}
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg px-3 py-2 rounded-full flex items-center gap-3">
          <button
            type="button"
            onClick={() => cycleStation(-1)}
            aria-label="Previous station"
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-800 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2" role="group" aria-label="Room station mini-map">
            {MINI_MAP_SPOTS.map((spot) => {
              const isActive = activePanel === spot.panelKey;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    handleSelectStation(spot.panelKey);
                  }}
                  aria-label={`Focus ${spot.label}`}
                  title={spot.label}
                  className={`h-2.5 rounded-full transition-all ${
                    isActive ? 'w-7' : 'w-2.5 bg-slate-400 hover:bg-slate-500'
                  }`}
                  style={
                    isActive
                      ? {
                          backgroundColor: 'var(--gym)',
                          boxShadow: '0 0 10px var(--gym)',
                        }
                      : undefined
                  }
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => cycleStation(1)}
            aria-label="Next station"
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-800 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Bottom Hotspot-Icon Bar */}
      <nav
        aria-label="Gym stations mobile bar"
        className="md:hidden fixed bottom-2 inset-x-2 z-20 bg-white/95 backdrop-blur-md border border-slate-300/90 shadow-lg rounded-2xl px-1.5 py-1.5 flex items-center justify-around gap-1"
      >
        {ROOM_HOTSPOTS.map((spot) => {
          const Icon = HOTSPOT_ICONS[spot.panelKey] || Dumbbell;
          const isActive = activePanel === spot.panelKey;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => {
                playClickSound();
                handleSelectStation(spot.panelKey);
              }}
              aria-label={spot.label}
              className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl text-[9px] font-semibold transition ${
                isActive ? 'text-[#0B0B10]' : 'text-slate-700 hover:text-slate-900'
              }`}
              style={isActive ? { backgroundColor: 'var(--gym)' } : undefined}
            >
              <Icon className="w-3.5 h-3.5 mb-0.5" />
              <span>{spot.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Accessible Keyboard-Focusable ARIA Buttons for all 6 3D Hotspots */}
      <div
        className="sr-only"
        role="region"
        aria-label="Interactive 3D Gym Stations"
      >
        {ROOM_HOTSPOTS.map((spot) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => handleSelectStation(spot.panelKey)}
          >
            {`Open ${spot.label}`}
          </button>
        ))}
      </div>

      {/* Slide-in / Bottom-sheet Light Glass Panel */}
      <PanelShell
        isOpen={Boolean(panelMeta)}
        onClose={handleClosePanel}
        title={panelMeta?.title || ''}
        subtitle={`${gym.name} · ${gym.area}`}
        badge={panelMeta?.badge}
      >
        {renderPanelContent()}
      </PanelShell>

      {/* Hidden Semantic SEO Content for the Gym */}
      <section className="sr-only" aria-label={`${gym.name} full overview`}>
        <h1>{gym.name}</h1>
        <p>{gym.tagline}</p>
        <p>{gym.about}</p>
        <p>
          Address: {gym.address}. Area: {gym.area}. Phone: {gym.phone}.
        </p>
        <h2>Membership Plans</h2>
        <ul>
          {(gym.plans || []).map((p) => (
            <li key={p.id}>
              {p.name} — Rs {p.price} for {p.duration_months} months
            </li>
          ))}
        </ul>
        <h2>Facilities</h2>
        <ul>
          {(gym.facilities || []).map((f) => (
            <li key={f.id}>{f.name}</li>
          ))}
        </ul>
        <h2>Trainers</h2>
        <ul>
          {(gym.trainers || []).map((t) => (
            <li key={t.id}>
              {t.name} — {t.speciality} ({t.experience})
            </li>
          ))}
        </ul>
        <h2>Weekly Classes</h2>
        <ul>
          {(gym.classes || []).map((c) => (
            <li key={c.id}>
              {c.day} {c.time}: {c.name}
            </li>
          ))}
        </ul>
        <h2>Offers</h2>
        <ul>
          {(gym.offers || []).map((o) => (
            <li key={o.id}>
              {o.title} ({o.discount}) valid till {o.valid_till}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
