/**
 * Editorial starter content for Polywa.
 *
 * Rules (see docs/CONTENT_GUIDELINES.md):
 * - Qualitative explanations only. NO numeric property values, NO standard numbers,
 *   NO literature references here. Those live in the database with provenance.
 * - Every item carries `review: 'draft'` until an editor checks it against a source
 *   and flips it to 'reviewed' (with reviewer + date in the commit message).
 * - Both locales are required for every field (enforced by test/content.test.ts).
 */
export type Locale = 'en' | 'tr';
export type ReviewState = 'draft' | 'reviewed';
export type Bi<T> = Record<Locale, T>;

export interface GlossaryTerm {
  slug: string;
  category: 'polymer_science' | 'testing' | 'additives' | 'processing' | 'recycling' | 'thermal' | 'rheology' | 'quality';
  term: Bi<string>;
  definition: Bi<string>;
  related?: string[];
  /** Other words for the term, used only to find it in running text. */
  aliases?: Bi<string[]>;
  review: ReviewState;
}

export interface ProcessGuide {
  slug: string;
  name: Bi<string>;
  summary: Bi<string>;
  /** Ordered steps of the process cycle. */
  steps: Bi<string[]>;
  /** What the process is typically chosen for. */
  goodFor: Bi<string[]>;
  /** Common defects or pitfalls, qualitative. */
  watchOut: Bi<string[]>;
  /** Polymer slugs commonly processed this way (qualitative association, not a property). */
  typicalPolymers: string[];
  relatedCalculators?: string[];
  review: ReviewState;
}

export interface TestMethodGuide {
  slug: string;
  name: Bi<string>;
  measures: Bi<string>;
  principle: Bi<string>;
  /** What the result tells an engineer. */
  useItFor: Bi<string[]>;
  /** Things that change the result: conditions to always report alongside it. */
  report: Bi<string[]>;
  /** The test device(s) used, by generic name (no brands). */
  instrument: Bi<string>;
  category: TestCategory;
  review: ReviewState;
}

export interface PolymerOverview {
  slug: string;
  summary: Bi<string>;
  /** Qualitative strengths, e.g. "good chemical resistance". No numbers. */
  strengths: Bi<string[]>;
  limitations: Bi<string[]>;
  applications: Bi<string[]>;
  processes: string[];
  review: ReviewState;
}

export type StructureClass = 'thermoplastic' | 'thermoset' | 'elastomer' | 'thermoplastic_elastomer';
export type Morphology = 'amorphous' | 'semi_crystalline' | 'variable' | 'not_applicable';
export type CategorySlug = 'commodity-plastics' | 'engineering-plastics' | 'high-performance-polymers' | 'thermosets' | 'elastomers' | 'biopolymers';

/** Polymer identity only (abbreviation, names, class). Never property values. */
export interface PolymerIndexEntry {
  slug: string;
  abbreviation: string;
  category: CategorySlug;
  structureClass: StructureClass;
  /** Mirrors polymers.morphology in the seed. */
  morphology: Morphology;
  name: Bi<string>;
}

export type TestCategory = 'rheological' | 'physical' | 'mechanical' | 'thermal' | 'flammability' | 'analytical' | 'optical';

/** A short, qualitative polymer fact or practical tip for the home screen. */
export interface PolymerTip {
  slug: string;
  kind: 'fact' | 'tip';
  title: Bi<string>;
  body: Bi<string>;
  /** Where to read more inside Polywa. */
  link?: { type: 'polymer' | 'process' | 'test' | 'term'; slug: string };
  review: ReviewState;
}

/** A need a user can ask the material recommender for (qualitative). */
export interface RecommenderNeed {
  key: string;
  label: Bi<string>;
  /** Lower-case words or word starts (TR and EN) that map free text to this need. */
  keywords: string[];
  /** Extra caution shown with results, e.g. that MFI is a grade property. */
  caveat?: Bi<string>;
}

