import { getSupabaseClient, type TypedSupabaseClient } from '../lib/supabase.ts';

export const GYM_IMAGES_BUCKET = 'gym-images';
export const GYM_MODELS_BUCKET = 'gym-models';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_MODEL_BYTES = 3 * 1024 * 1024; // 3 MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export type GymBucketName = typeof GYM_IMAGES_BUCKET | typeof GYM_MODELS_BUCKET;
export type GymImageFolder = 'logos' | 'covers' | 'gallery' | '360' | 'trainers';

export interface UploadableFileMeta {
  name: string;
  size: number;
  type: string;
}

/**
 * Validates file size and MIME/extension constraints matching Supabase Storage bucket limits.
 */
export function validateGymUpload(bucket: GymBucketName, file: UploadableFileMeta): void {
  if (file.size <= 0) {
    throw new Error('File cannot be empty.');
  }

  if (bucket === GYM_IMAGES_BUCKET) {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Image exceeds the 5 MB upload limit.');
    }
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      throw new Error('Unsupported image format. Use JPEG, PNG, WebP, or AVIF.');
    }
    return;
  }

  if (file.size > MAX_MODEL_BYTES) {
    throw new Error('3D model exceeds the 3 MB upload limit.');
  }
  if (!file.name.toLowerCase().endsWith('.glb')) {
    throw new Error('3D models must be Draco-compressed .glb files.');
  }
}

/**
 * Builds a deterministic, folder-scoped object path: "{gymId}/{folder}/{timestamp}-{safeName}".
 */
export function buildStorageObjectPath(
  gymId: string,
  folder: GymImageFolder | 'models',
  fileName: string,
  timestamp = Date.now(),
): string {
  const cleanGymId = gymId.trim();
  if (!cleanGymId) {
    throw new Error('gymId is required to construct a storage path.');
  }

  const baseName = fileName.trim().split(/[/\\]/).pop() ?? 'asset';
  const safeName = baseName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return `${cleanGymId}/${folder}/${timestamp}-${safeName || 'file'}`;
}

/**
 * Extracts the bucket-relative object path from either a raw path or a Supabase public URL.
 */
export function extractStoragePathFromUrl(bucket: GymBucketName, pathOrUrl: string): string {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = pathOrUrl.indexOf(marker);
  if (idx === -1) {
    return pathOrUrl.replace(/^\/+/, '');
  }
  return decodeURIComponent(pathOrUrl.slice(idx + marker.length).split('?')[0] ?? '');
}

async function uploadToBucket(
  bucket: GymBucketName,
  gymId: string,
  folder: GymImageFolder | 'models',
  file: File,
  client: TypedSupabaseClient,
): Promise<{ path: string; publicUrl: string }> {
  validateGymUpload(bucket, file);

  const objectPath = buildStorageObjectPath(gymId, folder, file.name);
  const contentType =
    bucket === GYM_MODELS_BUCKET ? 'model/gltf-binary' : file.type;

  const { error } = await client.storage.from(bucket).upload(objectPath, file, {
    contentType,
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw new Error(error.message);

  const { data } = client.storage.from(bucket).getPublicUrl(objectPath);
  return {
    path: objectPath,
    publicUrl: data.publicUrl,
  };
}

/**
 * Uploads an image (logo, cover, trainer photo, gallery photo, or 360 panorama) to gym-images.
 */
export function uploadGymImage(
  gymId: string,
  folder: GymImageFolder,
  file: File,
  client: TypedSupabaseClient = getSupabaseClient(),
) {
  return uploadToBucket(GYM_IMAGES_BUCKET, gymId, folder, file, client);
}

/**
 * Uploads a .glb 3D model (<= 3 MB) to gym-models.
 */
export function uploadGymModel(
  gymId: string,
  file: File,
  client: TypedSupabaseClient = getSupabaseClient(),
) {
  return uploadToBucket(GYM_MODELS_BUCKET, gymId, 'models', file, client);
}

/**
 * Deletes an uploaded image or 3D model from its bucket using either its object path or public URL.
 */
export async function deleteGymAsset(
  bucket: GymBucketName,
  pathOrUrl: string,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<void> {
  const objectPath = extractStoragePathFromUrl(bucket, pathOrUrl);
  if (!objectPath) return;

  const { error } = await client.storage.from(bucket).remove([objectPath]);
  if (error) throw new Error(error.message);
}
