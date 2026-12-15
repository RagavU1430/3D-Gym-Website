# GYMVERSE — Mobile-First Local Gym Platform

A fast, mobile-first, dark-editorial website showcasing local fitness clubs with transparent plans, coaches, weekly class schedules, live offers, direct WhatsApp enquiries, and a self-serve owner dashboard.

Built with **React 18**, **Vite**, **React Router**, **Tailwind CSS**, **Framer Motion**, **Zustand**, and **lucide-react**.

---

## Quick Start

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

### Demo Owner Login
Navigate to `/admin/login`:
- **Email:** `admin@ironforge.com`
- **Password:** `admin123`

All edits persist in `localStorage` (`gymverse_gyms_v2`, `gymverse_enquiries_v1`, `gymverse_admin_v1`).

---

## Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | `HomePage` | Full-viewport `100svh` hero, Gym Finder bar, stat counters, peeking mobile rail, marquee, Featured Gyms carousel, How It Works, Amenities, Trainers, Offers, Testimonials, and Partner CTA |
| `/gyms` | `GymsDirectoryPage` | Sticky search + filter bar (bottom sheet on mobile), price slider, facility chips, open-now filter, sort, skeletons, and grid/map toggle |
| `/gym/:slug` | `GymDetailPage` | Swipeable gallery hero themed via `--accent`, sticky horizontal tab bar (`Overview`, `Plans`, `Classes`, `Trainers`, `Gallery`, `Contact`), 360° drag-to-pan viewer, Enquiry bottom sheet, sticky mobile action bar (`Free Trial`, `WhatsApp`, `Call`), and Similar Gyms |
| `/about` | `AboutPage` | Platform story, owner benefits, stats, and partner onboarding form |
| `/admin/login` | `AdminLoginPage` | Owner sign-in with demo credentials helper |
| `/admin` | `AdminDashboardPage` | Mobile-responsive owner dashboard (sidebar on desktop, pill tabs on mobile, stacked lead cards, bottom-sheet CRUD modals, live `--accent` theme picker) |
| `*` | `NotFoundPage` | `WRONG GYM.` 404 page |

---

## Folder Structure

```text
Sample Frontend/
├── index.html                    # Anton + Inter Google Fonts, Open Graph meta, viewport-fit=cover
├── tailwind.config.js            # Dark editorial design tokens
├── vite.config.js
├── vercel.json                   # SPA rewrite rules
├── public/images/                # Local studio & coach photography
└── src/
    ├── config.js                 # Feature flags (ENABLE_HERO_3D = false) & default media paths
    ├── index.css                 # CSS variables (--accent), grain overlay, marquee, diagonal clip-path
    ├── App.jsx                   # Code-split routes, ErrorBoundary, Toast, grain overlay
    ├── main.jsx
    ├── data/gyms.js              # Seed data (8 clubs, snake_case Supabase-ready schema)
    ├── services/api.js           # Single data access layer (localStorage demo)
    ├── store/useAppStore.js      # Zustand store
    ├── utils/                    # ui.js, device.js, seo.js, sound.js
    ├── components/
    │   ├── admin/AdminModal.jsx
    │   └── ui/
    │       ├── Navbar.jsx, Footer.jsx, MobileActionBar.jsx
    │       ├── SectionHeading.jsx, Marquee.jsx, MetricNumber.jsx
    │       ├── GymCard.jsx, PlanCard.jsx, TrainerCard.jsx, OfferCard.jsx
    │       ├── ModalSheet.jsx, Lightbox.jsx, EnquiryForm.jsx
    │       ├── Skeleton.jsx, Toast.jsx
    │       └── Hero3DAccent.jsx  # Optional lazy-loaded rotating dumbbell (DEFAULT OFF)
    └── pages/
        ├── HomePage.jsx
        ├── GymsDirectoryPage.jsx
        ├── GymDetailPage.jsx
        ├── AboutPage.jsx
        ├── AdminLoginPage.jsx
        ├── AdminDashboardPage.jsx
        └── NotFoundPage.jsx
```

---

## Theming (`--accent`)

- Global default accent is acid-lime `#C6FF3D` (`--accent` in `src/index.css`).
- Every gym card and `/gym/:slug` detail page overrides `--accent` with that gym's `theme_color`.
- Gym owners can preview and update their accent live under **Admin → Profile**.

---

## Optional 3D Hero Accent

The old heavy 3D lobby and 3D gym room have been removed. A single optional lightweight procedural dumbbell accent (`src/components/ui/Hero3DAccent.jsx`) is kept behind a feature flag in `src/config.js`:

```js
export const APP_CONFIG = {
  // Set to true to enable rotating dumbbell on desktop hero (>= 1024px)
  ENABLE_HERO_3D: false,
};
```

It is automatically hidden on mobile, tablets, low-end devices, and `prefers-reduced-motion`.

---

## Swapping `src/services/api.js` for Supabase

Keep every exported function signature in `src/services/api.js` unchanged and replace the `localStorage` internals with `@supabase/supabase-js` calls targeting your Supabase tables (`gyms`, `facilities`, `plans`, `trainers`, `classes`, `gallery`, `offers`, `enquiries`, `gym_admins`).

## Design Choices Made

- Retained existing local photography in `public/images/` (`hero-studio.jpg`, `gym-*.jpg`, `coach-*.jpg`) with graceful dark-gradient fallbacks if any image is missing.
- Removed `@react-three/postprocessing`, `postprocessing`, and `gsap` to reduce bundle size; kept `three`, `@react-three/fiber`, and `@react-three/drei` strictly for the lazy, default-OFF `Hero3DAccent`.
- Used `100svh` for the hero, `>= 44px` tap targets, `16px` mobile inputs, `env(safe-area-inset-bottom)` on sticky mobile bars, and horizontal snap carousels to prevent overflow at `360px`, `390px`, `768px`, and `1440px`.
