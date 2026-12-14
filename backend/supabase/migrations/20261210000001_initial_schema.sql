-- Multi-Gym 3D Platform: Initial Schema, Triggers, Indexes, and Directory Views
-- Requires PostgreSQL 15+ (Supabase default)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Trigger helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Core tables
-- ---------------------------------------------------------------------------
create table public.gyms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  tagline text,
  about text,
  address text,
  area text,
  lat double precision,
  lng double precision,
  phone text,
  whatsapp text,
  logo_url text,
  cover_image_url text,
  theme_color text not null default '#ff3b3b' check (theme_color ~ '^#[0-9A-Fa-f]{6}$'),
  model_url text,
  timings jsonb not null default '{"mon_sat": "6:00 AM - 10:00 PM", "sun": "7:00 AM - 2:00 PM"}'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_gyms_updated_at
  before update on public.gyms
  for each row
  execute function public.set_updated_at();

create table public.gym_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  gym_id uuid not null references public.gyms(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

create table public.facilities (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  icon text not null default 'dumbbell',
  sort_order integer not null default 0
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  price integer not null check (price >= 0),
  currency text not null default 'INR' check (char_length(trim(currency)) between 3 and 6),
  duration_months integer not null check (duration_months > 0),
  features text[] not null default '{}',
  is_popular boolean not null default false,
  sort_order integer not null default 0
);

create table public.trainers (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  speciality text,
  experience text,
  photo_url text,
  sort_order integer not null default 0
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  trainer_id uuid references public.trainers(id) on delete set null,
  day text not null check (char_length(trim(day)) between 1 and 40),
  time text not null check (char_length(trim(time)) between 1 and 40),
  sort_order integer not null default 0
);

-- Guard against linking a trainer from another gym
create or replace function public.ensure_class_trainer_same_gym()
returns trigger
language plpgsql
as $$
declare
  v_trainer_gym_id uuid;
begin
  if new.trainer_id is null then
    return new;
  end if;

  select gym_id into v_trainer_gym_id
  from public.trainers
  where id = new.trainer_id;

  if v_trainer_gym_id is null or v_trainer_gym_id <> new.gym_id then
    raise exception 'trainer_id (%) does not belong to gym_id (%)', new.trainer_id, new.gym_id
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger trg_classes_same_gym_trainer
  before insert or update on public.classes
  for each row
  execute function public.ensure_class_trainer_same_gym();

create table public.gallery (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  url text not null,
  type text not null default 'photo' check (type in ('photo', 'panorama_360', 'video')),
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text,
  discount text,
  code text,
  valid_till date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 99),
  phone text not null check (char_length(trim(phone)) between 7 and 19),
  message text check (message is null or char_length(message) <= 500),
  plan_interest text check (plan_interest is null or char_length(plan_interest) <= 100),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index idx_gyms_active_featured on public.gyms (is_featured, created_at desc) where is_active;
create index idx_gyms_area_active on public.gyms (area) where is_active;
create index idx_gym_admins_gym_id on public.gym_admins (gym_id);
create index idx_facilities_gym_sort on public.facilities (gym_id, sort_order);
create index idx_plans_gym_price on public.plans (gym_id, price, sort_order);
create index idx_trainers_gym_sort on public.trainers (gym_id, sort_order);
create index idx_classes_gym_sort on public.classes (gym_id, sort_order);
create index idx_classes_trainer_id on public.classes (trainer_id);
create index idx_gallery_gym_sort on public.gallery (gym_id, sort_order);
create index idx_offers_gym_active on public.offers (gym_id, is_active, valid_till);
create index idx_enquiries_gym_created on public.enquiries (gym_id, created_at desc);
create index idx_enquiries_gym_status on public.enquiries (gym_id, status);

-- ---------------------------------------------------------------------------
-- Public directory view & search RPC
-- ---------------------------------------------------------------------------
create or replace view public.gym_directory
with (security_invoker = true) as
select
  g.id,
  g.name,
  g.slug,
  g.tagline,
  g.about,
  g.address,
  g.area,
  g.lat,
  g.lng,
  g.phone,
  g.whatsapp,
  g.logo_url,
  g.cover_image_url,
  g.theme_color,
  g.model_url,
  g.timings,
  g.is_featured,
  g.is_active,
  g.created_at,
  p.min_price as min_plan_price,
  p.max_price as max_plan_price,
  coalesce(f.facility_names, '{}'::text[]) as facility_names,
  coalesce(o.active_offers_count, 0)::integer as active_offers_count
from public.gyms g
left join lateral (
  select min(price) as min_price, max(price) as max_price
  from public.plans
  where gym_id = g.id
) p on true
left join lateral (
  select array_agg(name order by sort_order, name) as facility_names
  from public.facilities
  where gym_id = g.id
) f on true
left join lateral (
  select count(*) as active_offers_count
  from public.offers
  where gym_id = g.id
    and is_active = true
    and (valid_till is null or valid_till >= current_date)
) o on true
where g.is_active = true;

create or replace function public.search_gyms(
  p_query text default null,
  p_area text default null,
  p_max_price integer default null,
  p_facilities text[] default null,
  p_featured_only boolean default false
)
returns setof public.gym_directory
language sql
stable
security invoker
as $$
  select *
  from public.gym_directory d
  where (not coalesce(p_featured_only, false) or d.is_featured = true)
    and (
      p_area is null
      or trim(p_area) = ''
      or lower(d.area) = lower(trim(p_area))
    )
    and (
      p_max_price is null
      or d.min_plan_price <= p_max_price
    )
    and (
      p_facilities is null
      or cardinality(p_facilities) = 0
      or d.facility_names @> p_facilities
    )
    and (
      p_query is null
      or trim(p_query) = ''
      or d.name ilike '%' || trim(p_query) || '%'
      or coalesce(d.tagline, '') ilike '%' || trim(p_query) || '%'
      or coalesce(d.area, '') ilike '%' || trim(p_query) || '%'
    )
  order by d.is_featured desc, d.created_at desc;
$$;
