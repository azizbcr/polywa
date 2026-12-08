import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { publicEnv } from '../env';

/** Per-request client bound to the user's session cookies (RLS applies as that user). */
export async function supabaseForRequest() {
  const store = await cookies();
  return createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // called from a Server Component: cookies are read-only there; the proxy refreshes sessions.
        }
      },
    },
  });
}

/** Anonymous client for public, cacheable content (static generation / ISR). */
export function supabasePublic() {
  return createClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, { auth: { persistSession: false } });
}
