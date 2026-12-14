# GYMVERSE — 3D Gym Marketplace & Owner Portal

An interactive 3D + 2D web showcase for 8 local fitness clubs built with **React 18**, **Vite**, **Three.js / React Three Fiber**, **@react-three/drei**, **Tailwind CSS**, and **Zustand**.

Visitors walk a neon-lit 3D corridor, step inside any gym's procedural 3D showroom to inspect interactive equipment stations (Plans, Facilities & Classes, Trainers, Gallery & 360° Tour, Live Offers, and Enquiry & Contact), or switch at any time to a fast, accessible 2D directory.

---

## Quick Start

```bash
npm install
npm run dev
```

Other scripts:

- `npm run build` — creates the production bundle in `dist/` (code-splits `three`, `motion`, and lazy `GymRoom`)
- `npm run preview` — serves the production build locally

### Demo Owner Login

Navigate to `/admin/login` (via the Lobby `"Gym owner login"` link or Navbar):

- **Email:** `admin@ironforge.com`
- **Password:** `admin123`

> **Note:** Demo authentication and data mutations persist locally in `localStorage` (`gymverse_gyms_v1`, `gymverse_enquiries_v1`, `gymverse_admin_v1`).

---

## Routes

| Route | View | Description |
| --- | --- | --- |
| `/` | `LobbyPage` | Viewport-locked 3D corridor with 8 alternating neon gym doors, search/filters, keyboard/swipe nav, and quick trial modal |
| `/gym/:slug` | `GymRoomPage` | Lazy-loaded 3D gym interior (`GymRoom`) with 6 public hotspots, 6 glass detail panels, and interactive 360° sphere viewer |
| `/gym/:slug?view=2d` | `Gym2DView` | Semantic stacked 2D club page themed via `--gym` |
| `/gym/:slug?panel=gallery` | `GymRoomPage` | Deep-links directly into a specific 3D station panel (`plans`, `facilities`, `trainers`, `gallery`, `offers`, `enquiry`) |
| `/gyms` | `GymsDirectoryPage` | Fast 2D grid with search, area, open-now, and max-price filters |
| `/about` | `AboutPage` | Platform overview and gym partner onboarding enquiry form |
| `/admin/login` | `AdminLoginPage` | Steel locker-door owner sign-in |
| `/admin` | `AdminDashboardPage` | Protected owner dashboard with live `--gym` theme picker, CRUD modals, and enquiry lead management |
| `*` | `NotFoundPage` | "Locker 404 — Wrong Door" fallback |

---

## Folder Structure

