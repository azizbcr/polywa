import type { Bi, ReviewState } from './types';

/**
 * Numeric processing conditions (melt, mould, drying, shrinkage) for the most used polymers.
 *
 * Rules for this file:
 * - One sheet = one published source. Values of different sources are never merged or averaged;
 *   the page shows them side by side.
 * - Only what the source prints. A value it does not give is left out, never filled in.
 * - A grade sheet speaks for that grade only; a guide speaks for the unfilled polymer in general.
 * - °F and in/in sources are converted (°C rounded to whole degrees) and marked `converted`.
 * - Left out on purpose: Moldflow's PC shrinkage (the page prints 0.1-0.2 mm/mm, clearly a typo).
 */
export const PROCESSING_CHECKED_ON = '2026-12-22';

/** A range, or a single figure when only `min` or `max` / `typical` is printed. */
export interface SheetValue {
  min?: number;
  max?: number;
  typical?: number;
  note?: Bi<string>;
}

export interface SheetDrying {
  /** `yes`: the source tells you to dry. `if-damp`: only after wet or open storage. `no`: normally not needed. */
  need: 'yes' | 'if-damp' | 'no';
  /** °C */
  temp?: SheetValue;
  /** hours */
  time?: SheetValue;
  /** Target or highest moisture before processing, % by weight. */
  moisture?: SheetValue;
}

export interface ProcessingSheet {
  kind: 'grade' | 'guide';
  /** Grade name, or what the guide's entry covers. */
  name: Bi<string>;
  publisher: string;
  url: string;
  converted?: boolean;
  /** °C. For reactive systems this is the material temperature, see `ProcessingData.route`. */
  melt?: SheetValue;
  /** °C */
  mould?: SheetValue;
  drying?: SheetDrying;
  /** % */
  shrinkage?: SheetValue;
}

export interface ProcessingData {
  slug: string;
  review: ReviewState;
  /** Thermoplastic injection moulding, or a reactive route where nothing is melted in the usual sense. */
  route: 'injection' | 'rim' | 'thermoset-moulding';
  sheets: ProcessingSheet[];
}

const r = (min: number, max: number, en?: string, tr?: string): SheetValue => ({ min, max, ...(en && tr ? { note: { en, tr } } : {}) });
const one = (typical: number, en?: string, tr?: string): SheetValue => ({ typical, ...(en && tr ? { note: { en, tr } } : {}) });
const upTo = (max: number, en?: string, tr?: string): SheetValue => ({ max, ...(en && tr ? { note: { en, tr } } : {}) });
const same = (s: string): Bi<string> => ({ en: s, tr: s });

const grade = (name: string, publisher: string, url: string, v: Partial<ProcessingSheet>): ProcessingSheet => ({ kind: 'grade', name: same(name), publisher, url, ...v });
const moldflow = (abbr: string, guid: string, v: Partial<ProcessingSheet>): ProcessingSheet => ({
  kind: 'guide',
  name: { en: `${abbr}, general`, tr: `${abbr}, genel` },
  publisher: 'Autodesk Moldflow',
  url: `https://help.autodesk.com/cloudhelp/2015/ENU/MoldflowComm/files/GUID-${guid}.htm`,
  ...v,
});
/** Chase Plastics' one-page guide (May 2019, unreinforced injection grades), printed in °F and in/in. */
const chase = (en: string, tr: string, v: Partial<ProcessingSheet>): ProcessingSheet => ({
  kind: 'guide',
  name: { en, tr },
  publisher: 'Chase Plastics',
  url: 'https://chaseplastics.com/wp-content/uploads/2019/05/Common-Processing-Guide.pdf',
  converted: true,
  ...v,
});
const chasePe = chase('PE, all types together', 'PE, tüm tipler birlikte', { melt: r(193, 232), mould: r(21, 66), drying: { need: 'no' }, shrinkage: r(1.5, 2.5) });

const data = (slug: string, sheets: ProcessingSheet[], route: ProcessingData['route'] = 'injection'): ProcessingData => ({ slug, review: 'draft', route, sheets });

