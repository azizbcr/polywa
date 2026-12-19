'use client';
import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { isSupabaseConfigured } from '@/lib/env';

type State = { status: 'loading' } | { status: 'anon' } | { status: 'user'; email: string | null; role: string };

// Client-side so public pages stay static/ISR (reading cookies in the layout would make every page dynamic).
// Display only: authorization is always re-checked on the server and by RLS.
export function AccountMenu() {
  const t = useTranslations('auth');
  const ta = useTranslations('admin');
  const locale = useLocale();
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    // The Supabase client (~260 kB) is loaded only after the page is idle, so it never competes with
    // the first paint or hydration; the menu shows its loading state until then.
    let unsub = () => {};
    let cancelled = false;
    const start = async () => {
      const { supabaseBrowser } = await import('@/lib/supabase/client');
      if (cancelled) return;
      const db = supabaseBrowser();
      const load = async () => {
        const { data } = await db.auth.getUser();
        if (!data.user) return setState({ status: 'anon' });
        const { data: p } = await db.from('user_profiles').select('role').eq('id', data.user.id).single();
        setState({ status: 'user', email: data.user.email ?? null, role: p?.role ?? 'user' });
      };
      void load();
      const { data: sub } = db.auth.onAuthStateChange(() => void load());
      unsub = () => sub.subscription.unsubscribe();
    };
    const idle = (cb: () => void) => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(cb, { timeout: 3000 }) : setTimeout(cb, 1500));
    idle(() => void start());
    return () => { cancelled = true; unsub(); };
  }, []);

  if (!isSupabaseConfigured() || state.status === 'loading') return null;
  if (state.status === 'anon') {
    return <Link href="/auth/sign-in" className="whitespace-nowrap rounded-sm border border-white/25 px-3 py-1.5 text-sm font-medium text-white hover:border-white/60 hover:bg-white/5">{t('signIn')}</Link>;
  }
  return (
    <div className="flex items-center gap-2 text-sm">
      {(state.role === 'editor' || state.role === 'admin') && <Link href="/admin" className="text-primary hover:underline">{ta('title')}</Link>}
      <span className="hidden text-fg-muted sm:inline">{state.email}</span>
      <form action="/auth/sign-out" method="post">
        <input type="hidden" name="locale" value={locale} />
        <button className="rounded-sm border border-border px-2 py-1 text-fg hover:bg-surface-muted">{t('signOut')}</button>
      </form>
    </div>
  );
}
