/**
 * Provisions test gym admin accounts in Supabase Auth and maps them in public.gym_admins.
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed:admins
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/types/database.ts';

interface SeedAdminSpec {
  email: string;
  gymId: string;
  gymName: string;
}

const SEED_ADMINS: SeedAdminSpec[] = [
  {
    email: 'admin@ironforge.local',
    gymId: '11111111-1111-4111-8111-111111111111',
    gymName: 'IronForge Performance Studio',
  },
  {
    email: 'admin@pulsefit.local',
    gymId: '22222222-2222-4222-8222-222222222222',
    gymName: 'PulseFit 360 Arena',
  },
  {
    email: 'admin@apexbarbell.local',
    gymId: '33333333-3333-4333-8333-333333333333',
    gymName: 'Apex Barbell Club',
  },
];

async function findOrCreateUser(
  adminClient: ReturnType<typeof createClient<Database>>,
  email: string,
  password: string,
): Promise<string> {
  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (created.user) {
    return created.user.id;
  }

  // If the user already exists, look them up via paginated listUsers
  if (createError && !createError.message.toLowerCase().includes('already')) {
    throw new Error(`Failed creating auth user ${email}: ${createError.message}`);
  }

  let page = 1;
  while (true) {
    const { data: listData, error: listError } = await adminClient.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (listError) {
      throw new Error(`Failed listing auth users: ${listError.message}`);
    }

    const match = listData.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (match) return match.id;

    if (listData.users.length < 200) break;
    page += 1;
  }

  throw new Error(`Could not find or create auth user for ${email}`);
}

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'GymAdmin!2026';

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      'Missing SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY environment variables.',
    );
    process.exit(1);
  }

  const adminClient = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  for (const spec of SEED_ADMINS) {
    const userId = await findOrCreateUser(adminClient, spec.email, password);
    const { error: mapError } = await adminClient
      .from('gym_admins')
      .upsert(
        {
          user_id: userId,
          gym_id: spec.gymId,
          role: 'admin',
        },
        { onConflict: 'user_id' },
      );

    if (mapError) {
      throw new Error(`Failed linking ${spec.email} to ${spec.gymName}: ${mapError.message}`);
    }

    console.log(`Provisioned ${spec.email} -> ${spec.gymName} (${spec.gymId})`);
  }

  console.log('\nDone. Test admin login password:', process.env.SEED_ADMIN_PASSWORD ? '(from SEED_ADMIN_PASSWORD)' : password);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
