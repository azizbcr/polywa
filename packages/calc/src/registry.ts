/** The MVP calculators. UI metadata (titles, help) lives in i18n under `calc.<key>.*`. */
export type CalculatorGroup = 'mixtures' | 'color' | 'production' | 'injection' | 'process_qc' | 'units';

export interface CalculatorMeta {
  key: string;
  group: CalculatorGroup;
  /** engine function(s) used */
  engine: string[];
}

export const CALCULATORS: CalculatorMeta[] = [
  { key: 'density', group: 'mixtures', engine: ['mixtureDensity'] },
  { key: 'formulation', group: 'mixtures', engine: ['formulation', 'normalizeComposition'] },
  { key: 'filler', group: 'mixtures', engine: ['fillerFromMasses', 'fillerForTarget'] },
  { key: 'glass-fiber', group: 'mixtures', engine: ['fillerFromMasses', 'fillerForTarget'] },
  { key: 'talc', group: 'mixtures', engine: ['fillerFromMasses', 'fillerForTarget'] },
  { key: 'calcium-carbonate', group: 'mixtures', engine: ['fillerFromMasses', 'fillerForTarget'] },
  { key: 'masterbatch', group: 'color', engine: ['masterbatch'] },
  { key: 'color', group: 'color', engine: ['colorDosage'] },
  { key: 'batch', group: 'production', engine: ['batchProduction'] },
  { key: 'mass-volume', group: 'production', engine: ['massVolume'] },
  { key: 'percentage', group: 'production', engine: ['percentage'] },
  { key: 'scrap', group: 'production', engine: ['scrapRate'] },
  { key: 'shape-weight', group: 'production', engine: ['shapeMass'] },
  { key: 'clamp-force', group: 'injection', engine: ['clampForce'] },
  { key: 'cooling-time', group: 'injection', engine: ['coolingTime'] },
  { key: 'part-cost', group: 'injection', engine: ['partCost'] },
  { key: 'part-weight', group: 'injection', engine: ['partWeight'] },
  { key: 'moisture', group: 'process_qc', engine: ['moisture', 'waterToRemove'] },
  { key: 'shrinkage', group: 'process_qc', engine: ['shrinkage'] },
  { key: 'mfr', group: 'process_qc', engine: ['mfr'] },
  { key: 'units', group: 'units', engine: ['convert'] },
];

export function getCalculator(key: string): CalculatorMeta | undefined {
  return CALCULATORS.find((c) => c.key === key);
}
