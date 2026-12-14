import { useLocation, useNavigate } from 'react-router-dom';
import { Gauge, LayoutGrid, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';

export default function LowPerfToast() {
  const lowPerfToastVisible = useAppStore((s) => s.lowPerfToastVisible);
  const dismissLowPerfToast = useAppStore((s) => s.dismissLowPerfToast);
  const setView = useAppStore((s) => s.setView);
  const setQuality = useAppStore((s) => s.setQuality);
  const navigate = useNavigate();
  const location = useLocation();

  if (!lowPerfToastVisible) return null;

  // Hide when already on 2D directory or 2D gym view
  const searchParams = new URLSearchParams(location.search);
  const already2D =
    location.pathname === '/gyms' ||
    location.pathname === '/about' ||
    location.pathname.startsWith('/admin') ||
    searchParams.get('view') === '2d';

  if (already2D) return null;

  const handleSwitch2D = () => {
    playClickSound();
    setView('2d');
    dismissLowPerfToast();
    if (location.pathname.startsWith('/gym/')) {
      navigate(`${location.pathname}?view=2d`);
    } else {
      navigate('/gyms');
    }
  };

  const handleKeep3D = () => {
    playClickSound();
    setQuality('low');
    dismissLowPerfToast();
  };

  const isLobby = location.pathname === '/';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md sm:left-4 sm:right-auto"
    >
      <div className="glass-panel flex items-start gap-3 p-4 shadow-2xl">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isLobby ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-500/15 text-amber-600'
          }`}
        >
          <Gauge className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-semibold ${isLobby ? 'text-white' : 'text-slate-900'}`}>
            Performance Mode Enabled
          </p>
          <p className={`mt-0.5 text-xs leading-relaxed ${isLobby ? 'text-[#9A9AA8]' : 'text-slate-600'}`}>
            We adjusted 3D effects for smoother frame rates. Prefer instant browsing?
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSwitch2D}
              className="gym-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Switch to 2D View
            </button>
            <button
              type="button"
              onClick={handleKeep3D}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                isLobby
                  ? 'border-white/15 bg-white/5 text-white/90 hover:bg-white/10'
                  : 'border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              Keep 3D
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={handleKeep3D}
          aria-label="Dismiss performance notice"
          className={`rounded-lg p-1 ${
            isLobby
              ? 'text-[#9A9AA8] hover:bg-white/10 hover:text-white'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
