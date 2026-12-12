import type { Bi, FitLevel, PolymerOverview } from './types';

/**
 * Reads the qualitative strengths / limitations already written in each polymer overview and maps
 * each line to recommender needs. This is how the recommender covers every polymer in the index,
 * not only the hand-curated ones, and how it can say WHY a polymer fits: the reason shown is the
 * overview's own sentence. No numbers are read or invented here.
 *
 * Rules are deliberately conservative: comparative lines ("stiffer than LDPE", "for its class")
 * are not counted as a strength, and lines about processing are not counted as service properties.
 */
interface Rule {
  /** A strength line matching this is a 'strong' fit (or 'grades' when it names grades/modification). */
  strong?: RegExp;
  /** A limitation line matching this is a 'weak' fit. */
  weak?: RegExp;
  /** Lines matching this are ignored for the need (false friends). */
  not?: RegExp;
  /** Strong matches only count as 'grades' (property belongs to a grade, e.g. food contact). */
  gradeOnly?: boolean;
}

const PROCESSING = /process|mould|mold|extru|dry|drying|overheat|melt strength|machin|bond|print|paint|weld|seal(ing)?\b|cure|curing|spinning/;

export const DERIVE_RULES: Record<string, Rule> = {
  impact: {
    strong: /\b(tough|toughness|impact|ductil|shatter|unbreakable|puncture)/,
    weak: /\b(brittle|notch[- ]sensitiv|low (impact|toughness)|poor (impact|toughness)|limited (impact|toughness))/,
    not: /toughens|toughening|impact modifier|modifies|improves impact/,
  },
  stiffness: {
    strong: /\b(stiff|stiffness|rigid|rigidity|high modulus)/,
    weak: /\b(low|lower|limited|poor|moderate) [a-z ,]*(stiffness|rigidity|modulus)|\bsoft\b/,
    not: /onto rigid|rigid foam|rigid plastics|soft-touch/,
  },
  heat: {
    strong: /\b(heat[- ]resist|heat resistance|high[- ]temperature|high service temperature|heat deflection|continuous[- ]use|high tg|high glass transition|thermal stability|heat stab)/,
    weak: /\b(low|limited|poor|moderate|lower) [a-z ,]*(heat|service temperature|softening|glass transition|tg)\b|softens (at|early)|low softening|low tg/,
    not: PROCESSING,
  },
  chemical: {
    strong: /\b(chemical(ly)? (resist|inert)|chemical resistance|solvent resist|resists (acids|alkalis|solvents|chemicals)|acid resist|alkali resist|hydrolysis resist|chemically inert|inert)/,
    weak: /\b(solvent|chemical|acids?\b|alkali|hydrolys|stress crack)/,
    not: new RegExp(`${PROCESSING.source}|smell|odou?r`),
  },
  oil_fuel: {
    strong: /\b(oil|fuel|hydrocarbon|grease|petrol)/,
    weak: /\b(oils?|fuels?|hydrocarbons?|grease|petrol)\b/,
    not: /oil-?filled|oil-?extended|silicone oil|holds [a-z ]*oil/,
  },
  transparency: {
    strong: /\b(clarity|transparen|optical clarity|clear\b|glass-clear|optically clear)/,
    weak: /\b(opaque|not transparent|hazy|haze)/,
  },
  low_density: {
    strong: /\b(low density|lightweight|light weight|lowest density|very light)/,
    weak: /\b(high density|heavy|dense\b)/,
    not: /light[- ]?(fast|stab)|uv light|daylight|sunlight|light transmission|light colour/,
  },
  flexibility: {
    strong: /\b(flexib|elastic|elasticity|soft[- ]touch|rubber[- ]like|rubbery|resilien)/,
    not: /design flexib|formulation flexib|processing flexib|inelastic/,
  },
  weathering: {
    strong: /\b(weather|uv resist|uv stab|outdoor|ozone|sunlight resist)/,
    weak: /\b(uv|weather|outdoor|ozone|sunlight|yellows? (with|under|in)|yellowing)/,
    not: PROCESSING,
  },
  flame: {
    strong: /\b(flame|fire|self-extinguish|non-?flammable|low smoke)/,
    weak: /\b(flammab|burns|combustib|flame)/,
  },
  wear: {
    strong: /\b(wear|friction|abrasion|sliding|bearing|self-lubric|lubricity|tribolog)/,
    weak: /\b(wear|abrasion|friction|galling)/,
  },
  dimensional: {
    strong: /\b(dimensional(ly)? stab|low shrinkage|low creep|creep resist|low moisture (absorption|uptake)|low water absorption|tight toleranc|low warpage|isotropic shrinkage|predictable shrinkage)/,
    weak: /\b(shrinkage|warp|moisture absorption|water absorption|absorbs (water|moisture)|hygroscopic|creep|dimensional)/,
    not: /must be dried|dried before|drying/,
  },
  electrical: {
    strong: /\b(electric(al)? insulat|insulat|dielectric|tracking resist|arc resist)/,
    not: /thermal(ly)? insulat|heat insulat|sound insulat|foam/,
  },
  barrier: {
    strong: /\bbarrier/,
    weak: /\b(barrier|permeab)/,
  },
  bio: {
    strong: /\b(bio-?based|biodegrad|compostab|renewable)/,
  },
  sterilization: {
    strong: /\b(steril|autoclav|steam)/,
    weak: /\b(steril|autoclav)/,
  },
  low_cost: {
    strong: /\b(low cost|low-cost|inexpensive|cheap|economical|cost-effective|low price)/,
    weak: /\b(cost|expensive|price)/,
    not: /tooling|press\b|equipment|spinning/,
  },
  recyclable: {
    strong: /\brecycl/,
    weak: /\b(not recyclable|hard to recycle|difficult to recycle|cannot be (re)?melted|cannot be remelted)/,
    not: /uses recycled/,
  },
  food_contact: {
    strong: /\bfood/,
    gradeOnly: true,
  },
};

