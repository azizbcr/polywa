import type { Bi } from './types';

/**
 * Chemical resistance, as published by the sources below. Nothing here is estimated:
 * - each row is a row of a source's own table, with the source's own rating code kept;
 * - a blank in the source ("-") stays blank, and a pair no source covers has no record ("no data" on the page);
 * - LEVEL_OF translates each source's code into three levels, using that source's own legend.
 * Unlike the editorial files, this one does hold numbers (concentration, temperature), always next to their source.
 */
export type ResistanceLevel = 'resistant' | 'limited' | 'not';
/** Verdict for a pair at room temperature. `depends` = the published ratings differ by concentration or by source. */
export type ResistanceVerdict = ResistanceLevel | 'depends' | 'none';

export type ChemicalGroup = 'acids' | 'bases' | 'oxidisers' | 'solvents' | 'alcohols' | 'hydrocarbons' | 'fuels' | 'water';

export interface Chemical {
  slug: string;
  group: ChemicalGroup;
  name: Bi<string>;
  formula?: string;
  /** Other names people type. */
  aliases?: string[];
}

export const CHEMICAL_GROUPS: { slug: ChemicalGroup; name: Bi<string> }[] = [
  { slug: 'solvents', name: { en: 'Solvents', tr: 'Çözücüler' } },
  { slug: 'alcohols', name: { en: 'Alcohols and glycols', tr: 'Alkoller ve glikoller' } },
  { slug: 'fuels', name: { en: 'Fuels and oils', tr: 'Yakıtlar ve yağlar' } },
  { slug: 'hydrocarbons', name: { en: 'Hydrocarbons', tr: 'Hidrokarbonlar' } },
  { slug: 'acids', name: { en: 'Acids', tr: 'Asitler' } },
  { slug: 'bases', name: { en: 'Bases', tr: 'Bazlar' } },
  { slug: 'oxidisers', name: { en: 'Oxidisers', tr: 'Oksitleyiciler' } },
  { slug: 'water', name: { en: 'Water and salt solutions', tr: 'Su ve tuz çözeltileri' } },
];

export const CHEMICALS: Chemical[] = [
  { slug: 'acetone', group: 'solvents', name: { en: 'Acetone', tr: 'Aseton' }, formula: 'C₃H₆O', aliases: ['propanone', 'propanon'] },
  { slug: 'mek', group: 'solvents', name: { en: 'Methyl ethyl ketone (MEK)', tr: 'Metil etil keton (MEK)' }, formula: 'C₄H₈O', aliases: ['butanone', 'bütanon'] },
  { slug: 'cyclohexanone', group: 'solvents', name: { en: 'Cyclohexanone', tr: 'Siklohekzanon' }, formula: 'C₆H₁₀O' },
  { slug: 'ethyl-acetate', group: 'solvents', name: { en: 'Ethyl acetate', tr: 'Etil asetat' }, formula: 'C₄H₈O₂' },
  { slug: 'diethyl-ether', group: 'solvents', name: { en: 'Diethyl ether', tr: 'Dietil eter' }, formula: 'C₄H₁₀O', aliases: ['eter', 'ether'] },
  { slug: 'thf', group: 'solvents', name: { en: 'Tetrahydrofuran (THF)', tr: 'Tetrahidrofuran (THF)' }, formula: 'C₄H₈O' },
  { slug: 'dmf', group: 'solvents', name: { en: 'Dimethylformamide (DMF)', tr: 'Dimetilformamid (DMF)' }, formula: 'C₃H₇NO' },
  { slug: 'dichloromethane', group: 'solvents', name: { en: 'Dichloromethane (methylene chloride)', tr: 'Diklorometan (metilen klorür)' }, formula: 'CH₂Cl₂', aliases: ['dcm'] },
  { slug: 'chloroform', group: 'solvents', name: { en: 'Chloroform', tr: 'Kloroform' }, formula: 'CHCl₃' },
  { slug: 'trichloroethylene', group: 'solvents', name: { en: 'Trichloroethylene', tr: 'Trikloroetilen' }, formula: 'C₂HCl₃', aliases: ['trikloretilen', 'tce'] },
  { slug: 'ethanol', group: 'alcohols', name: { en: 'Ethanol', tr: 'Etanol (etil alkol)' }, formula: 'C₂H₆O', aliases: ['alkol', 'alcohol'] },
  { slug: 'methanol', group: 'alcohols', name: { en: 'Methanol', tr: 'Metanol (metil alkol)' }, formula: 'CH₄O' },
  { slug: 'isopropanol', group: 'alcohols', name: { en: 'Isopropanol (IPA)', tr: 'İzopropanol (IPA)' }, formula: 'C₃H₈O', aliases: ['izopropil alkol', 'isopropyl alcohol'] },
  { slug: 'ethylene-glycol', group: 'alcohols', name: { en: 'Ethylene glycol', tr: 'Etilen glikol' }, formula: 'C₂H₆O₂', aliases: ['antifriz', 'antifreeze'] },
  { slug: 'glycerol', group: 'alcohols', name: { en: 'Glycerol', tr: 'Gliserin (gliserol)' }, formula: 'C₃H₈O₃', aliases: ['glycerine'] },
  { slug: 'petrol', group: 'fuels', name: { en: 'Petrol (gasoline)', tr: 'Benzin' } },
  { slug: 'diesel', group: 'fuels', name: { en: 'Diesel fuel', tr: 'Dizel (motorin)' }, aliases: ['mazot'] },
  { slug: 'kerosene', group: 'fuels', name: { en: 'Kerosene', tr: 'Gazyağı (kerosen)' } },
  { slug: 'mineral-oil', group: 'fuels', name: { en: 'Mineral oil', tr: 'Mineral yağ' } },
  { slug: 'motor-oil', group: 'fuels', name: { en: 'Motor oil', tr: 'Motor yağı' } },
  { slug: 'brake-fluid', group: 'fuels', name: { en: 'Brake fluid', tr: 'Fren hidroliği' } },
  { slug: 'vegetable-oil', group: 'fuels', name: { en: 'Vegetable oils', tr: 'Bitkisel yağlar' } },
  { slug: 'toluene', group: 'hydrocarbons', name: { en: 'Toluene', tr: 'Toluen' }, formula: 'C₇H₈' },
  { slug: 'xylene', group: 'hydrocarbons', name: { en: 'Xylene', tr: 'Ksilen' }, formula: 'C₈H₁₀' },
  { slug: 'benzene', group: 'hydrocarbons', name: { en: 'Benzene', tr: 'Benzen' }, formula: 'C₆H₆' },
  { slug: 'hexane', group: 'hydrocarbons', name: { en: 'Hexane', tr: 'Hekzan' }, formula: 'C₆H₁₄' },
  { slug: 'heptane', group: 'hydrocarbons', name: { en: 'Heptane', tr: 'Heptan' }, formula: 'C₇H₁₆' },
  { slug: 'cyclohexane', group: 'hydrocarbons', name: { en: 'Cyclohexane', tr: 'Siklohekzan' }, formula: 'C₆H₁₂' },
  { slug: 'hydrochloric-acid', group: 'acids', name: { en: 'Hydrochloric acid', tr: 'Hidroklorik asit (tuz ruhu)' }, formula: 'HCl' },
  { slug: 'sulfuric-acid', group: 'acids', name: { en: 'Sulfuric acid', tr: 'Sülfürik asit' }, formula: 'H₂SO₄', aliases: ['akü asidi', 'battery acid'] },
  { slug: 'nitric-acid', group: 'acids', name: { en: 'Nitric acid', tr: 'Nitrik asit (kezzap)' }, formula: 'HNO₃' },
  { slug: 'phosphoric-acid', group: 'acids', name: { en: 'Phosphoric acid', tr: 'Fosforik asit' }, formula: 'H₃PO₄' },
  { slug: 'hydrofluoric-acid', group: 'acids', name: { en: 'Hydrofluoric acid', tr: 'Hidroflorik asit' }, formula: 'HF' },
  { slug: 'acetic-acid', group: 'acids', name: { en: 'Acetic acid', tr: 'Asetik asit (sirke asidi)' }, formula: 'C₂H₄O₂', aliases: ['sirke', 'vinegar'] },
  { slug: 'formic-acid', group: 'acids', name: { en: 'Formic acid', tr: 'Formik asit' }, formula: 'CH₂O₂' },
  { slug: 'citric-acid', group: 'acids', name: { en: 'Citric acid', tr: 'Sitrik asit (limon tuzu)' }, formula: 'C₆H₈O₇' },
  { slug: 'lactic-acid', group: 'acids', name: { en: 'Lactic acid', tr: 'Laktik asit' }, formula: 'C₃H₆O₃' },
  { slug: 'sodium-hydroxide', group: 'bases', name: { en: 'Sodium hydroxide (caustic soda)', tr: 'Sodyum hidroksit (kostik)' }, formula: 'NaOH' },
  { slug: 'potassium-hydroxide', group: 'bases', name: { en: 'Potassium hydroxide', tr: 'Potasyum hidroksit' }, formula: 'KOH' },
  { slug: 'ammonia', group: 'bases', name: { en: 'Ammonia (aqueous)', tr: 'Amonyak (sulu)' }, formula: 'NH₃' },
  { slug: 'sodium-hypochlorite', group: 'oxidisers', name: { en: 'Sodium hypochlorite (bleach)', tr: 'Sodyum hipoklorit (çamaşır suyu)' }, formula: 'NaOCl' },
  { slug: 'hydrogen-peroxide', group: 'oxidisers', name: { en: 'Hydrogen peroxide', tr: 'Hidrojen peroksit (oksijenli su)' }, formula: 'H₂O₂' },
  { slug: 'water', group: 'water', name: { en: 'Distilled water', tr: 'Saf su' }, formula: 'H₂O' },
  { slug: 'sea-water', group: 'water', name: { en: 'Sea water', tr: 'Deniz suyu' } },
  { slug: 'sodium-chloride', group: 'water', name: { en: 'Sodium chloride (salt) solution', tr: 'Sodyum klorür (tuz) çözeltisi' }, formula: 'NaCl' },
];

