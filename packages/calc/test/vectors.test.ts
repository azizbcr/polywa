import { describe, expect, it } from 'vitest';
import * as calc from '../src';
import data from '../vectors/vectors.json';

type Case = { name: string; fn: string; input: unknown; expect?: Record<string, number>; error?: string };

function pick(obj: unknown, path: string): unknown {
  if (path === '') return obj;
  return path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], obj);
}

describe('shared calculator vectors', () => {
  for (const c of data.cases as Case[]) {
    it(c.name, () => {
      const fn = (calc as unknown as Record<string, (i: unknown) => calc.CalcResult<unknown>>)[c.fn];
      expect(fn, `engine function ${c.fn}`).toBeTypeOf('function');
      const r = fn!(c.input);
      if (c.error) {
        expect(r.ok).toBe(false);
        if (!r.ok) expect(r.errors.map((e) => e.code)).toContain(c.error);
        return;
      }
      expect(r.ok, JSON.stringify(r)).toBe(true);
      if (!r.ok) return;
      for (const [path, want] of Object.entries(c.expect ?? {})) {
        const got = pick(r.value, path) as number;
        expect(Math.abs(got - want), `${path}: got ${got}, want ${want}`).toBeLessThanOrEqual(data.tolerance * Math.max(1, Math.abs(want)));
      }
    });
  }
});