export const PROCESSING_DATA: ProcessingData[] = [
  data('pp', [
    grade('HF136MO (PP-H)', 'Borealis', 'https://www.borealisgroup.com/storage/Datasheets/HF136MO-PDS-REG_WORLD-EN-V7-PDS-WORLD-24740-PDS_HF136MO_7_26032025.pdf', {
      melt: r(230, 260),
      mould: r(10, 30),
      shrinkage: r(1, 2, 'Depends on wall thickness and moulding settings', 'Et kalınlığına ve baskı ayarlarına bağlı'),
    }),
    moldflow('PP', 'B8547C5E-903C-4E07-BF1B-59E427C86E0C', {
      melt: r(220, 280),
      mould: r(20, 80, 'Suggested: 50 °C', 'Önerilen: 50 °C'),
      drying: { need: 'no' },
      shrinkage: r(1.8, 2.5),
    }),
  ]),
  data('hdpe', [
    grade('HDPE M80064', 'SABIC', 'https://www.chemategroup.com/wp-content/uploads/2023/05/SABIC®-HDPE-M80064-TDS.pdf', { melt: r(200, 250), mould: r(15, 60) }),
    moldflow('HDPE', '80A1CB9B-DFE2-4775-B638-05C44973731A', {
      melt: r(180, 280, 'High molecular weight grades: 200–250 °C', 'Yüksek molekül ağırlıklı tipler: 200–250 °C'),
      mould: r(20, 95, 'Lower end for walls over 6 mm', '6 mm üstü et kalınlığında alt uç'),
      drying: { need: 'no' },
      shrinkage: r(1.5, 4),
    }),
  ]),
  data('ldpe', [
    moldflow('LDPE', '0CAD44D2-62E1-4B20-8880-97A087A632E1', {
      melt: r(180, 280),
      mould: r(20, 70),
      drying: { need: 'no' },
      shrinkage: r(2, 5, 'For density 0.910–0.925 g/cm³', '0,910–0,925 g/cm³ yoğunluk için'),
    }),
    chasePe,
  ]),
  data('lldpe', [
    grade('LLDPE M500026', 'SABIC', 'https://www.polydisteurope.com/assets/uploads/files/SABIC%C2%AE_LLDPE_M500026_Global_Technical_Data_Sheet.pdf', {
      melt: r(180, 230, 'Printed as barrel temperature', 'Föyde kovan sıcaklığı olarak verilmiş'),
      mould: r(15, 60),
    }),
    {
      kind: 'guide',
      name: { en: 'LLDPE, start-up settings', tr: 'LLDPE, başlangıç ayarları' },
      publisher: 'LyondellBasell',
      url: 'https://www-int.lyondellbasell.com/4a74a8/globalassets/documents/polymers-technical-literature/tech-topic---lldpe-startup.pdf',
      converted: true,
      melt: r(204, 218),
      mould: r(7, 24),
    },
    chasePe,
  ]),
  data('pvc', [
    {
      kind: 'guide',
      name: { en: 'Rigid PVC (GEON compounds)', tr: 'Sert PVC (GEON karışımları)' },
      publisher: 'GEON Performance Solutions',
      url: 'https://info.geon.com/hubfs/Content/BC_Building-and-Construction/PG_Processing-Guide/PG0019BC_GEON-Pvc-Molding-Formulations-Injection-Guide.pdf',
      melt: r(199, 207),
      mould: r(4, 49),
      drying: { need: 'if-damp', temp: r(49, 66), time: one(2) },
    },
    moldflow('PVC', '553FB17C-BE93-4542-A371-8E28BED9B814', { melt: r(160, 220), mould: r(20, 70), drying: { need: 'no' }, shrinkage: r(0.2, 0.6) }),
  ]),
  data('pet', [
    grade('Arnite A02 307', 'Envalior', 'https://plasticsfinder.envalior.com/api/document/proc/Arnite%C2%AE%20A02%20307/WjCAuadZE/en', {
      melt: r(270, 290),
      mould: r(130, 140, 'Measured on the mould surface', 'Kalıp yüzeyinde ölçülen'),
      drying: { need: 'yes', temp: r(100, 120), time: r(3, 6, 'Opened bag: 3–12 h', 'Açılmış torba: 3–12 sa'), moisture: upTo(0.015) },
    }),
    moldflow('PET', 'C4D40570-795A-4332-80EC-562EDD628035', {
      melt: r(265, 280),
      mould: r(80, 120, 'Preferred: 100–110 °C', 'Tercih edilen: 100–110 °C'),
      drying: { need: 'yes', temp: r(120, 165), time: one(4), moisture: upTo(0.02) },
    }),
    chase('PET, unreinforced', 'PET, takviyesiz', { melt: r(243, 293), mould: r(60, 143), drying: { need: 'yes', temp: one(135), time: r(2, 4), moisture: upTo(0.02) }, shrinkage: r(1, 1.7) }),
  ]),
  data('ps', [
    grade('Styrolution PS 158K', 'INEOS Styrolution', 'https://salesplastics.com/wp-content/uploads/2025/08/INEOS-Styrolution%C2%AE-158K.pdf', {
      melt: r(180, 260),
      mould: r(10, 60),
      shrinkage: r(0.3, 0.6, 'ISO 294-4', 'ISO 294-4'),
    }),
    moldflow('PS', 'F0B2A405-067F-42A4-9826-825BBA524EEE', {
      melt: r(180, 280, 'Flame-retardant grades: at most 250 °C', 'Alev geciktiricili tipler: en çok 250 °C'),
      mould: r(20, 70),
      drying: { need: 'if-damp', temp: one(80), time: r(2, 3) },
      shrinkage: r(0.4, 0.7),
    }),
  ]),
  data('abs', [
    grade('Terluran GP-22', 'INEOS Styrolution', 'https://www.ineos-styrolution.com/Product/Terluran_Terluran-GP-22_SKU300600120827.html', {
      melt: r(220, 260),
      mould: r(30, 80),
      drying: { need: 'yes', temp: one(80), time: r(2, 4) },
      shrinkage: r(0.4, 0.7, 'ISO 294-4', 'ISO 294-4'),
    }),
    moldflow('ABS', '0F8BA16D-0EA7-4142-9C17-76872FBEAE65', {
      melt: r(200, 280, 'Aim: 230 °C', 'Hedef: 230 °C'),
      mould: r(25, 80, 'A colder mould lowers gloss', 'Soğuk kalıp parlaklığı düşürür'),
      drying: { need: 'yes', temp: r(80, 90), time: { min: 2 }, moisture: upTo(0.1) },
    }),
  ]),
  data('pa6', [
    grade('Ultramid B3S', 'BASF', 'https://download.basf.com/p1/8a8082587fd4b608017fd65d6e0d5a4d/en/ULTRAMID%3Csup%3E%C2%AE%3Csup%3E_B3S', {
      melt: r(250, 270, 'Optimum: 260 °C', 'En uygun: 260 °C'),
      mould: r(40, 60, 'Optimum: 60 °C', 'En uygun: 60 °C'),
      drying: { need: 'yes', temp: one(80), time: one(4), moisture: r(0.03, 0.06) },
      shrinkage: one(0.9, 'Along and across flow, ISO 294-4', 'Akışa paralel ve dik, ISO 294-4'),
    }),
    moldflow('PA6', '506AE2E1-C41C-4A33-9102-1014103EE95E', {
      melt: r(230, 280),
      mould: r(80, 90, 'For structural parts; 20–40 °C for walls over 3 mm', 'Yapısal parçalar için; 3 mm üstü et kalınlığında 20–40 °C'),
      drying: { need: 'if-damp', temp: one(80), time: one(16, 'When moisture is above 0.2 %', 'Nem %0,2’nin üstündeyse') },
      shrinkage: r(1, 1.5),
    }),
  ]),
  data('pa66', [
    grade('Ultramid A3K', 'BASF', 'https://download.basf.com/p1/8a8082587fd4b608017fd64127506d71/en/ULTRAMID%C2%AE_A3K', {
      melt: r(280, 300, 'Optimum: 290 °C', 'En uygun: 290 °C'),
      mould: r(60, 80, 'Optimum: 60 °C', 'En uygun: 60 °C'),
      drying: { need: 'yes', temp: one(80), time: one(4), moisture: r(0.03, 0.06) },
      shrinkage: r(1.5, 1.8, '1.5 along flow, 1.8 across, ISO 294-4', 'Akışa paralel 1,5, dik 1,8; ISO 294-4'),
    }),
    moldflow('PA66', 'FCE58D9E-EB34-448E-860E-1157618EA9CC', {
      melt: r(260, 290, 'Avoid going above 300 °C', '300 °C’nin üstüne çıkma'),
      mould: one(80),
      drying: { need: 'if-damp', temp: one(85, 'If the container was left open', 'Ambalaj açık kaldıysa') },
      shrinkage: r(1, 2),
    }),
  ]),
  data('pc', [
    grade('Makrolon 2405', 'Covestro', 'https://solutions.covestro.com/en/products/makrolon/makrolon-2405_000000000000945088', {
      melt: r(280, 320, 'Standard: 300 °C', 'Standart: 300 °C'),
      mould: r(80, 120),
      drying: { need: 'yes', temp: one(120, 'Dry-air dryer', 'Kuru hava kurutucusu'), time: r(2, 3), moisture: upTo(0.02) },
      shrinkage: r(0.5, 0.7, 'ISO 2577', 'ISO 2577'),
    }),
    moldflow('PC', '6A8AFD9F-D925-497A-A556-C05E368D8433', {
      melt: r(260, 340, 'Upper end for low-MFR grades', 'Üst uç düşük MFR’li tipler için'),
      mould: r(70, 120, 'Upper end for low-MFR grades', 'Üst uç düşük MFR’li tipler için'),
      drying: { need: 'yes', temp: r(100, 120), time: r(3, 4), moisture: upTo(0.02) },
    }),
  ]),
  data('pom', [
    grade('Hostaform C 9021 (POM-C)', 'Celanese', 'https://s3.amazonaws.com/static.entecpolymers.com/v3/uploads/pdfs/POM-Hostaform-Product-Manual.pdf', {
      melt: r(190, 210, 'At most 230 °C', 'En çok 230 °C'),
      mould: r(80, 120, 'About 90 °C for engineering parts', 'Teknik parçalarda yaklaşık 90 °C'),
      drying: { need: 'if-damp', temp: r(100, 120), time: r(3, 6) },
      shrinkage: r(1.8, 2, '2.0 along flow, 1.8 across, ISO 294-4', 'Akışa paralel 2,0, dik 1,8; ISO 294-4'),
    }),
    grade('Delrin 500P (POM-H)', 'DuPont', 'https://salesplastics.com/wp-content/uploads/2025/09/DUPONT-Delrin®-500P.pdf', {
      melt: r(210, 220, 'Optimum: 215 °C', 'En uygun: 215 °C'),
      mould: r(80, 100, 'Optimum: 90 °C', 'En uygun: 90 °C'),
      drying: { need: 'yes', temp: one(80), time: r(2, 4), moisture: upTo(0.2) },
      shrinkage: r(1.9, 2, '2.0 along flow, 1.9 across, ISO 294-4', 'Akışa paralel 2,0, dik 1,9; ISO 294-4'),
    }),
  ]),
  data('pmma', [
    grade('ACRYLITE 8N (PLEXIGLAS 8N)', 'Röhm', 'https://assets.mexico-now.com/companies/company_brochures/39484.pdf', {
      melt: r(230, 255),
      mould: r(38, 82),
      drying: { need: 'yes', temp: one(82), time: r(3, 4) },
      shrinkage: r(0.4, 0.7, 'ASTM D955', 'ASTM D955'),
    }),
    moldflow('PMMA', 'D85005A2-EFA9-4FAC-9DC7-F28ECB0E767F', { melt: r(240, 280), mould: r(35, 80), drying: { need: 'yes', temp: one(90), time: r(2, 4) } }),
  ]),
  data('pbt', [
    grade('Ultradur B 4520 High Speed', 'BASF', 'https://download.basf.com/p1/8a8082587fd4b608017fd665aabb25fb/en/ULTRADUR%3Csup%3E%C2%AE%3Csup%3E_B4520_HIGH_SPEED_Processing_Data_Sheet_Asia_PacificEurope_English.pdf', {
      melt: r(250, 275, 'Optimum: 260 °C', 'En uygun: 260 °C'),
      mould: r(40, 70, 'Optimum: 60 °C', 'En uygun: 60 °C'),
      drying: { need: 'yes', temp: r(80, 120, 'Optimum: 100 °C', 'En uygun: 100 °C'), time: one(4), moisture: upTo(0.04) },
      shrinkage: r(1.8, 1.9, '1.8 along flow, 1.9 across, 3 mm plate', 'Akışa paralel 1,8, dik 1,9; 3 mm plaka'),
    }),
    moldflow('PBT', '07AA75E1-1266-47DB-96F8-D97DB700DC04', {
      melt: r(220, 280, 'Aim: 250 °C', 'Hedef: 250 °C'),
      mould: r(40, 60),
      drying: { need: 'yes', temp: one(120), time: r(6, 8, 'Hot air; 2.5 h in a desiccant dryer', 'Sıcak hava; nem alıcılı kurutucuda 2,5 sa'), moisture: upTo(0.03) },
      shrinkage: r(1.5, 2.8),
    }),
  ]),
  data('pur', [
    grade('Baydur 726 IBS', 'Covestro', 'https://solutions.covestro.com/en/products/baydur/baydur-726-ibs_000000000005208696', {
      melt: r(32, 35, 'Two liquid components', 'İki sıvı bileşen'),
      mould: r(66, 76, 'Demould after 3–4 min at 6.35 mm thickness', '6,35 mm kalınlıkta 3–4 dk sonra kalıptan çıkar'),
      shrinkage: r(0.7, 0.9),
    }),
  ], 'rim'),
  data('epoxy', [
    grade('Bakelite EP 8412', 'Hexion', 'https://www.sushengpolymer.com/plasmain/7R9ogc_Bakelite-EP-8412', {
      melt: r(90, 100, 'Injection moulding', 'Enjeksiyon kalıplama'),
      mould: r(170, 190, 'Compression moulding: 160–190 °C', 'Basınçlı kalıplama: 160–190 °C'),
      shrinkage: r(0.25, 0.3, '0.30 injection, 0.25 compression, ISO 2577', 'Enjeksiyon 0,30, basınçlı kalıplama 0,25; ISO 2577'),
    }),
    grade('Epiall 1908-1', 'Sumitomo Bakelite', 'https://sbhpp-static.s3.amazonaws.com/documents/ds_1973_e.pdf', { shrinkage: r(0.2, 0.4, 'ASTM D955', 'ASTM D955') }),
  ], 'thermoset-moulding'),
];

export const getProcessingData = (slug: string) => PROCESSING_DATA.find((p) => p.slug === slug);
