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
];

/** `tempC: null` = the source says "room temperature". */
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
    // Two columns per resin (20 °C, 50 °C). Left out on purpose until checked against the printed table: the PETG column
    // (good ratings read for THF and sulfuric acid look wrong for this resin) and PMMA in sulfuric acid.
    source: 'thermo',
    columns: ['ldpe', 'lldpe', 'hdpe', 'pp', 'pmp', 'fep', 'pfa', 'etfe', 'pc', 'psu', 'ps', 'pmma'].flatMap((p) => [...c(20, p), ...c(50, p)]),
    rows: `
acetic-acid | <5% | E E E E E E E E E E E E E E E E E G E E E G E G
acetic-acid | 20% | G F G F E G E E E E E E E E E E G F E E E G F N
acetic-acid | glacial | G N G N E G E G E G E E E E E G N N G F F N N N
acetone | pure | G N G F F N F N E G E E E E G N N N F N N N N N
ammonia | 10% | E E E E E E E E E E E E E E E E N N E G E F E G
ammonia | conc. | E G E G E E E G E G E E E E E E N N G G G F E F
citric-acid | pure | G F G F E G E E E E E E E E E E E E E E E E E G
formic-acid | 10% | E G E G E E E E E G E E E E E E E E E E E E E G
formic-acid | 85% | G G E G E E E G E F E E E E E E F N G F G F N N
hydrochloric-acid | 1 N | E E E E E E E E E E E E E E E E E G E G E E G G
hydrochloric-acid | 6 N | E E E E E E E G E E E E E E E E G F G F E G N N
hydrochloric-acid | 37% | E E E E E E E G E E E E E E E E F N F N E G N N
hydrofluoric-acid | pure | E G E E E E E G E G E E E E E G N N F N F N N N
hydrogen-peroxide | 3% | E E E E E E E E E E E E E E E E E G E G E G E F
hydrogen-peroxide | 30% | E G E G E E E F E G E E E E E E E G E G E G F N
lactic-acid | 100% | E G E G E E E G E G E E E E E E E G E G E E E E
nitric-acid | 10% | E E E E E E E E E E E E E E E E G G G G E G G N
nitric-acid | 50% | G F G F F N F N F N E E E E E G F F F F F N N N
nitric-acid | 70% | F N F N F N N N F N E E E E F N F N F N N N N N
phosphoric-acid | 10% | E E E E E E E E E E E E E E E E E E E E E E E F
phosphoric-acid | 88% | E G E E E G E G E G E E E E E E E G E E E G N N
potassium-hydroxide | 5% | E E E E E E E E E E E E E E E E N N E G E E E E
potassium-hydroxide | conc. | G G G G E G E F E E E E E E E G N N G F E E E G
sodium-hydroxide | 10% | E E E E E E E E E E E E E E E E N N G F E E E E
sodium-hydroxide | 50% | G G G G E E E E E G E E E E E G N N G F E G E N
sodium-hypochlorite | 12.5% | E F E E E G G N E E E E E E E E G F G F E G E E
sulfuric-acid | 10% | E E E E E E E G E E E E E E E E E G E G E G - -
sulfuric-acid | 50% | E G E G E G G F E G E E E E E E G F G G E G - -
sulfuric-acid | 98% | F N F N F N F N N N E E E E E G N N N N F F - -
chloroform | pure | N N N N N N N N N N E E E E E G N N N N N N N N
diethyl-ether | pure | N N N N F N N N N N E E E E E G N N N N N N N N
dmf | pure | E E E E E E E E E E E E E E E G N N N N N N N N
ethanol | 50% | E G E G E E E E E E E E E E E E G G E G G G N N
ethanol | 100% | E G E G E G E E E G E E E E E E G F E G G F N N
ethyl-acetate | pure | E E E E E E E G E G E E E E E G N N N N N N N N
ethylene-glycol | pure | E G E E E E E E E E E E E E E E E G E E E E G F
glycerol | pure | E E E E E E E E E E E E E E E E E E E E E E E E
hexane | pure | N N N N G F G F F N E E E E E E F N E G N N E G
heptane | pure | F N F N G F F F F F E E E E E E F N G G N N E E
isopropanol | 100% | E E E E E E E E E E E E E E E E G F E G E G N N
methanol | 100% | E E E E E E E E E E E E E E E E G F E G F F N N
mek | pure | G F E G F N G F F N E E E E E E N N N N N N N N
dichloromethane | pure | N N F N F N F N F N E E E E G F N N N N N N N N
mineral-oil |  | G N G N E E G F E G E E E E E E E E E E E E E N
sodium-chloride | pure | E E E E E E E E E E E E E E E E E E E E E E E E
thf | pure | N N F N F N G F F N E E E E F F N N N N N N N N
toluene | pure | F N F N N N N N F F E E E E E E N N N N N N N N
trichloroethylene | pure | N N N N N N N N F N E E E E F F N N N N N N N N
xylene | pure | N N G N F N F N F N E E E E E G N N N N N N N N`,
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

export const resistanceFor = (polymer: string, chemical: string, records = RESISTANCE_RECORDS) =>
  records.filter((r) => r.polymer === polymer && r.chemical === chemical);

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
export const RESISTANCE_POLYMERS: string[] = [...new Set(RESISTANCE_RECORDS.map((r) => r.polymer))];
