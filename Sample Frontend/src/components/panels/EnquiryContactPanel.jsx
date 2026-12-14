import React, { useEffect, useState } from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  Navigation,
} from 'lucide-react';
import { submitEnquiry } from '../../services/api';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';

export default function EnquiryContactPanel({ gym }) {
  const prefillPlan = useAppStore((s) => s.prefillPlan);
  const plans = gym?.plans || [];

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState(prefillPlan || plans[0]?.name || 'Free Trial');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (prefillPlan) {
      setPlan(prefillPlan);
      setSubmitted(false);
    }
  }, [prefillPlan]);

  const planOptions = [
    ...plans.map((p) => p.name),
    'Free Trial',
    'Personal Training',
  ];
  if (plan && !planOptions.includes(plan)) {
    planOptions.unshift(plan);
  }

  const validate = () => {
    const next = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = 'Enter your full name (at least 2 characters).';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      next.phone = 'Enter a valid 10-digit mobile number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await submitEnquiry(gym.id, {
        name: name.trim(),
        phone: phone.trim(),
        plan,
        message: message.trim(),
      });
      playClickSound();
      setSubmitted(true);
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setSubmitError(err?.message || 'Could not submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWa = String(gym?.whatsapp || gym?.phone || '').replace(/\D/g, '');
  const waText = encodeURIComponent(
    `Hi ${gym?.name}, I'd like to book a visit / enquire about ${plan}.`
  );
  const waHref = `https://wa.me/${cleanWa}?text=${waText}`;
  const telHref = `tel:${String(gym?.phone || '').replace(/\s+/g, '')}`;
  const timings =
    gym?.timings || 'Mon–Sat: 5:30 AM – 10:30 PM · Sun: 6:00 AM – 1:00 PM';

  return (
    <div className="space-y-5">
      {/* Direct Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playClickSound()}
          className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider transition shadow-md shadow-emerald-500/20"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>

        <a
          href={telHref}
          onClick={() => playClickSound()}
          className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition"
        >
          <Phone className="w-4 h-4" style={{ color: 'var(--gym)' }} />
          <span>Call Club</span>
        </a>
      </div>

      {/* Enquiry Form */}
      {submitted ? (
        <div className="rounded-2xl p-5 bg-emerald-50 border border-emerald-200 text-center space-y-2.5">
          <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
          <h3 className="font-display text-2xl tracking-wide text-slate-900">
            Visit Request Sent!
          </h3>
          <p className="text-xs text-slate-600">
            {gym?.name} front desk will call or WhatsApp you shortly to confirm your slot.
          </p>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setSubmitted(false);
            }}
            className="mt-1 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition"
          >
            Send another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">
            Book Free Trial or Callback
          </h3>

          <div>
            <label htmlFor="enq-name" className="block text-xs font-semibold text-slate-800 mb-1">
              Your Name
            </label>
            <input
              id="enq-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Karthik Raja"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[var(--gym)]"
            />
            {errors.name && (
              <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="enq-phone" className="block text-xs font-semibold text-slate-800 mb-1">
              Phone / WhatsApp Number
            </label>
            <input
              id="enq-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[var(--gym)]"
            />
            {errors.phone && (
              <p className="text-[11px] text-rose-600 mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="enq-plan" className="block text-xs font-semibold text-slate-800 mb-1">
              Interested In
            </label>
            <select
              id="enq-plan"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[var(--gym)]"
            >
              {planOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="enq-msg" className="block text-xs font-semibold text-slate-800 mb-1">
              Message (Optional)
            </label>
            <textarea
              id="enq-msg"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Preferred timing, fitness goal, or questions..."
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[var(--gym)] resize-none"
            />
          </div>

          {submitError && (
            <p className="text-xs text-rose-600">{submitError}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider gym-btn flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Sending...' : 'Request Callback'}</span>
          </button>
        </form>
      )}

      {/* Address, Timings & Interactive Map Placeholder */}
      <div className="rounded-2xl p-4 bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-start gap-2.5">
          <MapPin
            className="w-4 h-4 mt-0.5 shrink-0"
            style={{ color: 'var(--gym-ink)' }}
          />
          <div>
            <div className="text-xs font-semibold text-slate-900">{gym?.area}</div>
            <div className="text-xs text-slate-700 mt-0.5">{gym?.address}</div>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Clock
            className="w-4 h-4 mt-0.5 shrink-0"
            style={{ color: 'var(--gym-ink)' }}
          />
          <div className="text-xs text-slate-700">{timings}</div>
        </div>

        {/* Stylized Light Map Placeholder with Lat/Lng Pin */}
        <div className="relative h-32 rounded-xl overflow-hidden border border-slate-200 bg-[#E8EEF5]">
          <svg
            viewBox="0 0 320 120"
            className="w-full h-full"
            aria-hidden="true"
          >
            <defs>
              <pattern id="mapgridLight" width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="rgba(15,23,42,0.08)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="320" height="120" fill="url(#mapgridLight)" />
            <path
              d="M 0 85 Q 90 65, 160 60 T 320 40"
              fill="none"
              stroke="rgba(51,65,85,0.28)"
              strokeWidth="4"
            />
            <path
              d="M 110 0 L 175 120"
              fill="none"
              stroke="rgba(51,65,85,0.18)"
              strokeWidth="3"
            />
          </svg>

          {/* Pulsing neon map pin */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative flex items-center justify-center">
              <span
                className="absolute w-8 h-8 rounded-full animate-ping opacity-45"
                style={{ backgroundColor: 'var(--gym)' }}
              />
              <span
                className="relative w-4 h-4 rounded-full border-2 border-white shadow-lg"
                style={{ backgroundColor: 'var(--gym)' }}
              />
            </div>
          </div>

          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[10px]">
            <span className="px-2 py-0.5 rounded bg-white/95 text-slate-800 font-mono border border-slate-300 shadow-sm">
              {gym?.lat}, {gym?.lng}
            </span>
            <a
              href={`https://maps.google.com/?q=${gym?.lat},${gym?.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 hover:bg-white text-slate-900 font-semibold border border-slate-300 shadow-sm transition"
            >
              <Navigation
                className="w-3 h-3"
                style={{ color: 'var(--gym-ink)' }}
              />
              <span>Directions</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
