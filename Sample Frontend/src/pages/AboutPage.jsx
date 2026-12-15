import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Palette,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import EnquiryForm from '../components/ui/EnquiryForm';
import { APP_CONFIG } from '../config';
import { prefersReducedMotion } from '../utils/device';
import { setPageMeta } from '../utils/seo';
import { buildWhatsAppUrl } from '../utils/ui';

const BENEFITS = [
  {
    icon: Palette,
    title: 'Your Brand Color & Page',
    desc: 'Every club gets a clean mobile page themed with its own accent color, photos, and pricing.',
  },
  {
    icon: MessageCircle,
    title: 'Direct WhatsApp & GPay',
    desc: 'Members book free trials or pay exact membership amounts straight to your club UPI ID.',
  },
  {
    icon: ShieldCheck,
    title: 'Simple Owner Dashboard',
    desc: 'Update plans, trainers, weekly classes, UPI QR codes, and photos in seconds.',
  },
  {
    icon: BarChart3,
    title: 'Built for Mobile Discovery',
    desc: 'Fast load times, zero clutter, and filterable listings so nearby prospects find you first.',
  },
];

const STATS = [
  { value: '8+', label: 'Partner Clubs' },
  { value: '30+', label: 'Verified Coaches' },
  { value: '6K+', label: 'Active Members' },
  { value: '100%', label: 'Transparent Pricing' },
];

export default function AboutPage({ onToast }) {
  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    setPageMeta({
      title: 'About & Partner With Us — GYMVERSE',
      description:
        'Learn how GYMVERSE helps unisex local gyms stand out online and accept direct GPay membership payments.',
    });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const hero = heroRef.current;
    if (!video || !hero) return undefined;

    let inView = true;
    const tryPlay = () => {
      if (prefersReducedMotion() || document.hidden || !inView) return;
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

    let observer;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0].isIntersecting;
          if (inView) tryPlay();
          else video.pause();
        },
        { threshold: 0.05 }
      );
      observer.observe(hero);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, []);

  const scrollToNext = () => {
    const el = document.getElementById('about-content');
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <div
      className="min-h-[100svh] bg-[#031B4A] text-white"
      style={{ '--accent': '#10409C', '--accent-secondary': '#032568' }}
    >
      <Navbar transparentOverHero />

      {/* FIXED BACKGROUND VIDEO LAYER */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#032568]"
        aria-hidden="true"
      >
        <video
          ref={videoRef}
          src="/assets/about-vid.mp4"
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
        aria-label="About GYMVERSE hero"
      >
        <div className="relative z-10 mx-auto max-w-5xl">
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="font-volta-display text-white"
            style={{ fontSize: 'clamp(3.25rem, 11vw, 9.5rem)', lineHeight: 0.94 }}
          >
            STRONGER TOGETHER
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-5 max-w-xl text-base text-white/85 sm:text-lg"
          >
            One community. Every body. Built for real progress.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex items-center justify-center"
          >
            <button
              type="button"
              onClick={scrollToNext}
              className="btn-volta-white inline-flex min-h-[48px] items-center justify-center px-7 text-sm"
            >
              Meet Our Coaches
            </button>
          </motion.div>
        </div>

        {/* Scroll-down arrow */}
        <button
          type="button"
          onClick={scrollToNext}
          aria-label="Scroll down to about content"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-white/25 bg-white/10 p-2.5 text-white/90 backdrop-blur transition-colors hover:bg-white/20"
        >
          <ChevronDown className="h-5 w-5 animate-bounce" strokeWidth={1.8} />
        </button>
      </section>

      {/* EXISTING ABOUT CONTENT OVER FEATHERED COBALT GLASS SHEET (no hard blur line) */}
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
          id="about-content"
          className="mx-auto max-w-7xl scroll-mt-16 px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-20"
        >
          {/* Our Story */}
          <section className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#93C5FD]">
                Our Story
              </p>
              <h2
                className="font-grotesk mt-2 font-normal tracking-tight text-white"
                style={{ fontSize: 'clamp(2.3rem, 5.5vw, 4.2rem)', lineHeight: 1.04 }}
              >
                Built for <span className="text-white/60">modern unisex</span> gyms.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                Great neighborhood gyms shouldn&apos;t rely on scattered social posts and DMs for
                prices. GYMVERSE puts every club&apos;s space, coaches, live schedules, and exact
                GPay membership plans into one clean, welcoming platform.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#partner"
                  className="btn-volta-white inline-flex min-h-[46px] items-center gap-2 px-6 text-sm"
                >
                  List Your Gym
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  to="/gyms"
                  className="inline-flex min-h-[46px] items-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
                >
                  Explore Clubs
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[28px] bg-[#032568] shadow-sm lg:col-span-5">
              <img
                src="/images/club-strength.jpg"
                alt="Modern strength gym floor"
                width={800}
                height={500}
                className="aspect-[4/3.2] w-full object-cover"
              />
              <div className="absolute bottom-0 right-0 rounded-tl-[24px] bg-[#031B4A] pl-3 pt-3">
                <div className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0C0D10] shadow-sm">
                  Unisex Friendly
                </div>
              </div>
            </div>
          </section>

          {/* Stats */}
          <section className="my-14 grid grid-cols-2 gap-6 rounded-[28px] bg-white p-6 text-[#0C0D10] shadow-sm sm:grid-cols-4 sm:p-8">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-grotesk text-4xl font-medium tracking-tight text-[#032568]">
                  {s.value}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                  {s.label}
                </p>
              </div>
            ))}
          </section>

          {/* Benefits */}
          <section className="py-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#93C5FD]">
              Owner Benefits
            </p>
            <h2
              className="font-grotesk mt-2 font-normal tracking-tight text-white"
              style={{ fontSize: 'clamp(2rem, 4.5vw, 3.25rem)', lineHeight: 1.05 }}
            >
              Why clubs <span className="text-white/60">join us</span>
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.title} className="rounded-[24px] bg-white p-6 text-[#0C0D10] shadow-sm">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8EEF8] text-[#032568]">
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-[#0C0D10]">{b.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525866]">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Partner Onboarding Form */}
          <section
            id="partner"
            className="volta-cta-bg mt-16 grid gap-8 rounded-[32px] p-6 text-white sm:p-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/75">
                Partner Onboarding
              </p>
              <h2 className="font-volta-display mt-2 text-4xl text-white sm:text-5xl">
                List your gym
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                Send us your club details. We&apos;ll configure your themed page, import your plans
                and UPI QR code, and hand you owner console access.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-white/95">
                {[
                  'Live club page in 24 hours',
                  'Direct GPay / UPI payments',
                  'No lock-in contracts',
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#93C5FD]" />
                    {pt}
                  </li>
                ))}
              </ul>

              <a
                href={buildWhatsAppUrl(
                  APP_CONFIG.platformWhatsApp,
                  'Hi GYMVERSE! I would like to list my gym on your platform.'
                )}
                target="_blank"
                rel="noreferrer"
                className="btn-volta-white mt-6 inline-flex items-center gap-2 px-5 text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>

            <div className="rounded-[24px] bg-[#0C0D10] p-5 text-white sm:p-6 lg:col-span-7">
              <EnquiryForm
                gymId="platform-partner"
                gymName="GYMVERSE Partner Team"
                prefillPlan="List My Gym"
                onSuccess={() => onToast?.('Partner enquiry sent!')}
              />
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
