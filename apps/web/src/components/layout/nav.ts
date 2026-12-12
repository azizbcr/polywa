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
