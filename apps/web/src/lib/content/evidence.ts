import 'server-only';
import { isSupabaseConfigured, publicEnv } from '../env';
import { supabasePublic } from '../supabase/server';

/** One sourced value shown as evidence next to a recommender match. Never used to rank. */
export interface EvidenceItem {
  key: string;
  name: string;
  value_min: number | null;
  value_max: number | null;
  value_typical: number | null;
  value_text: string | null;
  unit: string | null;
  conditions: string | null;
  /** Manufacturer grade, or null for a generic (polymer-family) value. */
  grade: string | null;
  /** True for a filled or reinforced grade (e.g. GF30): shown as evidence, never as the polymer's own value. */
  filled?: boolean;
  source: string | null;
  /** Link to the source document, when the source record has one. */
  sourceUrl?: string | null;
  status: 'unverified' | 'in_review' | 'verified' | 'disputed';
}

/** Sourced values for the given property keys, grouped by polymer slug. Empty when the backend is not set up. */
export async function listEvidence(keys: string[], locale: string): Promise<Record<string, EvidenceItem[]>> {
  if (!isSupabaseConfigured() || keys.length === 0) return {};
  let q = supabasePublic()
    .from('polymer_properties')
    .select(
      'value_min, value_max, value_typical, value_text, unit, test_conditions, verification_status, ' +
        'polymers!inner(slug, is_demo), property_definitions!inner(key, sort_order, property_definition_translations(locale, name)), ' +
        'polymer_grades(manufacturer, grade_code, filler_summary), sources(title, url)',
    )
    .in('property_definitions.key', keys)
    .neq('verification_status', 'deprecated')
    .eq('is_demo', false);
  if (!publicEnv.showDemo) q = q.eq('polymers.is_demo', false);
  const { data, error } = await q;
  if (error || !data) return {};
  type Tr = { locale: string; name: string };
  type Row = {
    value_min: number | null; value_max: number | null; value_typical: number | null; value_text: string | null; unit: string | null;
    test_conditions: string | null; verification_status: EvidenceItem['status'];
    polymers: { slug: string }; property_definitions: { key: string; sort_order: number; property_definition_translations: Tr[] };
    polymer_grades: { manufacturer: string; grade_code: string; filler_summary: string | null } | null; sources: { title: string; url: string | null } | null;
  };
  const out: Record<string, (EvidenceItem & { order: number })[]> = {};
  for (const r of data as unknown as Row[]) {
    const tr = r.property_definitions.property_definition_translations;
    (out[r.polymers.slug] ??= []).push({
      key: r.property_definitions.key,
      order: r.property_definitions.sort_order,
      name: tr.find((x) => x.locale === locale)?.name ?? tr.find((x) => x.locale === 'en')?.name ?? r.property_definitions.key,
      value_min: r.value_min, value_max: r.value_max, value_typical: r.value_typical, value_text: r.value_text, unit: r.unit,
      conditions: r.test_conditions,
      grade: r.polymer_grades ? `${r.polymer_grades.grade_code} (${r.polymer_grades.manufacturer})` : null,
      filled: !!r.polymer_grades?.filler_summary?.trim(),
      source: r.sources?.title ?? null,
      sourceUrl: r.sources?.url ?? null,
      status: r.verification_status,
    });
  }
  // Generic values first, then unfilled grades, by property order, then grade name: a stable, non-numeric order.
  return Object.fromEntries(
    Object.entries(out).map(([slug, items]) => [
      slug,
      items.sort((a, b) => a.order - b.order || Number(a.grade !== null) - Number(b.grade !== null) || Number(!!a.filled) - Number(!!b.filled) || (a.grade ?? '').localeCompare(b.grade ?? '')).map(({ order: _o, ...e }) => e),
    ]),
  );
}
