import { describe, expect, it } from 'vitest';
import { GLOSSARY, QMS_STANDARDS, QUALITY_ABBREVIATIONS, QUALITY_CASES, QUALITY_SOURCES, QUALITY_TOOLS } from '../src';

const terms = new Set(GLOSSARY.map((t) => t.slug));
const sources = new Set(QUALITY_SOURCES.map((s) => s.key));
const pages = new Set([...QMS_STANDARDS.map((s) => s.slug), ...QUALITY_TOOLS.map((t) => t.slug)]);

function checkBilingual(obj: unknown, path: string) {
  if (obj && typeof obj === 'object' && 'en' in obj && 'tr' in obj) {
    const { en, tr } = obj as { en: unknown; tr: unknown };
    if (Array.isArray(en)) {
      expect(Array.isArray(tr), path).toBe(true);
      expect((tr as unknown[]).length, `${path} length`).toBe(en.length);
      en.forEach((row, i) => {
        if (Array.isArray(row)) expect((tr as unknown[][])[i]?.length, `${path}[${i}] cells`).toBe(row.length);
      });
    } else {
      expect(typeof en === 'string' && en.trim().length > 0, `${path}.en`).toBe(true);
      expect(typeof tr === 'string' && (tr as string).trim().length > 0, `${path}.tr`).toBe(true);
    }
    return;
  }
  if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) checkBilingual(v, `${path}.${k}`);
}

describe('quality section', () => {
  it('slugs are unique across standards and tools', () => {
    expect(pages.size).toBe(QMS_STANDARDS.length + QUALITY_TOOLS.length);
  });

  it('everything is bilingual and draft/reviewed', () => {
    for (const x of [...QMS_STANDARDS, ...QUALITY_TOOLS]) {
      checkBilingual(x, x.slug);
      expect(['draft', 'reviewed']).toContain(x.review);
    }
    QUALITY_SOURCES.forEach((s) => checkBilingual(s, s.key));
    QUALITY_ABBREVIATIONS.forEach((a) => checkBilingual(a, a.abbr));
  });

  it('table rows match the header width', () => {
    for (const t of QUALITY_TOOLS) {
      if (!t.table) continue;
      for (const loc of ['en', 'tr'] as const) for (const r of t.table.rows[loc]) expect(r.length, `${t.slug} ${loc}`).toBe(t.table.head[loc].length);
    }
  });

  it('links resolve: sources, terms, topics, abbreviations', () => {
    for (const s of QMS_STANDARDS) {
      expect(sources.has(s.source), s.slug).toBe(true);
      for (const r of s.relatedTerms ?? []) expect(terms.has(r), `${s.slug} -> ${r}`).toBe(true);
      for (const r of s.relatedTopics ?? []) expect(pages.has(r), `${s.slug} -> ${r}`).toBe(true);
    }
    for (const t of QUALITY_TOOLS) {
      for (const k of t.sources) expect(sources.has(k), `${t.slug} -> ${k}`).toBe(true);
      for (const r of t.relatedTerms) expect(terms.has(r), `${t.slug} -> ${r}`).toBe(true);
    }
    for (const a of QUALITY_ABBREVIATIONS) {
      if (a.term) expect(terms.has(a.term), a.abbr).toBe(true);
      if (a.page) expect(pages.has(a.page), a.abbr).toBe(true);
    }
  });

  it('cites no clause numbers and every source is a publisher link', () => {
    const text = JSON.stringify([QMS_STANDARDS, QUALITY_TOOLS, GLOSSARY.filter((g) => g.category === 'quality')]);
    expect(text).not.toMatch(/\b(?:clause|madde|section|bölüm)\s+\d+(?:\.\d+)+/i);
    for (const s of QUALITY_SOURCES) expect(s.url, s.key).toMatch(/^https:\/\/(?:www\.iso\.org|www\.iatfglobaloversight\.org|aiag\.org|webshop\.vda\.de)\//);
  });

  it('quality glossary terms stay number-free', () => {
    const q = GLOSSARY.filter((g) => g.category === 'quality');
    expect(q.length).toBeGreaterThanOrEqual(60);
    expect(JSON.stringify(q)).not.toMatch(/\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|kJ|J\/m|g\/cm|kg\/m|%|g\/10)/);
  });

  it('worked cases are complete, linked and marked fictional in the data file', () => {
    const cases = new Set(QUALITY_CASES.map((c) => c.slug));
    expect(cases.size).toBe(QUALITY_CASES.length);
    for (const c of QUALITY_CASES) {
      checkBilingual(c, c.slug);
      for (const t of c.tools) expect(pages.has(t), `${c.slug} -> ${t}`).toBe(true);
      for (const r of c.relatedTerms) expect(terms.has(r), `${c.slug} -> ${r}`).toBe(true);
      expect(c.whys.length, c.slug).toBeGreaterThan(0);
      if (c.eightD) expect(c.eightD.map((s) => s.step)).toEqual(['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8']);
      for (const tb of [c.isIsNot, c.results]) if (tb) for (const loc of ['en', 'tr'] as const) for (const r of tb.rows[loc]) expect(r.length).toBe(tb.head[loc].length);
    }
    for (const t of QUALITY_TOOLS) for (const c of t.cases ?? []) expect(cases.has(c), `${t.slug} -> ${c}`).toBe(true);
  });
});
