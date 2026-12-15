import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    if (!message) return undefined;
    const t = window.setTimeout(() => onClose?.(), 3200);
    return () => window.clearTimeout(t);
  }, [message, onClose]);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed bottom-24 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/15 bg-[#17171A]/95 px-4 py-3 text-sm text-[#F4F4F5] shadow-2xl backdrop-blur-lg md:bottom-6"
        >
          {type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-[#9B9BA4]" />
          )}
          <span className="flex-1">{message}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss notification"
            className="text-[#9B9BA4] hover:text-[#F4F4F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
