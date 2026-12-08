import { type NextRequest, NextResponse } from 'next/server';
import { supabaseForRequest } from '@/lib/supabase/server';
import { routing } from '@/i18n/routing';

// Email confirmation / magic link / OAuth redirect target: exchanges the code for a session cookie.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next') ?? `/${routing.defaultLocale}`;
  // only allow same-site relative redirects
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : `/${routing.defaultLocale}`;
  if (code) {
    const db = await supabaseForRequest();
    await db.auth.exchangeCodeForSession(code);
  }
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
