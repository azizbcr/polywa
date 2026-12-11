import 'server-only';
import { isSupabaseConfigured, publicEnv } from '../env';
import { supabasePublic } from '../supabase/server';
import type { PropertyDef } from '../compare/compare';

export interface PolymerListItem {
  slug: string;
  abbreviation: string;
  name: string;
  family: string | null;
  structureClass: string;
  morphology: string;
  categorySlug: string;
  categoryName: string;
  categoryOrder: number;
  isDemo: boolean;
}

export type ContentResult<T> = { status: 'ok'; data: T } | { status: 'not_configured' } | { status: 'error'; message: string };

export async function listPolymers(locale: string): Promise<ContentResult<PolymerListItem[]>> {
  if (!isSupabaseConfigured()) return { status: 'not_configured' };
  const db = supabasePublic();
  let q = db
    .from('polymers')
    .select('slug, abbreviation, polymer_family, structure_class, morphology, is_demo, polymer_translations(locale, name), polymer_categories(slug, sort_order, polymer_category_translations(locale, name))')
    .order('abbreviation');
  if (!publicEnv.showDemo) q = q.eq('is_demo', false);
  const { data, error } = await q;
  if (error) return { status: 'error', message: error.message };
  type Tr = { locale: string; name: string };
  const pick = (rows: Tr[] | null | undefined) => rows?.find((r) => r.locale === locale)?.name ?? rows?.find((r) => r.locale === 'en')?.name ?? '';
  return {
    status: 'ok',
    data: (data ?? []).map((p) => {
      const cat = p.polymer_categories as unknown as { slug: string; sort_order: number; polymer_category_translations: Tr[] };
      return {
        slug: p.slug,
        abbreviation: p.abbreviation,
        name: pick(p.polymer_translations as Tr[]),
        family: p.polymer_family,
        structureClass: p.structure_class,
        morphology: p.morphology,
        categorySlug: cat?.slug ?? '',
        categoryName: pick(cat?.polymer_category_translations),
        categoryOrder: cat?.sort_order ?? 0,
        isDemo: p.is_demo,
      };
    }),
  };
}

export interface PropertyValue {
  id: string;
  key: string;
  group: string;
  name: string;
  is_generic: boolean;
  grade_id: string | null;
  value_min: number | null;
  value_max: number | null;
  value_typical: number | null;
  value_text: string | null;
  unit: string | null;
  test_temperature_c: number | null;
  test_conditions: string | null;
  specimen_conditioning: string | null;
  test_method_note: string | null;
  standard: { body: string; designation: string } | null;
  source: { id: string; type: string; title: string; year: number | null; url: string | null } | null;
  source_locator: string | null;
  verification_status: 'unverified' | 'in_review' | 'verified' | 'disputed' | 'deprecated';
  revision: number;
  is_demo: boolean;
}

export interface PolymerDetail {
  polymer: { slug: string; abbreviation: string; polymer_family: string | null; structure_class: string; morphology: string; repeat_unit_formula: string | null; is_demo: boolean };
  translation: { locale: string; name: string; summary: string | null; applications: string[]; advantages: string[]; disadvantages: string[]; processing_notes: string | null; recycling_notes: string | null } | null;
  properties: PropertyValue[];
  grades: { id: string; manufacturer: string; trade_name: string | null; grade_code: string; description: string | null; filler_summary?: string | null }[];
}

export async function getPolymerDetail(slug: string, locale: string): Promise<ContentResult<PolymerDetail | null>> {
  if (!isSupabaseConfigured()) return { status: 'not_configured' };
  const { data, error } = await supabasePublic().rpc('get_polymer_detail', { p_slug: slug, p_locale: locale });
  if (error) return { status: 'error', message: error.message };
  const d = data as PolymerDetail | null;
  if (!d?.polymer) return { status: 'ok', data: null };
  if (d.polymer.is_demo && !publicEnv.showDemo) return { status: 'ok', data: null };
  return { status: 'ok', data: d };
}

export async function listPropertyDefinitions(locale: string): Promise<ContentResult<PropertyDef[]>> {
  if (!isSupabaseConfigured()) return { status: 'not_configured' };
  const { data, error } = await supabasePublic()
    .from('property_definitions')
    .select('key, property_group, value_kind, si_unit, sort_order, is_comparable, property_definition_translations(locale, name)')
    .order('sort_order');
  if (error) return { status: 'error', message: error.message };
  type Tr = { locale: string; name: string };
  return {
    status: 'ok',
    data: (data ?? []).map((d) => {
      const tr = d.property_definition_translations as Tr[] | null;
      return {
        key: d.key,
        group: d.property_group as PropertyDef['group'],
        name: tr?.find((r) => r.locale === locale)?.name ?? tr?.find((r) => r.locale === 'en')?.name ?? d.key,
        valueKind: d.value_kind as PropertyDef['valueKind'],
        unit: d.si_unit,
        comparable: d.is_comparable,
        sortOrder: d.sort_order,
      };
    }),
  };
}

export interface GradeListItem {
  manufacturer: string;
  tradeName: string | null;
  gradeCode: string;
  description: string | null;
  filler: string | null;
  polymerSlug: string;
  polymerAbbreviation: string;
}

/** Every published manufacturer grade with sourced values in Polywa (for the trade-name library). */
export async function listGrades(): Promise<ContentResult<GradeListItem[]>> {
  if (!isSupabaseConfigured()) return { status: 'not_configured' };
  let q = supabasePublic()
    .from('polymer_grades')
    .select('manufacturer, trade_name, grade_code, description, filler_summary, is_demo, polymers!inner(slug, abbreviation, is_demo)')
    .order('manufacturer')
    .order('grade_code');
  if (!publicEnv.showDemo) q = q.eq('is_demo', false);
  const { data, error } = await q;
  if (error) return { status: 'error', message: error.message };
  type Row = { manufacturer: string; trade_name: string | null; grade_code: string; description: string | null; filler_summary: string | null; polymers: { slug: string; abbreviation: string } };
  return {
    status: 'ok',
    data: (data as unknown as Row[]).map((r) => ({
      manufacturer: r.manufacturer, tradeName: r.trade_name, gradeCode: r.grade_code, description: r.description,
      filler: r.filler_summary, polymerSlug: r.polymers.slug, polymerAbbreviation: r.polymers.abbreviation,
    })),
  };
}
