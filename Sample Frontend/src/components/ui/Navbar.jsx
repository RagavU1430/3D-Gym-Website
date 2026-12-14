import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Dumbbell,
  Menu,
  X,
  Volume2,
  VolumeX,
  Box,
  CreditCard,
  LayoutGrid,
  Shield,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';

export default function Navbar({
  onSwitchTo3D,
  show3DButton = true,
  gymName,
  backToLobby = false,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const soundOn = useAppStore((s) => s.soundOn);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const setView = useAppStore((s) => s.setView);
  const adminSession = useAppStore((s) => s.adminSession);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);

  const gymRouteMatch = location.pathname.match(/^\/gym\/([^/]+)/);
  const currentGymSlug = gymRouteMatch ? gymRouteMatch[1] : null;

  const handleOpenPass = () => {
    playClickSound();
    openMembershipModal(currentGymSlug);
    setMobileOpen(false);
  };

  const handle3DSwitch = () => {
    playClickSound();
    setView('3d');
    if (onSwitchTo3D) {
      onSwitchTo3D();
    } else {
      navigate('/');
    }
    setMobileOpen(false);
  };

  const handleToggleSound = () => {
    toggleSound();
    playClickSound();
  };

  const navLinks = [
    { to: '/', label: '3D Lobby', icon: Box },
    { to: '/gyms', label: 'All Gyms', icon: LayoutGrid },
    { to: '/about', label: 'About' },
    {
      to: adminSession ? '/admin' : '/admin/login',
      label: adminSession ? 'Admin Panel' : 'Owner Login',
      icon: Shield,
    },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            onClick={() => {
              playClickSound();
              setView('3d');
            }}
            className="flex items-center gap-2.5 rounded-lg px-1 text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gym)]"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100"
              style={{ boxShadow: '0 0 18px color-mix(in srgb, var(--gym) 25%, transparent)' }}
            >
              <Dumbbell className="h-5 w-5" style={{ color: 'var(--gym-ink, var(--gym))' }} />
            </span>
            <span className="font-display text-2xl tracking-wider text-slate-900">GYMVERSE</span>
          </Link>

          {gymName && (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-slate-300">/</span>
              <span
                className="rounded-full border border-slate-200 bg-slate-100 px-3 py-0.5 text-xs font-semibold tracking-wide text-slate-800"
                style={{ borderColor: 'color-mix(in srgb, var(--gym) 45%, transparent)' }}
              >
                {gymName}
              </span>
            </div>
          )}
        </div>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 md:flex">
          {navLinks.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  playClickSound();
                  if (item.to === '/') setView('3d');
                }}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenPass}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-900 transition-colors hover:border-[var(--gym)] hover:bg-slate-200/70"
          >
            <CreditCard className="h-3.5 w-3.5" style={{ color: 'var(--gym-ink, var(--gym))' }} />
            <span className="hidden sm:inline">Membership</span>
            <span className="sm:hidden">Pass</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundOn ? 'Mute UI sound effects' : 'Enable UI sound effects'}
            title={soundOn ? 'Sound On' : 'Sound Muted'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {show3DButton && (
            <button
              type="button"
              onClick={handle3DSwitch}
              className="gym-btn hidden items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs uppercase tracking-wider transition-transform active:scale-95 sm:inline-flex"
            >
              <Box className="h-3.5 w-3.5" />
              {backToLobby ? '3D Lobby' : '3D View'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-900 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white/95 px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    playClickSound();
                    if (item.to === '/') setView('3d');
                    setMobileOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleOpenPass}
              className="mt-1 flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-200/70"
            >
              <CreditCard className="h-4 w-4" style={{ color: 'var(--gym-ink, var(--gym))' }} />
              Membership Pass
            </button>
            {show3DButton && (
              <button
                type="button"
                onClick={handle3DSwitch}
                className="gym-btn mt-2 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs uppercase tracking-wider"
              >
                <Box className="h-4 w-4" />
                {backToLobby ? 'Enter 3D Lobby' : 'Switch to 3D View'}
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
