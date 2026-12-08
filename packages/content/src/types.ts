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
