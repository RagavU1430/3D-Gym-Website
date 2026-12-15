import React, { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import Toast from './components/ui/Toast';
import useAppStore from './store/useAppStore';

import HomePage from './pages/HomePage';
import GymsDirectoryPage from './pages/GymsDirectoryPage';
import GymDetailPage from './pages/GymDetailPage';
import AboutPage from './pages/AboutPage';

const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-[100svh] flex-col items-center justify-center bg-[#0A0A0B] px-4 text-center text-[#F4F4F5]">
          <h1 className="font-display-tight text-5xl">SOMETHING BROKE.</h1>
          <p className="mt-2 max-w-md text-sm text-[#9B9BA4]">{this.state.message}</p>
          <a href="/" className="btn-accent mt-6 inline-flex items-center px-6 text-sm">
            Reload Home
          </a>
        </main>
      );
    }
    return this.props.children;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AdminShortcutListener() {
  const navigate = useNavigate();
  const adminSession = useAppStore((s) => s.adminSession);

  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigate(adminSession ? '/admin' : '/admin/login');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminSession, navigate]);

  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-[#F1F1F3]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-black/15 border-t-[#032568]" />
    </div>
  );
}

function AnimatedRoutes({ onToast }) {
  const location = useLocation();

  return (
    <div className="min-h-[100svh] bg-[#032568]">
      <Suspense fallback={<RouteFallback />}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={<HomePage onToast={onToast} />} />
            <Route path="/gyms" element={<GymsDirectoryPage onToast={onToast} />} />
            <Route path="/gym/:slug" element={<GymDetailPage onToast={onToast} />} />
            <Route path="/about" element={<AboutPage onToast={onToast} />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </motion.div>
      </Suspense>
    </div>
  );
}

export default function App() {
  const [toastMsg, setToastMsg] = useState('');

  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ScrollToTop />
          <AdminShortcutListener />
          <div className="grain-overlay" aria-hidden="true" />
          <AnimatedRoutes onToast={setToastMsg} />
          <Toast message={toastMsg} onClose={() => setToastMsg('')} />
        </BrowserRouter>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
