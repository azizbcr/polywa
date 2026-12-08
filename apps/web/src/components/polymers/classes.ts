export const CLASS_COLOR: Record<string, string> = {
  thermoplastic: 'var(--pw-cls-thermoplastic)',
  thermoset: 'var(--pw-cls-thermoset)',
  elastomer: 'var(--pw-cls-elastomer)',
  thermoplastic_elastomer: 'var(--pw-cls-tpe)',
};
export const CLASS_ORDER = ['thermoplastic', 'thermoset', 'elastomer', 'thermoplastic_elastomer'] as const;
