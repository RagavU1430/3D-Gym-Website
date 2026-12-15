import { useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { submitEnquiry } from '../../services/api';
import { playClickSound } from '../../utils/sound';

export default function EnquiryForm({
  gymId,
  gymName = 'GYMVERSE Club',
  plans = [],
  prefillPlan = '',
  onSuccess,
}) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    plan_interest: prefillPlan || 'Free Trial',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefillPlan) {
      setForm((prev) => ({ ...prev, plan_interest: prefillPlan }));
    }
  }, [prefillPlan]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!/^[+\d\s-]{8,16}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid 10-digit phone or WhatsApp number.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    playClickSound();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await submitEnquiry(gymId || 'platform-partner', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        plan_interest: form.plan_interest || 'Free Trial',
        message: form.message.trim() || `Enquiry sent for ${gymName}.`,
      });
      setSubmitted(true);
      setForm({ name: '', phone: '', plan_interest: prefillPlan || 'Free Trial', message: '' });
      onSuccess?.();
    } catch (err) {
      setErrors({ submit: err?.message || 'Could not send enquiry. Try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-[18px] border border-emerald-500/30 bg-emerald-500/10 p-5 text-emerald-200"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="font-semibold text-[#F4F4F5]">Request sent to {gymName}.</p>
            <p className="mt-1 text-sm text-emerald-200/80">
              Our team will reach out shortly on phone or WhatsApp to confirm your slot.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-3 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] underline underline-offset-4"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`enq-name-${gymId}`} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9B9BA4]">
            Full Name *
          </label>
          <input
            id={`enq-name-${gymId}`}
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Your name"
            className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5] placeholder:text-[#9B9BA4]/60 focus:border-[var(--accent)] focus:outline-none"
          />
          {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor={`enq-phone-${gymId}`} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9B9BA4]">
            Phone / WhatsApp *
          </label>
          <input
            id={`enq-phone-${gymId}`}
            type="tel"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="+91 98765 43210"
            className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5] placeholder:text-[#9B9BA4]/60 focus:border-[var(--accent)] focus:outline-none"
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor={`enq-plan-${gymId}`} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9B9BA4]">
          Interest / Plan
        </label>
        <select
          id={`enq-plan-${gymId}`}
          value={form.plan_interest}
          onChange={(e) => setForm((f) => ({ ...f, plan_interest: e.target.value }))}
          className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="Free Trial">1-Day Free Trial</option>
          {plans.map((p) => (
            <option key={p.id} value={p.name}>
              {p.name} — Rs {Number(p.price).toLocaleString('en-IN')}
            </option>
          ))}
          <option value="Personal Training">Personal Training</option>
        </select>
      </div>

      <div>
        <label htmlFor={`enq-msg-${gymId}`} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9B9BA4]">
          Message (optional)
        </label>
        <textarea
          id={`enq-msg-${gymId}`}
          rows={3}
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          placeholder="Preferred time slot or fitness goal..."
          className="w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 py-3 text-base text-[#F4F4F5] placeholder:text-[#9B9BA4]/60 focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {errors.submit && <p className="text-xs text-rose-400">{errors.submit}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="btn-accent flex w-full items-center justify-center gap-2 px-6 py-3 text-sm uppercase tracking-wider disabled:opacity-60"
      >
        <Send className="h-4 w-4" strokeWidth={2} />
        {submitting ? 'Sending...' : 'Book Free Trial / Send Enquiry'}
      </button>
    </form>
  );
}
