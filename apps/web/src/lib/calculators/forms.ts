/**
 * Declarative UI definitions for the calculators. The engine (@polywa/calc) does the maths;
 * this file maps form values → engine inputs and engine results → output rows.
 * Labels are i18n keys under `calc.*`; nothing user-facing is hardcoded here.
 */
import {
  type CalcResult,
  type PercentBasis,
  type Quantity,
  batchProduction,
  clampForce,
  colorDosage,
  convert,
  convertValue,
  coolingTime,
  fillerForTarget,
  fillerFromMasses,
  formulation,
  massVolume,
  masterbatch,
  mfr,
  mixtureDensity,
  moisture,
  partCost,
  partWeight,
  percentage,
  scrapRate,
  shapeMass,
  shrinkage,
  unitsFor,
  waterToRemove,
} from '@polywa/calc';

/** Show a field only while another field holds this value. */
export type FieldCondition = { field: string; is: string };

export type FieldDef =
  | { kind: 'number'; name: string; label: string; optional?: boolean; unitFrom?: string; unitSuffix?: string; unit?: string; modes?: string[]; when?: FieldCondition }
  | { kind: 'select'; name: string; label: string; options: (v: FormValues) => { value: string; label: string; raw?: boolean }[]; modes?: string[] }
  | { kind: 'basis'; name: string; modes?: string[] }
  | { kind: 'components'; name: string; withDensity?: boolean; withResin?: boolean; amountLabel: (v: FormValues) => string; modes?: string[] }
  | { kind: 'text'; name: string; label: string; modes?: string[] };

export interface ComponentRow {
  label: string;
  amount: string;
  density: string;
  isResin: boolean;
}

export type FormValues = Record<string, string | boolean | ComponentRow[]>;

export interface OutputRow {
  label: string;
  value: number;
  unit?: string;
}
export interface OutputTable {
  columns: { label: string; unit?: string }[];
  rows: { label: string; values: (number | null)[] }[];
}
export interface Outputs {
  rows: OutputRow[];
  table?: OutputTable;
}

export interface CalculatorForm {
  key: string;
  modes?: string[];
  fields: FieldDef[];
  defaults: () => FormValues;
  run: (v: FormValues, mode: string) => { result: CalcResult<unknown>; outputs?: (value: never) => Outputs };
}

// ------------------------------------------------------------------ helpers
/** Parses user input. Accepts comma or dot decimals ("1,5" or "1.5"). Empty → undefined; invalid → NaN. */
export function parseNum(s: unknown): number | undefined {
  if (typeof s !== 'string') return undefined;
  const t = s.trim().replace(/\s/g, '');
  if (t === '') return undefined;
  const normalized = t.includes(',') && !t.includes('.') ? t.replace(',', '.') : t.replace(/,/g, '');
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(normalized) ? Number(normalized) : Number.NaN;
}

const str = (v: FormValues, k: string) => (typeof v[k] === 'string' ? (v[k] as string) : '');
const n = (v: FormValues, k: string) => parseNum(v[k]) as number;
const opt = (v: FormValues, k: string) => parseNum(v[k]);
const rows = (v: FormValues, k = 'components') => (Array.isArray(v[k]) ? (v[k] as ComponentRow[]) : []);
const emptyRow = (isResin = false): ComponentRow => ({ label: '', amount: '', density: '', isResin });

const MASS_UNITS = ['kg', 'g', 't', 'lb'];
const massUnitField: FieldDef = { kind: 'select', name: 'massUnit', label: 'calc.fields.massUnit', options: () => MASS_UNITS.map((u) => ({ value: u, label: u, raw: true })) };
const basisLabel = (v: FormValues) => (str(v, 'basis') === 'phr' ? 'calc.outputs.phr' : 'calc.fields.percentOfTotal');

/** Converts a value entered in `unit` to the engine's canonical unit for that quantity. */
function toCanonical(q: Exclude<Quantity, 'temperature'>, value: number | undefined, unit: string, canonical: string) {
  if (value === undefined || Number.isNaN(value)) return value;
  return convertValue(q, value, unit, canonical);
}

