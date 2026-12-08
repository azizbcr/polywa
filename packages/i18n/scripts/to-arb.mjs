// Flattens the shared JSON catalogs into Flutter ARB files (apps/mobile/lib/core/l10n/app_<locale>.arb).
// Keys: dots → camelCase segments joined, e.g. "calc.items.density.title" → "calcItemsDensityTitle".
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const dir = resolve(here, '../messages');
const out = resolve(here, '../../../apps/mobile/lib/core/l10n');
mkdirSync(out, { recursive: true });
const camel = (path) => path.map((s, i) => s.replace(/[-_](\w)/g, (_, c) => c.toUpperCase())).map((s, i) => (i === 0 ? s : s[0].toUpperCase() + s.slice(1))).join('');
const flat = (o, p = []) => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, [...p, k]) : [[camel([...p, k]), v]]));
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const locale = f.replace('.json', '');
  const entries = flat(JSON.parse(readFileSync(resolve(dir, f), 'utf8')));
  const arb = { '@@locale': locale };
  for (const [k, v] of entries) {
    arb[k] = v;
    const ph = [...String(v).matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (locale === 'en' && ph.length) arb[`@${k}`] = { placeholders: Object.fromEntries(ph.map((p) => [p, { type: 'String' }])) };
  }
  writeFileSync(resolve(out, `app_${locale}.arb`), JSON.stringify(arb, null, 2) + '\n');
  console.log(`→ app_${locale}.arb (${entries.length} keys)`);
}
