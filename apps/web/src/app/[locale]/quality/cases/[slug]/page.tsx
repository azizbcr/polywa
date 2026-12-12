import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, QUALITY_CASES, getQualityCase, getQualityTool } from '@polywa/content';
import { TermText } from '@/components/content/TermText';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { QualityTableView } from '@/components/quality/QualityTableView';
import { CaseEightD, CaseFishbone, CasePareto, CaseWhys } from '@/components/quality/QualityWidgetView';
import { heroImg } from '@/lib/photo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => QUALITY_CASES.map((c) => ({ locale, slug: c.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const c = getQualityCase(slug);
  return c ? pageMeta(locale, `/quality/cases/${slug}`, { title: pick(c.title, locale), description: pick(c.summary, locale) }) : {};
}

export default async function QualityCasePage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const c = getQualityCase(slug);
  if (!c) notFound();
  const t = await getTranslations('quality');
  const tp = await getTranslations('processes');
  const seen = new Set<string>();
  const termLabels = { open: tp('defect.termOpen'), close: tp('defect.termClose') };
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={seen} idPrefix={id} labels={termLabels} />;
  const h2 = 'font-display text-[1.6rem] font-bold leading-tight text-fg';
  let n = 0;
  const step = (title: string, node: React.ReactNode) => {
    n += 1;
    return (
      <section className="space-y-4">
        <h2 className={h2}>
          <span className="mr-3 inline-grid size-9 place-items-center rounded-full bg-gradient-brand align-middle font-display text-base text-white">{n}</span>
          {title}
        </h2>
        {node}
      </section>
    );
  };

  return (
    <article className="space-y-12">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(slug === 'pipe-wall-cpk' ? 'pipes' : 'moldingLine')} alt="" className="absolute inset-0 size-full object-cover opacity-20" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_40%,rgb(22_25_29/0.75))]" />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-center lg:px-8 lg:py-14">
          <div>
            <Link href="/quality#cases" className="inline-block text-sm text-teal hover:underline">← {t('back')}</Link>
            <p className="mt-6 w-fit rounded-full border border-warning/50 bg-warning/10 px-3 py-0.5 text-xs font-semibold text-warning">{t('case.fictional')}</p>
            <h1 className="mt-4 font-display text-[2rem] font-bold leading-[1.1] sm:text-[2.6rem]">{pick(c.title, locale)}</h1>
            <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-[#C9D3DF]">{tt(pick(c.summary, locale), 'h')}</p>
          </div>
          <dl className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm">
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#93A3B5]">{t('case.part')}</dt><dd className="mt-0.5 text-[#E8EEF5]">{pick(c.part, locale)}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#93A3B5]">{t('case.process')}</dt><dd className="mt-0.5 text-[#E8EEF5]">{pick(c.process, locale)}</dd></div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#93A3B5]">{t('case.toolsUsed')}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {c.tools.map((s) => (
                  <Link key={s} href={`/quality/${s}`} className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs font-semibold hover:border-teal hover:text-teal">{getQualityTool(s)!.abbr}</Link>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <p className="max-w-3xl border-l-2 border-warning pl-4 text-sm text-fg-muted">{t('case.fictionalNote')}</p>

      {step(t('case.complaint'), (
        <blockquote className="relative rounded-xl border border-danger/40 bg-danger/5 p-5 text-[16px] leading-relaxed text-fg">
          <span aria-hidden className="absolute -top-3 left-4 rounded bg-danger px-2 py-0.5 text-xs font-bold text-white">!</span>
          {tt(pick(c.complaint, locale), 'c')}
        </blockquote>
      ))}
      {c.isIsNot && step(t('case.isIsNot'), <QualityTableView caption={pick(c.isIsNot.caption, locale)} head={pick(c.isIsNot.head, locale)} rows={pick(c.isIsNot.rows, locale)} />)}
      {c.pareto && step(t('case.pareto'), <CasePareto c={c} locale={locale} t={t} />)}
      {c.fishbone && step(t('case.fishbone'), <CaseFishbone c={c} locale={locale} t={t} />)}
      {step(t('case.whys'), <CaseWhys c={c} locale={locale} t={t} />)}
      {c.eightD && step(t('case.eightD'), <CaseEightD c={c} locale={locale} t={t} />)}
      {c.results && step(t('case.results'), <QualityTableView caption={pick(c.results.caption, locale)} head={pick(c.results.head, locale)} rows={pick(c.results.rows, locale)} />)}
      {step(t('case.lessons'), (
        <ul className="grid gap-3 sm:grid-cols-2">
          {pick(c.lessons, locale).map((l, i) => (
            <li key={l} className="flex gap-3 rounded-lg border border-success/30 bg-success/5 p-4 text-[15px] leading-relaxed text-fg">
              <span aria-hidden className="font-display font-bold text-success">{i + 1}</span>
              <span>{tt(l, `l${i}`)}</span>
            </li>
          ))}
        </ul>
      ))}

      <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <ChipLinks label={t('terms')} items={c.relatedTerms.flatMap((s) => { const g = GLOSSARY.find((x) => x.slug === s); return g ? [{ href: `/glossary/${s}`, text: pick(g.term, locale) }] : []; })} />
        <ChipLinks label={t('casesTitle')} items={QUALITY_CASES.filter((o) => o.slug !== c.slug).map((o) => ({ href: `/quality/cases/${o.slug}`, text: pick(o.title, locale) }))} />
      </section>
      <DraftNote review={c.review} />
    </article>
  );
}
