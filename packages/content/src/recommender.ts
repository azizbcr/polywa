import type { Bi, FitLevel, RecommenderNeed } from './types';
import { POLYMER_OVERVIEWS } from './polymers';
import { POLYMER_INDEX } from './polymer-index';
import { deriveFits } from './recommender-derive';

/**
 * Material recommender, qualitative edition (draft).
 *
 * The database holds no verified numeric property values yet, so this matcher works only with
 * qualitative fits:
 *  1. hand-curated fits for the common families (below, `set(...)`), which win;
 *  2. fits read from every polymer overview's own strengths / limitations lines (recommender-derive.ts),
 *     so all polymers in the index are covered and each fit carries the sentence that justifies it;
 *  3. melt flow: a grade property for every melt-processable thermoplastic.
 * It never ranks by property numbers. When verified values exist, numeric filters can be layered on top.
 */
export const RECOMMENDER_NEEDS: RecommenderNeed[] = [
  {
    key: 'high_flow',
    label: { en: 'High melt flow (high MFI)', tr: 'Yüksek akışkanlık (yüksek MFI)' },
    keywords: ['mfi', 'mfr', 'mvr', 'akış', 'akis', 'akışkan', 'akiskan', 'flow', 'ince cidar', 'ince et', 'thin wall', 'thin-wall'],
    caveat: {
      en: 'MFI is a property of the grade, not of the polymer family: most melt-processable thermoplastics are sold in several flow grades. Pick the grade from its datasheet.',
      tr: 'MFI polimer ailesinin değil grade’in özelliğidir: eriyikten işlenebilen termoplastiklerin çoğu farklı akış grade’leriyle satılır. Grade’i teknik föyünden seçin.',
    },
  },
  {
    key: 'impact',
    label: { en: 'Impact strength / toughness', tr: 'Darbe dayanımı / tokluk' },
    keywords: ['darbe', 'impact', 'tok', 'tokluk', 'kırılmaz', 'kirilmaz', 'sünek', 'sunek', 'tough', 'izod', 'charpy'],
    caveat: {
      en: 'Impact results depend strongly on notch, temperature and specimen. Impact-modified grades exist for several brittle polymers.',
      tr: 'Darbe sonuçları çentiğe, sıcaklığa ve numuneye çok bağlıdır. Birçok gevrek polimerin darbe modifiyeli grade’leri vardır.',
    },
  },
  { key: 'stiffness', label: { en: 'Stiffness / rigidity', tr: 'Rijitlik / sertlik' }, keywords: ['rijit', 'sert', 'stiff', 'modül', 'modul', 'rigid', 'eğilme', 'egilme'] },
  { key: 'heat', label: { en: 'Heat resistance', tr: 'Isı dayanımı' }, keywords: ['ısı', 'isi', 'ısıya', 'sıcaklık', 'sicaklik', 'sıcak', 'sicak', 'heat', 'temperature', 'hdt'] },
  { key: 'chemical', label: { en: 'Chemical / solvent resistance', tr: 'Kimyasal / çözücü dayanımı' }, keywords: ['kimyasal', 'chemical', 'asit', 'acid', 'solvent', 'çözücü', 'cozucu', 'korozyon'] },
  { key: 'oil_fuel', label: { en: 'Oil and fuel resistance', tr: 'Yağ ve yakıt dayanımı' }, keywords: ['yağ', 'yag', 'yakıt', 'yakit', 'oil', 'fuel', 'benzin', 'gres', 'grease'] },
  { key: 'transparency', label: { en: 'Transparency / clarity', tr: 'Şeffaflık / berraklık' }, keywords: ['şeffaf', 'seffaf', 'berrak', 'transparan', 'transparent', 'clear', 'clarity', 'saydam'] },
  { key: 'low_density', label: { en: 'Low density / lightweight', tr: 'Düşük yoğunluk / hafiflik' }, keywords: ['hafif', 'düşük yoğunluk', 'dusuk yogunluk', 'lightweight', 'light weight', 'low density'] },
  { key: 'flexibility', label: { en: 'Flexible / elastic', tr: 'Esnek / elastik' }, keywords: ['esnek', 'yumuşak', 'yumusak', 'elastik', 'kauçuk', 'kaucuk', 'flexible', 'soft', 'elastic', 'rubber'] },
  { key: 'weathering', label: { en: 'Outdoor / UV resistance', tr: 'Dış ortam / UV dayanımı' }, keywords: ['uv', 'güneş', 'gunes', 'dış ortam', 'dis ortam', 'hava koşul', 'hava kosul', 'outdoor', 'weather', 'ozon', 'ozone'] },
  { key: 'flame', label: { en: 'Flame resistance', tr: 'Alev dayanımı' }, keywords: ['alev', 'yanmaz', 'yangın', 'yangin', 'flame', 'fire', 'yanma'] },
  { key: 'wear', label: { en: 'Low friction / wear resistance', tr: 'Düşük sürtünme / aşınma dayanımı' }, keywords: ['aşınma', 'asinma', 'sürtünme', 'surtunme', 'wear', 'friction', 'abrasion', 'kayma', 'sliding', 'yatak', 'burç', 'burc', 'bearing', 'bushing'] },
  { key: 'dimensional', label: { en: 'Dimensional stability', tr: 'Boyutsal kararlılık' }, keywords: ['boyut', 'çekme', 'cekme', 'çarpılma', 'carpilma', 'dimension', 'shrinkage', 'warp', 'tolerans', 'tolerance'] },
  { key: 'electrical', label: { en: 'Electrical insulation', tr: 'Elektriksel yalıtım' }, keywords: ['elektrik', 'yalıtım', 'yalitim', 'izolasyon', 'electrical', 'insulat'] },
  { key: 'barrier', label: { en: 'Moisture / gas barrier', tr: 'Nem / gaz bariyeri' }, keywords: ['bariyer', 'barrier', 'gaz geçir', 'gaz gecir', 'nem geçir', 'nem gecir'] },
  { key: 'bio', label: { en: 'Bio-based / biodegradable', tr: 'Biyo bazlı / biyobozunur' }, keywords: ['biyo', 'bio', 'doğada', 'dogada', 'kompost', 'compost', 'çevreci', 'cevreci', 'sürdürülebilir', 'surdurulebilir', 'sustainab'] },
  {
    key: 'food_contact',
    label: { en: 'Food contact', tr: 'Gıda teması' },
    keywords: ['gıda', 'gida', 'food', 'yiyecek', 'içecek', 'icecek', 'beverage', 'mutfak', 'kitchen'],
    caveat: {
      en: 'Food-contact suitability belongs to a specific grade and its declaration of compliance (e.g. EU 10/2011, FDA 21 CFR), never to the polymer family. Ask the supplier for the declaration.',
      tr: 'Gıda temasına uygunluk polimer ailesinin değil, belirli bir grade’in ve uygunluk beyanının (ör. AB 10/2011, FDA 21 CFR) özelliğidir. Tedarikçiden beyanı isteyin.',
    },
  },
  {
    key: 'sterilization',
    label: { en: 'Sterilisation (steam / autoclave)', tr: 'Sterilizasyon (buhar / otoklav)' },
    keywords: ['steril', 'otoklav', 'autoclav'],
    caveat: {
      en: 'Depends on the method (steam, ethylene oxide, gamma, e-beam) and on the number of cycles. Check the grade for the method you use.',
      tr: 'Yönteme (buhar, etilen oksit, gama, elektron ışını) ve döngü sayısına bağlıdır. Kullandığınız yöntem için grade’i kontrol edin.',
    },
  },
  {
    key: 'low_cost',
    label: { en: 'Low material cost', tr: 'Düşük malzeme maliyeti' },
    keywords: ['ucuz', 'maliyet', 'ekonomik', 'fiyat', 'cheap', 'cost', 'inexpensive', 'budget'],
    caveat: {
      en: 'Relative price class of the polymer family only; real prices move with market, grade and volume.',
      tr: 'Yalnızca polimer ailesinin göreli fiyat sınıfı; gerçek fiyat piyasaya, grade’e ve miktara göre değişir.',
    },
  },
  {
    key: 'recyclable',
    label: { en: 'Recyclability', tr: 'Geri dönüştürülebilirlik' },
    keywords: ['geri dönüş', 'geri donus', 'geri kazanım', 'geri kazanim', 'recycl'],
    caveat: {
      en: 'Means an established mechanical recycling stream exists for the family. Whether a part is recycled depends on local collection, colour, fillers and multi-material design.',
      tr: 'Aile için yerleşik bir mekanik geri dönüşüm akışı olduğunu anlatır. Parçanın gerçekten geri dönüşmesi yerel toplamaya, renge, dolgulara ve çok malzemeli tasarıma bağlıdır.',
    },
  },
];

