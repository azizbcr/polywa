'use client';

import { useTranslations } from 'next-intl';
import { formatValue } from '@/lib/format';
import { sig3, usUnitFor } from '@/lib/units/convert';
import { useUnitSystem } from '@/lib/units/pref';

export interface ValInput {
  value_min: number | null;
  value_max: number | null;
  value_typical: number | null;
  value_text?: string | null;
}

function text(v: ValInput, num: (n: number) => string): string {
  if (v.value_text) return v.value_text;
  if (v.value_min !== null && v.value_max !== null) return `${num(v.value_min)} – ${num(v.value_max)}`;
  if (v.value_typical !== null) return num(v.value_typical);
  if (v.value_min !== null) return `≥ ${num(v.value_min)}`;
  if (v.value_max !== null) return `≤ ${num(v.value_max)}`;
  return '';
}

/**
 * A property value in the reader's unit system. In US mode convertible units are shown converted
 * (3 significant digits, dotted underline) with the source value in the tooltip.
 */
export function Val({ value, unit, locale, showUnit = true, unitClassName }: { value: ValInput; unit: string | null; locale: string; showUnit?: boolean; unitClassName?: string }) {
  const system = useUnitSystem();
  const t = useTranslations('units');
  const fmt = (n: number) => formatValue(n, locale);
  const original = text(value, fmt);
  const us = system === 'us' && !value.value_text ? usUnitFor(unit) : null;
  const unitEl = (u: string | null) => (showUnit && u ? <> {unitClassName ? <span className={unitClassName}>{u}</span> : u}</> : null);
  if (!us) return <>{original}{unitEl(unit)}</>;
  const converted = text(value, (n) => fmt(sig3(us.convert(n))));
  return (
    <span title={t('convertedFrom', { value: `${original} ${unit}` })} className="underline decoration-dotted decoration-fg-muted underline-offset-4">
      {converted}{unitEl(us.unit)}
    </span>
  );
}

/** A unit label in the reader's unit system. */
export function UnitLabel({ unit }: { unit: string }) {
  const system = useUnitSystem();
  const us = system === 'us' ? usUnitFor(unit) : null;
  return <>{us ? us.unit : unit}</>;
}

/** One-line note shown only in US mode: what was converted and what was not. */
export function UnitNote() {
  const system = useUnitSystem();
  const t = useTranslations('units');
  return system === 'us' ? <p className="text-xs text-fg-muted">{t('note')}</p> : null;
}
