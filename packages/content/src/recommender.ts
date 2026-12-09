import type { FitLevel, RecommenderNeed } from './types';

/**
 * Material recommender, qualitative edition (draft).
 *
 * The database holds no verified numeric property values yet, so this matcher works only with
 * qualitative fits taken from the polymer overviews (strengths -> 'strong', limitations -> 'weak')
 * plus well-known grade options ('grades', e.g. impact copolymer PP, HIPS, glass-filled PA).
 * It never ranks by numbers. When verified values exist, numeric filters can be layered on top.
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
  { key: 'wear', label: { en: 'Low friction / wear resistance', tr: 'Düşük sürtünme / aşınma dayanımı' }, keywords: ['aşınma', 'asinma', 'sürtünme', 'surtunme', 'wear', 'friction', 'abrasion', 'dişli', 'disli', 'gear', 'yatak', 'bearing'] },
  { key: 'dimensional', label: { en: 'Dimensional stability', tr: 'Boyutsal kararlılık' }, keywords: ['boyut', 'çekme', 'cekme', 'çarpılma', 'carpilma', 'dimension', 'shrinkage', 'warp', 'tolerans', 'tolerance'] },
  { key: 'electrical', label: { en: 'Electrical insulation', tr: 'Elektriksel yalıtım' }, keywords: ['elektrik', 'yalıtım', 'yalitim', 'izolasyon', 'electrical', 'insulat'] },
  { key: 'barrier', label: { en: 'Moisture / gas barrier', tr: 'Nem / gaz bariyeri' }, keywords: ['bariyer', 'barrier', 'gaz geçir', 'gaz gecir', 'nem geçir', 'nem gecir'] },
  { key: 'bio', label: { en: 'Bio-based / biodegradable', tr: 'Biyo bazlı / biyobozunur' }, keywords: ['biyo', 'bio', 'doğada', 'dogada', 'kompost', 'compost', 'çevreci', 'cevreci', 'sürdürülebilir', 'surdurulebilir', 'sustainab'] },
];

const MELT_PROCESSABLE = ['pp', 'pe', 'hdpe', 'ldpe', 'lldpe', 'pvc', 'ps', 'pet', 'abs', 'pa6', 'pa66', 'pc', 'pom', 'pmma', 'pbt', 'petg', 'peek', 'pps', 'pei', 'psu', 'tpu', 'tpe', 'pla', 'pha', 'pbs'];
const NOT_MELT_FLOW = ['ptfe', 'epoxy', 'phenolic', 'unsaturated-polyester', 'epdm', 'nbr', 'sbr'];

type FitMap = Record<string, Partial<Record<string, FitLevel>>>;

const fits: FitMap = {};
const set = (need: string, level: FitLevel, slugs: string[]) => {
  for (const s of slugs) (fits[s] ??= {})[need] = level;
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

/** Qualitative fit of each polymer (by slug) to each need. Missing = no statement either way. */
export const POLYMER_FITS: Readonly<FitMap> = fits;

export interface RecommendResult {
  slug: string;
  /** Per requested need: fit level, or null when we make no statement. */
  fits: Record<string, FitLevel | null>;
  met: number;
  strong: number;
  weak: number;
  group: 'all' | 'partial' | 'conflict';
}

/**
 * Groups polymers by how they fit the requested needs. Order inside a group: more needs met,
 * then more 'strong' fits, then slug. This is a qualitative grouping, not a numeric ranking.
 */
export function recommend(needs: string[], slugs: string[]): RecommendResult[] {
  if (needs.length === 0) return [];
  const out: RecommendResult[] = [];
  for (const slug of slugs) {
    const f = POLYMER_FITS[slug] ?? {};
    const row: Record<string, FitLevel | null> = {};
    let met = 0;
    let strong = 0;
    let weak = 0;
    for (const n of needs) {
      const lv = f[n] ?? null;
      row[n] = lv;
      if (lv === 'strong') { met++; strong++; }
      else if (lv === 'grades') met++;
      else if (lv === 'weak') weak++;
    }
    if (met === 0) continue;
    const group = weak > 0 ? 'conflict' : met === needs.length ? 'all' : 'partial';
    out.push({ slug, fits: row, met, strong, weak, group });
  }
  const g = { all: 0, partial: 1, conflict: 2 } as const;
  return out.sort((a, b) => g[a.group] - g[b.group] || b.met - a.met || b.strong - a.strong || a.slug.localeCompare(b.slug));
}

/** Lower-case and fold dotted/dotless i, so "MFI", "mfı" and "ISI" all match. */
const norm = (s: string) => s.replace(/İ/g, 'i').toLowerCase().replace(/ı/g, 'i');

/** Maps free text ("yüksek MFI'lı, darbe dayanımı iyi") to need keys by keyword (TR + EN). */
export function parseNeeds(text: string): string[] {
  const t = norm(text);
  const found: string[] = [];
  for (const n of RECOMMENDER_NEEDS) {
    const hit = n.keywords.map(norm).some((k) => {
      const i = t.indexOf(k);
      if (i < 0) return false;
      // must start a word, so "tok" does not match "stok"
      for (let j = i; j >= 0; j = t.indexOf(k, j + 1)) {
        const prev = j === 0 ? ' ' : t[j - 1]!;
        if (!/[a-zçğöşü0-9]/.test(prev)) return true;
        if (j + 1 >= t.length) break;
      }
      return false;
    });
    if (hit) found.push(n.key);
  }
  return found;
}

export const EXAMPLE_QUERIES = [
  { en: 'High MFI with good impact strength', tr: 'Yüksek MFI’lı, darbe dayanımı iyi bir malzeme' },
  { en: 'Transparent and tough', tr: 'Şeffaf ve tok' },
  { en: 'Gear: low friction, dimensionally stable', tr: 'Dişli için: düşük sürtünme, boyutsal kararlı' },
  { en: 'Outdoor seal, flexible and UV resistant', tr: 'Dış ortam contası: esnek ve UV dayanımlı' },
  { en: 'Under-hood: heat, oil and fuel resistance', tr: 'Motor altı: ısı, yağ ve yakıt dayanımı' },
];
