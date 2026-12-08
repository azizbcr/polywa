import 'server-only';
import { isSupabaseConfigured } from '../env';
import { supabaseForRequest } from '../supabase/server';

export interface SessionInfo {
  configured: boolean;
  user: { id: string; email: string | null } | null;
  role: 'user' | 'editor' | 'admin' | null;
}

/** Current user + role from the database (never trusted from the client). */
export async function getSession(): Promise<SessionInfo> {
  if (!isSupabaseConfigured()) return { configured: false, user: null, role: null };
  const db = await supabaseForRequest();
  const { data } = await db.auth.getUser();
  if (!data.user) return { configured: true, user: null, role: null };
  const { data: profile } = await db.from('user_profiles').select('role').eq('id', data.user.id).single();
  return { configured: true, user: { id: data.user.id, email: data.user.email ?? null }, role: (profile?.role as SessionInfo['role']) ?? 'user' };
}