const MELT_PROCESSABLE = ['pp', 'pe', 'hdpe', 'ldpe', 'lldpe', 'pvc', 'ps', 'pet', 'abs', 'pa6', 'pa66', 'pc', 'pom', 'pmma', 'pbt', 'petg', 'peek', 'pps', 'pei', 'psu', 'tpu', 'tpe', 'pla', 'pha', 'pbs'];
const NOT_MELT_FLOW = ['ptfe', 'epoxy', 'phenolic', 'unsaturated-polyester', 'epdm', 'nbr', 'sbr', 'uhmwpe', 'ptfe-m', 'pi', 'pbi', 'ppta', 'pbo', 'pan'];

type FitMap = Record<string, Partial<Record<string, FitLevel>>>;

const curated: FitMap = {};
const set = (need: string, level: FitLevel, slugs: string[]) => {
  for (const s of slugs) (curated[s] ??= {})[need] = level;
};

// Flow: grade property. Every melt-processable thermoplastic is offered in flow grades; PTFE,
// thermosets and vulcanised rubbers are not characterised by melt flow at all.
set('high_flow', 'grades', MELT_PROCESSABLE);
set('high_flow', 'weak', NOT_MELT_FLOW);

set('impact', 'strong', ['pc', 'pe', 'lldpe', 'abs', 'pa6', 'petg']);
set('impact', 'grades', ['pp', 'ps', 'pbt', 'pa66']); // impact copolymer PP, HIPS, impact-modified PBT/PA66
set('impact', 'weak', ['pmma', 'pla', 'pps', 'pei', 'epoxy', 'phenolic', 'unsaturated-polyester']);

