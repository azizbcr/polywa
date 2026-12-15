// WCAG 2.x contrast check for text/background token pairs. Fails CI if below AA.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const t = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../tokens.json'), 'utf8'));
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [
  ['text', 'bg', 4.5], ['text', 'surface', 4.5], ['textMuted', 'surface', 4.5], ['textMuted', 'bg', 4.5],
  ['primary', 'surface', 4.5], ['primaryText', 'primary', 4.5], ['success', 'surface', 4.5],
  ['warning', 'surface', 4.5], ['danger', 'surface', 4.5], ['accent', 'surface', 4.5], ['accent', 'bg', 4.5], ['warning', 'bg', 4.5], ['info', 'surface', 4.5], ['info', 'bg', 4.5],
];
let failed = 0;
for (const mode of ['light', 'dark']) {
  for (const [fg, bg, min] of pairs) {
    const r = ratio(t.color[mode][fg], t.color[mode][bg]);
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`${ok ? '✓' : '✗'} ${mode.padEnd(5)} ${fg} on ${bg}: ${r.toFixed(2)} (min ${min})`);
  }
}
if (failed) { console.error(`${failed} contrast pair(s) below threshold`); process.exit(1); }
