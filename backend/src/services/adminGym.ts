import { getSupabaseClient, type TypedSupabaseClient } from '../lib/supabase.ts';
import type {
  Database,
  Enquiry,
  EnquiryStatus,
  Gym,
  GymUpdate,
} from '../types/database.ts';

type GymOwnedTable =
  | 'facilities'
  | 'plans'
  | 'trainers'
  | 'classes'
  | 'gallery'
  | 'offers';

type TableRow<T extends GymOwnedTable> = Database['public']['Tables'][T]['Row'];
type TableInsert<T extends GymOwnedTable> = Database['public']['Tables'][T]['Insert'];
type TableUpdate<T extends GymOwnedTable> = Database['public']['Tables'][T]['Update'];

/**
 * Updates editable profile fields for the admin's own gym.
 */
export async function updateGymProfile(
  gymId: string,
  updates: Omit<GymUpdate, 'id' | 'created_at' | 'updated_at'>,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<Gym> {
  const { data, error } = await client
    .from('gyms')
    .update(updates)
    .eq('id', gymId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data;
}

interface DynamicFilterBuilder {
  eq: (column: string, value: string) => DynamicFilterBuilder;
  order: (column: string, options: { ascending: boolean }) => Promise<{ data: unknown; error: { message: string } | null }>;
  select: (columns: string) => DynamicFilterBuilder;
  single: () => Promise<{ data: unknown; error: { message: string } | null }>;
  then: Promise<{ error: { message: string } | null }>['then'];
}

interface DynamicTableBuilder {
  select: (columns: string) => DynamicFilterBuilder;
  insert: (values: unknown) => DynamicFilterBuilder;
  update: (values: unknown) => DynamicFilterBuilder;
  delete: () => DynamicFilterBuilder;
}

/**
 * Creates a uniform, RLS-scoped CRUD service for any table owned by a gym_id.
 */
function createGymOwnedCrud<T extends GymOwnedTable>(
  table: T,
  orderColumn: keyof TableRow<T> & string,
  ascending = true,
) {
  const getTable = (client: TypedSupabaseClient) =>
    client.from(table) as unknown as DynamicTableBuilder;

  return {
    async list(
      gymId: string,
      client: TypedSupabaseClient = getSupabaseClient(),
    ): Promise<TableRow<T>[]> {
      const { data, error } = await getTable(client)
        .select('*')
        .eq('gym_id', gymId)
        .order(orderColumn, { ascending });

      if (error) throw new Error(error.message);
      return (data ?? []) as TableRow<T>[];
    },

    async create(
      payload: TableInsert<T>,
      client: TypedSupabaseClient = getSupabaseClient(),
    ): Promise<TableRow<T>> {
      const { data, error } = await getTable(client)
        .insert(payload)
        .select('*')
        .single();

      if (error) throw new Error(error.message);
      return data as TableRow<T>;
    },

    async update(
      id: string,
      gymId: string,
      updates: Omit<TableUpdate<T>, 'id' | 'gym_id'>,
      client: TypedSupabaseClient = getSupabaseClient(),
    ): Promise<TableRow<T>> {
      const { data, error } = await getTable(client)
        .update(updates)
        .eq('id', id)
        .eq('gym_id', gymId)
        .select('*')
        .single();

      if (error) throw new Error(error.message);
      return data as TableRow<T>;
    },

    async remove(
      id: string,
      gymId: string,
      client: TypedSupabaseClient = getSupabaseClient(),
    ): Promise<void> {
      const { error } = await getTable(client)
        .delete()
        .eq('id', id)
        .eq('gym_id', gymId);

      if (error) throw new Error(error.message);
    },
  };
}

export const facilitiesAdmin = createGymOwnedCrud('facilities', 'sort_order', true);
export const plansAdmin = createGymOwnedCrud('plans', 'sort_order', true);
export const trainersAdmin = createGymOwnedCrud('trainers', 'sort_order', true);
export const classesAdmin = createGymOwnedCrud('classes', 'sort_order', true);
export const galleryAdmin = createGymOwnedCrud('gallery', 'sort_order', true);
export const offersAdmin = createGymOwnedCrud('offers', 'created_at', false);

/**
 * Lists enquiries for the admin's gym, optionally filtered by lead status.
 */
export async function getGymEnquiries(
  gymId: string,
  status?: EnquiryStatus,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<Enquiry[]> {
  let query = client
    .from('enquiries')
    .select('*')
    .eq('gym_id', gymId)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Updates only the lead status on an enquiry (visitor fields are locked by DB trigger).
 */
export async function updateEnquiryStatus(
  enquiryId: string,
  gymId: string,
  status: EnquiryStatus,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<Enquiry> {
  const { data, error } = await client
    .from('enquiries')
    .update({ status })
    .eq('id', enquiryId)
    .eq('gym_id', gymId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data;
}