set('stiffness', 'strong', ['pa66', 'pom', 'pmma', 'pla', 'abs']);
set('stiffness', 'grades', ['pp', 'pa6', 'pbt', 'pps', 'unsaturated-polyester']); // filled / glass-reinforced
set('stiffness', 'weak', ['pe', 'ldpe', 'pbs']);

set('heat', 'strong', ['peek', 'pei', 'pps', 'psu', 'phenolic', 'ptfe']);
set('heat', 'grades', ['pa66']); // glass-filled PA66
// PLA: standard (amorphous) grades soften at low temperature; crystallised grades resist more heat but lose clarity,
// so 'grades' here would wrongly make PLA a full match for heat + transparency.
set('heat', 'weak', ['pe', 'ldpe', 'ps', 'pla']);

set('chemical', 'strong', ['pe', 'hdpe', 'pp', 'ptfe', 'peek', 'pps', 'epoxy']);
set('chemical', 'weak', ['ps', 'abs', 'pmma', 'pc']);

set('oil_fuel', 'strong', ['nbr', 'pa6', 'pps', 'tpu']);
set('oil_fuel', 'weak', ['epdm', 'sbr', 'ps']);

set('transparency', 'strong', ['pc', 'pmma', 'pet', 'petg', 'psu', 'pla']);
set('transparency', 'grades', ['ps', 'ldpe']); // GPPS, thin film
set('transparency', 'weak', ['hdpe']);

set('low_density', 'strong', ['pp', 'pe', 'hdpe', 'ldpe', 'lldpe']);

set('flexibility', 'strong', ['tpe', 'tpu', 'epdm', 'nbr', 'sbr', 'ldpe']);
set('flexibility', 'grades', ['pvc']); // plasticised PVC

set('weathering', 'strong', ['pmma', 'epdm']);
set('weathering', 'grades', ['pvc', 'pp', 'pom']); // formulated / UV-stabilised
set('weathering', 'weak', ['abs', 'ps', 'nbr', 'sbr', 'psu']);

set('flame', 'strong', ['pvc', 'pps', 'pei', 'phenolic']);

set('wear', 'strong', ['pom', 'ptfe', 'pa6', 'pa66', 'peek', 'tpu', 'nbr', 'sbr']);

set('dimensional', 'strong', ['pom', 'pbt', 'ps', 'pc', 'pps', 'pei', 'phenolic', 'epoxy', 'abs']);
set('dimensional', 'weak', ['pa6', 'pa66', 'hdpe']);

set('electrical', 'strong', ['pbt', 'phenolic', 'epdm', 'epoxy', 'pei']);

set('barrier', 'strong', ['hdpe', 'pet']);

set('bio', 'strong', ['pla', 'pha', 'pbs']);

// Food contact: grade + compliance declaration; listed only for families widely sold in food-contact grades.
set('food_contact', 'grades', ['pp', 'pe', 'hdpe', 'ldpe', 'lldpe', 'pet', 'petg', 'ps', 'pc', 'pa6', 'pa66', 'pom', 'pmma', 'pbt', 'peek', 'psu', 'pei', 'ptfe', 'pla']);

