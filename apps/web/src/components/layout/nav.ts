import { IconCompare, IconHome, IconMaterials, IconRecommend, IconTesting, IconCalculator, IconFlask, IconFactory, IconBook, IconAdditive, IconRecycle, IconMarkets, IconTag, IconQuality } from './Icons';

/** The bottom-bar tabs (mobile) and top tabs (desktop). Add new tabs here; the bar fits up to five comfortably. */
export const TABS = [
  { key: 'home', href: '/', Icon: IconHome },
  { key: 'materials', href: '/polymers', Icon: IconMaterials },
  { key: 'testing', href: '/test-methods', Icon: IconTesting },
  { key: 'compare', href: '/compare', Icon: IconCompare },
  { key: 'recommend', href: '/recommend', Icon: IconRecommend },
] as const;

/** Everything else stays one tap away: "More" menu and the home screen. */
export const MORE = [
  { key: 'quality', href: '/quality', Icon: IconQuality },
  { key: 'markets', href: '/markets', Icon: IconMarkets },
  { key: 'tradeNames', href: '/trade-names', Icon: IconTag },
  { key: 'calculators', href: '/calculators', Icon: IconCalculator },
  { key: 'formulations', href: '/formulations', Icon: IconFlask },
  { key: 'additives', href: '/additives', Icon: IconAdditive },
  { key: 'recycling', href: '/recycling', Icon: IconRecycle },
  { key: 'processes', href: '/processes', Icon: IconFactory },
  { key: 'glossary', href: '/glossary', Icon: IconBook },
] as const;

/**
 * Every section of the site in three groups. Drives the desktop strip, the "All sections" panel,
 * the phone menu and the home page index, so a section is never hidden behind a tiny "More" link.
 * Titles and one-line descriptions live in i18n under `sections.items.<key>`.
 */
export const SECTION_GROUPS = [
  { key: 'materials', items: [
    { key: 'library', href: '/materials' },
    { key: 'polymers', href: '/polymers', count: 'materials' },
    { key: 'markets', href: '/markets', count: 'markets' },
    { key: 'tradeNames', href: '/trade-names', count: 'tradeNames' },
    { key: 'chemicalResistance', href: '/chemical-resistance' },
    { key: 'additives', href: '/additives', count: 'additives' },
    { key: 'recycling', href: '/recycling' },
  ] },
  { key: 'production', items: [
    { key: 'processes', href: '/processes', count: 'processes' },
    { key: 'troubleshooting', href: '/processes/troubleshooting', count: 'defects' },
    { key: 'testing', href: '/test-methods', count: 'tests' },
    { key: 'burnTest', href: '/plastic-id' },
    { key: 'quality', href: '/quality' },
  ] },
  { key: 'tools', items: [
    { key: 'tools', href: '/tools' },
    { key: 'compare', href: '/compare' },
    { key: 'recommend', href: '/recommend' },
    { key: 'calculators', href: '/calculators', count: 'calculators' },
    { key: 'formulations', href: '/formulations' },
    { key: 'glossary', href: '/glossary', count: 'terms' },
  ] },
] as const;

/**
 * Sections shown directly on the desktop strip, ordered by how much people come for them (aziz, 2026-12-19):
 * the big content sections first; tools and the rest live in "All sections".
 * `from` is the first width that has room for it. */
export const STRIP = [
  { key: 'library', href: '/materials', from: 'md' },
  { key: 'processes', href: '/processes', from: 'md' },
  { key: 'troubleshooting', href: '/processes/troubleshooting', from: 'lg' },
  { key: 'testing', href: '/test-methods', from: 'lg' },
  { key: 'burnTest', href: '/plastic-id', from: 'xl' },
  { key: 'quality', href: '/quality', from: 'xl' },
  { key: 'about', href: '/about', from: 'xl' },
] as const;