// ------------------------------------------------------------------ filler family (4 calculators share one form)
function fillerForm(key: string): CalculatorForm {
  return {
    key,
    modes: ['analyse', 'target'],
    fields: [
      massUnitField,
      { kind: 'number', name: 'resinMass', label: 'calc.fields.resinMass', unitFrom: 'massUnit', modes: ['analyse'] },
      { kind: 'number', name: 'fillerMass', label: 'calc.fields.fillerMass', unitFrom: 'massUnit', modes: ['analyse'] },
      { kind: 'number', name: 'resinDensity', label: 'calc.fields.resinDensity', unit: 'g/cm³', optional: true, modes: ['analyse'] },
      { kind: 'number', name: 'fillerDensity', label: 'calc.fields.fillerDensity', unit: 'g/cm³', optional: true, modes: ['analyse'] },
      { kind: 'basis', name: 'basis', modes: ['target'] },
      { kind: 'number', name: 'target', label: 'calc.fields.target', modes: ['target'] },
      {
        kind: 'select', name: 'knownKind', label: 'calc.fields.knownKind', modes: ['target'],
        options: () => [{ value: 'total', label: 'calc.fields.knownTotal' }, { value: 'resin', label: 'calc.fields.knownResin' }],
      },
      { kind: 'number', name: 'knownMass', label: 'calc.fields.knownMass', unitFrom: 'massUnit', modes: ['target'] },
    ],
    defaults: () => ({ massUnit: 'kg', resinMass: '', fillerMass: '', resinDensity: '', fillerDensity: '', basis: 'percent_of_total', target: '', knownKind: 'total', knownMass: '' }),
    run: (v, mode) => {
      const mu = str(v, 'massUnit');
      if (mode === 'target') {
        return {
          result: fillerForTarget({ target: n(v, 'target'), basis: str(v, 'basis') as PercentBasis, known: { kind: str(v, 'knownKind') as 'total' | 'resin', mass: n(v, 'knownMass') } }),
          outputs: ((r: { fillerMass: number; resinMass: number; totalMass: number; percentOfTotal: number; phr: number }) => ({
            rows: [
              { label: 'calc.outputs.fillerMass', value: r.fillerMass, unit: mu },
              { label: 'calc.outputs.resinMass', value: r.resinMass, unit: mu },
              { label: 'calc.outputs.totalMass', value: r.totalMass, unit: mu },
              { label: 'calc.outputs.percentOfTotal', value: r.percentOfTotal, unit: '%' },
              { label: 'calc.outputs.phr', value: r.phr, unit: 'phr' },
            ],
          })) as never,
        };
      }
      const rd = opt(v, 'resinDensity');
      const fd = opt(v, 'fillerDensity');
      return {
        result: fillerFromMasses({ resinMass: n(v, 'resinMass'), fillerMass: n(v, 'fillerMass'), ...(rd !== undefined || fd !== undefined ? { resinDensity: rd as number, fillerDensity: fd as number } : {}) }),
        outputs: ((r: { percentOfTotal: number; phr: number; volumePercent: number | null; theoreticalDensity: number | null }) => ({
          rows: [
            { label: 'calc.outputs.percentOfTotal', value: r.percentOfTotal, unit: '%' },
            { label: 'calc.outputs.phr', value: r.phr, unit: 'phr' },
            ...(r.volumePercent !== null ? [{ label: 'calc.outputs.volumePercent', value: r.volumePercent, unit: 'vol %' }] : []),
            ...(r.theoreticalDensity !== null ? [{ label: 'calc.outputs.theoreticalDensity', value: r.theoreticalDensity, unit: 'g/cm³' }] : []),
          ],
        })) as never,
      };
    },
  };
}

