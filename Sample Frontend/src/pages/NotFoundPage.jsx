import { Link } from 'react-router-dom';
import { ArrowLeft, DoorClosed, LayoutGrid } from 'lucide-react';
import MembershipCard from '../components/ui/MembershipCard';
import { useAppStore } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';

export default function NotFoundPage() {
  const setView = useAppStore((s) => s.setView);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F4F6FA] px-4 py-16 text-center text-slate-900">
      {/* Daylight architectural corridor background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(255,59,59,0.12), transparent 52%), linear-gradient(180deg, #F8FAFC 0%, #EEF2F7 65%, #E2E8F0 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15,23,42,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.09) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          transform: 'perspective(420px) rotateX(62deg)',
          transformOrigin: 'bottom',
        }}
      />

      <div className="relative z-10 w-full max-w-lg">
        {/* Editorial Studio Wrong Door Card */}
        <div className="glass-panel mb-6 overflow-hidden">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
            <img
              src="/images/gym-boutique.jpg"
              alt="GYMVERSE boutique studio corridor"
              className="h-full w-full object-cover opacity-85"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
              <div className="flex h-32 w-28 flex-col items-center justify-between rounded-t-xl border-2 border-white/50 bg-white/95 p-2.5 shadow-xl backdrop-blur-md">
                <div className="w-full rounded border border-red-300 bg-red-50 py-0.5 font-display text-sm tracking-widest text-red-600">
                  LOCKER 404
                </div>
                <div className="flex w-full items-center justify-between px-1">
                  <DoorClosed className="h-5 w-5 text-red-500" />
                  <div className="h-5 w-1.5 rounded-full bg-slate-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-600">
          Dead End Corridor
        </p>
        <h1 className="mt-2 font-display text-5xl tracking-wider text-slate-900 sm:text-6xl">
          WRONG DOOR
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          This locker room door is locked or doesn&apos;t exist. Head back to the main GYMVERSE
          corridor to pick a club.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            onClick={() => {
              playClickSound();
              setView('3d');
            }}
            className="gym-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs uppercase tracking-wider"
            style={{ '--gym': '#FF3B3B' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to 3D Lobby
          </Link>
          <Link
            to="/gyms"
            onClick={() => {
              playClickSound();
              setView('2d');
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-800 hover:bg-slate-50"
          >
            <LayoutGrid className="h-4 w-4" />
            Browse All Gyms (2D)
          </Link>
        </div>

        <div className="mt-10 text-left">
          <MembershipCard
            gym={{
              name: 'GYMVERSE PASS',
              slug: 'iron-forge',
              area: '8 Partner Clubs',
              theme_color: '#FF3B3B',
              starting_price: 699,
            }}
            onClaim={() => openMembershipModal()}
            theme="light"
          />
        </div>
      </div>
    </main>
  );
}
