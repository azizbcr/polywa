import type { Bi } from './types';

/**
 * Burn test ("Yakma Testi") identification guide.
 *
 * SOURCE RULE (aziz, 2026-12-21): every technical statement on the page comes only from BURN_SOURCES below.
 * The polymer records (density, burn behaviour, Tm/Tg, source numbers) are aziz's data, copied as given:
 * do not change values, add polymers or add sources without his say-so. To add a material later, append a
 * record to BURN_POLYMERS with its `expect` answers and `sources`; the wizard, table and detail cards pick it up.
 */

export type BurnQuestionKey = 'float' | 'ignite' | 'remove' | 'drip' | 'flame' | 'smoke' | 'smell' | 'extra';

/** What the little scene on an option card shows. */
export type BurnScene =
  | { kind: 'float'; floats: boolean }
  | { kind: 'flame'; flame?: 'blueYellow' | 'brightSooty' | 'greenEdge' | 'invisibleBlue' | 'none' | 'small'; smoke?: 'whiteLittle' | 'blackSoot' | 'little' | 'whiteSharp'; drip?: 'burningDrips' | 'dullDrips' | 'chars'; selfExt?: boolean; extra?: 'crackle' | 'ash' | 'softens' };

export interface BurnOption {
  key: string;
  label: Bi<string>;
  scene?: BurnScene;
}

export interface BurnQuestion {
  key: BurnQuestionKey;
  title: Bi<string>;
  hint?: Bi<string>;
  /** Score multiplier. Float, smell and "after removing the flame" are the most telling (aziz's brief). */
  weight: number;
  /** A contradicting answer on a distinctive question costs points instead of scoring zero. */
  distinctive?: boolean;
  multi?: boolean;
  optional?: boolean;
  /** Source numbers shown next to the question. */
  cite?: number[];
  options: BurnOption[];
}

export interface BurnExpectation {
  full: string[];
  partial?: string[];
}

export interface BurnPolymer {
  slug: string;
  abbr: string;
  name: Bi<string>;
  /** Polywa material page that holds the summary and typical uses. */
  page: string;
  density: { min: number; max: number };
  thermal: { kind: 'tm' | 'tg'; text: string };
  /** Table cells, as given in aziz's data. */
  cells: Record<'ignite' | 'remove' | 'drip' | 'flame' | 'smoke' | 'smell', Bi<string>>;
  /** Expected wizard answers. A question with no entry is neutral for this polymer. */
  expect: Partial<Record<BurnQuestionKey, BurnExpectation>>;
  sources: number[];
}

export interface BurnSource {
  n: number;
  title: string;
  url?: string;
  note?: Bi<string>;
}

export const BURN_SOURCES: BurnSource[] = [
  { n: 1, title: 'TWI – "How, using simple manual tests, can I identify an unknown plastic material?"', url: 'https://www.twi-global.com/technical-knowledge/faqs/faq-how-using-simple-manual-tests-can-i-identify-an-unknown-plastic-material' },
  { n: 2, title: 'Boedeker Plastics – "Using The Burn Test to Identify Plastic Materials"', url: 'https://www.boedeker.com/Technical-Resources/Technical-Library/Plastic-Identification' },
  { n: 3, title: 'Cornell Üniversitesi – "Identifying Plastic Resins"', url: 'https://ecommons.cornell.edu/bitstream/handle/1813/42332/IdentifyingPlasticResinsRev2016Jan29.pdf' },
  { n: 4, title: 'H. Saechtling – "Plastics Identification Table"', url: 'https://www.fh-erfurt.de/fileadmin/Dokumente/Module/BKR/Orbit/Analytics/e/3_5_06-Formula-Plastics-Identification-Table.pdf', note: { tr: 'Plastik Tanıma Tablosu', en: 'Plastics identification table' } },
  { n: 5, title: '', note: { tr: 'Yüzdürme testi ve yoğunluk aralıkları için: [3] numaralı Cornell rehberindeki batma/yüzme akış şeması ve yoğunluk tablosu.', en: 'For the float test and density ranges: the sink/float flowchart and density table in the Cornell guide [3].' } },
];

