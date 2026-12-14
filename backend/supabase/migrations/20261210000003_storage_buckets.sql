-- Multi-Gym 3D Platform: Storage Buckets & Folder-Scoped RLS

-- ---------------------------------------------------------------------------
-- Buckets: gym-images (5 MB) & gym-models (3 MB)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'gym-images',
    'gym-images',
    true,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'gym-models',
    'gym-models',
    true,
    3145728, -- 3 MB (PRD limit for .glb assets)
    array['model/gltf-binary', 'application/octet-stream']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- Safe UUID parser for object path prefix "{gym_id}/..."
-- ---------------------------------------------------------------------------
create or replace function public.storage_gym_id(object_name text)
returns uuid
language sql
immutable
as $$
  select case
    when split_part(object_name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then split_part(object_name, '/', 1)::uuid
    else null
  end;
$$;

-- ---------------------------------------------------------------------------
-- Storage RLS policies on storage.objects
-- ---------------------------------------------------------------------------
create policy "gym_media_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id in ('gym-images', 'gym-models'));

create policy "gym_media_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('gym-images', 'gym-models')
    and public.is_gym_admin(public.storage_gym_id(name))
    and (
      bucket_id <> 'gym-models'
      or lower(name) like '%.glb'
    )
  );

create policy "gym_media_admin_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id in ('gym-images', 'gym-models')
    and public.is_gym_admin(public.storage_gym_id(name))
  )
  with check (
    bucket_id in ('gym-images', 'gym-models')
    and public.is_gym_admin(public.storage_gym_id(name))
    and (
      bucket_id <> 'gym-models'
      or lower(name) like '%.glb'
    )
  );

create policy "gym_media_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('gym-images', 'gym-models')
    and public.is_gym_admin(public.storage_gym_id(name))
  );
