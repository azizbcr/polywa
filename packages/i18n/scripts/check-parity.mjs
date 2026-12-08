// Fails if any locale is missing keys present in en.json (English is the reference locale).
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../messages');
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`]));
const en = new Set(flat(JSON.parse(readFileSync(resolve(dir, 'en.json'), 'utf8'))));
let bad = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'en.json')) {
  const keys = new Set(flat(JSON.parse(readFileSync(resolve(dir, f), 'utf8'))));
  for (const k of en) if (!keys.has(k)) { console.error(`${f}: missing ${k}`); bad++; }
  for (const k of keys) if (!en.has(k)) { console.error(`${f}: extra ${k}`); bad++; }
}
if (bad) process.exit(1);
console.log(`i18n parity OK (${en.size} keys)`);