// Repeated steam sterilisation: high-Tg amorphous / high-performance polymers; PP and PC only in suitable grades / limited cycles.
set('sterilization', 'strong', ['psu', 'pei', 'peek', 'ptfe', 'pps']);
set('sterilization', 'grades', ['pp', 'pc']);
set('sterilization', 'weak', ['pe', 'ldpe', 'lldpe', 'ps', 'pla', 'pet']);

// Price class of the family (commodity vs high-performance).
set('low_cost', 'strong', ['pp', 'pe', 'hdpe', 'ldpe', 'lldpe', 'pvc', 'ps']);
set('low_cost', 'weak', ['peek', 'pei', 'pps', 'psu', 'ptfe']);

// Established mechanical recycling streams vs crosslinked materials that cannot be remelted.
set('recyclable', 'strong', ['pet', 'hdpe', 'pp', 'ldpe', 'pe']);
set('recyclable', 'weak', ['epoxy', 'phenolic', 'unsaturated-polyester', 'epdm', 'nbr', 'sbr']);

/**
 * Which sourced property values are shown as evidence for each need (keys of property_definitions).
 * The recommender lists these values next to each match, with grade and source; it does not rank by them.
 */
export const NEED_PROPERTIES: Readonly<Record<string, readonly string[]>> = {
  high_flow: ['melt_flow_rate'],
  impact: ['impact_charpy_notched', 'impact_izod_notched'],
  stiffness: ['tensile_modulus', 'flexural_modulus'],
  heat: ['hdt_1_8mpa', 'hdt_0_45mpa', 'continuous_use_temperature'],
  low_density: ['density'],
  flexibility: ['elongation_at_break', 'hardness_shore_d'],
  dimensional: ['water_absorption_24h', 'clte'],
  electrical: ['volume_resistivity', 'dielectric_strength'],
  flame: ['flammability_rating'],
};

/* ---------- Grade-level hints ---------- */

/** Which kind of grade reaches a 'grades' fit, per need (used when no polymer-specific hint exists). */
const NEED_GRADE_HINT: Record<string, Bi<string>> = {
  impact: { en: 'Impact-modified or impact-copolymer grades.', tr: 'Darbe modifiyeli veya darbe kopolimeri grade’ler.' },
  stiffness: { en: 'Glass-fibre or mineral-filled grades.', tr: 'Cam elyaf veya mineral dolgulu grade’ler.' },
  heat: { en: 'Glass-fibre reinforced or heat-stabilised grades.', tr: 'Cam elyaf takviyeli veya ısı stabilize grade’ler.' },
  transparency: { en: 'Clear grades or thin film only.', tr: 'Yalnızca şeffaf grade’ler veya ince film.' },
  flexibility: { en: 'Soft or plasticised grades.', tr: 'Yumuşak veya plastifiyanlı grade’ler.' },
  weathering: { en: 'UV-stabilised grades.', tr: 'UV stabilize grade’ler.' },
  flame: { en: 'Flame-retardant grades.', tr: 'Alev geciktiricili grade’ler.' },
  food_contact: { en: 'A grade with a food-contact declaration of compliance.', tr: 'Gıda temasına uygunluk beyanı olan bir grade.' },
  sterilization: { en: 'A grade rated for your sterilisation method; cycles may be limited.', tr: 'Sterilizasyon yönteminize uygun grade; döngü sayısı sınırlı olabilir.' },
};

export interface GradeHint {
  text: Bi<string>;
  /** A polymer page in the index that is that grade family (e.g. PP impact copolymer -> pp-b). */
  see?: string;
}

/** Polymer-specific grade hints for curated 'grades' fits. Qualitative; no values. */
const GRADE_HINTS: Record<string, Record<string, GradeHint>> = {
  impact: {
    pp: { text: { en: 'Impact (block) copolymer PP.', tr: 'Darbe (blok) kopolimeri PP.' }, see: 'pp-b' },
    ps: { text: { en: 'High-impact polystyrene (HIPS).', tr: 'Darbeye dayanıklı polistiren (HIPS).' }, see: 'hips' },
    pbt: { text: { en: 'Impact-modified PBT grades.', tr: 'Darbe modifiyeli PBT grade’leri.' } },
    pa66: { text: { en: 'Impact-modified PA66 grades.', tr: 'Darbe modifiyeli PA66 grade’leri.' } },
  },
  transparency: {
    ps: { text: { en: 'General-purpose (crystal) polystyrene, GPPS.', tr: 'Genel amaçlı (kristal) polistiren, GPPS.' }, see: 'gpps' },
    ldpe: { text: { en: 'Clear only as thin film.', tr: 'Yalnızca ince filmde şeffaf.' } },
  },
  flexibility: {
    pvc: { text: { en: 'Plasticised (flexible) PVC.', tr: 'Plastifiyanlı (yumuşak) PVC.' }, see: 'pvc-p' },
  },
  heat: {
    pa66: { text: { en: 'Glass-fibre reinforced PA66.', tr: 'Cam elyaf takviyeli PA66.' } },
  },
};