export const BURN_QUESTIONS: BurnQuestion[] = [
  {
    key: 'float', weight: 2, distinctive: true, cite: [3],
    title: { tr: 'Suda yüzüyor mu?', en: 'Does it float in water?' },
    hint: { tr: 'Küçük bir parçayı bir bardak suya at, çalkala ve bekle.', en: 'Drop a small piece into a glass of water, shake and wait.' },
    options: [
      { key: 'floats', label: { tr: 'Yüzüyor', en: 'Floats' }, scene: { kind: 'float', floats: true } },
      { key: 'sinks', label: { tr: 'Batıyor', en: 'Sinks' }, scene: { kind: 'float', floats: false } },
    ],
  },
  {
    key: 'ignite', weight: 1,
    title: { tr: 'Tutuşma', en: 'Ignition' },
    hint: { tr: 'Numunenin ucunu alevde birkaç saniye tut.', en: 'Hold the tip of the sample in the flame for a few seconds.' },
    options: [
      { key: 'easy', label: { tr: 'Kolay tutuşuyor', en: 'Ignites easily' }, scene: { kind: 'flame', flame: 'blueYellow' } },
      { key: 'hard', label: { tr: 'Zor tutuşuyor', en: 'Hard to ignite' }, scene: { kind: 'flame', flame: 'small' } },
      { key: 'none', label: { tr: 'Tutuşmuyor', en: 'Does not ignite' }, scene: { kind: 'flame', flame: 'none' } },
    ],
  },
  {
    key: 'remove', weight: 2, distinctive: true,
    title: { tr: 'Alevden çekince ne oluyor?', en: 'What happens when you take it out of the flame?' },
    options: [
      { key: 'continues', label: { tr: 'Yanmaya devam ediyor', en: 'Keeps burning' }, scene: { kind: 'flame', flame: 'blueYellow' } },
      { key: 'selfExt', label: { tr: 'Kendiliğinden sönüyor', en: 'Goes out by itself' }, scene: { kind: 'flame', flame: 'blueYellow', selfExt: true } },
    ],
  },
  {
    key: 'drip', weight: 1,
    title: { tr: 'Damlama', en: 'Dripping' },
    options: [
      { key: 'burningDrips', label: { tr: 'Yanarak damlıyor', en: 'Drips while burning' }, scene: { kind: 'flame', flame: 'blueYellow', drip: 'burningDrips' } },
      { key: 'dullDrips', label: { tr: 'Damlıyor ama sönük', en: 'Drips, drops go out' }, scene: { kind: 'flame', flame: 'blueYellow', drip: 'dullDrips' } },
      { key: 'chars', label: { tr: 'Damlamıyor, kömürleşiyor', en: 'No drips, it chars' }, scene: { kind: 'flame', flame: 'small', drip: 'chars' } },
    ],
  },
  {
    key: 'flame', weight: 1,
    title: { tr: 'Alev rengi', en: 'Flame colour' },
    options: [
      { key: 'blueYellow', label: { tr: 'Mavi tabanlı sarı', en: 'Yellow with a blue base' }, scene: { kind: 'flame', flame: 'blueYellow' } },
      { key: 'brightSooty', label: { tr: 'Parlak sarı, isli', en: 'Bright yellow, sooty' }, scene: { kind: 'flame', flame: 'brightSooty' } },
      { key: 'greenEdge', label: { tr: 'Yeşil kenarlı sarı', en: 'Yellow with green edges' }, scene: { kind: 'flame', flame: 'greenEdge' } },
      { key: 'invisibleBlue', label: { tr: 'Neredeyse görünmez mavi', en: 'Almost invisible blue' }, scene: { kind: 'flame', flame: 'invisibleBlue' } },
    ],
  },
  {
    key: 'smoke', weight: 1,
    title: { tr: 'Duman', en: 'Smoke' },
    hint: { tr: 'Alev sönerken ya da söndükten hemen sonra bak.', en: 'Look while the flame dies or right after.' },
    options: [
      { key: 'whiteLittle', label: { tr: 'Beyaz, az', en: 'White, little' }, scene: { kind: 'flame', flame: 'blueYellow', smoke: 'whiteLittle' } },
      { key: 'blackSoot', label: { tr: 'Siyah, isli, havada parçacıklar uçuşuyor', en: 'Black, sooty, flakes floating in the air' }, scene: { kind: 'flame', flame: 'brightSooty', smoke: 'blackSoot' } },
      { key: 'little', label: { tr: 'Az ya da hiç', en: 'Little or none' }, scene: { kind: 'flame', flame: 'blueYellow', smoke: 'little' } },
      { key: 'whiteSharp', label: { tr: 'Beyaz, keskin', en: 'White, pungent' }, scene: { kind: 'flame', flame: 'greenEdge', smoke: 'whiteSharp' } },
    ],
  },
  {
    key: 'smell', weight: 2, distinctive: true,
    title: { tr: 'Koku neye benziyor?', en: 'What does the smell remind you of?' },
    hint: { tr: 'Alev tamamen söndükten sonra dumanı elinle kendine doğru yelpazele; doğrudan koklama.', en: 'Once the flame is fully out, waft the fumes towards you with your hand; never sniff directly.' },
    options: [
      { key: 'candle', label: { tr: 'Mum / parafin', en: 'Candle / paraffin' } },
      { key: 'oilyCandle', label: { tr: 'Yağımsı, keskin mum', en: 'Oily, sharper candle' } },
      { key: 'styrene', label: { tr: 'Tatlımsı, çiçeksi (stiren)', en: 'Sweetish, floral (styrene)' } },
      { key: 'rubber', label: { tr: 'Yanık lastik', en: 'Burnt rubber' } },
      { key: 'chlorine', label: { tr: 'Keskin klor / asit', en: 'Sharp chlorine / acid' } },
      { key: 'hair', label: { tr: 'Yanık saç / boynuz', en: 'Burnt hair / horn' } },
      { key: 'fruity', label: { tr: 'Meyvemsi, tatlı', en: 'Fruity, sweet' } },
      { key: 'formaldehyde', label: { tr: 'Keskin, göz yakan (formaldehit)', en: 'Sharp, stings the eyes (formaldehyde)' } },
      { key: 'phenolic', label: { tr: 'Fenolik / ilaç kokusu', en: 'Phenolic / medicinal' } },
    ],
  },
  {
    key: 'extra', weight: 1, multi: true, optional: true,
    title: { tr: 'Ek gözlem', en: 'Anything else?' },
    hint: { tr: 'İsteğe bağlı, birden fazla seçebilirsin.', en: 'Optional, pick any that apply.' },
    options: [
      { key: 'crackle', label: { tr: 'Çıtırdama sesi', en: 'Crackling sound' }, scene: { kind: 'flame', flame: 'brightSooty', extra: 'crackle' } },
      { key: 'ash', label: { tr: 'Söndükten sonra kül veya iskelet kalıyor', en: 'Ash or a skeleton is left after it goes out' }, scene: { kind: 'flame', flame: 'none', extra: 'ash' } },
      { key: 'softens', label: { tr: 'Yumuşayıp uzuyor', en: 'Softens and stretches' }, scene: { kind: 'flame', flame: 'brightSooty', extra: 'softens' } },
    ],
  },
];

