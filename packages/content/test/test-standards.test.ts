import { describe, expect, it } from 'vitest';
import { TEST_METHODS, TEST_STANDARDS, SPECIMEN_PREP_STEPS, SPECIMEN_MAP, PREP_STANDARDS } from '../src';

const HOSTS = /^https:\/\/(www\.iso\.org|store\.astm\.org|webstore\.iec\.ch|standardscatalog\.ul\.com)\//;
const CODE = /^(ISO(\/CIE)? \d+(-\d+)?|ASTM [DE]\d+|IEC \d+(-\d+)*|UL \d+)$/;

function bi(v: { en: unknown; tr: unknown }, path: string) {
  if (Array.isArray(v.en)) {
    expect((v.en as string[]).length, path).toBeGreaterThan(0);
    expect((v.tr as string[]).length, path).toBe((v.en as string[]).length);
    for (const s of [...(v.en as string[]), ...(v.tr as string[])]) expect(s.trim().length, path).toBeGreaterThan(0);
  } else {
    expect(String(v.en).trim().length, path).toBeGreaterThan(0);
    expect(String(v.tr).trim().length, path).toBeGreaterThan(0);
  }
}

describe('test standards', () => {
  const slugs = new Set(TEST_METHODS.map((t) => t.slug));

  it('every test method has a standards entry and vice versa', () => {
    expect(TEST_STANDARDS.map((s) => s.slug).sort()).toEqual([...slugs].sort());
  });

  it('every standard has a code, title and a link to the publisher catalogue', () => {
    const all = [...TEST_STANDARDS.flatMap((t) => t.standards), ...Object.values(PREP_STANDARDS), ...SPECIMEN_PREP_STEPS.flatMap((s) => s.standards)];
    for (const s of all) {
      expect(s.code, s.code).toMatch(CODE);
      expect(s.code.startsWith(s.body) || (s.body === 'ISO' && s.code.startsWith('ISO/CIE')), s.code).toBe(true);
      expect(s.url, s.code).toMatch(HOSTS);
      expect(s.title.length, s.code).toBeGreaterThan(10);
      bi(s.covers, s.code);
    }
  });

  it('a test without standards explains why', () => {
    for (const t of TEST_STANDARDS) if (t.standards.length === 0) expect(t.noStandardNote, t.slug).toBeTruthy();
  });

  it('specimen, conditioning and pitfalls are bilingual', () => {
    for (const t of TEST_STANDARDS) {
      bi(t.specimen, `${t.slug}.specimen`);
      bi(t.conditioning, `${t.slug}.conditioning`);
      bi(t.pitfalls, `${t.slug}.pitfalls`);
      if (t.noStandardNote) bi(t.noStandardNote, `${t.slug}.note`);
    }
    for (const s of SPECIMEN_PREP_STEPS) { bi(s.title, s.key); bi(s.body, s.key); }
  });

  it('specimen map points at real tests', () => {
    for (const m of SPECIMEN_MAP) for (const t of m.tests) expect(slugs.has(t), t).toBe(true);
  });
});
