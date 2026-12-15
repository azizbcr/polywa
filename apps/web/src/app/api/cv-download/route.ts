import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/env';
import { supabasePublic } from '@/lib/supabase/server';

// Logs who downloaded the CV on /azizbicer (name + optional company). The page downloads the PDF
// whatever this returns, so a missing table or backend never blocks the visitor.
export async function POST(request: Request) {
  let body: { name?: unknown; company?: unknown; lang?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const company = typeof body.company === 'string' ? body.company.trim() : '';
  if (name.length < 2 || name.length > 120 || company.length > 160) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
  }
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });
  const { error } = await supabasePublic().rpc('log_cv_download', {
    p_name: name,
    p_company: company || null,
    p_lang: body.lang === 'en' ? 'en' : 'tr',
    p_user_agent: (request.headers.get('user-agent') ?? '').slice(0, 400) || null,
  });
  if (error) return NextResponse.json({ ok: false, error: 'db' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
