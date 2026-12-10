import 'server-only';
import { listEvidence } from './evidence';
import { buildProfile, MIN_PROFILE_AXES, PROFILE_KEYS, type ProfileRow } from './profile-core';

export async function getPolymerProfile(slug: string, locale: string): Promise<ProfileRow[]> {
  const rows = buildProfile(slug, await listEvidence([...PROFILE_KEYS], locale));
  return rows.length >= MIN_PROFILE_AXES ? rows : [];
}
