-- Multi-Gym 3D Platform: Explicit Schema & Table Grants
-- Required on Supabase projects with hardened default Postgres privileges.

grant usage on schema public to anon, authenticated, service_role;

-- Service role (backend scripts, Edge Functions, admin provisioning)
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Anonymous visitors (filtered strictly by RLS policies)
grant select on public.gyms,
                public.facilities,
                public.plans,
                public.trainers,
                public.classes,
                public.gallery,
                public.offers,
                public.gym_directory
  to anon;
grant insert on public.enquiries to anon;
grant execute on function public.is_gym_active(uuid) to anon;
grant execute on function public.is_gym_admin(uuid) to anon;
grant execute on function public.search_gyms(text, text, integer, text[], boolean) to anon;

-- Authenticated gym admins (filtered strictly to their own gym by RLS)
grant select, update on public.gyms to authenticated;
grant select on public.gym_admins to authenticated;
grant select, insert, update, delete on public.facilities,
                                        public.plans,
                                        public.trainers,
                                        public.classes,
                                        public.gallery,
                                        public.offers
  to authenticated;
grant select, insert, update on public.enquiries to authenticated;
grant select on public.gym_directory to authenticated;
grant execute on function public.is_gym_active(uuid) to authenticated;
grant execute on function public.is_gym_admin(uuid) to authenticated;
grant execute on function public.search_gyms(text, text, integer, text[], boolean) to authenticated;