```text
Sample Frontend/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── src/
    ├── App.jsx                          # Router, ErrorBoundary, device check, per-route SEO meta
    ├── main.jsx                         # React 18 root entry
    ├── index.css                        # CSS variables (--gym), .viewport-lock, .glass-panel, reduced-motion
    ├── data/
    │   └── gyms.js                      # 8 seeded gyms (snake_case schema), inline SVG assets & INITIAL_ENQUIRIES
    ├── services/
    │   └── api.js                       # Async localStorage CRUD & demo auth (Supabase-ready signatures)
    ├── store/
    │   └── useAppStore.js               # Zustand store (activeGymIndex, activePanel, soundOn, quality, view, adminSession)
    ├── utils/
    │   ├── device.js                    # detectLowEndDevice, prefersReducedMotion, createFpsMonitor
    │   ├── seo.js                       # setPageMeta({ title, description })
    │   ├── sound.js                     # Synthesized WebAudio UI feedback (muted by default)
    │   └── webglTextures.js             # Cached procedural PBR CanvasTexture pairs (brick, floor, metal, turf)
    ├── components/
    │   ├── 3d/
    │   │   ├── CameraRig.jsx            # CameraControls wrapper with GSAP flyTo & pushThroughDoor
    │   │   ├── Corridor.jsx             # 3D lobby hallway, reflective floor, 8 doors & floor props
    │   │   ├── GymDoor.jsx              # Interactive portal door with hover swing, spotlight & tooltip
    │   │   ├── GymRoom.jsx              # Reusable lazy-loaded 3D club room re-skinned by gym.theme_color
    │   │   ├── Hotspot.jsx              # Interactive glowing ring + HTML badge station trigger
    │   │   ├── Loader.jsx               # Branded progress overlay using drei useProgress
    │   │   ├── Lobby.jsx                # Lobby Canvas, procedural Lightformer Environment, postprocessing
    │   │   ├── shaders/
    │   │   │   └── WebGLEffects.jsx     # Custom GLSL ShaderMaterials (beams, portal, floor pulse, bokeh, WallTV)
    │   │   └── props/                   # 13 procedural Three.js primitive models
    │   │       ├── Barbell.jsx
    │   │       ├── Bench.jsx
    │   │       ├── CableMachine.jsx
    │   │       ├── Dumbbell.jsx
    │   │       ├── DumbbellRack.jsx
    │   │       ├── Kettlebell.jsx
    │   │       ├── Locker.jsx
    │   │       ├── Mirror.jsx
    │   │       ├── NeonSign.jsx
    │   │       ├── PunchingBag.jsx
    │   │       ├── ReceptionDesk.jsx
    │   │       ├── Treadmill.jsx
    │   │       └── WallTV.jsx
    │   ├── admin/
    │   │   └── AdminModal.jsx           # Focus-managed modal for Plans, Trainers, Classes, Offers & Gallery CRUD
    │   ├── panels/
    │   │   ├── PanelShell.jsx           # Focus-trapped slide-in (desktop) / bottom-sheet (mobile) glass container
    │   │   ├── PlansPanel.jsx           # 3D-tilting membership cards + prefilled enquiry handoff
    │   │   ├── FacilitiesClassesPanel.jsx
    │   │   ├── TrainersPanel.jsx
    │   │   ├── GalleryPanel.jsx         # Photo lightbox + R3F 360° CanvasTexture sphere viewer
    │   │   ├── OffersPanel.jsx          # Live countdown timers (days:hrs:min:sec)
    │   │   └── EnquiryContactPanel.jsx  # Validated enquiry form, WhatsApp/Call links & lat/lng map card
    │   └── ui/
    │       ├── GlobalMembershipDock.jsx # Floating pass dock & focus-trapped claim modal on all routes
    │       ├── LowPerfToast.jsx         # Downgrade notice offering instant 2D view switch
    │       ├── MembershipCard.jsx       # Holographic black-titanium + neon-glass 3D-tilt club pass
    │       └── Navbar.jsx               # Responsive top navigation for 2D & admin views
    └── pages/
        ├── LobbyPage.jsx
        ├── GymRoomPage.jsx
        ├── Gym2DView.jsx
        ├── GymsDirectoryPage.jsx
        ├── AboutPage.jsx
        ├── AdminLoginPage.jsx
        ├── AdminDashboardPage.jsx
        └── NotFoundPage.jsx
```

---

## Key Design Choices

1. **100% Procedural 3D & Offline-Safe Assets:** All 13 gym equipment props, corridor architecture, PBR brick/floor/metal/turf `CanvasTexture` maps (`src/utils/webglTextures.js`), custom GLSL `ShaderMaterial` effects (`src/components/3d/shaders/WebGLEffects.jsx`), 2048×1024 360° equirectangular panorama textures (`THREE.CanvasTexture`), and trainer/gallery placeholders (inline SVG data URIs) are generated locally with zero external `.glb` or HDRI CDN fetches. Reflections use procedural `<Lightformer>` meshes inside drei's `<Environment>`, `ACESFilmicToneMapping`, and quality-gated `<MeshReflectorMaterial>` on floors and mirrors.
2. **Dual Dark/Light Architectural Aesthetic & Single `--gym` Token:** The 3D corridor lobby (`/`) stays dark neon (`#0B0B10`), while all entered gym rooms (`/gym/:slug`), 2D pages, glass panels, and admin views switch automatically via `body.theme-light` (`src/index.css` / `src/App.jsx`) to a sunlit architectural studio (`#F4F6FA` / `#EEF2F7`, terrazzo floors, limestone brick, ceiling `SkylightGlassPanel` & `DaylightSunbeam` shafts, and glass storefront walls). Every gym's `theme_color` drives `--gym` across CSS and 3D accents, and both 3D routes support drag-to-look + `Q`/`E`/`R` (`Look L`/`Center`/`Look R`) side camera rotation.
3. **Performance & Accessibility Guardrails:**
   - `dpr` is capped at `[1, 1.5]` (`[1, 1]` in `low` quality mode).
   - `EffectComposer` (`Bloom` + `Vignette`) and `MeshReflectorMaterial` run only when `quality === 'high'`.
   - `detectLowEndDevice()` and `createFpsMonitor()` automatically downgrade heavy effects and surface `LowPerfToast` to offer `/gyms` 2D mode.
   - `frameloop` pauses (`"never"`) when `document.hidden` is true, and `prefersReducedMotion()` disables camera swoops and continuous oscillations.
   - 3D routes use `.viewport-lock` (`100dvh`, `overflow: hidden`) while providing keyboard arrow cycling, focusable `sr-only` ARIA controls for every door/hotspot, and full `sr-only` semantic HTML content for SEO.

