import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, CreditCard, Send, X } from 'lucide-react';
import MembershipCard from './MembershipCard';
import { getGyms, submitEnquiry } from '../../services/api';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';

export default function GlobalMembershipDock() {
  const location = useLocation();
  const modalRef = useRef(null);

  const membershipModalOpen = useAppStore((s) => s.membershipModalOpen);
  const membershipGymSlug = useAppStore((s) => s.membershipGymSlug);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);
  const closeMembershipModal = useAppStore((s) => s.closeMembershipModal);
  const activeGymIndex = useAppStore((s) => s.activeGymIndex);
  const adminSession = useAppStore((s) => s.adminSession);
  const view = useAppStore((s) => s.view);

  const [gyms, setGyms] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const refreshGyms = useCallback(async () => {
    try {
      const list = await getGyms();
      if (Array.isArray(list)) {
        setGyms(list);
      }
    } catch {
      // Keep existing list on transient error
    }
  }, []);

  useEffect(() => {
    refreshGyms();
  }, [refreshGyms, location.pathname, membershipModalOpen]);

  useEffect(() => {
    const onUpdated = () => refreshGyms();
    window.addEventListener('gymverse:gyms-updated', onUpdated);
    window.addEventListener('storage', onUpdated);
    return () => {
      window.removeEventListener('gymverse:gyms-updated', onUpdated);
      window.removeEventListener('storage', onUpdated);
    };
  }, [refreshGyms]);

  const gymRouteMatch = location.pathname.match(/^\/gym\/([^/]+)/);
  const isAdminScoped =
    location.pathname.startsWith('/admin') &&
    !location.pathname.startsWith('/admin/login') &&
    Boolean(adminSession?.gym_id);
  const isEnteredGym = Boolean(gymRouteMatch || isAdminScoped);

  // Determine contextual gym from route / store
  const contextualGym = useMemo(() => {
    if (!gyms.length) return null;
    if (gymRouteMatch) {
      const byRoute = gyms.find((g) => g.slug === gymRouteMatch[1]);
      if (byRoute) return byRoute;
    }
    if (isAdminScoped) {
      const byAdmin = gyms.find((g) => g.id === adminSession.gym_id);
      if (byAdmin) return byAdmin;
    }
    if (membershipGymSlug) {
      const byModalSlug = gyms.find((g) => g.slug === membershipGymSlug);
      if (byModalSlug) return byModalSlug;
    }
    return gyms[activeGymIndex] || gyms[0];
  }, [gyms, gymRouteMatch, isAdminScoped, adminSession, membershipGymSlug, activeGymIndex]);

  // Sync selectedSlug & default plan whenever modal opens or context changes
  useEffect(() => {
    if (membershipModalOpen && contextualGym) {
      setSelectedSlug(contextualGym.slug);
      const defaultPlan =
        contextualGym.plans?.find((p) => Number(p.duration_months) === 3) ||
        contextualGym.plans?.[0] ||
        null;
      setSelectedPlan(defaultPlan);
      setSubmitted(false);
      setErrors({});
    }
  }, [membershipModalOpen, contextualGym]);

  const modalGym = useMemo(() => {
    if (isEnteredGym) return contextualGym;
    if (!gyms.length) return contextualGym;
    return gyms.find((g) => g.slug === selectedSlug) || contextualGym || gyms[0];
  }, [isEnteredGym, gyms, selectedSlug, contextualGym]);

  // Focus trap & Esc close for modal
  useEffect(() => {
    if (!membershipModalOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        closeMembershipModal();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    const timer = window.setTimeout(() => {
      const firstInput = modalRef.current?.querySelector('button, input');
      firstInput?.focus();
    }, 30);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [membershipModalOpen, closeMembershipModal]);

  const handleSelectClub = (gym) => {
    playClickSound();
    setSelectedSlug(gym.slug);
    const defaultPlan =
      gym.plans?.find((p) => Number(p.duration_months) === 3) || gym.plans?.[0] || null;
    setSelectedPlan(defaultPlan);
    setSubmitted(false);
  };

  const handleClaimFocus = (plan) => {
    if (plan) setSelectedPlan(plan);
    const nameInput = document.getElementById('dock-pass-name');
    nameInput?.focus();
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    playClickSound();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Enter your name.';
    if (!/^[+\d\s-]{7,15}$/.test(form.phone.trim())) {
      errs.phone = 'Enter a valid phone number.';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0 || !modalGym) return;

    setSubmitting(true);
    try {
      await submitEnquiry(modalGym.id, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        plan_interest: selectedPlan
          ? `${selectedPlan.name} Pass (Rs ${selectedPlan.price})`
          : 'GYMVERSE Membership Pass',
        message: form.message.trim() || 'Requested membership pass activation via GYMVERSE card.',
      });
      setSubmitted(true);
      setForm({ name: '', phone: '', message: '' });
    } catch (err) {
      setErrors({ submit: err?.message || 'Unable to claim pass right now.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!contextualGym) return null;

  const isLobby = location.pathname === '/';

  const is3DRoute =
    isLobby ||
    (location.pathname.startsWith('/gym/') &&
      new URLSearchParams(location.search).get('view') !== '2d' &&
      view !== '2d');

  return (
    <>
      {/* Floating compact dock trigger */}
      <button
        type="button"
        onClick={() => {
          playClickSound();
          openMembershipModal(contextualGym.slug);
        }}
        aria-label={`Open ${contextualGym.name} membership pass`}
        className={
          is3DRoute
            ? 'fixed bottom-5 left-5 z-30 hidden sm:flex focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gym)] rounded-2xl'
            : 'fixed bottom-4 right-4 z-30 flex sm:bottom-5 sm:left-5 sm:right-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gym)] rounded-2xl'
        }
      >
        <span className="hidden sm:inline-flex">
          <MembershipCard gym={contextualGym} compact theme={isLobby ? 'dark' : 'light'} />
        </span>
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs font-bold shadow-xl backdrop-blur-md sm:hidden ${
            isLobby ? 'bg-[#12121a]/95 text-white' : 'bg-white/95 text-slate-900'
          }`}
          style={{
            borderColor: `color-mix(in srgb, ${contextualGym.theme_color || '#19E3FF'} 55%, transparent)`,
            boxShadow: `0 0 20px color-mix(in srgb, ${contextualGym.theme_color || '#19E3FF'} 24%, transparent)`,
          }}
        >
          <CreditCard
            className="h-4 w-4"
            style={{
              color: isLobby
                ? contextualGym.theme_color || '#19E3FF'
                : `color-mix(in srgb, ${contextualGym.theme_color || '#19E3FF'} 76%, #0F172A)`,
            }}
          />
          Pass
        </span>
      </button>

      {/* Global Membership Pass Modal */}
      {membershipModalOpen && modalGym && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-3 backdrop-blur-md sm:p-5 ${
            isLobby ? 'bg-black/80' : 'bg-slate-900/45'
          }`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMembershipModal();
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="global-pass-modal-title"
            style={{ '--gym': modalGym.theme_color || '#19E3FF' }}
            className={`glass-panel gym-glow-border relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden ${
              isLobby ? 'text-white' : 'text-slate-900'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${
                isLobby ? 'border-white/10' : 'border-slate-200'
              }`}
            >
              <div>
                <h2
                  id="global-pass-modal-title"
                  className={`font-display text-2xl tracking-wider ${
                    isLobby ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {isEnteredGym ? `${modalGym.name} — MEMBERSHIP PASS` : 'GYMVERSE DIGITAL PASS'}
                </h2>
                <p className={`text-xs ${isLobby ? 'text-[#9A9AA8]' : 'text-slate-600'}`}>
                  {isEnteredGym
                    ? `Compare tiers and claim your pass for ${modalGym.name}`
                    : 'Switch clubs, compare tiers, and claim your instant trial or membership pass'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeMembershipModal}
                aria-label="Close membership pass modal"
                className={`rounded-lg border p-1.5 transition-colors ${
                  isLobby
                    ? 'border-white/10 bg-white/5 text-[#9A9AA8] hover:bg-white/10 hover:text-white'
                    : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="panel-scroll space-y-5 overflow-y-auto p-5">
              {/* Quick 8-club switcher (multi-gym pages only) */}
              {!isEnteredGym && (
                <div>
                  <p
                    className={`mb-2 text-[11px] font-semibold uppercase tracking-wider ${
                      isLobby ? 'text-[#9A9AA8]' : 'text-slate-500'
                    }`}
                  >
                    Select Partner Club
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {gyms.map((g) => {
                      const active = g.slug === modalGym.slug;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => handleSelectClub(g)}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? isLobby
                                ? 'border-white/30 bg-white/15 text-white'
                                : 'border-slate-900 bg-slate-900 text-white'
                              : isLobby
                                ? 'border-white/10 bg-white/5 text-[#9A9AA8] hover:text-white'
                                : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
                          }`}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: g.theme_color }}
                          />
                          {g.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Full Interactive Membership Card */}
              <MembershipCard
                gym={modalGym}
                selectedPlan={selectedPlan}
                plans={modalGym.plans || []}
                onSelectPlan={setSelectedPlan}
                onClaim={handleClaimFocus}
                theme={isLobby ? 'dark' : 'light'}
              />

              {/* Inline Claim Form */}
              <div
                className={`rounded-2xl border p-4 sm:p-5 ${
                  isLobby ? 'border-white/10 bg-[#0B0B10]/70' : 'border-slate-200 bg-slate-50/90'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    className={`font-display text-xl tracking-wide ${
                      isLobby ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    CLAIM THIS PASS
                  </h3>
                  {selectedPlan && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#0B0B10]"
                      style={{ backgroundColor: modalGym.theme_color || '#19E3FF' }}
                    >
                      {selectedPlan.name} · Rs {selectedPlan.price}
                    </span>
                  )}
                </div>

                {submitted ? (
                  <div
                    role="status"
                    className={`mt-3 flex items-start gap-2.5 rounded-xl border p-3.5 ${
                      isLobby
                        ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                        : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="text-xs">
                      <p className="font-semibold">Pass request sent to {modalGym.name}!</p>
                      <p className={`mt-0.5 ${isLobby ? 'text-emerald-200/80' : 'text-emerald-700'}`}>
                        Show this digital pass at reception or wait for their WhatsApp confirmation.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleClaimSubmit} noValidate className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="dock-pass-name"
                        className={`block text-[11px] font-medium ${
                          isLobby ? 'text-[#9A9AA8]' : 'text-slate-600'
                        }`}
                      >
                        Full Name *
                      </label>
                      <input
                        id="dock-pass-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Your name"
                        className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm focus:border-[var(--gym)] focus:outline-none ${
                          isLobby
                            ? 'border-white/10 bg-[#15151C] text-white placeholder:text-white/30'
                            : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                      {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                    </div>

                    <div>
                      <label
                        htmlFor="dock-pass-phone"
                        className={`block text-[11px] font-medium ${
                          isLobby ? 'text-[#9A9AA8]' : 'text-slate-600'
                        }`}
                      >
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="dock-pass-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+91 98765 43210"
                        className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm focus:border-[var(--gym)] focus:outline-none ${
                          isLobby
                            ? 'border-white/10 bg-[#15151C] text-white placeholder:text-white/30'
                            : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                      {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="dock-pass-msg"
                        className={`block text-[11px] font-medium ${
                          isLobby ? 'text-[#9A9AA8]' : 'text-slate-600'
                        }`}
                      >
                        Preferred Visit Time (Optional)
                      </label>
                      <input
                        id="dock-pass-msg"
                        type="text"
                        value={form.message}
                        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        placeholder="e.g. Tomorrow 6:30 PM"
                        className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm focus:border-[var(--gym)] focus:outline-none ${
                          isLobby
                            ? 'border-white/10 bg-[#15151C] text-white placeholder:text-white/30'
                            : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                    </div>

                    {errors.submit && (
                      <p className="text-xs text-red-500 sm:col-span-2">{errors.submit}</p>
                    )}

                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="gym-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs uppercase tracking-wider disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {submitting ? 'Activating Pass...' : 'Claim This Pass'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
