import { POLYMER_OVERVIEWS } from './polymers';
import type { Bi } from './types';

/**
 * Application areas ("markets"), derived from the qualitative `applications` lines of the polymer overviews.
 * A polymer belongs to a market when one of its English application lines contains one of the keywords.
 * No ranking and no numbers: the list only says where each polymer is typically used.
 */
export interface Market {
  slug: 'automotive' | 'packaging' | 'electrical' | 'medical' | 'construction' | 'consumer' | 'industrial' | 'textile';
  name: Bi<string>;
  blurb: Bi<string>;
  keywords: string[];
}

export const MARKETS: Market[] = [
  {
    slug: 'automotive',
    name: { en: 'Automotive', tr: 'Otomotiv' },
    blurb: { en: 'Interior trim, under-the-hood parts, fuel systems and bumpers.', tr: 'İç trim, motor bölmesi parçaları, yakıt sistemleri ve tamponlar.' },
    keywords: ['automotive', 'car ', 'vehicle', 'fuel', 'under-the-hood', 'under-bonnet', 'bumper'],
  },
  {
    slug: 'packaging',
    name: { en: 'Packaging', tr: 'Ambalaj' },
    blurb: { en: 'Films, bottles, caps and closures, trays and food-contact containers.', tr: 'Film, şişe, kapak, tepsi ve gıdayla temas eden kaplar.' },
    keywords: ['packaging', 'bottle', 'film', 'container', 'food contact', 'caps', 'closure', 'tray'],
  },
  {
    slug: 'electrical',
    name: { en: 'Electrical and electronics', tr: 'Elektrik ve elektronik' },
    blurb: { en: 'Connectors, housings, cable insulation and switchgear.', tr: 'Konnektörler, muhafazalar, kablo yalıtımı ve şalt parçaları.' },
    keywords: ['electrical', 'electronic', 'connector', 'cable', 'wire', 'switch', 'insulat'],
  },
  {
    slug: 'medical',
    name: { en: 'Medical and healthcare', tr: 'Medikal ve sağlık' },
    blurb: { en: 'Devices, disposables, tubing and implants.', tr: 'Cihazlar, tek kullanımlık ürünler, hortumlar ve implantlar.' },
    keywords: ['medical', 'surgical', 'implant', 'syringe', 'catheter', 'pharma', 'dental'],
  },
  {
    slug: 'construction',
    name: { en: 'Building and construction', tr: 'Yapı ve inşaat' },
    blurb: { en: 'Pipes, profiles, roofing, flooring and insulation.', tr: 'Boru, profil, çatı, zemin kaplama ve yalıtım.' },
    keywords: ['construction', 'pipe', 'window', 'profile', 'roof', 'floor', 'building'],
  },
  {
    slug: 'consumer',
    name: { en: 'Consumer goods', tr: 'Tüketici ürünleri' },
    blurb: { en: 'Household goods, appliances, toys, sports and furniture.', tr: 'Ev eşyaları, beyaz eşya, oyuncak, spor ürünleri ve mobilya.' },
    keywords: ['household', 'appliance', 'toy', 'sport', 'consumer', 'kitchen', 'furniture'],
  },
  {
    slug: 'industrial',
    name: { en: 'Machinery and industrial parts', tr: 'Makine ve endüstriyel parçalar' },
    blurb: { en: 'Gears, bearings, seals, pumps, valves and conveyor parts.', tr: 'Dişliler, yataklar, contalar, pompa, vana ve konveyör parçaları.' },
    keywords: ['gear', 'bearing', 'seal', 'pump', 'valve', 'machine', 'conveyor'],
  },
  {
    slug: 'textile',
    name: { en: 'Fibres and textiles', tr: 'Lif ve tekstil' },
    blurb: { en: 'Fibres, yarns, non-wovens and carpets.', tr: 'Lifler, iplikler, dokusuz yüzeyler ve halılar.' },
    keywords: ['fibre', 'fiber', 'textile', 'yarn', 'carpet', 'non-woven'],
  },
];

export const getMarket = (slug: string) => MARKETS.find((m) => m.slug === slug);

/** Polymers typically used in a market, in catalogue order, each with the application lines that matched. */
export function polymersForMarket(slug: string): { slug: string; applications: Bi<string[]> }[] {
  const m = getMarket(slug);
  if (!m) return [];
  const out: { slug: string; applications: Bi<string[]> }[] = [];
  for (const o of POLYMER_OVERVIEWS) {
    const idx = o.applications.en.flatMap((line, i) => (m.keywords.some((k) => line.toLowerCase().includes(k)) ? [i] : []));
    if (idx.length) out.push({ slug: o.slug, applications: { en: idx.map((i) => o.applications.en[i]!), tr: idx.map((i) => o.applications.tr[i]!) } });
  }
  return out;
}
