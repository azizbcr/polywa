import { type NextRequest, NextResponse } from 'next/server';
import { supabaseForRequest } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';

export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) await (await supabaseForRequest()).auth.signOut();
  const locale = (await request.formData()).get('locale');
  return NextResponse.redirect(new URL(`/${typeof locale === 'string' && /^[a-z]{2}$/.test(locale) ? locale : 'en'}`, request.url), 303);
}