const PE_CELLS = {
  ignite: { tr: 'Kolay', en: 'Easy' },
  remove: { tr: 'Yanmaya devam eder', en: 'Keeps burning' },
  drip: { tr: 'Yanarak damlar', en: 'Drips while burning' },
  flame: { tr: 'Mavi tabanlı sarı', en: 'Yellow, blue base' },
  smoke: { tr: 'Söndürünce beyaz duman', en: 'White smoke once put out' },
  smell: { tr: 'Mum / parafin', en: 'Candle / paraffin' },
};
const PE_EXPECT: BurnPolymer['expect'] = {
  float: { full: ['floats'] },
  ignite: { full: ['easy'] },
  remove: { full: ['continues'] },
  drip: { full: ['burningDrips'] },
  flame: { full: ['blueYellow'] },
  smoke: { full: ['whiteLittle'] },
  smell: { full: ['candle'], partial: ['oilyCandle'] },
};

export const BURN_POLYMERS: BurnPolymer[] = [
  {
    slug: 'ldpe', abbr: 'LDPE', page: 'ldpe', name: { tr: 'Alçak yoğunluklu polietilen', en: 'Low-density polyethylene' },
    density: { min: 0.91, max: 0.93 }, thermal: { kind: 'tm', text: '~105–115' },
    cells: PE_CELLS, expect: PE_EXPECT, sources: [1, 2, 4, 5],
  },
  {
    slug: 'hdpe', abbr: 'HDPE', page: 'hdpe', name: { tr: 'Yüksek yoğunluklu polietilen', en: 'High-density polyethylene' },
    density: { min: 0.94, max: 0.97 }, thermal: { kind: 'tm', text: '~125–135' },
    cells: PE_CELLS, expect: PE_EXPECT, sources: [1, 2, 4, 5],
  },
  {
    slug: 'pp', abbr: 'PP', page: 'pp', name: { tr: 'Polipropilen', en: 'Polypropylene' },
    density: { min: 0.9, max: 0.91 }, thermal: { kind: 'tm', text: '~160–170' },
    cells: { ...PE_CELLS, smoke: { tr: 'Beyaz duman', en: 'White smoke' }, smell: { tr: 'Yağımsı, daha keskin mum', en: 'Oily, sharper candle' } },
    expect: { ...PE_EXPECT, smell: { full: ['oilyCandle'], partial: ['candle'] } },
    sources: [1, 2, 4, 5],
  },
  {
    slug: 'ps', abbr: 'PS', page: 'ps', name: { tr: 'Polistiren', en: 'Polystyrene' },
    density: { min: 1.04, max: 1.06 }, thermal: { kind: 'tg', text: '~100' },
    cells: {
      ignite: { tr: 'Kolay', en: 'Easy' }, remove: { tr: 'Devam eder', en: 'Keeps burning' }, drip: { tr: 'Damlayabilir', en: 'May drip' },
      flame: { tr: 'Parlak sarı, isli', en: 'Bright yellow, sooty' }, smoke: { tr: 'Yoğun siyah duman, uçuşan is parçaları', en: 'Dense black smoke, floating soot flakes' },
      smell: { tr: 'Tatlımsı, çiçeksi stiren', en: 'Sweetish, floral styrene' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: ['easy'] }, remove: { full: ['continues'] }, drip: { full: [], partial: ['burningDrips', 'dullDrips'] },
      flame: { full: ['brightSooty'] }, smoke: { full: ['blackSoot'] }, smell: { full: ['styrene'] },
    },
    sources: [1, 2, 4, 5],
  },
  {
    slug: 'abs', abbr: 'ABS', page: 'abs', name: { tr: 'Akrilonitril bütadien stiren', en: 'Acrylonitrile butadiene styrene' },
    density: { min: 1.03, max: 1.07 }, thermal: { kind: 'tg', text: '~105' },
    cells: {
      ignite: { tr: 'Kolay', en: 'Easy' }, remove: { tr: 'Devam eder', en: 'Keeps burning' }, drip: { tr: 'Yumuşar', en: 'Softens' },
      flame: { tr: 'Sarı, isli', en: 'Yellow, sooty' }, smoke: { tr: 'Siyah, isli, parçalı', en: 'Black, sooty, flaky' },
      smell: { tr: 'Yanık lastik ve stiren karışımı', en: 'Burnt rubber mixed with styrene' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: ['easy'] }, remove: { full: ['continues'] },
      flame: { full: ['brightSooty'] }, smoke: { full: ['blackSoot'] }, smell: { full: ['rubber'], partial: ['styrene'] }, extra: { full: ['softens'] },
    },
    sources: [1, 2, 4],
  },
  {
    slug: 'pvc', abbr: 'PVC', page: 'pvc', name: { tr: 'Polivinil klorür (sert)', en: 'Polyvinyl chloride (rigid)' },
    density: { min: 1.3, max: 1.45 }, thermal: { kind: 'tg', text: '~80' },
    cells: {
      ignite: { tr: 'Zor', en: 'Difficult' }, remove: { tr: 'Kendiliğinden söner', en: 'Goes out by itself' }, drip: { tr: 'Damlamaz, kömürleşir', en: 'No drips, chars' },
      flame: { tr: 'Yeşil kenarlı sarı', en: 'Yellow, green edges' }, smoke: { tr: 'Beyaz, keskin', en: 'White, pungent' }, smell: { tr: 'Klor / asit', en: 'Chlorine / acid' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: ['hard'], partial: ['none'] }, remove: { full: ['selfExt'] }, drip: { full: ['chars'] },
      flame: { full: ['greenEdge'] }, smoke: { full: ['whiteSharp'] }, smell: { full: ['chlorine'] },
    },
    sources: [1, 2, 4, 5],
  },
  {
    slug: 'pa', abbr: 'PA6 / PA66', page: 'pa6', name: { tr: 'Poliamid (naylon)', en: 'Polyamide (nylon)' },
    density: { min: 1.13, max: 1.14 }, thermal: { kind: 'tm', text: '~220 / ~260' },
    cells: {
      ignite: { tr: 'Orta', en: 'Moderate' }, remove: { tr: 'Genelde kendiliğinden söner', en: 'Usually goes out by itself' }, drip: { tr: 'Damlar, ucu köpürür', en: 'Drips, tip froths' },
      flame: { tr: 'Mavi tabanlı sarı', en: 'Yellow, blue base' }, smoke: { tr: 'Az', en: 'Little' }, smell: { tr: 'Yanık saç / boynuz', en: 'Burnt hair / horn' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: [], partial: ['easy', 'hard'] }, remove: { full: ['selfExt'], partial: ['continues'] },
      drip: { full: ['burningDrips', 'dullDrips'] }, flame: { full: ['blueYellow'] }, smoke: { full: ['little'] }, smell: { full: ['hair'] },
    },
    sources: [1, 2, 4],
  },
  {
    slug: 'pc', abbr: 'PC', page: 'pc', name: { tr: 'Polikarbonat', en: 'Polycarbonate' },
    density: { min: 1.2, max: 1.2 }, thermal: { kind: 'tg', text: '~145–150' },
    cells: {
      ignite: { tr: 'Zor', en: 'Difficult' }, remove: { tr: 'Kendiliğinden söner', en: 'Goes out by itself' }, drip: { tr: 'Kömürleşir', en: 'Chars' },
      flame: { tr: 'Sarı, isli', en: 'Yellow, sooty' }, smoke: { tr: 'Siyah', en: 'Black' }, smell: { tr: 'Fenolik', en: 'Phenolic' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: ['hard'] }, remove: { full: ['selfExt'] }, drip: { full: ['chars'] },
      flame: { full: ['brightSooty'] }, smoke: { full: ['blackSoot'] }, smell: { full: ['phenolic'] },
    },
    sources: [1, 2, 4],
  },
  {
    slug: 'pmma', abbr: 'PMMA', page: 'pmma', name: { tr: 'Polimetil metakrilat (akrilik)', en: 'Polymethyl methacrylate (acrylic)' },
    density: { min: 1.18, max: 1.18 }, thermal: { kind: 'tg', text: '~105' },
    cells: {
      ignite: { tr: 'Kolay', en: 'Easy' }, remove: { tr: 'Devam eder', en: 'Keeps burning' }, drip: { tr: 'Çıtırdar', en: 'Crackles' },
      flame: { tr: 'Parlak', en: 'Bright' }, smoke: { tr: 'Az', en: 'Little' }, smell: { tr: 'Meyvemsi, tatlı', en: 'Fruity, sweet' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: ['easy'] }, remove: { full: ['continues'] },
      flame: { full: [], partial: ['brightSooty'] }, smoke: { full: ['little'] }, smell: { full: ['fruity'] }, extra: { full: ['crackle'] },
    },
    sources: [1, 2, 4],
  },
  {
    slug: 'pom', abbr: 'POM', page: 'pom', name: { tr: 'Polioksimetilen (asetal)', en: 'Polyoxymethylene (acetal)' },
    density: { min: 1.41, max: 1.41 }, thermal: { kind: 'tm', text: '~165–175' },
    cells: {
      ignite: { tr: 'Kolay', en: 'Easy' }, remove: { tr: 'Devam eder', en: 'Keeps burning' }, drip: { tr: 'Damlar', en: 'Drips' },
      flame: { tr: 'Neredeyse görünmez mavi', en: 'Almost invisible blue' }, smoke: { tr: 'Az', en: 'Little' }, smell: { tr: 'Keskin formaldehit', en: 'Sharp formaldehyde' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: ['easy'] }, remove: { full: ['continues'] }, drip: { full: ['burningDrips', 'dullDrips'] },
      flame: { full: ['invisibleBlue'] }, smoke: { full: ['little'] }, smell: { full: ['formaldehyde'] },
    },
    sources: [1, 2, 4],
  },
  {
    slug: 'pet', abbr: 'PET', page: 'pet', name: { tr: 'Polietilen tereftalat', en: 'Polyethylene terephthalate' },
    density: { min: 1.34, max: 1.39 }, thermal: { kind: 'tm', text: '~250–260' },
    cells: {
      ignite: { tr: 'Orta', en: 'Moderate' }, remove: { tr: 'Yavaşça devam eder / söner', en: 'Burns on slowly / goes out' }, drip: { tr: 'Damlar', en: 'Drips' },
      flame: { tr: 'Sarı, isli', en: 'Yellow, sooty' }, smoke: { tr: 'Siyah', en: 'Black' }, smell: { tr: 'Tatlımsı', en: 'Sweetish' },
    },
    expect: {
      float: { full: ['sinks'] }, ignite: { full: [], partial: ['easy', 'hard'] }, remove: { full: ['continues', 'selfExt'] }, drip: { full: ['burningDrips', 'dullDrips'] },
      flame: { full: ['brightSooty'] }, smoke: { full: ['blackSoot'] }, smell: { full: [], partial: ['fruity', 'styrene'] },
    },
    sources: [1, 2, 4, 5],
  },
];

