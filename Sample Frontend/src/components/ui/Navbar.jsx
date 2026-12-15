import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { playClickSound } from '../../utils/sound';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/gyms', label: 'All Gyms' },
  { to: '/about', label: 'About' },
];

export default function Navbar({ transparentOverHero = false, onOpenTrial }) {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const isLightMode = transparentOverHero && !scrolled && !menuOpen;
  const isSolid = !isLightMode;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[#032568] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          isSolid
            ? 'border-b border-black/[0.06] bg-white/92 text-[#0C0D10] backdrop-blur-xl'
            : 'bg-transparent text-white'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => playClickSound()}
            className="flex min-h-[44px] items-center gap-2"
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                isSolid ? 'bg-[#032568] text-white' : 'bg-white/15 text-white backdrop-blur'
              }`}
            >
              <Activity className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span
              className={`font-grotesk text-lg font-bold tracking-[0.06em] uppercase ${
                isSolid ? 'text-[#0C0D10]' : 'text-white'
              }`}
            >
              GYMVERSE
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => playClickSound()}
                  className={`relative inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                    isSolid
                      ? active
                        ? 'text-white'
                        : 'text-[#525866] hover:text-[#0C0D10]'
                      : active
                      ? 'text-white'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      className={`absolute inset-x-0 inset-y-1.5 -z-10 rounded-full ${
                        isSolid ? 'bg-[#032568]' : 'border border-white/25 bg-white/15 backdrop-blur'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {onOpenTrial ? (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onOpenTrial();
                }}
                className={`hidden items-center gap-1.5 rounded-full px-5 min-h-[40px] text-sm font-semibold transition-all sm:inline-flex ${
                  isSolid
                    ? 'bg-[#032568] text-white hover:bg-[#123E98]'
                    : 'bg-white text-[#0C0D10] hover:bg-slate-100'
                }`}
              >
                Free Trial
              </button>
            ) : (
              <Link
                to="/about#partner"
                onClick={() => playClickSound()}
                className={`hidden items-center gap-1.5 rounded-full px-5 min-h-[40px] text-sm font-semibold transition-all sm:inline-flex ${
                  isSolid
                    ? 'bg-[#032568] text-white hover:bg-[#123E98]'
                    : 'bg-white text-[#0C0D10] hover:bg-slate-100'
                }`}
              >
                Free Trial
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setMenuOpen((v) => !v);
              }}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors md:hidden ${
                isSolid
                  ? 'border-black/15 text-[#0C0D10] hover:border-[#032568]'
                  : 'border-white/25 text-white hover:border-white'
              }`}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-[#032568] px-6 pb-10 pt-24 text-white md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-white/15">
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * idx }}
                >
                  <Link
                    to={item.to}
                    onClick={() => {
                      playClickSound();
                      setMenuOpen(false);
                    }}
                    className="font-volta-display flex min-h-[72px] items-center justify-between text-4xl text-white transition-opacity hover:opacity-80"
                  >
                    <span>{item.label}</span>
                    <span className="text-xl opacity-60">→</span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="space-y-3">
              {onOpenTrial ? (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenTrial();
                  }}
                  className="btn-volta-white flex w-full items-center justify-center py-3.5 text-base"
                >
                  Claim Free Trial
                </button>
              ) : (
                <Link
                  to="/gyms"
                  onClick={() => setMenuOpen(false)}
                  className="btn-volta-white flex w-full items-center justify-center py-3.5 text-base"
                >
                  Explore Clubs
                </Link>
              )}
              <Link
                to="/about#partner"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-white/30 py-3 text-sm font-medium text-white"
              >
                Own a gym? List it on GYMVERSE
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
