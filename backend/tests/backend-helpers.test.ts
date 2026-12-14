import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildWhatsAppUrl,
  validateEnquiryInput,
} from '../src/services/publicGyms.ts';
import {
  buildStorageObjectPath,
  extractStoragePathFromUrl,
  GYM_IMAGES_BUCKET,
  GYM_MODELS_BUCKET,
  MAX_IMAGE_BYTES,
  MAX_MODEL_BYTES,
  validateGymUpload,
} from '../src/services/storage.ts';

test('validateEnquiryInput trims and normalizes valid enquiries', () => {
  const result = validateEnquiryInput({
    gymId: ' 11111111-1111-4111-8111-111111111111 ',
    name: '  Aarav Sharma ',
    phone: ' +91 9876543210 ',
    message: '  Interested in morning batch  ',
    planInterest: '  Quarterly Strength ',
  });

  assert.deepEqual(result, {
    gym_id: '11111111-1111-4111-8111-111111111111',
    name: 'Aarav Sharma',
    phone: '+91 9876543210',
    message: 'Interested in morning batch',
    plan_interest: 'Quarterly Strength',
  });
});

test('validateEnquiryInput enforces RLS length boundaries', () => {
  assert.throws(
    () =>
      validateEnquiryInput({
        gymId: '111',
        name: '   ',
        phone: '+919876543210',
      }),
    /Name must be between 1 and 99/,
  );

  assert.throws(
    () =>
      validateEnquiryInput({
        gymId: '111',
        name: 'Aarav',
        phone: '12345',
      }),
    /Phone number must be between 7 and 19/,
  );

  assert.throws(
    () =>
      validateEnquiryInput({
        gymId: '111',
        name: 'Aarav',
        phone: '+919876543210',
        message: 'x'.repeat(501),
      }),
    /500 characters/,
  );
});

test('buildWhatsAppUrl strips formatting and encodes message text', () => {
  const url = buildWhatsAppUrl('+91 98450-11111', 'IronForge Studio', {
    name: 'Diya',
    planInterest: 'Annual Athlete',
  });

  assert.ok(url.startsWith('https://wa.me/919845011111?text='));
  assert.ok(decodeURIComponent(url).includes('IronForge Studio'));
  assert.ok(decodeURIComponent(url).includes('Interested Plan: Annual Athlete'));
});

test('validateGymUpload enforces image (5 MB) and .glb model (3 MB) bucket rules', () => {
  assert.doesNotThrow(() =>
    validateGymUpload(GYM_IMAGES_BUCKET, {
      name: 'floor.webp',
      size: MAX_IMAGE_BYTES,
      type: 'image/webp',
    }),
  );

  assert.throws(
    () =>
      validateGymUpload(GYM_IMAGES_BUCKET, {
        name: 'too-big.png',
        size: MAX_IMAGE_BYTES + 1,
        type: 'image/png',
      }),
    /5 MB/,
  );

  assert.throws(
    () =>
      validateGymUpload(GYM_IMAGES_BUCKET, {
        name: 'script.svg',
        size: 1024,
        type: 'image/svg+xml',
      }),
    /Unsupported image format/,
  );

  assert.doesNotThrow(() =>
    validateGymUpload(GYM_MODELS_BUCKET, {
      name: 'dumbbell.glb',
      size: MAX_MODEL_BYTES,
      type: 'model/gltf-binary',
    }),
  );

  assert.throws(
    () =>
      validateGymUpload(GYM_MODELS_BUCKET, {
        name: 'heavy-gym.glb',
        size: MAX_MODEL_BYTES + 1,
        type: 'model/gltf-binary',
      }),
    /3 MB/,
  );

  assert.throws(
    () =>
      validateGymUpload(GYM_MODELS_BUCKET, {
        name: 'scene.gltf',
        size: 1024,
        type: 'model/gltf+json',
      }),
    /\.glb/,
  );
});

test('buildStorageObjectPath and extractStoragePathFromUrl handle paths cleanly', () => {
  const path = buildStorageObjectPath(
    '11111111-1111-4111-8111-111111111111',
    'gallery',
    'My Gym Floor (Final)!.WEBP',
    1700000000000,
  );
  assert.equal(
    path,
    '11111111-1111-4111-8111-111111111111/gallery/1700000000000-my-gym-floor-final-.webp',
  );

  const url = `https://xyz.supabase.co/storage/v1/object/public/${GYM_IMAGES_BUCKET}/${path}?t=123`;
  assert.equal(extractStoragePathFromUrl(GYM_IMAGES_BUCKET, url), path);
});
