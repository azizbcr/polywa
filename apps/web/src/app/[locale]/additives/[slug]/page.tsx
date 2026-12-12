import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ADDITIVES, GLOSSARY, TEST_METHODS, getAdditive, type AdditiveGroup, type PhotoKey } from '@polywa/content';
import { TermText } from '@/components/content/TermText';
import { EffectCompass } from '@/components/additives/EffectCompass';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { TrendMark } from '@/components/additives/Trend';
import { pick } from '@/lib/content/locale';
import { polymerNames } from '@/lib/content/polymer-names';
import { pageMeta } from '@/lib/seo';
import { heroImg } from '@/lib/photo';

const GROUP_PHOTO: Partial<Record<AdditiveGroup, PhotoKey>> = { reinforcement: 'hexagons', filler: 'granules', stabilizer: 'molecule', flame_retardant: 'cables', colour: 'masterbatch', processing: 'productionLine' };

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => ADDITIVES.map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const a = getAdditive(slug);
  return a ? pageMeta(locale, `/additives/${slug}`, { title: pick(a.name, locale), description: pick(a.summary, locale) }) : {};
}

export default async function AdditivePage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const a = getAdditive(slug);
  if (!a) notFound();
  const t = await getTranslations('additives');
  const tcalc = await getTranslations('calc');
  const name = await polymerNames(locale);

  const tp = await getTranslations('processes');
  const seen = new Set<string>();
  const termLabels = { open: tp('defect.termOpen'), close: tp('defect.termClose') };
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={seen} idPrefix={id} labels={termLabels} />;
  const areaNames = Object.fromEntries(a.effects.map((e) => [e.area, t(`areas.${e.area}` as 'areas.heat')]));
  const trendNames = { up: t('trends.up'), down: t('trends.down'), mixed: t('trends.mixed'), little: t('trends.little') };
  const photo: PhotoKey = GROUP_PHOTO[a.group] ?? 'masterbatch';
  const heading = 'font-display text-[1.75rem] font-bold leading-tight text-fg';
  const cards = (items: string[], id: string, mark: string, tone: string) => (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((x, i) => (
        <li key={x} className="flex gap-3 rounded-lg border border-border bg-surface p-4 text-[15px] leading-relaxed text-fg">
          <span aria-hidden className={`mt-0.5 w-3 shrink-0 font-display font-bold ${tone}`}>{mark}</span>
          <span>{tt(x, `${id}${i}`)}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <article className="space-y-12">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(photo)} alt="" className="absolute inset-0 size-full object-cover opacity-25" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_35%,rgb(22_25_29/0.75))]" />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:px-8 lg:py-14">
          <div>
            <Link href="/additives" className="inline-block text-sm text-teal hover:underline">← {t('title')}</Link>
            <p className="mt-6 w-fit rounded-full border border-teal/40 bg-teal/10 px-3 py-0.5 text-xs font-semibold text-teal">{t(`groups.${a.group}` as 'groups.filler')}</p>
            <h1 className="mt-3 font-display text-[2.3rem] font-bold leading-[1.05] sm:text-5xl">{pick(a.name, locale)}</h1>
            <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-[#C9D3DF]">{tt(pick(a.summary, locale), 'h')}</p>
            <p className="mt-4 text-sm text-[#93A3B5]"><span aria-hidden className="mr-1.5 underline decoration-teal decoration-dotted decoration-2 underline-offset-4">Aa</span>{tp('defect.termHint')}</p>
          </div>
          <div>
            <EffectCompass effects={a.effects} names={areaNames} trendNames={trendNames} center={t('basePolymer')} title={pick(a.name, locale)} subtitle={t('compassTitle')} />
          </div>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <h2 className={heading}>{t('whyUsed')}</h2>
        {cards(pick(a.whyUsed, locale), 'w', '•', 'text-primary')}
      </section>

      <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <div>
          <h2 className={heading}>{t('effects')}</h2>
          <p className="mt-1 text-sm text-fg-muted">{t('caveat')}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {a.effects.map((e) => (
            <li key={e.area} className="flex gap-3 rounded-lg border border-border bg-surface p-4">
              <TrendMark trend={e.trend} label={trendNames[e.trend]} />
              <span className="min-w-0">
                <span className="block font-semibold text-fg">{areaNames[e.area]} <span className="text-xs font-normal text-fg-muted">· {trendNames[e.trend]}</span></span>
                <span className="mt-1 block text-[15px] leading-relaxed text-fg">{tt(pick(e.note, locale), `e${e.area}`)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <h2 className={heading}>{t('dependsOn')}</h2>
        {cards(pick(a.dependsOn, locale), 'd', '?', 'text-accent')}
      </section>

      <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <h2 className={heading}>{t('watchOut')}</h2>
        {cards(pick(a.watchOut, locale), 'o', '!', 'text-warning')}
      </section>

      <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <ChipLinks label={t('polymers')} items={a.typicalPolymers.map((s) => ({ href: `/polymers/${s}`, text: name(s).abbreviation, title: name(s).name }))} />
        <ChipLinks label={t('tests')} items={(a.relatedTests ?? []).map((s) => ({ href: `/test-methods/${s}`, text: pick(TEST_METHODS.find((m) => m.slug === s)!.name, locale) }))} />
        <ChipLinks label={t('calculators')} items={(a.relatedCalculators ?? []).map((k) => ({ href: `/calculators/${k}`, text: tcalc(`items.${k}.title` as 'items.density.title') }))} />
        <ChipLinks label={t('terms')} items={(a.relatedTerms ?? []).map((s) => ({ href: `/glossary/${s}`, text: pick(GLOSSARY.find((g) => g.slug === s)!.term, locale) }))} />
      </section>
      <DraftNote review={a.review} />
    </article>
  );
}
