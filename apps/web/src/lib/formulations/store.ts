/**
 * Where formulations live. Two interchangeable stores:
 *  - local: this browser's localStorage. Works without an account; nothing leaves the device.
 *  - account: Supabase (tables from migrations 0004 + 0009, RLS keeps each user's rows private).
 * Both keep a full snapshot per saved version.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { fromSnapshot, toSavePayload, type FormulationContent, type FormulationRecord, type FormulationSummary, type VersionEntry } from './model';

export type StoreKind = 'local' | 'account';

export interface SaveOptions {
  note?: string;
  duplicatedFrom?: string;
}

export interface FormulationStore {
  kind: StoreKind;
  list(): Promise<FormulationSummary[]>;
  get(id: string): Promise<FormulationRecord | null>;
  /** Creates (id undefined) or adds a new version. Returns the id. */
  save(id: string | undefined, content: FormulationContent, opts?: SaveOptions): Promise<string>;
  remove(id: string): Promise<void>;
}

/** Copy of a formulation as a new one at version 1, with "(copy)" style name supplied by the caller. */
export async function duplicate(store: FormulationStore, id: string, newName: string): Promise<string> {
  const rec = await store.get(id);
  if (!rec) throw new Error('not_found');
  return store.save(undefined, { ...rec.content, name: newName }, { duplicatedFrom: id });
}

// ------------------------------------------------------------------ local
export const LOCAL_KEY = 'polywa.formulations.v1';
/** Older versions beyond this are dropped from local storage (the account store keeps all). */
export const LOCAL_MAX_VERSIONS = 50;

export interface KeyValue {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

export function localStore(kv: KeyValue, now: () => Date = () => new Date(), makeId: () => string = () => crypto.randomUUID()): FormulationStore {
  const read = (): FormulationRecord[] => {
    try {
      const raw = kv.getItem(LOCAL_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const write = (all: FormulationRecord[]) => kv.setItem(LOCAL_KEY, JSON.stringify(all));

  return {
    kind: 'local',
    async list() {
      return read()
        .map((r) => ({ id: r.id, name: r.content.name, basis: r.content.basis, componentCount: r.content.components.length, currentVersion: r.currentVersion, updatedAt: r.updatedAt }))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async get(id) {
      return read().find((r) => r.id === id) ?? null;
    },
    async save(id, content, opts = {}) {
      const all = read();
      const ts = now().toISOString();
      const existing = id ? all.find((r) => r.id === id) : undefined;
      if (id && !existing) throw new Error('not_found');
      const version = existing ? existing.currentVersion + 1 : 1;
      const entry: VersionEntry = { version, savedAt: ts, note: opts.note ?? '', content };
      if (existing) {
        existing.content = content;
        existing.currentVersion = version;
        existing.updatedAt = ts;
        existing.versions = [entry, ...existing.versions].slice(0, LOCAL_MAX_VERSIONS);
        write(all);
        return existing.id;
      }
      const rec: FormulationRecord = { id: makeId(), content, currentVersion: 1, createdAt: ts, updatedAt: ts, duplicatedFrom: opts.duplicatedFrom ?? null, versions: [entry] };
      write([rec, ...all]);
      return rec.id;
    },
    async remove(id) {
      write(read().filter((r) => r.id !== id));
    },
  };
}

// ------------------------------------------------------------------ account (Supabase)
interface ComponentRow {
  sort_order: number;
  label: string;
  percent_of_total: number;
  amount?: number | null;
  is_resin?: boolean;
  note?: string | null;
}

export function accountStore(db: SupabaseClient): FormulationStore {
  return {
    kind: 'account',
    async list() {
      const { data, error } = await db
        .from('user_formulations')
        .select('id, name, basis, current_version, updated_at, formulation_components(count)')
        .order('updated_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => ({
        id: r.id as string,
        name: r.name as string,
        basis: r.basis === 'phr' ? 'phr' : 'percent_of_total',
        componentCount: ((r.formulation_components as { count: number }[] | null)?.[0]?.count ?? 0),
        currentVersion: r.current_version as number,
        updatedAt: r.updated_at as string,
      }));
    },
    async get(id) {
      const [{ data: row, error }, { data: versions, error: vErr }] = await Promise.all([
        db.from('user_formulations').select('*, formulation_components(*)').eq('id', id).maybeSingle(),
        db.from('formulation_versions').select('version, snapshot, note, created_at').eq('formulation_id', id).order('version', { ascending: false }),
      ]);
      if (error) throw new Error(error.message);
      if (vErr) throw new Error(vErr.message);
      if (!row) return null;
      const comps = ([...(row.formulation_components as ComponentRow[])]).sort((a, b) => a.sort_order - b.sort_order);
      return {
        id: row.id,
        content: fromSnapshot({ ...row, components: comps }),
        currentVersion: row.current_version,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        duplicatedFrom: row.duplicated_from ?? null,
        versions: (versions ?? []).map((v) => ({ version: v.version, savedAt: v.created_at, note: v.note ?? '', content: fromSnapshot(v.snapshot) })),
      };
    },
    async save(id, content, opts = {}) {
      const { data, error } = await db.rpc('save_formulation', { p: toSavePayload(content, { id, ...opts }) });
      if (error) throw new Error(error.message);
      return data as string;
    },
    async remove(id) {
      const { error } = await db.from('user_formulations').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
  };
}
