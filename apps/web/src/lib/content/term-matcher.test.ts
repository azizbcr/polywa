import { describe, expect, it } from 'vitest';
import { findTerms } from './term-matcher';

const slugs = (text: string, locale: 'en' | 'tr') => findTerms(text, locale, new Set()).map((h) => h.slug);

describe('findTerms', () => {
  it('matches Turkish terms with suffixes', () => {
    expect(slugs('Ütüleme basıncına daha erken geç', 'tr')).toEqual(['holding-pressure']);
    expect(slugs('Eriyik sıcak, viskozite düşük; eriyik viskozitesini düşürür', 'tr')).toContain('viscosity');
  });
  it('matches English terms case-insensitively', () => {
    expect(slugs('Switch over to holding pressure earlier', 'en')).toEqual(['switch-over', 'holding-pressure']);
  });
  it('links each term once and skips seen slugs', () => {
    const seen = new Set(['flash']);
    expect(findTerms('Çapak ve çapak', 'tr', seen)).toEqual([]);
    const s2 = new Set<string>();
    findTerms('holding pressure', 'en', s2);
    expect(findTerms('holding pressure again', 'en', s2)).toEqual([]);
  });
});

describe('findTerms on the flash page text', () => {
  it('finds the moulding vocabulary', () => {
    const s = new Set<string>();
    const all = [
      'İzdüşüm alanına göre kapama kuvveti yetersiz',
      'Eriyik çok sıcak, viskozite çok düşük',
      'Ütülemeye geçiş geç',
      'Ayırma çizgisini temizle',
    ].flatMap((t) => findTerms(t, 'tr', s).map((h) => h.slug));
    expect(all).toEqual(expect.arrayContaining(['projected-area', 'clamp-force', 'melt-temperature', 'viscosity', 'switch-over', 'parting-line']));
  });
});

describe('findTerms on quality text', () => {
  it('matches short acronyms exactly and case-sensitively', () => {
    const s = new Set<string>();
    const slugs = findTerms('8D raporunda Cpk düşük, SPC kartı ve FMEA güncellendi', 'tr', s).map((h) => h.slug);
    expect(slugs).toEqual(expect.arrayContaining(['8d', 'process-capability', 'spc', 'fmea']));
    expect(findTerms('the spcial word and cpk lowercase', 'en', new Set()).map((h) => h.slug)).not.toContain('spc');
  });
  it('finds Turkish quality vocabulary with suffixes', () => {
    const slugs = findTerms('Kök nedeni bulmak için balık kılçığı diyagramı ve kontrol planını kullandık', 'tr', new Set()).map((h) => h.slug);
    expect(slugs).toEqual(expect.arrayContaining(['root-cause', 'ishikawa', 'control-plan']));
  });
});
