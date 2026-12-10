export * from './types';
export { GLOSSARY } from './glossary';
export { PROCESSES } from './processes';
export { TEST_METHODS } from './test-methods';
export { POLYMER_OVERVIEWS } from './polymers';
export { POLYMER_INDEX, POLYMER_CATEGORIES } from './polymer-index';
export { POLYMER_TIPS } from './tips';
export { RECOMMENDER_NEEDS, POLYMER_FITS, EXAMPLE_QUERIES, recommend, parseNeeds, unmatchedWords, NEED_PROPERTIES } from './recommender';
export type { RecommendResult } from './recommender';
export { ADDITIVES, ADDITIVE_GROUPS, EFFECT_AREAS } from './additives';
export { POLYMER_ALIASES, foldSearch, polymerSearchText, matchesSearch } from './search';
export { RECYCLING_TOPICS, RECYCLED_POLYMERS, RECYCLING_PROBLEMS, RECYCLING_QC } from './recycling';
export { PROCESS_DEFECTS, getDefect } from './defects';
export { MFI_SHIFTS, MFI_TESTING_RULES } from './mfi-guide';
export { MARKETS, getMarket, polymersForMarket } from './markets';
export type { Market } from './markets';

import { GLOSSARY } from './glossary';
import { PROCESSES } from './processes';
import { TEST_METHODS } from './test-methods';
import { POLYMER_OVERVIEWS } from './polymers';
import { ADDITIVES } from './additives';
import { RECYCLED_POLYMERS } from './recycling';

export const getTerm = (slug: string) => GLOSSARY.find((t) => t.slug === slug);
export const getProcess = (slug: string) => PROCESSES.find((p) => p.slug === slug);
export const getTestMethod = (slug: string) => TEST_METHODS.find((t) => t.slug === slug);
export const getPolymerOverview = (slug: string) => POLYMER_OVERVIEWS.find((p) => p.slug === slug);
export const getAdditive = (slug: string) => ADDITIVES.find((a) => a.slug === slug);
export const getRecycledPolymer = (slug: string) => RECYCLED_POLYMERS.find((r) => r.slug === slug);
/** Additives commonly used with a polymer, and the recycling guide that covers it (if any). */
export const additivesForPolymer = (polymer: string) => ADDITIVES.filter((a) => a.typicalPolymers.includes(polymer));
export const recyclingForPolymer = (polymer: string) => RECYCLED_POLYMERS.find((r) => r.polymers.includes(polymer));
export { PHOTOS, photoUrl, MARKET_PHOTOS, FAMILY_PHOTOS } from './photos';
export type { Photo, PhotoKey } from './photos';
export { PROCESS_DEEP_DIVES, EXTRUSION_DEEP, INJECTION_DEEP, COMPOUNDING_DEEP, BLOW_DEEP, THERMO_DEEP, getProcessDeepDive } from './process-deep';
export type { ProcessDeepDive, LinePart, ProcessSetting, ProcessProduct } from './process-deep';
export { CAR_PARTS, CAR_AREAS } from './car-parts';
export type { CarPart, CarArea } from './car-parts';
