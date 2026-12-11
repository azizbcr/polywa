import type { Bi, ReviewState } from './types';

/**
 * Trade names (brands) engineers type when they mean a polymer: "Ultramid", "Makrolon", "Delrin".
 * A brand points to the polymer families it is sold for and to its current owner. No grades, no numbers here:
 * sourced grade values live in the database (polymer_grades + polymer_properties).
 *
 * Ownership changes often (spin-offs, sales). Owners below were checked on 2026-12-11 where a change is known
 * (Celanese/DuPont M&M, Envalior, Syensqo, Delrin/TJC, SABIC ETP/Mutares); the `note` says so. Everything else is
 * long-standing. Approved by an editor (aziz) on 2026-12-11.
 */
export interface TradeName {
  /** URL-safe id, also the anchor on /trade-names. */
  slug: string;
  /** Brand as written by its owner (trademark symbols left out). */
  name: string;
  owner: string;
  /** Polymer slugs (POLYMER_INDEX) the brand is sold for. */
  polymers: string[];
  /** What the brand covers, in a few words. */
  kind: Bi<string>;
  /** Ownership change or scope remark. */
  note?: Bi<string>;
  /** Semi-finished stock shapes (rods, plates) rather than moulding/extrusion resin. */
  stockShapes?: boolean;
  review: ReviewState;
}

/** aziz approved the brand list on 2026-12-11. */
const d: ReviewState = 'reviewed';
const tn = (name: string, owner: string, polymers: string[], en: string, tr: string, extra: Partial<TradeName> = {}): TradeName => ({
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  name, owner, polymers, kind: { en, tr }, review: d, ...extra,
});
const n = (en: string, tr: string): Bi<string> => ({ en, tr });

const CELANESE = n('Former DuPont Mobility & Materials brand, owned by Celanese since 2022.', 'Eski DuPont Mobility & Materials markası; 2022’den beri Celanese’in.');
const ENVALIOR = n('Envalior was formed in 2023 from DSM Engineering Materials and LANXESS High Performance Materials.', 'Envalior, 2023’te DSM Engineering Materials ve LANXESS High Performance Materials’ın birleşmesiyle kuruldu.');
const SYENSQO = n('Former Solvay Specialty Polymers brand; Syensqo was spun off from Solvay in 2023.', 'Eski Solvay Specialty Polymers markası; Syensqo 2023’te Solvay’dan ayrıldı.');
const NEXPOINT = n('SABIC sold its engineering thermoplastics business in the Americas and Europe to Mutares (now NexPoint Materials) in 2026. Check who supplies your region.', 'SABIC, Amerika ve Avrupa’daki mühendislik termoplastikleri işini 2026’da Mutares’e (NexPoint Materials) sattı. Bölgendeki tedarikçiyi kontrol et.');