---

## Swapping `src/services/api.js` for Supabase

`src/services/api.js` intentionally exposes clean async functions with `snake_case` fields matching a standard Postgres schema so you can replace its internals without touching any page or component:

1. **Install & initialize the client** (e.g. `src/lib/supabase.js`):
   ```js
   import { createClient } from '@supabase/supabase-js';

   export const supabase = createClient(
     import.meta.env.VITE_SUPABASE_URL,
     import.meta.env.VITE_SUPABASE_ANON_KEY
   );
   ```
2. **Keep every exported signature in `src/services/api.js` unchanged:**
   - Public reads: `getGyms()`, `getGymBySlug(slug)` → query `gyms` joined with `facilities`, `plans`, `trainers`, `classes`, `gallery`, and `offers` (filtering `is_active = true`).
   - Leads: `submitEnquiry(gym_id, data)` → `supabase.from('enquiries').insert({ gym_id, ... })`.
   - Auth: replace the demo check in `adminLogin(email, password)` with `supabase.auth.signInWithPassword({ email, password })` and `adminLogout()` with `supabase.auth.signOut()`. Store/resolve the owner's `gym_id` via an `owner_id` column or `gym_owners` table protected by RLS.
   - Owner mutations: map `getAdminGym`, `updateGym`, `createPlan/updatePlan/deletePlan`, `createTrainer/updateTrainer/deleteTrainer`, `createClass/updateClass/deleteClass`, `createOffer/updateOffer/deleteOffer`, `createGalleryItem/updateGalleryItem/deleteGalleryItem`, `getEnquiries`, and `toggleEnquiryContacted` directly to `supabase.from(...).select/insert/update/delete`.

---

## Swapping Procedural 3D Props for `.glb` Models via `model_url`

Every gym record in `src/data/gyms.js` already includes `model_url: null`. You can plug in custom `.glb` / `.gltf` assets (hosted in `public/models/` or Supabase Storage) while keeping procedural props as an instant `<Suspense>` fallback:

1. **Create a reusable GLB loader wrapper** (e.g. `src/components/3d/CustomGymModel.jsx`):
   ```jsx
   import { useGLTF } from '@react-three/drei';

   export default function CustomGymModel({ url, ...props }) {
     const { scene } = useGLTF(url);
     return <primitive object={scene.clone()} {...props} />;
   }
   ```
2. **Render conditionally inside `src/components/3d/GymRoom.jsx` (or individual props):**
   ```jsx
   {gym?.model_url ? (
     <Suspense fallback={<ProceduralStations ... />}>
       <CustomGymModel url={gym.model_url} position={[0, 0, 0]} />
     </Suspense>
   ) : (
     <ProceduralStations ... />
   )}
   ```
3. **For individual equipment swaps**, accept an optional `modelUrl` prop on components like `Treadmill.jsx` or `DumbbellRack.jsx` and wrap `<CustomGymModel url={modelUrl} />` in `<Suspense>` with the existing procedural primitive group as the fallback. Keep hotspot coordinates aligned in `ROOM_HOTSPOTS` (`src/components/3d/GymRoom.jsx` and `src/pages/GymRoomPage.jsx`).
