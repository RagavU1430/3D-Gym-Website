import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock } from 'lucide-react';
import { adminLogin } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { setPageMeta } from '../utils/seo';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const adminSession = useAppStore((s) => s.adminSession);
  const setAdminSession = useAppStore((s) => s.setAdminSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPageMeta({
      title: 'Owner Login — GYMVERSE',
      description: 'Sign in to manage your gym profile, plans, coaches, offers, and enquiries.',
    });
    if (adminSession) {
      navigate('/admin', { replace: true });
    }
  }, [adminSession, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      const session = await adminLogin(email.trim(), password);
      setAdminSession(session);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-[100svh] flex-col items-center justify-center bg-[#0A0A0B] px-4 py-12 text-[#F4F4F5]"
      style={{ '--accent': '#C6FF3D' }}
    >
      <Link
        to="/"
        className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm text-[#9B9BA4] hover:text-[#F4F4F5]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to GYMVERSE
      </Link>

      <div className="w-full max-w-md rounded-[24px] border border-white/[0.08] bg-[#121214] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#17171A]"
            style={{ color: 'var(--accent)' }}
          >
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display-tight text-3xl text-[#F4F4F5]">Owner Login</h1>
            <p className="text-xs text-[#9B9BA4]">Manage your gym page and enquiries</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ironforge.com"
              className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5] placeholder:text-[#9B9BA4]/60 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5] placeholder:text-[#9B9BA4]/60 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-accent flex w-full items-center justify-center gap-2 py-3 text-sm uppercase tracking-wider disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#17171A] p-4 text-xs text-[#9B9BA4]">
          <p className="font-bold uppercase tracking-wider text-[#F4F4F5]">Demo Credentials</p>
          <p className="mt-1">Email: <code className="text-[var(--accent)]">admin@ironforge.com</code></p>
          <p>Password: <code className="text-[var(--accent)]">admin123</code></p>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@ironforge.com');
              setPassword('admin123');
            }}
            className="mt-2.5 font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Auto-fill demo login
          </button>
        </div>
      </div>
    </div>
  );
}
