// Replace internals with Supabase later; keep function signatures.
import { GYMS, INITIAL_ENQUIRIES } from '../data/gyms.js';

const GYMS_KEY = 'gymverse_gyms_v2';
const ENQUIRIES_KEY = 'gymverse_enquiries_v1';
const ADMIN_KEY = 'gymverse_admin_v1';

const clone = (value) => JSON.parse(JSON.stringify(value));

const makeId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function hasStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readStorage(key, fallback) {
  if (!hasStorage()) return clone(fallback);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const seeded = clone(fallback);
      window.localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      const seeded = clone(fallback);
      window.localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return clone(fallback);
  }
}

function writeStorage(key, value) {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

function readGymsStore() {
  const gyms = readStorage(GYMS_KEY, GYMS);
  return gyms.length > 0 ? gyms : clone(GYMS);
}

function readEnquiriesStore() {
  return readStorage(ENQUIRIES_KEY, INITIAL_ENQUIRIES);
}

function readAdminSession() {
  if (!hasStorage()) return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function requireAdminSession() {
  const session = readAdminSession();
  if (!session || !session.gym_id) {
    throw new Error('Unauthorized: please sign in as a gym owner.');
  }
  return session;
}

async function mutateAdminGym(mutator) {
  const session = requireAdminSession();
  const gyms = readGymsStore();
  const index = gyms.findIndex(
    (g) => g.id === session.gym_id || g.slug === session.gym_slug
  );
  if (index === -1) {
    throw new Error('Assigned gym not found.');
  }
  const updatedGym = mutator(clone(gyms[index]));
  gyms[index] = updatedGym;
  writeStorage(GYMS_KEY, gyms);
  return clone(updatedGym);
}

async function createCollectionItem(collectionKey, idPrefix, item) {
  let created = null;
  await mutateAdminGym((gym) => {
    const list = Array.isArray(gym[collectionKey]) ? gym[collectionKey] : [];
    created = { ...item, id: item?.id || makeId(idPrefix) };
    gym[collectionKey] = [...list, created];
    return gym;
  });
  return clone(created);
}

async function updateCollectionItem(collectionKey, id, patch) {
  let updated = null;
  await mutateAdminGym((gym) => {
    const list = Array.isArray(gym[collectionKey]) ? gym[collectionKey] : [];
    gym[collectionKey] = list.map((entry) => {
      if (entry.id !== id) return entry;
      updated = { ...entry, ...patch, id: entry.id };
      return updated;
    });
    return gym;
  });
  if (!updated) {
    throw new Error(`Item ${id} not found in ${collectionKey}.`);
  }
  return clone(updated);
}

async function deleteCollectionItem(collectionKey, id) {
  await mutateAdminGym((gym) => {
    const list = Array.isArray(gym[collectionKey]) ? gym[collectionKey] : [];
    gym[collectionKey] = list.filter((entry) => entry.id !== id);
    return gym;
  });
  return { id, deleted: true };
}

export async function getGyms() {
  const gyms = readGymsStore();
  return clone(gyms.filter((g) => g.is_active !== false));
}

export async function getGymBySlug(slug) {
  if (!slug) return null;
  const gyms = readGymsStore();
  const match = gyms.find((g) => g.slug === slug);
  return match ? clone(match) : null;
}

export async function submitEnquiry(gym_id, data = {}) {
  const enquiries = readEnquiriesStore();
  const newEnquiry = {
    id: makeId('enq'),
    gym_id: gym_id || null,
    name: String(data.name || '').trim(),
    phone: String(data.phone || '').trim(),
    plan_interest: String(data.plan_interest || data.plan || '').trim(),
    message: String(data.message || '').trim(),
    contacted: false,
    created_at: new Date().toISOString(),
  };
  const next = [newEnquiry, ...enquiries];
  writeStorage(ENQUIRIES_KEY, next);
  return clone(newEnquiry);
}

// DEMO-ONLY: Client-side mock authentication for demo purposes.
// Replace with Supabase Auth (supabase.auth.signInWithPassword) in production.
export async function adminLogin(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (normalizedEmail === 'admin@ironforge.com' && rawPassword === 'admin123') {
    const gyms = readGymsStore();
    const gym = gyms.find((g) => g.slug === 'iron-forge') || gyms[0];
    const session = {
      email: 'admin@ironforge.com',
      gym_id: gym.id,
      gym_slug: gym.slug,
      gym_name: gym.name,
      role: 'owner',
      demo: true,
      logged_in_at: new Date().toISOString(),
    };
    writeStorage(ADMIN_KEY, session);
    return clone(session);
  }

  throw new Error('Invalid credentials. Demo login: admin@ironforge.com / admin123');
}

export async function adminLogout() {
  if (hasStorage()) {
    try {
      window.localStorage.removeItem(ADMIN_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return true;
}

export async function getAdminGym() {
  const session = requireAdminSession();
  const gyms = readGymsStore();
  const gym = gyms.find(
    (g) => g.id === session.gym_id || g.slug === session.gym_slug
  );
  if (!gym) {
    throw new Error('Assigned gym not found.');
  }
  return clone(gym);
}

export async function updateGym(patch) {
  return mutateAdminGym((gym) => ({
    ...gym,
    ...patch,
    id: gym.id,
    slug: gym.slug,
  }));
}

export async function createPlan(item) {
  return createCollectionItem('plans', 'plan', {
    name: '',
    price: 0,
    duration_months: 1,
    features: [],
    ...item,
  });
}

export async function updatePlan(id, patch) {
  return updateCollectionItem('plans', id, patch);
}

export async function deletePlan(id) {
  return deleteCollectionItem('plans', id);
}

export async function createTrainer(item) {
  return createCollectionItem('trainers', 'trainer', {
    name: '',
    speciality: '',
    experience: '',
    photo_url: '',
    ...item,
  });
}

export async function updateTrainer(id, patch) {
  return updateCollectionItem('trainers', id, patch);
}

export async function deleteTrainer(id) {
  return deleteCollectionItem('trainers', id);
}

export async function createClass(item) {
  return createCollectionItem('classes', 'class', {
    name: '',
    trainer_id: '',
    day: 'Mon',
    time: '7:00 AM',
    ...item,
  });
}

export async function updateClass(id, patch) {
  return updateCollectionItem('classes', id, patch);
}

export async function deleteClass(id) {
  return deleteCollectionItem('classes', id);
}

export async function createOffer(item) {
  return createCollectionItem('offers', 'offer', {
    title: '',
    discount: '',
    valid_till: '2026-12-31',
    ...item,
  });
}

export async function updateOffer(id, patch) {
  return updateCollectionItem('offers', id, patch);
}

export async function deleteOffer(id) {
  return deleteCollectionItem('offers', id);
}

export async function createGalleryItem(item) {
  return createCollectionItem('gallery', 'gal', {
    url: '',
    type: 'photo',
    ...item,
  });
}

export async function updateGalleryItem(id, patch) {
  return updateCollectionItem('gallery', id, patch);
}

export async function deleteGalleryItem(id) {
  return deleteCollectionItem('gallery', id);
}

export async function getEnquiries() {
  const session = requireAdminSession();
  const enquiries = readEnquiriesStore();
  return clone(
    enquiries
      .filter((e) => e.gym_id === session.gym_id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  );
}

export async function toggleEnquiryContacted(id) {
  requireAdminSession();
  const enquiries = readEnquiriesStore();
  let updated = null;
  const next = enquiries.map((e) => {
    if (e.id !== id) return e;
    updated = { ...e, contacted: !e.contacted };
    return updated;
  });
  if (!updated) {
    throw new Error(`Enquiry ${id} not found.`);
  }
  writeStorage(ENQUIRIES_KEY, next);
  return clone(updated);
}
