// Copies the shared JSON catalogs into the Flutter app's assets (Flutter cannot bundle files
// outside its package). Mobile looks up the SAME keys as web, e.g. "calc.items.talc.title".
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../messages');
const out = resolve(here, '../../../apps/mobile/assets/i18n');
mkdirSync(out, { recursive: true });
for (const f of readdirSync(src).filter((f) => f.endsWith('.json'))) {
  copyFileSync(resolve(src, f), resolve(out, f));
  console.log(`→ apps/mobile/assets/i18n/${f}`);
}
