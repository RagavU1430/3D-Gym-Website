import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Settings,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import AdminModal from '../components/admin/AdminModal';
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
import { setPageMeta } from '../utils/seo';
import { buildWhatsAppUrl, formatINR } from '../utils/ui';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: Settings },
  { id: 'plans', label: 'Plans', icon: CreditCard },
  { id: 'trainers', label: 'Trainers', icon: Users },
  { id: 'classes', label: 'Classes', icon: Calendar },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const adminSession = useAppStore((s) => s.adminSession);
  const setAdminSession = useAppStore((s) => s.setAdminSession);

  const [section, setSection] = useState('overview');
  const [gym, setGym] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchEnq, setSearchEnq] = useState('');
  const [notice, setNotice] = useState('');

  // Profile form state
  const [profileForm, setProfileForm] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  // Modal state for CRUD sections
  const [modal, setModal] = useState({ open: false, type: '', editing: null });
  const [modalForm, setModalForm] = useState({});
  const [modalError, setModalError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [g, enqs] = await Promise.all([getAdminGym(), getEnquiries()]);
      setGym(g);
      setEnquiries(Array.isArray(enqs) ? enqs : []);
      setProfileForm({
        name: g?.name || '',
        tagline: g?.tagline || '',
        about: g?.about || '',
        address: g?.address || '',
        phone: g?.phone || '',
        whatsapp: g?.whatsapp || '',
        timings: g?.timings || '',
        theme_color: g?.theme_color || '#C6FF3D',
      });
    } catch {
      setAdminSession(null);
      navigate('/admin/login', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate, setAdminSession]);

  useEffect(() => {
    setPageMeta({
      title: 'Owner Dashboard — GYMVERSE',
      description: 'Manage your gym profile, plans, coaches, classes, offers, and leads.',
    });
    if (!adminSession) {
      navigate('/admin/login', { replace: true });
      return;
    }
    loadData();
  }, [adminSession, navigate, loadData]);

  const flash = (msg) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 2500);
  };

  const handleLogout = async () => {
    await adminLogout();
    setAdminSession(null);
    navigate('/admin/login', { replace: true });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name?.trim()) return;
    setSavingProfile(true);
    try {
      const updated = await updateGym(profileForm);
      setGym(updated);
      flash('Club profile saved.');
    } finally {
      setSavingProfile(false);
    }
  };

  const openCrudModal = (type, editing = null) => {
    setModalError('');
    if (type === 'plans') {
      setModalForm({
        name: editing?.name || '',
        price: editing?.price ?? 999,
        duration_months: editing?.duration_months ?? 1,
        features: Array.isArray(editing?.features) ? editing.features.join(', ') : '',
      });
    } else if (type === 'trainers') {
      setModalForm({
        name: editing?.name || '',
        speciality: editing?.speciality || '',
        experience: editing?.experience || '',
        photo_url: editing?.photo_url || '/images/coach-male.jpg',
      });
    } else if (type === 'classes') {
      setModalForm({
        name: editing?.name || '',
        day: editing?.day || 'Mon',
        time: editing?.time || '7:00 AM',
        trainer_id: editing?.trainer_id || gym?.trainers?.[0]?.id || '',
      });
    } else if (type === 'offers') {
      setModalForm({
        title: editing?.title || '',
        discount: editing?.discount || '',
        valid_till: editing?.valid_till || '2027-01-31',
      });
    } else if (type === 'gallery') {
      setModalForm({
        title: editing?.title || editing?.caption || '',
        url: editing?.url || '/images/gym-strength.jpg',
        type: editing?.type || 'photo',
      });
    }
    setModal({ open: true, type, editing });
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setModalError('');
    const { type, editing } = modal;

    try {
      if (type === 'plans') {
        if (!modalForm.name?.trim()) return setModalError('Plan name is required.');
        const payload = {
          name: modalForm.name.trim(),
          price: Number(modalForm.price) || 0,
          duration_months: Number(modalForm.duration_months) || 1,
          features: String(modalForm.features || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        };
        if (editing) await updatePlan(editing.id, payload);
        else await createPlan(payload);
      } else if (type === 'trainers') {
        if (!modalForm.name?.trim()) return setModalError('Trainer name is required.');
        const payload = { ...modalForm, name: modalForm.name.trim() };
        if (editing) await updateTrainer(editing.id, payload);
        else await createTrainer(payload);
      } else if (type === 'classes') {
        if (!modalForm.name?.trim()) return setModalError('Class name is required.');
        const payload = { ...modalForm, name: modalForm.name.trim() };
        if (editing) await updateClass(editing.id, payload);
        else await createClass(payload);
      } else if (type === 'offers') {
        if (!modalForm.title?.trim()) return setModalError('Offer title is required.');
        const payload = { ...modalForm, title: modalForm.title.trim() };
        if (editing) await updateOffer(editing.id, payload);
        else await createOffer(payload);
      } else if (type === 'gallery') {
        if (!modalForm.url?.trim()) return setModalError('Image URL is required.');
        const payload = {
          title: modalForm.title.trim() || 'Studio Photo',
          caption: modalForm.title.trim() || 'Studio Photo',
          url: modalForm.url.trim(),
          type: modalForm.type || 'photo',
        };
        if (editing) await updateGalleryItem(editing.id, payload);
        else await createGalleryItem(payload);
      }
      setModal({ open: false, type: '', editing: null });
      await loadData();
      flash('Saved successfully.');
    } catch (err) {
      setModalError(err?.message || 'Save failed.');
    }
  };

  const handleDelete = async (type, id) => {
    if (type === 'plans') await deletePlan(id);
    if (type === 'trainers') await deleteTrainer(id);
    if (type === 'classes') await deleteClass(id);
    if (type === 'offers') await deleteOffer(id);
    if (type === 'gallery') await deleteGalleryItem(id);
    await loadData();
    flash('Deleted item.');
  };

  const handleToggleContacted = async (id) => {
    await toggleEnquiryContacted(id);
    await loadData();
  };

  const filteredEnquiries = useMemo(() => {
    const q = searchEnq.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter((e) =>
      [e.name, e.phone, e.plan_interest, e.message].join(' ').toLowerCase().includes(q)
    );
  }, [enquiries, searchEnq]);

  const liveAccent = profileForm.theme_color || gym?.theme_color || '#2DD4BF';
  const newLeadsCount = enquiries.filter((e) => !e.contacted).length;

  if (loading || !gym) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#0B0D10]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-[#2DD4BF]" />
      </div>
    );
  }

  return (
    <div
      className="min-h-[100svh] bg-[#0A0A0B] text-[#F4F4F5]"
      style={{ '--accent': liveAccent }}
    >
      <div className="flex min-h-[100svh]">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-white/[0.08] bg-[#121214] p-4 lg:flex">
          <div>
            <div className="mb-6 flex items-center gap-2.5 px-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: liveAccent }}
              />
              <span className="truncate font-display text-2xl tracking-wider text-[#F4F4F5]">
                {gym.name}
              </span>
            </div>

            <nav className="space-y-1">
              {SECTIONS.map((s) => {
                const Icon = s.icon;
                const active = section === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSection(s.id)}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent)] font-bold text-[#0A0A0B]'
                        : 'text-[#9B9BA4] hover:bg-white/[0.06] hover:text-[#F4F4F5]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 border-t border-white/[0.08] pt-4">
            <Link
              to={`/gym/${gym.slug}`}
              className="btn-outline flex w-full items-center justify-center gap-2 px-3 text-xs uppercase tracking-wider"
            >
              View Live Page
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-semibold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0A0A0B]/95 px-4 py-3 backdrop-blur-xl sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="truncate font-display-tight text-2xl text-[#F4F4F5] sm:text-3xl">
                  {SECTIONS.find((s) => s.id === section)?.label}
                </h1>
                <p className="truncate text-xs text-[#9B9BA4]">{gym.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/gym/${gym.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/10 bg-[#17171A] px-3.5 text-xs font-semibold text-[#F4F4F5] hover:border-[var(--accent)]"
                >
                  Live
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-300 lg:hidden"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile horizontal section tabs */}
            <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto lg:hidden">
              {SECTIONS.map((s) => {
                const active = section === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSection(s.id)}
                    className={`min-h-[38px] shrink-0 rounded-full border px-3.5 text-xs font-semibold ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[#0A0A0B]'
                        : 'border-white/10 bg-[#17171A] text-[#9B9BA4]'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </header>

          <main className="flex-1 p-4 pb-16 sm:p-6">
            {notice && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {notice}
              </div>
            )}

            {/* OVERVIEW */}
            {section === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {[
                    { label: 'New Enquiries', val: newLeadsCount },
                    { label: 'Plans', val: gym.plans?.length || 0 },
                    { label: 'Trainers', val: gym.trainers?.length || 0 },
                    { label: 'Offers', val: gym.offers?.length || 0 },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-[18px] border border-white/[0.08] bg-[#17171A] p-5"
                    >
                      <p className="font-display-tight text-4xl text-[var(--accent)]">{stat.val}</p>
                      <p className="mt-1 text-xs uppercase tracking-wider text-[#9B9BA4]">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-[20px] border border-white/[0.08] bg-[#121214] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display-tight text-2xl text-[#F4F4F5]">Recent Enquiries</h2>
                    <button
                      type="button"
                      onClick={() => setSection('enquiries')}
                      className="text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {enquiries.slice(0, 4).map((e) => (
                      <div
                        key={e.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#17171A] p-3.5"
                      >
                        <div>
                          <p className="font-semibold text-[#F4F4F5]">{e.name}</p>
                          <p className="text-xs text-[#9B9BA4]">
                            {e.phone} · {e.plan_interest || 'Free Trial'}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            e.contacted
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-[var(--accent)] text-[#0A0A0B]'
                          }`}
                        >
                          {e.contacted ? 'Contacted' : 'New'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PROFILE */}
            {section === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="max-w-2xl space-y-4 rounded-[20px] border border-white/[0.08] bg-[#121214] p-5 sm:p-6"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                      Gym Name
                    </label>
                    <input
                      value={profileForm.name || ''}
                      onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                      className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                      Theme Accent Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={profileForm.theme_color || '#C6FF3D'}
                        onChange={(e) =>
                          setProfileForm((f) => ({ ...f, theme_color: e.target.value }))
                        }
                        className="h-11 w-14 cursor-pointer rounded-lg border border-white/15 bg-transparent"
                      />
                      <code className="text-sm text-[#F4F4F5]">{profileForm.theme_color}</code>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                    Tagline
                  </label>
                  <input
                    value={profileForm.tagline || ''}
                    onChange={(e) => setProfileForm((f) => ({ ...f, tagline: e.target.value }))}
                    className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                    About
                  </label>
                  <textarea
                    rows={3}
                    value={profileForm.about || ''}
                    onChange={(e) => setProfileForm((f) => ({ ...f, about: e.target.value }))}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-[#F4F4F5]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                      Phone
                    </label>
                    <input
                      value={profileForm.phone || ''}
                      onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                      className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                      WhatsApp
                    </label>
                    <input
                      value={profileForm.whatsapp || ''}
                      onChange={(e) => setProfileForm((f) => ({ ...f, whatsapp: e.target.value }))}
                      className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                    Address
                  </label>
                  <input
                    value={profileForm.address || ''}
                    onChange={(e) => setProfileForm((f) => ({ ...f, address: e.target.value }))}
                    className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                  />
                </div>

                {/* GPay / UPI Payment Settings */}
                <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0B0D10] p-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                      GPay / UPI Membership Payments
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      Members automatically get a live QR code with the exact plan amount (e.g. Rs
                      999) locked to your UPI ID. Optionally upload your club&apos;s printed QR
                      image too.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                      Club UPI ID (for GPay / PhonePe / Paytm)
                    </label>
                    <input
                      value={profileForm.upi_id || ''}
                      onChange={(e) => setProfileForm((f) => ({ ...f, upi_id: e.target.value }))}
                      placeholder={`${gym?.slug || 'yourgym'}@okaxis`}
                      className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#12151A] px-3.5 text-base text-[#F5F7FA] placeholder:text-[#94A3B8]/60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9B9BA4]">
                      Upload Custom QR Code Image (Optional)
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setProfileForm((f) => ({ ...f, upi_qr_url: reader.result }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="text-xs text-[#94A3B8] file:mr-3 file:rounded-full file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#0B0D10]"
                      />
                      {profileForm.upi_qr_url && (
                        <button
                          type="button"
                          onClick={() => setProfileForm((f) => ({ ...f, upi_qr_url: '' }))}
                          className="text-xs font-semibold text-rose-400 hover:underline"
                        >
                          Remove QR
                        </button>
                      )}
                    </div>
                    {profileForm.upi_qr_url && (
                      <div className="mt-3 inline-block overflow-hidden rounded-xl bg-white p-2">
                        <img
                          src={profileForm.upi_qr_url}
                          alt="Uploaded UPI QR preview"
                          className="h-32 w-32 object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-accent px-6 text-sm uppercase tracking-wider"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            )}

            {/* CRUD SECTIONS: Plans / Trainers / Classes / Offers / Gallery */}
            {['plans', 'trainers', 'classes', 'offers', 'gallery'].includes(section) && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => openCrudModal(section)}
                    className="btn-accent inline-flex items-center gap-2 px-5 text-xs uppercase tracking-wider"
                  >
                    <Plus className="h-4 w-4" />
                    Add {section.slice(0, -1)}
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(gym[section] || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-[18px] border border-white/[0.08] bg-[#17171A] p-4"
                    >
                      <div>
                        {section === 'gallery' && (
                          <img
                            src={item.url}
                            alt={item.title || item.caption || 'Gallery'}
                            className="photo-mood mb-3 aspect-[16/10] w-full rounded-xl object-cover"
                          />
                        )}
                        <h3 className="font-display text-2xl text-[#F4F4F5]">
                          {item.name || item.title || item.caption || 'Item'}
                        </h3>
                        <p className="mt-1 text-sm text-[#9B9BA4]">
                          {section === 'plans' &&
                            `${formatINR(item.price)} · ${item.duration_months} mo`}
                          {section === 'trainers' &&
                            `${item.speciality || ''} · ${item.experience || ''}`}
                          {section === 'classes' && `${item.day} · ${item.time}`}
                          {section === 'offers' &&
                            `${item.discount} · till ${item.valid_till || 'N/A'}`}
                          {section === 'gallery' && String(item.type || 'photo').toUpperCase()}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => openCrudModal(section, item)}
                          className="btn-outline inline-flex flex-1 items-center justify-center gap-1.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(section, item.id)}
                          aria-label="Delete item"
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ENQUIRIES */}
            {section === 'enquiries' && (
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9BA4]" />
                  <input
                    type="search"
                    value={searchEnq}
                    onChange={(e) => setSearchEnq(e.target.value)}
                    placeholder="Search leads by name or phone..."
                    className="min-h-[44px] w-full rounded-full border border-white/10 bg-[#17171A] pl-10 pr-4 text-base text-[#F4F4F5] placeholder:text-[#9B9BA4]"
                  />
                </div>

                {/* Stacked cards on mobile, clean grid on desktop */}
                <div className="space-y-3">
                  {filteredEnquiries.length === 0 ? (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#121214] p-8 text-center text-sm text-[#9B9BA4]">
                      No enquiries found.
                    </div>
                  ) : (
                    filteredEnquiries.map((e) => (
                      <div
                        key={e.id}
                        className="flex flex-col justify-between gap-4 rounded-[18px] border border-white/[0.08] bg-[#17171A] p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-[#F4F4F5]">{e.name}</h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                e.contacted
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-[var(--accent)] text-[#0A0A0B]'
                              }`}
                            >
                              {e.contacted ? 'Contacted' : 'New'}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-[#9B9BA4]">
                            {e.phone} · {e.plan_interest || 'Free Trial'}
                          </p>
                          {e.message && (
                            <p className="mt-1 text-xs text-[#9B9BA4]/85">{e.message}</p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleContacted(e.id)}
                            className="btn-outline px-4 text-xs"
                          >
                            {e.contacted ? 'Mark New' : 'Mark Contacted'}
                          </button>
                          <a
                            href={buildWhatsAppUrl(
                              e.phone,
                              `Hi ${e.name}, thanks for your enquiry at ${gym.name}!`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-accent inline-flex items-center gap-1.5 px-4 text-xs"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Reply
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Add / Edit Bottom-Sheet Modal */}
      <AdminModal
        open={modal.open}
        onClose={() => setModal({ open: false, type: '', editing: null })}
        title={`${modal.editing ? 'Edit' : 'Add'} ${modal.type.slice(0, -1)}`}
      >
        <form onSubmit={handleSaveModal} className="space-y-4">
          {modal.type === 'plans' && (
            <>
              <input
                placeholder="Plan name"
                value={modalForm.name || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Price (Rs)"
                  value={modalForm.price ?? ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, price: e.target.value }))}
                  className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                />
                <input
                  type="number"
                  placeholder="Months"
                  value={modalForm.duration_months ?? ''}
                  onChange={(e) =>
                    setModalForm((f) => ({ ...f, duration_months: e.target.value }))
                  }
                  className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Features (comma separated)"
                value={modalForm.features || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, features: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-base text-[#F4F4F5]"
              />
            </>
          )}

          {modal.type === 'trainers' && (
            <>
              <input
                placeholder="Coach name"
                value={modalForm.name || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <input
                placeholder="Speciality"
                value={modalForm.speciality || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, speciality: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <input
                placeholder="Experience (e.g. 6 yrs)"
                value={modalForm.experience || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, experience: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <input
                placeholder="Photo URL"
                value={modalForm.photo_url || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, photo_url: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
            </>
          )}

          {modal.type === 'classes' && (
            <>
              <input
                placeholder="Class name"
                value={modalForm.name || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, name: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Day (e.g. Mon)"
                  value={modalForm.day || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, day: e.target.value }))}
                  className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                />
                <input
                  placeholder="Time (e.g. 7:00 AM)"
                  value={modalForm.time || ''}
                  onChange={(e) => setModalForm((f) => ({ ...f, time: e.target.value }))}
                  className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
                />
              </div>
            </>
          )}

          {modal.type === 'offers' && (
            <>
              <input
                placeholder="Offer title"
                value={modalForm.title || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, title: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <input
                placeholder="Discount (e.g. 20% Off)"
                value={modalForm.discount || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, discount: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <input
                type="date"
                value={modalForm.valid_till || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, valid_till: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
            </>
          )}

          {modal.type === 'gallery' && (
            <>
              <input
                placeholder="Caption / Title"
                value={modalForm.title || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, title: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <input
                placeholder="Image URL"
                value={modalForm.url || ''}
                onChange={(e) => setModalForm((f) => ({ ...f, url: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              />
              <select
                value={modalForm.type || 'photo'}
                onChange={(e) => setModalForm((f) => ({ ...f, type: e.target.value }))}
                className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 text-base text-[#F4F4F5]"
              >
                <option value="photo">Photo</option>
                <option value="360">360° Panorama</option>
              </select>
            </>
          )}

          {modalError && <p className="text-xs text-rose-400">{modalError}</p>}

          <button type="submit" className="btn-accent w-full py-3 text-sm uppercase tracking-wider">
            Save
          </button>
        </form>
      </AdminModal>
    </div>
  );
}
