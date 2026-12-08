'use server';
/**
 * Admin mutations. They run as the signed-in user with the anon/publishable key, so Row Level
 * Security (is_editor()) and the provenance triggers in the database are the real gatekeepers.
 * The role check here only gives a clean error message before hitting the database.
 */
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { supabaseForRequest } from '@/lib/supabase/server';
import { parseNum } from '@/lib/calculators/forms';

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
};
const num = (f: FormData, k: string) => {
  const n = parseNum(f.get(k) ?? '');
  if (n !== undefined && Number.isNaN(n)) throw new Error(`${k}: not a number`);
  return n ?? null;
};

async function editor() {
  const s = await getSession();
  if (!s.user || (s.role !== 'editor' && s.role !== 'admin')) throw new Error('forbidden');
  return { db: await supabaseForRequest(), userId: s.user.id };
}

function back(path: string, error?: string): never {
  redirect(error ? `${path}?error=${encodeURIComponent(error.slice(0, 300))}` : `${path}?saved=1`);
}

// ------------------------------------------------------------------ sources
export async function createSource(formData: FormData) {
  const locale = str(formData, 'locale') ?? 'en';
  const path = `/${locale}/admin/sources`;
  let error: string | undefined;
  try {
    const { db, userId } = await editor();
    const { error: e } = await db.from('sources').insert({
      source_type: str(formData, 'source_type'),
      title: str(formData, 'title'),
      authors: str(formData, 'authors'),
      publisher: str(formData, 'publisher'),
      publication_year: num(formData, 'publication_year'),
      document_revision: str(formData, 'document_revision'),
      doi: str(formData, 'doi'),
      isbn: str(formData, 'isbn'),
      url: str(formData, 'url'),
      accessed_at: str(formData, 'accessed_at'),
      notes: str(formData, 'notes'),
      status: formData.get('publish') === 'on' ? 'published' : 'draft',
      created_by: userId,
    });
    if (e) error = e.message;
  } catch (e) {
    error = (e as Error).message;
  }
  revalidatePath(path);
  back(path, error);
}

// ------------------------------------------------------------------ polymer identity + translations
export async function updatePolymer(formData: FormData) {
  const locale = str(formData, 'locale') ?? 'en';
  const slug = str(formData, 'slug')!;
  const path = `/${locale}/admin/polymers/${slug}`;
  let error: string | undefined;
  try {
    const { db } = await editor();
    const id = str(formData, 'id')!;
    const status = str(formData, 'status');
    const { error: e1 } = await db
      .from('polymers')
      .update({
        polymer_family: str(formData, 'polymer_family'),
        structure_class: str(formData, 'structure_class'),
        morphology: str(formData, 'morphology'),
        status,
        ...(status === 'published' ? { published_at: new Date().toISOString() } : {}),
      })
      .eq('id', id);
    if (e1) throw new Error(e1.message);
    for (const loc of ['en', 'tr']) {
      const name = str(formData, `name_${loc}`);
      if (!name) continue;
      const { error: e2 } = await db
        .from('polymer_translations')
        .upsert({ polymer_id: id, locale: loc, name, summary: str(formData, `summary_${loc}`), updated_at: new Date().toISOString() });
      if (e2) throw new Error(e2.message);
    }
  } catch (e) {
    error = (e as Error).message;
  }
  revalidatePath(`/${locale}/polymers/${slug}`);
  revalidatePath(path);
  back(path, error);
}

// ------------------------------------------------------------------ property values with provenance
export async function addPropertyValue(formData: FormData) {
  const locale = str(formData, 'locale') ?? 'en';
  const slug = str(formData, 'slug')!;
  const path = `/${locale}/admin/polymers/${slug}`;
  let error: string | undefined;
  try {
    const { db, userId } = await editor();
    const { error: e } = await db.from('polymer_properties').insert({
      polymer_id: str(formData, 'polymer_id'),
      grade_id: str(formData, 'grade_id'),
      property_id: str(formData, 'property_id'),
      value_min: num(formData, 'value_min'),
      value_max: num(formData, 'value_max'),
      value_typical: num(formData, 'value_typical'),
      value_text: str(formData, 'value_text'),
      unit: str(formData, 'unit'),
      test_standard_id: str(formData, 'test_standard_id'),
      test_method_note: str(formData, 'test_method_note'),
      test_temperature_c: num(formData, 'test_temperature_c'),
      test_conditions: str(formData, 'test_conditions'),
      specimen_conditioning: str(formData, 'specimen_conditioning'),
      source_id: str(formData, 'source_id'),
      source_locator: str(formData, 'source_locator'),
      verification_status: 'unverified',
      created_by: userId,
    });
    if (e) error = e.message;
  } catch (e) {
    error = (e as Error).message;
  }
  revalidatePath(path);
  back(path, error);
}

type Transition = 'in_review' | 'verified' | 'disputed' | 'deprecated' | 'delete';

export async function changeValueStatus(formData: FormData) {
  const locale = str(formData, 'locale') ?? 'en';
  const slug = str(formData, 'slug')!;
  const path = `/${locale}/admin/polymers/${slug}`;
  const id = str(formData, 'id')!;
  const to = str(formData, 'to') as Transition;
  let error: string | undefined;
  try {
    const { db, userId } = await editor();
    const q =
      to === 'delete'
        ? db.from('polymer_properties').delete().eq('id', id)
        : db
            .from('polymer_properties')
            .update(
              to === 'verified'
                ? { verification_status: 'verified', verified_by: userId, verified_at: new Date().toISOString() }
                : { verification_status: to, verified_by: null, verified_at: null },
            )
            .eq('id', id);
    const { error: e } = await q;
    if (e) error = e.message; // e.g. pp_verified_needs_source from the database
  } catch (e) {
    error = (e as Error).message;
  }
  revalidatePath(`/${locale}/polymers/${slug}`);
  revalidatePath(path);
  back(path, error);
}