/** Fixed page copy (aziz's brief). */
export const BURN_TEXT = {
  intro: {
    tr: 'Yakma testi, bilinmeyen bir plastik parçasını küçük bir numuneyi yakıp alevini, dumanını, kokusunu ve damlamasını gözlemleyerek tanımaya çalışan hızlı bir yöntemdir. Sahada çok işe yarar ve doğru yönü gösterir, ama sonucu ön tanıdır. Katkılar ve dolgular davranışı değiştirebileceği için kesin tanımlama laboratuvar analiziyle yapılmalıdır.',
    en: 'The burn test is a quick way to identify an unknown plastic: you burn a small sample and watch its flame, smoke, smell and dripping. It is handy on the shop floor and points you in the right direction, but the result is only tentative. Additives and fillers can change the behaviour, so a firm identification needs laboratory analysis.',
  },
  safety: {
    tr: [
      'Küçük numune kullan, havalandırmalı ortamda çalış.',
      'Dumanı doğrudan koklama; alev tamamen söndükten sonra elinle kendine doğru yelpazele.',
      'PVC, POM, PTFE ve PU dumanları zararlıdır, uzun süre soluma.',
      'Yanan damlalara karşı yanmaz bir zemin kullan, yakında yangın söndürme imkânı olsun.',
    ],
    en: [
      'Use a small sample and work in a ventilated area.',
      'Do not sniff the smoke directly; once the flame is fully out, waft it towards you with your hand.',
      'PVC, POM, PTFE and PU fumes are harmful; do not breathe them for long.',
      'Work over a non-flammable surface because of burning drips, and keep a way to put out a fire close by.',
    ],
  },
  fillers: {
    tr: [
      'Alev geciktirici katkılı malzemeler (ör. FR-PP) kendiliğinden sönebilir ve PVC gibi davranabilir.',
      'Talk, kalsit veya cam elyaf dolgulu malzemede yanma sonrası belirgin kül ya da iskelet kalır; yoğunluk artar, PP bile batabilir.',
      'Blendler ve geri dönüşüm malzemeleri karışık sonuç verebilir.',
      'Pigment ve renk, duman ve alev görünümünü değiştirebilir.',
    ],
    en: [
      'Flame-retarded grades (e.g. FR-PP) can go out by themselves and behave like PVC.',
      'Talc, calcite or glass-fibre filled material leaves clear ash or a skeleton after burning; density goes up and even PP can sink.',
      'Blends and recycled material can give mixed results.',
      'Pigments and colour can change how the smoke and flame look.',
    ],
  },
  tableNote: {
    tr: 'Yoğunluk ve Tm/Tg değerleri dolgusuz malzemeler için tipik aralıklardır; kesin değer için ilgili malzemenin teknik veri föyüne (TDS) bakınız.',
    en: 'Density and Tm/Tg values are typical ranges for unfilled material; for exact values see the technical data sheet (TDS) of the material.',
  },
  footer: {
    tr: 'Yakma testi yön gösterici bir yöntemdir. Kesin tanımlama için DSC, FTIR ve yoğunluk ölçümü gibi laboratuvar analizleri önerilir. Bu sayfadaki bilgiler yukarıdaki kaynaklardan derlenmiştir.',
    en: 'The burn test is a pointer, not proof. For a firm identification, laboratory analyses such as DSC, FTIR and density measurement are recommended. The information on this page is compiled from the sources above.',
  },
} satisfies Record<string, Bi<string | string[]>>;

