import { notFound } from 'next/navigation';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPolymerDetail, type PropertyValue } from '@/lib/content/polymers';
import { Notice } from '@/components/content/Notice';
import { ProvenanceBadge } from '@/components/content/ProvenanceBadge';

export const revalidate = 3600;

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const res = await getPolymerDetail(slug, locale);
  if (res.status === 'ok' && res.data) return { title: `${res.data.translation?.name ?? ''} (${res.data.polymer.abbreviation})` };
  return {};
}

export default async function PolymerPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('polymers');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const res = await getPolymerDetail(slug, locale);

  if (res.status === 'not_configured') return <Notice tone="info">{tc('backendNotConfigured')}</Notice>;
  if (res.status === 'error') return <Notice tone="danger">{res.message}</Notice>;
  if (!res.data) notFound();
  const { polymer, translation, properties, grades } = res.data;

  const num = (n: number) => format.number(n, { maximumSignificantDigits: 6 });
  const valueText = (p: PropertyValue) => {
    if (p.value_text) return p.value_text;
    if (p.value_min !== null && p.value_max !== null) return `${num(p.value_min)} – ${num(p.value_max)}`;
    if (p.value_typical !== null) return num(p.value_typical);
    if (p.value_min !== null) return `≥ ${num(p.value_min)}`;
    if (p.value_max !== null) return `≤ ${num(p.value_max)}`;
    return '';
  };

  return (
    <article className="space-y-6">
      <Link href="/polymers" className="text-sm text-primary hover:underline">
        ← {t('title')}
      </Link>
      {polymer.is_demo && <Notice>{tc('demoBanner')}</Notice>}
      <header>
        <h1 className="text-3xl font-semibold text-fg">
          {translation?.name} <span className="text-fg-muted">({polymer.abbreviation})</span>
        </h1>
        {translation?.summary && <p className="mt-2 max-w-3xl text-fg-muted">{translation.summary}</p>}
      </header>

      <dl className="grid gap-3 rounded-md border border-border bg-surface p-4 sm:grid-cols-3">
        <div><dt className="text-xs uppercase text-fg-muted">{t('family')}</dt><dd className="mt-0.5">{polymer.polymer_family ?? tc('noVerifiedData')}</dd></div>
        <div><dt className="text-xs uppercase text-fg-muted">{t('class')}</dt><dd className="mt-0.5">{t(`structureClass.${polymer.structure_class}` as 'structureClass.thermoplastic')}</dd></div>
        <div><dt className="text-xs uppercase text-fg-muted">{t('morphology')}</dt><dd className="mt-0.5">{t(`morphologyValues.${polymer.morphology}` as 'morphologyValues.amorphous')}</dd></div>
      </dl>

      <section>
        <h2 className="mb-2 text-lg font-semibold">{t('properties')}</h2>
        {properties.length === 0 ? (
          <p className="rounded-md border border-dashed border-border bg-surface p-4 text-sm text-fg-muted">{tc('noVerifiedData')}</p>
        ) : (
          <div className="overflow-x-auto rounded-md border border-border bg-surface">
            <table className="w-full text-sm">
              <thead className="bg-surface-muted text-left text-fg-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">{t('name')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('value')}</th>
                  <th className="px-3 py-2 font-medium">{t('conditions')}</th>
                  <th className="px-3 py-2 font-medium">{t('source')}</th>
                  <th className="px-3 py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {properties.map((p) => (
                  <tr key={p.id} className="border-t border-border align-top">
                    <td className="px-3 py-2">{p.name}</td>
                    <td className="tnum px-3 py-2 text-right">{valueText(p)} {p.unit}</td>
                    <td className="px-3 py-2 text-fg-muted">
                      {[p.standard && `${p.standard.body} ${p.standard.designation}`, p.test_method_note, p.test_temperature_c !== null && `${num(p.test_temperature_c)} °C`, p.test_conditions, p.specimen_conditioning].filter(Boolean).join(' · ')}
                    </td>
                    <td className="px-3 py-2 text-fg-muted">
                      {p.source ? (p.source.url ? <a href={p.source.url} className="text-primary hover:underline" rel="noopener noreferrer" target="_blank">{p.source.title}</a> : p.source.title) : '—'}
                      {p.source_locator && <span> ({p.source_locator})</span>}
                    </td>
                    <td className="px-3 py-2"><ProvenanceBadge status={p.verification_status} generic={p.is_generic} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">{t('grades')}</h2>
        {grades.length === 0 ? (
          <p className="text-sm text-fg-muted">{t('noGrades')}</p>
        ) : (
          <ul className="list-inside list-disc text-sm">
            {grades.map((g) => (
              <li key={g.id}>{g.manufacturer} — {g.trade_name ?? ''} {g.grade_code}</li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
