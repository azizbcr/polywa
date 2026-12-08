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
  category: 'polymer_science' | 'testing' | 'additives' | 'processing' | 'recycling' | 'thermal' | 'rheology';
  term: Bi<string>;
  definition: Bi<string>;
  related?: string[];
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
  /** The test device(s) used, by generic name (no brands, no standard numbers). */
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
export type CategorySlug = 'commodity-plastics' | 'engineering-plastics' | 'high-performance-polymers' | 'thermosets' | 'elastomers' | 'biopolymers';

/** Polymer identity only (abbreviation, names, class). Never property values. */
export interface PolymerIndexEntry {
  slug: string;
  abbreviation: string;
  category: CategorySlug;
  structureClass: StructureClass;
  name: Bi<string>;
}

export type TestCategory = 'rheological' | 'physical' | 'mechanical' | 'thermal' | 'analytical' | 'optical';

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
