import { create } from 'zustand';

const ADMIN_STORAGE_KEY = 'gymverse_admin_v1';

function readInitialAdminSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const useAppStore = create((set) => ({
  activeGymIndex: 0,
  setActiveGymIndex: (index) => set({ activeGymIndex: index }),

  activePanel: null,
  prefillPlan: '',
  setActivePanel: (panel, prefillPlan = '') =>
    set({
      activePanel: panel,
      prefillPlan: panel ? prefillPlan : '',
    }),

  soundOn: false,
  toggleSound: () => set((state) => ({ soundOn: !state.soundOn })),

  quality: 'high',
  setQuality: (quality) =>
    set({ quality: quality === 'low' ? 'low' : 'high' }),

  lowPerfToastVisible: false,
  lowPerfToastDismissed: false,
  setLowPerfToastVisible: (visible) =>
    set((state) => ({
      lowPerfToastVisible: Boolean(visible && !state.lowPerfToastDismissed),
    })),
  showLowPerfToast: () =>
    set((state) =>
      state.lowPerfToastDismissed ? state : { lowPerfToastVisible: true }
    ),
  dismissLowPerfToast: () =>
    set({ lowPerfToastVisible: false, lowPerfToastDismissed: true }),

  view: '3d',
  setView: (view) => set({ view: view === '2d' ? '2d' : '3d' }),

  adminSession: readInitialAdminSession(),
  setAdminSession: (adminSession) => set({ adminSession }),

  membershipModalOpen: false,
  membershipGymSlug: null,
  openMembershipModal: (gymSlug = null) =>
    set({ membershipModalOpen: true, membershipGymSlug: gymSlug }),
  closeMembershipModal: () => set({ membershipModalOpen: false }),
}));

export default useAppStore;
