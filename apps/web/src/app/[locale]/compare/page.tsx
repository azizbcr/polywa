import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPolymerDetail, listPolymers, listPropertyDefinitions } from '@/lib/content/polymers';
import { buildComparison, onlyDifferences, MIN_RADAR_AXES, MIN_SELECTION, parseSelection, radarAxes, referenceGrade, filledGradeIds, type RowStatus } from '@/lib/compare/compare';
import { Notice } from '@/components/content/Notice';
import { ProvenanceBadge } from '@/components/content/ProvenanceBadge';
import { CompareSelector } from '@/components/compare/CompareSelector';
import { RadarChart } from '@/components/compare/RadarChart';
import { SeriesKey } from '@/components/compare/series';
import { ShareButton } from '@/components/compare/ShareButton';
import { CsvButton } from '@/components/compare/CsvButton';
import { buildCompareCsv } from '@/lib/compare/csv';
import { pageMeta } from '@/lib/seo';
import { formatValue } from '@/lib/format';
import { UnitLabel, UnitNote, Val } from '@/components/units/Val';
import { UnitToggle } from '@/components/units/UnitToggle';
import { PageHero } from '@/components/layout/PageHero';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ p?: string | string[]; only?: string | string[] }> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'compare' });
  return pageMeta(locale, '/compare', { title: t('title'), description: t('subtitle') });
}

const STATUS_TONE: Record<RowStatus, string> = {
  comparable: 'border-success/40 text-success',
  no_data: 'border-border text-fg-muted',
  incomplete: 'border-border text-fg-muted',
  condition_dependent: 'border-warning/40 text-warning',
  qualitative: 'border-border text-fg-muted',
  unit_mismatch: 'border-warning/40 text-warning',
  conditions_differ: 'border-warning/40 text-warning',
  unverified: 'border-warning/40 text-warning',
};

