import { describe, expect, it } from 'vitest';
import { BURN_POLYMERS, BURN_QUESTIONS, BURN_SOURCES, scoreBurnTest, burnWarnings, POLYMER_OVERVIEWS } from '../src';

const pe = { float: 'floats', ignite: 'easy', remove: 'continues', drip: 'burningDrips', flame: 'blueYellow', smoke: 'whiteLittle', smell: 'candle' } as const;

describe('burn test guide', () => {
  it('every expected answer is a real option, every source number exists, every page resolves', () => {
    const opts = new Map(BURN_QUESTIONS.map((q) => [q.key, new Set(q.options.map((o) => o.key))]));
    const nums = new Set(BURN_SOURCES.map((s) => s.n));
    const pages = new Set(POLYMER_OVERVIEWS.map((o) => o.slug));
    for (const p of BURN_POLYMERS) {
      expect(pages.has(p.page), p.slug).toBe(true);
      for (const n of p.sources) expect(nums.has(n), `${p.slug} [${n}]`).toBe(true);
      for (const [q, e] of Object.entries(p.expect)) for (const k of [...e!.full, ...(e!.partial ?? [])]) expect(opts.get(q as never)?.has(k), `${p.slug}.${q}=${k}`).toBe(true);
    }
  });

  it('the classic PE description ranks polyethylene first', () => {
    const r = scoreBurnTest(pe);
    expect(['ldpe', 'hdpe']).toContain(r[0]!.polymer.slug);
    expect(r[0]!.percent).toBe(100);
  });

  it('unsure answers change nothing', () => {
    expect(scoreBurnTest({ ...pe, flame: 'unsure' })[0]!.percent).toBe(100);
  });

  it('typical PVC, ABS and POM answers find them', () => {
    expect(scoreBurnTest({ float: 'sinks', ignite: 'hard', remove: 'selfExt', drip: 'chars', flame: 'greenEdge', smoke: 'whiteSharp', smell: 'chlorine' })[0]!.polymer.slug).toBe('pvc');
    expect(scoreBurnTest({ float: 'sinks', remove: 'continues', smoke: 'blackSoot', smell: 'rubber' })[0]!.polymer.slug).toBe('abs');
    expect(scoreBurnTest({ float: 'sinks', flame: 'invisibleBlue', smell: 'formaldehyde' })[0]!.polymer.slug).toBe('pom');
  });

  it('a sinking sample that otherwise looks like PE/PP raises the filler warning', () => {
    expect(burnWarnings({ ...pe, float: 'sinks' })).toContain('filledPolyolefin');
    expect(burnWarnings(pe)).toEqual([]);
  });
});
