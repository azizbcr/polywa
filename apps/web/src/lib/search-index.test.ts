import { describe, expect, it } from 'vitest';
import { matchesSearch } from '@polywa/content';
import { buildSearchIndex } from './search-index';

const idx = buildSearchIndex('tr', (key) => ({ title: `calc ${key}`, description: '' }));
const find = (q: string) => idx.filter((e) => matchesSearch(q, e.search)).map((e) => e.href);

describe('global search index', () => {
  it('has one entry per page, all with titles', () => {
    expect(new Set(idx.map((e) => e.href)).size).toBe(idx.length);
    expect(idx.every((e) => e.title.length > 0)).toBe(true);
  });
  it('finds polymers by everyday names and content in both languages', () => {
    expect(find('naylon')).toEqual(expect.arrayContaining(['/polymers/pa6', '/polymers/pa66']));
    expect(find('injection').some((h) => h.startsWith('/processes/'))).toBe(true);
    expect(find('enjeksiyon').some((h) => h.startsWith('/processes/'))).toBe(true);
    expect(find('calc part-weight')).toContain('/calculators/part-weight');
  });
  it('finds brands and the polymers behind them', () => {
    expect(find('ultramid')).toEqual(expect.arrayContaining(['/trade-names#ultramid', '/polymers/pa6', '/polymers/pa66']));
    expect(find('covestro')).toEqual(expect.arrayContaining(['/trade-names#makrolon', '/trade-names#bayblend']));
  });
});
