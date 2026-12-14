import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import MembershipCard from '../components/ui/MembershipCard';
import { adminLogin, getGymBySlug } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const adminSession = useAppStore((s) => s.adminSession);
  const setAdminSession = useAppStore((s) => s.setAdminSession);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);

  const [demoGym, setDemoGym] = useState(null);
  const [selectedTier, setSelectedTier] = useState(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (adminSession) {
      navigate('/admin', { replace: true });
    }
  }, [adminSession, navigate]);

  useEffect(() => {
    getGymBySlug('iron-forge')
      .then((g) => {
        if (g) {
          setDemoGym(g);
          setSelectedTier(g.plans?.find((p) => Number(p.duration_months) === 3) || g.plans?.[0] || null);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    playClickSound();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your owner email and locker PIN / password.');
      return;
    }

    setLoading(true);
    try {
      const session = await adminLogin(email.trim(), password);
      setAdminSession(session);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid credentials. Try the demo credentials below.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    playClickSound();
    setEmail('admin@ironforge.com');
    setPassword('admin123');
    setError('');
  };

  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F6FA] px-4 py-12 text-slate-900"
      style={{ '--gym': '#FF3B3B' }}
    >
      {/* Daylight architectural locker-room ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, rgba(255,59,59,0.10), transparent 55%), linear-gradient(180deg, #F8FAFC 0%, #EEF2F7 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-4xl">
        <Link
          to="/"
          onClick={playClickSound}
          className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to 3D Lobby
        </Link>

        <div className="grid items-center gap-8 lg:grid-cols-12">
        {/* Daylight Steel Locker-Room Door Frame */}
        <section
          aria-labelledby="locker-login-heading"
          className="relative overflow-hidden rounded-2xl border border-slate-300/80 bg-gradient-to-b from-white via-[#F1F5F9] to-[#E2E8F0] p-6 shadow-[0_24px_60px_rgba(15,23,42,0.12)] sm:p-8 lg:col-span-6"
        >
          {/* Top neon LED strip */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-[var(--gym)] shadow-[0_0_20px_var(--gym)]"
          />

          {/* Brushed aluminum locker vents */}
          <div aria-hidden="true" className="mb-5 flex items-center justify-between">
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4].map((slot) => (
                <span key={slot} className="h-1.5 w-6 rounded-full bg-slate-300 ring-1 ring-slate-400/30" />
              ))}
            </div>
            <span className="rounded border border-slate-300 bg-white/80 px-2 py-0.5 font-mono text-[10px] tracking-widest text-slate-600">
              LOCKER #01
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 shadow-sm">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 id="locker-login-heading" className="font-display text-3xl tracking-wider text-slate-900">
                OWNER LOCKER ACCESS
              </h1>
              <p className="text-xs text-slate-600">
                Manage your gym profile, plans, classes, offers &amp; leads
              </p>
            </div>
          </div>

          {/* Demo credentials hint */}
          <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50/90 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                <Sparkles className="h-3.5 w-3.5" />
                Demo Owner Credentials
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="rounded-md border border-sky-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-100"
              >
                Auto-fill
              </button>
            </div>
            <p className="mt-1.5 font-mono text-xs text-slate-700">
              Email: <span className="font-semibold text-slate-900">admin@ironforge.com</span>
              <br />
              Pass: <span className="font-semibold text-slate-900">admin123</span>
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-slate-700">
                Owner Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ironforge.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-slate-700">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-900"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gym-btn flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs uppercase tracking-wider transition-transform active:scale-[0.99] disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              {loading ? 'Unlocking Locker...' : 'Unlock Dashboard'}
            </button>
          </form>

          {/* Bottom locker handle detail */}
          <div className="mt-6 flex items-center justify-between border-t border-slate-300/70 pt-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Local Demo Session
            </span>
            <Link to="/gyms" className="font-medium hover:text-slate-900">
              Browse 2D Directory →
            </Link>
          </div>
        </section>

        {/* Owner Live Pass Preview & Studio Card */}
        <aside aria-label="Club membership pass preview" className="space-y-4 lg:col-span-6">
          <div className="glass-panel overflow-hidden">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
              <img
                src={demoGym?.cover_image || '/images/gym-strength.jpg'}
                alt="Iron Forge Fitness studio floor"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400">
                    Partner Studio Portal
                  </p>
                  <p className="font-display text-2xl tracking-wide text-white">
                    {demoGym?.name || 'IRON FORGE FITNESS'}
                  </p>
                </div>
                <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-900">
                  {demoGym?.area || 'Bypass Road'}
                </span>
              </div>
            </div>
            <div className="p-4">
              <p className="text-xs leading-relaxed text-slate-600">
                Sign in to live-edit your club&apos;s neon color, plans, classes, gallery, and
                instant digital member pass.
              </p>
            </div>
          </div>
          <MembershipCard
            gym={
              demoGym || {
                name: 'IRON FORGE FITNESS',
                slug: 'iron-forge',
                area: 'Bypass Road',
                theme_color: '#FF3B3B',
                starting_price: 1199,
              }
            }
            selectedPlan={selectedTier}
            plans={demoGym?.plans || []}
            onSelectPlan={setSelectedTier}
            onClaim={() => openMembershipModal('iron-forge')}
            theme="light"
          />
        </aside>
        </div>
      </div>
    </main>
  );
}