export type BurnAnswers = Partial<Record<BurnQuestionKey, string | string[]>>;

export interface BurnScore {
  polymer: BurnPolymer;
  score: number;
  max: number;
  percent: number;
}

const PE_PP = new Set(['ldpe', 'hdpe', 'pp']);

function scoreOne(p: BurnPolymer, answers: BurnAnswers, skip?: BurnQuestionKey) {
  let score = 0;
  let max = 0;
  for (const q of BURN_QUESTIONS) {
    if (q.key === skip) continue;
    const a = answers[q.key];
    if (a === undefined || a === 'unsure') continue;
    const e = p.expect[q.key];
    if (q.multi) {
      // Extra observations only add evidence; "ash" points at fillers and is handled as a warning.
      for (const k of (Array.isArray(a) ? a : [a]).filter((k) => k !== 'ash')) {
        max += 2 * q.weight;
        if (e?.full.includes(k)) score += 2 * q.weight;
        else if (e?.partial?.includes(k)) score += q.weight;
      }
      continue;
    }
    const k = a as string;
    max += 2 * q.weight;
    if (!e) score += q.weight; // no expectation recorded: neutral, half marks
    else if (e.full.includes(k)) score += 2 * q.weight;
    else if (e.partial?.includes(k)) score += q.weight;
    else if (q.distinctive) score -= q.weight;
  }
  return { score, max };
}

