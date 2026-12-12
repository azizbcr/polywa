import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MARKET_SCENES, MARKET_PHOTOS, MARKETS, POLYMER_INDEX, getMarket, polymersForMarket } from '@polywa/content';
import { CarExplorer } from '@/components/markets/CarExplorer';
import { PackagingScene } from '@/components/markets/PackagingScene';
import { HouseScene } from '@/components/markets/HouseScene';
import { ElectricalScene } from '@/components/markets/ElectricalScene';
import { MedicalScene } from '@/components/markets/MedicalScene';
import { ConsumerScene } from '@/components/markets/ConsumerScene';
import { IndustrialScene } from '@/components/markets/IndustrialScene';
import { TextileScene } from '@/components/markets/TextileScene';
import type { SceneLabels, ScenePart } from '@/components/markets/SceneExplorer';

import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { heroImg } from '@/lib/photo';

const SCENES: Partial<Record<string, (p: { parts: ScenePart[]; labels: SceneLabels }) => ReactNode>> = {
  automotive: CarExplorer,
  packaging: PackagingScene,
  construction: HouseScene,
  electrical: ElectricalScene,
  medical: MedicalScene,
  consumer: ConsumerScene,
  industrial: IndustrialScene,
  textile: TextileScene,
};

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => MARKETS.map((m) => ({ locale, slug: m.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const m = getMarket(slug);
  return m ? pageMeta(locale, `/markets/${slug}`, { title: pick(m.name, locale), description: pick(m.blurb, locale) }) : {};
}

export default async function MarketPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const m = getMarket(slug);
  if (!m) notFound();
  const t = await getTranslations('markets');
  const scene = MARKET_SCENES[m.slug];
  const Scene = SCENES[m.slug];
  const list = polymersForMarket(slug).map((p) => ({ ...p, entry: POLYMER_INDEX.find((x) => x.slug === p.slug) })).filter((p) => p.entry);

  return (
    <article className="space-y-8">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(MARKET_PHOTOS[m.slug])} alt="" className="absolute inset-0 size-full object-cover opacity-70" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(22_25_29/0.95)_30%,rgb(22_25_29/0.4))]" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-16">
          <Link href="/markets" className="text-sm text-teal hover:underline">← {t('back')}</Link>
          <h1 className="mt-3 font-display text-[2.2rem] font-bold leading-tight sm:text-5xl">{pick(m.name, locale)}</h1>
          <p className="mt-3 max-w-[52ch] text-[17px] text-[#B8C4D3]">{pick(m.blurb, locale)}</p>
          <p className="mt-4 text-sm font-medium text-teal">{t('count', { count: list.length })}</p>
        </div>
      </header>
      {scene && Scene && (
        <section className="space-y-4">
          <div className="max-w-3xl">
            <h2 className="font-display text-[1.75rem] font-bold leading-tight text-fg sm:text-[2rem]">{pick(scene.title, locale)}</h2>
            <p className="mt-2 text-fg-muted">{pick(scene.lead, locale)}</p>
          </div>
          <Scene
            parts={scene.parts.map((p) => ({
              key: p.key,
              area: p.area,
              name: pick(p.name, locale),
              why: pick(p.why, locale),
              polymers: p.polymers.map((s) => {
                const e = POLYMER_INDEX.find((x) => x.slug === s)!;
                return { slug: s, abbr: e.abbreviation, name: pick(e.name, locale) };
              }),
            }))}
            labels={{
              title: pick(scene.title, locale),
              all: t('car.all'),
              areas: Object.fromEntries(scene.areas.map((a) => [a.key, pick(a.name, locale)])),
              why: t('car.why'),
              polymers: t('car.polymers'),
              hint: t('car.hint'),
            }}
          />
          <h2 className="pt-6 font-display text-xl font-bold text-fg">{t('car.listTitle')}</h2>
        </section>
      )}
      <DraftNote />
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map(({ slug: s, entry, applications }) => (
          <li key={s}>
            <Link href={`/polymers/${s}`} className="group flex h-full flex-col rounded-xl border border-border bg-surface p-4 hover:border-primary/60">
              <span className="flex items-baseline gap-2">
                <span className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-xs font-medium text-fg">{entry!.abbreviation}</span>
                <span className="font-display font-bold leading-tight text-fg group-hover:text-primary">{pick(entry!.name, locale)}</span>
              </span>
              <span className="mt-2 text-xs text-fg-muted">{t('matched')}</span>
              <ul className="mt-1 space-y-0.5 text-sm text-fg">
                {pick(applications, locale).map((a) => (
                  <li key={a} className="flex gap-2"><span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-accent" />{a}</li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
