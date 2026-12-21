import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPolymerDetail, type PropertyValue } from '@/lib/content/polymers';
import { Notice } from '@/components/content/Notice';
import { ProvenanceBadge } from '@/components/content/ProvenanceBadge';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
<<<<<<< HEAD
import { FAMILY_PHOTOS, POLYMER_INDEX, PROCESS_DEFECTS, additivesForPolymer, getMarket, getPolymerOverview, getPolymerProcessing, getProcess, getProcessingData, polymerInProcesses, polymerInScenes, recyclingForPolymer, tradeNamesFor } from '@polywa/content';
=======
import { FAMILY_PHOTOS, POLYMER_INDEX, PROCESS_DEFECTS, additivesForPolymer, getMarket, getPolymerOverview, getPolymerProcessing, getProcess, polymerInProcesses, polymerInScenes, recyclingForPolymer, RESISTANCE_POLYMERS, tradeNamesFor } from '@polywa/content';
>>>>>>> origin/main
import { TermText } from '@/components/content/TermText';
import { MorphologyViz, type MorphKind } from '@/components/polymers/MorphologyViz';
import { routing } from '@/i18n/routing';
import { GROUP_ORDER } from '@/lib/compare/compare';
import { pick } from '@/lib/content/locale';
import { ProcessingTable } from '@/components/polymers/ProcessingTable';
import { Plaque } from '@/components/polymers/Plaque';
import { pageMeta } from '@/lib/seo';
import { UnitNote, Val } from '@/components/units/Val';
import { UnitToggle } from '@/components/units/UnitToggle';
import { RadarChart } from '@/components/compare/RadarChart';
import { getPolymerProfile } from '@/lib/content/profile';
import { profileAxes } from '@/lib/content/profile-core';
import { heroImg } from '@/lib/photo';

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
  const brands = tradeNamesFor(slug);
  const tx = await getTranslations('polymersExtra');
  const tcmp = await getTranslations('compare');
  const tp = await getTranslations('processes');
  const overview = getPolymerOverview(slug);
  const tadd = await getTranslations('additives');
  const trec = await getTranslations('recycling');
  const ts = await getTranslations('sections');
  const recycled = recyclingForPolymer(slug);
  const loc = locale === 'tr' ? 'tr' : 'en';
  const entry = POLYMER_INDEX.find((x) => x.slug === slug);
  const processing = getPolymerProcessing(slug);
  const values = getProcessingData(slug);
  const scenes = polymerInScenes(slug);
  const made = polymerInProcesses(slug);
  const profile = await getPolymerProfile(slug, locale);
  const nf = new Intl.NumberFormat(locale, { maximumSignificantDigits: 4 });
  const fmt = (n: number) => nf.format(n);

  // Glossary terms become small popovers; each term is linked once per section.
  const termLabels = { open: tp('defect.termOpen'), close: tp('defect.termClose') };
  const seenBy: Record<string, Set<string>> = {};
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={(seenBy[id.split('-')[0]!] ??= new Set([slug]))} idPrefix={id} labels={termLabels} />;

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
        ...(RESISTANCE_POLYMERS.includes(slug) ? [{ label: ts('items.chemicalResistance.title'), items: [{ href: `/chemical-resistance?p=${slug}`, text: `${polymer.abbreviation} · ${ts('items.chemicalResistance.title')}` }] }] : []),
        ...(recycled ? [{ label: trec('forPolymer'), items: [{ href: `/recycling/${recycled.slug}`, text: pick(recycled.name, locale) }] }] : []),
      ].filter((r) => r.items.length > 0)
    : [];

  const sc = polymer.structure_class as string;
  const kind: MorphKind | null =
    sc === 'thermoset' ? 'thermoset'
    : sc === 'elastomer' ? 'elastomer'
    : sc === 'thermoplastic_elastomer' ? 'tpe'
    : polymer.morphology === 'semi_crystalline' ? 'semi'
    : polymer.morphology === 'amorphous' ? 'amorph'
    : null;
  const stretchy = kind === 'elastomer' || kind === 'tpe';

  const toc = [
    ...(overview ? [{ id: 'overview', label: tx('overview') }] : []),
    ...(values ? [{ id: 'values', label: t('sheet.title') }] : []),
    ...(kind ? [{ id: 'inside', label: t('morph.title') }] : []),
    ...(scenes.length ? [{ id: 'where', label: t('deep.whereUsed') }] : []),
    ...(made.length ? [{ id: 'made', label: t('deep.processedBy') }] : []),
    ...(processing ? [{ id: 'processing', label: t('deep.processing') }] : []),
    ...(profile.length ? [{ id: 'profile', label: t('profile.title') }] : []),
    { id: 'properties', label: t('properties') },
    { id: 'grades', label: t('grades') },
    ...(related.length ? [{ id: 'related', label: t('related') }] : []),
  ];
  const morph = polymer.morphology !== 'not_applicable' ? t(`morphologyValues.${polymer.morphology}` as 'morphologyValues.amorphous') : null;
  const heading = 'font-display text-section font-bold text-fg';
  const summary = translation?.summary ?? (overview && pick(overview.summary, locale));
  const dryTone = { must: 'border-[#FF7A3C] text-[#FF9A62]', recommended: 'border-[#F0A030] text-[#F5B544]', 'usually-not': 'border-[#34D399] text-[#34D399]' } as const;

  return (
    <article className="handoff space-y-16">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(FAMILY_PHOTOS[entry?.category ?? ''] ?? 'granules')} alt="" className="kb absolute inset-0 size-full object-cover opacity-40" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(95deg,rgb(22_25_29/0.97)_35%,rgb(22_25_29/0.62))]" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-16">
          <nav aria-label="breadcrumb" className="text-sm">
            <Link href="/polymers" className="text-teal hover:underline">← {t('title')}</Link>
          </nav>
          {polymer.is_demo && <div className="mt-4 max-w-xl"><Notice tone="info">{tc('demoBanner')}</Notice></div>}
          <div className="mt-6 flex flex-wrap items-end gap-5">
            <Plaque abbreviation={polymer.abbreviation} structureClass={polymer.structure_class} size="lg" />
            <div className="min-w-0">
              <h1 className="font-display text-title font-bold">{translation?.name}</h1>
              <p className="mt-2 text-white/70">
                {polymer.abbreviation}, {t(`structureClass.${polymer.structure_class}` as 'structureClass.thermoplastic').toLocaleLowerCase(locale)}
                {morph && <>, {morph.toLocaleLowerCase(locale)}</>}
              </p>
            </div>
          </div>
          {summary && <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-[#C9D3DF]">{tt(summary, 'h-sum')}</p>}
          <ul className="mt-6 flex flex-wrap gap-2 text-sm">
            {polymer.polymer_family && <li className="rounded-sm border border-white/15 bg-white/[0.04] px-3 py-1 text-white/80">{t('family')}: {polymer.polymer_family}</li>}
            {processing && <li className={`rounded-sm border bg-white/[0.04] px-3 py-1 ${dryTone[processing.drying]}`}>{t(`deep.dryingNeed.${processing.drying}` as 'deep.dryingNeed.must')}</li>}
            <li className="rounded-sm border border-white/15 bg-white/[0.04] px-3 py-1 text-white/80">{t('sourcedValues')}: <span className="tnum">{properties.length}</span></li>
            <li className="rounded-sm border border-white/15 bg-white/[0.04] px-3 py-1 text-white/80">{t('gradeCount')}: <span className="tnum">{grades.length}</span></li>
          </ul>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <nav aria-label={t('onThisPage')} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {toc.map((x) => (
                <a key={x.id} href={`#${x.id}`} className="text-white/60 hover:text-teal">{x.label}</a>
              ))}
            </nav>
            <Link href={{ pathname: '/compare', query: { p: polymer.slug } }} className="rounded-md bg-teal px-3.5 py-2 text-sm font-semibold text-[#06111F] hover:bg-white">
              {tcmp('compareWith')}
            </Link>
          </div>
        </div>
      </header>

      {overview && (
        <section id="overview" aria-labelledby="overview-h" className="scroll-mt-24 space-y-5">
          <h2 id="overview-h" className={heading}>{tx('overview')}</h2>
          <DraftNote review={overview.review} />
          <div className="grid gap-4 md:grid-cols-3">
            {([['strengths', overview.strengths, 'bg-[#047857]'], ['limitations', overview.limitations, 'bg-[#B45309]'], ['applications', overview.applications, 'bg-[#2F5D7C]']] as const).map(([key, list, tone]) => (
              <div key={key} className="rounded-md border border-border bg-surface p-5">
                <span aria-hidden className={`block h-1 w-8 ${tone}`} />
                <h3 className="mt-3 font-display text-lg font-bold text-fg">{tx(key)}</h3>
                <ul className="mt-3 space-y-2 text-base leading-snug text-fg">
                  {pick(list, locale).map((x, i) => <li key={x}>{tt(x, `o${key}-${i}`)}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {values && <ProcessingTable data={values} locale={locale} />}

      {kind && (
        <section id="inside" className="scroll-mt-24">
          <MorphologyViz
            kind={kind}
            labels={{
              title: t('morph.title'),
              lead: t('morph.lead'),
              a: stretchy ? t('morph.relaxed') : t('morph.cold'),
              b: stretchy ? t('morph.stretched') : t('morph.hot'),
              captionA: t(`morph.${kind}.cold` as 'morph.semi.cold'),
              captionB: t(`morph.${kind}.hot` as 'morph.semi.hot'),
              follow: t('morph.follow'),
              slider: stretchy ? t('morph.strain') : t('morph.temperature'),
              phases: kind === 'semi' || kind === 'amorph' ? ([t(`morph.phase.${kind}.below` as 'morph.phase.semi.below'), t(`morph.phase.${kind}.band` as 'morph.phase.semi.band'), t(`morph.phase.${kind}.above` as 'morph.phase.semi.above')] as [string, string, string]) : undefined,
            }}
          />
        </section>
      )}

      {scenes.length > 0 && (
        <section id="where" className="scroll-mt-24 space-y-5">
          <div className="max-w-3xl">
            <h2 className={heading}>{t('deep.whereUsed')}</h2>
            <p className="mt-2 text-fg-muted">{t('deep.whereUsedLead')}</p>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {[...new Set(scenes.map((x) => x.market))].map((market) => {
              const m = getMarket(market);
              const items = scenes.filter((x) => x.market === market);
              return (
                <li key={market} className="rounded-xl border border-border bg-surface p-4">
                  <Link href={`/markets/${market}`} className="font-display text-lg font-bold text-fg hover:text-teal">
                    {m ? pick(m.name, locale) : market}
                  </Link>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {items.map((x) => (
                      <li key={x.key}>
                        <Link href={`/markets/${market}#p-${x.key}`} title={x.why[loc]} className="inline-block rounded-sm border border-border px-3 py-1 text-sm text-fg hover:border-teal hover:text-teal">
                          {x.name[loc]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {made.length > 0 && (
        <section id="made" className="scroll-mt-24 space-y-5">
          <div className="max-w-3xl">
            <h2 className={heading}>{t('deep.processedBy')}</h2>
            <p className="mt-2 text-fg-muted">{t('deep.processedByLead')}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {made.map((x) => (
              <li key={`${x.process}-${x.key}`}>
                <Link href={`/processes/${x.process}#products`} className="group block h-full rounded-xl border border-border bg-surface p-4 transition hover:border-teal">
                  <p className="text-xs font-semibold text-teal">{getProcess(x.process) ? pick(getProcess(x.process)!.name, locale) : x.process}</p>
                  <p className="mt-1 font-display text-lg font-bold text-fg group-hover:text-teal">{x.name[loc]}</p>
                  <p className="mt-1.5 text-sm leading-snug text-fg-muted">{x.how[loc]}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {processing && (
        <section id="processing" className="scroll-mt-24 space-y-5">
          <h2 className={heading}>{t('deep.processing')}</h2>
          <DraftNote review={processing.review} />
          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className={`rounded-xl border-2 ${dryTone[processing.drying]} bg-surface p-5`}>
              <p className="text-xs font-semibold">{t('deep.drying')}</p>
              <p className="mt-1 font-display text-xl font-bold text-fg">{t(`deep.dryingNeed.${processing.drying}` as 'deep.dryingNeed.must')}</p>
              <p className="mt-2 text-base leading-relaxed text-fg">{tt(processing.dryingNote[loc], 'd-0')}</p>
              <p className="mt-3 text-xs text-fg-muted">{t('deep.datasheet')}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="font-display text-lg font-bold text-fg">{t('deep.tips')}</p>
              <ul className="mt-3 space-y-3">
                {processing.tips[loc].map((x, i) => (
                  <li key={x} className="flex gap-3 text-base leading-relaxed text-fg">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-teal" />
                    <span>{tt(x, `t-${i}`)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {processing.prone.length > 0 && (
            <div>
              <p className="font-display text-lg font-bold text-fg">{t('deep.prone')}</p>
              <p className="mt-1 text-sm text-fg-muted">{t('deep.proneLead')}</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {processing.prone.map((x) => {
                  const def = PROCESS_DEFECTS.find((d) => d.slug === x.defect);
                  return (
                    <li key={x.defect}>
                      <Link href={`/processes/troubleshooting/${x.defect}`} className="group block h-full rounded-xl border border-[#F0A030]/30 bg-[#F0A030]/[0.06] p-4 transition hover:border-[#F0A030]">
                        <p className="font-semibold text-fg group-hover:text-[#F5B544]">{def ? pick(def.name, locale) : x.defect}</p>
                        <p className="mt-1 text-sm leading-snug text-fg-muted">{x.why[loc]}</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      )}

      {profile.length > 0 && (
        <section id="profile" aria-labelledby="profile-h" className="scroll-mt-24 space-y-5">
          <div>
            <h2 id="profile-h" className={heading}>{t('profile.title')}</h2>
            <p className="mt-1 max-w-[62ch] text-base leading-relaxed text-fg-muted">{t('profile.lead')}</p>
          </div>
          <div className="grid items-center gap-6 rounded-xl border border-border bg-surface p-5 lg:grid-cols-2">
            <div className="px-4 sm:px-8">
              <RadarChart
                axes={profileAxes(profile).map((a) => ({ ...a, name: t(`profile.axis.${a.key}` as 'profile.axis.density') }))}
                series={[polymer.abbreviation]}
                format={fmt}
                labelClassName="text-[24px] font-medium sm:text-[17px]"
              />
            </div>
            <ul className="divide-y divide-border">
              {profile.map((r) => {
                const pct = Math.round(r.position * 100);
                return (
                  <li key={r.key} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-base font-medium text-fg">{r.name}</span>
                      <span className="tnum shrink-0 font-display text-lg font-bold text-fg">
                        {fmt(r.value)}
                        {r.unit && <span className="ml-1 font-sans text-sm font-normal text-fg-muted">{r.unit}</span>}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                    <div className="mt-1.5 text-label text-fg-muted">
                      {t('profile.peers', { count: r.peers })}, {t('profile.higherThan', { pct })}
                      {r.grade && <>; {t('profile.grade', { grade: r.grade })}</>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="max-w-[56ch] text-label leading-relaxed text-fg-muted">{t('profile.note')}</p>
        </section>
      )}

      <section id="properties" aria-labelledby="props-h" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="props-h" className={heading}>{t('properties')}</h2>
            {properties.length > 0 && <p className="mt-1 max-w-[60ch] text-sm text-fg-muted">{t('sheetNote')}</p>}
          </div>
          {properties.length > 0 && <UnitToggle />}
        </div>
        <UnitNote />
        {properties.length === 0 ? (
          <p className="rounded-xl border border-border bg-surface p-5 text-sm text-fg-muted">{tc('noVerifiedData')}</p>
        ) : (
          groups.map((g) => (
            <div key={g.group} className="rounded-xl border border-border bg-surface px-5 pt-4">
              <h3 className="border-b border-border pb-2 font-display text-lg font-bold text-fg">{tcmp(`groups.${g.group}` as 'groups.mechanical')}</h3>
              <dl>
                {g.items.map((vals) => (
                  <div key={vals[0]!.key} className="grid gap-x-6 gap-y-2 border-b border-border py-4 last:border-b-0 sm:grid-cols-[13rem_minmax(0,1fr)]">
                    <dt className="text-base font-medium text-fg">{vals[0]!.name}</dt>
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
                                {cond && <div className="mt-0.5 text-label leading-snug text-fg-muted">{cond}</div>}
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
        <h2 id="grades-h" className={heading}>{t('grades')}</h2>
        {brands.length > 0 && (
          <div className="mt-4">
            <ChipLinks label={t('tradeNames')} items={brands.map((b) => ({ href: `/trade-names#${b.slug}`, text: b.name, title: b.owner }))} />
          </div>
        )}
        {grades.length === 0 ? (
          <p className="mt-4 rounded-xl border border-border bg-surface p-5 text-sm text-fg-muted">{t('noGrades')}</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-surface px-5">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-fg-muted">
                  <th scope="col" className="py-3 pr-4 font-medium">{t('manufacturer')}</th>
                  <th scope="col" className="py-3 pr-4 font-medium">{t('gradeCode')}</th>
                  <th scope="col" className="py-3 font-medium">{t('description')}</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((g) => (
                  <tr key={g.id} className="border-b border-border last:border-b-0">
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
          <h2 id="related-h" className={heading}>{t('related')}</h2>
          {related.map((r) => <ChipLinks key={r.label} label={r.label} items={r.items} />)}
        </section>
      )}
    </article>
  );
}
