import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, QMS_STANDARDS, QUALITY_CHECKED_ON, QUALITY_TOOLS, getQualityCase, getQmsStandard, getQualitySource, getQualityTool, type QualityTool, type QmsStandard } from '@polywa/content';
import { TermText } from '@/components/content/TermText';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { QualityTableView } from '@/components/quality/QualityTableView';
import { QualityWidgetView } from '@/components/quality/QualityWidgetView';
import { heroImg } from '@/lib/photo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => [...QMS_STANDARDS.map((s) => s.slug), ...QUALITY_TOOLS.map((x) => x.slug)].map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const x = getQualityTool(slug) ?? getQmsStandard(slug);
  return x ? pageMeta(locale, `/quality/${slug}`, { title: pick(x.name, locale), description: pick(x.tagline, locale) }) : {};
}

const ACCENT = { 'core-tools': '#8FB3D1', 'problem-solving': '#FBBF24', prevention: '#34D399' } as const;

export default async function QualityTopicPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const tool = getQualityTool(slug);
  const std = tool ? undefined : getQmsStandard(slug);
  if (!tool && !std) notFound();
  const t = await getTranslations('quality');
  const tp = await getTranslations('processes');
  const seen = new Set<string>();
  const termLabels = { open: tp('defect.termOpen'), close: tp('defect.termClose') };
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={seen} idPrefix={id} labels={termLabels} />;
  const heading = 'font-display text-[1.6rem] font-bold leading-tight text-fg';
  const date = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'long' }).format(new Date(QUALITY_CHECKED_ON));

  const bullets = (items: string[], id: string, mark: string, tone: string) => (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((x, i) => (
        <li key={x} className="q-in flex gap-3 rounded-lg border border-border bg-surface p-4 text-[15px] leading-relaxed text-fg" style={{ animationDelay: `${i * 60}ms` }}>
          <span aria-hidden className={`mt-0.5 w-4 shrink-0 text-center font-display font-bold ${tone}`}>{mark}</span>
          <span>{tt(x, `${id}${i}`)}</span>
        </li>
      ))}
    </ul>
  );
  const row = (title: string, body: React.ReactNode, sub?: string) => (
    <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
      <div>
        <h2 className={heading}>{title}</h2>
        {sub && <p className="mt-1 text-sm text-fg-muted">{sub}</p>}
      </div>
      <div className="min-w-0">{body}</div>
    </section>
  );

  const termItems = (slugs: string[]) =>
    slugs.flatMap((s) => {
      const g = GLOSSARY.find((x) => x.slug === s);
      return g ? [{ href: `/glossary/${s}`, text: pick(g.term, locale) }] : [];
    });
  const sourceList = (keys: string[]) => (
    <ul className="space-y-2 text-sm">
      {keys.map((k) => {
        const s = getQualitySource(k as Parameters<typeof getQualitySource>[0]);
        return (
          <li key={k}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-fg hover:text-primary">{s.name} ↗</a>
            <span className="block text-xs text-fg-muted">{s.publisher} · {pick(s.note, locale)} · {t('checked', { date })}</span>
          </li>
        );
      })}
    </ul>
  );

  const hero = (badge: string, big: string, title: string, tagline: string, accent: string, side: React.ReactNode) => (
    <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
      <img {...heroImg(std ? 'testLab' : 'productionLine')} alt="" className="absolute inset-0 size-full object-cover opacity-20" />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_40%,rgb(22_25_29/0.75))]" />
      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:px-8 lg:py-14">
        <div>
          <Link href="/quality" className="inline-block text-sm text-teal hover:underline">← {t('back')}</Link>
          <p className="mt-6 w-fit rounded-full border px-3 py-0.5 text-xs font-semibold" style={{ borderColor: `${accent}66`, color: accent, background: `${accent}14` }}>{badge}</p>
          <p className="mt-4 font-display text-5xl font-bold leading-none sm:text-6xl" style={{ color: accent }}>{big}</p>
          <h1 className="mt-3 font-display text-[1.9rem] font-bold leading-[1.1] sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-[#C9D3DF]">{tt(tagline, 'h')}</p>
          <p className="mt-4 text-sm text-[#93A3B5]"><span aria-hidden className="mr-1.5 underline decoration-teal decoration-dotted decoration-2 underline-offset-4">Aa</span>{t('termHint')}</p>
        </div>
        <div>{side}</div>
      </div>
    </header>
  );

  return std ? StandardBody({ std }) : ToolBody({ tool: tool! });

  function ToolBody({ tool: x }: { tool: QualityTool }) {
    const accent = ACCENT[x.group];
    const heroWidget = x.widget === 'pdca' ? <QualityWidgetView widget="pdca" locale={locale} /> : (
      <ol className="space-y-2">
        {pick(x.steps, locale).slice(0, 5).map((s, i) => {
          const [head] = splitStep(s, locale);
          return (
            <li key={i} className="q-in flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm" style={{ animationDelay: `${i * 90}ms` }}>
              <span className="grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-navy" style={{ background: accent }}>{i + 1}</span>
              <span className="text-[#E8EEF5]">{head}</span>
            </li>
          );
        })}
      </ol>
    );
    return (
      <article className="space-y-12">
        <style>{CSS}</style>
        {hero(t(`groups.${x.group}`), x.abbr, pick(x.name, locale), pick(x.tagline, locale), accent, heroWidget)}

        {row(t('what'), <p className="max-w-[70ch] text-[17px] leading-relaxed text-fg">{tt(pick(x.what, locale), 'w')}</p>)}
        {row(t('whenToUse'), bullets(pick(x.whenToUse, locale), 'u', '→', 'text-primary'))}

        {row(t('steps'), (
          <ol className="relative space-y-3 border-l-2 border-dashed border-border pl-6">
            {pick(x.steps, locale).map((s, i) => {
              const [head, body] = splitStep(s, locale);
              return (
                <li key={i} className="q-in relative" style={{ animationDelay: `${i * 70}ms` }}>
                  <span className="absolute -left-[2.35rem] top-0.5 grid size-7 place-items-center rounded-full text-xs font-bold text-navy" style={{ background: accent }}>{i + 1}</span>
                  <div className="rounded-lg border border-border bg-surface p-4">
                    {body ? (
                      <>
                        <p className="font-semibold text-fg">{head}</p>
                        <p className="mt-1 text-[15px] leading-relaxed text-fg-muted">{tt(body, `s${i}`)}</p>
                      </>
                    ) : (
                      <p className="text-[15px] leading-relaxed text-fg">{tt(head, `s${i}`)}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        ))}

        {x.widget && x.widget !== 'pdca' && <QualityWidgetView widget={x.widget} locale={locale} caseSlug={x.cases?.[0]} />}

        {row(t('outputs'), (
          <ul className="flex flex-wrap gap-2">
            {pick(x.outputs, locale).map((o) => (
              <li key={o} className="rounded-full border border-teal/40 bg-teal/10 px-3 py-1 text-sm font-medium text-fg">✓ {o}</li>
            ))}
          </ul>
        ))}

        {row(t('example'), (
          <div className="relative overflow-hidden rounded-xl border border-primary/30 bg-primary/5 p-5">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">{t('exampleNote')}</span>
            <p className="mt-2 text-[16px] leading-relaxed text-fg">{tt(pick(x.plasticsExample, locale), 'e')}</p>
          </div>
        ))}

        {x.table && (
          <QualityTableView caption={pick(x.table.caption, locale)} head={pick(x.table.head, locale)} rows={pick(x.table.rows, locale)} />
        )}

        {row(t('pitfalls'), bullets(pick(x.pitfalls, locale), 'p', '!', 'text-warning'))}
        {row(t('sqaTips'), bullets(pick(x.sqaTips, locale), 'q', '★', 'text-accent'))}

        {(x.cases ?? []).length > 0 && row(t('case.onTool'), (
          <ul className="grid gap-3 sm:grid-cols-2">
            {(x.cases ?? []).map((cs) => {
              const c = getQualityCase(cs)!;
              return (
                <li key={cs}>
                  <Link href={`/quality/cases/${cs}`} className="group block h-full rounded-xl border border-border bg-surface p-4 transition hover:-translate-y-0.5 hover:border-primary/60">
                    <span className="text-xs font-semibold uppercase tracking-wide text-warning">{t('case.fictional')}</span>
                    <span className="mt-1 block font-semibold text-fg group-hover:text-primary">{pick(c.title, locale)}</span>
                    <span className="mt-1 block text-sm text-fg-muted">{pick(c.part, locale)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}

        <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
          <ChipLinks label={t('terms')} items={termItems(x.relatedTerms)} />
          <ChipLinks label={t('relatedTools')} items={QUALITY_TOOLS.filter((o) => o.group === x.group && o.slug !== x.slug).map((o) => ({ href: `/quality/${o.slug}`, text: o.abbr, title: pick(o.name, locale) }))} />
          <div>
            <h3 className="mb-2 text-sm font-semibold text-fg">{t('sources')}</h3>
            {sourceList(x.sources)}
          </div>
        </section>
        <DraftNote review={x.review} />
      </article>
    );
  }

  function StandardBody({ std: s }: { std: QmsStandard }) {
    const accent = s.family === 'automotive' ? '#8FB3D1' : s.family === 'environment-safety' ? '#34D399' : s.family === 'audit-lab' ? '#A78BFA' : '#F7782A';
    const cert = s.certifiable ? t('certYes') : s.slug === 'iso-iec-17025' ? t('certLab') : t('certNo');
    const src = getQualitySource(s.source);
    const side = (
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#93A3B5]">{t('col.cert')}</p>
        <p className="mt-1 font-display text-xl font-bold" style={{ color: s.certifiable ? '#34D399' : '#E8EEF5' }}>{cert}</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#93A3B5]">{t('col.edition')}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#E8EEF5]">{pick(src.note, locale)}</p>
        <a href={src.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-teal hover:underline">{src.publisher} ↗</a>
      </div>
    );
    return (
      <article className="space-y-12">
        <style>{CSS}</style>
        {hero(t(`families.${s.family}`), s.code, pick(s.name, locale), pick(s.tagline, locale), accent, side)}
        {row(t('whoNeedsIt'), <p className="max-w-[70ch] text-[17px] leading-relaxed text-fg">{tt(pick(s.whoNeedsIt, locale), 'w')}</p>)}
        {row(t('keyIdeas'), bullets(pick(s.keyIdeas, locale), 'k', '◆', 'text-primary'))}
        {row(t('auditorAsks'), (
          <ul className="space-y-2">
            {pick(s.auditorAsks, locale).map((a, i) => (
              <li key={a} className="q-in flex gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-[15px] text-fg" style={{ animationDelay: `${i * 60}ms` }}>
                <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded border border-success/60 text-xs text-success">✓</span>
                <span>{tt(a, `a${i}`)}</span>
              </li>
            ))}
          </ul>
        ))}
        <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
          <ChipLinks label={t('relatedTools')} items={(s.relatedTopics ?? []).flatMap((r) => { const o = getQualityTool(r); return o ? [{ href: `/quality/${r}`, text: o.abbr, title: pick(o.name, locale) }] : []; })} />
          <ChipLinks label={t('terms')} items={termItems(s.relatedTerms ?? [])} />
          <div>
            <h3 className="mb-2 text-sm font-semibold text-fg">{t('sources')}</h3>
            {sourceList([s.source])}
          </div>
        </section>
        <DraftNote review={s.review} />
      </article>
    );
  }
}

/** "Title: explanation" → [title, explanation]; plain sentences stay whole. */
function splitStep(s: string, locale = 'en'): [string, string | null] {
  const i = s.indexOf(': ');
  if (!(i > 0 && i < 48)) return [s, null];
  const body = s.slice(i + 2);
  return [s.slice(0, i), body.charAt(0).toLocaleUpperCase(locale) + body.slice(1)];
}

const CSS = `.q-in{animation:q-in .5s ease-out both}@keyframes q-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`;
