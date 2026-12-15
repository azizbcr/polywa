import { type NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { createServerClient } from '@supabase/ssr';
import { routing } from './i18n/routing';

const intl = createMiddleware(routing);

// 1) locale negotiation / localized routing, 2) Supabase session refresh (cookies) when configured.
export default async function proxy(request: NextRequest) {
  const response: NextResponse = intl(request);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
    },
  });
  // Validates and refreshes the session token; must run before Server Components read it.
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ['/((?!api|auth/callback|auth/sign-out|_next|_vercel|azizbicer|.*\\..*).*)'],
};
