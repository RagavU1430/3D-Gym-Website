import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { prefersReducedMotion } from '../../utils/device';
import { playClickSound } from '../../utils/sound';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function PanelShell({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  children,
}) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;

    prevFocusRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[aria-label="Photo lightbox"]')) return;
        e.stopPropagation();
        playClickSound();
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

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

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 pointer-events-none flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Subtle click-away backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-[2px] pointer-events-auto"
          />

          <motion.aside
            ref={panelRef}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, x: 40, y: 24 }
            }
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 40, y: 24 }
            }
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeOut' }}
            className="pointer-events-auto relative z-10 w-full md:w-[440px] lg:w-[480px] max-h-[84dvh] md:max-h-none md:my-20 md:mr-5 bg-white/95 backdrop-blur-xl border border-slate-300/90 shadow-2xl shadow-slate-900/15 flex flex-col overflow-hidden rounded-t-2xl md:rounded-2xl text-slate-900"
            style={{
              boxShadow:
                '0 24px 60px rgba(15, 23, 42, 0.16), 0 0 28px color-mix(in srgb, var(--gym) 18%, transparent)',
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-white/95 shrink-0">
              <div className="min-w-0">
                {badge && (
                  <span
                    className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full mb-1.5"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--gym) 15%, #FFFFFF)',
                      color: 'var(--gym-ink)',
                      border: '1px solid color-mix(in srgb, var(--gym) 38%, transparent)',
                    }}
                  >
                    {badge}
                  </span>
                )}
                <h2 className="font-display text-2xl tracking-wide text-slate-900 leading-none">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs font-medium text-slate-700 mt-1">{subtitle}</p>
                )}
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  playClickSound();
                  onClose();
                }}
                aria-label="Close panel"
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition focus:outline-none focus:ring-2 focus:ring-[var(--gym)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto panel-scroll p-5 space-y-4">
              {children}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
