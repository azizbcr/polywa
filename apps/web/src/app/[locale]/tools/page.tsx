import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CALCULATORS, fmt } from '@polywa/calc';
import { Link } from '@/i18n/navigation';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { TOOL_SHEETS } from '@/components/tools/sheet';
import { ToolDemo, type DemoCopy } from '@/components/tools/ToolDemo';
import { PhotoBand } from '@/components/photo/PhotoBand';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'brand.tools' });
  return pageMeta(locale, '/tools', { title: t('metaTitle'), description: t('metaDesc') });
}

/**
 * /tools: the app's calculations as formula sheets. Character: a calibration sheet. A working demo on
 * top, then one sheet per tool (code, standard, formula, symbols with units, a worked example computed
 * by the engine), with a sticky index on the left. The other calculators follow as a ruled list.
 */
export default async function ToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('brand.tools');
  const root = await getTranslations();
  const n = (x: number, d: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
  const shown = new Set(['mfr', 'filler', 'density', 'moisture', 'shrinkage']);
  const rest = CALCULATORS.filter((c) => !shown.has(c.key));
  const groups = [...new Set(rest.map((c) => c.group))];

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('metaTitle'),
    itemListElement: TOOL_SHEETS.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: t(`items.${s.key}.name`), url: `/${locale}${s.calc}` })),
  };

  return (
    <div className="space-y-20 lg:space-y-28">
      <JsonLd data={ld} />
      <header className="grid grid-cols-[minmax(0,1fr)] gap-8 border-b-2 border-fg pb-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:pb-14">
        <div>
          <p className="font-mono text-sm text-fg-muted">{t('kicker', { count: CALCULATORS.length })}</p>
          <h1 className="wide mt-3 font-display text-[clamp(3rem,9vw,6rem)] font-extrabold leading-[0.92] text-fg">{t('title')}</h1>
        </div>
        <p className="max-w-[46ch] text-lead leading-relaxed text-fg-muted">{t('lead')}</p>
      </header>

      <PhotoBand photo="controlPanel" caption={t('band')} position="50% 45%" />

      <section aria-labelledby="demo-h">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="demo-h" className="font-display text-[2rem] font-extrabold text-fg">{t('demo.title')}</h2>
          <p className="font-mono text-xs text-fg-muted">{t('demo.lead')}</p>
        </div>
        <ToolDemo copy={t.raw('demo') as DemoCopy} locale={locale} />
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 lg:grid-cols-[11rem_minmax(0,1fr)]">
        <nav aria-label={t('indexLabel')} className="hidden lg:block">
          <ol className="sticky top-24 space-y-1 border-l border-border font-mono text-sm">
            {TOOL_SHEETS.map((s) => (
              <li key={s.key}>
                <a href={`#${s.key}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-3 text-fg-muted transition-colors hover:border-primary hover:text-fg">
                  {s.code} <span className="font-sans">{t(`items.${s.key}.short`)}</span>
                </a>
              </li>
            ))}
            <li><a href="#more" className="-ml-px block border-l-2 border-transparent py-1.5 pl-3 text-fg-muted hover:border-primary hover:text-fg">+{rest.length} <span className="font-sans">{t('more.short')}</span></a></li>
          </ol>
        </nav>

        <div>
          {TOOL_SHEETS.map((s) => {
            const r = s.example.result;
            const main = r.ok ? (s.example.main as (v: unknown) => { value: number; unit: string; digits: number })(r.value) : null;
            return (
              <article key={s.key} id={s.key} aria-labelledby={`${s.key}-h`} className="scroll-mt-24 border-t border-border py-12 first:border-t-0 first:pt-0 lg:py-16">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                  <span className="font-mono text-sm text-primary">{s.code}</span>
                  <h3 id={`${s.key}-h`} className="font-display text-[1.875rem] font-extrabold leading-tight text-fg lg:text-[2.25rem]">{t(`items.${s.key}.name`)}</h3>
                  <span className="flex flex-wrap gap-2">
                    {s.std.map((d) => d.url ? (
                      <a key={d.code} href={d.url} target="_blank" rel="noopener noreferrer" className="border border-steel/40 px-2 py-0.5 font-mono text-xs text-steel transition-colors hover:bg-steel hover:text-white">{d.code}</a>
                    ) : (
                      <span key={d.code} className="border border-steel/40 px-2 py-0.5 font-mono text-xs text-steel">{d.code}</span>
                    ))}
                  </span>
                </div>
                <p className="mt-3 max-w-[62ch] leading-relaxed text-fg-muted">{t(`items.${s.key}.what`)}</p>

                <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                  <div>
                    {/* the formula, set large, on a ruled strip */}
                    <p className="overflow-x-auto border-y-2 border-fg py-5 font-mono text-[1.375rem] text-fg lg:text-[1.625rem]">{s.formula}</p>
                    <dl className="mt-2 divide-y divide-border">
                      {s.vars.map((v) => (
                        <div key={v.key} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-baseline gap-4 py-2.5 text-[0.9375rem]">
                          <dt className="font-mono text-fg">{v.sym}</dt>
                          <dd className="text-fg-muted">{t(`items.${s.key}.vars.${v.key}`)}</dd>
                          <dd className="font-mono text-sm text-fg">{v.unit}</dd>
                        </div>
                      ))}
                    </dl>
                    {t.has(`items.${s.key}.caveat`) && <p className="mt-4 border-l-2 border-steel pl-3 text-sm leading-relaxed text-fg-muted">{t(`items.${s.key}.caveat`)}</p>}
                  </div>
                  {/* worked example: inputs, the engine's own steps, the result */}
                  <figure className="self-start bg-surface p-5 ring-1 ring-border lg:p-6">
                    <figcaption className="font-mono text-xs text-fg-muted">{t('example')}</figcaption>
                    <ul className="mt-3 space-y-1 font-mono text-sm text-fg">
                      {s.example.inputs(n).map((i) => <li key={i.key}><span className="text-fg-muted">{t(`items.${s.key}.in.${i.key}`)}:</span> {i.value}</li>)}
                    </ul>
                    {r.ok && (
                      <ol className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
                        {r.steps.map((st, i) => (
                          <li key={i}>
                            <span className="block text-fg-muted">{root(`calc.steps.${st.label.slice(5)}` as never)}</span>
                            <span className="font-mono text-fg">{st.expression} = {fmt(st.value)}{st.unit ? ` ${st.unit}` : ''}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    {main && (
                      <p className="mt-4 flex items-baseline justify-between border-t-2 border-fg pt-3 font-mono">
                        <span className="text-sm text-fg-muted">{t('result')}</span>
                        <span className="text-2xl font-medium text-primary">{n(main.value, main.digits)} <span className="text-base text-fg">{main.unit}</span></span>
                      </p>
                    )}
                    <Link href={s.calc} className="link-arrow mt-5 inline-flex items-baseline gap-2 text-sm font-semibold text-primary">
                      <span className="link-rule">{t('open')}</span> <span className="arr" aria-hidden>→</span>
                    </Link>
                  </figure>
                </div>
              </article>
            );
          })}

          <section id="more" aria-labelledby="more-h" className="scroll-mt-24 border-t-2 border-fg pt-10">
            <h2 id="more-h" className="font-display text-[1.875rem] font-extrabold text-fg">{t('more.title', { count: rest.length })}</h2>
            <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 md:grid-cols-2">
              {groups.map((g) => (
                <div key={g}>
                  <h3 className="font-mono text-sm text-fg-muted">{root(`calc.groups.${g}` as never)}</h3>
                  <ul className="mt-2 border-t border-border">
                    {rest.filter((c) => c.group === g).map((c) => (
                      <li key={c.key} className="border-b border-border">
                        <Link href={`/calculators/${c.key}`} className="group/r flex min-h-11 items-baseline justify-between gap-4 py-2.5">
                          <span className="font-display text-lg font-bold text-fg transition-colors group-hover/r:text-primary">{root(`calc.items.${c.key}.title` as never)}</span>
                          <span className="hidden truncate font-mono text-xs text-fg-muted sm:block">{root(`calc.items.${c.key}.formula` as never).split(/[.;]/)[0]}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
