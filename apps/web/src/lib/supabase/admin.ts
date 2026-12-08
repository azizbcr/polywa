import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { publicEnv } from '../env';

/**
 * Service-role client. BYPASSES RLS. Server-only (the `server-only` import makes any client
 * bundle that imports this fail at build time). Use only inside admin route handlers after
 * verifying the caller's role with `public.is_admin()`/`is_editor()`.
 */
export function supabaseAdmin() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  return createClient(publicEnv.supabaseUrl, key, { auth: { persistSession: false } });
}
