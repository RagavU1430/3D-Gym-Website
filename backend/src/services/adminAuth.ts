import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { getSupabaseClient, type TypedSupabaseClient } from '../lib/supabase.ts';
import type { Gym, GymAdminMapping } from '../types/database.ts';

export interface GymAdminContext {
  user: User;
  mapping: GymAdminMapping;
  gym: Gym;
}

/**
 * Signs in a gym admin with email and password, then resolves their mapped gym.
 */
export async function signInGymAdmin(
  email: string,
  password: string,
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<GymAdminContext> {
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Sign-in succeeded without a user session.');

  const context = await resolveAdminContext(data.user, client);
  if (!context) {
    await client.auth.signOut();
    throw new Error('This account is not assigned to any gym. Contact the platform owner.');
  }

  return context;
}

/**
 * Signs out the currently authenticated gym admin.
 */
export async function signOutGymAdmin(
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<void> {
  const { error } = await client.auth.signOut();
  if (error) throw new Error(error.message);
}

/**
 * Loads the current authenticated gym admin session and linked gym, or null if signed out.
 */
export async function getCurrentAdminContext(
  client: TypedSupabaseClient = getSupabaseClient(),
): Promise<GymAdminContext | null> {
  const {
    data: { session },
    error,
  } = await client.auth.getSession();

  if (error) throw new Error(error.message);
  if (!session?.user) return null;

  return resolveAdminContext(session.user, client);
}

async function resolveAdminContext(
  user: User,
  client: TypedSupabaseClient,
): Promise<GymAdminContext | null> {
  const { data: mapping, error: mapError } = await client
    .from('gym_admins')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (mapError) throw new Error(mapError.message);
  if (!mapping) return null;

  const { data: gym, error: gymError } = await client
    .from('gyms')
    .select('*')
    .eq('id', mapping.gym_id)
    .single();

  if (gymError) throw new Error(gymError.message);

  return { user, mapping, gym };
}

/**
 * Subscribes to Supabase auth state transitions for the admin store.
 */
export function onAdminAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
  client: TypedSupabaseClient = getSupabaseClient(),
) {
  return client.auth.onAuthStateChange(callback);
}