/* ---------- Merged fits with reasons ---------- */

export interface FitReason {
  level: FitLevel;
  /** curated: editor's assessment; overview: read from the polymer overview; family: rule for the polymer class. */
  source: 'curated' | 'overview' | 'family';
  /** Overview lines that support (or qualify) the level. May be empty for curated fits. */
  why: Bi<string>[];
  hint?: GradeHint;
}

const MELT_FLOW_WEAK = /cannot be (injection )?mou?lded|cannot be melt|not melt-process|hard to melt-process|cannot be mou?lded or extruded|does not melt|cannot be remelted|only stock shapes/;
const FAMILY_MELT: Bi<string> = {
  en: 'Melt-processable thermoplastic: pick a high-flow (high MFI) grade.',
  tr: 'Eriyikten işlenen termoplastik: yüksek akışlı (yüksek MFI) bir grade seçin.',
};

const reasons: Record<string, Record<string, FitReason>> = {};
const overviewBySlug = new Map(POLYMER_OVERVIEWS.map((o) => [o.slug, o]));

for (const o of POLYMER_OVERVIEWS) {
  for (const [need, d] of Object.entries(deriveFits(o))) (reasons[o.slug] ??= {})[need] = { level: d.level, source: 'overview', why: d.why };
}
for (const p of POLYMER_INDEX) {
  const o = overviewBySlug.get(p.slug);
  const lines: Bi<string>[] = o
    ? [...o.limitations.en.map((en, i) => ({ en, tr: o.limitations.tr[i] ?? en })), ...o.strengths.en.map((en, i) => ({ en, tr: o.strengths.tr[i] ?? en }))]
    : [];
  const blocker = lines.find((l) => MELT_FLOW_WEAK.test(l.en.toLowerCase()));
  const r = (reasons[p.slug] ??= {});
  if (blocker) r.high_flow = { level: 'weak', source: 'overview', why: [blocker] };
  else if (p.structureClass === 'thermoset' || p.structureClass === 'elastomer') r.high_flow = { level: 'weak', source: 'family', why: [] };
  else r.high_flow = { level: 'grades', source: 'family', why: [FAMILY_MELT] };
}
for (const [slug, f] of Object.entries(curated)) {
  for (const [need, level] of Object.entries(f)) {
    const prev = reasons[slug]?.[need];
    if (prev?.source === 'family' && prev.level === level) continue; // same statement, keep the class note
    const why = prev?.source === 'overview' ? prev.why : [];
    (reasons[slug] ??= {})[need] = { level: level!, source: 'curated', why };
  }
}
for (const [slug, r] of Object.entries(reasons)) {
  for (const [need, fr] of Object.entries(r)) {
    if (fr.level !== 'grades') continue;
    fr.hint = GRADE_HINTS[need]?.[slug] ?? (NEED_GRADE_HINT[need] ? { text: NEED_GRADE_HINT[need]! } : undefined);
  }
}

/** Why each polymer fits (or not) each need: level, where the statement comes from, supporting overview lines, grade hint. */
export const POLYMER_FIT_REASONS: Readonly<Record<string, Readonly<Record<string, FitReason>>>> = reasons;

/** Qualitative fit of each polymer (by slug) to each need. Missing = no statement either way. */
export const POLYMER_FITS: Readonly<FitMap> = Object.fromEntries(
  Object.entries(reasons).map(([slug, r]) => [slug, Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.level]))]),
);

/** Polymers with hand-curated fits: the common families, listed first among equal matches. */
export const CORE_POLYMERS: readonly string[] = Object.keys(curated).filter((s) => Object.keys(curated[s]!).some((k) => k !== 'high_flow'));
const CORE = new Set(CORE_POLYMERS);

/* ---------- Matching ---------- */

