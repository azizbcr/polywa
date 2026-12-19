import { fillerFromMasses, mfr, mixtureDensity, moisture, shrinkage, type CalcResult, type CalcStep } from '@polywa/calc';

/**
 * The tools shown on /tools as formula sheets. Formulas are language-neutral markup; what each symbol
 * means lives in i18n (brand.tools.items.<key>.vars). Worked examples are computed here by the same
 * engine the calculators use, at build time, so the page can never show arithmetic the app would not.
 *
 * Example inputs are illustrative measurements (cut masses, crucible residue, part length...). The only
 * material constants used are densities from manufacturer pages already in Polywa's data
 * (supabase/data/property_batch_001.py): HDPE Hostalen GC 7260 0.96 g/cm³, LDPE Lupolen 1800S 0.917 g/cm³.
 */
export interface ToolSheet {
  key: 'mfr' | 'ash' | 'density' | 'moisture' | 'shrinkage';
  code: string;
  /** calculator page on the site */
  calc: string;
  std: { code: string; url?: string }[];
  formula: React.ReactNode;
  /** symbols in the order of the i18n vars object, with their units */
  vars: { sym: React.ReactNode; key: string; unit: string }[];
  example: { inputs: (n: (x: number, digits: number) => string) => { key: string; value: string }[]; result: CalcResult<unknown>; main: (v: never) => { value: number; unit: string; digits: number } };
}

const V = ({ children }: { children: React.ReactNode }) => <var className="not-italic">{children}</var>;

export const TOOL_SHEETS: ToolSheet[] = [
  {
    key: 'mfr', code: 'T-01', calc: '/calculators/mfr',
    std: [{ code: 'ISO 1133-1', url: 'https://www.iso.org/standard/83905.html' }, { code: 'ASTM D1238', url: 'https://store.astm.org/standards/d1238' }],
    formula: <>MFR = <V>θ</V><sub>ref</sub> · <V>m̄</V> / <V>t</V><span className="mt-1 block text-[0.7em] text-fg-muted"><V>θ</V><sub>ref</sub> = 600 s</span></>,
    vars: [
      { sym: <V>m̄</V>, key: 'm', unit: 'g' },
      { sym: <V>t</V>, key: 't', unit: 's' },
      { sym: 'MFR', key: 'mfr', unit: 'g/10 min' },
    ],
    example: {
      inputs: (n) => [{ key: 'cuts', value: `${[0.412, 0.405, 0.418].map((x) => n(x, 3)).join(' · ')} g` }, { key: 't', value: `${n(30, 0)} s` }],
      result: mfr({ mode: 'from_cuts', cutMasses: [0.412, 0.405, 0.418], cutIntervalSeconds: 30 }),
      main: (v: { mfr: number }) => ({ value: v.mfr, unit: 'g/10 min', digits: 2 }),
    },
  },
  {
    key: 'ash', code: 'T-02', calc: '/calculators/filler',
    std: [{ code: 'ISO 3451-1', url: 'https://www.iso.org/standard/71205.html' }, { code: 'ASTM D5630', url: 'https://store.astm.org/d5630-22.html' }],
    formula: <><V>w</V><sub>r</sub> = <V>m</V><sub>r</sub> / <V>m</V><sub>0</sub> · 100<span className="mt-1 block text-[0.7em] text-fg-muted">phr = <V>m</V><sub>r</sub> / (<V>m</V><sub>0</sub> − <V>m</V><sub>r</sub>) · 100</span></>,
    vars: [
      { sym: <><V>m</V><sub>0</sub></>, key: 'm0', unit: 'g' },
      { sym: <><V>m</V><sub>r</sub></>, key: 'mr', unit: 'g' },
      { sym: <><V>w</V><sub>r</sub></>, key: 'w', unit: '%' },
    ],
    example: {
      inputs: (n) => [{ key: 'm0', value: `${n(3, 3)} g` }, { key: 'mr', value: `${n(0.6, 3)} g` }],
      // Burn-off leaves the filler: resin = sample − residue, filler = residue.
      result: fillerFromMasses({ resinMass: 2.4, fillerMass: 0.6 }),
      main: (v: { percentOfTotal: number }) => ({ value: v.percentOfTotal, unit: '%', digits: 1 }),
    },
  },
  {
    key: 'density', code: 'T-03', calc: '/calculators/density',
    std: [],
    formula: <>1 / <V>ρ</V> = Σ <V>w</V><sub>i</sub> / <V>ρ</V><sub>i</sub></>,
    vars: [
      { sym: <><V>w</V><sub>i</sub></>, key: 'w', unit: '–' },
      { sym: <><V>ρ</V><sub>i</sub></>, key: 'rhoi', unit: 'g/cm³' },
      { sym: <V>ρ</V>, key: 'rho', unit: 'g/cm³' },
    ],
    example: {
      inputs: (n) => [{ key: 'a', value: `HDPE · 70 % · ${n(0.96, 2)} g/cm³` }, { key: 'b', value: `LDPE · 30 % · ${n(0.917, 3)} g/cm³` }],
      result: mixtureDensity({ components: [{ label: 'HDPE', percentOfTotal: 70, density: 0.96 }, { label: 'LDPE', percentOfTotal: 30, density: 0.917 }] }),
      main: (v: { density: number }) => ({ value: v.density, unit: 'g/cm³', digits: 3 }),
    },
  },
  {
    key: 'moisture', code: 'T-04', calc: '/calculators/moisture',
    std: [],
    formula: <><V>x</V> = (<V>m</V><sub>1</sub> − <V>m</V><sub>2</sub>) / <V>m</V><sub>1</sub> · 100</>,
    vars: [
      { sym: <><V>m</V><sub>1</sub></>, key: 'm1', unit: 'g' },
      { sym: <><V>m</V><sub>2</sub></>, key: 'm2', unit: 'g' },
      { sym: <V>x</V>, key: 'x', unit: '% · ppm' },
    ],
    example: {
      inputs: (n) => [{ key: 'm1', value: `${n(50, 3)} g` }, { key: 'm2', value: `${n(49.99, 3)} g` }],
      result: moisture({ wetMass: 50, dryMass: 49.99 }),
      main: (v: { ppm: number }) => ({ value: v.ppm, unit: 'ppm', digits: 0 }),
    },
  },
  {
    key: 'shrinkage', code: 'T-05', calc: '/calculators/shrinkage',
    std: [{ code: 'ISO 294-4' }],
    formula: <><V>S</V> = (<V>L</V><sub>k</sub> − <V>L</V><sub>p</sub>) / <V>L</V><sub>k</sub> · 100</>,
    vars: [
      { sym: <><V>L</V><sub>k</sub></>, key: 'lk', unit: 'mm' },
      { sym: <><V>L</V><sub>p</sub></>, key: 'lp', unit: 'mm' },
      { sym: <V>S</V>, key: 's', unit: '%' },
    ],
    example: {
      inputs: (n) => [{ key: 'lk', value: `${n(120, 2)} mm` }, { key: 'lp', value: `${n(118.08, 2)} mm` }],
      result: shrinkage({ mode: 'measure', moldDimension: 120, partDimension: 118.08 }),
      main: (v: { shrinkagePercent: number }) => ({ value: v.shrinkagePercent, unit: '%', digits: 2 }),
    },
  },
];

export type { CalcStep };