export interface ResistanceSource {
  id: string;
  publisher: string;
  title: string;
  url: string;
  /** What the source says its ratings cover. */
  scope: Bi<string>;
  /** The source's ratings carry no temperature; they count as room temperature and are labelled "not stated". */
  noTemperature?: boolean;
  /** The source's own codes, in its own order, with the level each one is shown as. */
  codes: { code: string; level: ResistanceLevel; meaning: Bi<string> }[];
}

export const RESISTANCE_SOURCES: ResistanceSource[] = [
  {
    id: 'waters-farr',
    publisher: 'Waters & Farr / Hynds',
    title: 'Technical Guide, D3.1A Chemical Resistance Table (June 2016)',
    url: 'https://www.hynds.co.nz/wp-content/uploads/D3.1AChemicalResistanceTable.pdf',
    scope: { en: 'Pipe materials that are not under mechanical stress.', tr: 'Mekanik gerilme altında olmayan boru malzemeleri.' },
    codes: [
      { code: 'S', level: 'resistant', meaning: { en: 'satisfactory', tr: 'uygun' } },
      { code: 'L', level: 'limited', meaning: { en: 'limited', tr: 'sınırlı' } },
      { code: 'NS', level: 'not', meaning: { en: 'not satisfactory', tr: 'uygun değil' } },
    ],
  },
  {
    id: 'radici',
    publisher: 'RadiciGroup',
    title: 'Illustrative table of chemical resistance for our product range',
    url: 'https://www.radicigroup.com/documents/de6efb10-ad98-4e28-aacb-e5ab17a79b7d',
    scope: { en: 'Room temperature, short contact (up to some hours).', tr: 'Oda sıcaklığı, kısa süreli temas (en çok birkaç saat).' },
    codes: [
      { code: '•••', level: 'resistant', meaning: { en: 'excellent', tr: 'mükemmel' } },
      { code: '••', level: 'resistant', meaning: { en: 'good, slight changes possible', tr: 'iyi, hafif değişim olabilir' } },
      { code: '•', level: 'limited', meaning: { en: 'limited, prolonged contact can damage', tr: 'sınırlı, uzun temas zarar verebilir' } },
      { code: 'x', level: 'not', meaning: { en: 'not resistant', tr: 'dayanıksız' } },
    ],
  },
  {
    id: 'thermo',
    publisher: 'Thermo Scientific (Nalgene)',
    title: 'Labware Chemical Resistance Guide',
    url: 'https://documents.thermofisher.com/TFS-Assets/LCD/posters/LCD-Chemical-Resistance-Guide-GALSPCHEMRESPOSTER-EN.pdf',
    scope: { en: 'Laboratory ware, constant exposure, at 20 °C and 50 °C.', tr: 'Laboratuvar kapları, sürekli temas, 20 °C ve 50 °C.' },
    codes: [
      { code: 'E', level: 'resistant', meaning: { en: 'no damage after 30 days', tr: '30 gün sonunda hasar yok' } },
      { code: 'G', level: 'resistant', meaning: { en: 'little or no damage after 30 days', tr: '30 gün sonunda çok az hasar veya hasar yok' } },
      { code: 'F', level: 'limited', meaning: { en: 'some effect after 7 days', tr: '7 gün sonunda bir miktar etki' } },
      { code: 'N', level: 'not', meaning: { en: 'not recommended for continuous use', tr: 'sürekli kullanım önerilmez' } },
    ],
  },
  {
    id: 'zeus',
    publisher: 'Zeus',
    title: 'Chemical Resistance (PTFE, PEEK, PVDF)',
    url: 'https://www.zeusinc.com/resources/summary-material-properties/chemical-resistance/',
    scope: { en: 'At 20, 60 and 100 °C. The source asks for testing in the application; PEEK results can change with residual moulding stress and crystallinity.', tr: '20, 60 ve 100 °C. Kaynak, uygulamada deneme yapılmasını ister; PEEK sonucu kalıplamadan kalan gerilme ve kristallikle değişebilir.' },
    codes: [
      { code: 'R', level: 'resistant', meaning: { en: 'resistant', tr: 'dayanıklı' } },
      { code: 'LR', level: 'limited', meaning: { en: 'limited resistance', tr: 'sınırlı dayanım' } },
      { code: 'NR', level: 'not', meaning: { en: 'not recommended', tr: 'önerilmez' } },
    ],
  },
  {
    id: 'ensinger',
    publisher: 'Ensinger',
    title: 'Chemical resistance',
    url: 'https://www.ensingerplastics.com/-/media/ensinger/files/document-teaser-files/brochures/others/chemical-resistance-en.pdf?rev=-1',
    scope: { en: 'Standard climate, 23 °C. The source says the rating also depends on concentration, time and temperature. PET and PBT share one column.', tr: 'Standart iklim, 23 °C. Kaynak, sonucun derişim, süre ve sıcaklığa da bağlı olduğunu belirtir. PET ve PBT tek sütundadır.' },
    codes: [
      { code: '+', level: 'resistant', meaning: { en: 'resistant', tr: 'dayanıklı' } },
      { code: 'o', level: 'limited', meaning: { en: 'conditionally resistant', tr: 'koşullu dayanıklı' } },
      { code: '–', level: 'not', meaning: { en: 'not resistant', tr: 'dayanıksız' } },
    ],
  },
  {
    id: 'ipex-pvc',
    publisher: 'IPEX',
    title: 'PVC Chemical Resistance Guide, 2nd edition (2022)',
    url: 'https://ipexna.com/wp-content/uploads/2022/08/Chemical-Guide-usen-IPEX-PVC.pdf',
    scope: { en: 'Rigid PVC pipe, short immersion of unstressed strips at 23 °C and 60 °C.', tr: 'Sert PVC boru; gerilmesiz şeritlerin 23 °C ve 60 °C’de kısa süreli daldırma sonucu.' },
    codes: [
      { code: 'R', level: 'resistant', meaning: { en: 'generally resistant', tr: 'genel olarak dayanıklı' } },
      { code: 'C', level: 'limited', meaning: { en: 'less resistant, suitable for some conditions', tr: 'daha az dayanıklı, bazı koşullarda uygun' } },
      { code: 'N', level: 'not', meaning: { en: 'not resistant', tr: 'dayanıksız' } },
    ],
  },
  {
    id: 'ipex-seals',
    publisher: 'IPEX / FIP',
    title: 'EPDM & FKM Chemical Resistance Guide, 2nd edition',
    url: 'https://ipexna.com/wp-content/uploads/2023/12/chemical-guide-usen-ipex-epdm-fkm.pdf',
    scope: { en: 'EPDM and FKM seals in valves and fittings, at 20, 60 and 100 °C.', tr: 'Vana ve bağlantı parçalarındaki EPDM ve FKM contalar; 20, 60 ve 100 °C.' },
    codes: [
      { code: '1', level: 'resistant', meaning: { en: 'high resistance', tr: 'yüksek dayanım' } },
      { code: '2', level: 'limited', meaning: { en: 'limited resistance, shorter life', tr: 'sınırlı dayanım, ömür kısalır' } },
      { code: '3', level: 'not', meaning: { en: 'no resistance', tr: 'dayanıksız' } },
    ],
  },
  {
    id: 'trelleborg',
    publisher: 'Trelleborg Sealing Solutions',
    title: 'Materials Chemical Compatibility Guide (August 2012)',
    url: 'https://www.trelleborg.com/medical/-/media/tss-media-repository/healthcare-and-medical/pdfs/mat_chem_comp_gb_en.pdf?rev=-1',
    scope: { en: 'Rubber seals. Most rows give no temperature. The PUR column is polyester urethane rubber (AU).', tr: 'Kauçuk contalar. Çoğu satırda sıcaklık verilmez. PUR sütunu polyester üretan kauçuğudur (AU).' },
    noTemperature: true,
    codes: [
      { code: 'A', level: 'resistant', meaning: { en: 'very good, little or no effect', tr: 'çok iyi, etki yok veya çok az' } },
      { code: 'B', level: 'resistant', meaning: { en: 'good, some swelling and loss of properties', tr: 'iyi, bir miktar şişme ve özellik kaybı' } },
      { code: 'A/B', level: 'resistant', meaning: { en: 'between A and B', tr: 'A ile B arası' } },
      { code: 'B/C', level: 'limited', meaning: { en: 'between B and C', tr: 'B ile C arası' } },
      { code: 'C', level: 'limited', meaning: { en: 'limited, significant swelling', tr: 'sınırlı, belirgin şişme' } },
      { code: 'U', level: 'not', meaning: { en: 'unsuitable', tr: 'uygun değil' } },
    ],
  },
  {
    id: 'global-o-ring',
    publisher: 'Global O-Ring and Seal',
    title: 'Generic Chemical Compatibility Chart',
    url: 'https://www.globaloring.com/wp-content/uploads/2016/08/Generic_Chemical_Compatibility_Guide.pdf',
    scope: { en: 'O-rings. A general guide; the source asks for testing in the application and gives no temperature for most rows.', tr: 'O-ringler. Genel bir rehberdir; kaynak uygulamada deneme yapılmasını ister, çoğu satırda sıcaklık vermez.' },
    noTemperature: true,
    codes: [
      { code: '1', level: 'resistant', meaning: { en: 'satisfactory', tr: 'uygun' } },
      { code: '2', level: 'limited', meaning: { en: 'fair', tr: 'orta' } },
      { code: '3', level: 'not', meaning: { en: 'poor', tr: 'zayıf' } },
      { code: '4', level: 'not', meaning: { en: 'unsatisfactory', tr: 'uygun değil' } },
    ],
  },
  {
    id: 'sika',
    publisher: 'Sika Deutschland',
    title: 'Chemical Resistance List (2019), column Sika Permacor-2807 HS A',
    url: 'https://lva.sika.com/content/dam/dms/lv01/p/Chemical%20Resistance%20List_Version%202019.pdf',
    scope: { en: 'One two-component epoxy tank lining on steel, immersed for up to 60 months. Another epoxy or hardener can behave differently.', tr: 'Çelik üzerinde tek bir iki bileşenli epoksi tank kaplaması, 60 aya kadar daldırma. Başka bir epoksi veya sertleştirici farklı davranabilir.' },
    codes: [
      { code: '++', level: 'resistant', meaning: { en: 'resistant for at least 60 months', tr: 'en az 60 ay dayanıklı' } },
      ...[48, 12].map((n) => ({ code: `${n}+`, level: 'resistant' as const, meaning: { en: `passed a ${n}-month test`, tr: `${n} aylık deneyi geçti` } })),
      ...[48, 36, 24, 12, 6, 1].map((n) => ({ code: `${n}-`, level: 'limited' as const, meaning: { en: `held for ${n} months, not after`, tr: `${n} ay dayandı, sonra dayanmadı` } })),
      { code: '0', level: 'not', meaning: { en: 'not resistant', tr: 'dayanıksız' } },
    ],
  },
];

