import 'server-only';
import { listPolymers } from './polymers';

/** slug -> { abbreviation, name } from the database; falls back to the upper-cased slug if the backend is unreachable. */
export async function polymerNames(locale: string) {
  const res = await listPolymers(locale);
  const map = new Map<string, { abbreviation: string; name: string }>();
  if (res.status === 'ok') for (const p of res.data) map.set(p.slug, { abbreviation: p.abbreviation, name: p.name });
  return (slug: string) => map.get(slug) ?? { abbreviation: slug.toUpperCase(), name: '' };
}
