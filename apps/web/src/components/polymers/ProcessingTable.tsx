import { getTranslations } from 'next-intl/server';
import { PROCESSING_CHECKED_ON, type ProcessingData, type ProcessingSheet, type SheetValue } from '@polywa/content';
import { UnitToggle } from '@/components/units/UnitToggle';
import { Val } from '@/components/units/Val';
import { pick } from '@/lib/content/locale';

type RowKey = 'melt' | 'mould' | 'dryTemp' | 'dryTime' | 'moisture' | 'shrinkage';

const cell = (s: ProcessingSheet, key: RowKey): SheetValue | undefined =>
  key === 'dryTemp' ? s.drying?.temp : key === 'dryTime' ? s.drying?.time : key === 'moisture' ? s.drying?.moisture : s[key];

/** Keeps a number and its unit on one line in narrow columns. */
const glue = (text: string) => text.replace(/(\d) (?=(?:°C|mm|sa|h|dk|min|%))/g, '$1\u00a0');

/** Melt, mould, drying and shrinkage figures: one column per source, never merged. */
export async function ProcessingTable({ data, locale }: { data: ProcessingData; locale: string }) {
  const t = await getTranslations('polymers.sheet');
  const reactive = data.route !== 'injection';
  const units: Record<RowKey, string> = { melt: '°C', mould: '°C', dryTemp: '°C', dryTime: t('hours'), moisture: '%', shrinkage: '%' };
  const rows = (Object.keys(units) as RowKey[]).filter((k) => data.sheets.some((s) => cell(s, k) || (k === 'dryTemp' && s.drying)));
  const checked = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(PROCESSING_CHECKED_ON));

  return (
    <section id="values" aria-labelledby="values-h" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="values-h" className="font-display text-section font-bold text-fg">{t('title')}</h2>
          <p className="mt-1 max-w-[56ch] text-base leading-relaxed text-fg-muted">{t(reactive ? 'reactiveLead' : 'lead')}</p>
        </div>
        <UnitToggle />
      </div>
      <div className="relative overflow-x-auto rounded-md border border-border bg-surface">
        <table className={`w-full table-fixed text-left ${data.sheets.length > 2 ? 'min-w-[38rem]' : ''}`}>
          <caption className="sr-only">{t('title')}</caption>
          <thead>
            <tr className="border-b-2 border-ink align-top dark:border-fg">
              <td className="sticky left-0 z-10 w-[6.75rem] bg-surface sm:w-48" />
              {data.sheets.map((s) => (
                <th key={s.url} scope="col" className="px-3 py-4 font-normal sm:px-5">
                  <span className="block text-label text-fg-muted">{t(s.kind)}</span>
                  <span className="mt-0.5 block break-words font-display text-lg font-bold leading-tight text-fg">{pick(s.name, locale)}</span>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block py-1 text-label font-medium text-primary underline decoration-primary/30 underline-offset-2 hover:decoration-primary">
                    <span className="sr-only">{t('source')}: </span>{s.publisher}
                  </a>
                  {s.converted && <span className="block text-label text-fg-muted">{t('converted')}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((key) => (
              <tr key={key} className="border-b border-border align-top last:border-b-0">
                <th scope="row" className="sticky left-0 z-10 bg-surface py-4 pl-3 pr-1 text-sm font-medium leading-snug text-fg sm:pl-5 sm:text-base">
                  {t(key === 'melt' && reactive ? 'materialTemp' : key)}
                </th>
                {data.sheets.map((s) => {
                  const v = cell(s, key);
                  const need = key === 'dryTemp' && s.drying && s.drying.need !== 'yes' ? t(`need.${s.drying.need}`) : null;
                  const notes = [need, v?.note && glue(pick(v.note, locale))].filter(Boolean);
                  return (
                    <td key={s.url} className="px-3 py-4 sm:px-5">
                      {v ? (
                        <>
                          <span className="tnum block font-display text-lg font-bold leading-tight text-fg sm:text-xl">
                            <Val
                              value={{ value_min: v.min ?? null, value_max: v.max ?? null, value_typical: v.typical ?? null }}
                              unit={units[key]}
                              locale={locale}
                              unitClassName="font-sans text-sm font-normal text-fg-muted"
                            />
                          </span>
                          {notes.map((n) => <span key={n} className="mt-1 block text-label leading-snug text-fg-muted">{n}</span>)}
                        </>
                      ) : (
                        <span className={need ? 'text-sm text-fg' : 'text-label text-fg-muted'}>{need ?? (key === 'dryTime' && s.drying?.need === 'no' ? '–' : t('notGiven'))}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-label text-fg-muted">{t('checked', { date: checked })} {data.review === 'draft' && t('unreviewed')}</p>
    </section>
  );
}
