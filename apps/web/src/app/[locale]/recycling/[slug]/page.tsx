import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RECYCLED_POLYMERS, TEST_METHODS, getRecycledPolymer } from '@polywa/content';
import { TermText } from '@/components/content/TermText';
import { RecycleLoop } from '@/components/recycling/RecycleLoop';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { pick } from '@/lib/content/locale';
import { polymerNames } from '@/lib/content/polymer-names';
import { pageMeta } from '@/lib/seo';
import { heroImg } from '@/lib/photo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => RECYCLED_POLYMERS.map((r) => ({ locale, slug: r.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const r = getRecycledPolymer(slug);
  return r ? pageMeta(locale, `/recycling/${slug}`, { title: pick(r.name, locale), description: pick(r.summary, locale) }) : {};
}

export default async function RecycledPolymerPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const r = getRecycledPolymer(slug);
  if (!r) notFound();
  const t = await getTranslations('recycling');
  const name = await polymerNames(locale);

  const tp = await getTranslations('processes');
  const seen = new Set<string>();
  const termLabels = { open: tp('defect.termOpen'), close: tp('defect.termClose') };
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={seen} idPrefix={id} labels={termLabels} />;
  const blocks = [
    ['sources', r.sources, '•', 'text-primary', 'bg-primary'],
    ['challenges', r.challenges, '!', 'text-warning', 'bg-warning'],
    ['tips', r.processingTips, '+', 'text-success', 'bg-success'],
    ['qcFocus', r.qcFocus, '✓', 'text-info', 'bg-info'],
  ] as const;
  const short = `r${r.slug.slice(1).toUpperCase()}`;

  return (
    <article className="space-y-12">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg('recyclingBales')} alt="" className="absolute inset-0 size-full object-cover opacity-25" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_35%,rgb(22_25_29/0.75))]" />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:px-8 lg:py-14">
          <div>
            <Link href="/recycling" className="inline-block text-sm text-teal hover:underline">← {t('title')}</Link>
            <div className="mt-6 flex flex-wrap gap-2">
              {r.polymers.map((s) => (
                <Link key={s} href={`/polymers/${s}`} title={name(s).name} className="rounded-sm border border-teal/40 bg-teal/10 px-3 py-0.5 text-xs font-semibold text-teal hover:bg-teal/20">{name(s).abbreviation}</Link>
              ))}
            </div>
            <h1 className="mt-3 font-display text-[2.3rem] font-bold leading-[1.05] sm:text-5xl">{pick(r.name, locale)}</h1>
            <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-[#C9D3DF]">{tt(pick(r.summary, locale), 'h')}</p>
            <p className="mt-4 text-sm text-[#93A3B5]"><span aria-hidden className="mr-1.5 underline decoration-teal decoration-dotted decoration-2 underline-offset-4">Aa</span>{tp('defect.termHint')}</p>
          </div>
          <RecycleLoop center={short} stations={[t('loop.s0'), t('loop.s1'), t('loop.s2'), t('loop.s3'), t('loop.s4')]} note={t('loopNote')} />
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {blocks.map(([key, list, mark, tone, swatch]) => (
          <section key={key} className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-3 flex items-center gap-2.5 font-display text-xl font-bold text-fg"><span aria-hidden className={`size-2.5 shrink-0 ${swatch}`} />{t(key)}</h2>
            <ul className="space-y-2.5">
              {pick(list, locale).map((x, i) => (
                <li key={x} className="flex gap-2.5 text-[15px] leading-relaxed text-fg">
                  <span aria-hidden className={`w-3 shrink-0 font-display font-bold ${tone}`}>{mark}</span>
                  <span>{tt(x, `${key}${i}`)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <ChipLinks label={t('appliesTo')} items={r.polymers.map((s) => ({ href: `/polymers/${s}`, text: name(s).abbreviation, title: name(s).name }))} />
        <ChipLinks label={t('tests')} items={r.relatedTests.map((s) => ({ href: `/test-methods/${s}`, text: pick(TEST_METHODS.find((m) => m.slug === s)!.name, locale) }))} />
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/recycling/troubleshooting" className="rounded-lg border border-primary/50 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10">{t('troubleshooting')} ›</Link>
          <Link href="/recycling/qc-form" className="rounded-lg border border-primary/50 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10">{t('qcForm')} ›</Link>
        </div>
      </section>
      <DraftNote review={r.review} />
    </article>
  );
}
