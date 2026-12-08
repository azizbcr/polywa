import { notFound } from 'next/navigation';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPolymerDetail, type PropertyValue } from '@/lib/content/polymers';
import { Notice } from '@/components/content/Notice';
import { ProvenanceBadge } from '@/components/content/ProvenanceBadge';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { additivesForPolymer, getPolymerOverview, getProcess, recyclingForPolymer } from '@polywa/content';
import { pick } from '@/lib/content/locale';
import { CLASS_COLOR } from '@/components/polymers/classes';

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
  const tx = await getTranslations('polymersExtra');
  const tcmp = await getTranslations('compare');
  const overview = getPolymerOverview(slug);
  const tadd = await getTranslations('additives');
  const trec = await getTranslations('recycling');
  const recycled = recyclingForPolymer(slug);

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
      <header className="flex items-start gap-4">
        <span
          aria-hidden
          className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border bg-surface font-display text-2xl font-semibold text-fg"
          style={{ ['--cls' as string]: CLASS_COLOR[polymer.structure_class] ?? 'var(--pw-border)' }}
        >
          <span className="absolute inset-x-0 top-0 h-1.5 bg-[var(--cls)]" />
          {polymer.abbreviation}
        </span>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg lg:text-4xl">{translation?.name}</h1>
          <p className="mt-1 text-fg-muted">{polymer.abbreviation} · {t(`structureClass.${polymer.structure_class}` as 'structureClass.thermoplastic')}</p>
          <Link href={{ pathname: '/compare', query: { p: polymer.slug } }} className="mt-2 inline-block text-sm text-primary hover:underline">
            {tcmp('compareWith')} →
          </Link>
          {(translation?.summary || overview) && <p className="mt-3 max-w-3xl text-lg text-fg">{translation?.summary ?? (overview && pick(overview.summary, locale))}</p>}
        </div>
      </header>

      <dl className="grid gap-3 rounded-md border border-border bg-surface p-4 sm:grid-cols-3">
        <div><dt className="text-sm text-fg-muted">{t('family')}</dt><dd className="mt-0.5">{polymer.polymer_family ?? tc('noVerifiedData')}</dd></div>
        <div><dt className="text-sm text-fg-muted">{t('class')}</dt><dd className="mt-0.5">{t(`structureClass.${polymer.structure_class}` as 'structureClass.thermoplastic')}</dd></div>
        <div><dt className="text-sm text-fg-muted">{t('morphology')}</dt><dd className="mt-0.5">{t(`morphologyValues.${polymer.morphology}` as 'morphologyValues.amorphous')}</dd></div>
      </dl>

      {overview && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold">{tx('overview')}</h2>
          {overview.review === 'draft' && <DraftNote />}
          <div className="grid gap-6 md:grid-cols-3">
            {([['strengths', overview.strengths, 'text-success', '+'], ['limitations', overview.limitations, 'text-warning', '−'], ['applications', overview.applications, 'text-primary', '•']] as const).map(([key, list, tone, mark]) => (
              <div key={key}>
                <h3 className="mb-2 font-semibold text-fg">{tx(key)}</h3>
                <ul className="space-y-1.5 text-sm">
                  {pick(list, locale).map((s) => <li key={s} className="flex gap-2"><span aria-hidden className={`${tone} w-3 shrink-0 font-semibold`}>{mark}</span>{s}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <ChipLinks label={tx('processes')} items={overview.processes.map((s) => ({ href: `/processes/${s}`, text: getProcess(s) ? pick(getProcess(s)!.name, locale) : s }))} />
          <ChipLinks label={tadd('forPolymer')} items={additivesForPolymer(slug).map((a) => ({ href: `/additives/${a.slug}`, text: pick(a.name, locale) }))} />
          {recycled && <ChipLinks label={trec('forPolymer')} items={[{ href: `/recycling/${recycled.slug}`, text: pick(recycled.name, locale) }]} />}
        </section>
      )}

      <section>
        <h2 className="mb-2 font-display text-xl font-semibold">{t('properties')}</h2>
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
        <h2 className="mb-2 font-display text-xl font-semibold">{t('grades')}</h2>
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
