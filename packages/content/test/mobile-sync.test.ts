import { expect, it } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { GLOSSARY, PROCESSES, TEST_METHODS, POLYMER_OVERVIEWS, POLYMER_INDEX, POLYMER_CATEGORIES, POLYMER_TIPS, RECOMMENDER_NEEDS, POLYMER_FITS, POLYMER_FIT_REASONS, APPLICATION_PRESETS, RECOMMENDER_WORDS, CORE_POLYMERS, EXAMPLE_QUERIES, ADDITIVES, RECYCLING_TOPICS, RECYCLED_POLYMERS, RECYCLING_PROBLEMS, RECYCLING_QC, PROCESS_DEFECTS, MFI_SHIFTS, MFI_TESTING_RULES, POLYMER_ALIASES, MARKETS, polymersForMarket, MARKET_PHOTOS, photoUrl, PROCESS_DEEP_DIVES, MARKET_SCENES, POLYMER_PROCESSING, PROCESSING_DATA, TRADE_NAMES, TEST_STANDARDS, SPECIMEN_PREP_STEPS, SPECIMEN_MAP, QUALITY_SOURCES, QMS_STANDARDS, QUALITY_CHECKED_ON, QUALITY_ABBREVIATIONS, QUALITY_TOOLS, QUALITY_CASES, CHEMICALS, CHEMICAL_GROUPS, CHEM_KEYWORDS, CHEM_CAVEAT, chemRows } from '../src';

/**
 * The Flutter app cannot import TypeScript, so the content ships to it as one JSON asset.
 * Regenerate with: UPDATE_MOBILE_CONTENT=1 pnpm --filter @polywa/content test
 */
it('apps/mobile/assets/content/content.json is in sync', () => {
  const url = new URL('../../../apps/mobile/assets/content/content.json', import.meta.url);
  const json = JSON.stringify({ polymers: POLYMER_INDEX, categories: POLYMER_CATEGORIES, overviews: POLYMER_OVERVIEWS, tips: POLYMER_TIPS, testMethods: TEST_METHODS, processes: PROCESSES, glossary: GLOSSARY, needs: RECOMMENDER_NEEDS, fits: POLYMER_FITS, fitReasons: POLYMER_FIT_REASONS, presets: APPLICATION_PRESETS, corePolymers: CORE_POLYMERS, recommenderWords: RECOMMENDER_WORDS, chemGroups: CHEMICAL_GROUPS, chemicals: CHEMICALS.map((ch) => ({ slug: ch.slug, group: ch.group, name: ch.name, keywords: CHEM_KEYWORDS.find((k) => k.slug === ch.slug)?.keywords ?? [] })), chemCaveat: CHEM_CAVEAT, chemFits: Object.fromEntries(CHEMICALS.map((ch) => [ch.slug, chemRows(ch.slug)])), examples: EXAMPLE_QUERIES, additives: ADDITIVES, recyclingTopics: RECYCLING_TOPICS, recycledPolymers: RECYCLED_POLYMERS, recyclingProblems: RECYCLING_PROBLEMS, recyclingQc: RECYCLING_QC, defects: PROCESS_DEFECTS, mfiShifts: MFI_SHIFTS, mfiRules: MFI_TESTING_RULES, aliases: POLYMER_ALIASES, markets: MARKETS.map((m) => ({ slug: m.slug, name: m.name, blurb: m.blurb, photo: photoUrl(MARKET_PHOTOS[m.slug], 900), polymers: polymersForMarket(m.slug) })), processDeep: PROCESS_DEEP_DIVES, marketScenes: MARKET_SCENES, polymerProcessing: POLYMER_PROCESSING, processingData: PROCESSING_DATA, tradeNames: TRADE_NAMES, testStandards: TEST_STANDARDS, specimenPrep: SPECIMEN_PREP_STEPS, specimenMap: SPECIMEN_MAP, quality: { checkedOn: QUALITY_CHECKED_ON, sources: QUALITY_SOURCES, standards: QMS_STANDARDS, tools: QUALITY_TOOLS, cases: QUALITY_CASES, abbreviations: QUALITY_ABBREVIATIONS } }) + '\n';
  if (process.env.UPDATE_MOBILE_CONTENT) {
    mkdirSync(new URL('.', url), { recursive: true });
    writeFileSync(url, json);
  }
  expect(readFileSync(url, 'utf8'), 'run UPDATE_MOBILE_CONTENT=1 pnpm --filter @polywa/content test').toBe(json);
});