export interface RecommendResult {
  slug: string;
  /** Per requested need: fit level, or null when we make no statement. */
  fits: Record<string, FitLevel | null>;
  met: number;
  strong: number;
  weak: number;
  /** Must-have needs met (all needs count as must-have unless marked nice-to-have). */
  mustMet: number;
  /**
   * all: every must-have need is a known strength; grades: every must-have is met, some only by suitable grades;
   * partial: some must-have needs have no statement; conflict: a must-have need is a known limitation.
   */
  group: 'all' | 'grades' | 'partial' | 'conflict';
  core: boolean;
}

const W = { strong: 3, grades: 2, weak: -3 } as const;

/**
 * Groups polymers by how they fit the requested needs. `nice` are nice-to-have needs (subset of `needs`): they
 * never decide the group, only the order inside it. Order inside a group: more must-haves met, better overall fit,
 * common families first, then slug. This is a qualitative grouping, not a ranking by property values.
 */
export function recommend(needs: string[], slugs: string[], nice: string[] = []): RecommendResult[] {
  if (needs.length === 0) return [];
  const niceSet = new Set(nice.filter((n) => needs.includes(n)));
  const must = needs.filter((n) => !niceSet.has(n));
  const mustList = must.length ? must : needs;
  const mustSet = new Set(mustList);
  const out: (RecommendResult & { score: number })[] = [];
  for (const slug of slugs) {
    const f = POLYMER_FITS[slug] ?? {};
    const row: Record<string, FitLevel | null> = {};
    let met = 0, strong = 0, weak = 0, mustMet = 0, mustStrong = 0, mustWeak = 0, score = 0;
    for (const n of needs) {
      const lv = f[n] ?? null;
      row[n] = lv;
      const m = mustSet.has(n);
      if (lv) score += W[lv] * (m ? 1 : 0.34);
      if (lv === 'strong') { met++; strong++; if (m) { mustMet++; mustStrong++; } }
      else if (lv === 'grades') { met++; if (m) mustMet++; }
      else if (lv === 'weak') { weak++; if (m) mustWeak++; }
    }
    if (met === 0) continue;
    const group = mustWeak > 0 ? 'conflict' : mustMet < mustList.length ? 'partial' : mustStrong === mustList.length ? 'all' : 'grades';
    out.push({ slug, fits: row, met, strong, weak, mustMet, group, core: CORE.has(slug), score });
  }
  const g = { all: 0, grades: 1, partial: 2, conflict: 3 } as const;
  return out
    .sort((a, b) => g[a.group] - g[b.group] || b.mustMet - a.mustMet || b.score - a.score || Number(b.core) - Number(a.core) || a.slug.localeCompare(b.slug))
    .map(({ score: _s, ...r }) => r);
}

/** Overview limitations not already shown as a reason for the chosen needs: the trade-offs to check. */
export function tradeOffs(slug: string, needs: string[]): Bi<string>[] {
  const o = overviewBySlug.get(slug);
  if (!o) return [];
  const shown = new Set(needs.flatMap((n) => (reasons[slug]?.[n]?.why ?? []).map((w) => w.en)));
  return o.limitations.en.map((en, i) => ({ en, tr: o.limitations.tr[i] ?? en })).filter((l) => !shown.has(l.en));
}

/* ---------- Free-text parsing ---------- */

/** Lower-case and fold dotted/dotless i, so "MFI", "mfı" and "ISI" all match. */
const norm = (s: string) => s.replace(/İ/g, 'i').toLowerCase().replace(/ı/g, 'i');

export interface ApplicationPreset {
  key: string;
  label: Bi<string>;
  keywords: string[];
  /** Needs an application usually implies. An engineering starting point the user can edit, not a rule. */
  needs: string[];
}

