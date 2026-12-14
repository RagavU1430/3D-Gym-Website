import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  CheckCircle2,
  Compass,
  Dumbbell,
  LayoutGrid,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/ui/Navbar';
import MembershipCard from '../components/ui/MembershipCard';
import { submitEnquiry } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';

const STEPS = [
  {
    icon: Compass,
    image: '/images/gym-strength.jpg',
    title: 'Walk the 3D Corridor',
    desc: 'Browse local fitness clubs in an interactive neon corridor. Filter by area, hours, or starting price.',
  },
  {
    icon: Box,
    image: '/images/gym-hiit.jpg',
    title: 'Tour Every Station',
    desc: 'Step inside any gym room to inspect equipment, plans, weekly classes, trainers, and 360° previews—or switch to fast 2D.',
  },
  {
    icon: ShieldCheck,
    image: '/images/gym-boutique.jpg',
    title: 'Own Your Club Page',
    desc: 'Gym owners get a real-time locker-room dashboard to update pricing, classes, offers, theme color, and member leads.',
  },
];

export default function AboutPage() {
  const setView = useAppStore((s) => s.setView);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);
  const [selectedTierIndex, setSelectedTierIndex] = useState(1);

  const previewGym = {
    name: 'GYMVERSE ALL-ACCESS',
    slug: 'iron-forge',
    area: '8 Partner Clubs · Citywide',
    theme_color: '#19E3FF',
    starting_price: 999,
    plans: [
      {
        id: 'gv-m',
        name: 'Starter Monthly',
        price: 999,
        duration_months: 1,
        features: ['Full gym floor access', 'Locker & shower access', 'Free 1-day trial pass'],
      },
      {
        id: 'gv-q',
        name: 'Pro Quarterly',
        price: 2699,
        duration_months: 3,
        features: ['All Monthly perks', '2 PT form-check sessions', 'Group HIIT & mobility'],
      },
      {
        id: 'gv-y',
        name: 'Titanium Yearly',
        price: 8999,
        duration_months: 12,
        features: ['Unlimited floor & classes', 'Monthly InBody scan', '30-day freeze option'],
      },
    ],
  };
  const [form, setForm] = useState({
    gymName: '',
    ownerName: '',
    area: '',
    phone: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const next = {};
    if (!form.gymName.trim()) next.gymName = 'Enter your gym or studio name.';
    if (!form.ownerName.trim()) next.ownerName = 'Enter contact person name.';
    if (!form.area.trim()) next.area = 'Enter city or neighborhood area.';
    if (!/^[+\d\s-]{7,15}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone / WhatsApp number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    playClickSound();
    const validationErrors = validate();
    setErrors(validationErrors);
    setSubmitError('');

    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await submitEnquiry('platform-partner', {
        name: `${form.ownerName.trim()} (${form.gymName.trim()})`,
        phone: form.phone.trim(),
        plan_interest: `Partner Onboarding - ${form.area.trim()}`,
        message: [form.email ? `Email: ${form.email.trim()}` : '', form.message.trim()]
          .filter(Boolean)
          .join(' | '),
      });
      setSubmitted(true);
      setForm({
        gymName: '',
        ownerName: '',
        area: '',
        phone: '',
        email: '',
        message: '',
      });
    } catch (err) {
      setSubmitError(err?.message || 'Unable to submit partner request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900" style={{ '--gym': '#19E3FF' }}>
      <Navbar backToLobby />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        {/* Hero + Membership Card Preview */}
        <section className="glass-panel relative overflow-hidden p-8 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
            style={{ background: 'radial-gradient(circle, #19E3FF, transparent 70%)' }}
          />
          <div className="relative grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-sky-700">
                <Sparkles className="h-3.5 w-3.5" />
                About GYMVERSE
              </span>
              <h1 className="mt-4 font-display text-4xl tracking-wider text-slate-900 sm:text-5xl">
                LOCAL GYMS. ONE IMMERSIVE WORLD.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                GYMVERSE connects neighborhood strength clubs, CrossFit boxes, and boutique studios
                into a unified 3D showroom—backed by an accessible 2D directory so every member can
                explore equipment, transparent membership plans, class schedules, and trainers on any
                device.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/"
                  onClick={() => {
                    playClickSound();
                    setView('3d');
                  }}
                  className="gym-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs uppercase tracking-wider"
                >
                  <Box className="h-4 w-4" />
                  Walk the 3D Lobby
                </Link>
                <Link
                  to="/gyms"
                  onClick={() => {
                    playClickSound();
                    setView('2d');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-800 hover:bg-slate-50"
                >
                  <LayoutGrid className="h-4 w-4" />
                  Explore 2D Directory
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
                <img
                  src="/images/hero-studio.jpg"
                  alt="GYMVERSE architectural partner club interior"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-900 backdrop-blur-md">
                  8 Local Clubs • 3D &amp; 2D Tours
                </span>
              </div>
              <MembershipCard
                gym={previewGym}
                selectedPlan={previewGym.plans[selectedTierIndex]}
                plans={previewGym.plans}
                onSelectPlan={(plan) => {
                  const idx = previewGym.plans.findIndex((p) => p.id === plan.id);
                  if (idx !== -1) setSelectedTierIndex(idx);
                }}
                onClaim={() => openMembershipModal('iron-forge')}
                theme="light"
              />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-it-works-heading" className="mt-12">
          <h2 id="how-it-works-heading" className="font-display text-3xl tracking-wide text-slate-900">
            HOW GYMVERSE WORKS
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <article key={step.title} className="glass-panel overflow-hidden">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                    <img
                      src={step.image}
                      alt={step.title}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 font-display text-lg text-slate-900 backdrop-blur-md">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* How local gyms join + Partner form */}
        <section
          aria-labelledby="partner-join-heading"
          className="mt-12 grid gap-8 lg:grid-cols-5"
        >
          <div className="glass-panel flex flex-col justify-between p-7 lg:col-span-2">
            <div>
              <div className="flex items-center gap-2 text-sky-700">
                <Dumbbell className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-widest">
                  For Gym Owners
                </span>
              </div>
              <h2
                id="partner-join-heading"
                className="mt-3 font-display text-3xl tracking-wide text-slate-900"
              >
                PUT YOUR CLUB ON THE CORRIDOR
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Local clubs join GYMVERSE with zero 3D setup headache. Your custom neon door and
                3D room are automatically skinned with your brand color, plans, trainers, and
                offers.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>Custom 3D showroom door + full SEO-ready 2D page</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>Live admin locker dashboard for plans, offers &amp; leads</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>Direct WhatsApp &amp; phone trial booking with zero commission</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-600">Already a partner club?</p>
              <Link
                to="/admin/login"
                onClick={playClickSound}
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline"
              >
                Open Gym Owner Locker Login →
              </Link>
            </div>
          </div>

          <div className="glass-panel p-7 lg:col-span-3">
            <h3 className="font-display text-2xl tracking-wide text-slate-900">
              PARTNER ENQUIRY FORM
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Tell us about your gym and our onboarding team will set up your 3D door.
            </p>

            {submitted && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-800"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold">Partner enquiry received!</p>
                  <p className="mt-0.5 text-xs text-emerald-700">
                    Thanks for applying to GYMVERSE. We&apos;ll reach out on WhatsApp or phone
                    within 24 hours to activate your club door.
                  </p>
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-700"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="partner-gym-name" className="block text-xs font-medium text-slate-700">
                  Gym / Club Name *
                </label>
                <input
                  id="partner-gym-name"
                  type="text"
                  value={form.gymName}
                  onChange={(e) => setForm((f) => ({ ...f, gymName: e.target.value }))}
                  placeholder="e.g. Apex Barbell Club"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
                {errors.gymName && <p className="mt-1 text-xs text-red-600">{errors.gymName}</p>}
              </div>

              <div>
                <label htmlFor="partner-owner-name" className="block text-xs font-medium text-slate-700">
                  Owner / Manager Name *
                </label>
                <input
                  id="partner-owner-name"
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => setForm((f) => ({ ...f, ownerName: e.target.value }))}
                  placeholder="e.g. Karthik Sundar"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
                {errors.ownerName && (
                  <p className="mt-1 text-xs text-red-600">{errors.ownerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="partner-area" className="block text-xs font-medium text-slate-700">
                  Area / Locality *
                </label>
                <input
                  id="partner-area"
                  type="text"
                  value={form.area}
                  onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                  placeholder="e.g. Anna Salai, Chennai"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
                {errors.area && <p className="mt-1 text-xs text-red-600">{errors.area}</p>}
              </div>

              <div>
                <label htmlFor="partner-phone" className="block text-xs font-medium text-slate-700">
                  Phone / WhatsApp *
                </label>
                <input
                  id="partner-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="partner-email" className="block text-xs font-medium text-slate-700">
                  Email (Optional)
                </label>
                <input
                  id="partner-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="owner@yourgym.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="partner-message" className="block text-xs font-medium text-slate-700">
                  Equipment / Facilities Highlights
                </label>
                <textarea
                  id="partner-message"
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell us about your floor size, specialities, or preferred launch date..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="gym-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs uppercase tracking-wider disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Submitting...' : 'Request Club Onboarding'}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
