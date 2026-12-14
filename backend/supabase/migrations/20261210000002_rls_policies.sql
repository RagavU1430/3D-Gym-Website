-- Multi-Gym 3D Platform: Row Level Security Policies & Tenant Guards

-- ---------------------------------------------------------------------------
-- Helper functions for RLS
-- ---------------------------------------------------------------------------
create or replace function public.is_gym_admin(g uuid)
returns boolean
language sql
security definer
stable
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.gym_admins
    where user_id = auth.uid()
      and gym_id = g
  );
$$;

create or replace function public.is_gym_active(g uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.gyms
    where id = g
      and is_active = true
  );
$$;

-- ---------------------------------------------------------------------------
-- gyms
-- ---------------------------------------------------------------------------
alter table public.gyms enable row level security;

create policy "gyms_public_or_admin_read"
  on public.gyms
  for select
  to anon, authenticated
  using (is_active = true or public.is_gym_admin(id));

create policy "gyms_admin_update"
  on public.gyms
  for update
  to authenticated
  using (public.is_gym_admin(id))
  with check (public.is_gym_admin(id));

-- ---------------------------------------------------------------------------
-- gym_admins (read own mapping only; provisioning via service_role/dashboard)
-- ---------------------------------------------------------------------------
alter table public.gym_admins enable row level security;

create policy "gym_admins_read_own"
  on public.gym_admins
  for select
  to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Gym-owned content tables
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'facilities',
    'plans',
    'trainers',
    'classes',
    'gallery',
    'offers'
  ] loop
    execute format('alter table %I enable row level security', t);

    execute format(
      'create policy "%1$s_public_read_active_or_admin"
         on public.%1$I
         for select
         to anon, authenticated
         using (public.is_gym_active(gym_id) or public.is_gym_admin(gym_id))',
      t
    );

    execute format(
      'create policy "%1$s_admin_insert"
         on public.%1$I
         for insert
         to authenticated
         with check (public.is_gym_admin(gym_id))',
      t
    );

    execute format(
      'create policy "%1$s_admin_update"
         on public.%1$I
         for update
         to authenticated
         using (public.is_gym_admin(gym_id))
         with check (public.is_gym_admin(gym_id))',
      t
    );

    execute format(
      'create policy "%1$s_admin_delete"
         on public.%1$I
         for delete
         to authenticated
         using (public.is_gym_admin(gym_id))',
      t
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- enquiries
-- ---------------------------------------------------------------------------
alter table public.enquiries enable row level security;

create policy "enquiries_public_insert"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (
    public.is_gym_active(gym_id)
    and char_length(trim(name)) between 1 and 99
    and char_length(trim(phone)) between 7 and 19
    and char_length(coalesce(message, '')) <= 500
    and char_length(coalesce(plan_interest, '')) <= 100
    and status = 'new'
  );

create policy "enquiries_admin_select"
  on public.enquiries
  for select
  to authenticated
  using (public.is_gym_admin(gym_id));

create policy "enquiries_admin_update_status"
  on public.enquiries
  for update
  to authenticated
  using (public.is_gym_admin(gym_id))
  with check (public.is_gym_admin(gym_id));

-- Prevent gym admins from altering visitor-submitted enquiry payload
create or replace function public.protect_enquiry_visitor_fields()
returns trigger
language plpgsql
as $$
begin
  if current_setting('role', true) = 'service_role' then
    return new;
  end if;

  if new.gym_id is distinct from old.gym_id
     or new.name is distinct from old.name
     or new.phone is distinct from old.phone
     or new.message is distinct from old.message
     or new.plan_interest is distinct from old.plan_interest
     or new.created_at is distinct from old.created_at then
    raise exception 'Only enquiry status may be updated by gym admins'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger trg_enquiries_protect_fields
  before update on public.enquiries
  for each row
  execute function public.protect_enquiry_visitor_fields();

-- ---------------------------------------------------------------------------
-- Public grants for directory view and search RPC
-- ---------------------------------------------------------------------------
grant select on public.gym_directory to anon, authenticated;
grant execute on function public.search_gyms(text, text, integer, text[], boolean) to anon, authenticated;