/** `tempC: null` = the source says "room temperature", or gives none (`noTemperature`). */
interface Column { polymer: string; tempC: number | null }
interface ResistanceTable { source: string; columns: Column[]; /** "chemical | concentration as printed | one code per column, '-' = blank" */ rows: string }

const c = (tempC: number | null, ...polymers: string[]): Column[] => polymers.map((polymer) => ({ polymer, tempC }));

const TABLES: ResistanceTable[] = [
  {
    source: 'waters-farr',
    columns: [...c(20, 'hdpe'), ...c(60, 'hdpe'), ...c(20, 'pp'), ...c(60, 'pp'), ...c(100, 'pp')],
    rows: `
acetone | 100% | L L S S -
acetic-acid | 10% | S S S S S
acetic-acid | ≤40% | S - S S -
acetic-acid | 50% | S - S S L
acetic-acid | 60% | S S - - -
acetic-acid | >96% | S L S L NS
ammonia | sat. | S S S S -
benzene | 100% | L L L NS NS
chloroform | 100% | NS NS L NS NS
citric-acid | 10% | S S S S S
citric-acid | 25% | S S S S S
citric-acid | sat. | S S S S S
cyclohexane |  | NS NS S - -
cyclohexanone | 100% | S L L NS NS
dichloromethane | 100% | NS NS L NS NS
diesel |  | S L L NS -
diethyl-ether | 100% | L - S L -
dmf | 100% | S S S S -
ethanol | 35% | S S - - -
ethanol | ≤95% | - - S S S
ethanol | 100% | S S - - -
ethyl-acetate | 100% | S NS L NS NS
ethylene-glycol | 100% | S S S S S
formic-acid | 10% | S S S S L
formic-acid | 50% | S S S - -
formic-acid | 85% | S S S NS NS
formic-acid | 98–100% | S S - - -
petrol |  | L L NS NS NS
glycerol | 100% | S S S S S
heptane | 100% | L NS L NS NS
hexane | 100% | S L S L -
hydrochloric-acid | ≤20% | S S S S S
hydrochloric-acid | 30% | S S S L L
hydrochloric-acid | conc. | S S S - -
hydrofluoric-acid | ≤40% | S S S - -
hydrofluoric-acid | 60% | S L - - -
hydrogen-peroxide | ≤30% | S S S L -
hydrogen-peroxide | 90% | S NS - - -
isopropanol | 100% | S S S S S
lactic-acid | ≤90% | S S S S -
lactic-acid | ≤100% | S S - - -
methanol | 5% | - - S L L
methanol | 100% | S S S - -
mek | 100% | S L S - -
mineral-oil |  | S L S L NS
motor-oil |  | S S S L -
nitric-acid | 25% | S S S NS NS
nitric-acid | 40–50% | L NS L NS NS
phosphoric-acid | ≤85% | S S S S S
potassium-hydroxide | ≤50% | S S S S S
sea-water |  | S S S S S
sodium-chloride | sat. | S S S S -
sodium-hydroxide | ≤50% | S S S L L
sodium-hypochlorite | 5% | S S S S -
sodium-hypochlorite | 10–15% | S S S - -
sodium-hypochlorite | 20% | - - L L NS
sulfuric-acid | ≤10% | S S S S S
sulfuric-acid | 30% | S S S S -
sulfuric-acid | 50% | S S S L L
sulfuric-acid | 70% | S L S L L
sulfuric-acid | 80% | S NS S L L
sulfuric-acid | 96% | L NS S L NS
sulfuric-acid | 98% | L NS L NS NS
thf | 100% | NS NS L NS NS
toluene | 100% | L NS L NS NS
trichloroethylene | 100% | NS NS NS NS NS
vegetable-oil |  | S S S S -
water |  | S S S S S
xylene | 100% | L NS NS NS NS`,
  },
  {
    source: 'radici',
    columns: c(null, 'pa66', 'pa6', 'pa610', 'pa612', 'ppa', 'pbt', 'pps'),
    rows: `
acetone |  | •• •• ••• ••• ••• •• •••
acetic-acid | 5% | •• •• •• •• •• ••• •••
acetic-acid | 10% | • • •• •• •• ••• •••
acetic-acid | conc. | x x x x • • •••
ammonia | 10% | ••• ••• ••• ••• ••• ••• •••
brake-fluid |  | ••• ••• ••• ••• ••• ••• •••
chloroform |  | • • • • •• • •••
cyclohexane |  | ••• ••• ••• ••• ••• ••• •••
diesel |  | ••• ••• ••• ••• ••• ••• •••
ethyl-acetate |  | ••• ••• ••• ••• ••• • •••
hexane |  | ••• ••• ••• ••• ••• ••• •••
hydrochloric-acid | <10% | x x x • • ••• •••
hydrogen-peroxide | 30% | x x x x x ••• ••
kerosene |  | ••• ••• ••• ••• ••• ••• •••
mek |  | ••• ••• ••• ••• ••• •• •••
methanol | conc. | •• •• •• •• •• ••• •••
mineral-oil |  | ••• ••• ••• ••• ••• ••• •••
formic-acid | dil. | • • •• •• •• ••• •••
formic-acid | >10% | x x x x x • ••
lactic-acid | <10% | ••• ••• ••• ••• •• ••• •••
lactic-acid | >90% | x x • • •• x •••
phosphoric-acid | 10% | x x x x • x •••
nitric-acid | <10% | x x x x • ••• •••
nitric-acid | conc. | x x x x x x •
potassium-hydroxide | 10% | ••• ••• ••• ••• ••• • •••
potassium-hydroxide | 50% | • • •• •• ••• x •••
sodium-hydroxide | 10% | ••• ••• ••• ••• ••• • •••
sodium-hydroxide | 50% | • • ••• ••• ••• x •••
sodium-hypochlorite | 10% | • • • • • •• •••
sulfuric-acid | <10% | • • • • • ••• •••
sulfuric-acid | <38% | x x x x x •• ••
sulfuric-acid | conc. | x x x x x x ••
toluene |  | ••• ••• ••• ••• ••• ••• ••
xylene |  | ••• ••• ••• ••• ••• ••• •••`,
  },
  {
    // Two columns per resin (20 °C, 50 °C), read from the PDF by position. PVC = tubing (flexible, so PVC-P), TPE and
    // silicone = gaskets, PUR = thermoplastic polyurethane per the guide's own key. Left out on purpose, because the printed
    // rating contradicts well-known behaviour: PETG in THF, diethyl ether and strong sulfuric acid; PMMA in strong sulfuric acid.
    source: 'thermo',
    columns: ['ldpe', 'lldpe', 'hdpe', 'pp', 'pmp', 'fep', 'pfa', 'etfe', 'petg', 'pc', 'psu', 'ps', 'pmma', 'tpe', 'vmq', 'pvc-p', 'tpu'].flatMap((p) => [...c(20, p), ...c(50, p)]),
    rows: `
acetic-acid | <5% | E E E E E E E E E E E E E E E E F N E G E E E G E G E G E G E G G F
acetic-acid | 20% | G F G F E G E E E E E E E E E E N N G F E E E G F N E G F F G N F N
acetic-acid | glacial | G N G N E G E G E G E E E E E G N N N N G F F N N N G F N N N N N N
acetone | pure | G N G F F N F N E G E E E E G N N N N N F N N N N N N N N N N N N N
ammonia | 10% | E E E E E E E E E E E E E E E E F N N N E G E F E G E G E G G F G F
ammonia | conc. | E G E G E E E G E G E E E E E E N N N N G G G F E F E G E G G F F N
citric-acid | pure | G F G F E G E E E E E E E E E E G F E E E E E E E G E E E G F N G F
formic-acid | 10% | E G E G E E E E E G E E E E E E - - E E E E E E E G E G F F E G F N
formic-acid | 85% | G G E G E E E G E F E E E E E E - - F N G F G F N N G F F F N N N N
hydrochloric-acid | 1 N | E E E E E E E E E E E E E E E E G F E G E G E E G G E G E G G F F N
hydrochloric-acid | 6 N | E E E E E E E G E E E E E E E E G F G F G F E G N N G F N N F N N N
hydrochloric-acid | 37% | E E E E E E E G E E E E E E E E F N F N F N E G N N G F N N F N N N
hydrofluoric-acid | pure | E G E E E E E G E G E E E E E G N N N N F N F N N N N N N N N N N N
hydrogen-peroxide | 3% | E E E E E E E E E E E E E E E E G - E G E G E G E F E G E G E G E G
hydrogen-peroxide | 30% | E G E G E E E F E G E E E E E E G - E G E G E G F N G F E G G N F N
lactic-acid | 100% | E G E G E E E G E G E E E E E E N N E G E G E E E E G F E E G F N N
nitric-acid | 10% | E E E E E E E E E E E E E E E E F N G G G G E G G N N N F F E F N N
nitric-acid | 50% | G F G F F N F N F N E E E E E G N N F F F F F N N N N N N N F N N N
nitric-acid | 70% | F N F N F N N N F N E E E E F N N N F N F N N N N N N N N N N N N N
phosphoric-acid | 10% | E E E E E E E E E E E E E E E E - - E E E E E E E F E G E G E G E G
phosphoric-acid | 88% | E G E E E G E G E G E E E E E E N N E G E E E G N N E G N N G F N N
potassium-hydroxide | 5% | E E E E E E E E E E E E E E E E F F N N E G E E E E E G E G E G N N
potassium-hydroxide | conc. | G G G G E G E F E E E E E E E G N N N N G F E E E G E G N N G N N N
sodium-hydroxide | 10% | E E E E E E E E E E E E E E E E F N N N G F E E E E E G F F G N N N
sodium-hydroxide | 50% | G G G G E E E E E G E E E E E G N N N N G F E G E N E G N N F N N N
sodium-hypochlorite | 12.5% | E F E E E G G N E E E E E E E E F N G F G F E G E E G F F F F N G F
sulfuric-acid | 10% | E E E E E E E G E E E E E E E E E - E G E G E G E E G F N N E G N N
sulfuric-acid | 50% | E G E G E G G F E G E E E E E E - - G F G G E G - - N N N N F N N N
sulfuric-acid | 98% | F N F N F N F N N N E E E E E G - - N N N N F F - - N N N N N N N N
chloroform | pure | N N N N N N N N N N E E E E E G N N N N N N N N N N N N N N N N N N
diethyl-ether | pure | N N N N F N N N N N E E E E E G - - N N N N N N N N F N N N N N N N
dmf | pure | E E E E E E E E E E E E E E E G N N N N N N N N N N N N F N N N N N
ethanol | 50% | E G E G E E E E E E E E E E E E F N G G E G G G N N E G E F G F F N
ethanol | 100% | E G E G E G E E E G E E E E E E F N G F E G G F N N E G E F F N N N
ethyl-acetate | pure | E E E E E E E G E G E E E E E G N N N N N N N N N N G F F F N N N N
ethylene-glycol | pure | E G E E E E E E E E E E E E E E E - E G E E E E G F E E E G F N E G
glycerol | pure | E E E E E E E E E E E E E E E E G G E E E E E E E E E G E G F G E G
hexane | pure | N N N N G F G F F N E E E E E E G - F N E G N N E G N N N N N N E E
heptane | pure | F N F N G F F F F F E E E E E E E - F N G G N N E E N N N N N N E E
isopropanol | 100% | E E E G E E E E E E E E E E E E F N G F E G E G N N G F E G G N N N
methanol | 100% | E E E E E E E E E E E E E E E E N N G F E G F F N N E E E G F N N N
mek | pure | G F E G F N G F F N E E E E E E F N N N N N N N N N N N N N N N N N
dichloromethane | pure | N N F N F N F N F N E E E E G F N N N N N N N N N N F N N N N N N N
mineral-oil |  | G N G N E E G F E G E E E E E E G N E E E E E E E N N N E G F N E G
sodium-chloride | pure | E E E E E E E E E E E E E E E E E E E E E E E E E E E G E G E G E G
thf | pure | N N F N F N G F F N E E E E F F - - N N N N N N N N N N N N N N N N
toluene | pure | F N F N N N N N F F E E E E E E N N N N N N N N N N N N N N N N N N
trichloroethylene | pure | N N N N N N N N F N E E E E F F N N N N N N N N N N F N N N N N N N
xylene | pure | N N G N F N F N F N E E E E E G - - N N N N N N N N N N N N N N N N
water | pure | E E E E E E E E E E E E E E E E E E E E E E E E E E E G E E E G G F`,
  },
  {
    // "Caustic soda & potash" is one row in the source, entered under both hydroxides.
    source: 'zeus',
    columns: ['ptfe', 'peek', 'pvdf'].flatMap((p) => [...c(20, p), ...c(60, p), ...c(100, p)]),
    rows: `
acetic-acid | 10% | R R R R R R R R R
acetic-acid | glacial | R R R R R NR R R NR
acetone |  | R R R R R R R NR NR
ammonia |  | R R R R R R R R -
benzene |  | R R R R R R R R R
chloroform |  | R R R R R R R R NR
citric-acid |  | R R R R R R R R R
cyclohexane |  | R R R R R R R R R
dichloromethane |  | R R R - - - R R NR
diesel |  | R R R R R R R R R
ethylene-glycol |  | R R R R R R R R R
formic-acid |  | R R R R R R R R R
glycerol |  | R R R R R R R R R
hydrochloric-acid | 10% | R R R R R R R R R
hydrochloric-acid | conc. | R R R R R - R R R
hydrofluoric-acid | 40% | R R R - - - R R R
hydrogen-peroxide | 30% | R R R R R R R R R
lactic-acid | 90% | R R R R R R R R R
methanol |  | R R R R R R R R R
mineral-oil |  | R R R R R R R R R
nitric-acid | 50% | R R R R R R R R R
nitric-acid | 90% | R R R NR NR NR R NR NR
phosphoric-acid | 50% | R R R R R R R R R
phosphoric-acid | 95% | R R R R R R R R R
potassium-hydroxide |  | R R R R R R R R NR
sea-water |  | R R R R R R R R R
sodium-hydroxide |  | R R R R R R R R NR
sodium-hypochlorite | 12–14% Na | R R R NR NR NR R R R
sulfuric-acid | 70% | R R R R R R R R R
sulfuric-acid | 95% | R R R NR NR NR R R NR
trichloroethylene |  | R R R R R R R R NR
vegetable-oil |  | R R R R R R R R R
water |  | R R R R R R R R R`,
  },
  {
    // Read from the PDF by position. Skipped: "Benzine", "Petroleum" and "Glycol" (unclear which liquid), "Water, warm" (no temperature).
    source: 'ensinger',
    columns: c(23, 'peek', 'pps', 'pei', 'pesu', 'ppsu', 'psu', 'ptfe', 'pvdf', 'pa6', 'pa66', 'pa12', 'pc', 'pet', 'pbt', 'pom-c', 'pom-h', 'pp', 'pe', 'abs', 'ppe'),
    rows: `
acetic-acid | 5% | + + + + + + + + + + o + + + + o + + + +
acetic-acid | 10% | + + + + + + + + – – o + o o + o + + + +
acetic-acid | conc. | o + – + + – + o – – – – – – – – o o – +
acetone |  | + + – – – – + o + + o – o o + + + + – –
ammonia | 10% | + + – o - o + + o o o – – – + o + + + +
benzene |  | + o – + – – + o + + + – o o + + – – – –
chloroform |  | + + – – – – + + – – – – – – – – o – – –
citric-acid | 10% | + - + + + o + + o o o + + + o – + + + +
cyclohexane |  | + + + + + o + + + + + – + + + + + + + +
cyclohexanone |  | + + - – – – + o + + + – – – + + + + – +
dichloromethane |  | + o - – – – + + o o – – – – o o – o – -
diesel |  | + + + + + + + + + + + o + + + + o + + +
diethyl-ether |  | + + + + + + + + + + + – + + + + + + - -
dmf |  | + + - – – – + – + + o – + + + o + + – -
ethanol | 96% | + + + + + + + + o o o o + + + + + + + +
ethyl-acetate |  | + + o – o – + o + + + – o o + + + + - +
formic-acid | 10% | + + + + + + + + – – – – o o – – + + + +
glycerol |  | + + + + + + + + + + + – + + + + + + + +
heptane |  | + + + + + + + + + + + + + + + + + – + +
hexane |  | + + + + + + + + + + + + + + + + + – + +
hydrochloric-acid | 2% | + + + + + + + + – – o + + + – – + + + +
hydrochloric-acid | 36% | + o + + + o - + – – – o – – – – + + + +
hydrofluoric-acid | 40% | – o – – – – o + – – – – – – – – + + o +
hydrogen-peroxide | 0.5% | + + - + + + + + – – – + + + + o + + + +
hydrogen-peroxide | 30% | - o - + + + + o – – – + + + – – + + - +
isopropanol |  | + + + + + o + + + + o – o o + + + + o +
lactic-acid | 10% | + + + + + + + + + + + + + + + o + + + +
lactic-acid | 90% | + + + o - - + + – – o + - - + – + + – –
mek |  | + + – – o – + o + + + – o o o o o o – –
methanol |  | + + o + o o + o + + o – + + + + + + o +
nitric-acid | 2% | + + + + + + + + – – – o + + – – + + + –
phosphoric-acid | 10% | + + + - + + + + – – – + + + o – + + + +
phosphoric-acid | conc. | + + - - - + + + – – – - + + - - + + + -
potassium-hydroxide | 10% | + + o + + + + o + + + – – – + – + + + +
potassium-hydroxide | 50% | + + - + + o + o o o o – – – + – + + + +
sodium-chloride | 10% | + + + + + + + + + + + + + + + + + + + +
sodium-hydroxide | 5% | + + o + + + + o + + + – o o + – + + - +
sodium-hydroxide | 50% | + + – + + + o o o o o – – – + – + + + +
sulfuric-acid | 2% | + + + + + + + + – – – + + + + – + + + +
sulfuric-acid | 98% | – + – – – – + o – – – – – – – – + o – –
thf |  | + + + – – - + o + + + – o o o o o o – -
toluene |  | + o – – o – + + + + + – o o + o + o – -
trichloroethylene |  | + o – – – – + + o o o – – – – – o o – –
vegetable-oil |  | + + + + + o + + + + + + + + + + + + - +
water |  | + + + + + + + + + + + + + + + + + + + +
xylene |  | + + – o o – + + + + o – o o + + – – – –`,
  },
  {
    // Every row read from the PDF by position. Left out: "Diethyl ether" (R), which the source also lists as "Ether" (N);
    // petrol, C in the first edition and R in the second; bleach at 60 °C, which the source rates both R and N.
    source: 'ipex-pvc',
    columns: [...c(23, 'pvc-u'), ...c(60, 'pvc-u')],
    rows: `
acetic-acid | 25% | R R
acetic-acid | 60% | R N
acetic-acid | 85% | R N
acetic-acid | glacial | R N
acetone |  | N N
benzene |  | N N
chloroform |  | N N
citric-acid |  | R R
cyclohexane |  | N N
cyclohexanone |  | N N
dichloromethane |  | N N
diesel |  | R R
dmf |  | N N
ethanol |  | R R
ethylene-glycol |  | R R
formic-acid |  | R N
glycerol |  | R R
heptane |  | R R
hexane |  | R N
hydrochloric-acid |  | R R
hydrofluoric-acid | 30% | R N
hydrofluoric-acid | 50% | R N
hydrofluoric-acid | 100% | N N
hydrogen-peroxide | 50% | R R
hydrogen-peroxide | 90% | R R
isopropanol |  | R R
kerosene |  | R R
lactic-acid | 25% | R R
lactic-acid | 80% | R N
mek |  | N N
methanol |  | R R
mineral-oil |  | R R
motor-oil |  | R R
nitric-acid | 0–40% | R R
nitric-acid | 50% | R C
nitric-acid | 70% | R N
nitric-acid | 100% | N N
phosphoric-acid |  | R R
potassium-hydroxide | 50% | R R
sodium-chloride |  | R R
sodium-hydroxide | <40% | R R
sodium-hypochlorite | 5% Cl₂ | R -
sodium-hypochlorite | 12% Cl₂ | R -
sulfuric-acid | ≤80% | R R
sulfuric-acid | 90–93% | R N
sulfuric-acid | 94–100% | N N
thf |  | N N
toluene |  | N N
trichloroethylene |  | N N
vegetable-oil |  | R R
water |  | R R
xylene |  | N N`,
  },
  {
    // The source also gives 40, 80 and 120 °C. Left blank: saturated ammonia on EPDM (rated 1 and 2 in the same table)
    // and EPDM in pure formic acid at 100 °C, printed better than at 80 °C.
    source: 'ipex-seals',
    columns: ['epdm', 'fkm'].flatMap((p) => [...c(20, p), ...c(60, p), ...c(100, p)]),
    rows: `
acetic-acid | 10% | 1 2 3 2 2 -
acetic-acid | 30% | 1 2 - 2 2 3
acetic-acid | 60% | 1 3 3 3 - -
acetic-acid | 80% | 2 3 3 3 - -
acetic-acid | glacial | 3 - - 3 - -
acetone | 10% | 1 2 3 3 3 -
acetone | 100% | 1 2 3 3 3 -
ammonia | dil. | 1 1 3 2 - -
ammonia | sat. | - - 3 2 3 -
benzene | 100% | 3 - - 1 2 2
chloroform | 100% | 3 - - 1 - -
citric-acid | 50% | 1 1 3 1 1 2
cyclohexane | 100% | 3 - - 1 1 3
cyclohexanone | 100% | 2 3 - 3 - -
dichloromethane |  | 3 - - 1 - -
diesel |  | 3 - - 1 - -
diethyl-ether | 100% | 3 - - 3 - -
dmf | 100% | 1 - - 3 - -
ethanol | 96% | 1 1 3 1 1 -
ethyl-acetate | 100% | 2 2 - 3 3 -
ethylene-glycol | 100% | 1 1 3 1 1 2
formic-acid | 50% | 1 2 3 1 2 -
formic-acid | 100% | 1 1 - 3 - -
glycerol |  | 1 1 - 1 1 2
heptane | 100% | 3 - - 1 1 3
hexane | 100% | 3 - - 1 2 3
hydrochloric-acid | 5% | 1 2 - 1 1 2
hydrochloric-acid | 10% | 1 2 - 1 1 2
hydrochloric-acid | 30% | 2 3 - 1 1 2
hydrochloric-acid | sat. | 2 3 - 1 2 -
hydrofluoric-acid | 10% | 1 1 2 1 1 1
hydrofluoric-acid | 40% | 1 2 - 1 1 -
hydrofluoric-acid | 70% | 2 - - 1 2 -
hydrogen-peroxide | 10% | 1 2 - 1 2 -
hydrogen-peroxide | 50% | 3 - - 1 2 -
hydrogen-peroxide | 90% | 3 - - 1 - -
isopropanol | 100% | 1 2 - 1 1 2
kerosene |  | 3 - - 1 2 -
lactic-acid | ≤28% | 1 1 - 1 1 2
mek |  | 1 2 - 3 - -
methanol | 100% | 1 1 - 2 3 3
mineral-oil |  | 3 - - 1 1 1
motor-oil |  | 3 - - 1 - -
nitric-acid | 20% | 3 - - 1 2 -
nitric-acid | 40% | 3 3 - 1 2 3
nitric-acid | 70% | 3 - - 2 3 -
nitric-acid | 100% | 3 - - 2 - -
phosphoric-acid | 25% | 1 1 2 1 1 1
phosphoric-acid | 50% | 1 2 - 1 1 1
phosphoric-acid | 85% | 1 1 - 1 1 2
potassium-hydroxide | ≤60% | 1 1 - 3 - -
sea-water |  | 1 1 2 1 1 1
sodium-chloride | dil. | 1 1 2 1 1 1
sodium-chloride | sat. | 1 1 - 1 1 1
sodium-hydroxide | 10% | 1 1 - 2 3 -
sodium-hydroxide | 30% | 1 1 - 3 - -
sodium-hydroxide | 50% | 1 1 - 3 - -
sodium-hypochlorite | 3% | 1 3 - 1 2 -
sodium-hypochlorite | 12.5% | 2 - - 1 2 -
sulfuric-acid | 10% | 1 1 - 1 1 1
sulfuric-acid | 50% | 2 2 - 1 1 1
sulfuric-acid | 80% | 3 - - 1 1 2
sulfuric-acid | 90% | 3 - - 1 1 2
sulfuric-acid | 96% | 3 3 - 2 2 -
sulfuric-acid | 98% | 3 3 - 3 - -
sulfuric-acid | 100% | 3 3 3 3 3 3
thf |  | 2 - - 3 - -
toluene | 100% | 3 - - 1 2 -
trichloroethylene | 100% | 3 - - 1 1 -
vegetable-oil |  | 3 - - 1 1 2
water |  | 1 1 1 1 1 1
xylene |  | 3 - - 2 3 -`,
  },
  {
    // Read from the PDF by position. A cell is blank where the source lists the same liquid twice with different ratings.
    source: 'trelleborg',
    columns: c(null, 'acm', 'pur', 'cr', 'epdm', 'ffkm', 'fkm', 'fvmq', 'hnbr', 'nbr', 'vmq'),
    rows: `
acetic-acid |  | C U B A A C C C C B
acetic-acid | glacial | U U U B A U U U U B
acetone |  | U U U A A U U U U U
ammonia |  | U U A A A U U - - C
benzene |  | U U U U A A B U U U
brake-fluid | glycol ether | U U B A A U U U U U
chloroform |  | U U U U A B C U U U
citric-acid |  | U U A A A A A A A A
cyclohexane |  | B A C U A A A A A U
cyclohexanone |  | U U U U A U U U U U
dichloromethane |  | U U U U A B C U U U
diesel |  | - B U U A A A A A U
diethyl-ether |  | U - U B/C A U U U U U
dmf |  | U U U A/B A/B U U U U U
ethanol |  | U U A A A U A A A B
ethyl-acetate |  | U U U B/C A U U U U U
ethylene-glycol |  | C B B A A A A A A C
formic-acid |  | U U B B A U U U U U
glycerol |  | U U A A A A A A A A
heptane |  | A B B U A A A A A C
hexane |  | A B B U A A A A A C
hydrochloric-acid | 37% | U U U B A A U U U U
hydrochloric-acid | dil. | U U B A A A - B B B
hydrofluoric-acid |  | U U U B A B U U U U
hydrogen-peroxide | conc. | U U U U A - B U U B
isopropanol |  | U U B A A A A B B A
kerosene |  | C B U U A A B A A U
lactic-acid |  | U B A B A A A B B B
mek |  | U U U B A U U U U U
methanol |  | C U B A A C A B B B
mineral-oil |  | A A B U A A A A/B A/B B
nitric-acid | conc. | U U U U A B U U U U
petrol |  | - B U U A A A A A U
phosphoric-acid |  | - U U B A A C U U C
phosphoric-acid | 45% | C U B A A A A B B B
potassium-hydroxide |  | U U B A A U U B B U
potassium-hydroxide | 50% | U U B A A C C B B C
sea-water |  | U U B A A B A A A B
sodium-chloride |  | U U A A A A A A A A
sodium-hydroxide |  | - - B A A - - B B -
sodium-hypochlorite |  | U U - A A A B - - -
sulfuric-acid | 0–50% | U U U A/B A A/B U U U U
thf |  | U U U U A U U U U U
toluene |  | U U U U A B B U U U
trichloroethylene |  | U U U B/C A B B U U U
vegetable-oil |  | B - B U A A A A A B
xylene |  | U U U U A B U U U U`,
  },
  {
    // Printed as "water to +80 °C".
    source: 'trelleborg',
    columns: c(80, 'acm', 'pur', 'cr', 'epdm', 'ffkm', 'fkm', 'fvmq', 'hnbr', 'nbr', 'vmq'),
    rows: `
water |  | U U B A A B A A B B`,
  },
  {
    // Only the rubbers the other sources do not rate. The publisher's site refuses downloads, so this one was read twice as text.
    source: 'global-o-ring',
    columns: c(null, 'sbr', 'iir', 'nr', 'csm'),
    rows: `
acetic-acid | 5% | 2 1 2 1
acetic-acid | glacial | 2 2 2 3
acetone |  | 4 1 4 3
ammonia | 3 M | 2 1 2 1
ammonia | conc. | 3 1 3 1
benzene |  | 4 4 4 4
brake-fluid | DOT 3 | 1 2 - 2
chloroform |  | 4 4 4 4
citric-acid |  | 1 1 1 1
cyclohexane |  | 4 4 4 4
cyclohexanone |  | 4 2 4 4
dichloromethane |  | 4 4 4 4
diesel |  | 4 4 4 3
dmf |  | 4 2 4 4
ethanol |  | 1 1 1 1
ethyl-acetate |  | 4 2 4 4
ethylene-glycol |  | 1 1 1 1
glycerol |  | 1 1 1 1
heptane |  | 4 4 4 2
hexane |  | 4 4 4 2
hydrogen-peroxide |  | 2 1 2 2
hydrogen-peroxide | 90% | 4 3 4 3
isopropanol |  | 2 1 1 1
kerosene |  | 4 4 4 4
lactic-acid |  | 1 1 1 1
mek |  | 4 1 4 4
methanol |  | 1 1 1 1
mineral-oil |  | 4 3 4 2
motor-oil |  | 4 4 4 2
petrol |  | 4 4 4 4
phosphoric-acid | conc. | 1 1 - 1
potassium-hydroxide | 50% | 2 1 2 1
sea-water |  | 1 1 1 1
sodium-chloride |  | 1 1 1 1
sodium-hydroxide |  | 1 1 1 1
sodium-hydroxide | 3 M | 2 1 1 1
sodium-hypochlorite |  | 2 1 2 1
thf |  | 4 2 4 4
toluene |  | 4 4 4 4
trichloroethylene |  | 4 4 4 4
vegetable-oil |  | 4 3 4 -
water |  | 1 1 1 1
xylene |  | 4 4 4 4`,
  },
  {
    // Printed as "to 158 °F".
    source: 'global-o-ring',
    columns: c(70, 'sbr', 'iir', 'nr', 'csm'),
    rows: `
hydrochloric-acid | 3 M | 3 1 3 1
nitric-acid | 3 M | 3 2 - 2
phosphoric-acid | 3 M | 2 1 - 1
sulfuric-acid | 3 M | 3 1 - 1
sulfuric-acid | conc. | 4 4 - -`,
  },
  {
    // One product column of six. 96% ethanol is listed three times (0, 1-, 1-): the lowest is kept.
    source: 'sika',
    columns: [...c(20, 'epoxy'), ...c(50, 'epoxy'), ...c(70, 'epoxy')],
    rows: `
acetic-acid | 1% | ++ - -
acetic-acid | 2% | 48+ - -
acetic-acid | 5% | 6- - -
acetic-acid | 10% | 0 - -
acetic-acid | 96% | 0 - -
acetone |  | 0 - -
ammonia | 1% | 36- 1- -
ammonia | 5% | 24- 1- -
ammonia | 10% | 24- 0 -
benzene |  | 0 - -
chloroform |  | 0 - -
cyclohexane |  | ++ - -
cyclohexanone |  | 0 - -
dichloromethane |  | 0 - -
diesel |  | ++ - -
ethanol | 15% | ++ - -
ethanol | 50% | ++ - -
ethanol | 96% | 0 - -
ethylene-glycol |  | ++ ++ -
formic-acid | 1% | 6- - -
glycerol |  | ++ - -
heptane |  | ++ - -
hexane |  | ++ - -
hydrochloric-acid | 1% | ++ - -
hydrochloric-acid | 10% | 36- - -
hydrochloric-acid | 33% | 1- - -
kerosene |  | ++ - -
lactic-acid | 90% | 0 - -
mek |  | 0 - -
methanol |  | 0 - -
motor-oil |  | ++ - -
nitric-acid | 1% | ++ - -
nitric-acid | 5% | 36- - -
petrol |  | ++ - -
phosphoric-acid | 5% | ++ - -
phosphoric-acid | 10% | 12+ - -
phosphoric-acid | 52% | 1- - -
potassium-hydroxide | 10% | ++ ++ 24-
potassium-hydroxide | 50% | ++ ++ 12-
sea-water |  | ++ - -
sodium-chloride | 3% | ++ ++ 48+
sodium-hydroxide | 10% | ++ ++ 24-
sodium-hydroxide | 50% | ++ ++ 24-
sulfuric-acid | 2% | 48- - -
sulfuric-acid | 10% | 36- - -
sulfuric-acid | 20% | 0 - -
toluene |  | ++ - -
water |  | ++ ++ 12-
xylene |  | ++ - -`,
  },
];

