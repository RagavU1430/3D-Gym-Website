import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import MobileActionBar from '../components/ui/MobileActionBar';
import PlanCard from '../components/ui/PlanCard';
import TrainerCard from '../components/ui/TrainerCard';
import OfferCard from '../components/ui/OfferCard';
import GymCard from '../components/ui/GymCard';
import Lightbox from '../components/ui/Lightbox';
import ModalSheet from '../components/ui/ModalSheet';
import EnquiryForm from '../components/ui/EnquiryForm';
import GPayModal from '../components/ui/GPayModal';
import { DetailSkeleton } from '../components/ui/Skeleton';
import { getGymBySlug, getGyms } from '../services/api';
import { setPageMeta } from '../utils/seo';
import {
  buildWhatsAppUrl,
  DAYS,
  formatINR,
  getFacilityIcon,
  getGymCover,
  normalizeDay,
  readFavourites,
  toggleFavouriteId,
} from '../utils/ui';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'plans', label: 'Plans' },
  { id: 'classes', label: 'Classes' },
  { id: 'trainers', label: 'Trainers' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
];

export default function GymDetailPage({ onToast }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [gym, setGym] = useState(null);
  const [allGyms, setAllGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favourites, setFavourites] = useState(() => readFavourites());

  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [activeDay, setActiveDay] = useState('Mon');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [prefillPlan, setPrefillPlan] = useState('Free Trial');
  const [payPlan, setPayPlan] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([getGymBySlug(slug), getGyms()])
      .then(([found, list]) => {
        if (cancelled) return;
        setGym(found);
        setAllGyms(Array.isArray(list) ? list : []);
        if (found) {
          setPageMeta({
            title: `${found.name} (${found.area}) — GYMVERSE`,
            description: `${found.tagline || ''} ${found.about || ''}`.trim(),
          });
          if (found.classes?.length) {
            setActiveDay(normalizeDay(found.classes[0].day));
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  const openEnquiry = (planName = 'Free Trial') => {
    setPrefillPlan(planName);
    setEnquiryOpen(true);
  };

  const heroImages = useMemo(() => {
    if (!gym) return [];
    const photos = (gym.gallery || []).filter((g) => g.type === 'photo' && g.url).map((g) => g.url);
    const cover = getGymCover(gym);
    return Array.from(new Set([cover, ...photos]));
  }, [gym]);

  const panoramaItem = useMemo(
    () => (gym?.gallery || []).find((g) => g.type === '360') || null,
    [gym]
  );

  const trainerMap = useMemo(() => {
    const map = {};
    (gym?.trainers || []).forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, [gym]);

  const dayClasses = useMemo(
    () => (gym?.classes || []).filter((c) => normalizeDay(c.day) === activeDay),
    [gym, activeDay]
  );

  const bestValuePlanId = useMemo(() => {
    const plans = gym?.plans || [];
    return (
      plans.find((p) => Number(p.duration_months) === 3)?.id ||
      [...plans].sort((a, b) => Number(b.duration_months || 1) - Number(a.duration_months || 1))[0]?.id
    );
  }, [gym]);

  const similarGyms = useMemo(
    () => allGyms.filter((g) => g.slug !== slug).slice(0, 3),
    [allGyms, slug]
  );

  const handleToggleFav = (id) => {
    const res = toggleFavouriteId(id);
    setFavourites(res.list);
    onToast?.(res.added ? 'Saved to favourites' : 'Removed from favourites');
  };

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!gym) {
    return (
      <div className="min-h-[100svh] bg-[#0A0A0B] text-[#F4F4F5]" style={{ '--accent': '#C6FF3D' }}>
        <Navbar />
        <main className="flex min-h-[80svh] flex-col items-center justify-center px-4 text-center">
          <h1 className="font-display-tight text-6xl text-[#F4F4F5]">GYM NOT FOUND.</h1>
          <p className="mt-3 max-w-md text-sm text-[#9B9BA4]">
            We couldn&apos;t find a club matching &ldquo;{slug}&rdquo;.
          </p>
          <Link to="/gyms" className="btn-accent mt-6 inline-flex items-center px-6 text-sm">
            Browse All Gyms
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const accent = gym.theme_color || '#C6FF3D';
  const waUrl = buildWhatsAppUrl(
    gym.whatsapp || gym.phone,
    `Hi ${gym.name}, I visited your page on GYMVERSE and want to book a free trial.`
  );

  return (
    <div
      className="min-h-[100svh] bg-[#0A0A0B] pb-24 text-[#F4F4F5] md:pb-0"
      style={{ '--accent': accent }}
    >
      <Navbar transparentOverHero onOpenTrial={() => openEnquiry('Free Trial')} />

      <main>
        {/* Full-width swipeable image gallery hero */}
        <section className="relative min-h-[58svh] overflow-hidden bg-[#121214] pt-16 sm:min-h-[62svh]">
          <div className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto">
            {heroImages.map((url, idx) => (
              <div key={idx} className="relative h-full w-full shrink-0 snap-center">
                <img
                  src={url}
                  alt={`${gym.name} view ${idx + 1}`}
                  width={1600}
                  height={900}
                  className="photo-mood h-full w-full object-cover"
                />
              </div>
            ))}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/55 to-[#0A0A0B]/40"
          />

          <div className="relative z-10 mx-auto flex min-h-[50svh] max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
            <Link
              to="/gyms"
              className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-white/15 bg-black/60 px-4 text-xs font-semibold uppercase tracking-wider text-[#F4F4F5] backdrop-blur hover:border-[var(--accent)]"
            >
              <ArrowLeft className="h-4 w-4" />
              All Gyms
            </Link>

            <div className="mt-12">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-[#F4F4F5] backdrop-blur">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {Number(gym.rating || 4.7).toFixed(1)}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                    gym.open_now
                      ? 'border border-emerald-400/30 bg-emerald-500/20 text-emerald-300'
                      : 'border border-white/15 bg-black/70 text-[#9B9BA4]'
                  }`}
                >
                  {gym.open_now ? 'Open now' : 'Closed'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-xs text-[#F4F4F5] backdrop-blur">
                  <MapPin className="h-3.5 w-3.5" style={{ color: accent }} />
                  {gym.area}
                </span>
              </div>

              <h1
                className="mt-3 font-display-tight text-[#F4F4F5]"
                style={{ fontSize: 'clamp(2.75rem, 9vw, 6rem)' }}
              >
                {gym.name}
              </h1>
              <p className="mt-2 max-w-2xl text-base text-[#F4F4F5]/85 sm:text-lg">
                {gym.tagline}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openEnquiry('Free Trial')}
                  className="btn-accent inline-flex items-center gap-2 px-6 text-sm uppercase tracking-wider"
                >
                  <Sparkles className="h-4 w-4" />
                  Book Free Trial
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline inline-flex items-center gap-2 px-5 text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <span className="text-sm font-semibold text-[#F4F4F5]">
                  From <span style={{ color: accent }}>{formatINR(gym.starting_price)}</span>/mo
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Sticky horizontal tab bar */}
        <div className="sticky top-16 z-20 border-y border-white/[0.08] bg-[#0A0A0B]/95 backdrop-blur-xl">
          <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabChange(tab.id)}
                  className={`relative min-h-[52px] shrink-0 px-4 text-sm font-semibold transition-colors ${
                    active ? 'text-[#F4F4F5]' : 'text-[#9B9BA4] hover:text-[#F4F4F5]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="gym-detail-tab-underline"
                      className="absolute inset-x-2 bottom-0 h-[3px] rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Content */}
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {activeTab === 'overview' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-8">
                <div>
                  <h2 className="font-display-tight text-3xl text-[#F4F4F5]">About the Club</h2>
                  <p className="mt-3 text-base leading-relaxed text-[#9B9BA4]">{gym.about}</p>
                </div>

                <div>
                  <h3 className="font-display-tight text-2xl text-[#F4F4F5]">Facilities</h3>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {(gym.facilities || []).map((fac) => {
                      const Icon = getFacilityIcon(fac.icon);
                      return (
                        <div
                          key={fac.id}
                          className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#17171A] p-3.5"
                        >
                          <Icon
                            className="h-5 w-5 shrink-0"
                            strokeWidth={1.6}
                            style={{ color: accent }}
                          />
                          <span className="text-sm font-medium text-[#F4F4F5]">{fac.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-5 lg:col-span-4">
                <div className="rounded-[20px] border border-white/[0.08] bg-[#121214] p-5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                    <Clock className="h-4 w-4" style={{ color: accent }} />
                    Hours &amp; Timings
                  </div>
                  <p className="mt-3 text-sm text-[#F4F4F5]">
                    {gym.timings || 'Mon–Sat: 5:30 AM – 10:30 PM · Sun: 7:00 AM – 1:00 PM'}
                  </p>
                  <p className="mt-3 flex items-start gap-2 text-sm text-[#9B9BA4]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accent }} />
                    <span>{gym.address || gym.area}</span>
                  </p>
                </div>

                {gym.offers?.[0] && (
                  <div className="rounded-[20px] border border-[var(--accent)]/50 bg-[#17171A] p-5">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0A0A0B]"
                      style={{ backgroundColor: accent }}
                    >
                      <Tag className="h-3 w-3" />
                      {gym.offers[0].discount}
                    </span>
                    <h3 className="mt-3 font-display-tight text-2xl text-[#F4F4F5]">
                      {gym.offers[0].title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => openEnquiry(gym.offers[0].title)}
                      className="btn-accent mt-4 w-full text-xs uppercase tracking-wider"
                    >
                      Claim Offer
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'plans' && (
            <div className="grid gap-5 md:grid-cols-3">
              {(gym.plans || []).map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  isBestValue={plan.id === bestValuePlanId}
                  onPay={(p) => setPayPlan(p)}
                  onChoose={(p) => openEnquiry(p.name)}
                />
              ))}
            </div>
          )}

          {activeTab === 'classes' && (
            <div>
              <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
                {DAYS.map((day) => {
                  const active = activeDay === day;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setActiveDay(day)}
                      className={`min-h-[44px] shrink-0 rounded-full border px-5 text-sm font-semibold transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[#0A0A0B]'
                          : 'border-white/10 bg-[#17171A] text-[#9B9BA4] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              {dayClasses.length === 0 ? (
                <div className="rounded-[20px] border border-white/[0.08] bg-[#121214] p-10 text-center text-sm text-[#9B9BA4]">
                  No group classes scheduled on {activeDay}. Open gym floor is available.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {dayClasses.map((cls) => {
                    const coach = trainerMap[cls.trainer_id];
                    return (
                      <div
                        key={cls.id}
                        className="rounded-[20px] border border-white/[0.08] bg-[#17171A] p-5"
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                          <Calendar className="h-3.5 w-3.5" />
                          {cls.day} · {cls.time}
                        </span>
                        <h3 className="mt-2 font-display-tight text-2xl text-[#F4F4F5]">
                          {cls.name}
                        </h3>
                        {coach && (
                          <p className="mt-1 text-sm text-[#9B9BA4]">Coach: {coach.name}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'trainers' && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {(gym.trainers || []).map((t, idx) => (
                <TrainerCard
                  key={t.id}
                  trainer={t}
                  index={idx}
                  onBook={(coach) => openEnquiry(`Personal Training (${coach.name})`)}
                />
              ))}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div>
              {panoramaItem && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-white/[0.08] bg-[#121214] p-5">
                  <div>
                    <h3 className="font-display-tight text-2xl text-[#F4F4F5]">
                      360° Studio Panorama
                    </h3>
                    <p className="text-sm text-[#9B9BA4]">
                      Drag to look around the training floor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(panoramaItem)}
                    className="btn-accent inline-flex items-center gap-2 px-5 text-sm uppercase tracking-wider"
                  >
                    <Compass className="h-4 w-4" />
                    Open 360° Tour
                  </button>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(gym.gallery || []).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group relative aspect-[16/10] overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#17171A] text-left"
                  >
                    <img
                      src={item.url}
                      alt={item.title || item.caption || gym.name}
                      width={640}
                      height={400}
                      loading="lazy"
                      className="photo-mood h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 to-transparent p-3.5">
                      <span className="text-xs font-semibold text-[#F4F4F5]">
                        {item.title || item.caption || 'Studio View'}
                      </span>
                      {item.type === '360' && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-[#0A0A0B]"
                          style={{ backgroundColor: accent }}
                        >
                          360°
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-5">
                <div className="rounded-[20px] border border-white/[0.08] bg-[#121214] p-6">
                  <h2 className="font-display-tight text-3xl text-[#F4F4F5]">Visit Us</h2>
                  <p className="mt-2 flex items-start gap-2 text-sm text-[#9B9BA4]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accent }} />
                    <span>{gym.address || gym.area}</span>
                  </p>
                  <p className="mt-2 text-xs text-[#9B9BA4]">
                    Coordinates: {gym.lat?.toFixed(4)}, {gym.lng?.toFixed(4)}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-accent inline-flex items-center justify-center gap-2 px-4 text-sm"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                    <a
                      href={`tel:${gym.phone || ''}`}
                      className="btn-outline inline-flex items-center justify-center gap-2 px-4 text-sm"
                    >
                      <Phone className="h-4 w-4" />
                      Call
                    </a>
                  </div>
                </div>

                {/* Offer card if available */}
                {gym.offers?.[0] && (
                  <OfferCard offer={gym.offers[0]} accentColor={accent} />
                )}
              </div>

              <div className="rounded-[20px] border border-white/[0.08] bg-[#121214] p-6 lg:col-span-7">
                <h2 className="font-display-tight text-3xl text-[#F4F4F5]">Send an Enquiry</h2>
                <p className="mt-1 text-sm text-[#9B9BA4]">
                  Request a free trial, plan pricing, or personal training callback.
                </p>
                <div className="mt-5">
                  <EnquiryForm
                    gymId={gym.id}
                    gymName={gym.name}
                    plans={gym.plans || []}
                    prefillPlan={prefillPlan}
                    onSuccess={() => onToast?.('Enquiry sent!')}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Similar Gyms Carousel */}
        {similarGyms.length > 0 && (
          <section className="border-t border-white/[0.08] bg-[#121214] py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="font-display-tight text-3xl text-[#F4F4F5]">
                Similar <span className="text-stroke">Gyms</span>
              </h2>
              <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible">
                {similarGyms.map((g) => (
                  <div
                    key={g.id}
                    className="w-[80vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none"
                  >
                    <GymCard
                      gym={g}
                      isFavourite={favourites.includes(g.id)}
                      onToggleFavourite={handleToggleFav}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
      <MobileActionBar gym={gym} onFreeTrial={() => openEnquiry('Free Trial')} />

      <Lightbox
        item={lightboxItem}
        items={gym.gallery || []}
        onClose={() => setLightboxItem(null)}
        onNavigate={setLightboxItem}
      />

      <ModalSheet
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        title={`Enquire · ${gym.name}`}
        subtitle="Lock a free trial or reserve your preferred plan."
      >
        <EnquiryForm
          gymId={gym.id}
          gymName={gym.name}
          plans={gym.plans || []}
          prefillPlan={prefillPlan}
          onSuccess={() => {
            onToast?.(`Enquiry sent to ${gym.name}!`);
            window.setTimeout(() => setEnquiryOpen(false), 1200);
          }}
        />
      </ModalSheet>

      <GPayModal
        open={Boolean(payPlan)}
        onClose={() => setPayPlan(null)}
        gym={gym}
        plan={payPlan}
        onSuccess={(msg) => onToast?.(msg)}
      />
    </div>
  );
}
