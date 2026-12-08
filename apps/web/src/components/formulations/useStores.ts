'use client';
import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured } from '@/lib/env';
import { supabaseBrowser } from '@/lib/supabase/client';
import { accountStore, localStore, type FormulationStore } from '@/lib/formulations/store';

export type Stores =
  | { status: 'loading' }
  | { status: 'ready'; signedIn: boolean; local: FormulationStore; account: FormulationStore | null };

/** Local store always; account store only when Supabase is configured and someone is signed in. */
export function useStores(): Stores {
  const [signedIn, setSignedIn] = useState<boolean | null>(isSupabaseConfigured() ? null : false);
  const [mounted, setMounted] = useState(false);
  const db = useMemo(() => (isSupabaseConfigured() ? supabaseBrowser() : null), []);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!db) return;
    let alive = true;
    void db.auth.getUser().then(({ data }) => alive && setSignedIn(!!data.user));
    const { data: sub } = db.auth.onAuthStateChange((_e, session) => setSignedIn(!!session?.user));
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [db]);

  return useMemo<Stores>(() => {
    if (!mounted || signedIn === null) return { status: 'loading' };
    return { status: 'ready', signedIn, local: localStore(window.localStorage), account: signedIn && db ? accountStore(db) : null };
  }, [mounted, signedIn, db]);
}
