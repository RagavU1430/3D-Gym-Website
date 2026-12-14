import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Award,
  Box,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Dumbbell,
  ExternalLink,
  Flame,
  HeartPulse,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Send,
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
import { getGymBySlug, submitEnquiry } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';
import { setPageMeta } from '../utils/seo';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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

function normalizeDay(day = '') {
  const short = String(day).trim().slice(0, 3).toLowerCase();
  return DAYS.find((d) => d.toLowerCase() === short) || 'Mon';
}

function getCountdownParts(validTill) {
  const raw = String(validTill || '').trim();
  const isoString = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59` : raw;
  const target = new Date(isoString).getTime();
  if (Number.isNaN(target)) return { days: 0, hours: 0, mins: 0, secs: 0, expired: true };
  const diff = Math.max(0, target - Date.now());
  if (diff === 0) return { days: 0, hours: 0, mins: 0, secs: 0, expired: true };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs, expired: false };
}

export default function Gym2DView({ gym: propGym = null, onSwitchTo3D }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const setView = useAppStore((s) => s.setView);

  const [gym, setGym] = useState(propGym);
  const [loading, setLoading] = useState(!propGym);
  const [error, setError] = useState('');

  const [activeDay, setActiveDay] = useState('Mon');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [panOffset, setPanOffset] = useState(50);
  const [nowTick, setNowTick] = useState(Date.now());
  const [selectedCardPlan, setSelectedCardPlan] = useState(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    plan_interest: 'Free Trial',
    message: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Sync if propGym updates
  useEffect(() => {
    if (propGym) {
      setGym(propGym);
      setLoading(false);
    }
  }, [propGym]);

  // Fetch if rendered standalone
  useEffect(() => {
    if (propGym || !slug) return;
    let cancelled = false;
    setLoading(true);
    getGymBySlug(slug)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setError('Gym not found.');
        } else {
          setGym(data);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Unable to load gym details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [propGym, slug]);

  // Set page meta & default active day
  useEffect(() => {
    if (!gym) return;
    setPageMeta({
      title: `${gym.name} (${gym.area}) — GYMVERSE`,
      description: `${gym.tagline} ${gym.about}`,
    });
    if (gym.classes?.length) {
      setActiveDay(normalizeDay(gym.classes[0].day));
    }
  }, [gym]);

  // Live countdown ticker for offers
  useEffect(() => {
    if (!gym?.offers?.length) return undefined;
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [gym?.offers?.length]);

  const trainerMap = useMemo(() => {
    const map = {};
    (gym?.trainers || []).forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, [gym?.trainers]);

  const dayClasses = useMemo(() => {
    return (gym?.classes || []).filter((c) => normalizeDay(c.day) === activeDay);
  }, [gym?.classes, activeDay]);

  const handleSwitch3D = () => {
    playClickSound();
    setView('3d');
    if (onSwitchTo3D) {
      onSwitchTo3D();
    } else if (gym?.slug) {
      navigate(`/gym/${gym.slug}`);
    } else {
      navigate('/');
    }
  };

  const prefillAndScrollToContact = (interestLabel, messageText = '') => {
    playClickSound();
    setForm((prev) => ({
      ...prev,
      plan_interest: interestLabel,
      message: messageText || prev.message,
    }));
    setSubmitted(false);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    playClickSound();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your name.';
    if (!/^[+\d\s-]{7,15}$/.test(form.phone.trim())) {
      errs.phone = 'Please enter a valid phone number.';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await submitEnquiry(gym.id, form);
      setSubmitted(true);
      setForm({ name: '', phone: '', plan_interest: 'Free Trial', message: '' });
    } catch (err) {
      setFormErrors({ submit: err?.message || 'Failed to send enquiry.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] text-slate-900">
        <Navbar />
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-12">
          <div className="h-56 animate-pulse rounded-2xl bg-slate-200/75" />
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200/75" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !gym) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] text-slate-900">
        <Navbar />
        <main className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="font-display text-4xl tracking-wide text-slate-900">GYM NOT FOUND</h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'We could not find that club in GYMVERSE.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/gyms" className="gym-btn rounded-xl px-5 py-2.5 text-xs uppercase">
              Browse All Gyms
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs uppercase text-slate-800 hover:bg-slate-50"
            >
              3D Lobby
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const themeColor = gym.theme_color || '#FF3B3B';
  const gymInk = `color-mix(in srgb, ${themeColor} 68%, #0F172A)`;
  const whatsappClean = String(gym.whatsapp || gym.phone || '').replace(/[^\d]/g, '');
  const whatsappHref = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    `Hi ${gym.name}, I found your club on GYMVERSE and would like to book a free trial.`
  )}`;

  const bestPlanId =
    gym.plans?.find((p) => Number(p.duration_months) === 3)?.id || gym.plans?.[1]?.id;

  return (
    <div
      className="min-h-screen bg-[#F4F6FA] text-slate-900"
      style={{ '--gym': themeColor, '--gym-ink': gymInk }}
    >
      <Navbar gymName={gym.name} onSwitchTo3D={handleSwitch3D} />

      {/* Section jump bar */}
      <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 overflow-x-auto px-4 py-2.5 sm:px-6">
          <Link
            to="/gyms"
            onClick={playClickSound}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Gyms
          </Link>
          <nav aria-label="Gym sections" className="flex items-center gap-4 text-xs font-medium">
            <a href="#membership" className="shrink-0 text-slate-600 hover:text-slate-900">
              Membership
            </a>
            <a href="#plans" className="shrink-0 text-slate-600 hover:text-slate-900">
              Plans
            </a>
            <a href="#facilities" className="shrink-0 text-slate-600 hover:text-slate-900">
              Classes
            </a>
            <a href="#trainers" className="shrink-0 text-slate-600 hover:text-slate-900">
              Trainers
            </a>
            <a href="#gallery" className="shrink-0 text-slate-600 hover:text-slate-900">
              Gallery
            </a>
            <a href="#offers" className="shrink-0 text-slate-600 hover:text-slate-900">
              Offers
            </a>
            <a href="#contact" className="shrink-0 font-semibold" style={{ color: gymInk }}>
              Book
            </a>
          </nav>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 lg:py-10">
        {/* 1. Architectural Club Hero */}
        <section className="glass-panel relative overflow-hidden">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="relative min-h-[260px] overflow-hidden bg-slate-900 lg:col-span-5">
              <img
                src={
                  gym.cover_image ||
                  gym.gallery?.find((g) => g.type === 'photo')?.url ||
                  '/images/hero-studio.jpg'
                }
                alt={`${gym.name} interior studio`}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5"
                style={{ backgroundColor: themeColor, boxShadow: `0 0 18px ${themeColor}` }}
              />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span className="text-xs font-bold text-slate-900">{gym.rating} Rated</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs font-medium text-slate-600">{gym.area}</span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    gym.open_now
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {gym.open_now ? 'Open Now' : 'Closed'}
                </span>
              </div>
            </div>

            <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  {gym.logo_url && (
                    <img
                      src={gym.logo_url}
                      alt={`${gym.name} emblem`}
                      className="h-12 w-12 rounded-2xl border border-slate-200 bg-slate-900 object-cover"
                    />
                  )}
                  <div>
                    <h1 className="font-display text-4xl leading-none tracking-wider text-slate-900 sm:text-5xl">
                      {gym.name}
                    </h1>
                    <p className="mt-1 text-base font-semibold" style={{ color: gymInk }}>
                      {gym.tagline}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">{gym.about}</p>

                <div className="mt-4 grid gap-2 text-xs text-slate-700 sm:grid-cols-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 shrink-0" style={{ color: gymInk }} />
                    {gym.timings || '5:30 AM – 10:00 PM'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0" style={{ color: gymInk }} />
                    {gym.address}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    Memberships from
                  </p>
                  <p className="font-display text-3xl text-slate-900">
                    Rs {gym.starting_price}
                    <span className="font-sans text-xs font-normal text-slate-500"> / month</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => prefillAndScrollToContact('Free Trial')}
                    className="gym-btn rounded-xl px-4 py-2.5 text-xs uppercase tracking-wider"
                  >
                    Book Free Trial
                  </button>
                  <button
                    type="button"
                    onClick={handleSwitch3D}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-800 hover:bg-slate-50"
                  >
                    <Box className="h-4 w-4" style={{ color: gymInk }} />
                    Enter 3D Studio
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${gym.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Digital Membership Card + Plans */}
        <section
          id="membership"
          aria-labelledby="membership-card-heading"
          className="grid items-center gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: gymInk }}>
              Club Member Pass
            </p>
            <h2
              id="membership-card-heading"
              className="mt-1 font-display text-3xl tracking-wide text-slate-900"
            >
              {gym.name} MEMBERSHIP CARD
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Switch between Monthly, Quarterly, and Yearly tiers directly on your digital club pass,
              then claim your trial or membership in one tap.
            </p>
          </div>
          <div className="lg:col-span-7">
            <MembershipCard
              gym={gym}
              selectedPlan={selectedCardPlan}
              plans={gym.plans || []}
              onSelectPlan={setSelectedCardPlan}
              onClaim={(plan) =>
                prefillAndScrollToContact(plan?.name || 'Membership Pass')
              }
              theme="light"
            />
          </div>
        </section>

        <section id="plans" aria-labelledby="plans-heading">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: gymInk }}>
                Transparent Pricing
              </p>
              <h2 id="plans-heading" className="mt-1 font-display text-3xl tracking-wide text-slate-900">
                MEMBERSHIP PLANS
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {(gym.plans || []).map((plan) => {
              const isBest = plan.id === bestPlanId;
              return (
                <article
                  key={plan.id}
                  className={`glass-panel relative flex flex-col justify-between p-6 ${
                    isBest ? 'gym-glow-border' : ''
                  }`}
                >
                  {isBest && (
                    <span
                      className="absolute -top-3 right-5 rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B0B10]"
                      style={{ backgroundColor: 'var(--gym)' }}
                    >
                      Best Value
                    </span>
                  )}

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl tracking-wide text-slate-900">{plan.name}</h3>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                        {plan.duration_months} {plan.duration_months === 1 ? 'month' : 'months'}
                      </span>
                    </div>

                    <p className="mt-3 font-display text-4xl text-slate-900">
                      Rs {plan.price}
                      <span className="font-sans text-xs font-normal text-slate-500">
                        {' '}
                        / {plan.duration_months === 1 ? 'mo' : `${plan.duration_months} mos`}
                      </span>
                    </p>

                    <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                      {(plan.features || []).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: gymInk }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => prefillAndScrollToContact(plan.name)}
                    className={`mt-6 w-full rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                      isBest
                        ? 'gym-btn'
                        : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    Choose {plan.name}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. Facilities & Weekly Classes */}
        <section id="facilities" aria-labelledby="facilities-heading" className="grid gap-8 lg:grid-cols-12">
          <div className="glass-panel p-6 lg:col-span-5">
            <h2 id="facilities-heading" className="font-display text-3xl tracking-wide text-slate-900">
              FACILITIES
            </h2>
            <p className="mt-1 text-xs text-slate-600">Equipment &amp; amenities included with membership</p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {(gym.facilities || []).map((fac) => {
                const Icon = ICON_MAP[fac.icon] || Dumbbell;
                return (
                  <div
                    key={fac.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200"
                      style={{ color: gymInk }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium text-slate-800">{fac.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-panel p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-3xl tracking-wide text-slate-900">WEEKLY CLASSES</h2>
                <p className="mt-1 text-xs text-slate-600">Select a day to inspect live group sessions</p>
              </div>
              <Calendar className="h-5 w-5" style={{ color: gymInk }} />
            </div>

            <div role="tablist" aria-label="Class schedule days" className="mt-5 flex flex-wrap gap-1.5">
              {DAYS.map((day) => {
                const active = activeDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      playClickSound();
                      setActiveDay(day);
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'gym-btn'
                        : 'border border-slate-200 bg-slate-100 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-3">
              {dayClasses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                  Open gym floor training all day on {activeDay}. No scheduled group classes.
                </div>
              ) : (
                dayClasses.map((cls) => {
                  const coach = trainerMap[cls.trainer_id];
                  return (
                    <div
                      key={cls.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">{cls.name}</h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Coach: {coach ? coach.name : 'Floor Specialist'}
                        </p>
                      </div>
                      <span
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-xs font-semibold"
                        style={{ color: gymInk }}
                      >
                        {cls.time}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* 4. Trainers */}
        <section id="trainers" aria-labelledby="trainers-heading">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5" style={{ color: gymInk }} />
            <h2 id="trainers-heading" className="font-display text-3xl tracking-wide text-slate-900">
              MEET THE TRAINERS
            </h2>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(gym.trainers || []).map((trainer) => (
              <article key={trainer.id} className="glass-panel flex flex-col justify-between overflow-hidden p-4">
                <div>
                  <div className="aspect-[3/4] overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                    {trainer.photo_url ? (
                      <img
                        src={trainer.photo_url}
                        alt={trainer.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-4xl text-white/85">
                        {trainer.name?.slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-slate-900">{trainer.name}</h3>
                  <p className="text-xs font-medium" style={{ color: gymInk }}>
                    {trainer.speciality}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-600">
                    <Award className="h-3.5 w-3.5" />
                    {trainer.experience}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    prefillAndScrollToContact(
                      `PT Session - ${trainer.name}`,
                      `I'd like to book a training session with ${trainer.name}.`
                    )
                  }
                  className="mt-4 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-800 hover:bg-slate-50"
                >
                  Book Session
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Gallery */}
        <section id="gallery" aria-labelledby="gallery-heading">
          <div className="flex items-center justify-between">
            <h2 id="gallery-heading" className="font-display text-3xl tracking-wide text-slate-900">
              FLOOR GALLERY &amp; 360° PREVIEWS
            </h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(gym.gallery || []).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setPanOffset(50);
                  setLightboxItem({ ...item, index: idx + 1 });
                }}
                className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gym)]"
              >
                <img
                  src={item.url}
                  alt={item.title || item.caption || `${gym.name} view ${idx + 1}`}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3">
                  <span className="text-xs font-medium text-white">
                    {item.title || item.caption || (item.type === '360' ? '360° Arena View' : `Zone #${idx + 1}`)}
                  </span>
                  {item.type === '360' && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0B0B10]"
                      style={{ backgroundColor: 'var(--gym)' }}
                    >
                      <Compass className="h-3 w-3" />
                      360°
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 6. Offers */}
        {gym.offers?.length > 0 && (
          <section id="offers" aria-labelledby="offers-heading">
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5" style={{ color: gymInk }} />
              <h2 id="offers-heading" className="font-display text-3xl tracking-wide text-slate-900">
                LIMITED-TIME OFFERS
              </h2>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {gym.offers.map((offer) => {
                // Depend on nowTick so countdown updates live every second
                void nowTick;
                const cd = getCountdownParts(offer.valid_till);
                return (
                  <article key={offer.id} className="glass-panel gym-glow-border p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold uppercase text-[#0B0B10]"
                          style={{ backgroundColor: 'var(--gym)' }}
                        >
                          <Sparkles className="h-3 w-3" />
                          {offer.discount}
                        </span>
                        <h3 className="mt-3 font-display text-2xl tracking-wide text-slate-900">
                          {offer.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">Valid till {offer.valid_till}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => prefillAndScrollToContact(`Offer: ${offer.title}`)}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-800 hover:bg-slate-50"
                      >
                        Claim Offer
                      </button>
                    </div>

                    <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: 'Days', val: cd.days },
                        { label: 'Hrs', val: cd.hours },
                        { label: 'Min', val: cd.mins },
                        { label: 'Sec', val: cd.secs },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="rounded-xl border border-slate-200 bg-slate-50 py-2.5"
                        >
                          <div className="font-mono text-xl font-bold text-slate-900">
                            {String(unit.val).padStart(2, '0')}
                          </div>
                          <div className="text-[10px] uppercase tracking-wider text-slate-500">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* 7. Contact / Enquiry + Map */}
        <section id="contact" aria-labelledby="contact-heading" className="grid gap-8 lg:grid-cols-12">
          <div className="glass-panel p-6 sm:p-8 lg:col-span-7">
            <h2 id="contact-heading" className="font-display text-3xl tracking-wide text-slate-900">
              BOOK FREE TRIAL OR ENQUIRE
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Leave your details and {gym.name} will call or WhatsApp you shortly.
            </p>

            {submitted && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-800"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold">Enquiry submitted to {gym.name}!</p>
                  <p className="mt-0.5 text-xs text-emerald-700">
                    Our front desk has logged your request and will reach out soon.
                  </p>
                </div>
              </div>
            )}

            {formErrors.submit && (
              <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {formErrors.submit}
              </div>
            )}

            <form onSubmit={handleEnquirySubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="enq-name" className="block text-xs font-medium text-slate-700">
                  Your Name *
                </label>
                <input
                  id="enq-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Arjun Kumar"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none"
                />
                {formErrors.name && <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>}
              </div>

              <div>
                <label htmlFor="enq-phone" className="block text-xs font-medium text-slate-700">
                  Phone / WhatsApp *
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none"
                />
                {formErrors.phone && <p className="mt-1 text-xs text-red-600">{formErrors.phone}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="enq-interest" className="block text-xs font-medium text-slate-700">
                  Interested In
                </label>
                <select
                  id="enq-interest"
                  value={form.plan_interest}
                  onChange={(e) => setForm((f) => ({ ...f, plan_interest: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[var(--gym)] focus:outline-none"
                >
                  <option value="Free Trial">Free 1-Day Trial Pass</option>
                  {(gym.plans || []).map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} (Rs {p.price})
                    </option>
                  ))}
                  {(gym.trainers || []).map((t) => (
                    <option key={t.id} value={`PT Session - ${t.name}`}>
                      PT Session — {t.name}
                    </option>
                  ))}
                  {(gym.offers || []).map((o) => (
                    <option key={o.id} value={`Offer: ${o.title}`}>
                      Offer — {o.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="enq-message" className="block text-xs font-medium text-slate-700">
                  Message / Preferred Timing
                </label>
                <textarea
                  id="enq-message"
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Preferred visit time or fitness goals..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="gym-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs uppercase tracking-wider disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </div>
            </form>
          </div>

          <div className="glass-panel flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <h3 className="font-display text-2xl tracking-wide text-slate-900">VISIT &amp; CONNECT</h3>
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: gymInk }} />
                  <span>{gym.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0" style={{ color: gymInk }} />
                  <span>{gym.timings || '5:00 AM – 10:00 PM'}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0" style={{ color: gymInk }} />
                  <span>{gym.phone}</span>
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-emerald-700 hover:bg-emerald-100"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${gym.phone}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-800 hover:bg-slate-50"
                >
                  <Phone className="h-4 w-4" />
                  Call Club
                </a>
              </div>
            </div>

            {/* Interactive-style SVG/CSS Map Placeholder */}
            <div className="relative mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-4">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(15,23,42,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.08) 1px, transparent 1px)',
                  backgroundSize: '26px 26px',
                }}
              />
              <div className="relative flex h-40 flex-col items-center justify-center text-center">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-lg"
                  style={{
                    backgroundColor: 'var(--gym)',
                    boxShadow: `0 0 24px ${themeColor}`,
                  }}
                >
                  <MapPin className="h-5 w-5 text-[#0B0B10]" />
                </div>
                <p className="mt-2 rounded-lg border border-slate-200 bg-white/95 px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                  {gym.name} — {gym.area}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-600">
                  {gym.lat?.toFixed(4)}° N, {gym.lng?.toFixed(4)}° E
                </p>
                <a
                  href={`https://maps.google.com/?q=${gym.lat},${gym.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
                  style={{ color: gymInk }}
                >
                  Open in Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox / 360° Preview Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
        >
          <div className="glass-panel relative w-full max-w-3xl overflow-hidden p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-display text-xl tracking-wide text-slate-900">
                  {lightboxItem.title || lightboxItem.caption || `${gym.name} — View ${lightboxItem.index}`}
                </span>
                {lightboxItem.type === '360' && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0B0B10]"
                    style={{ backgroundColor: 'var(--gym)' }}
                  >
                    360° Panorama
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close gallery preview"
                className="rounded-lg border border-slate-200 bg-slate-100 p-1.5 text-slate-700 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-black">
              <img
                src={lightboxItem.url}
                alt={lightboxItem.title || lightboxItem.caption || gym.name}
                className="max-h-[65vh] w-full object-cover transition-all duration-150"
                style={
                  lightboxItem.type === '360'
                    ? { objectPosition: `${panOffset}% 50%`, transform: 'scale(1.12)' }
                    : undefined
                }
              />
            </div>

            {lightboxItem.type === '360' && (
              <div className="mt-3 flex items-center gap-3">
                <label htmlFor="pan-360" className="text-xs text-slate-600">
                  Pan 360°:
                </label>
                <input
                  id="pan-360"
                  type="range"
                  min={0}
                  max={100}
                  value={panOffset}
                  onChange={(e) => setPanOffset(Number(e.target.value))}
                  className="flex-1 accent-[var(--gym)]"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
