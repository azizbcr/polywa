/**
 * Data for /materials (the materials library). Every number here was copied from the public page named
 * in `url`, by the property batches in supabase/data/property_batch_00*.py (see those files for access
 * dates, locators and skipped rows). Nothing is converted, rounded or estimated. Values are still
 * "in review" in the database until an editor verifies them; the page says so.
 *
 *  - Grade rows: one commercial grade, values as its maker prints them (`c` = condition/standard as printed).
 *    `form: 'shape'` = Ensinger semi-finished stock shapes (plates/rods), `resin` = moulding/extrusion grade.
 *  - Literature rows (`form: 'lit'`): Sigma-Aldrich compilation of thermal transitions of homopolymers,
 *    "most commonly reported" values; they depend on molecular weight, tacticity, thermal history and method.
 *  - Placeholder rows (`form: 'todo'`): families the brief asks for that Polywa has no sourced grade for yet.
 *    The page prints [DOLDURULACAK] / [TO BE FILLED] instead of a number.
 */
export type Family = 'polyolefin' | 'styrenic' | 'engineering' | 'reinforced' | 'mineral';
export interface Val { v: number; c?: string }
export interface LibRow {
  slug: string;
  abbr: string;
  family: Family;
  grade: string;
  maker: string;
  form: 'shape' | 'resin' | 'lit' | 'todo';
  filler: { kind: 'gf' | 'talc' | 'caco3' | 'mineral'; pct: number | null } | null;
  /** g/10 min */
  mfr: Val | null;
  /** °C */
  tm: Val | null;
  /** °C */
  tg: Val | null;
  /** g/cm³ */
  rho: Val | null;
  url: string | null;
}

const SIGMA = 'https://www.sigmaaldrich.com/TR/en/technical-documents/technical-article/materials-science-and-engineering/polymer-synthesis/thermal-transitions-of-homopolymers';
const SIG = 'Sigma-Aldrich (Merck KGaA)';

