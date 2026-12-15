import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, PROCESSES, PROCESS_DEFECTS, TEST_METHODS } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { TermText } from '@/components/content/TermText';
import { ANIMATED_DEFECTS, MouldingDefectAnimation, type MouldingDefect } from '@/components/defects/MouldingDefectAnimation';
import { defectAnimLabels, extrusionAnimLabels } from '@/components/defects/labels';
import { EXTRUSION_ANIMATED, ExtrusionDefectAnimation, type ExtrusionDefect } from '@/components/defects/ExtrusionDefectAnimation';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { heroImg } from '@/lib/photo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => PROCESS_DEFECTS.map((d) => ({ locale, slug: d.slug })));
}

const getDefect = (slug: string) => PROCESS_DEFECTS.find((d) => d.slug === slug);

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const d = getDefect(slug);
  return d
    ? pageMeta(locale, `/processes/troubleshooting/${slug}`, { title: pick(d.name, locale), description: pick(d.symptoms, locale)[0] })
    : {};
}

export default async function DefectPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const d = getDefect(slug);
  if (!d) notFound();
  const t = await getTranslations('processes');
  const tcalc = await getTranslations('calc');
  const other = locale === 'tr' ? 'en' : 'tr';
  const processName = pick(PROCESSES.find((x) => x.slug === d.process)!.name, locale);
  const symptoms = pick(d.symptoms, locale);
  const causes = pick(d.causes, locale);
  const actions = pick(d.actions, locale);
  const siblings = PROCESS_DEFECTS.filter((x) => x.process === d.process && x.slug !== d.slug);
  const testName = (s: string) => pick(TEST_METHODS.find((m) => m.slug === s)!.name, locale);
  const termName = (s: string) => pick(GLOSSARY.find((g) => g.slug === s)!.term, locale);
  const photo = d.process === 'extrusion' ? 'productionLine' : 'moldingLine';
  const variant = ANIMATED_DEFECTS.find((v) => v === d.slug) as MouldingDefect | undefined;
  const xVariant = EXTRUSION_ANIMATED.find((v) => v === d.slug) as ExtrusionDefect | undefined;
  const hasAnim = Boolean(variant || xVariant);
  const animLabels = variant ? await defectAnimLabels(variant) : null;
  const xLabels = xVariant ? await extrusionAnimLabels(xVariant) : null;
  // Each section links a term once, so a reader who jumps straight to "what to try" still gets the help.
  const seenBy: Record<string, Set<string>> = {};
  const seenFor = (id: string) => (seenBy[id[0]] ??= new Set<string>([d.slug]));
  const termLabels = { open: t('defect.termOpen'), close: t('defect.termClose') };
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={seenFor(id)} idPrefix={id} labels={termLabels} />;

  return (
    <article className="space-y-12">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(photo)} alt="" className="absolute inset-0 size-full object-cover opacity-25" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_35%,rgb(22_25_29/0.75))]" />
        <div className={`relative mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:px-8 lg:py-14 ${hasAnim ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center' : ''}`}>
          <div>
            <Link href="/processes/troubleshooting" className="inline-block text-sm text-teal hover:underline">← {t('defect.guide')}</Link>
            <p className="mt-6 w-fit rounded-full border border-teal/40 bg-teal/10 px-3 py-0.5 text-xs font-semibold text-teal">{processName}</p>
            <h1 className="mt-3 font-display text-[2.4rem] font-bold leading-[1.05] sm:text-6xl">{pick(d.name, locale)}</h1>
            <p className="mt-1 font-display text-lg text-[#93A3B5]" lang={other}>{d.name[other]}</p>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-[#C9D3DF]">{symptoms[0]}</p>
            <p className="mt-4 text-sm text-[#93A3B5]"><span aria-hidden className="mr-1.5 underline decoration-teal decoration-dotted decoration-2 underline-offset-4">Aa</span>{t('defect.termHint')}</p>
          </div>
          {hasAnim && (
            <div>
              <p className="mb-2 text-sm font-semibold text-teal">{t('defect.howItForms')}</p>
              {variant && animLabels && <MouldingDefectAnimation variant={variant} labels={animLabels} />}
              {xVariant && xLabels && <ExtrusionDefectAnimation variant={xVariant} labels={xLabels} />}
            </div>
          )}
        </div>
      </header>

      <section aria-labelledby="symptoms" className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <h2 id="symptoms" className="font-display text-2xl font-bold text-fg">{t('symptoms')}</h2>
        <ul className={`grid gap-3 ${symptoms.length > 1 ? 'sm:grid-cols-2' : ''}`}>
          {symptoms.map((s) => (
            <li key={s} className="flex gap-3 rounded-md border border-border bg-surface p-5 text-[17px] leading-relaxed text-fg"><span aria-hidden className="mt-2.5 size-2 shrink-0 bg-primary" /><span>{tt(s, `s${symptoms.indexOf(s)}`)}</span></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="causes" className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <div>
          <h2 id="causes" className="font-display text-2xl font-bold text-fg">{t('causes')}</h2>
          <p className="mt-1 text-sm text-fg-muted">{t('defect.causesHint')}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {causes.map((c) => (
            <li key={c} className="flex gap-3 rounded-lg border border-border bg-surface p-4 text-[15px] leading-relaxed text-fg">
              <span aria-hidden className="mt-1 size-2.5 shrink-0 rotate-45 bg-warning" />
              <span>{tt(c, `c${causes.indexOf(c)}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="actions" className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <div>
          <h2 id="actions" className="font-display text-2xl font-bold text-fg">{t('actions')}</h2>
          <p className="mt-1 text-sm text-fg-muted">{t('defect.actionsHint')}</p>
        </div>
        <div>
          <ol className="relative space-y-0">
            {actions.map((a, i) => (
              <li key={a} className="relative flex gap-4 pb-5 last:pb-0">
                {i < actions.length - 1 && <span aria-hidden className="absolute left-[15px] top-8 bottom-0 w-px bg-border" />}
                <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-success/50 bg-success/15 font-mono text-sm font-semibold text-success">{i + 1}</span>
                <span className="pt-1 text-[15px] leading-relaxed text-fg">{tt(a, `a${i}`)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 rounded-lg border border-dashed border-border p-4 text-sm text-fg-muted">{t('defect.oneChange')}</p>
        </div>
      </section>

      {(d.relatedTests.length > 0 || d.relatedTerms.length > 0 || d.relatedCalculators.length > 0) && (
        <section aria-labelledby="related" className="grid gap-6 border-t border-border pt-8 lg:grid-cols-[14rem_1fr]">
          <h2 id="related" className="font-display text-2xl font-bold text-fg">{t('defect.related')}</h2>
          <div className="space-y-4">
            <ChipLinks label={t('tests')} items={d.relatedTests.map((s) => ({ href: `/test-methods/${s}`, text: testName(s) }))} />
            <ChipLinks label={t('terms')} items={d.relatedTerms.map((s) => ({ href: `/glossary/${s}`, text: termName(s) }))} />
            <ChipLinks label={t('calculators')} items={d.relatedCalculators.map((k) => ({ href: `/calculators/${k}`, text: tcalc(`items.${k}.title` as 'items.density.title') }))} />
          </div>
        </section>
      )}

      <section aria-labelledby="others" className="border-t border-border pt-8">
        <h2 id="others" className="font-display text-2xl font-bold text-fg">{t('defect.otherDefects')}</h2>
        <p className="mt-1 text-sm text-fg-muted">{processName}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {siblings.map((x) => (
            <li key={x.slug}>
              <Link href={`/processes/troubleshooting/${x.slug}`} className="block h-full rounded-lg border border-border bg-surface p-4 hover:border-primary">
                <span className="block font-display font-bold text-fg">{pick(x.name, locale)}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-fg-muted">{pick(x.symptoms, locale)[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <DraftNote review={d.review} />
    </article>
  );
}