export interface ResistanceRecord {
  polymer: string;
  chemical: string;
  /** As printed in the source; empty when the source gives none. */
  concentration: string;
  tempC: number | null;
  source: string;
  code: string;
  level: ResistanceLevel;
}

export function parseResistanceTable(t: ResistanceTable): ResistanceRecord[] {
  const src = RESISTANCE_SOURCES.find((s) => s.id === t.source);
  if (!src) throw new Error(`unknown resistance source ${t.source}`);
  const level = new Map(src.codes.map((k) => [k.code, k.level]));
  return t.rows.trim().split('\n').flatMap((line) => {
    const [chemical = '', concentration = '', cells = ''] = line.split('|').map((x) => x.trim());
    const codes = cells.split(/\s+/);
    if (codes.length !== t.columns.length) throw new Error(`${t.source}: "${line}" has ${codes.length} cells, expected ${t.columns.length}`);
    return codes.flatMap((code, i) => {
      if (code === '-') return [];
      const l = level.get(code);
      if (!l) throw new Error(`${t.source}: unknown code "${code}" in "${line}"`);
      return [{ ...t.columns[i]!, chemical, concentration, source: t.source, code, level: l }];
    });
  });
}

export const RESISTANCE_RECORDS: ResistanceRecord[] = TABLES.flatMap(parseResistanceTable);

