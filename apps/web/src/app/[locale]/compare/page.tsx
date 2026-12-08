import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPolymerDetail, listPolymers, listPropertyDefinitions } from '@/lib/content/polymers';
import { buildComparison, MIN_RADAR_AXES, MIN_SELECTION, parseSelection, radarAxes, valueText, type RowStatus } from '@/lib/compare/compare';
import { Notice } from '@/components/content/Notice';
import { ProvenanceBadge } from '@/components/content/ProvenanceBadge';
import { CompareSelector } from '@/components/compare/CompareSelector';
import { RadarChart } from '@/components/compare/RadarChart';
import { SeriesKey } from '@/components/compare/series';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ p?: string | string[] }> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'compare' });
  return { title: t('title') };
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
  const { p: rawSelection } = await searchParams;
  const t = await getTranslations('compare');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const num = (n: number) => format.number(n, { maximumSignificantDigits: 6 });

  const list = await listPolymers(locale);
  const header = (
    <header>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">{t('title')}</h1>
      <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
    </header>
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
    <div className="space-y-6">
      {header}
      {chosen.some((p) => p.isDemo) && <Notice>{tc('demoBanner')}</Notice>}
      <CompareSelector options={options} selected={selected} />

      {!enough && <Notice tone="info">{t('needMore', { min: MIN_SELECTION })}</Notice>}

      {enough && failed && <Notice tone="danger">{failed.status === 'error' ? failed.message : tc('backendNotConfigured')}</Notice>}

      {enough && !failed && defs?.status === 'ok' && (() => {
        const values = details.map((d) => (d?.status === 'ok' && d.data ? d.data.properties : []));
        const blocks = buildComparison(defs.data, values);
        const axes = radarAxes(blocks);
        const anyValue = blocks.some((b) => b.withData > 0);
        const hasRange = axes.length >= MIN_RADAR_AXES && blocks.some((b) => b.rows.some((r) => r.status === 'comparable' && r.cells.some((c) => c.kind === 'value' && c.value.value_typical === null)));
        const names = chosen.map((p) => p.abbreviation);

        return (
          <>
            <p className="text-sm text-fg-muted">{t('noRanking')}</p>
            {!anyValue && <Notice tone="info">{t('noValuesAtAll')}</Notice>}

            <section className="space-y-3">
              <h2 className="font-display text-xl font-semibold">{t('chartTitle')}</h2>
              {axes.length < MIN_RADAR_AXES ? (
                <p className="rounded-md border border-dashed border-border bg-surface p-4 text-sm text-fg-muted">
                  {t('chartEmpty', { min: MIN_RADAR_AXES, count: axes.length })}
                </p>
              ) : (
                <div className="space-y-3 rounded-md border border-border bg-surface p-4">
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
                            <td className="py-1 pr-3">{a.name}{a.unit && <span className="text-fg-muted"> ({a.unit})</span>}</td>
                            {a.raw.map((v, i) => <td key={i} className="tnum py-1 pr-3 text-right">{num(v)}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                </div>
              )}
            </section>

            {blocks.map((b) => (
              <details key={b.group} open={b.withData > 0} className="group rounded-md border border-border bg-surface">
                <summary className="flex cursor-pointer items-baseline justify-between gap-3 px-4 py-3">
                  <h2 className="font-display text-lg font-semibold">{t(`groups.${b.group}`)}</h2>
                  <span className="text-sm text-fg-muted">{t('rowsWithData', { count: b.withData })}</span>
                </summary>
                <div className="overflow-x-auto border-t border-border">
                  <table className="w-full min-w-[40rem] table-fixed text-sm">
                    <colgroup>
                      <col className="w-[26%]" />
                      {chosen.map((p) => <col key={p.slug} />)}
                      <col className="w-[20%]" />
                    </colgroup>
                    <thead className="bg-surface-muted text-left text-fg-muted">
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
                            {r.def.unit && <span className="text-fg-muted"> ({r.def.unit})</span>}
                          </td>
                          {r.cells.map((c, i) =>
                            c.kind === 'missing' ? (
                              <td key={i} className="px-3 py-2 italic text-fg-muted">{t('missing')}</td>
                            ) : (
                              <td key={i} className="px-3 py-2">
                                <div className="tnum">{valueText(c.value, num)} {c.value.unit !== r.def.unit && c.value.unit}</div>
                                <div className="mt-1"><ProvenanceBadge status={c.value.verification_status} generic={c.value.is_generic} /></div>
                              </td>
                            ),
                          )}
                          <td className="px-3 py-2">
                            {r.status !== 'no_data' && (
                              <span className={`inline-block rounded-sm border px-1.5 py-0.5 text-[11px] ${STATUS_TONE[r.status]}`}>{t(`status.${r.status}`)}</span>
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
