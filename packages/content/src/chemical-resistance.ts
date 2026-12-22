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
    title: 'PVC Chemical Resistance Guide (2013)',
    url: 'https://store.hipco.com/images/additional/Ipex_PVC_Chem_Guide.pdf',
    scope: { en: 'Rigid PVC pipe, immersion of unstressed strips at 23 °C and 60 °C.', tr: 'Sert PVC boru; gerilmesiz şeritlerin 23 °C ve 60 °C’de daldırma sonucu.' },
    codes: [
      { code: 'R', level: 'resistant', meaning: { en: 'generally resistant', tr: 'genel olarak dayanıklı' } },
      { code: 'C', level: 'limited', meaning: { en: 'less resistant, suitable for some conditions', tr: 'daha az dayanıklı, bazı koşullarda uygun' } },
      { code: 'N', level: 'not', meaning: { en: 'not resistant', tr: 'dayanıksız' } },
    ],
  },
  {
    id: 'ipex-seals',
    publisher: 'IPEX / Parker Hannifin',
    title: 'EPDM & FKM Chemical Resistance Guide (2009)',
    url: 'https://store.hipco.com/images/additional/Ipex_EPDM_FKM_Chem_Guide.pdf',
    scope: { en: 'Seals (O-rings). The source gives no temperature for most rows.', tr: 'Sızdırmazlık elemanları (O-ring). Kaynak çoğu satırda sıcaklık vermez.' },
    noTemperature: true,
    codes: [
      { code: '1', level: 'resistant', meaning: { en: 'satisfactory', tr: 'uygun' } },
      { code: '2', level: 'limited', meaning: { en: 'fair, usually OK for a static seal', tr: 'orta, statik contada genellikle uygun' } },
      { code: '3', level: 'limited', meaning: { en: 'doubtful, sometimes OK for a static seal', tr: 'şüpheli, statik contada bazen uygun' } },
      { code: '4', level: 'not', meaning: { en: 'unsatisfactory', tr: 'uygun değil' } },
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
    // Left out: "Diethyl ether", which the source also lists as "Ether" with a different rating.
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
petrol |  | C C
phosphoric-acid |  | R R
potassium-hydroxide | 50% | R R
sodium-hydroxide | <40% | R R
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
    // Rows for hot liquid are skipped. EPDM in hexane is left blank: the printed 1 contradicts heptane and cyclohexane (4).
    source: 'ipex-seals',
    columns: c(null, 'epdm', 'fkm'),
    rows: `
acetic-acid | 5% | 1 1
acetic-acid | 30% | 1 -
acetic-acid | glacial | 1 2
acetone |  | 1 4
ammonia | 3 M | 1 3
ammonia | conc. | 1 4
benzene |  | 4 1
brake-fluid | DOT 3 | 1 4
chloroform |  | 4 1
citric-acid |  | 1 1
cyclohexane |  | 4 1
cyclohexanone |  | 2 4
dichloromethane |  | 4 2
diesel |  | 4 1
diethyl-ether |  | 4 4
dmf |  | 1 4
ethanol |  | 1 3
ethyl-acetate |  | 2 4
ethylene-glycol |  | 1 1
formic-acid |  | 1 4
glycerol |  | 1 1
heptane |  | 4 1
hexane |  | - 1
hydrochloric-acid | 37% | 3 1
hydrochloric-acid | conc. | 2 1
hydrogen-peroxide |  | 1 1
hydrogen-peroxide | 90% | 3 1
isopropanol |  | 1 1
kerosene |  | 4 1
lactic-acid |  | 1 1
mek |  | 1 4
methanol |  | 1 4
mineral-oil |  | 3 1
motor-oil |  | 4 1
nitric-acid | 0–50% | 2 1
nitric-acid | conc. | 4 2
petrol |  | 4 1
phosphoric-acid | conc. | 1 1
potassium-hydroxide | 50% | 1 4
sea-water |  | 1 1
sodium-chloride |  | 1 1
sodium-hydroxide |  | 1 3
sodium-hydroxide | 3 M | 1 2
sodium-hypochlorite |  | 1 1
sulfuric-acid | conc. | 3 1
thf |  | 2 4
toluene |  | 4 1
trichloroethylene |  | 4 1
vegetable-oil |  | 3 1
water |  | 1 2
xylene |  | 4 1`,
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
