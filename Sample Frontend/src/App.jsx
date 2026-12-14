import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import GlobalMembershipDock from './components/ui/GlobalMembershipDock';
import LowPerfToast from './components/ui/LowPerfToast';
import AboutPage from './pages/AboutPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import GymRoomPage from './pages/GymRoomPage';
import GymsDirectoryPage from './pages/GymsDirectoryPage';
import LobbyPage from './pages/LobbyPage';
import NotFoundPage from './pages/NotFoundPage';
import { useAppStore } from './store/useAppStore';
import { detectLowEndDevice } from './utils/device';
import { setPageMeta } from './utils/seo';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      const isLobby =
        typeof window !== 'undefined' && window.location.pathname === '/';
      return (
        <main
          className={`flex min-h-screen flex-col items-center justify-center px-4 text-center ${
            isLobby ? 'bg-[#0B0B10] text-[#F5F5F7]' : 'bg-[#F4F6FA] text-slate-900'
          }`}
        >
          <div className="glass-panel max-w-md p-8">
            <h1 className="font-display text-4xl tracking-wider">
              VIEWPORT FALLBACK
            </h1>
            <p className={`mt-2 text-sm ${isLobby ? 'text-[#9A9AA8]' : 'text-slate-600'}`}>
              {this.state.message || '3D rendering hit a snag on this browser.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href="/gyms"
                className="gym-btn rounded-xl px-5 py-2.5 text-xs uppercase tracking-wider"
              >
                Open 2D Directory
              </a>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={`rounded-xl border px-5 py-2.5 text-xs uppercase tracking-wider ${
                  isLobby
                    ? 'border-white/15 bg-white/5 text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                }`}
              >
                Reload
              </button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function RouteMetaAndEffects() {
  const location = useLocation();
  const setQuality = useAppStore((s) => s.setQuality);
  const showLowPerfToast = useAppStore((s) => s.showLowPerfToast);

  // Detect low-end device once on mount
  useEffect(() => {
    if (detectLowEndDevice()) {
      setQuality('low');
      showLowPerfToast();
    }
  }, [setQuality, showLowPerfToast]);

  // Keep Lobby (/) dark and apply Light Architectural Theme on all other routes
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('theme-light', location.pathname !== '/');
    }
  }, [location.pathname]);

  // Per-route page titles & descriptions (dynamic routes refine theirs further once gym data loads)
  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      setPageMeta({
        title: 'GYMVERSE — Pick Your Gym. Walk In.',
        description:
          'Walk our 3D neon gym corridor to explore 8 local fitness clubs, view plans, and book a free trial.',
      });
    } else if (path === '/gyms') {
      setPageMeta({
        title: 'All Gyms Directory (2D) — GYMVERSE',
        description:
          'Fast 2D directory of local gyms. Search and filter by area, open status, and starting monthly price.',
      });
    } else if (path === '/about') {
      setPageMeta({
        title: 'About & Partner Onboarding — GYMVERSE',
        description:
          'Learn how GYMVERSE brings local fitness clubs into a 3D & 2D showroom and apply to list your gym.',
      });
    } else if (path === '/admin/login') {
      setPageMeta({
        title: 'Gym Owner Locker Login — GYMVERSE',
        description: 'Sign in to manage your gym profile, plans, trainers, offers, and enquiries.',
      });
    } else if (path === '/admin') {
      setPageMeta({
        title: 'Owner Dashboard — GYMVERSE',
        description: 'Manage your GYMVERSE club profile, neon theme, classes, offers, and leads.',
      });
    } else if (path.startsWith('/gym/')) {
      setPageMeta({
        title: 'Gym Tour — GYMVERSE',
        description: 'Explore equipment, plans, classes, trainers, and offers inside GYMVERSE.',
      });
    } else {
      setPageMeta({
        title: '404 Wrong Door — GYMVERSE',
        description: 'This locker door does not exist. Return to the GYMVERSE 3D lobby.',
      });
    }
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <RouteMetaAndEffects />
        <Routes>
          <Route path="/" element={<LobbyPage />} />
          <Route path="/gym/:slug" element={<GymRoomPage />} />
          <Route path="/gyms" element={<GymsDirectoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <GlobalMembershipDock />
        <LowPerfToast />
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