/** Comparatives and grade-dependence: such a strength is not a family-wide strength. */
const COMPARATIVE = /\bthan\b|for its class|for a commodity|for an? [a-z]+ (plastic|polymer)|relative to|compared/;
const GRADE_DEPENDENT = /\bgrades?\b|\bcompounds?\b|when (filled|reinforced|formulated|stabili[sz]ed|oriented)|\b(filled|reinforced|modified|formulated|stabili[sz]ed)\b|with (additives|fillers|glass)|in (thin )?film/;

/** A strength line that only claims a middling level is not a strength. */
const HEDGED = /\b(poor|limited|moderate|not for)\b/;

export interface DerivedFit {
  level: FitLevel;
  /** Overview lines that support the level (EN and TR, same index). */
  why: Bi<string>[];
}

const pair = (o: PolymerOverview, kind: 'strengths' | 'limitations', i: number): Bi<string> => ({
  en: o[kind].en[i]!,
  tr: o[kind].tr[i] ?? o[kind].en[i]!,
});

/** Derived fits for one overview. A need with both a strength and a limitation line becomes 'weak' with both reasons. */
export function deriveFits(o: PolymerOverview): Record<string, DerivedFit> {
  const out: Record<string, DerivedFit> = {};
  for (const [need, r] of Object.entries(DERIVE_RULES)) {
    const strong: Bi<string>[] = [];
    let anyFamily = false;
    o.strengths.en.forEach((line, i) => {
      const l = line.toLowerCase();
      if (!r.strong || !r.strong.test(l) || r.not?.test(l) || COMPARATIVE.test(l) || HEDGED.test(l)) return;
      strong.push(pair(o, 'strengths', i));
      if (!r.gradeOnly && !GRADE_DEPENDENT.test(l)) anyFamily = true;
    });
    const weak: Bi<string>[] = [];
    o.limitations.en.forEach((line, i) => {
      const l = line.toLowerCase();
      if (!r.weak || !r.weak.test(l) || r.not?.test(l) || COMPARATIVE.test(l)) return;
      weak.push(pair(o, 'limitations', i));
    });
    if (weak.length) out[need] = { level: 'weak', why: [...weak, ...strong] };
    else if (strong.length) out[need] = { level: anyFamily ? 'strong' : 'grades', why: strong };
  }
  return out;
}
