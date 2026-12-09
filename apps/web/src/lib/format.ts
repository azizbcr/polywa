const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (n: number) => String(n).replace(/./g, (c) => SUP[c] ?? c);

/**
 * Formats a property value for display. Very large or very small values (e.g. volume resistivity) are
 * written as "10¹⁴" or "2,5 × 10¹⁴" instead of "1E14"; everything else uses locale grouping with up to
 * 6 significant digits. The value itself is never rounded beyond what the source printed (6 digits).
 */
export function formatValue(n: number, locale: string): string {
  const abs = Math.abs(n);
  if (n !== 0 && (abs >= 1e6 || abs < 1e-4)) {
    const exp = Math.floor(Math.log10(abs));
    const mantissa = Number((n / 10 ** exp).toPrecision(3));
    // toPrecision can round 9.995 up to 10: carry into the exponent.
    const [m, e] = Math.abs(mantissa) >= 10 ? [mantissa / 10, exp + 1] : [mantissa, exp];
    const pow = `10${sup(e)}`;
    if (m === 1) return pow;
    if (m === -1) return `−${pow}`;
    return `${new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 }).format(m)} × ${pow}`;
  }
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 }).format(n);
}
