import { getSupabaseClient, type TypedSupabaseClient } from '../lib/supabase.ts';
import type {
  GymDirectoryItem,
  GymSearchFilters,
  GymWithDetails,
} from '../types/database.ts';

export interface SubmitEnquiryInput {
  gymId: string;
  name: string;
  phone: string;
  message?: string;
  planInterest?: string;
  turnstileToken?: string;
}

export interface ValidatedEnquiryPayload {
  gym_id: string;
  name: string;
  phone: string;
  message: string | null;
  plan_interest: string | null;
}

/**
 * Validates and normalizes an enquiry payload to match database RLS constraints.
 */
export function validateEnquiryInput(input: SubmitEnquiryInput): ValidatedEnquiryPayload {
  const gymId = input.gymId.trim();
  const name = input.name.trim();
  const phone = input.phone.trim();
  const message = input.message?.trim() || null;
  const planInterest = input.planInterest?.trim() || null;

  if (!gymId) {
    throw new Error('Gym selection is required.');
  }
  if (name.length < 1 || name.length >= 100) {
    throw new Error('Name must be between 1 and 99 characters.');
  }
  if (phone.length < 7 || phone.length >= 20) {
    throw new Error('Phone number must be between 7 and 19 characters.');
  }
  if (message && message.length > 500) {
    throw new Error('Message must be 500 characters or fewer.');
  }
  if (planInterest && planInterest.length > 100) {
    throw new Error('Plan interest must be 100 characters or fewer.');
  }

  return {
    gym_id: gymId,
    name,
    phone,
    message,
    plan_interest: planInterest,
  };
}

/**
 * Builds a pre-filled WhatsApp wa.me deep link for instant gym lead follow-up.
 */
export function buildWhatsAppUrl(
  whatsappNumber: string,
  gymName: string,
  enquiry?: Pick<SubmitEnquiryInput, 'name' | 'planInterest' | 'message'>,
): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  if (!digits) {
    throw new Error('A valid WhatsApp phone number is required.');
  }

  const lines = [`Hi ${gymName}, I visited your 3D showcase page and would like to enquire.`];
  if (enquiry?.name?.trim()) {
    lines.push(`Name: ${enquiry.name.trim()}`);
  }
  if (enquiry?.planInterest?.trim()) {
    lines.push(`Interested Plan: ${enquiry.planInterest.trim()}`);
  }
  if (enquiry?.message?.trim()) {
    lines.push(`Note: ${enquiry.message.trim()}`);
  }

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${digits}?text=${encodedText}`;
}

/**
 * Fetches featured active gyms for the Home showcase.
 */
export async function getFeaturedGyms(
  limit = 6,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<GymDirectoryItem[]> {
  const { data, error } = await client
    .from('gym_directory')
    .select('*')
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Searches and filters active gyms by query, area, max price, facilities, and featured status.
 */
export async function searchGyms(
  filters: GymSearchFilters = {},
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<GymDirectoryItem[]> {
  const { data, error } = await client.rpc('search_gyms', {
    p_query: filters.query?.trim() || null,
    p_area: filters.area?.trim() || null,
    p_max_price: filters.maxPrice ?? null,
    p_facilities: filters.facilities?.length ? filters.facilities : null,
    p_featured_only: filters.featuredOnly ?? false,
  });

  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Lists distinct gym areas for filter dropdowns.
 */
export async function getGymAreas(
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<string[]> {
  const { data, error } = await client
    .from('gym_directory')
    .select('area')
    .not('area', 'is', null);

  if (error) throw new Error(error.message);

  const unique = new Set<string>();
  for (const row of data ?? []) {
    const area = row.area?.trim();
    if (area) unique.add(area);
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

function bySortOrder<T extends { sort_order: number }>(items: T[] | null | undefined): T[] {
  return [...(items ?? [])].sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Fetches a single active gym by slug with all nested facilities, plans, trainers, classes, gallery, and offers.
 */
export async function getGymBySlug(
  slug: string,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<GymWithDetails | null> {
  const cleanSlug = slug.trim();
  if (!cleanSlug) return null;

  const { data, error } = await client
    .from('gyms')
    .select(
      `
      *,
      facilities(*),
      plans(*),
      trainers(*),
      classes(*, trainer:trainers(id, name)),
      gallery(*),
      offers(*)
      `,
    )
    .eq('slug', cleanSlug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const raw = data as unknown as GymWithDetails;
  return {
    ...raw,
    facilities: bySortOrder(raw.facilities),
    plans: bySortOrder(raw.plans),
    trainers: bySortOrder(raw.trainers),
    classes: bySortOrder(raw.classes),
    gallery: bySortOrder(raw.gallery),
    offers: (raw.offers ?? []).filter((o) => o.is_active),
  };
}

/**
 * Submits a visitor enquiry directly via RLS or through the submit-enquiry Edge Function when a Turnstile token is provided.
 */
export async function submitEnquiry(
  input: SubmitEnquiryInput,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<void> {
  const payload = validateEnquiryInput(input);

  if (input.turnstileToken) {
    const { error } = await client.functions.invoke('submit-enquiry', {
      body: {
        ...payload,
        turnstile_token: input.turnstileToken,
      },
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await client.from('enquiries').insert({
    ...payload,
    status: 'new',
  });

  if (error) throw new Error(error.message);
}
