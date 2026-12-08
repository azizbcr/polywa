export * from './types';
export { GLOSSARY } from './glossary';
export { PROCESSES } from './processes';
export { TEST_METHODS } from './test-methods';
export { POLYMER_OVERVIEWS } from './polymers';
export { POLYMER_INDEX, POLYMER_CATEGORIES } from './polymer-index';
export { POLYMER_TIPS } from './tips';
export { RECOMMENDER_NEEDS, POLYMER_FITS, EXAMPLE_QUERIES, recommend, parseNeeds, NEED_PROPERTIES } from './recommender';
export type { RecommendResult } from './recommender';

import { GLOSSARY } from './glossary';
import { PROCESSES } from './processes';
import { TEST_METHODS } from './test-methods';
import { POLYMER_OVERVIEWS } from './polymers';

export const getTerm = (slug: string) => GLOSSARY.find((t) => t.slug === slug);
export const getProcess = (slug: string) => PROCESSES.find((p) => p.slug === slug);
export const getTestMethod = (slug: string) => TEST_METHODS.find((t) => t.slug === slug);
export const getPolymerOverview = (slug: string) => POLYMER_OVERVIEWS.find((p) => p.slug === slug);