/** Room temperature in the sense of these tables: 20–25 °C, or the source's own "room temperature". */
export const isRoomTemp = (r: Pick<ResistanceRecord, 'tempC'>) => r.tempC === null || r.tempC <= 25;

/** Sources rate the types, not the family: "POM" and "PVC" answer with the records of their types, each named in the table. */
export const RESISTANCE_FAMILIES: Record<string, string[]> = { pom: ['pom-c', 'pom-h'], pvc: ['pvc-u', 'pvc-p'] };

export const resistanceFor = (polymer: string, chemical: string, records = RESISTANCE_RECORDS) => {
  const types = [polymer, ...(RESISTANCE_FAMILIES[polymer] ?? [])];
  return records.filter((r) => types.includes(r.polymer) && r.chemical === chemical);
};

/** One word for a set of records: the shared level, or `depends` when they disagree. Never averages. */
export function resistanceVerdict(records: ResistanceRecord[]): ResistanceVerdict {
  const levels = new Set(records.filter(isRoomTemp).map((r) => r.level));
  if (levels.size === 0) return 'none';
  return levels.size === 1 ? [...levels][0]! : 'depends';
}

const RANK: Record<ResistanceLevel, number> = { resistant: 0, limited: 1, not: 2 };

/** True when a source rates the same solution lower at a higher temperature than at room temperature. */
export function dropsWithHeat(records: ResistanceRecord[]): boolean {
  return records.some((hot) => !isRoomTemp(hot) && records.some((cold) =>
    isRoomTemp(cold) && cold.source === hot.source && cold.concentration === hot.concentration && RANK[hot.level] > RANK[cold.level]));
}

/** Polymers with at least one published rating. */
export const RESISTANCE_POLYMERS: string[] = (() => {
  const rated = new Set(RESISTANCE_RECORDS.map((r) => r.polymer));
  const families = Object.keys(RESISTANCE_FAMILIES).filter((f) => RESISTANCE_FAMILIES[f]!.some((t) => rated.has(t)));
  return [...new Set([...rated, ...families])];
})();