export const APPLICATION_PRESETS: ApplicationPreset[] = [
  { key: 'gear', label: { en: 'Gear', tr: 'Dişli' }, keywords: ['dişli', 'disli', 'çark', 'cark', 'gear'], needs: ['wear', 'stiffness', 'dimensional'] },
  { key: 'seal', label: { en: 'Seal / gasket', tr: 'Conta / sızdırmazlık' }, keywords: ['conta', 'sızdırmaz', 'sizdirmaz', 'o-ring', 'oring', 'seal', 'gasket'], needs: ['flexibility'] },
  { key: 'underhood', label: { en: 'Under-hood part', tr: 'Motor altı parça' }, keywords: ['motor altı', 'motor alti', 'motor bölme', 'motor bolme', 'kaput altı', 'kaput alti', 'under-hood', 'underhood', 'under hood', 'under the hood'], needs: ['heat', 'oil_fuel'] },
  { key: 'connector', label: { en: 'Electrical connector', tr: 'Elektrik konnektörü' }, keywords: ['konnektör', 'konnektor', 'konektör', 'konektor', 'soket', 'connector', 'socket'], needs: ['electrical', 'flame', 'dimensional'] },
  { key: 'cable', label: { en: 'Cable jacket / insulation', tr: 'Kablo kılıfı / izolasyonu' }, keywords: ['kablo', 'cable'], needs: ['electrical', 'flexibility'] },
  { key: 'bumper', label: { en: 'Bumper', tr: 'Tampon' }, keywords: ['tampon', 'bumper'], needs: ['impact', 'weathering'] },
  { key: 'housing', label: { en: 'Housing / enclosure', tr: 'Muhafaza / gövde' }, keywords: ['muhafaza', 'gövde', 'govde', 'housing', 'enclosure'], needs: ['impact', 'stiffness'] },
  { key: 'lens', label: { en: 'Lens / light cover', tr: 'Lens / lamba camı' }, keywords: ['lens', 'optik', 'lamba', 'optical', 'lamp'], needs: ['transparency'] },
  { key: 'medical', label: { en: 'Medical device', tr: 'Tıbbi cihaz' }, keywords: ['tıbbi', 'tibbi', 'medikal', 'medical'], needs: ['sterilization'] },
  { key: 'bottle', label: { en: 'Bottle / container', tr: 'Şişe / kap' }, keywords: ['şişe', 'sise', 'bottle'], needs: ['barrier'] },
];

export const MUST_WORDS = ['mutlaka', 'şart', 'sart', 'kesinlikle', 'olmazsa olmaz', 'zorunlu', 'kritik', 'must', 'essential', 'required', 'critical'];
export const NICE_WORDS = ['tercihen', 'mümkünse', 'mumkunse', 'olursa iyi', 'iyi olur', 'olabilirse', 'ideal olarak', 'preferably', 'ideally', 'nice to have', 'if possible', 'bonus'];
export const SKIP_WORDS = ['gerek yok', 'gerekmez', 'gerekmiyor', 'önemli değil', 'onemli degil', 'önemsiz', 'onemsiz', 'istemiyorum', 'not needed', 'no need', 'not important', "doesn't matter", 'does not matter', 'unnecessary'];

/** Words that start like a keyword but mean something else ("contact" is not "conta", "şişme" is swelling, not "şişe"). */
export const FALSE_FRIENDS = ['contact', 'contain', 'şişm', 'şişer', 'şişir', 'sism', 'siser', 'sisir'];

/** True when `k` occurs in `t` at a word start, so "tok" does not match "stok". */
const atWordStart = (t: string, k: string) => {
  for (let j = t.indexOf(k); j >= 0; j = t.indexOf(k, j + 1)) {
    const prev = j === 0 ? ' ' : t[j - 1]!;
    if (!/[a-zçğöşü0-9]/.test(prev) && !FALSE_FRIENDS.some((f) => f.startsWith(k) && t.startsWith(f, j))) return true;
  }
  return false;
};
const hasAny = (t: string, words: string[]) => words.some((w) => atWordStart(t, norm(w)));

export interface QueryTerm {
  need: string;
  /** The word or phrase of the query that produced the need. */
  term: string;
  /** keyword: the word names the property; application: the word names a use (preset key). */
  via: 'keyword' | string;
}

export interface ParsedQuery {
  /** All needs found, in RECOMMENDER_NEEDS order. */
  needs: string[];
  /** Needs the user marked as nice-to-have ("tercihen ucuz"). */
  nice: string[];
  /** Needs the user said they do not need ("şeffaf olmasına gerek yok"); not in `needs`. */
  skipped: string[];
  /** What produced each need, for the "how I read your request" line. */
  terms: QueryTerm[];
}

/**
 * Reads free text (TR + EN) into needs. The text is split into clauses at punctuation and "ama/but"; a clause with
 * "tercihen/mümkünse/preferably" makes its needs nice-to-have, "gerek yok/not needed" drops them, and
 * application words ("dişli", "motor altı", "konnektör") add the needs that use usually implies.
 */
