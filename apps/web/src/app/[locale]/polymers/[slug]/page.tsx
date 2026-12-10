import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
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
import { Plaque } from '@/components/polymers/Plaque';
import { pageMeta } from '@/lib/seo';
import { UnitNote, Val } from '@/components/units/Val';
import { UnitToggle } from '@/components/units/UnitToggle';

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

  const gradeName = new Map(grades.map((g) => [g.id, `${g.grade_code} (${g.manufacturer})`]));
  // Properties grouped by type (mechanical, thermal, ...), several values of one property kept together.
  const groups = GROUP_ORDER.map((group) => {
    const rows = properties.filter((p) => p.group === group);
    const byKey = new Map<string, PropertyValue[]>();
    for (const p of rows) byKey.set(p.key, [...(byKey.get(p.key) ?? []), p]);
    return { group, items: [...byKey.values()] };
  }).filter((g) => g.items.length > 0);

  const related = overview
    ? [
        { label: tx('processes'), items: overview.processes.map((s) => ({ href: `/processes/${s}`, text: getProcess(s) ? pick(getProcess(s)!.name, locale) : s })) },
        { label: tadd('forPolymer'), items: additivesForPolymer(slug).map((a) => ({ href: `/additives/${a.slug}`, text: pick(a.name, locale) })) },
        ...(recycled ? [{ label: trec('forPolymer'), items: [{ href: `/recycling/${recycled.slug}`, text: pick(recycled.name, locale) }] }] : []),
      ].filter((r) => r.items.length > 0)
    : [];
  const toc = [
    ...(overview ? [{ id: 'overview', label: tx('overview') }] : []),
    { id: 'properties', label: t('properties') },
    { id: 'grades', label: t('grades') },
    ...(related.length ? [{ id: 'related', label: t('related') }] : []),
  ];
  const morph = polymer.morphology !== 'not_applicable' ? t(`morphologyValues.${polymer.morphology}` as 'morphologyValues.amorphous') : null;

  return (
    <article>
      <nav aria-label="breadcrumb" className="text-sm text-fg-muted">
        <Link href="/polymers" className="hover:text-primary hover:underline">{t('title')}</Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-fg">{polymer.abbreviation}</span>
      </nav>
      {polymer.is_demo && <div className="mt-4"><Notice tone="info">{tc('demoBanner')}</Notice></div>}

      <header className="mt-6 grid gap-6 border-b border-fg/80 pb-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end">
        <Plaque abbreviation={polymer.abbreviation} structureClass={polymer.structure_class} size="lg" />
        <div>
          <h1 className="font-display text-[2.2rem] font-bold leading-[1.05] text-fg sm:text-5xl">{translation?.name}</h1>
          <p className="mt-2 text-fg-muted">
            {polymer.abbreviation}, {t(`structureClass.${polymer.structure_class}` as 'structureClass.thermoplastic').toLocaleLowerCase(locale)}
            {morph && <>, {morph.toLocaleLowerCase(locale)}</>}
          </p>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14">
        <div className="min-w-0 space-y-12">
          {(translation?.summary || overview) && (
            <p className="max-w-[62ch] text-lg leading-relaxed text-fg sm:text-xl">{translation?.summary ?? (overview && pick(overview.summary, locale))}</p>
          )}

          <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
            {[
              [t('family'), polymer.polymer_family ?? tc('noVerifiedData')],
              [t('class'), t(`structureClass.${polymer.structure_class}` as 'structureClass.thermoplastic')],
              [t('sourcedValues'), String(properties.length)],
              [t('gradeCount'), String(grades.length)],
            ].map(([k, v], i) => (
              <div key={k} className={`py-3.5 ${i % 2 ? 'pl-4' : 'pr-4'} sm:px-4 sm:first:pl-0 ${i > 0 ? 'sm:border-l sm:border-border' : ''} ${i >= 2 ? 'border-t border-border sm:border-t-0' : ''}`}>
                <dt className="text-[13px] text-fg-muted">{k}</dt>
                <dd className="mt-0.5 font-medium text-fg tnum">{v}</dd>
              </div>
            ))}
          </dl>

          {overview && (
            <section id="overview" aria-labelledby="overview-h" className="scroll-mt-24 space-y-5">
              <h2 id="overview-h" className="font-display text-2xl font-bold text-fg">{tx('overview')}</h2>
              {overview.review === 'draft' && <DraftNote />}
              <div className="grid gap-8 md:grid-cols-3">
                {([['strengths', overview.strengths, 'bg-success'], ['limitations', overview.limitations, 'bg-warning'], ['applications', overview.applications, 'bg-primary']] as const).map(([key, list, tone]) => (
                  <div key={key}>
                    <h3 className="flex items-center gap-2 border-b border-border pb-2 font-semibold text-fg">
                      <span aria-hidden className={`size-2 rounded-full ${tone}`} />
                      {tx(key)}
                    </h3>
                    <ul className="mt-3 space-y-2 text-[15px] leading-snug text-fg">
                      {pick(list, locale).map((x) => <li key={x}>{x}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section id="properties" aria-labelledby="props-h" className="scroll-mt-24 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="props-h" className="font-display text-2xl font-bold text-fg">{t('properties')}</h2>
                {properties.length > 0 && <p className="mt-1 max-w-[60ch] text-sm text-fg-muted">{t('sheetNote')}</p>}
              </div>
              {properties.length > 0 && <UnitToggle />}
            </div>
            <UnitNote />
            {properties.length === 0 ? (
              <p className="border-y border-border py-6 text-sm text-fg-muted">{tc('noVerifiedData')}</p>
            ) : (
              groups.map((g) => (
                <div key={g.group}>
                  <h3 className="border-b border-fg/80 pb-2 font-display text-lg font-bold text-fg">{tcmp(`groups.${g.group}` as 'groups.mechanical')}</h3>
                  <dl>
                    {g.items.map((vals) => (
                      <div key={vals[0]!.key} className="grid gap-x-6 gap-y-2 border-b border-border py-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
                        <dt className="text-[15px] font-medium text-fg">{vals[0]!.name}</dt>
                        <dd>
                          <ul className="space-y-3">
                            {vals.map((p) => {
                              const cond = [p.standard && `${p.standard.body} ${p.standard.designation}`, p.test_conditions, p.specimen_conditioning, p.test_method_note].filter(Boolean).join(', ');
                              return (
                                <li key={p.id} className="grid gap-x-5 gap-y-1 sm:grid-cols-[9rem_minmax(0,1fr)]">
                                  <div className="tnum font-display text-xl font-bold leading-tight text-fg">
                                    <Val value={p} unit={p.unit} locale={locale} unitClassName="ml-0.5 font-sans text-sm font-normal text-fg-muted" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-sm font-medium text-fg">{p.grade_id ? gradeName.get(p.grade_id) ?? t('grade') : t('generic')}</div>
                                    {cond && <div className="mt-0.5 text-[13px] leading-snug text-fg-muted">{cond}</div>}
                                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                                      <ProvenanceBadge status={p.verification_status} generic={p.is_generic} />
                                      {p.source && (p.source.url ? (
                                        <a href={p.source.url} target="_blank" rel="noopener noreferrer" title={p.source_locator ?? undefined} className="text-xs font-medium text-primary underline decoration-primary/30 underline-offset-2 hover:decoration-primary">{t('source')}</a>
                                      ) : (
                                        <span className="text-xs text-fg-muted" title={p.source_locator ?? undefined}>{p.source.title}</span>
                                      ))}
                                    </div>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))
            )}
          </section>

          <section id="grades" aria-labelledby="grades-h" className="scroll-mt-24">
            <h2 id="grades-h" className="font-display text-2xl font-bold text-fg">{t('grades')}</h2>
            {grades.length === 0 ? (
              <p className="mt-4 border-y border-border py-6 text-sm text-fg-muted">{t('noGrades')}</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-fg/80 text-fg-muted">
                      <th scope="col" className="py-2 pr-4 font-medium">{t('manufacturer')}</th>
                      <th scope="col" className="py-2 pr-4 font-medium">{t('gradeCode')}</th>
                      <th scope="col" className="py-2 font-medium">{t('description')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map((g) => (
                      <tr key={g.id} className="border-b border-border">
                        <td className="py-3 pr-4 text-fg">{g.manufacturer}</td>
                        <td className="py-3 pr-4 font-medium text-fg">{g.grade_code}</td>
                        <td className="py-3 text-fg-muted">{g.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {related.length > 0 && (
            <section id="related" aria-labelledby="related-h" className="scroll-mt-24 space-y-5">
              <h2 id="related-h" className="font-display text-2xl font-bold text-fg">{t('related')}</h2>
              {related.map((r) => <ChipLinks key={r.label} label={r.label} items={r.items} />)}
            </section>
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <nav aria-label={t('onThisPage')}>
              <p className="text-sm font-semibold text-fg">{t('onThisPage')}</p>
              <ul className="mt-2 border-l border-border text-sm">
                {toc.map((x) => (
                  <li key={x.id}><a href={`#${x.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-3 text-fg-muted hover:border-fg hover:text-fg">{x.label}</a></li>
                ))}
              </ul>
            </nav>
            <Link href={{ pathname: '/compare', query: { p: polymer.slug } }} className="block rounded-md border border-fg px-3 py-2 text-center text-sm font-semibold text-fg hover:bg-fg hover:text-bg">
              {tcmp('compareWith')}
            </Link>
          </div>
        </aside>
      </div>
      <Link href={{ pathname: '/compare', query: { p: polymer.slug } }} className="mt-10 block rounded-md border border-fg px-3 py-2.5 text-center text-sm font-semibold text-fg lg:hidden">
        {tcmp('compareWith')}
      </Link>
    </article>
  );
}
