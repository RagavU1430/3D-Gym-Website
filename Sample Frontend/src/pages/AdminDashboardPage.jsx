import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Box,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Palette,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import AdminModal from '../components/admin/AdminModal';
import MembershipCard from '../components/ui/MembershipCard';
import {
  adminLogout,
  createClass,
  createGalleryItem,
  createOffer,
  createPlan,
  createTrainer,
  deleteClass,
  deleteGalleryItem,
  deleteOffer,
  deletePlan,
  deleteTrainer,
  getAdminGym,
  getEnquiries,
  toggleEnquiryContacted,
  updateClass,
  updateGalleryItem,
  updateGym,
  updateOffer,
  updatePlan,
  updateTrainer,
} from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { playClickSound } from '../utils/sound';

const NAV_ITEMS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'profile', label: 'Gym Profile', icon: Palette },
  { key: 'plans', label: 'Plans', icon: CreditCard },
  { key: 'trainers', label: 'Trainers', icon: Users },
  { key: 'classes', label: 'Classes', icon: Calendar },
  { key: 'offers', label: 'Offers', icon: Tag },
  { key: 'gallery', label: 'Gallery', icon: ImageIcon },
  { key: 'enquiries', label: 'Enquiries', icon: ClipboardList },
];

const THEME_SWATCHES = [
  '#FF3B3B',
  '#19E3FF',
  '#84CC16',
  '#A855F7',
  '#F59E0B',
  '#EC4899',
  '#3B82F6',
  '#F97316',
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const makeTrainerPlaceholder = (name, color) => {
  const initials = (name || 'TR')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.75"/><stop offset="100%" stop-color="#15151C"/></linearGradient></defs><rect width="320" height="360" rx="24" fill="url(#g)"/><circle cx="160" cy="130" r="52" fill="#0B0B10" fill-opacity="0.6" stroke="${color}" stroke-width="3"/><text x="160" y="146" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" font-weight="800" fill="#F5F5F7">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const makeGalleryPlaceholder = (title, color, type) => {
  const label = title || (type === '360' ? '360 ARENA VIEW' : 'GYM FLOOR ZONE');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0B0B10"/><stop offset="100%" stop-color="${color}" stop-opacity="0.45"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><rect x="200" y="140" width="400" height="160" rx="16" fill="#0B0B10" fill-opacity="0.6" stroke="${color}" stroke-width="3"/><text x="400" y="218" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="26" fill="#F5F5F7">${label}</text><text x="400" y="254" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="${color}">${type === '360' ? '360° INTERACTIVE PREVIEW' : 'GYMVERSE GALLERY'}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const adminSession = useAppStore((s) => s.adminSession);
  const setAdminSession = useAppStore((s) => s.setAdminSession);
  const openMembershipModal = useAppStore((s) => s.openMembershipModal);
  const [previewPlan, setPreviewPlan] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [gym, setGym] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Profile form state (drives live --gym preview!)
  const [profileForm, setProfileForm] = useState(null);
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  // Enquiries filters
  const [enqSearch, setEnqSearch] = useState('');
  const [enqStatus, setEnqStatus] = useState('all');

  // CRUD modal state
  const [modalState, setModalState] = useState({
    open: false,
    entity: null, // 'plan' | 'trainer' | 'class' | 'offer' | 'gallery'
    mode: 'create', // 'create' | 'edit'
    editingId: null,
  });
  const [modalForm, setModalForm] = useState({});
  const [modalErrors, setModalErrors] = useState({});
  const [savingModal, setSavingModal] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 3200);
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [gymData, enquiryData] = await Promise.all([getAdminGym(), getEnquiries()]);
      setGym(gymData);
      setEnquiries(Array.isArray(enquiryData) ? enquiryData : []);
      setProfileForm({
        name: gymData.name || '',
        tagline: gymData.tagline || '',
        about: gymData.about || '',
        address: gymData.address || '',
        area: gymData.area || '',
        phone: gymData.phone || '',
        whatsapp: gymData.whatsapp || '',
        timings: gymData.timings || '',
        starting_price: gymData.starting_price ?? 999,
        open_now: Boolean(gymData.open_now),
        theme_color: gymData.theme_color || '#FF3B3B',
      });
    } catch (err) {
      if (String(err?.message || '').toLowerCase().includes('unauthorized')) {
        setAdminSession(null);
        navigate('/admin/login', { replace: true });
        return;
      }
      setLoadError(err?.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [navigate, setAdminSession]);

  useEffect(() => {
    if (adminSession) {
      loadDashboardData();
    }
  }, [adminSession, loadDashboardData]);

  const handleLogout = async () => {
    playClickSound();
    await adminLogout();
    setAdminSession(null);
    navigate('/admin/login', { replace: true });
  };

  // Profile save
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    playClickSound();
    const errs = {};
    if (!profileForm.name.trim()) errs.name = 'Gym name is required.';
    if (!profileForm.tagline.trim()) errs.tagline = 'Tagline is required.';
    if (!profileForm.address.trim()) errs.address = 'Address is required.';
    if (!profileForm.phone.trim()) errs.phone = 'Phone is required.';
    if (!/^#[0-9A-Fa-f]{6}$/.test(profileForm.theme_color.trim())) {
      errs.theme_color = 'Use a valid 6-digit hex color like #FF3B3B.';
    }
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingProfile(true);
    try {
      const updated = await updateGym({
        ...profileForm,
        starting_price: Number(profileForm.starting_price) || 0,
      });
      setGym(updated);
      window.dispatchEvent(new Event('gymverse:gyms-updated'));
      showToast('Gym profile & neon theme updated!');
    } catch (err) {
      setProfileErrors({ submit: err?.message || 'Unable to save profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  // Open modal for CRUD
  const openModal = (entity, mode, item = null) => {
    playClickSound();
    setModalErrors({});
    if (entity === 'plan') {
      setModalForm(
        item
          ? {
              name: item.name || '',
              price: item.price ?? '',
              duration_months: item.duration_months ?? 1,
              featuresText: (item.features || []).join('\n'),
            }
          : { name: '', price: '', duration_months: 1, featuresText: '' }
      );
    } else if (entity === 'trainer') {
      setModalForm(
        item
          ? {
              name: item.name || '',
              speciality: item.speciality || '',
              experience: item.experience || '',
              photo_url: item.photo_url || '',
            }
          : { name: '', speciality: '', experience: '', photo_url: '' }
      );
    } else if (entity === 'class') {
      setModalForm(
        item
          ? {
              name: item.name || '',
              trainer_id: item.trainer_id || gym?.trainers?.[0]?.id || '',
              day: item.day || 'Mon',
              time: item.time || '6:30 AM',
            }
          : {
              name: '',
              trainer_id: gym?.trainers?.[0]?.id || '',
              day: 'Mon',
              time: '6:30 AM',
            }
      );
    } else if (entity === 'offer') {
      setModalForm(
        item
          ? {
              title: item.title || '',
              discount: item.discount || '',
              valid_till: item.valid_till || '2026-12-31',
            }
          : { title: '', discount: '', valid_till: '2026-12-31' }
      );
    } else if (entity === 'gallery') {
      setModalForm(
        item
          ? {
              caption: item.title || item.caption || '',
              type: item.type || 'photo',
              url: item.url || '',
            }
          : { caption: '', type: 'photo', url: '' }
      );
    }
    setModalState({ open: true, entity, mode, editingId: item?.id || null });
  };

  const closeModal = () => {
    setModalState({ open: false, entity: null, mode: 'create', editingId: null });
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    playClickSound();
    const { entity, mode, editingId } = modalState;
    const errs = {};

    if (entity === 'plan') {
      if (!modalForm.name?.trim()) errs.name = 'Plan name is required.';
      if (!modalForm.price || Number(modalForm.price) <= 0) errs.price = 'Enter valid price.';
      if (!modalForm.duration_months || Number(modalForm.duration_months) < 1) {
        errs.duration_months = 'Duration must be at least 1 month.';
      }
    } else if (entity === 'trainer') {
      if (!modalForm.name?.trim()) errs.name = 'Trainer name is required.';
      if (!modalForm.speciality?.trim()) errs.speciality = 'Speciality is required.';
      if (!modalForm.experience?.trim()) errs.experience = 'Experience is required.';
    } else if (entity === 'class') {
      if (!modalForm.name?.trim()) errs.name = 'Class name is required.';
      if (!modalForm.time?.trim()) errs.time = 'Time is required.';
    } else if (entity === 'offer') {
      if (!modalForm.title?.trim()) errs.title = 'Offer title is required.';
      if (!modalForm.discount?.trim()) errs.discount = 'Discount label is required.';
      if (!modalForm.valid_till?.trim()) errs.valid_till = 'Expiry date is required.';
    } else if (entity === 'gallery') {
      if (!modalForm.caption?.trim() && !modalForm.url?.trim()) {
        errs.caption = 'Provide a title/caption or image URL.';
      }
    }

    setModalErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingModal(true);
    try {
      const liveColor = profileForm?.theme_color || gym?.theme_color || '#FF3B3B';

      if (entity === 'plan') {
        const payload = {
          name: modalForm.name.trim(),
          price: Number(modalForm.price),
          duration_months: Number(modalForm.duration_months),
          features: String(modalForm.featuresText || '')
            .split(/\n|,/)
            .map((s) => s.trim())
            .filter(Boolean),
        };
        if (mode === 'create') await createPlan(payload);
        else await updatePlan(editingId, payload);
      } else if (entity === 'trainer') {
        const payload = {
          name: modalForm.name.trim(),
          speciality: modalForm.speciality.trim(),
          experience: modalForm.experience.trim(),
          photo_url:
            modalForm.photo_url?.trim() ||
            makeTrainerPlaceholder(modalForm.name.trim(), liveColor),
        };
        if (mode === 'create') await createTrainer(payload);
        else await updateTrainer(editingId, payload);
      } else if (entity === 'class') {
        const payload = {
          name: modalForm.name.trim(),
          trainer_id: modalForm.trainer_id || '',
          day: modalForm.day || 'Mon',
          time: modalForm.time.trim(),
        };
        if (mode === 'create') await createClass(payload);
        else await updateClass(editingId, payload);
      } else if (entity === 'offer') {
        const payload = {
          title: modalForm.title.trim(),
          discount: modalForm.discount.trim(),
          valid_till: modalForm.valid_till,
        };
        if (mode === 'create') await createOffer(payload);
        else await updateOffer(editingId, payload);
      } else if (entity === 'gallery') {
        const mediaTitle = modalForm.caption?.trim() || '';
        const payload = {
          title: mediaTitle,
          caption: mediaTitle,
          type: modalForm.type === '360' ? '360' : 'photo',
          url:
            modalForm.url?.trim() ||
            makeGalleryPlaceholder(mediaTitle, liveColor, modalForm.type),
        };
        if (mode === 'create') await createGalleryItem(payload);
        else await updateGalleryItem(editingId, payload);
      }

      const freshGym = await getAdminGym();
      setGym(freshGym);
      window.dispatchEvent(new Event('gymverse:gyms-updated'));
      closeModal();
      showToast(`${entity[0].toUpperCase() + entity.slice(1)} saved.`);
    } catch (err) {
      setModalErrors({ submit: err?.message || 'Save failed.' });
    } finally {
      setSavingModal(false);
    }
  };

  const handleDelete = async (entity, id, label) => {
    playClickSound();
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
    try {
      if (entity === 'plan') await deletePlan(id);
      else if (entity === 'trainer') await deleteTrainer(id);
      else if (entity === 'class') await deleteClass(id);
      else if (entity === 'offer') await deleteOffer(id);
      else if (entity === 'gallery') await deleteGalleryItem(id);

      const freshGym = await getAdminGym();
      setGym(freshGym);
      window.dispatchEvent(new Event('gymverse:gyms-updated'));
      showToast(`Deleted "${label}".`);
    } catch (err) {
      showToast(err?.message || 'Delete failed.');
    }
  };

  const handleToggleContacted = async (id) => {
    playClickSound();
    try {
      const updated = await toggleEnquiryContacted(id);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
    } catch (err) {
      showToast(err?.message || 'Could not update enquiry status.');
    }
  };

  const trainerLookup = useMemo(() => {
    const map = {};
    (gym?.trainers || []).forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [gym?.trainers]);

  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase();
    return enquiries.filter((enq) => {
      if (enqStatus === 'new' && enq.contacted) return false;
      if (enqStatus === 'contacted' && !enq.contacted) return false;
      if (!q) return true;
      return [enq.name, enq.phone, enq.plan_interest, enq.message]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, enqSearch, enqStatus]);

  if (!adminSession) {
    return <Navigate to="/admin/login" replace />;
  }

  const activeNeon =
    profileForm?.theme_color && /^#[0-9A-Fa-f]{6}$/.test(profileForm.theme_color)
      ? profileForm.theme_color
      : gym?.theme_color || '#FF3B3B';

  const gymInk = `color-mix(in srgb, ${activeNeon} 68%, #0F172A)`;
  const uncontactedCount = enquiries.filter((e) => !e.contacted).length;
  const lightInputClass =
    'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none';
  const modalInputClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none';

  return (
    <div
      className="flex min-h-screen bg-[#F4F6FA] text-slate-900"
      style={{ '--gym': activeNeon, '--gym-ink': gymInk }}
    >
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-slate-200 bg-white p-4 shadow-sm transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <Link to="/" className="flex items-center gap-2.5 text-slate-900">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50"
                style={{ boxShadow: '0 0 18px color-mix(in srgb, var(--gym) 24%, transparent)' }}
              >
                <Dumbbell className="h-5 w-5" style={{ color: gymInk }} />
              </span>
              <div>
                <span className="block font-display text-xl tracking-wider leading-none text-slate-900">
                  GYMVERSE
                </span>
                <span className="text-[10px] uppercase tracking-widest text-slate-600">
                  Owner Locker
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1 text-slate-600 hover:text-slate-900 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {gym && (
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="relative h-20 w-full overflow-hidden bg-slate-900">
                <img
                  src={gym.cover_image || '/images/gym-strength.jpg'}
                  alt={gym.name}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent"
                />
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: 'var(--gym)',
                      boxShadow: '0 0 10px var(--gym)',
                    }}
                  />
                  <p className="truncate text-xs font-bold text-white">{gym.name}</p>
                </div>
              </div>
              <div className="p-2.5">
                <p className="truncate text-[11px] text-slate-600">{gym.area}</p>
                <div className="mt-2 flex gap-2">
                  <Link
                    to={`/gym/${gym.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-medium text-slate-800 hover:bg-slate-100"
                  >
                    <Box className="h-3 w-3" style={{ color: gymInk }} />
                    3D
                  </Link>
                  <Link
                    to={`/gym/${gym.slug}?view=2d`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-medium text-slate-800 hover:bg-slate-100"
                  >
                    <ExternalLink className="h-3 w-3" />
                    2D
                  </Link>
                </div>
              </div>
            </div>
          )}

          <nav aria-label="Admin sections" className="mt-5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setActiveTab(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                  style={
                    active
                      ? { boxShadow: 'inset 3px 0 0 var(--gym)' }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" style={active ? { color: gymInk } : undefined} />
                    {item.label}
                  </span>
                  {item.key === 'enquiries' && uncontactedCount > 0 && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold text-[#0B0B10]"
                      style={{ backgroundColor: 'var(--gym)' }}
                    >
                      {uncontactedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 flex w-full items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 bg-slate-100 p-2 text-slate-800 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-2xl tracking-wider text-slate-900">
              {NAV_ITEMS.find((n) => n.key === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {toastMsg && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {toastMsg}
              </span>
            )}
            <span className="hidden text-xs text-slate-600 sm:inline">{adminSession.email}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
              ))}
            </div>
          ) : loadError ? (
            <div className="glass-panel p-6 text-center">
              <p className="text-sm text-red-600">{loadError}</p>
              <button
                type="button"
                onClick={loadDashboardData}
                className="gym-btn mt-4 rounded-xl px-5 py-2 text-xs uppercase"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        label: 'New Enquiries',
                        value: uncontactedCount,
                        sub: `${enquiries.length} total leads`,
                        icon: ClipboardList,
                      },
                      {
                        label: 'Active Plans',
                        value: gym?.plans?.length || 0,
                        sub: `From Rs ${gym?.starting_price || 0}/mo`,
                        icon: CreditCard,
                      },
                      {
                        label: 'Trainers',
                        value: gym?.trainers?.length || 0,
                        sub: `${gym?.classes?.length || 0} weekly classes`,
                        icon: Users,
                      },
                      {
                        label: 'Active Offers',
                        value: gym?.offers?.length || 0,
                        sub: `${gym?.gallery?.length || 0} gallery items`,
                        icon: Tag,
                      },
                    ].map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <div key={stat.label} className="glass-panel p-5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-600">{stat.label}</span>
                            <Icon className="h-4 w-4" style={{ color: gymInk }} />
                          </div>
                          <p className="mt-2 font-display text-4xl text-slate-900">{stat.value}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{stat.sub}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid gap-6 xl:grid-cols-12">
                    <section className="glass-panel p-6 xl:col-span-7">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="font-display text-2xl tracking-wide text-slate-900">
                            RECENT ENQUIRIES
                          </h2>
                          <p className="text-xs text-slate-600">
                            Latest free-trial &amp; membership leads
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('enquiries')}
                          className="text-xs font-semibold hover:underline"
                          style={{ color: gymInk }}
                        >
                          View all enquiries →
                        </button>
                      </div>

                      <div className="mt-4 space-y-3">
                        {enquiries.slice(0, 5).map((enq) => (
                          <div
                            key={enq.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900">{enq.name}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                    enq.contacted
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                                  }`}
                                >
                                  {enq.contacted ? 'Contacted' : 'New'}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-slate-600">
                                {enq.phone} · {enq.plan_interest || 'General Enquiry'}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleContacted(enq.id)}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
                              >
                                {enq.contacted ? 'Mark Pending' : 'Mark Contacted'}
                              </button>
                            </div>
                          </div>
                        ))}
                        {enquiries.length === 0 && (
                          <p className="text-sm text-slate-600">No enquiries received yet.</p>
                        )}
                      </div>
                    </section>

                    <section className="glass-panel p-6 xl:col-span-5">
                      <h2 className="font-display text-2xl tracking-wide text-slate-900">
                        LIVE MEMBERSHIP CARD
                      </h2>
                      <p className="mb-4 text-xs text-slate-600">
                        How members see your digital pass across GYMVERSE
                      </p>
                      <MembershipCard
                        gym={gym}
                        selectedPlan={previewPlan}
                        plans={gym?.plans || []}
                        onSelectPlan={setPreviewPlan}
                        onClaim={() => openMembershipModal(gym?.slug)}
                        theme="light"
                      />
                    </section>
                  </div>
                </div>
              )}

              {/* GYM PROFILE */}
              {activeTab === 'profile' && profileForm && (
                <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
                <form onSubmit={handleSaveProfile} noValidate className="glass-panel p-6 xl:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <h2 className="font-display text-2xl tracking-wide text-slate-900">
                        GYM PROFILE &amp; NEON THEME
                      </h2>
                      <p className="text-xs text-slate-600">
                        Changing the neon color updates your 3D room, 2D page, and this dashboard
                        live.
                      </p>
                    </div>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold"
                      style={{ color: gymInk }}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Live Theme: {activeNeon}
                    </span>
                  </div>

                  {profileErrors.submit && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                      {profileErrors.submit}
                    </div>
                  )}

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700">
                        Gym Name *
                      </label>
                      <input
                        id="prof-name"
                        type="text"
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, name: e.target.value }))
                        }
                        className={lightInputClass}
                      />
                      {profileErrors.name && (
                        <p className="mt-1 text-xs text-red-600">{profileErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="prof-tagline" className="block text-xs font-medium text-slate-700">
                        Tagline *
                      </label>
                      <input
                        id="prof-tagline"
                        type="text"
                        value={profileForm.tagline}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, tagline: e.target.value }))
                        }
                        className={lightInputClass}
                      />
                      {profileErrors.tagline && (
                        <p className="mt-1 text-xs text-red-600">{profileErrors.tagline}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="prof-about" className="block text-xs font-medium text-slate-700">
                        About
                      </label>
                      <textarea
                        id="prof-about"
                        rows={3}
                        value={profileForm.about}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, about: e.target.value }))
                        }
                        className={lightInputClass}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="prof-address" className="block text-xs font-medium text-slate-700">
                        Full Address *
                      </label>
                      <input
                        id="prof-address"
                        type="text"
                        value={profileForm.address}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, address: e.target.value }))
                        }
                        className={lightInputClass}
                      />
                      {profileErrors.address && (
                        <p className="mt-1 text-xs text-red-600">{profileErrors.address}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-700">
                        Phone *
                      </label>
                      <input
                        id="prof-phone"
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, phone: e.target.value }))
                        }
                        className={lightInputClass}
                      />
                      {profileErrors.phone && (
                        <p className="mt-1 text-xs text-red-600">{profileErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="prof-whatsapp" className="block text-xs font-medium text-slate-700">
                        WhatsApp Number (digits with country code)
                      </label>
                      <input
                        id="prof-whatsapp"
                        type="text"
                        value={profileForm.whatsapp}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, whatsapp: e.target.value }))
                        }
                        className={lightInputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="prof-timings" className="block text-xs font-medium text-slate-700">
                        Opening Timings
                      </label>
                      <input
                        id="prof-timings"
                        type="text"
                        value={profileForm.timings}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, timings: e.target.value }))
                        }
                        placeholder="5:00 AM – 10:30 PM (Mon–Sun)"
                        className={lightInputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="prof-price" className="block text-xs font-medium text-slate-700">
                        Starting Monthly Price (Rs)
                      </label>
                      <input
                        id="prof-price"
                        type="number"
                        min={100}
                        value={profileForm.starting_price}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, starting_price: e.target.value }))
                        }
                        className={lightInputClass}
                      />
                    </div>

                    {/* Theme Color Picker */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700">
                        Neon Theme Color (`--gym`)
                      </label>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <input
                          type="color"
                          aria-label="Pick neon theme color"
                          value={activeNeon}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, theme_color: e.target.value }))
                          }
                          className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                        />
                        <input
                          type="text"
                          aria-label="Hex color code"
                          value={profileForm.theme_color}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, theme_color: e.target.value }))
                          }
                          className="w-28 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-[var(--gym)] focus:outline-none"
                        />
                        <div className="flex flex-wrap gap-2">
                          {THEME_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              aria-label={`Select color ${hex}`}
                              onClick={() =>
                                setProfileForm((f) => ({ ...f, theme_color: hex }))
                              }
                              className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                                activeNeon.toLowerCase() === hex.toLowerCase()
                                  ? 'border-slate-900 scale-110'
                                  : 'border-slate-300'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      {profileErrors.theme_color && (
                        <p className="mt-1 text-xs text-red-600">{profileErrors.theme_color}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-800">
                        <input
                          type="checkbox"
                          checked={profileForm.open_now}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, open_now: e.target.checked }))
                          }
                          className="h-4 w-4 accent-[var(--gym)]"
                        />
                        Show club as currently &quot;Open Now&quot;
                      </label>
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="gym-btn rounded-xl px-6 py-2.5 text-xs uppercase tracking-wider disabled:opacity-60"
                    >
                      {savingProfile ? 'Saving...' : 'Save Gym Profile'}
                    </button>
                  </div>
                </form>

                <aside className="glass-panel p-6 xl:col-span-5">
                  <h3 className="font-display text-2xl tracking-wide text-slate-900">
                    LIVE PASS PREVIEW
                  </h3>
                  <p className="mb-4 text-xs text-slate-600">
                    Updates immediately as you edit name, price, or neon theme color
                  </p>
                  <MembershipCard
                    gym={{
                      ...gym,
                      ...profileForm,
                      starting_price: Number(profileForm.starting_price) || gym?.starting_price,
                      theme_color: activeNeon,
                    }}
                    selectedPlan={previewPlan}
                    plans={gym?.plans || []}
                    onSelectPlan={setPreviewPlan}
                    theme="light"
                  />
                </aside>
                </div>
              )}

              {/* PLANS */}
              {activeTab === 'plans' && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-600">
                      Manage membership tiers shown in 3D room &amp; 2D pages.
                    </p>
                    <button
                      type="button"
                      onClick={() => openModal('plan', 'create')}
                      className="gym-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs uppercase tracking-wider"
                    >
                      <Plus className="h-4 w-4" />
                      Add Plan
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {(gym?.plans || []).map((plan) => (
                      <div key={plan.id} className="glass-panel flex flex-col justify-between p-5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-2xl tracking-wide text-slate-900">
                              {plan.name}
                            </h3>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                              {plan.duration_months} mo
                            </span>
                          </div>
                          <p className="mt-2 text-2xl font-bold" style={{ color: gymInk }}>
                            Rs {plan.price}
                          </p>
                          <ul className="mt-3 space-y-1 text-xs text-slate-600">
                            {(plan.features || []).map((feat, i) => (
                              <li key={i}>• {feat}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="mt-5 flex gap-2 border-t border-slate-200 pt-3">
                          <button
                            type="button"
                            onClick={() => openModal('plan', 'edit', plan)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-1.5 text-xs text-slate-800 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete('plan', plan.id, plan.name)}
                            className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700 hover:bg-red-100"
                            aria-label={`Delete ${plan.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* TRAINERS */}
              {activeTab === 'trainers' && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-600">Manage coaching roster and specialities.</p>
                    <button
                      type="button"
                      onClick={() => openModal('trainer', 'create')}
                      className="gym-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs uppercase tracking-wider"
                    >
                      <Plus className="h-4 w-4" />
                      Add Trainer
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {(gym?.trainers || []).map((tr) => (
                      <div key={tr.id} className="glass-panel flex items-center gap-4 p-4">
                        <img
                          src={tr.photo_url || makeTrainerPlaceholder(tr.name, activeNeon)}
                          alt={tr.name}
                          className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 bg-slate-900 object-cover object-top"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-bold text-slate-900">{tr.name}</h3>
                          <p className="truncate text-xs font-medium" style={{ color: gymInk }}>
                            {tr.speciality}
                          </p>
                          <p className="text-xs text-slate-600">{tr.experience}</p>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => openModal('trainer', 'edit', tr)}
                            aria-label={`Edit ${tr.name}`}
                            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete('trainer', tr.id, tr.name)}
                            aria-label={`Delete ${tr.name}`}
                            className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* CLASSES */}
              {activeTab === 'classes' && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-600">Weekly group class timetable.</p>
                    <button
                      type="button"
                      onClick={() => openModal('class', 'create')}
                      className="gym-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs uppercase tracking-wider"
                    >
                      <Plus className="h-4 w-4" />
                      Add Class
                    </button>
                  </div>

                  <div className="glass-panel overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-600">
                        <tr>
                          <th className="px-4 py-3">Class</th>
                          <th className="px-4 py-3">Day</th>
                          <th className="px-4 py-3">Time</th>
                          <th className="px-4 py-3">Trainer</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {(gym?.classes || []).map((cls) => (
                          <tr key={cls.id} className="hover:bg-slate-50/80">
                            <td className="px-4 py-3 font-medium text-slate-900">{cls.name}</td>
                            <td className="px-4 py-3 text-slate-600">{cls.day}</td>
                            <td className="px-4 py-3 font-mono text-xs font-semibold" style={{ color: gymInk }}>
                              {cls.time}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {trainerLookup[cls.trainer_id] || 'Floor Coach'}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openModal('class', 'edit', cls)}
                                  aria-label={`Edit ${cls.name}`}
                                  className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete('class', cls.id, cls.name)}
                                  aria-label={`Delete ${cls.name}`}
                                  className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* OFFERS */}
              {activeTab === 'offers' && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-600">Promotional offers &amp; countdown deals.</p>
                    <button
                      type="button"
                      onClick={() => openModal('offer', 'create')}
                      className="gym-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs uppercase tracking-wider"
                    >
                      <Plus className="h-4 w-4" />
                      Add Offer
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {(gym?.offers || []).map((offer) => (
                      <div key={offer.id} className="glass-panel flex items-start justify-between gap-4 p-5">
                        <div>
                          <span
                            className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#0B0B10]"
                            style={{ backgroundColor: 'var(--gym)' }}
                          >
                            {offer.discount}
                          </span>
                          <h3 className="mt-2 font-display text-2xl tracking-wide text-slate-900">
                            {offer.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600">
                            Valid till: {offer.valid_till}
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openModal('offer', 'edit', offer)}
                            aria-label={`Edit ${offer.title}`}
                            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete('offer', offer.id, offer.title)}
                            aria-label={`Delete ${offer.title}`}
                            className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* GALLERY */}
              {activeTab === 'gallery' && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-600">Photos &amp; 360° arena cards.</p>
                    <button
                      type="button"
                      onClick={() => openModal('gallery', 'create')}
                      className="gym-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs uppercase tracking-wider"
                    >
                      <Plus className="h-4 w-4" />
                      Add Media
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {(gym?.gallery || []).map((item, idx) => (
                      <div key={item.id} className="glass-panel overflow-hidden p-3">
                        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-900">
                          <img
                            src={item.url}
                            alt={item.title || item.caption || `Gallery item ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                            {item.type}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-medium text-slate-900">
                            {item.title || item.caption || `Zone #${idx + 1}`}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => openModal('gallery', 'edit', item)}
                              aria-label="Edit gallery item"
                              className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  'gallery',
                                  item.id,
                                  item.title || item.caption || `Item #${idx + 1}`
                                )
                              }
                              aria-label="Delete gallery item"
                              className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ENQUIRIES */}
              {activeTab === 'enquiries' && (
                <section className="space-y-4">
                  <div className="glass-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 sm:max-w-sm">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        value={enqSearch}
                        onChange={(e) => setEnqSearch(e.target.value)}
                        placeholder="Search by name, phone, or plan..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--gym)] focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-1.5">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'new', label: 'New' },
                        { id: 'contacted', label: 'Contacted' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setEnqStatus(tab.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            enqStatus === tab.id
                              ? 'gym-btn'
                              : 'border border-slate-200 bg-slate-100 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="glass-panel overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-600">
                        <tr>
                          <th className="px-4 py-3">Lead</th>
                          <th className="px-4 py-3">Interest</th>
                          <th className="px-4 py-3">Message</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredEnquiries.map((enq) => {
                          const phoneDigits = String(enq.phone || '').replace(/[^\d]/g, '');
                          const waPhone =
                            phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
                          const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
                            `Hi ${enq.name}, thanks for reaching out to ${gym?.name || 'us'} on GYMVERSE!`
                          )}`;
                          return (
                            <tr key={enq.id} className="hover:bg-slate-50/80">
                              <td className="px-4 py-3">
                                <div className="font-semibold text-slate-900">{enq.name}</div>
                                <div className="font-mono text-xs text-slate-600">{enq.phone}</div>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-700">
                                {enq.plan_interest || 'General'}
                              </td>
                              <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-600">
                                {enq.message || '—'}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                    enq.contacted
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                      : 'border-amber-200 bg-amber-50 text-amber-700'
                                  }`}
                                >
                                  {enq.contacted ? 'Contacted' : 'Pending'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleContacted(enq.id)}
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
                                  >
                                    {enq.contacted ? 'Reopen' : 'Mark contacted'}
                                  </button>
                                  {waPhone && (
                                    <a
                                      href={waHref}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5" />
                                      WhatsApp
                                    </a>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {filteredEnquiries.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-600">
                              No matching enquiries found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Modal */}
      <AdminModal
        isOpen={modalState.open}
        onClose={closeModal}
        title={`${modalState.mode === 'create' ? 'Add' : 'Edit'} ${
          modalState.entity ? modalState.entity.toUpperCase() : ''
        }`}
      >
        <form onSubmit={handleModalSubmit} noValidate className="space-y-4">
          {modalErrors.submit && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {modalErrors.submit}
            </div>
          )}

          {modalState.entity === 'plan' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700">Plan Name *</label>
                <input
                  type="text"
                  value={modalForm.name || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Forge Quarterly"
                  className={modalInputClass}
                />
                {modalErrors.name && <p className="mt-1 text-xs text-red-600">{modalErrors.name}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Price (Rs) *</label>
                  <input
                    type="number"
                    min={1}
                    value={modalForm.price ?? ''}
                    onChange={(e) => setModalForm((f) => ({ ...f, price: e.target.value }))}
                    className={modalInputClass}
                  />
                  {modalErrors.price && (
                    <p className="mt-1 text-xs text-red-600">{modalErrors.price}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Duration (Months) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={modalForm.duration_months ?? 1}
                    onChange={(e) =>
                      setModalForm((f) => ({ ...f, duration_months: e.target.value }))
                    }
                    className={modalInputClass}
                  />
                  {modalErrors.duration_months && (
                    <p className="mt-1 text-xs text-red-600">{modalErrors.duration_months}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Features (one per line)
                </label>
                <textarea
                  rows={4}
                  value={modalForm.featuresText || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, featuresText: e.target.value }))}
                  placeholder="Full gym floor access&#10;Locker & shower access"
                  className={modalInputClass}
                />
              </div>
            </>
          )}

          {modalState.entity === 'trainer' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700">Trainer Name *</label>
                <input
                  type="text"
                  value={modalForm.name || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Vikram Rao"
                  className={modalInputClass}
                />
                {modalErrors.name && <p className="mt-1 text-xs text-red-600">{modalErrors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Speciality *</label>
                <input
                  type="text"
                  value={modalForm.speciality || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, speciality: e.target.value }))}
                  placeholder="e.g. Powerlifting & Hypertrophy"
                  className={modalInputClass}
                />
                {modalErrors.speciality && (
                  <p className="mt-1 text-xs text-red-600">{modalErrors.speciality}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Experience *</label>
                <input
                  type="text"
                  value={modalForm.experience || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, experience: e.target.value }))}
                  placeholder="e.g. 8 yrs"
                  className={modalInputClass}
                />
                {modalErrors.experience && (
                  <p className="mt-1 text-xs text-red-600">{modalErrors.experience}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Photo URL (leave blank for auto-generated avatar)
                </label>
                <input
                  type="text"
                  value={modalForm.photo_url || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, photo_url: e.target.value }))}
                  placeholder="https://... (optional)"
                  className={modalInputClass}
                />
              </div>
            </>
          )}

          {modalState.entity === 'class' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700">Class Name *</label>
                <input
                  type="text"
                  value={modalForm.name || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Morning Barbell Club"
                  className={modalInputClass}
                />
                {modalErrors.name && <p className="mt-1 text-xs text-red-600">{modalErrors.name}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Day</label>
                  <select
                    value={modalForm.day || 'Mon'}
                    onChange={(e) => setModalForm((f) => ({ ...f, day: e.target.value }))}
                    className={modalInputClass}
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Time *</label>
                  <input
                    type="text"
                    value={modalForm.time || ''}
                    onChange={(e) => setModalForm((f) => ({ ...f, time: e.target.value }))}
                    placeholder="e.g. 6:30 AM"
                    className={modalInputClass}
                  />
                  {modalErrors.time && (
                    <p className="mt-1 text-xs text-red-600">{modalErrors.time}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Trainer</label>
                <select
                  value={modalForm.trainer_id || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, trainer_id: e.target.value }))}
                  className={modalInputClass}
                >
                  <option value="">Floor Coach</option>
                  {(gym?.trainers || []).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {modalState.entity === 'offer' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700">Offer Title *</label>
                <input
                  type="text"
                  value={modalForm.title || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. New Year Strength Drop"
                  className={modalInputClass}
                />
                {modalErrors.title && (
                  <p className="mt-1 text-xs text-red-600">{modalErrors.title}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Discount Label *</label>
                  <input
                    type="text"
                    value={modalForm.discount || ''}
                    onChange={(e) => setModalForm((f) => ({ ...f, discount: e.target.value }))}
                    placeholder="e.g. 20% OFF"
                    className={modalInputClass}
                  />
                  {modalErrors.discount && (
                    <p className="mt-1 text-xs text-red-600">{modalErrors.discount}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Valid Till *</label>
                  <input
                    type="date"
                    value={modalForm.valid_till || ''}
                    onChange={(e) => setModalForm((f) => ({ ...f, valid_till: e.target.value }))}
                    className={modalInputClass}
                  />
                  {modalErrors.valid_till && (
                    <p className="mt-1 text-xs text-red-600">{modalErrors.valid_till}</p>
                  )}
                </div>
              </div>
            </>
          )}

          {modalState.entity === 'gallery' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700">Zone / Caption *</label>
                <input
                  type="text"
                  value={modalForm.caption || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, caption: e.target.value }))}
                  placeholder="e.g. Power Rack Bay"
                  className={modalInputClass}
                />
                {modalErrors.caption && (
                  <p className="mt-1 text-xs text-red-600">{modalErrors.caption}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Media Type</label>
                <select
                  value={modalForm.type || 'photo'}
                  onChange={(e) => setModalForm((f) => ({ ...f, type: e.target.value }))}
                  className={modalInputClass}
                >
                  <option value="photo">Photo</option>
                  <option value="360">360° Arena View</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Image URL (leave blank for procedural SVG banner)
                </label>
                <input
                  type="text"
                  value={modalForm.url || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, url: e.target.value }))}
                  placeholder="https://... (optional)"
                  className={modalInputClass}
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingModal}
              className="gym-btn rounded-xl px-5 py-2 text-xs uppercase tracking-wider disabled:opacity-60"
            >
              {savingModal ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