export function parseQuery(text: string): ParsedQuery {
  const clauses = norm(text).split(/[,;.!?\n+/]|\b(?:ama|ancak|fakat|but|however)\b/);
  const terms: QueryTerm[] = [];
  const must = new Set<string>(), nice = new Set<string>(), skip = new Set<string>();
  for (const c of clauses) {
    if (!c.trim()) continue;
    const found: QueryTerm[] = [];
    for (const n of RECOMMENDER_NEEDS) {
      const k = n.keywords.find((kw) => atWordStart(c, norm(kw)));
      if (k) found.push({ need: n.key, term: k, via: 'keyword' });
    }
    for (const a of APPLICATION_PRESETS) {
      const k = a.keywords.find((kw) => atWordStart(c, norm(kw)));
      if (k) for (const need of a.needs) if (!found.some((f) => f.need === need)) found.push({ need, term: k, via: a.key });
    }
    const target = hasAny(c, SKIP_WORDS) ? skip : hasAny(c, NICE_WORDS) && !hasAny(c, MUST_WORDS) ? nice : must;
    for (const f of found) target.add(f.need);
    terms.push(...found);
  }
  const order = RECOMMENDER_NEEDS.map((n) => n.key);
  const needs = order.filter((k) => (must.has(k) || nice.has(k)) && !(skip.has(k) && !must.has(k)));
  return {
    needs,
    nice: needs.filter((k) => nice.has(k) && !must.has(k)),
    skipped: order.filter((k) => skip.has(k) && !must.has(k) && !nice.has(k)),
    terms: terms.filter((t, i, all) => needs.includes(t.need) && all.findIndex((x) => x.need === t.need) === i),
  };
}

/** Maps free text ("yüksek MFI'lı, darbe dayanımı iyi") to need keys by keyword (TR + EN). */
export function parseNeeds(text: string): string[] {
  return parseQuery(text).needs;
}

const STOPWORDS = new Set<string>(
  ('ve ile bir için icin iyi yüksek yuksek düşük dusuk çok cok daha az olan olmalı olmali gerek gerekli lazım lazim malzeme malzemesi polimer plastik parça parca ' +
    'dayanım dayanim dayanımı dayanimi dayanımlı dayanimli dayanıklı dayanikli istiyorum arıyorum ariyorum bana uygun uyumlu olsun temas temaslı temasli temasa' +
    ' olmasına olmasina yok değil degil ama ancak fakat iyi olur için' +
    ' and with high low good very for the material polymer plastic part resistant resistance need want contact but not')
    .split(' ')
    .map((w) => norm(w)),
);

/** Words the recommender ignores and the priority words, for the mobile port (same rules). */
export const RECOMMENDER_WORDS = { must: MUST_WORDS, nice: NICE_WORDS, skip: SKIP_WORDS, falseFriends: FALSE_FRIENDS, stopwords: [...STOPWORDS] };

/**
 * Words of the query that matched no need and are not filler words, so the UI can say what it did not understand
 * (e.g. "şok" or a typo). Keyword starts count as matched ("darbeye" ← "darbe").
 */
export function unmatchedWords(text: string): string[] {
  const keys = [
    ...RECOMMENDER_NEEDS.flatMap((n) => n.keywords),
    ...APPLICATION_PRESETS.flatMap((a) => a.keywords),
    ...MUST_WORDS,
    ...NICE_WORDS,
    ...SKIP_WORDS,
  ].map(norm);
  const words = norm(text).split(/[^a-zçğöşü0-9]+/).filter((w) => w.length >= 3);
  const used = (w: string, i: number, all: string[]) =>
    keys.some((k) => {
      if (!k.includes(' ')) return w.startsWith(k);
      // multi-word keywords ("geri dönüş"): this word and the next together
      return `${w} ${all[i + 1] ?? ''}`.startsWith(k) || `${all[i - 1] ?? ''} ${w}`.startsWith(k);
    });
  return [...new Set(words.filter((w, i, all) => !STOPWORDS.has(w) && !used(w, i, all)))];
}

export const EXAMPLE_QUERIES = [
  { en: 'High MFI with good impact strength', tr: 'Yüksek MFI’lı, darbe dayanımı iyi bir malzeme' },
  { en: 'Transparent and tough', tr: 'Şeffaf ve tok' },
  { en: 'Gear: low friction, dimensionally stable', tr: 'Dişli için: düşük sürtünme, boyutsal kararlı' },
  { en: 'Outdoor seal, flexible and UV resistant', tr: 'Dış ortam contası: esnek ve UV dayanımlı' },
  { en: 'Under-hood: heat, oil and fuel resistance', tr: 'Motor altı: ısı, yağ ve yakıt dayanımı' },
  { en: 'Food contact, transparent, autoclavable', tr: 'Gıda temaslı, şeffaf, otoklavlanabilir' },
  { en: 'Connector housing, preferably low cost', tr: 'Konnektör gövdesi, tercihen ucuz' },
];
