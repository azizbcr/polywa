import { notFound } from 'next/navigation';
import { getFormatter, getTranslations } from 'next-intl/server';
import { supabaseForRequest } from '@/lib/supabase/server';
import { addPropertyValue, changeValueStatus, updatePolymer } from '@/lib/admin/actions';
import { Field, Flash, Panel, SubmitButton, inputCls } from '@/components/admin/ui';
import { Notice } from '@/components/content/Notice';
import { Link } from '@/i18n/navigation';

const STRUCTURE = ['thermoplastic', 'thermoset', 'elastomer', 'thermoplastic_elastomer'] as const;
const MORPHOLOGY = ['amorphous', 'semi_crystalline', 'variable', 'not_applicable'] as const;
const STATUS = ['draft', 'in_review', 'published', 'archived'] as const;

type Params = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

type Value = {
  id: string; grade_id: string | null; value_min: number | null; value_max: number | null; value_typical: number | null; value_text: string | null;
  unit: string | null; test_temperature_c: number | null; test_conditions: string | null; specimen_conditioning: string | null; test_method_note: string | null;
  source_locator: string | null; verification_status: string; revision: number; created_by: string | null; verified_by: string | null;
  property_definitions: { key: string; property_definition_translations: { locale: string; name: string }[] } | null;
  sources: { title: string } | null;
  standards: { body: string; designation: string } | null;
};

