# Multi-Gym 3D Platform — Serverless Supabase Backend

Serverless Postgres, Auth, RLS, Storage, Edge Function, and typed TypeScript data layer implementing [Multi-Gym 3D Platform PRD.docx](../Multi-Gym%203D%20Platform%20PRD.docx).

Run all commands below from inside the `backend/` folder (`cd backend`).

## Structure

- `supabase/config.toml` — Local Supabase CLI project config (`enable_signup = false` for admin-only auth).
- `supabase/migrations/20261210000001_initial_schema.sql` — 9 core tables (`gyms`, `gym_admins`, `facilities`, `plans`, `trainers`, `classes`, `gallery`, `offers`, `enquiries`), multi-tenant trainer guard, indexes, `gym_directory` view, and `search_gyms` RPC.
- `supabase/migrations/20261210000002_rls_policies.sql` — Row Level Security policies (`is_gym_admin`, `is_gym_active`, hardened public read, admin-scoped writes, visitor-field lock on `enquiries`).
- `supabase/migrations/20261210000003_storage_buckets.sql` — Public `gym-images` (5 MB limit) and `gym-models` (3 MB `.glb` limit) buckets with `{gym_id}/...` folder-scoped Storage RLS.
- `supabase/seed.sql` — Sample seed data for 3 local gyms (facilities, plans, trainers, classes, gallery/360° panorama, offers, enquiries).
- `supabase/functions/submit-enquiry/index.ts` — Optional Deno Edge Function for Cloudflare Turnstile verification and webhook notifications.
- `scripts/seed-admins.ts` — Admin provisioning script using `SUPABASE_SERVICE_ROLE_KEY`.
- `src/` — Typed Supabase client (`src/lib/supabase.ts`), DB types (`src/types/database.ts`), and services (`publicGyms`, `adminAuth`, `adminGym`, `storage`).

## Setup

### 1. Install dependencies & verify locally
```bash
npm install
npm run typecheck
npm test
```

### 2. Apply SQL migrations & seed data
Either via **Supabase CLI**:
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```
Then run `supabase/seed.sql` in the Supabase SQL Editor (or `supabase db reset` if running locally with Docker).

Or paste and run the SQL files in the **Supabase Dashboard → SQL Editor** in order:
1. `supabase/migrations/20261210000001_initial_schema.sql`
2. `supabase/migrations/20261210000002_rls_policies.sql`
3. `supabase/migrations/20261210000003_storage_buckets.sql`
4. `supabase/seed.sql` (optional sample data)

### 3. Provision test gym admin logins
Copy `.env.example` to `.env`, fill in `SUPABASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (never expose `SUPABASE_SERVICE_ROLE_KEY` in `VITE_*` variables), then run:
```bash
npm run seed:admins
```

### 4. Optional: Deploy `submit-enquiry` Edge Function
```bash
supabase functions deploy submit-enquiry --no-verify-jwt
supabase secrets set TURNSTILE_SECRET_KEY=... ENQUIRY_WEBHOOK_URL=...
```
