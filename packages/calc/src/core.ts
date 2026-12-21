/**
 * Core types for the Polywa calculator engine.
 *
 * Design rules:
 *  - Pure functions, no I/O, no localized strings. Errors and step labels are i18n KEYS.
 *  - Every percentage carries an explicit basis (see PercentBasis). No ambiguous percentages.
 *  - Results include intermediate steps so engineers can audit the arithmetic.
 *  - Arithmetic on mixtures is bookkeeping only; it never predicts compound performance.
 */

/** `percent_of_total`: share of the whole mixture (all components sum to 100 %).
 *  `phr`: parts per hundred parts of base resin (base resin = 100). */
export type PercentBasis = 'percent_of_total' | 'phr';

export type CalcErrorCode =
  | 'required'
  | 'not_a_number'
  | 'must_be_positive'
  | 'must_be_non_negative'
  | 'percent_out_of_range'
  | 'sum_not_100'
  | 'sum_exceeds_100'
  | 'no_components'
  | 'base_resin_required'
  | 'single_base_resin'
  | 'mold_smaller_than_part'
  | 'dry_exceeds_wet'
  | 'unit_mismatch'
  | 'unknown_unit'
  | 'must_be_integer'
  | 'inner_exceeds_outer'
  | 'ejection_not_between'
  | 'outside_formula_range';

export interface CalcError {
  /** Input path, e.g. "components[1].density" or "batchMass". */
  field: string;
  code: CalcErrorCode;
}

export interface CalcStep {
  /** i18n key describing the step, e.g. "calc.density.step.inverse_sum". */
  label: string;
  /** Language-neutral expression with substituted numbers, e.g. "0.8/0.905 + 0.2/2.7". */
  expression: string;
  value: number;
  unit?: string;
}

export type CalcResult<T> =
  | { ok: true; value: T; steps: CalcStep[] }
  | { ok: false; errors: CalcError[] };

/** Engine version stored with saved calculations so old results can be re-interpreted. */
export const CALC_ENGINE_VERSION = 1;

export const EPS = 1e-9;
/** Tolerance (percentage points) when checking that fractions sum to 100 %. */
export const SUM_TOLERANCE = 1e-6;

export class Validator {
  readonly errors: CalcError[] = [];

  number(field: string, v: unknown): v is number {
    if (v === undefined || v === null || v === '') {
      this.errors.push({ field, code: 'required' });
      return false;
    }
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      this.errors.push({ field, code: 'not_a_number' });
      return false;
    }
    return true;
  }

  positive(field: string, v: unknown): v is number {
    if (!this.number(field, v)) return false;
    if (v <= 0) {
      this.errors.push({ field, code: 'must_be_positive' });
      return false;
    }
    return true;
  }

  nonNegative(field: string, v: unknown): v is number {
    if (!this.number(field, v)) return false;
    if (v < 0) {
      this.errors.push({ field, code: 'must_be_non_negative' });
      return false;
    }
    return true;
  }

  percent(field: string, v: unknown, { allowZero = false, allow100 = true } = {}): v is number {
    if (!this.number(field, v)) return false;
    const low = allowZero ? v < 0 : v <= 0;
    const high = allow100 ? v > 100 : v >= 100;
    if (low || high) {
      this.errors.push({ field, code: 'percent_out_of_range' });
      return false;
    }
    return true;
  }

  push(field: string, code: CalcErrorCode) {
    this.errors.push({ field, code });
  }

  get ok() {
    return this.errors.length === 0;
  }
}

export function fail<T>(v: Validator): CalcResult<T> {
  return { ok: false, errors: v.errors };
}

/** Format a number for step expressions (not for display; UI localizes display). */
export function fmt(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  return Number(n.toPrecision(10)).toString();
}

export function round(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round((n + Number.EPSILON) * f) / f;
}