export default async function AdminPolymerPage({ params, searchParams }: Params) {
  const { locale, slug } = await params;
  const sp = await searchParams;
  const t = await getTranslations('admin');
  const tp = await getTranslations('polymers');
  const format = await getFormatter();
  const db = await supabaseForRequest();

  const { data: p, error } = await db.from('polymers').select('id, slug, abbreviation, polymer_family, structure_class, morphology, status, is_demo, polymer_translations(locale, name, summary)').eq('slug', slug).maybeSingle();
  if (error) return <Notice tone="danger">{error.message}</Notice>;
  if (!p) notFound();

  const [defs, sources, standards, grades, values] = await Promise.all([
    db.from('property_definitions').select('id, key, property_group, si_unit, sort_order, property_definition_translations(locale, name)').order('sort_order'),
    db.from('sources').select('id, title, publication_year').order('title'),
    db.from('standards').select('id, body, designation').eq('is_verified', true).order('designation'),
    db.from('polymer_grades').select('id, manufacturer, grade_code').eq('polymer_id', p.id),
    db.from('polymer_properties')
      .select('id, grade_id, value_min, value_max, value_typical, value_text, unit, test_temperature_c, test_conditions, specimen_conditioning, test_method_note, source_locator, verification_status, revision, created_by, verified_by, property_definitions(key, property_definition_translations(locale, name)), sources(title), standards(body, designation)')
      .eq('polymer_id', p.id),
  ]);
  const tr = (rows: { locale: string; name: string }[] | undefined) => rows?.find((r) => r.locale === locale)?.name ?? rows?.find((r) => r.locale === 'en')?.name ?? '';
  const trans = (loc: string) => (p.polymer_translations as { locale: string; name: string; summary: string | null }[]).find((x) => x.locale === loc);
  const num = (n: number | null) => (n === null ? null : format.number(n, { maximumSignificantDigits: 8 }));
  const show = (v: Value) => v.value_text ?? [num(v.value_min), num(v.value_typical) && `(${num(v.value_typical)})`, num(v.value_max)].filter(Boolean).join(' – ');
  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="slug" value={slug} />
    </>
  );

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm text-primary hover:underline">← {t('nav.backToList')}</Link>
      <h2 className="text-xl font-semibold">{tr(p.polymer_translations as { locale: string; name: string }[])} ({p.abbreviation})</h2>
      <Flash saved={sp.saved} error={sp.error} savedText={t('form.saved')} errorText={(m) => t('errors.generic', { message: m })} />

      <Panel title={t('form.identity')}>
        <form action={updatePolymer} className="grid gap-3 sm:grid-cols-2">
          {hidden}
          <input type="hidden" name="id" value={p.id} />
          <Field label={t('form.family')}><input name="polymer_family" defaultValue={p.polymer_family ?? ''} className={inputCls} /></Field>
          <Field label={t('form.status')}>
            <select name="status" defaultValue={p.status} className={inputCls}>
              {STATUS.map((s) => <option key={s} value={s}>{t(`statusValues.${s}`)}</option>)}
            </select>
          </Field>
          <Field label={t('form.structureClass')}>
            <select name="structure_class" defaultValue={p.structure_class} className={inputCls}>
              {STRUCTURE.map((s) => <option key={s} value={s}>{tp(`structureClass.${s}`)}</option>)}
            </select>
          </Field>
          <Field label={t('form.morphology')}>
            <select name="morphology" defaultValue={p.morphology} className={inputCls}>
              {MORPHOLOGY.map((s) => <option key={s} value={s}>{tp(`morphologyValues.${s}`)}</option>)}
            </select>
          </Field>
          {(['en', 'tr'] as const).map((loc) => (
            <fieldset key={loc} className="space-y-2 rounded-sm border border-border p-3">
              <legend className="px-1 text-xs font-semibold uppercase text-fg-muted">{loc}</legend>
              <Field label={t('form.name')}><input name={`name_${loc}`} defaultValue={trans(loc)?.name ?? ''} className={inputCls} /></Field>
              <Field label={t('form.summary')}><textarea name={`summary_${loc}`} rows={3} defaultValue={trans(loc)?.summary ?? ''} className={inputCls} /></Field>
            </fieldset>
          ))}
          <div className="sm:col-span-2"><SubmitButton>{t('form.save')}</SubmitButton></div>
        </form>
      </Panel>

      <Panel title={tp('properties')}>
        {values.error && <Notice tone="danger">{values.error.message}</Notice>}
        {!values.data?.length ? (
          <p className="text-sm text-fg-muted">{t('form.noValues')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-fg-muted">
                <tr><th className="py-1 pr-3">{t('form.property')}</th><th className="py-1 pr-3 text-right">{tp('value')}</th><th className="py-1 pr-3">{tp('conditions')}</th><th className="py-1 pr-3">{t('form.source')}</th><th className="py-1 pr-3">{t('form.status')}</th><th /></tr>
              </thead>
              <tbody>
                {(values.data as unknown as Value[]).map((v) => (
                  <tr key={v.id} className="border-t border-border align-top">
                    <td className="py-2 pr-3">{tr(v.property_definitions?.property_definition_translations)}<div className="text-xs text-fg-muted">{v.grade_id ? tp('grade') : tp('generic')} · rev {v.revision}</div></td>
                    <td className="tnum py-2 pr-3 text-right">{show(v)} {v.unit}</td>
                    <td className="py-2 pr-3 text-fg-muted">{[v.standards && `${v.standards.body} ${v.standards.designation}`, v.test_method_note, v.test_temperature_c !== null && `${num(v.test_temperature_c)} °C`, v.test_conditions, v.specimen_conditioning].filter(Boolean).join(' · ')}</td>
                    <td className="py-2 pr-3 text-fg-muted">{v.sources?.title ?? '—'}{v.source_locator ? ` (${v.source_locator})` : ''}</td>
                    <td className="py-2 pr-3">
                      {tp(`verification.${v.verification_status}` as 'verification.verified')}
                      {v.verification_status === 'verified' && v.verified_by && v.verified_by === v.created_by && <div className="text-xs text-warning">{t('form.selfVerified')}</div>}
                    </td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-1">
                        {([
                          ['in_review', t('form.submitForReview'), 'secondary'],
                          ['verified', t('form.verify'), 'primary'],
                          ['disputed', t('form.dispute'), 'secondary'],
                          ['deprecated', t('form.deprecate'), 'secondary'],
                          ['delete', t('form.delete'), 'danger'],
                        ] as const)
                          .filter(([to]) => to !== v.verification_status)
                          .map(([to, label, tone]) => (
                            <form key={to} action={changeValueStatus}>
                              {hidden}
                              <input type="hidden" name="id" value={v.id} />
                              <input type="hidden" name="to" value={to} />
                              <SubmitButton tone={tone}>{label}</SubmitButton>
                            </form>
                          ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title={t('form.addValue')}>
        <p className="mb-3 text-sm text-fg-muted">{t('form.valuesHelp')}</p>
        {!sources.data?.length && <div className="mb-3"><Notice>{t('form.noSources')}</Notice></div>}
        <form action={addPropertyValue} className="grid gap-3 sm:grid-cols-3">
          {hidden}
          <input type="hidden" name="polymer_id" value={p.id} />
          <Field label={t('form.property')}>
            <select name="property_id" required className={inputCls}>
              {defs.data?.map((d) => <option key={d.id} value={d.id}>{tr(d.property_definition_translations)}{d.si_unit ? ` (${d.si_unit})` : ''}</option>)}
            </select>
          </Field>
          <Field label={t('form.scope')}>
            <select name="grade_id" className={inputCls}>
              <option value="">{t('form.generic')}</option>
              {grades.data?.map((g) => <option key={g.id} value={g.id}>{t('form.grade')}: {g.manufacturer} {g.grade_code}</option>)}
            </select>
          </Field>
          <Field label={t('form.unit')}><input name="unit" className={inputCls} /></Field>
          <Field label={t('form.valueMin')}><input name="value_min" inputMode="decimal" className={inputCls} /></Field>
          <Field label={t('form.valueTypical')}><input name="value_typical" inputMode="decimal" className={inputCls} /></Field>
          <Field label={t('form.valueMax')}><input name="value_max" inputMode="decimal" className={inputCls} /></Field>
          <Field label={t('form.valueText')}><input name="value_text" className={inputCls} /></Field>
          <Field label={t('form.testTemperature')}><input name="test_temperature_c" inputMode="decimal" className={inputCls} /></Field>
          <Field label={t('form.testConditions')}><input name="test_conditions" className={inputCls} /></Field>
          <Field label={t('form.conditioning')}><input name="specimen_conditioning" className={inputCls} /></Field>
          <Field label={t('form.standard')}>
            <select name="test_standard_id" className={inputCls}>
              <option value="">{t('form.none')}</option>
              {standards.data?.map((s) => <option key={s.id} value={s.id}>{s.body} {s.designation}</option>)}
            </select>
          </Field>
          <Field label={t('form.methodNote')}><input name="test_method_note" className={inputCls} /></Field>
          <Field label={t('form.source')}>
            <select name="source_id" className={inputCls}>
              <option value="">{t('form.none')}</option>
              {sources.data?.map((s) => <option key={s.id} value={s.id}>{s.title}{s.publication_year ? ` (${s.publication_year})` : ''}</option>)}
            </select>
          </Field>
          <Field label={t('form.locator')}><input name="source_locator" className={inputCls} /></Field>
          <div className="sm:col-span-3"><SubmitButton>{t('form.addValue')}</SubmitButton></div>
        </form>
      </Panel>
    </div>
  );
}
