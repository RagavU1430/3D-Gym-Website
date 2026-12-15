import {
  Activity,
  Car,
  Dumbbell,
  Flame,
  HeartPulse,
  Lock,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  Sparkles,
  Timer,
  Users,
  Wifi,
  Zap,
} from 'lucide-react';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const FACILITY_ICONS = {
  activity: Activity,
  car: Car,
  dumbbell: Dumbbell,
  flame: Flame,
  'heart-pulse': HeartPulse,
  heartpulse: HeartPulse,
  lock: Lock,
  'shield-check': ShieldCheck,
  shieldcheck: ShieldCheck,
  'shower-head': ShowerHead,
  showerhead: ShowerHead,
  snowflake: Snowflake,
  sparkles: Sparkles,
  timer: Timer,
  users: Users,
  wifi: Wifi,
  zap: Zap,
};

export function getFacilityIcon(iconName) {
  if (!iconName) return Dumbbell;
  const key = String(iconName).trim().toLowerCase();
  return FACILITY_ICONS[key] || FACILITY_ICONS[key.replace(/[^a-z]/g, '')] || Dumbbell;
}

export function formatINR(value) {
  const num = Number(value || 0);
  return `Rs ${num.toLocaleString('en-IN')}`;
}

export function getGymCover(gym) {
  if (gym?.cover_image) return gym.cover_image;
  const photo = (gym?.gallery || []).find((g) => g.type === 'photo' && g.url);
  return photo?.url || '/images/hero-studio.jpg';
}

export function getTrainerPhoto(trainer, idx = 0) {
  if (trainer?.photo_url) return trainer.photo_url;
  return idx % 2 === 0 ? '/images/coach-male.jpg' : '/images/coach-female.jpg';
}

export function normalizeDay(day = '') {
  const short = String(day).trim().slice(0, 3).toLowerCase();
  return DAYS.find((d) => d.toLowerCase() === short) || 'Mon';
}

export function getCountdownParts(validTill) {
  const raw = String(validTill || '').trim();
  const isoString = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59` : raw;
  const target = new Date(isoString).getTime();
  if (Number.isNaN(target)) return { days: 0, hours: 0, mins: 0, secs: 0, expired: true };
  const diff = Math.max(0, target - Date.now());
  if (diff === 0) return { days: 0, hours: 0, mins: 0, secs: 0, expired: true };
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    mins: Math.floor((diff / 60000) % 60),
    secs: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function buildWhatsAppUrl(phone, text = '') {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '#';
  const msg = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${digits}${msg}`;
}

const FAV_KEY = 'gymverse_favourites_v1';

export function readFavourites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleFavouriteId(id) {
  const current = readFavourites();
  const exists = current.includes(id);
  const next = exists ? current.filter((x) => x !== id) : [...current, id];
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return { list: next, added: !exists };
}
