/**
 * Display-only conversion of stored SI/metric property units to US customary units.
 * Stored values are never changed: the page converts what the source printed and shows
 * the original on hover. Factors are exact definitions (international inch and pound,
 * standard gravity); results are shown to 3 significant digits so no false precision is added.
 */
export type UnitSystem = 'si' | 'us';

const IN = 0.0254; // m
const FT = 0.3048; // m
const LBF = 0.45359237 * 9.80665; // N

export interface UsUnit {
  unit: string;
  convert: (v: number) => number;
}

const linear = (unit: string, factor: number): UsUnit => ({ unit, convert: (v) => v * factor });

const TABLE: Record<string, UsUnit> = {
  MPa: linear('psi', 1e6 / (LBF / (IN * IN))),
  GPa: linear('ksi', 1e9 / ((1000 * LBF) / (IN * IN))),
  '°C': { unit: '°F', convert: (v) => (v * 9) / 5 + 32 },
  'J/m': linear('ft·lbf/in', 1 / ((FT * LBF) / IN)),
  'kJ/m²': linear('ft·lbf/in²', 1000 / ((FT * LBF) / (IN * IN))),
  'kV/mm': linear('V/mil', 25.4),
  'W/(m·K)': linear('BTU·in/(h·ft²·°F)', 1 / (0.144227888 /* W/(m·K) per BTU·in/(h·ft²·°F) */)),
  '10⁻⁵/K': linear('10⁻⁵/°F', 5 / 9),
  '10⁻⁶/K': linear('10⁻⁶/°F', 5 / 9),
  'g/cm³': linear('lb/in³', 1000 / (0.45359237 / IN ** 3)),
};

/** The US customary unit for a stored unit, or null when it is kept as is (%, Shore, g/10 min, Ω·cm, …). */
export function usUnitFor(unit: string | null | undefined): UsUnit | null {
  return unit ? (TABLE[unit] ?? null) : null;
}

/** Rounds a converted number to 3 significant digits. */
export const sig3 = (n: number) => (n === 0 ? 0 : Number(n.toPrecision(3)));