/**
 * strong: a recognised strength of the polymer family (stated in its overview).
 * grades: reachable with specific grades or modification (impact-modified, filled, stabilised, flow grades).
 * weak:   listed as a limitation in its overview.
 */
export type FitLevel = 'strong' | 'grades' | 'weak';

/* ---------- Module 7: additives and compounding ---------- */

export type AdditiveGroup = 'reinforcement' | 'filler' | 'impact_modifier' | 'compatibilizer' | 'stabilizer' | 'flame_retardant' | 'processing' | 'plasticizer' | 'colour';

/** Property areas an additive can move. */
export type EffectArea = 'stiffness' | 'impact' | 'tensile' | 'heat' | 'density' | 'processing' | 'dimensional' | 'chemical';

/**
 * Typical direction versus the same polymer without the additive. Qualitative only:
 * up / down = usual tendency; mixed = can go either way depending on grade, loading or system;
 * little = usually not the reason the additive is used and only a minor side effect.
 */
export type EffectTrend = 'up' | 'down' | 'mixed' | 'little';

export interface AdditiveEffect {
  area: EffectArea;
  trend: EffectTrend;
  note: Bi<string>;
}

export interface AdditiveGuide {
  slug: string;
  group: AdditiveGroup;
  name: Bi<string>;
  summary: Bi<string>;
  whyUsed: Bi<string[]>;
  effects: AdditiveEffect[];
  /** What the real effect depends on: grade, loading, dispersion, processing, base polymer… */
  dependsOn: Bi<string[]>;
  watchOut: Bi<string[]>;
  /** Polymer slugs where this additive is commonly used (qualitative association). */
  typicalPolymers: string[];
  relatedTests?: string[];
  relatedCalculators?: string[];
  relatedTerms?: string[];
  review: ReviewState;
}

/* ---------- Module 8: recycling ---------- */

export interface RecyclingTopic {
  slug: string;
  /** route = overall recycling route; step = a step of the mechanical recycling chain (in order). */
  kind: 'route' | 'step';
  name: Bi<string>;
  summary: Bi<string>;
  points: Bi<string[]>;
  watchOut: Bi<string[]>;
  relatedTests?: string[];
  review: ReviewState;
}

/** Practical notes for one recycled polymer family (rPP, rPET…). */
export interface RecycledPolymerGuide {
  slug: string;
  name: Bi<string>;
  /** Polymer slugs this guide applies to. */
  polymers: string[];
  summary: Bi<string>;
  sources: Bi<string[]>;
  challenges: Bi<string[]>;
  processingTips: Bi<string[]>;
  qcFocus: Bi<string[]>;
  relatedTests: string[];
  review: ReviewState;
}

export interface RecyclingProblem {
  slug: string;
  name: Bi<string>;
  /** What you see in the part, the pellets or the process. */
  symptoms: Bi<string[]>;
  causes: Bi<string[]>;
  actions: Bi<string[]>;
  relatedTests: string[];
  review: ReviewState;
}

export interface RecyclingQcCheck {
  slug: string;
  name: Bi<string>;
  why: Bi<string>;
  testMethod?: string;
  review: ReviewState;
}

export type DefectProcess = 'injection-molding' | 'extrusion';

/** A common processing defect: what it looks like, likely causes, what to try. Qualitative only. */
export interface ProcessDefect {
  slug: string;
  process: DefectProcess;
  name: Bi<string>;
  symptoms: Bi<string[]>;
  causes: Bi<string[]>;
  actions: Bi<string[]>;
  relatedTests: string[];
  relatedTerms: string[];
  relatedCalculators: string[];
  review: ReviewState;
}

/** How to read a change in melt flow of recycled material against its virgin reference. Qualitative only. */
export interface MfiShiftGuide {
  slug: string;
  name: Bi<string>;
  polymers: string[];
  /** MFI higher than the virgin reference (flows more easily). */
  up: Bi<string[]>;
  /** MFI lower than the virgin reference (flows less easily). */
  down: Bi<string[]>;
  checks: Bi<string[]>;
  relatedTests: string[];
  review: ReviewState;
}
