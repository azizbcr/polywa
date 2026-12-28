import type { Bi, ReviewState } from './types';

/**
 * Trade names (brands) engineers type when they mean a polymer: "Ultramid", "Makrolon", "Delrin".
 * A brand points to the polymer families it is sold for and to its current owner. No grades, no numbers here:
 * sourced grade values live in the database (polymer_grades + polymer_properties).
 *
 * Ownership changes often (spin-offs, sales). Owners below were checked on 2026-12-11 where a change is known
 * (Celanese/DuPont M&M, Envalior, Syensqo, Delrin/TJC, SABIC ETP/Mutares); the `note` says so. Everything else is
 * long-standing. The first list was approved by an editor (aziz) on 2026-12-11; entries marked 'draft' came later (2026-12-28),
 * with owners taken from the grade's source, or from the sale news where the brand changed hands (Styrodur, Derakane, Sorona, Bakelite).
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
  tn('Ultramid', 'BASF', ['pa6', 'pa66', 'ppa', 'pa6-66'], 'Polyamides: PA6, PA66 and PPA compounds', 'Poliamidler: PA6, PA66 ve PPA compound’ları'),
  tn('Ultradur', 'BASF', ['pbt', 'pbt-asa'], 'PBT compounds', 'PBT compound’ları'),
  tn('Ultraform', 'BASF', ['pom-c'], 'POM copolymer (acetal)', 'POM kopolimer (asetal)'),
  tn('Ultrason', 'BASF', ['psu', 'pesu', 'ppsu'], 'Sulfone polymers: PSU, PESU, PPSU', 'Sülfon polimerleri: PSU, PESU, PPSU'),
  tn('Elastollan', 'BASF', ['tpu', 'tpu-et', 'tpu-es'], 'Thermoplastic polyurethane', 'Termoplastik poliüretan'),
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
  tn('Lexan', 'SABIC / NexPoint Materials', ['pc', 'pc-si'], 'Polycarbonate', 'Polikarbonat', { note: NEXPOINT }),
  tn('Cycoloy', 'SABIC / NexPoint Materials', ['pc-abs'], 'PC+ABS blends', 'PC+ABS karışımları', { note: NEXPOINT }),
  tn('Valox', 'SABIC / NexPoint Materials', ['pbt'], 'PBT compounds', 'PBT compound’ları', { note: NEXPOINT }),
  tn('Xenoy', 'SABIC / NexPoint Materials', ['pc-pbt', 'pc-pet'], 'PC+PBT blends', 'PC+PBT karışımları', { note: NEXPOINT }),
  tn('Cycolac', 'SABIC / NexPoint Materials', ['abs'], 'ABS', 'ABS', { note: NEXPOINT }),
  tn('Geloy', 'SABIC / NexPoint Materials', ['asa'], 'ASA', 'ASA', { note: NEXPOINT }),
  tn('Ultem', 'SABIC', ['pei'], 'Polyetherimide', 'Polieterimid'),
  tn('Noryl', 'SABIC', ['mppe', 'ppe-pa', 'ppe-pp'], 'Modified PPE blends', 'Modifiye PPE karışımları'),
  // Others
  tn('Vestamid', 'Evonik', ['pa12', 'pa610', 'pa612', 'pa1010'], 'PA12 (and other long-chain polyamides)', 'PA12 (ve diğer uzun zincirli poliamidler)'),
  tn('Vestakeep', 'Evonik', ['peek'], 'PEEK', 'PEEK'),
  tn('Rilsan', 'Arkema', ['pa11'], 'PA11 (bio-based)', 'PA11 (biyo bazlı)'),
  tn('Pebax', 'Arkema', ['peba'], 'Polyether block amide (PEBA)', 'Polieter blok amid (PEBA)'),
  tn('Kynar', 'Arkema', ['pvdf', 'pvdf-hfp'], 'PVDF', 'PVDF'),
  tn('Grilamid', 'EMS-Grivory', ['pa12', 'pa-amorphous'], 'PA12', 'PA12'),
  tn('Grivory', 'EMS-Grivory', ['ppa'], 'Polyphthalamide and other polyamides', 'Poliftalamid ve diğer poliamidler'),
  tn('Victrex', 'Victrex', ['peek', 'pek', 'pekekk'], 'PEEK (and other PAEK)', 'PEEK (ve diğer PAEK)'),
  tn('Plexiglas', 'Röhm', ['pmma', 'pmma-hi'], 'PMMA (acrylic)', 'PMMA (akrilik)'),
  tn('Altuglas', 'Trinseo', ['pmma'], 'PMMA (acrylic)', 'PMMA (akrilik)'),
  tn('Magnum', 'Trinseo', ['abs'], 'ABS', 'ABS'),
  tn('Calibre', 'Trinseo', ['pc'], 'Polycarbonate', 'Polikarbonat'),
  tn('Pulse', 'Trinseo', ['pc-abs'], 'PC+ABS blends', 'PC+ABS karışımları'),
  tn('Terluran', 'INEOS Styrolution', ['abs'], 'ABS', 'ABS'),
  tn('Novodur', 'INEOS Styrolution', ['abs'], 'ABS', 'ABS'),
  tn('Luran', 'INEOS Styrolution', ['san', 'pc-asa'], 'SAN', 'SAN'),
  tn('Styrolux', 'INEOS Styrolution', ['sbc'], 'Styrene-butadiene copolymer (SBC)', 'Stiren-bütadien kopolimer (SBC)'),
  tn('Moplen', 'LyondellBasell', ['pp', 'pp-h', 'pp-b', 'pp-r'], 'Polypropylene: homopolymer, impact and random copolymer', 'Polipropilen: homopolimer, darbe ve random kopolimer'),
  tn('Hostacom', 'LyondellBasell', ['pp'], 'Filled and reinforced PP compounds', 'Dolgulu ve takviyeli PP compound’ları'),
  tn('Hostalen', 'LyondellBasell', ['hdpe'], 'HDPE', 'HDPE'),
  tn('Lupolen', 'LyondellBasell', ['ldpe', 'hdpe', 'mdpe'], 'LDPE and HDPE', 'LDPE ve HDPE'),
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
  tn('Kraton', 'Kraton', ['sbs', 'sebs', 'sis'], 'Styrenic block copolymers (SBS, SEBS)', 'Stirenik blok kopolimerler (SBS, SEBS)'),
  tn('Septon', 'Kuraray', ['seps', 'sebs'], 'Hydrogenated styrenic block copolymers', 'Hidrojenize stirenik blok kopolimerler'),
  tn('EVAL', 'Kuraray', ['evoh'], 'EVOH barrier resin', 'EVOH bariyer reçinesi'),
  tn('THERMOLAST', 'KRAIBURG TPE', ['tpe'], 'Thermoplastic elastomer compounds', 'Termoplastik elastomer compound’ları'),
  tn('Estane', 'Lubrizol', ['tpu'], 'Thermoplastic polyurethane', 'Termoplastik poliüretan'),
  tn('Pellethane', 'Lubrizol', ['tpu'], 'Thermoplastic polyurethane', 'Termoplastik poliüretan'),
  tn('Ingeo', 'NatureWorks', ['pla'], 'Polylactic acid', 'Polilaktik asit'),
  // Added 2026-12-28 with the grades of property batches 008 and 009; not approved by an editor yet.
  tn('Eastar', 'Eastman', ['petg'], 'PETG copolyester', 'PETG kopoliester', { review: 'draft' }),
  tn('Tritan', 'Eastman', ['pctg'], 'Copolyester of the modified PCT family', 'Modifiye PCT ailesinden kopoliester', { review: 'draft' }),
  tn('DuraStar', 'Eastman', ['pcta'], 'PCTA copolyester', 'PCTA kopoliester', { review: 'draft' }),
  tn('Tenite', 'Eastman', ['ca', 'cab', 'cp', 'cap'], 'Cellulose esters: CA, CAB and propionate', 'Selüloz esterleri: CA, CAB ve propiyonat', { review: 'draft' }),
  tn('Saflex', 'Eastman', ['pvb'], 'PVB interlayer for laminated glass', 'Lamine cam için PVB ara katman', { review: 'draft' }),
  tn('TOPAS', 'TOPAS Advanced Polymers', ['coc'], 'Cyclic olefin copolymer', 'Siklik olefin kopolimer', { review: 'draft' }),
  tn('Zeonex', 'Zeon', ['cop'], 'Cyclo-olefin polymer', 'Siklo-olefin polimer', { review: 'draft' }),
  tn('Fluon', 'AGC', ['etfe'], 'ETFE', 'ETFE', { review: 'draft' }),
  tn('Aflas', 'AGC', ['fepm'], 'TFE-propylene rubber (FEPM)', 'TFE-propilen kauçuğu (FEPM)', { review: 'draft' }),
  tn('Neoflon', 'Daikin', ['efep'], 'EFEP and other melt-processable fluoropolymers', 'EFEP ve eriyikten işlenebilen diğer floropolimerler', { review: 'draft' }),
  tn('Halar', 'Syensqo', ['ectfe'], 'ECTFE', 'ECTFE', { note: SYENSQO, review: 'draft' }),
  tn('Hyflon', 'Syensqo', ['mfa'], 'MFA perfluoropolymer', 'MFA perfloropolimer', { note: SYENSQO, review: 'draft' }),
  tn('Kepstan', 'Arkema', ['pekk'], 'PEKK', 'PEKK', { review: 'draft' }),
  tn('Trogamid', 'Evonik', ['pa-pacm12'], 'Transparent polyamide', 'Şeffaf poliamid', { review: 'draft' }),
  tn('Rohacell', 'Evonik', ['pmi-foam'], 'PMI rigid foam cores', 'PMI sert köpük çekirdek', { review: 'draft' }),
  tn('Resomer', 'Evonik', ['plga', 'pdo'], 'Resorbable medical polymers', 'Vücutta emilen medikal polimerler', { review: 'draft' }),
  tn('Ecoflex', 'BASF', ['pbat'], 'PBAT, compostable film polymer', 'PBAT, kompostlanabilir film polimeri', { review: 'draft' }),
  tn('Oppanol', 'BASF', ['pib'], 'Polyisobutene', 'Poliizobüten', { review: 'draft' }),
  tn('BioPBS', 'PTT MCC Biochem', ['pbs', 'pbsa'], 'PBS and PBSA', 'PBS ve PBSA', { review: 'draft' }),
  tn('Green Planet', 'Kaneka', ['phbh'], 'PHBH biopolymer', 'PHBH biyopolimer', { review: 'draft' }),
  tn('PHACT', 'CJ Biomaterials', ['pha'], 'PHA biopolymer', 'PHA biyopolimer', { review: 'draft' }),
  tn('Bioplast', 'Biotec', ['thermoplastic-starch'], 'Thermoplastic starch compounds', 'Termoplastik nişasta compound’ları', { review: 'draft' }),
  tn('Kuredux', 'Kureha', ['pga'], 'Polyglycolic acid', 'Poliglikolik asit', { review: 'draft' }),
  tn('QPAC', 'Empower Materials', ['ppc'], 'Polypropylene carbonate', 'Polipropilen karbonat', { review: 'draft' }),
  tn("I'm green", 'Braskem', ['bio-pe'], 'Bio-based polyethylene', 'Biyobazlı polietilen', { review: 'draft' }),
  tn('Hifax', 'LyondellBasell', ['tpo'], 'Reactor TPO', 'Reaktör TPO', { review: 'draft' }),
  tn('Ultrathene', 'LyondellBasell', ['eva'], 'EVA copolymer', 'EVA kopolimer', { review: 'draft' }),
  tn('Toppyl', 'LyondellBasell', ['pb-1'], 'Polybutene-1', 'Polibüten-1', { review: 'draft' }),
  tn('Stamax', 'SABIC', ['lft'], 'Long-glass-fibre polypropylene', 'Uzun cam elyaflı polipropilen', { review: 'draft' }),
  tn('Daploy', 'Borealis', ['hms-pp'], 'High melt strength PP for foaming', 'Köpük için yüksek eriyik dayanımlı PP', { review: 'draft' }),
  tn('XSene', 'TotalEnergies', ['pe-rt'], 'PE-RT for pipe', 'Boru için PE-RT', { review: 'draft' }),
  tn('Primacor', 'SK Functional Polymer', ['eaa'], 'Ethylene acrylic acid copolymer', 'Etilen akrilik asit kopolimeri', { review: 'draft' }),
  tn('Lotryl', 'SK Functional Polymer', ['ema'], 'Ethylene methyl acrylate copolymer', 'Etilen metil akrilat kopolimeri', { review: 'draft' }),
  tn('Surlyn', 'Dow', ['ionomer'], 'Ionomer resin', 'İyonomer reçine', { note: n('Former DuPont brand, now with Dow.', 'Eski DuPont markası, şimdi Dow’da.'), review: 'draft' }),
  tn('Nucrel', 'Dow', ['emaa'], 'Ethylene methacrylic acid copolymer', 'Etilen metakrilik asit kopolimeri', { note: n('Former DuPont brand, now with Dow.', 'Eski DuPont markası, şimdi Dow’da.'), review: 'draft' }),
  tn('Styrolution PS', 'INEOS Styrolution', ['gpps', 'hips', 'ps'], 'Polystyrene: GPPS and HIPS', 'Polistiren: GPPS ve HIPS', { review: 'draft' }),
  tn('Terlux', 'INEOS Styrolution', ['mabs'], 'Transparent MABS', 'Şeffaf MABS', { review: 'draft' }),
  tn('Terblend N', 'INEOS Styrolution', ['abs-pa'], 'ABS+PA blends', 'ABS+PA karışımları', { review: 'draft' }),
  tn('K-Resin', 'INEOS Styrolution', ['sbc'], 'Clear styrene-butadiene copolymer', 'Şeffaf stiren-bütadien kopolimer', { review: 'draft' }),
  tn('Styroflex', 'INEOS Styrolution', ['sbs'], 'SBS thermoplastic elastomer', 'SBS termoplastik elastomer', { review: 'draft' }),
  tn('Styrodur', 'BACHL', ['xps'], 'XPS insulation board', 'XPS yalıtım levhası', { note: n('BASF transferred the Styrodur business to BACHL in 2025.', 'BASF, Styrodur işini 2025’te BACHL’e devretti.'), review: 'draft' }),
  tn('Xarec', 'Idemitsu Kosan', ['sps'], 'Syndiotactic polystyrene', 'Sindiyotaktik polistiren', { review: 'draft' }),
  tn('XIRAN', 'Polyscope', ['sma'], 'Styrene maleic anhydride copolymer', 'Stiren maleik anhidrit kopolimeri', { review: 'draft' }),
  tn('Makroblend', 'Covestro', ['pc-pbt'], 'PC blends with polyesters', 'PC’nin poliesterlerle karışımları', { review: 'draft' }),
  tn('Poketone', 'Hyosung', ['pk'], 'Aliphatic polyketone', 'Alifatik poliketon', { review: 'draft' }),
  tn('U-Polymer', 'Unitika', ['par'], 'Polyarylate', 'Poliarilat', { review: 'draft' }),
  tn('Genestar', 'Kuraray', ['pa9t'], 'PA9T', 'PA9T', { review: 'draft' }),
  tn('Arlen', 'Mitsui Chemicals', ['pa6t'], 'Modified PA6T', 'Modifiye PA6T', { review: 'draft' }),
  tn('Aurum', 'Mitsui Chemicals', ['tpi'], 'Thermoplastic polyimide', 'Termoplastik poliimid', { review: 'draft' }),
  tn('Teonex', 'Teijin', ['pen'], 'PEN', 'PEN', { review: 'draft' }),
  tn('Teijinconex', 'Teijin', ['pmia'], 'Meta-aramid fibre', 'Meta-aramid elyaf', { review: 'draft' }),
  tn('Zylon', 'Toyobo', ['pbo'], 'PBO fibre', 'PBO elyaf', { review: 'draft' }),
  tn('Sorona', 'CovationBio', ['ptt'], 'PTT, partly bio-based', 'PTT, kısmen biyobazlı', { note: n('Former DuPont brand, now with CovationBio.', 'Eski DuPont markası, şimdi CovationBio’da.'), review: 'draft' }),
  tn('Thermx', 'Celanese', ['pct'], 'PCT compounds', 'PCT compound’ları', { note: n('Former Eastman brand, now with Celanese.', 'Eski Eastman markası, şimdi Celanese’te.'), review: 'draft' }),
  tn('Keltan', 'ARLANXEO', ['epm', 'epdm'], 'EPM and EPDM rubber', 'EPM ve EPDM kauçuk', { review: 'draft' }),
  tn('Buna', 'ARLANXEO', ['br'], 'Butadiene rubber (Buna CB)', 'Bütadien kauçuğu (Buna CB)', { review: 'draft' }),
  tn('Levapren', 'ARLANXEO', ['evm'], 'EVM rubber', 'EVM kauçuk', { review: 'draft' }),
  tn('Sprintan', 'Synthos', ['s-sbr'], 'Solution SBR', 'Çözelti SBR', { review: 'draft' }),
  tn('Simriz', 'Freudenberg Sealing Technologies', ['ffkm'], 'FFKM seal compounds', 'FFKM sızdırmazlık compound’ları', { review: 'draft' }),
  tn('Elastomit', 'Optibelt', ['nr', 'cr'], 'Rubber sheeting (NR, CR)', 'Kauçuk levha (NR, CR)', { review: 'draft' }),
  tn('Elastosil', 'Wacker', ['lsr'], 'Silicone rubber, including LSR', 'LSR dahil silikon kauçuk', { review: 'draft' }),
  tn('SikaBiresin', 'Sika', ['pur', 'epoxy'], 'Casting and tooling resins: PUR and epoxy', 'Döküm ve kalıp reçineleri: PUR ve epoksi', { review: 'draft' }),
  tn('Crystic', 'Scott Bader', ['unsaturated-polyester'], 'Unsaturated polyester resin', 'Doymamış poliester reçinesi', { review: 'draft' }),
  tn('Distitron', 'Polynt', ['unsaturated-polyester'], 'Unsaturated polyester resin', 'Doymamış poliester reçinesi', { review: 'draft' }),
  tn('Derakane', 'Alta Performance Materials', ['vinyl-ester'], 'Epoxy vinyl ester resin', 'Epoksi vinil ester reçinesi', { note: n('INEOS Composites was sold in 2025 and became Alta Performance Materials.', 'INEOS Composites 2025’te satıldı ve Alta Performance Materials adını aldı.'), review: 'draft' }),
  tn('Bakelite', 'Bakelite Synthetics', ['phenolic'], 'Phenolic resins and moulding compounds', 'Fenolik reçineler ve kalıplama compound’ları', { note: n('Hexion sold this business in 2021.', 'Hexion bu işi 2021’de sattı.'), review: 'draft' }),
  tn('Melopas', 'Raschig', ['mf', 'mpf'], 'Melamine moulding compounds', 'Melamin kalıplama compound’ları', { review: 'draft' }),
  tn('Urochem', 'Chemiplastica', ['uf'], 'Urea-formaldehyde moulding compound', 'Üre-formaldehit kalıplama compound’u', { review: 'draft' }),
  tn('Metton', 'Metton America', ['pdcpd'], 'Polydicyclopentadiene for RIM', 'RIM için polidisiklopentadien', { review: 'draft' }),
  tn('Torayca', 'Toray', ['cfrp'], 'Carbon fibre and its laminates', 'Karbon elyaf ve laminatları', { review: 'draft' }),
  tn('Trovidur', 'Röchling', ['pvc-u', 'cpvc'], 'Rigid PVC and CPVC sheet', 'Sert PVC ve CPVC levha', { stockShapes: true, review: 'draft' }),
  tn('Durostone', 'Röchling', ['gfrp', 'smc'], 'Glass fibre reinforced laminates', 'Cam elyaf takviyeli laminatlar', { stockShapes: true, review: 'draft' }),
  tn('Lamigamid', 'Röchling', ['pa12-cast'], 'Cast polyamide stock shapes', 'Döküm poliamid yarı mamuller', { stockShapes: true, review: 'draft' }),
  tn('Polystone', 'Röchling', ['pp-h', 'hmwpe'], 'Polyolefin stock shapes', 'Poliolefin yarı mamuller', { stockShapes: true, review: 'draft' }),
  tn('TECAST', 'Ensinger', ['pa6-cast'], 'Cast PA6 stock shapes', 'Döküm PA6 yarı mamuller', { stockShapes: true, review: 'draft' }),
  tn('Duratron', 'Mitsubishi Chemical Advanced Materials', ['pbi'], 'High-temperature stock shapes (PBI)', 'Yüksek sıcaklık yarı mamulleri (PBI)', { stockShapes: true, review: 'draft' }),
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