export const LIBRARY: LibRow[] = [
  { slug: 'pp', abbr: 'PP', family: 'polyolefin', grade: "TECAPRO MT white", maker: "Ensinger GmbH", form: 'shape', filler: null, mfr: null, tm: { v: 165, c: "DIN EN ISO 11357" }, tg: { v: -10, c: "DIN EN ISO 11357" }, rho: { v: 0.93 }, url: "https://www.ensingerplastics.com/en/shapes/pp-medical-tecapro-mt-white" },
  { slug: 'pp', abbr: 'PP-H', family: 'polyolefin', grade: "Moplen HP500N", maker: "LyondellBasell", form: 'resin', filler: null, mfr: { v: 12, c: "230 °C / 2.16 kg" }, tm: null, tg: null, rho: { v: 0.9 }, url: "https://www.lyondellbasell.com/en/polymers/p/Moplen-HP500N/e8c2d3bb-d271-459f-a439-629a5d85a7da" },
  { slug: 'pp-b', abbr: 'PP-B', family: 'polyolefin', grade: "Moplen EP500N", maker: "LyondellBasell", form: 'resin', filler: null, mfr: { v: 12, c: "230 °C / 2.16 kg" }, tm: null, tg: null, rho: { v: 0.9 }, url: "https://www.lyondellbasell.com/en/polymers/p/Moplen-EP500N/9daa6c85-b80e-41d9-8637-78527ad07fcc" },
  { slug: 'pp-r', abbr: 'PP-R', family: 'polyolefin', grade: "Moplen RP348N", maker: "LyondellBasell", form: 'resin', filler: null, mfr: { v: 11, c: "230 °C / 2.16 kg" }, tm: null, tg: null, rho: { v: 0.9 }, url: "https://www.lyondellbasell.com/en/polymers/p/Moplen-RP348N/b92d9cbe-872c-438a-bbe8-18632615e9f0" },
  { slug: 'hdpe', abbr: 'PE-HD', family: 'polyolefin', grade: "Hostalen GC 7260", maker: "LyondellBasell", form: 'resin', filler: null, mfr: { v: 8.0, c: "190 °C / 2.16 kg" }, tm: null, tg: null, rho: { v: 0.96 }, url: "https://www.lyondellbasell.com/en/polymers/p/Hostalen-GC-7260/26c02c33-be38-4d1e-9451-88918420a969" },
  { slug: 'ldpe', abbr: 'PE-LD', family: 'polyolefin', grade: "Lupolen 1800S", maker: "LyondellBasell", form: 'resin', filler: null, mfr: { v: 20, c: "190 °C / 2.16 kg" }, tm: { v: 106, c: "Peak melting point" }, tg: null, rho: { v: 0.917 }, url: "https://www.lyondellbasell.com/en/polymers/p/Lupolen-1800S/8fc89edc-6730-40dd-b961-00893ba2a284" },
  { slug: 'abs', abbr: 'ABS', family: 'styrenic', grade: "TECARAN ABS grey", maker: "Ensinger GmbH", form: 'shape', filler: null, mfr: null, tm: null, tg: { v: 104, c: "DIN EN ISO 11357" }, rho: { v: 1.04 }, url: "https://www.ensingerplastics.com/en/shapes/tecaran-abs-grey" },
  { slug: 'pc-abs', abbr: 'PC/ABS', family: 'styrenic', grade: "Bayblend T65 XF", maker: "Covestro AG", form: 'resin', filler: null, mfr: null, tm: null, tg: null, rho: { v: 1.13, c: "ISO 1183-1, 23 °C (printed as 1,130 kg/m³)" }, url: "https://solutions.covestro.com/en/products/bayblend/bayblend-t65-xf_06563805-00003406" },
  { slug: 'pa6', abbr: 'PA6', family: 'engineering', grade: "TECAMID 6 natural", maker: "Ensinger GmbH", form: 'shape', filler: null, mfr: null, tm: { v: 221, c: "DIN EN ISO 11357" }, tg: { v: 45, c: "DIN EN ISO 11357" }, rho: { v: 1.14 }, url: "https://www.ensingerplastics.com/en/shapes/pa6-tecamid-6-natural" },
  { slug: 'pa6', abbr: 'PA6 GF25', family: 'reinforced', grade: "TECAMID 6 GF25 black", maker: "Ensinger GmbH", form: 'shape', filler: { kind: 'gf', pct: 25 }, mfr: null, tm: { v: 217, c: "DIN EN ISO 11357" }, tg: { v: 49, c: "DIN EN ISO 11357" }, rho: { v: 1.33 }, url: "https://www.ensingerplastics.com/en/shapes/pa6-tecamid-6-gf25-black" },
  { slug: 'pa66', abbr: 'PA66', family: 'engineering', grade: "TECAMID 66 natural", maker: "Ensinger GmbH", form: 'shape', filler: null, mfr: null, tm: { v: 258, c: "DIN EN ISO 11357" }, tg: { v: 47, c: "DIN EN ISO 11357" }, rho: { v: 1.15 }, url: "https://www.ensingerplastics.com/en/shapes/pa66-tecamid-66-natural" },
  { slug: 'pa66', abbr: 'PA66 GF30', family: 'reinforced', grade: "TECAMID 66 GF30 black", maker: "Ensinger GmbH", form: 'shape', filler: { kind: 'gf', pct: 30 }, mfr: null, tm: { v: 254, c: "DIN EN ISO 11357" }, tg: { v: 48, c: "DIN EN ISO 11357" }, rho: { v: 1.34 }, url: "https://www.ensingerplastics.com/en/shapes/products/pa66-tecamid-66-gf30-black" },
  { slug: 'pbt', abbr: 'PBT', family: 'engineering', grade: "Ultradur B4520 High Speed", maker: "BASF SE", form: 'resin', filler: null, mfr: null, tm: { v: 223, c: "ISO 11357-1/-3, DSC" }, tg: null, rho: { v: 1.3, c: "ISO 1183 (printed 1300 kg/m³)" }, url: "https://download.basf.com/p1/8a8081c57fd4b609017fd62e10475400/en/ULTRADUR%25C2%25AE_B4520_HIGH_SPEED" },
  { slug: 'pbt', abbr: 'PBT GF30', family: 'reinforced', grade: "TECADUR PBT GF30 natural", maker: "Ensinger GmbH", form: 'shape', filler: { kind: 'gf', pct: 30 }, mfr: null, tm: { v: 224, c: "DIN EN ISO 11357" }, tg: null, rho: { v: 1.46 }, url: "https://www.ensingerplastics.com/en/shapes/tecadur-pbt-gf30-natural" },
  { slug: 'pc', abbr: 'PC', family: 'engineering', grade: "TECANAT natural", maker: "Ensinger GmbH", form: 'shape', filler: null, mfr: null, tm: null, tg: { v: 149, c: "DIN EN ISO 11357" }, rho: { v: 1.19 }, url: "https://www.ensingerplastics.com/en/shapes/polycarbonate-tecanat-natural" },  // literature (generic) values
  { slug: 'pp', abbr: 'iPP', family: 'polyolefin', grade: 'lit', maker: SIG, form: 'lit', filler: null, mfr: null, tm: { v: 176 }, tg: { v: -8 }, rho: null, url: SIGMA },
  { slug: 'hdpe', abbr: 'PE-HD', family: 'polyolefin', grade: 'lit', maker: SIG, form: 'lit', filler: null, mfr: null, tm: { v: 130 }, tg: { v: -125 }, rho: null, url: SIGMA },
  { slug: 'pa6', abbr: 'PA6', family: 'engineering', grade: 'lit', maker: SIG, form: 'lit', filler: null, mfr: null, tm: { v: 225 }, tg: { v: 52 }, rho: null, url: SIGMA },
  { slug: 'pa66', abbr: 'PA66', family: 'engineering', grade: 'lit', maker: SIG, form: 'lit', filler: null, mfr: null, tm: { v: 265 }, tg: { v: 50 }, rho: null, url: SIGMA },
  { slug: 'pbt', abbr: 'PBT', family: 'engineering', grade: 'lit', maker: SIG, form: 'lit', filler: null, mfr: null, tm: { v: 232 }, tg: null, rho: null, url: SIGMA },
  // mineral-filled systems: no sourced grade yet
  { slug: 'pp', abbr: 'PP + talk', family: 'mineral', grade: 'todo', maker: '', form: 'todo', filler: { kind: 'talc', pct: null }, mfr: null, tm: null, tg: null, rho: null, url: null },
  { slug: 'pp', abbr: 'PP + CaCO₃', family: 'mineral', grade: 'todo', maker: '', form: 'todo', filler: { kind: 'caco3', pct: null }, mfr: null, tm: null, tg: null, rho: null, url: null },
  { slug: 'pa6', abbr: 'PA6 + mineral', family: 'mineral', grade: 'todo', maker: '', form: 'todo', filler: { kind: 'mineral', pct: null }, mfr: null, tm: null, tg: null, rho: null, url: null },
];

export const FAMILIES: Family[] = ['polyolefin', 'styrenic', 'engineering', 'reinforced', 'mineral'];