/** Ranks every polymer for the answers given. "unsure" answers don't count either way. */
export function scoreBurnTest(answers: BurnAnswers): BurnScore[] {
  return BURN_POLYMERS.map((polymer) => {
    const { score, max } = scoreOne(polymer, answers);
    const percent = max === 0 ? 0 : Math.round((Math.max(0, score) / max) * 100);
    return { polymer, score, max, percent };
  }).sort((a, b) => b.percent - a.percent || b.score - a.score);
}

export type BurnWarning = 'filledPolyolefin' | 'flameRetardant' | 'ash';

/** Automatic filler/additive hints for the result screen. */
export function burnWarnings(answers: BurnAnswers): BurnWarning[] {
  const out: BurnWarning[] = [];
  const ranked = (skip: BurnQuestionKey) =>
    BURN_POLYMERS.map((p) => ({ p, ...scoreOne(p, answers, skip) })).sort((a, b) => b.score / (b.max || 1) - a.score / (a.max || 1))[0]!;
  if (answers.float === 'sinks' && PE_PP.has(ranked('float').p.slug)) out.push('filledPolyolefin');
  if (answers.remove === 'selfExt' && PE_PP.has(ranked('remove').p.slug)) out.push('flameRetardant');
  const extra = answers.extra;
  if (Array.isArray(extra) ? extra.includes('ash') : extra === 'ash') out.push('ash');
  return out;
}
