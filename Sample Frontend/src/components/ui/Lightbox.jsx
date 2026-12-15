import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';

export default function Lightbox({ item, items = [], onClose, onNavigate }) {
  const [panX, setPanX] = useState(50);
  const dragRef = useRef({ active: false, startX: 0, startPan: 50 });

  const is360 = item?.type === '360';
  const currentIndex = items.findIndex((i) => i.id === item?.id);

  useEffect(() => {
    if (!item) return undefined;
    setPanX(50);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (items.length > 1 && currentIndex >= 0) {
        if (e.key === 'ArrowRight') {
          onNavigate?.(items[(currentIndex + 1) % items.length]);
        } else if (e.key === 'ArrowLeft') {
          onNavigate?.(items[(currentIndex - 1 + items.length) % items.length]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, items, currentIndex, onClose, onNavigate]);

  if (!item) return null;

  const onPointerDown = (e) => {
    if (!is360) return;
    dragRef.current = { active: true, startX: e.clientX, startPan: panX };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!is360 || !dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const next = Math.max(0, Math.min(100, dragRef.current.startPan - dx * 0.18));
    setPanX(next);
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const isSvgData = String(item.url || '').startsWith('data:image/svg');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={is360 ? '360 Panorama Viewer' : 'Photo Lightbox'}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="mb-4 flex w-full max-w-5xl items-center justify-between gap-3">
        <div className="min-w-0">
          {is360 && (
            <span
              className="mb-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0A0A0B]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Compass className="h-3.5 w-3.5" />
              360° Drag to look
            </span>
          )}
          <h3 className="truncate font-display text-2xl tracking-wide text-[#F4F4F5]">
            {item.title || item.caption || 'Gym Zone'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#17171A] text-[#F4F4F5] hover:border-[var(--accent)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex w-full max-w-5xl items-center justify-center">
        {is360 ? (
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative h-[62svh] w-full cursor-grab overflow-hidden rounded-[20px] border border-white/10 bg-[#121214] active:cursor-grabbing touch-none"
            style={{
              backgroundImage: isSvgData
                ? `radial-gradient(circle at ${panX}% 45%, color-mix(in srgb, var(--accent) 32%, #17171A), #0A0A0B 72%)`
                : `url(${item.url})`,
              backgroundSize: isSvgData ? '180% 180%' : '220% 100%',
              backgroundPosition: `${panX}% 50%`,
              backgroundRepeat: 'no-repeat',
            }}
          >
            <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-black/70 px-4 py-2 text-xs text-[#F4F4F5] backdrop-blur">
              <Compass className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Drag left or right to pan 360° ({Math.round(panX * 3.6)}°)
            </div>
          </div>
        ) : (
          <img
            src={item.url}
            alt={item.title || item.caption || 'Gym gallery photo'}
            className="max-h-[72svh] w-auto rounded-[20px] border border-white/10 object-contain"
          />
        )}

        {items.length > 1 && currentIndex >= 0 && (
          <>
            <button
              type="button"
              onClick={() => onNavigate?.(items[(currentIndex - 1 + items.length) % items.length])}
              aria-label="Previous photo"
              className="absolute left-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/70 text-[#F4F4F5] backdrop-blur hover:border-[var(--accent)]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.(items[(currentIndex + 1) % items.length])}
              aria-label="Next photo"
              className="absolute right-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/70 text-[#F4F4F5] backdrop-blur hover:border-[var(--accent)]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {is360 && (
        <input
          type="range"
          min={0}
          max={100}
          value={panX}
          onChange={(e) => setPanX(Number(e.target.value))}
          aria-label="Pan 360 panorama"
          className="mt-4 w-full max-w-md accent-[var(--accent)]"
        />
      )}
    </div>
  );
}