export const TRADE_NAMES: TradeName[] = [
  // BASF
  tn('Ultramid', 'BASF', ['pa6', 'pa66', 'ppa'], 'Polyamides: PA6, PA66 and PPA compounds', 'Poliamidler: PA6, PA66 ve PPA compound’ları'),
  tn('Ultradur', 'BASF', ['pbt'], 'PBT compounds', 'PBT compound’ları'),
  tn('Ultraform', 'BASF', ['pom-c'], 'POM copolymer (acetal)', 'POM kopolimer (asetal)'),
  tn('Ultrason', 'BASF', ['psu', 'pesu', 'ppsu'], 'Sulfone polymers: PSU, PESU, PPSU', 'Sülfon polimerleri: PSU, PESU, PPSU'),
  tn('Elastollan', 'BASF', ['tpu'], 'Thermoplastic polyurethane', 'Termoplastik poliüretan'),
  // Covestro
  tn('Makrolon', 'Covestro', ['pc'], 'Polycarbonate', 'Polikarbonat'),
  tn('Bayblend', 'Covestro', ['pc-abs'], 'PC+ABS blends', 'PC+ABS karışımları'),
  tn('Apec', 'Covestro', ['pc-ht'], 'High-heat polycarbonate', 'Yüksek ısıya dayanıklı polikarbonat'),
  tn('Desmopan', 'Covestro', ['tpu'], 'Thermoplastic polyurethane', 'Termoplastik poliüretan'),
  // Celanese
  tn('Zytel', 'Celanese', ['pa66', 'pa6', 'ppa'], 'Polyamides (Zytel HTN: PPA)', 'Poliamidler (Zytel HTN: PPA)', { note: CELANESE }),
  tn('Crastin', 'Celanese', ['pbt'], 'PBT compounds', 'PBT compound’ları', { note: CELANESE }),
  tn('Hytrel', 'Celanese', ['tpc'], 'Thermoplastic copolyester elastomer (TPC)', 'Termoplastik kopoliester elastomer (TPC)', { note: CELANESE }),
  tn('Rynite', 'Celanese', ['pet'], 'PET compounds', 'PET compound’ları', { note: CELANESE }),
  tn('Santoprene', 'Celanese', ['tpv'], 'Thermoplastic vulcanizate (TPV)', 'Termoplastik vulkanizat (TPV)', { note: n('Former ExxonMobil brand, now with Celanese.', 'Eski ExxonMobil markası, şimdi Celanese’te.') }),
  tn('Hostaform', 'Celanese', ['pom-c'], 'POM copolymer (acetal)', 'POM kopolimer (asetal)'),
  tn('Celcon', 'Celanese', ['pom-c'], 'POM copolymer (acetal)', 'POM kopolimer (asetal)'),
  tn('Celanex', 'Celanese', ['pbt'], 'PBT compounds', 'PBT compound’ları'),
  tn('Fortron', 'Celanese', ['pps'], 'Polyphenylene sulfide', 'Polifenilen sülfür'),
  tn('Vectra', 'Celanese', ['lcp'], 'Liquid crystal polymer', 'Sıvı kristal polimer'),
  tn('Zenite', 'Celanese', ['lcp'], 'Liquid crystal polymer', 'Sıvı kristal polimer', { note: CELANESE }),
  tn('GUR', 'Celanese', ['uhmwpe'], 'Ultra-high molecular weight polyethylene', 'Ultra yüksek molekül ağırlıklı polietilen'),
  // Delrin
  tn('Delrin', 'Delrin (TJC)', ['pom-h'], 'POM homopolymer (acetal)', 'POM homopolimer (asetal)', {
    note: n('DuPont sold about 80 % of the Delrin business to TJC in 2023.', 'DuPont, Delrin işinin yaklaşık %80’ini 2023’te TJC’ye sattı.'),
  }),
  // Envalior
  tn('Durethan', 'Envalior', ['pa6'], 'PA6 compounds', 'PA6 compound’ları', { note: ENVALIOR }),
  tn('Akulon', 'Envalior', ['pa66'], 'PA66 compounds', 'PA66 compound’ları', { note: ENVALIOR }),
  tn('Pocan', 'Envalior', ['pbt'], 'PBT and PBT blend compounds', 'PBT ve PBT karışımı compound’lar', { note: ENVALIOR }),
  tn('Stanyl', 'Envalior', ['pa46'], 'PA46', 'PA46', { note: ENVALIOR }),
  tn('ForTii', 'Envalior', ['pa4t', 'ppa'], 'PA4T (PPA)', 'PA4T (PPA)', { note: ENVALIOR }),
  tn('Arnite', 'Envalior', ['pet'], 'PET compounds', 'PET compound’ları', { note: ENVALIOR }),
  tn('Arnitel', 'Envalior', ['tpc'], 'Thermoplastic copolyester elastomer (TPC)', 'Termoplastik kopoliester elastomer (TPC)', { note: ENVALIOR }),
  tn('Xytron', 'Envalior', ['pps'], 'Polyphenylene sulfide', 'Polifenilen sülfür', { note: ENVALIOR }),
  // Syensqo
  tn('Amodel', 'Syensqo', ['ppa'], 'Polyphthalamide (PPA)', 'Poliftalamid (PPA)', { note: SYENSQO }),
  tn('Ixef', 'Syensqo', ['pa-mxd6'], 'Polyarylamide (PA MXD6) compounds', 'Poliarilamid (PA MXD6) compound’ları', { note: SYENSQO }),
  tn('Ryton', 'Syensqo', ['pps'], 'Polyphenylene sulfide', 'Polifenilen sülfür', { note: SYENSQO }),
  tn('KetaSpire', 'Syensqo', ['peek'], 'PEEK', 'PEEK', { note: SYENSQO }),
  tn('Udel', 'Syensqo', ['psu'], 'Polysulfone', 'Polisülfon', { note: SYENSQO }),
  tn('Veradel', 'Syensqo', ['pesu'], 'Polyethersulfone', 'Polietersülfon', { note: SYENSQO }),
  tn('Radel', 'Syensqo', ['ppsu'], 'Polyphenylsulfone', 'Polifenilsülfon', { note: SYENSQO }),
  tn('Torlon', 'Syensqo', ['pai'], 'Polyamide-imide', 'Poliamid-imid', { note: SYENSQO }),
  tn('Solef', 'Syensqo', ['pvdf'], 'PVDF', 'PVDF', { note: SYENSQO }),
  // SABIC / NexPoint
  tn('Lexan', 'SABIC / NexPoint Materials', ['pc'], 'Polycarbonate', 'Polikarbonat', { note: NEXPOINT }),
  tn('Cycoloy', 'SABIC / NexPoint Materials', ['pc-abs'], 'PC+ABS blends', 'PC+ABS karışımları', { note: NEXPOINT }),
  tn('Valox', 'SABIC / NexPoint Materials', ['pbt'], 'PBT compounds', 'PBT compound’ları', { note: NEXPOINT }),
  tn('Xenoy', 'SABIC / NexPoint Materials', ['pc-pbt'], 'PC+PBT blends', 'PC+PBT karışımları', { note: NEXPOINT }),
  tn('Cycolac', 'SABIC / NexPoint Materials', ['abs'], 'ABS', 'ABS', { note: NEXPOINT }),
  tn('Geloy', 'SABIC / NexPoint Materials', ['asa'], 'ASA', 'ASA', { note: NEXPOINT }),
  tn('Ultem', 'SABIC', ['pei'], 'Polyetherimide', 'Polieterimid'),
  tn('Noryl', 'SABIC', ['mppe'], 'Modified PPE blends', 'Modifiye PPE karışımları'),
  // Others
  tn('Vestamid', 'Evonik', ['pa12'], 'PA12 (and other long-chain polyamides)', 'PA12 (ve diğer uzun zincirli poliamidler)'),
  tn('Vestakeep', 'Evonik', ['peek'], 'PEEK', 'PEEK'),
  tn('Rilsan', 'Arkema', ['pa11'], 'PA11 (bio-based)', 'PA11 (biyo bazlı)'),
  tn('Pebax', 'Arkema', ['peba'], 'Polyether block amide (PEBA)', 'Polieter blok amid (PEBA)'),
  tn('Kynar', 'Arkema', ['pvdf'], 'PVDF', 'PVDF'),
  tn('Grilamid', 'EMS-Grivory', ['pa12'], 'PA12', 'PA12'),
  tn('Grivory', 'EMS-Grivory', ['ppa'], 'Polyphthalamide and other polyamides', 'Poliftalamid ve diğer poliamidler'),
  tn('Victrex', 'Victrex', ['peek'], 'PEEK (and other PAEK)', 'PEEK (ve diğer PAEK)'),
  tn('Plexiglas', 'Röhm', ['pmma'], 'PMMA (acrylic)', 'PMMA (akrilik)'),
  tn('Altuglas', 'Trinseo', ['pmma'], 'PMMA (acrylic)', 'PMMA (akrilik)'),
  tn('Magnum', 'Trinseo', ['abs'], 'ABS', 'ABS'),
  tn('Calibre', 'Trinseo', ['pc'], 'Polycarbonate', 'Polikarbonat'),
  tn('Pulse', 'Trinseo', ['pc-abs'], 'PC+ABS blends', 'PC+ABS karışımları'),
  tn('Terluran', 'INEOS Styrolution', ['abs'], 'ABS', 'ABS'),
  tn('Novodur', 'INEOS Styrolution', ['abs'], 'ABS', 'ABS'),
  tn('Luran', 'INEOS Styrolution', ['san'], 'SAN', 'SAN'),
  tn('Styrolux', 'INEOS Styrolution', ['sbc'], 'Styrene-butadiene copolymer (SBC)', 'Stiren-bütadien kopolimer (SBC)'),
  tn('Moplen', 'LyondellBasell', ['pp', 'pp-h', 'pp-b', 'pp-r'], 'Polypropylene: homopolymer, impact and random copolymer', 'Polipropilen: homopolimer, darbe ve random kopolimer'),
  tn('Hostacom', 'LyondellBasell', ['pp'], 'Filled and reinforced PP compounds', 'Dolgulu ve takviyeli PP compound’ları'),
  tn('Hostalen', 'LyondellBasell', ['hdpe'], 'HDPE', 'HDPE'),
  tn('Lupolen', 'LyondellBasell', ['ldpe', 'hdpe'], 'LDPE and HDPE', 'LDPE ve HDPE'),
  tn('Purell', 'LyondellBasell', ['pp', 'pe'], 'PP and PE for healthcare', 'Sağlık sektörü için PP ve PE'),
  tn('Dowlex', 'Dow', ['lldpe'], 'LLDPE', 'LLDPE'),
  tn('Engage', 'Dow', ['poe'], 'Polyolefin elastomer', 'Poliolefin elastomer'),
  tn('Infuse', 'Dow', ['obc'], 'Olefin block copolymer', 'Olefin blok kopolimer'),
  tn('Exceed', 'ExxonMobil', ['mlldpe'], 'Metallocene LLDPE', 'Metalosen LLDPE'),
  tn('Marlex', 'Chevron Phillips Chemical', ['hdpe', 'pe'], 'Polyethylene', 'Polietilen'),
  tn('Teflon', 'Chemours', ['ptfe', 'fep', 'pfa'], 'Fluoropolymers: PTFE, FEP, PFA', 'Floropolimerler: PTFE, FEP, PFA'),
  tn('Iupilon', 'Mitsubishi Engineering-Plastics', ['pc'], 'Polycarbonate', 'Polikarbonat'),
  tn('Panlite', 'Teijin', ['pc'], 'Polycarbonate', 'Polikarbonat'),
  tn('Duracon', 'Polyplastics', ['pom-c'], 'POM copolymer (acetal)', 'POM kopolimer (asetal)'),
  tn('Durafide', 'Polyplastics', ['pps'], 'Polyphenylene sulfide', 'Polifenilen sülfür'),
  tn('Laperos', 'Polyplastics', ['lcp'], 'Liquid crystal polymer', 'Sıvı kristal polimer'),
  tn('Tenac', 'Asahi Kasei', ['pom-h', 'pom-c'], 'POM homopolymer and copolymer (Tenac-C)', 'POM homopolimer ve kopolimer (Tenac-C)'),
  tn('Xyron', 'Asahi Kasei', ['mppe'], 'Modified PPE', 'Modifiye PPE'),
  tn('Kraton', 'Kraton', ['sbs', 'sebs'], 'Styrenic block copolymers (SBS, SEBS)', 'Stirenik blok kopolimerler (SBS, SEBS)'),
  tn('Septon', 'Kuraray', ['seps', 'sebs'], 'Hydrogenated styrenic block copolymers', 'Hidrojenize stirenik blok kopolimerler'),
  tn('EVAL', 'Kuraray', ['evoh'], 'EVOH barrier resin', 'EVOH bariyer reçinesi'),
  tn('THERMOLAST', 'KRAIBURG TPE', ['tpe'], 'Thermoplastic elastomer compounds', 'Termoplastik elastomer compound’ları'),
  tn('Estane', 'Lubrizol', ['tpu'], 'Thermoplastic polyurethane', 'Termoplastik poliüretan'),
  tn('Pellethane', 'Lubrizol', ['tpu'], 'Thermoplastic polyurethane', 'Termoplastik poliüretan'),
  tn('Ingeo', 'NatureWorks', ['pla'], 'Polylactic acid', 'Polilaktik asit'),
  // Ensinger stock shapes (rods, plates, tubes)
  ...([
    ['TECAMID', ['pa6', 'pa66', 'pa12'], 'Polyamide stock shapes', 'Poliamid yarı mamuller'],
    ['TECAFORM', ['pom-c', 'pom-h'], 'POM stock shapes', 'POM yarı mamuller'],
    ['TECADUR', ['pbt', 'pet'], 'PBT and PET stock shapes', 'PBT ve PET yarı mamuller'],
    ['TECANAT', ['pc'], 'Polycarbonate stock shapes', 'Polikarbonat yarı mamuller'],
    ['TECARAN', ['abs'], 'ABS stock shapes', 'ABS yarı mamuller'],
    ['TECAPRO', ['pp'], 'Polypropylene stock shapes', 'Polipropilen yarı mamuller'],
    ['TECAFINE', ['pe', 'uhmwpe', 'pmp'], 'Polyolefin stock shapes (PE, PMP)', 'Poliolefin yarı mamuller (PE, PMP)'],
    ['TECASON', ['psu', 'pesu', 'ppsu'], 'Sulfone polymer stock shapes', 'Sülfon polimer yarı mamuller'],
    ['TECAFLON', ['ptfe', 'pvdf'], 'Fluoropolymer stock shapes', 'Floropolimer yarı mamuller'],
    ['TECATRON', ['pps'], 'PPS stock shapes', 'PPS yarı mamuller'],
    ['TECAPEEK', ['peek'], 'PEEK stock shapes', 'PEEK yarı mamuller'],
  ] as const).map(([name, polymers, en, tr]) => tn(name, 'Ensinger', [...polymers], en, tr, { stockShapes: true })),
];

/** Brands sold for a polymer, in list order. */
export function tradeNamesFor(polymerSlug: string): TradeName[] {
  return TRADE_NAMES.filter((t) => t.polymers.includes(polymerSlug));
}