// ------------------------------------------------------------------ forms
export const FORMS: Record<string, CalculatorForm> = {
  density: {
    key: 'density',
    fields: [
      { kind: 'select', name: 'densityUnit', label: 'calc.fields.densityUnit', options: () => unitsFor('density').map((u) => ({ value: u, label: u, raw: true })) },
      { kind: 'components', name: 'components', withDensity: true, amountLabel: () => 'calc.fields.percentOfTotal' },
    ],
    defaults: () => ({ densityUnit: 'g/cm³', components: [emptyRow(), emptyRow()] }),
    run: (v) => {
      const du = str(v, 'densityUnit');
      const comps = rows(v).map((c) => ({ label: c.label, percentOfTotal: parseNum(c.amount) as number, density: toCanonical('density', parseNum(c.density), du, 'g/cm³') as number }));
      return {
        result: mixtureDensity({ components: comps }),
        outputs: ((r: { density: number; volumePercent: { label: string; value: number }[] }) => ({
          rows: [{ label: 'calc.outputs.density', value: convertValue('density', r.density, 'g/cm³', du), unit: du }],
          table: { columns: [{ label: 'calc.outputs.volumePercent', unit: '%' }], rows: r.volumePercent.map((x) => ({ label: x.label, values: [x.value] })) },
        })) as never,
      };
    },
  },

  formulation: {
    key: 'formulation',
    fields: [
      { kind: 'basis', name: 'basis' },
      massUnitField,
      { kind: 'number', name: 'batchMass', label: 'calc.fields.batchMass', unitFrom: 'massUnit' },
      { kind: 'components', name: 'components', withResin: true, amountLabel: basisLabel },
    ],
    defaults: () => ({ basis: 'percent_of_total', massUnit: 'kg', batchMass: '', components: [emptyRow(true), emptyRow()] }),
    run: (v) => {
      const mu = str(v, 'massUnit');
      return {
        result: formulation({
          basis: str(v, 'basis') as PercentBasis,
          batchMass: n(v, 'batchMass'),
          components: rows(v).map((c) => ({ label: c.label, amount: parseNum(c.amount) as number, isResin: c.isResin })),
        }),
        outputs: ((r: { label: string; percentOfTotal: number; phr: number | null; mass: number }[]) => ({
          rows: [],
          table: {
            columns: [{ label: 'calc.outputs.percentOfTotal', unit: '%' }, { label: 'calc.outputs.phr', unit: 'phr' }, { label: 'calc.outputs.mass', unit: mu }],
            rows: r.map((l) => ({ label: l.label, values: [l.percentOfTotal, l.phr, l.mass] })),
          },
        })) as never,
      };
    },
  },

  filler: fillerForm('filler'),
  'glass-fiber': fillerForm('glass-fiber'),
  talc: fillerForm('talc'),
  'calcium-carbonate': fillerForm('calcium-carbonate'),

  masterbatch: {
    key: 'masterbatch',
    fields: [
      { kind: 'number', name: 'targetActivePercent', label: 'calc.fields.targetActivePercent', unit: '%' },
      { kind: 'number', name: 'masterbatchActivePercent', label: 'calc.fields.masterbatchActivePercent', unit: '%' },
      massUnitField,
      { kind: 'number', name: 'batchMass', label: 'calc.fields.batchMass', unitFrom: 'massUnit', optional: true },
    ],
    defaults: () => ({ targetActivePercent: '', masterbatchActivePercent: '', massUnit: 'kg', batchMass: '' }),
    run: (v) => {
      const bm = opt(v, 'batchMass');
      return {
        result: masterbatch({ targetActivePercent: n(v, 'targetActivePercent'), masterbatchActivePercent: n(v, 'masterbatchActivePercent'), ...(bm !== undefined ? { batchMass: bm } : {}) }),
        outputs: dosageOutputs(str(v, 'massUnit')),
      };
    },
  },

  color: {
    key: 'color',
    fields: [
      { kind: 'basis', name: 'basis' },
      { kind: 'number', name: 'dosage', label: 'calc.fields.dosage' },
      massUnitField,
      { kind: 'number', name: 'batchMass', label: 'calc.fields.batchMass', unitFrom: 'massUnit', optional: true },
    ],
    defaults: () => ({ basis: 'percent_of_total', dosage: '', massUnit: 'kg', batchMass: '' }),
    run: (v) => {
      const bm = opt(v, 'batchMass');
      return {
        result: colorDosage({ dosage: n(v, 'dosage'), basis: str(v, 'basis') as PercentBasis, ...(bm !== undefined ? { batchMass: bm } : {}) }),
        outputs: dosageOutputs(str(v, 'massUnit')),
      };
    },
  },

  batch: {
    key: 'batch',
    fields: [
      { kind: 'basis', name: 'basis' },
      massUnitField,
      { kind: 'number', name: 'batchMass', label: 'calc.fields.batchMass', unitFrom: 'massUnit' },
      { kind: 'number', name: 'numberOfBatches', label: 'calc.fields.numberOfBatches' },
      { kind: 'number', name: 'lossPercent', label: 'calc.fields.lossPercent', unit: '%', optional: true },
      { kind: 'number', name: 'resolution', label: 'calc.fields.resolution', unitFrom: 'massUnit', optional: true },
      { kind: 'components', name: 'components', withResin: true, amountLabel: basisLabel },
    ],
    defaults: () => ({ basis: 'percent_of_total', massUnit: 'kg', batchMass: '', numberOfBatches: '1', lossPercent: '', resolution: '', components: [emptyRow(true), emptyRow()] }),
    run: (v) => {
      const mu = str(v, 'massUnit');
      const loss = opt(v, 'lossPercent');
      const res = opt(v, 'resolution');
      return {
        result: batchProduction({
          basis: str(v, 'basis') as PercentBasis,
          batchMass: n(v, 'batchMass'),
          numberOfBatches: n(v, 'numberOfBatches'),
          ...(loss !== undefined ? { lossPercent: loss } : {}),
          ...(res !== undefined ? { resolution: res } : {}),
          components: rows(v).map((c) => ({ label: c.label, amount: parseNum(c.amount) as number, isResin: c.isResin })),
        }),
        outputs: ((r: { chargePerBatch: number; totalCharge: number; lines: { label: string; percentOfTotal: number; perBatch: number; total: number }[] }) => ({
          rows: [
            { label: 'calc.outputs.chargePerBatch', value: r.chargePerBatch, unit: mu },
            { label: 'calc.outputs.totalCharge', value: r.totalCharge, unit: mu },
          ],
          table: {
            columns: [{ label: 'calc.outputs.percentOfTotal', unit: '%' }, { label: 'calc.outputs.perBatch', unit: mu }, { label: 'calc.outputs.total', unit: mu }],
            rows: r.lines.map((l) => ({ label: l.label, values: [l.percentOfTotal, l.perBatch, l.total] })),
          },
        })) as never,
      };
    },
  },

  'mass-volume': {
    key: 'mass-volume',
    modes: ['solve_mass', 'solve_volume', 'solve_density'],
    fields: [
      { kind: 'number', name: 'mass', label: 'calc.fields.mass', unit: 'g', modes: ['solve_volume', 'solve_density'] },
      { kind: 'number', name: 'volume', label: 'calc.fields.volume', unit: 'cm³', modes: ['solve_mass', 'solve_density'] },
      { kind: 'number', name: 'density', label: 'calc.fields.density', unit: 'g/cm³', modes: ['solve_mass', 'solve_volume'] },
    ],
    defaults: () => ({ mass: '', volume: '', density: '' }),
    run: (v, mode) => {
      const input =
        mode === 'solve_mass' ? { volume: n(v, 'volume'), density: n(v, 'density') }
        : mode === 'solve_volume' ? { mass: n(v, 'mass'), density: n(v, 'density') }
        : { mass: n(v, 'mass'), volume: n(v, 'volume') };
      return {
        result: massVolume(input),
        outputs: ((r: { mass: number; volume: number; density: number; solvedFor: string }) => ({
          rows: [
            r.solvedFor === 'mass' ? { label: 'calc.outputs.mass', value: r.mass, unit: 'g' }
            : r.solvedFor === 'volume' ? { label: 'calc.outputs.volume', value: r.volume, unit: 'cm³' }
            : { label: 'calc.outputs.density', value: r.density, unit: 'g/cm³' },
          ],
        })) as never,
      };
    },
  },

  percentage: {
    key: 'percentage',
    modes: ['part_of_whole', 'percent_of_value', 'change'],
    fields: [
      { kind: 'number', name: 'part', label: 'calc.fields.part', modes: ['part_of_whole'] },
      { kind: 'number', name: 'whole', label: 'calc.fields.whole', modes: ['part_of_whole'] },
      { kind: 'number', name: 'percent', label: 'calc.fields.percent', unit: '%', modes: ['percent_of_value'] },
      { kind: 'number', name: 'value', label: 'calc.fields.value', modes: ['percent_of_value'] },
      { kind: 'number', name: 'from', label: 'calc.fields.from', modes: ['change'] },
      { kind: 'number', name: 'to', label: 'calc.fields.to', modes: ['change'] },
    ],
    defaults: () => ({ part: '', whole: '', percent: '', value: '', from: '', to: '' }),
    run: (v, mode) => {
      const input =
        mode === 'part_of_whole' ? { mode, part: n(v, 'part'), whole: n(v, 'whole') }
        : mode === 'percent_of_value' ? { mode, percent: n(v, 'percent'), value: n(v, 'value') }
        : { mode: 'change' as const, from: n(v, 'from'), to: n(v, 'to') };
      return {
        result: percentage(input as Parameters<typeof percentage>[0]),
        outputs: ((r: number) => ({ rows: [{ label: 'calc.outputs.result', value: r, ...(mode === 'percent_of_value' ? {} : { unit: '%' }) }] })) as never,
      };
    },
  },

  scrap: {
    key: 'scrap',
    modes: ['measure', 'required_input'],
    fields: [
      { kind: 'number', name: 'good', label: 'calc.fields.good', modes: ['measure'] },
      { kind: 'number', name: 'scrap', label: 'calc.fields.scrap', modes: ['measure'] },
      { kind: 'number', name: 'goodTarget', label: 'calc.fields.goodTarget', modes: ['required_input'] },
      { kind: 'number', name: 'scrapPercent', label: 'calc.fields.scrapPercent', unit: '%', modes: ['required_input'] },
    ],
    defaults: () => ({ good: '', scrap: '', goodTarget: '', scrapPercent: '' }),
    run: (v, mode) => {
      const input = mode === 'measure'
        ? { mode: 'measure' as const, good: n(v, 'good'), scrap: n(v, 'scrap') }
        : { mode: 'required_input' as const, goodTarget: n(v, 'goodTarget'), scrapPercent: n(v, 'scrapPercent') };
      return {
        result: scrapRate(input),
        outputs: ((r: { scrapPercent: number; yieldPercent: number; total: number; scrap: number }) => ({
          rows: mode === 'measure'
            ? [
                { label: 'calc.outputs.scrapPercent', value: r.scrapPercent, unit: '%' },
                { label: 'calc.outputs.yieldPercent', value: r.yieldPercent, unit: '%' },
                { label: 'calc.outputs.totalProduced', value: r.total },
              ]
            : [
                { label: 'calc.outputs.requiredInput', value: r.total },
                { label: 'calc.outputs.expectedScrap', value: r.scrap },
              ],
        })) as never,
      };
    },
  },

  'part-weight': {
    key: 'part-weight',
    modes: ['from_mass', 'from_volume'],
    fields: [
      { kind: 'number', name: 'partMass', label: 'calc.fields.partMass', unit: 'g', modes: ['from_mass'] },
      { kind: 'number', name: 'partVolume', label: 'calc.fields.partVolume', unit: 'cm³', modes: ['from_volume'] },
      { kind: 'number', name: 'density', label: 'calc.fields.density', unit: 'g/cm³', modes: ['from_volume'] },
      { kind: 'number', name: 'cavities', label: 'calc.fields.cavities' },
      { kind: 'number', name: 'runnerMass', label: 'calc.fields.runnerMass', unit: 'g', optional: true },
      { kind: 'number', name: 'orderQuantity', label: 'calc.fields.orderQuantity', optional: true },
    ],
    defaults: () => ({ partMass: '', partVolume: '', density: '', cavities: '1', runnerMass: '', orderQuantity: '' }),
    run: (v, mode) => {
      const runner = opt(v, 'runnerMass');
      const qty = opt(v, 'orderQuantity');
      const common = { cavities: n(v, 'cavities'), ...(runner !== undefined ? { runnerMass: runner } : {}), ...(qty !== undefined ? { quantity: qty } : {}) };
      const input = mode === 'from_mass'
        ? { mode: 'from_mass' as const, partMass: n(v, 'partMass'), ...common }
        : { mode: 'from_volume' as const, partVolume: n(v, 'partVolume'), density: n(v, 'density'), ...common };
      return {
        result: partWeight(input),
        outputs: ((r: { partMass: number; shotMass: number; runnerPercent: number; shots: number | null; materialMass: number | null }) => ({
          rows: [
            ...(mode === 'from_volume' ? [{ label: 'calc.outputs.partMass', value: r.partMass, unit: 'g' }] : []),
            { label: 'calc.outputs.shotMass', value: r.shotMass, unit: 'g' },
            { label: 'calc.outputs.runnerPercent', value: r.runnerPercent, unit: '%' },
            ...(r.shots !== null ? [{ label: 'calc.outputs.shots', value: r.shots }] : []),
            ...(r.materialMass !== null ? [{ label: 'calc.outputs.materialMass', value: r.materialMass / 1000, unit: 'kg' }] : []),
          ],
        })) as never,
      };
    },
  },

  'shape-weight': {
    key: 'shape-weight',
    modes: ['sheet', 'rod', 'tube'],
    fields: [
      { kind: 'number', name: 'length', label: 'calc.fields.length', unit: 'mm' },
      { kind: 'number', name: 'width', label: 'calc.fields.width', unit: 'mm', modes: ['sheet'] },
      { kind: 'number', name: 'thickness', label: 'calc.fields.thickness', unit: 'mm', modes: ['sheet'] },
      { kind: 'number', name: 'diameter', label: 'calc.fields.diameter', unit: 'mm', modes: ['rod'] },
      { kind: 'number', name: 'outerDiameter', label: 'calc.fields.outerDiameter', unit: 'mm', modes: ['tube'] },
      { kind: 'number', name: 'innerDiameter', label: 'calc.fields.innerDiameter', unit: 'mm', modes: ['tube'] },
      { kind: 'number', name: 'density', label: 'calc.fields.density', unit: 'g/cm³' },
      { kind: 'number', name: 'pieces', label: 'calc.fields.pieces', optional: true },
    ],
    defaults: () => ({ length: '', width: '', thickness: '', diameter: '', outerDiameter: '', innerDiameter: '', density: '', pieces: '' }),
    run: (v, mode) => {
      const pcs = opt(v, 'pieces');
      const common = { density: n(v, 'density'), length: n(v, 'length'), ...(pcs !== undefined ? { pieces: pcs } : {}) };
      const input =
        mode === 'sheet' ? { shape: 'sheet' as const, width: n(v, 'width'), thickness: n(v, 'thickness'), ...common }
        : mode === 'rod' ? { shape: 'rod' as const, diameter: n(v, 'diameter'), ...common }
        : { shape: 'tube' as const, outerDiameter: n(v, 'outerDiameter'), innerDiameter: n(v, 'innerDiameter'), ...common };
      return {
        result: shapeMass(input),
        outputs: ((r: { volume: number; mass: number; totalMass: number | null }) => ({
          rows: [
            { label: 'calc.outputs.volume', value: r.volume, unit: 'cm³' },
            { label: 'calc.outputs.pieceMass', value: r.mass / 1000, unit: 'kg' },
            ...(r.totalMass !== null ? [{ label: 'calc.outputs.totalMass', value: r.totalMass / 1000, unit: 'kg' }] : []),
          ],
        })) as never,
      };
    },
  },

  moisture: {
    key: 'moisture',
    modes: ['analyse', 'target'],
    fields: [
      massUnitField,
      { kind: 'number', name: 'wetMass', label: 'calc.fields.wetMass', unitFrom: 'massUnit', modes: ['analyse'] },
      { kind: 'number', name: 'dryMass', label: 'calc.fields.dryMass', unitFrom: 'massUnit', modes: ['analyse'] },
      { kind: 'number', name: 'mass', label: 'calc.fields.mass', unitFrom: 'massUnit', modes: ['target'] },
      { kind: 'number', name: 'initialPercent', label: 'calc.fields.initialPercent', unit: '%', modes: ['target'] },
      { kind: 'number', name: 'targetPercent', label: 'calc.fields.targetPercent', unit: '%', modes: ['target'] },
    ],
    defaults: () => ({ massUnit: 'g', wetMass: '', dryMass: '', mass: '', initialPercent: '', targetPercent: '' }),
    run: (v, mode) => {
      const mu = str(v, 'massUnit');
      if (mode === 'target') {
        return {
          result: waterToRemove({ mass: n(v, 'mass'), initialPercent: n(v, 'initialPercent'), targetPercent: n(v, 'targetPercent') }),
          outputs: ((r: { water: number; finalMass: number }) => ({
            rows: [{ label: 'calc.outputs.water', value: r.water, unit: mu }, { label: 'calc.outputs.finalMass', value: r.finalMass, unit: mu }],
          })) as never,
        };
      }
      return {
        result: moisture({ wetMass: n(v, 'wetMass'), dryMass: n(v, 'dryMass') }),
        outputs: ((r: { wetBasisPercent: number; dryBasisPercent: number; ppm: number; waterMass: number }) => ({
          rows: [
            { label: 'calc.outputs.wetBasisPercent', value: r.wetBasisPercent, unit: '%' },
            { label: 'calc.outputs.dryBasisPercent', value: r.dryBasisPercent, unit: '%' },
            { label: 'calc.outputs.ppm', value: r.ppm, unit: 'ppm' },
            { label: 'calc.outputs.waterMass', value: r.waterMass, unit: mu },
          ],
        })) as never,
      };
    },
  },

  'clamp-force': {
    key: 'clamp-force',
    modes: ['required_force', 'max_area'],
    fields: [
      { kind: 'number', name: 'clampForce', label: 'calc.fields.machineClampForce', unit: 'kN', modes: ['max_area'] },
      { kind: 'number', name: 'partArea', label: 'calc.fields.partArea', unit: 'cm²', modes: ['required_force'] },
      { kind: 'number', name: 'partArea', label: 'calc.fields.partArea', unit: 'cm²', optional: true, modes: ['max_area'] },
      { kind: 'number', name: 'cavities', label: 'calc.fields.cavities', modes: ['required_force'] },
      { kind: 'number', name: 'runnerArea', label: 'calc.fields.runnerArea', unit: 'cm²', optional: true },
      { kind: 'select', name: 'pressureUnit', label: 'calc.fields.pressureUnit', options: () => ['bar', 'MPa', 'psi'].map((u) => ({ value: u, label: u, raw: true })) },
      { kind: 'number', name: 'cavityPressure', label: 'calc.fields.cavityPressure', unitFrom: 'pressureUnit' },
      { kind: 'number', name: 'marginPercent', label: 'calc.fields.marginPercent', unit: '%', optional: true },
    ],
    defaults: () => ({ clampForce: '', partArea: '', cavities: '1', runnerArea: '', pressureUnit: 'bar', cavityPressure: '', marginPercent: '' }),
    run: (v, mode) => {
      const area = opt(v, 'partArea');
      const runner = opt(v, 'runnerArea');
      const margin = opt(v, 'marginPercent');
      const common = {
        cavityPressure: toCanonical('pressure', opt(v, 'cavityPressure'), str(v, 'pressureUnit'), 'MPa') as number,
        ...(runner !== undefined ? { runnerArea: runner } : {}),
        ...(margin !== undefined ? { marginPercent: margin } : {}),
      };
      return {
        result: clampForce(
          mode === 'required_force'
            ? { mode: 'required_force', partArea: area as number, cavities: n(v, 'cavities'), ...common }
            : { mode: 'max_area', clampForce: n(v, 'clampForce'), ...(area !== undefined ? { partArea: area } : {}), ...common },
        ),
        outputs: ((r: { totalArea: number; clampForce: number; clampForceTonnes: number; maxCavities: number | null }) => ({
          rows: mode === 'required_force'
            ? [
                { label: 'calc.outputs.clampForce', value: r.clampForce, unit: 'kN' },
                { label: 'calc.outputs.clampForceTonnes', value: r.clampForceTonnes, unit: 'tf' },
                { label: 'calc.outputs.projectedArea', value: r.totalArea, unit: 'cm²' },
              ]
            : [
                { label: 'calc.outputs.maxProjectedArea', value: r.totalArea, unit: 'cm²' },
                ...(r.maxCavities !== null ? [{ label: 'calc.outputs.maxCavities', value: r.maxCavities }] : []),
              ],
        })) as never,
      };
    },
  },

  'cooling-time': {
    key: 'cooling-time',
    modes: ['plate', 'cylinder'],
    fields: [
      { kind: 'number', name: 'thickness', label: 'calc.fields.wallThickness', unit: 'mm', modes: ['plate'] },
      { kind: 'number', name: 'diameter', label: 'calc.fields.diameter', unit: 'mm', modes: ['cylinder'] },
      { kind: 'number', name: 'meltTemp', label: 'calc.fields.meltTemp', unit: '°C' },
      { kind: 'number', name: 'mouldTemp', label: 'calc.fields.mouldTemp', unit: '°C' },
      { kind: 'number', name: 'ejectionTemp', label: 'calc.fields.ejectionTemp', unit: '°C' },
      {
        kind: 'select', name: 'criterion', label: 'calc.fields.criterion',
        options: () => [{ value: 'centre', label: 'calc.fields.criterionCentre' }, { value: 'average', label: 'calc.fields.criterionAverage' }],
      },
      {
        kind: 'select', name: 'alphaSource', label: 'calc.fields.alphaSource',
        options: () => [{ value: 'direct', label: 'calc.fields.alphaDirect' }, { value: 'from_k', label: 'calc.fields.alphaFromK' }],
      },
      { kind: 'number', name: 'diffusivity', label: 'calc.fields.diffusivity', unit: 'mm²/s', when: { field: 'alphaSource', is: 'direct' } },
      { kind: 'number', name: 'conductivity', label: 'calc.fields.conductivity', unit: 'W/(m·K)', when: { field: 'alphaSource', is: 'from_k' } },
      { kind: 'number', name: 'meltDensity', label: 'calc.fields.processDensity', unit: 'g/cm³', when: { field: 'alphaSource', is: 'from_k' } },
      { kind: 'number', name: 'specificHeat', label: 'calc.fields.specificHeat', unit: 'kJ/(kg·K)', when: { field: 'alphaSource', is: 'from_k' } },
    ],
    defaults: () => ({ thickness: '', diameter: '', meltTemp: '', mouldTemp: '', ejectionTemp: '', criterion: 'centre', alphaSource: 'direct', diffusivity: '', conductivity: '', meltDensity: '', specificHeat: '' }),
    run: (v, mode) => ({
      result: coolingTime({
        ...(mode === 'plate' ? { shape: 'plate' as const, thickness: n(v, 'thickness') } : { shape: 'cylinder' as const, diameter: n(v, 'diameter') }),
        criterion: str(v, 'criterion') as 'centre' | 'average',
        meltTemp: n(v, 'meltTemp'),
        mouldTemp: n(v, 'mouldTemp'),
        ejectionTemp: n(v, 'ejectionTemp'),
        ...(str(v, 'alphaSource') === 'direct'
          ? { alphaSource: 'direct' as const, diffusivity: n(v, 'diffusivity') }
          : { alphaSource: 'from_k' as const, conductivity: n(v, 'conductivity'), meltDensity: n(v, 'meltDensity'), specificHeat: n(v, 'specificHeat') }),
      }),
      outputs: ((r: { coolingTime: number; diffusivity: number }) => ({
        rows: [
          { label: 'calc.outputs.coolingTime', value: r.coolingTime, unit: 's' },
          ...(str(v, 'alphaSource') === 'from_k' ? [{ label: 'calc.outputs.diffusivity', value: r.diffusivity, unit: 'mm²/s' }] : []),
        ],
      })) as never,
    }),
  },

  'part-cost': {
    key: 'part-cost',
    fields: [
      { kind: 'select', name: 'currency', label: 'calc.fields.currency', options: () => ['TRY', 'EUR', 'USD'].map((u) => ({ value: u, label: u, raw: true })) },
      { kind: 'number', name: 'partMass', label: 'calc.fields.partMass', unit: 'g' },
      { kind: 'number', name: 'cavities', label: 'calc.fields.cavities' },
      { kind: 'number', name: 'materialPrice', label: 'calc.fields.materialPrice', unitFrom: 'currency', unitSuffix: '/kg' },
      { kind: 'number', name: 'cycleTime', label: 'calc.fields.cycleTime', unit: 's' },
      { kind: 'number', name: 'machineRate', label: 'calc.fields.machineRate', unitFrom: 'currency', unitSuffix: '/h' },
      { kind: 'number', name: 'labourRate', label: 'calc.fields.labourRate', unitFrom: 'currency', unitSuffix: '/h', optional: true },
      { kind: 'number', name: 'runnerMass', label: 'calc.fields.runnerMass', unit: 'g', optional: true },
      { kind: 'number', name: 'runnerReusePercent', label: 'calc.fields.runnerReusePercent', unit: '%', optional: true },
      { kind: 'number', name: 'scrapPercent', label: 'calc.fields.scrapPercent', unit: '%', optional: true },
      { kind: 'number', name: 'mouldCost', label: 'calc.fields.mouldCost', unitFrom: 'currency', optional: true },
      { kind: 'number', name: 'quantity', label: 'calc.fields.goodQuantity', optional: true },
      { kind: 'number', name: 'otherCost', label: 'calc.fields.otherCost', unitFrom: 'currency', optional: true },
    ],
    defaults: () => ({ currency: 'TRY', partMass: '', cavities: '1', materialPrice: '', cycleTime: '', machineRate: '', labourRate: '', runnerMass: '', runnerReusePercent: '', scrapPercent: '', mouldCost: '', quantity: '', otherCost: '' }),
    run: (v) => {
      const cur = str(v, 'currency');
      const optional = Object.fromEntries(
        ['labourRate', 'runnerMass', 'runnerReusePercent', 'scrapPercent', 'mouldCost', 'quantity', 'otherCost'].flatMap((k) => {
          const x = opt(v, k);
          return x === undefined ? [] : [[k, x]];
        }),
      );
      return {
        result: partCost({
          partMass: n(v, 'partMass'), cavities: n(v, 'cavities'), materialPrice: n(v, 'materialPrice'), cycleTime: n(v, 'cycleTime'), machineRate: n(v, 'machineRate'),
          ...optional,
        }),
        outputs: ((r: { material: number; process: number; scrap: number; mould: number; other: number; total: number; goodPartsPerHour: number; machineHours: number | null; orderTotal: number | null }) => ({
          rows: [
            { label: 'calc.outputs.costTotal', value: r.total, unit: cur },
            { label: 'calc.outputs.costMaterial', value: r.material, unit: cur },
            { label: 'calc.outputs.costProcess', value: r.process, unit: cur },
            ...(r.scrap > 0 ? [{ label: 'calc.outputs.costScrap', value: r.scrap, unit: cur }] : []),
            ...(r.mould > 0 ? [{ label: 'calc.outputs.costMould', value: r.mould, unit: cur }] : []),
            ...(r.other > 0 ? [{ label: 'calc.outputs.costOther', value: r.other, unit: cur }] : []),
            { label: 'calc.outputs.goodPartsPerHour', value: r.goodPartsPerHour },
            ...(r.machineHours !== null ? [{ label: 'calc.outputs.machineHours', value: r.machineHours, unit: 'h' }] : []),
            ...(r.orderTotal !== null ? [{ label: 'calc.outputs.orderTotal', value: r.orderTotal, unit: cur }] : []),
          ],
        })) as never,
      };
    },
  },

  shrinkage: {
    key: 'shrinkage',
    modes: ['measure', 'mold_size'],
    fields: [
      { kind: 'select', name: 'lengthUnit', label: 'calc.fields.lengthUnit', options: () => ['mm', 'cm', 'm', 'in'].map((u) => ({ value: u, label: u, raw: true })) },
      { kind: 'number', name: 'moldDimension', label: 'calc.fields.moldDimension', unitFrom: 'lengthUnit', modes: ['measure'] },
      { kind: 'number', name: 'partDimension', label: 'calc.fields.partDimension', unitFrom: 'lengthUnit' },
      { kind: 'number', name: 'shrinkagePercent', label: 'calc.fields.shrinkagePercent', unit: '%', modes: ['mold_size'] },
    ],
    defaults: () => ({ lengthUnit: 'mm', moldDimension: '', partDimension: '', shrinkagePercent: '' }),
    run: (v, mode) => {
      const lu = str(v, 'lengthUnit');
      const input = mode === 'measure'
        ? { mode: 'measure' as const, moldDimension: n(v, 'moldDimension'), partDimension: n(v, 'partDimension') }
        : { mode: 'mold_size' as const, partDimension: n(v, 'partDimension'), shrinkagePercent: n(v, 'shrinkagePercent') };
      return {
        result: shrinkage(input),
        outputs: ((r: { shrinkagePercent: number; moldDimension: number }) => ({
          rows: mode === 'measure'
            ? [{ label: 'calc.outputs.shrinkagePercent', value: r.shrinkagePercent, unit: '%' }]
            : [{ label: 'calc.outputs.moldDimension', value: r.moldDimension, unit: lu }],
        })) as never,
      };
    },
  },

  mfr: {
    key: 'mfr',
    modes: ['mvr_to_mfr', 'mfr_to_mvr', 'from_cuts'],
    fields: [
      { kind: 'number', name: 'mvr', label: 'calc.fields.mvr', modes: ['mvr_to_mfr'] },
      { kind: 'number', name: 'mfr', label: 'calc.fields.mfr', modes: ['mfr_to_mvr'] },
      { kind: 'number', name: 'meltDensity', label: 'calc.fields.meltDensity', modes: ['mvr_to_mfr', 'mfr_to_mvr'] },
      { kind: 'text', name: 'cutMasses', label: 'calc.fields.cutMasses', modes: ['from_cuts'] },
      { kind: 'number', name: 'cutIntervalSeconds', label: 'calc.fields.cutIntervalSeconds', unit: 's', modes: ['from_cuts'] },
    ],
    defaults: () => ({ mvr: '', mfr: '', meltDensity: '', cutMasses: '', cutIntervalSeconds: '' }),
    run: (v, mode) => {
      const input =
        mode === 'mvr_to_mfr' ? { mode, mvr: n(v, 'mvr'), meltDensity: n(v, 'meltDensity') }
        : mode === 'mfr_to_mvr' ? { mode, mfr: n(v, 'mfr'), meltDensity: n(v, 'meltDensity') }
        : { mode: 'from_cuts' as const, cutMasses: str(v, 'cutMasses').split(/[;\s]+/).filter(Boolean).map((s) => parseNum(s) as number), cutIntervalSeconds: n(v, 'cutIntervalSeconds') };
      return {
        result: mfr(input as Parameters<typeof mfr>[0]),
        outputs: ((r: { mfr: number; mvr: number | null }) => ({
          rows: mode === 'mfr_to_mvr' ? [{ label: 'calc.outputs.mvr', value: r.mvr as number, unit: 'cm³/10 min' }] : [{ label: 'calc.outputs.mfr', value: r.mfr, unit: 'g/10 min' }],
        })) as never,
      };
    },
  },

  units: {
    key: 'units',
    fields: [
      {
        kind: 'select', name: 'quantity', label: 'calc.fields.quantity',
        options: () => (['length', 'mass', 'temperature', 'pressure', 'density', 'volume', 'force', 'energy', 'notched_impact', 'viscosity'] as const).map((q) => ({ value: q, label: `calc.quantities.${q}` })),
      },
      { kind: 'number', name: 'value', label: 'calc.fields.value', unitFrom: 'from' },
      { kind: 'select', name: 'from', label: 'calc.fields.fromUnit', options: (v) => unitsFor(str(v, 'quantity') as Quantity).map((u) => ({ value: u, label: u, raw: true })) },
      { kind: 'select', name: 'to', label: 'calc.fields.toUnit', options: (v) => unitsFor(str(v, 'quantity') as Quantity).map((u) => ({ value: u, label: u, raw: true })) },
    ],
    defaults: () => ({ quantity: 'pressure', value: '', from: 'MPa', to: 'psi' }),
    run: (v) => ({
      result: convert({ quantity: str(v, 'quantity') as Quantity, value: n(v, 'value'), from: str(v, 'from'), to: str(v, 'to') }),
      outputs: ((r: number) => ({ rows: [{ label: 'calc.outputs.result', value: r, unit: str(v, 'to') }] })) as never,
    }),
  },
};

function dosageOutputs(mu: string) {
  return ((r: { dosagePercentOfTotal: number; dosagePerHundredResin: number; letDownRatio: number; masterbatchMass: number | null; naturalResinMass: number | null }) => ({
    rows: [
      { label: 'calc.outputs.dosagePercentOfTotal', value: r.dosagePercentOfTotal, unit: '%' },
      { label: 'calc.outputs.dosagePerHundredResin', value: r.dosagePerHundredResin, unit: 'phr' },
      { label: 'calc.outputs.letDownRatio', value: r.letDownRatio, unit: ': 1' },
      ...(r.masterbatchMass !== null ? [{ label: 'calc.outputs.masterbatchMass', value: r.masterbatchMass, unit: mu }] : []),
      ...(r.naturalResinMass !== null ? [{ label: 'calc.outputs.naturalResinMass', value: r.naturalResinMass, unit: mu }] : []),
    ],
  })) as never;
}
