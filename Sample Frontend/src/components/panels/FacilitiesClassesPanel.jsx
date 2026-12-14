import React, { useState } from 'react';
import {
  Dumbbell,
  HeartPulse,
  Flame,
  ShieldCheck,
  ShowerHead,
  Wind,
  Zap,
  Wifi,
  Car,
  Sparkles,
  Users,
  Clock,
  Activity,
  Snowflake,
  Lock,
  Timer,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';

const ICON_MAP = {
  dumbbell: Dumbbell,
  heartpulse: HeartPulse,
  cardio: HeartPulse,
  flame: Flame,
  hiit: Flame,
  shieldcheck: ShieldCheck,
  locker: Lock,
  lock: Lock,
  showerhead: ShowerHead,
  shower: ShowerHead,
  wind: Wind,
  ac: Snowflake,
  snowflake: Snowflake,
  zap: Zap,
  wifi: Wifi,
  car: Car,
  parking: Car,
  sparkles: Sparkles,
  users: Users,
  activity: Activity,
  timer: Timer,
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function resolveIcon(iconName) {
  if (!iconName) return Dumbbell;
  const key = String(iconName).toLowerCase().replace(/[^a-z]/g, '');
  return ICON_MAP[key] || Dumbbell;
}

export default function FacilitiesClassesPanel({ gym }) {
  const setActivePanel = useAppStore((s) => s.setActivePanel);
  const [selectedDay, setSelectedDay] = useState('Mon');

  const facilities = gym?.facilities || [];
  const classes = gym?.classes || [];
  const trainers = gym?.trainers || [];

  const dayClasses = classes.filter(
    (c) => String(c.day || '').slice(0, 3).toLowerCase() === selectedDay.toLowerCase()
  );

  const getTrainerName = (trainerId) => {
    const match = trainers.find((t) => t.id === trainerId);
    return match ? match.name : 'Head Coach';
  };

  return (
    <div className="space-y-6">
      {/* Facilities Grid */}
      <section>
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700 mb-3">
          Club Facilities
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {facilities.map((fac) => {
            const Icon = resolveIcon(fac.icon);
            return (
              <div
                key={fac.id}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 shadow-sm"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--gym) 16%, #FFFFFF)',
                    color: 'var(--gym-ink)',
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800 leading-tight">
                  {fac.name}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Timetable */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">
            Weekly Group Classes
          </h3>
          <span className="text-[11px] font-medium text-slate-600">{classes.length} sessions/wk</span>
        </div>

        {/* Day Tabs */}
        <div
          className="grid grid-cols-7 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200"
          role="tablist"
          aria-label="Class schedule days"
        >
          {DAYS.map((day) => {
            const active = day === selectedDay;
            return (
              <button
                key={day}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playClickSound();
                  setSelectedDay(day);
                }}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition ${
                  active ? 'text-[#0B0B10] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
                style={active ? { backgroundColor: 'var(--gym)' } : undefined}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Sessions for selected day */}
        <div className="mt-3 space-y-2.5">
          {dayClasses.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">
              Open Gym &amp; Self-Guided Training all day on {selectedDay}.
            </div>
          ) : (
            dayClasses.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {cls.name}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock
                        className="w-3 h-3"
                        style={{ color: 'var(--gym-ink)' }}
                      />
                      {cls.time}
                    </span>
                    <span>·</span>
                    <span className="truncate">{getTrainerName(cls.trainer_id)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setActivePanel('enquiry', `Class: ${cls.name} (${selectedDay})`);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-slate-900 hover:bg-slate-800 text-white transition"
                >
                  Book
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
