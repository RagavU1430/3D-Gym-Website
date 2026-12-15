import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import ModalSheet from './ModalSheet';
import { submitEnquiry } from '../../services/api';
import { buildWhatsAppUrl, formatINR } from '../../utils/ui';
import { playClickSound } from '../../utils/sound';

/**
 * Per-gym GPay / UPI payment sheet.
 * Encodes the exact payable plan amount (e.g. am=999.00) into both the
 * UPI deep link and the live scannable QR code. If the gym owner uploaded
 * a custom QR image in Admin Profile, users can toggle between the
 * dynamic exact-amount QR and the club's uploaded QR.
 */
export default function GPayModal({ open, onClose, gym, plan, onSuccess }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrMode, setQrMode] = useState('dynamic'); // 'dynamic' | 'custom'
  const [copied, setCopied] = useState(false);

  // Payment confirmation details (saved to club Enquiries + optional WhatsApp proof)
  const [payerName, setPayerName] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [utr, setUtr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const accent = gym?.theme_color || '#2DD4BF';
  const amountNumber = Math.max(0, Number(plan?.price || 0));
  const amountFixed = amountNumber.toFixed(2);
  const upiId = (gym?.upi_id || `${gym?.slug || 'gymverse'}@okaxis`).trim();
  const hasCustomQr = Boolean(gym?.upi_qr_url);

  const upiUri = useMemo(() => {
    if (!plan) return '';
    const pn = gym?.name || 'GYMVERSE Club';
    const tn = `${pn} - ${plan.name}`;
    return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
      pn
    )}&am=${amountFixed}&cu=INR&tn=${encodeURIComponent(tn)}`;
  }, [amountFixed, gym?.name, plan, upiId]);

  useEffect(() => {
    if (!open || !upiUri) return undefined;
    let cancelled = false;
    setConfirmed(false);
    setErrorMsg('');
    setQrMode('dynamic');

    QRCode.toDataURL(upiUri, {
      width: 300,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0B0D10', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [open, upiUri]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      playClickSound();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!payerName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const cleanPhone = payerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const refText = utr.trim() ? `UTR: ${utr.trim()}` : 'UTR not entered';
      await submitEnquiry(gym?.id, {
        name: payerName.trim(),
        phone: payerPhone.trim(),
        plan_interest: `${plan?.name} (${formatINR(amountNumber)})`,
        message: `UPI/GPay payment submitted · Amount: ${formatINR(amountNumber)} · UPI: ${upiId} · ${refText}`,
      });
      setConfirmed(true);
      onSuccess?.(`Payment request recorded for ${plan?.name}`);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not record payment confirmation.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappProofUrl = buildWhatsAppUrl(
    gym?.whatsapp,
    `Hi ${gym?.name || ''}! I paid ${formatINR(amountNumber)} via GPay/UPI for the *${
      plan?.name || 'Membership'
    }* plan.\nName: ${payerName || '-'}\nPhone: ${payerPhone || '-'}${
      utr.trim() ? `\nUTR/Txn ID: ${utr.trim()}` : ''
    }`
  );

  if (!plan) return null;

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={`Pay ${formatINR(amountNumber)} via GPay / UPI`}
      subtitle={`${gym?.name || 'Partner Club'} · ${plan.name}`}
    >
      <div className="space-y-5" style={{ '--accent': accent }}>
        {/* Exact Payable Amount Summary */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B0D10] p-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#94A3B8]">
              Exact Payable Amount
            </p>
            <p className="font-display-tight mt-0.5 text-4xl text-[#F5F7FA]">
              {formatINR(amountNumber)}
            </p>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              {plan.name} · {plan.duration_months} month
              {Number(plan.duration_months) === 1 ? '' : 's'}
            </p>
          </div>
          <span
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#181C22]"
            style={{ color: accent }}
          >
            <QrCode className="h-6 w-6" strokeWidth={1.7} />
          </span>
        </div>

        {/* Optional Toggle when Gym Owner Uploaded a Custom QR */}
        {hasCustomQr && (
          <div className="grid grid-cols-2 gap-1.5 rounded-full border border-white/10 bg-[#0B0D10] p-1">
            <button
              type="button"
              onClick={() => setQrMode('dynamic')}
              className={`min-h-[38px] rounded-full text-xs font-semibold transition-colors ${
                qrMode === 'dynamic'
                  ? 'bg-[var(--accent)] text-[#0B0D10]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Auto-Amount QR
            </button>
            <button
              type="button"
              onClick={() => setQrMode('custom')}
              className={`min-h-[38px] rounded-full text-xs font-semibold transition-colors ${
                qrMode === 'custom'
                  ? 'bg-[var(--accent)] text-[#0B0D10]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Club Uploaded QR
            </button>
          </div>
        )}

        {/* Scannable QR Display */}
        <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#12151A] p-5 text-center">
          <div className="overflow-hidden rounded-2xl bg-white p-3 shadow-lg">
            {qrMode === 'custom' && hasCustomQr ? (
              <img
                src={gym.upi_qr_url}
                alt={`${gym.name} UPI QR code`}
                className="h-52 w-52 object-contain"
              />
            ) : qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`Scan to pay ${formatINR(amountNumber)} to ${gym?.name || 'gym'}`}
                className="h-52 w-52 object-contain"
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center text-xs text-[#0B0D10]">
                Generating QR...
              </div>
            )}
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#F5F7FA]/90">
            <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: accent }} />
            {qrMode === 'dynamic'
              ? `Scanning locks ${formatINR(amountNumber)} automatically in GPay / UPI`
              : `Club QR · Enter exact amount ${formatINR(amountNumber)} when paying`}
          </p>

          {/* UPI ID + Copy */}
          <div className="mt-3 flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0D10] px-3.5 py-2.5">
            <div className="min-w-0 text-left">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#94A3B8]">
                UPI ID
              </p>
              <p className="truncate font-mono text-xs text-[#F5F7FA]">{upiId}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#181C22] px-3 text-xs font-semibold text-[#F5F7FA] hover:border-[var(--accent)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" style={{ color: accent }} />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Direct Mobile GPay / UPI App Deep Link */}
        <a
          href={upiUri}
          onClick={() => playClickSound()}
          className="btn-accent flex w-full items-center justify-center gap-2 px-5 py-3.5 text-sm uppercase tracking-wider"
        >
          <Smartphone className="h-4 w-4" strokeWidth={2} />
          Open GPay / UPI App ({formatINR(amountNumber)})
          <ExternalLink className="h-4 w-4" strokeWidth={2} />
        </a>

        {/* Confirm Payment & Notify Gym Owner */}
        {confirmed ? (
          <div className="space-y-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
            <div>
              <p className="font-semibold text-[#F5F7FA]">Confirmation sent to {gym?.name}</p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                The club will verify your {formatINR(amountNumber)} UPI payment and activate your
                membership.
              </p>
            </div>
            <a
              href={whatsappProofUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-outline inline-flex w-full items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              <MessageCircle className="h-4 w-4" />
              Send Screenshot on WhatsApp
            </a>
          </div>
        ) : (
          <form
            onSubmit={handleConfirmPayment}
            className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#12151A] p-4"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#94A3B8]">
              Already Paid? Confirm Membership
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Your full name *"
                value={payerName}
                onChange={(e) => setPayerName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0B0D10] px-3.5 text-sm text-[#F5F7FA] placeholder:text-[#94A3B8] focus:border-[var(--accent)] focus:outline-none"
              />
              <input
                type="tel"
                placeholder="10-digit phone *"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0B0D10] px-3.5 text-sm text-[#F5F7FA] placeholder:text-[#94A3B8] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <input
              type="text"
              placeholder="GPay / UPI Reference ID (UTR) — optional"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0B0D10] px-3.5 text-sm text-[#F5F7FA] placeholder:text-[#94A3B8] focus:border-[var(--accent)] focus:outline-none"
            />
            {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="btn-outline w-full text-xs uppercase tracking-wider"
            >
              {submitting ? 'Submitting...' : "I've Completed Payment"}
            </button>
          </form>
        )}
      </div>
    </ModalSheet>
  );
}
