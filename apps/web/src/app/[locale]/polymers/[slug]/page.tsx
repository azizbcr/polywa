import { notFound } from 'next/navigation';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPolymerDetail, type PropertyValue } from '@/lib/content/polymers';
import { Notice } from '@/components/content/Notice';
import { ProvenanceBadge } from '@/components/content/ProvenanceBadge';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { POLYMER_INDEX, additivesForPolymer, getPolymerOverview, getProcess, recyclingForPolymer } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { GROUP_ORDER } from '@/lib/compare/compare';
import { pick } from '@/lib/content/locale';
import { CLASS_COLOR } from '@/components/polymers/classes';
import { pageMeta } from '@/lib/seo';

export const revalidate = 3600;

// Pre-build every material page so a tap opens it at once; data refreshes hourly (revalidate).
export function generateStaticParams() {
  return routing.locales.flatMap((locale) => POLYMER_INDEX.map((p) => ({ locale, slug: p.slug })));
}

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  // Static identity + overview: metadata never depends on the database being reachable.
  const p = POLYMER_INDEX.find((x) => x.slug === slug);
  if (!p) return {};
  const ov = getPolymerOverview(slug);
  return pageMeta(locale, `/polymers/${slug}`, { title: `${pick(p.name, locale)} (${p.abbreviation})`, description: ov ? pick(ov.summary, locale) : undefined });
}

export default async function PolymerPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('polymers');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const res = await getPolymerDetail(slug, locale);

  if (res.status === 'not_configured') return <Notice tone="info">{tc('backendNotConfigured')}</Notice>;
  // Throw instead of rendering the error: a rendered error page would be cached for an hour (ISR),
  // while a throw keeps the last good page and retries on the next request.
  if (res.status === 'error') throw new Error(res.message);
  if (!res.data) notFound();
  const { polymer, translation, properties, grades } = res.data;
  const tx = await getTranslations('polymersExtra');
  const tcmp = await getTranslations('compare');
  const overview = getPolymerOverview(slug);
  const tadd = await getTranslations('additives');
  const trec = await getTranslations('recycling');
  const recycled = recyclingForPolymer(slug);

  const num = (n: number) => format.number(n, Math.abs(n) >= 1e6 ? { notation: 'scientific', maximumSignificantDigits: 3 } : { maximumSignificantDigits: 6 });
  const gradeName = new Map(grades.map((g) => [g.id, `${g.grade_code} (${g.manufacturer})`]));
  // Properties grouped by type (mechanical, thermal, ...), several values of one property kept together.
  const groups = GROUP_ORDER.map((group) => {
    const rows = properties.filter((p) => p.group === group);
    const byKey = new Map<string, PropertyValue[]>();
    for (const p of rows) byKey.set(p.key, [...(byKey.get(p.key) ?? []), p]);
    return { group, items: [...byKey.values()] };
  }).filter((g) => g.items.length > 0);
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
          className="relative flex size-16 shrink-0 sm:size-20 items-center justify-center overflow-hidden rounded-sm border border-border bg-surface font-display text-2xl font-semibold text-fg"
          style={{ ['--cls' as string]: CLASS_COLOR[polymer.structure_class] ?? 'var(--pw-border)' }}
        >
          <span className="absolute inset-x-0 top-0 h-1.5 bg-[var(--cls)]" />
          {polymer.abbreviation}
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl tracking-tight text-fg lg:text-4xl">{translation?.name}</h1>
          <p className="mt-1 text-fg-muted">{polymer.abbreviation} · {t(`structureClass.${polymer.structure_class}` as 'structureClass.thermoplastic')}</p>
          <Link href={{ pathname: '/compare', query: { p: polymer.slug } }} className="mt-2 inline-block text-sm text-primary hover:underline">
            {tcmp('compareWith')} →
          </Link>
        </div>
      </header>
      {(translation?.summary || overview) && <p className="max-w-3xl text-lg text-fg">{translation?.summary ?? (overview && pick(overview.summary, locale))}</p>}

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

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold">{t('properties')}</h2>
        {properties.length === 0 ? (
          <p className="rounded-md border border-dashed border-border bg-surface p-4 text-sm text-fg-muted">{tc('noVerifiedData')}</p>
        ) : (
          groups.map((g) => (
            <div key={g.group}>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-fg-muted">{tcmp(`groups.${g.group}` as 'groups.mechanical')}</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((vals) => (
                  <div key={vals[0]!.key} className="rounded-md border border-border bg-surface p-3.5">
                    <div className="text-sm text-fg-muted">{vals[0]!.name}</div>
                    <ul className="mt-1 space-y-2.5">
                      {vals.map((p) => {
                        const cond = [p.standard && `${p.standard.body} ${p.standard.designation}`, p.test_conditions, p.specimen_conditioning, p.test_method_note].filter(Boolean).join(' · ');
                        return (
                          <li key={p.id}>
                            <div className="tnum font-display text-xl font-semibold text-fg">
                              {valueText(p)} {p.unit && <span className="text-base font-normal text-fg-muted">{p.unit}</span>}
                            </div>
                            <div className="text-xs font-medium text-fg">{p.grade_id ? gradeName.get(p.grade_id) ?? t('grade') : t('generic')}</div>
                            {cond && <div className="mt-0.5 text-xs leading-snug text-fg-muted">{cond}</div>}
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                              <ProvenanceBadge status={p.verification_status} generic={p.is_generic} />
                              {p.source && (p.source.url ? (
                                <a href={p.source.url} target="_blank" rel="noopener noreferrer" title={p.source_locator ?? undefined} className="text-xs text-primary hover:underline">{t('source')} ↗</a>
                              ) : (
                                <span className="text-xs text-fg-muted" title={p.source_locator ?? undefined}>{p.source.title}</span>
                              ))}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </section>

      <section>
        <h2 className="mb-2 font-display text-xl font-semibold">{t('grades')}</h2>
        {grades.length === 0 ? (
          <p className="text-sm text-fg-muted">{t('noGrades')}</p>
        ) : (
          <ul className="list-inside list-disc text-sm">
            {grades.map((g) => (
              <li key={g.id}>{g.manufacturer} — {g.grade_code}{g.description && <span className="text-fg-muted"> · {g.description}</span>}</li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
