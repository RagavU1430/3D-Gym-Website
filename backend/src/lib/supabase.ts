import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database.ts';

export type TypedSupabaseClient = SupabaseClient<Database>;

interface EnvSource {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
}

function readEnv(): EnvSource {
  const metaEnv = (import.meta as unknown as { env?: EnvSource }).env;
  if (metaEnv?.VITE_SUPABASE_URL || metaEnv?.VITE_SUPABASE_ANON_KEY) {
    return metaEnv;
  }
  if (typeof process !== 'undefined' && process.env) {
    return {
      VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL ?? process.env.SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY:
        process.env.VITE_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY,
    };
  }
  return {};
}

/**
 * Creates a typed Supabase client for browser or test contexts.
 */
export function createSupabaseClient(url: string, anonKey: string): TypedSupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      'Missing Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    );
  }
  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

let cachedClient: TypedSupabaseClient | null = null;

/**
 * Returns the shared typed Supabase client singleton.
 */
export function getSupabaseClient(): TypedSupabaseClient {
  if (!cachedClient) {
    const env = readEnv();
    cachedClient = createSupabaseClient(
      env.VITE_SUPABASE_URL ?? '',
      env.VITE_SUPABASE_ANON_KEY ?? '',
    );
  }
  return cachedClient;
}