export default async function ComparePage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { p: rawSelection, only } = await searchParams;
  const diffOnly = only === 'diff';
  const t = await getTranslations('compare');
  const tp = await getTranslations('polymers');
  const tc = await getTranslations('common');
  // Very large values (e.g. volume resistivity) read as 10¹⁵ rather than a 16-digit number.
  const num = (n: number) => formatValue(n, locale);

  const list = await listPolymers(locale);
  const header = (
    <PageHero photo="moldedHousing" title={t('title')} lead={t('subtitle')} />
  );
  if (list.status !== 'ok')
    return (
      <div className="space-y-6">
        {header}
        {list.status === 'not_configured' ? <Notice tone="info">{tc('backendNotConfigured')}</Notice> : <Notice tone="danger">{list.message}</Notice>}
      </div>
    );

  const polymers = list.data;
  const selected = parseSelection(rawSelection, new Set(polymers.map((p) => p.slug)));
  const chosen = selected.map((s) => polymers.find((p) => p.slug === s)!);
  const options = [...polymers]
    .sort((a, b) => a.categoryOrder - b.categoryOrder || a.abbreviation.localeCompare(b.abbreviation))
    .map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: p.name, group: p.categoryName }));

  const enough = selected.length >= MIN_SELECTION;
  const [defs, ...details] = enough
    ? await Promise.all([listPropertyDefinitions(locale), ...selected.map((s) => getPolymerDetail(s, locale))])
    : [null];
  const failed = [defs, ...details].find((r) => r && r.status !== 'ok');

  return (
    <div className="handoff space-y-6">
      {header}
      {chosen.some((p) => p.isDemo) && <Notice tone="info">{tc('demoBanner')}</Notice>}
      <CompareSelector options={options} selected={selected} />

      {!enough && <Notice tone="info">{t('needMore', { min: MIN_SELECTION })}</Notice>}

      {enough && failed && <Notice tone="danger">{failed.status === 'error' ? failed.message : tc('backendNotConfigured')}</Notice>}

      {enough && !failed && defs?.status === 'ok' && (() => {
        const values = details.map((d) => (d?.status === 'ok' && d.data ? d.data.properties : []));
        // Reinforced grades (GF30 etc.) never stand in for the base polymer.
        const filled = details.map((d) => filledGradeIds(d?.status === 'ok' && d.data ? d.data.grades : []));
        const allBlocks = buildComparison(defs.data, values, filled);
        const blocks = diffOnly ? onlyDifferences(allBlocks) : allBlocks;
        // Which manufacturer grade fills the gaps where a polymer has no generic value (one grade per column).
        const gradeLabels = details.map((d, i) => {
          const id = referenceGrade(values[i] ?? [], filled[i]);
          const g = id && d?.status === 'ok' && d.data ? d.data.grades.find((x) => x.id === id) : null;
          return g ? `${g.grade_code} (${g.manufacturer})` : null;
        });
        // The chart always uses every comparable row; the filter only shortens the tables.
        const axes = radarAxes(allBlocks);
        const anyValue = allBlocks.some((b) => b.withData > 0);
        const hasRange = axes.length >= MIN_RADAR_AXES && allBlocks.some((b) => b.rows.some((r) => r.status === 'comparable' && r.cells.some((c) => c.kind === 'value' && c.value.value_typical === null)));
        const names = chosen.map((p) => p.abbreviation);
        const csv = buildCompareCsv(blocks, names, {
          locale,
          labels: {
            groupHeader: t('csv.group'),
            group: (g) => t(`groups.${g}` as 'groups.mechanical'),
            status: (st) => tp(`verification.${st}` as 'verification.verified'),
            property: t('property'),
            unit: t('csv.unit'),
            value: t('csv.value'),
            verification: t('csv.verification'),
            conditions: t('csv.conditions'),
            source: t('csv.source'),
            missing: t('missing'),
            disclaimer: t('csv.disclaimer'),
          },
        });

        return (
          <>
            <p className="text-sm text-fg-muted">{t('noRanking')}</p>
            {gradeLabels.some(Boolean) && (
              <Notice tone="info">
                {t('gradeFallback')}
                <ul className="mt-1 list-disc pl-5">
                  {chosen.map((p, i) => gradeLabels[i] && <li key={p.slug}><strong>{p.abbreviation}</strong>: {gradeLabels[i]}</li>)}
                </ul>
              </Notice>
            )}
            {!anyValue && <Notice tone="info">{t('noValuesAtAll')}</Notice>}

            <section className="space-y-3">
              <h2 className="border-b border-border pb-2 font-display text-2xl font-bold text-fg">{t('chartTitle')}</h2>
              {axes.length < MIN_RADAR_AXES ? (
                <p className="border-b border-border pb-4 text-sm text-fg-muted">
                  {t('chartEmpty', { min: MIN_RADAR_AXES, count: axes.length })}
                </p>
              ) : (
                <div className="space-y-3 border-b border-border pb-5">
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {names.map((n, i) => (
                      <li key={n} className="flex items-center gap-1.5"><SeriesKey slot={i} />{n}</li>
                    ))}
                  </ul>
                  <RadarChart axes={axes} series={names} format={num} />
                  <p className="text-xs text-fg-muted">{t('chartNote')} {hasRange && t('rangeNote')}</p>
                  <details className="text-sm">
                    <summary className="cursor-pointer text-primary">{t('chartTable')}</summary>
                    <table className="mt-2 w-full text-sm">
                      <thead className="text-left text-fg-muted">
                        <tr>
                          <th className="py-1 pr-3 font-medium">{t('property')}</th>
                          {names.map((n) => <th key={n} className="py-1 pr-3 text-right font-medium">{n}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {axes.map((a) => (
                          <tr key={a.key} className="border-t border-border">
                            <td className="py-1 pr-3">{a.name}{a.unit && <span className="text-fg-muted"> (<UnitLabel unit={a.unit} />)</span>}</td>
                            {a.raw.map((v, i) => <td key={i} className="tnum py-1 pr-3 text-right"><Val value={{ value_min: null, value_max: null, value_typical: v }} unit={a.unit ?? null} locale={locale} showUnit={false} /></td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                </div>
              )}
            </section>

            <div className="flex flex-wrap items-center gap-2" role="toolbar">
              <div className="flex rounded-md border border-border bg-surface p-0.5 text-sm">
                {([false, true] as const).map((d) => (
                  <Link
                    key={String(d)}
                    href={{ pathname: '/compare', query: d ? { p: selected.join(','), only: 'diff' } : { p: selected.join(',') } }}
                    scroll={false}
                    aria-current={d === diffOnly ? 'true' : undefined}
                    className={`rounded-[4px] px-3 py-1 font-semibold ${d === diffOnly ? 'bg-fg text-bg' : 'text-fg hover:text-primary'}`}
                  >
                    {d ? t('onlyDiff') : t('allRows')}
                  </Link>
                ))}
              </div>
              <ShareButton title={`${t('title')}: ${names.join(', ')}`} />
              <UnitToggle />
              <CsvButton csv={csv} fileName={`polywa-${selected.join('-')}${diffOnly ? '-diff' : ''}.csv`} />
            </div>
            <UnitNote />
            {diffOnly && blocks.length === 0 && <Notice tone="info">{t('noDifferences')}</Notice>}

            {blocks.map((b) => (
              <details key={b.group} open={b.withData > 0} className="group">
                <summary className="flex cursor-pointer items-baseline justify-between gap-3 border-b border-border py-2.5 [&::-webkit-details-marker]:hidden">
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold text-fg"><span aria-hidden className="text-fg-muted transition-transform group-open:rotate-90">›</span>{t(`groups.${b.group}`)}</h2>
                  <span className="text-sm text-fg-muted">{t('rowsWithData', { count: b.withData })}</span>
                </summary>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[40rem] table-fixed text-sm">
                    <colgroup>
                      <col className="w-[26%]" />
                      {chosen.map((p) => <col key={p.slug} />)}
                      <col className="w-[20%]" />
                    </colgroup>
                    <thead className="border-b border-border text-left text-fg-muted">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t('property')}</th>
                        {chosen.map((p, i) => (
                          <th key={p.slug} className="px-3 py-2 font-medium">
                            <Link href={`/polymers/${p.slug}`} className="inline-flex items-center gap-1.5 text-fg hover:underline">
                              <SeriesKey slot={i} />{p.abbreviation}
                            </Link>
                          </th>
                        ))}
                        <th className="px-3 py-2 font-medium" />
                      </tr>
                    </thead>
                    <tbody>
                      {b.rows.map((r) => (
                        <tr key={r.def.key} className="border-t border-border align-top">
                          <td className="px-3 py-2">
                            {r.def.name}
                            {r.def.unit && <span className="text-fg-muted"> (<UnitLabel unit={r.def.unit} />)</span>}
                          </td>
                          {r.cells.map((c, i) =>
                            c.kind === 'missing' ? (
                              <td key={i} className="px-3 py-2 italic text-fg-muted">{t('missing')}</td>
                            ) : (
                              <td key={i} className="px-3 py-2">
                                <div className="tnum"><Val value={c.value} unit={c.value.unit} locale={locale} showUnit={c.value.unit !== r.def.unit} /></div>
                                <div className="mt-1"><ProvenanceBadge status={c.value.verification_status} generic={c.value.is_generic} /></div>
                                {c.value.test_conditions && <div className="mt-1 text-xs leading-snug text-fg-muted">{c.value.test_conditions}</div>}
                                {c.value.source && (
                                  <div className="mt-0.5 text-xs leading-snug">
                                    {c.value.source.url ? (
                                      <a href={c.value.source.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{c.value.source.title}</a>
                                    ) : (
                                      <span className="text-fg-muted">{c.value.source.title}</span>
                                    )}
                                  </div>
                                )}
                              </td>
                            ),
                          )}
                          <td className="px-3 py-2">
                            {r.status !== 'no_data' && (
                              <span className={`inline-block rounded-sm border px-1.5 py-0.5 text-xs ${STATUS_TONE[r.status]}`}>{t(`status.${r.status}`)}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            ))}
          </>
        );
      })()}
    </div>
  );
}
