import { rebrand } from '../data/brand';
import { OBJ } from '../data/houseLayout';
import type { GameState } from '../sim/types';
import { EMOTIONS, NEEDS, REL_DIMS, SKILLS, TRAITS } from '../sim/types';
import { SAVE_VERSION, newDiscipline } from '../sim/factory';

/**
 * Local saves in IndexedDB. Each slot keeps its previous good copy, so a damaged save can fall back one step.
 * Envelope: { slot, version, savedAt, meta, checksum, data }, with data as a JSON string.
 */
export interface SaveMeta { title: string; day: number; week: number; mode: GameState['mode']; left: number; phase: string; winner?: string; cast: string[] }
export interface Envelope { slot: string; version: number; savedAt: number; meta: SaveMeta; checksum: number; data: string }
export const SLOTS = ['auto', 'slot1', 'slot2', 'slot3', 'slot4', 'slot5'] as const;
export type SlotId = (typeof SLOTS)[number];
export const slotName = (s: string) => (s === 'auto' ? 'Autosave' : `Slot ${s.slice(4)}`);

/** Named after the game's first title. Kept so older saves still open. */
const DB = 'kalat-house';
let dbp: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  return (dbp ??= new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') { rej(new Error('Walang IndexedDB sa browser na ito.')); return; }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { for (const n of ['saves', 'backups', 'kv']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; res(r.result); };
    r.onerror = () => { dbp = null; rej(r.error); }; r.onblocked = () => { dbp = null; rej(new Error('Nakabukas ang laro sa ibang tab.')); };
  }));
}
async function tx<T>(stores: string[], mode: IDBTransactionMode, f: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  return new Promise((res, rej) => { const t = db.transaction(stores, mode); const r = f(t); t.oncomplete = () => res(r ? r.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error ?? new Error('Naudlot ang pag-save.')); });
}

export function checksum(x: string): number { let h = 5381; for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0; return h >>> 0; }

type Migration = (d: Record<string, unknown>) => Record<string, unknown>;
/** MIGRATIONS[n] upgrades a version n save to n + 1. Add an entry whenever SAVE_VERSION goes up. */
export const MIGRATIONS: Record<number, Migration> = {
  // v2 added the House Rulebook: lapels, violations and penalties.
  1: (d) => { const s = d as unknown as GameState; s.discipline = newDiscipline(); s.season.rules = { ...s.season.rules, strictness: 'normal', offRules: [] }; for (const h of s.housemates) h.mic = true; return d; },
};
export function migrate(data: Record<string, unknown>, from: number, to = SAVE_VERSION, table = MIGRATIONS): Record<string, unknown> {
  if (from > to) throw new Error('Mas bago ang save na ito kaysa sa laro.');
  let d = data; for (let v = from; v < to; v++) { const m = table[v]; if (!m) throw new Error(`Walang migration mula version ${v}.`); d = { ...m(d), version: v + 1 }; }
  return d;
}

const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
/** Fills gaps and drops impossible values so a slightly damaged save still loads. Throws when the core is missing. */
export function repair(raw: unknown): GameState {
  const s = raw as GameState; if (!s || typeof s !== 'object' || !Array.isArray(s.housemates) || !s.housemates.length || !s.season || !s.house || !Number.isFinite(s.time)) throw new Error('Kulang ang laman ng save.');
  const ids = new Set(s.housemates.map((h) => h.id));
  for (const k of ['convos', 'chatLog', 'rumors', 'confessions', 'events', 'alliances', 'couples', 'episodes'] as const) if (!Array.isArray(s[k])) (s as unknown as Record<string, unknown>)[k] = [];
  s.season.title = rebrand(String(s.season.title ?? '')); if (s.social) { for (const p of [...(s.social.posts ?? []), ...(s.social.trends ?? [])]) if (p?.tag) p.tag = rebrand(p.tag); }
  s.lineUse ??= {}; s.rels ??= {}; s.social ??= { posts: [], trends: [], queue: [] }; s.discipline ??= newDiscipline(); s.season.rules.strictness ??= 'normal'; s.season.rules.offRules ??= []; for (const h of s.housemates) h.mic ??= true; s.pendingPick ??= null; s.freeWill ??= true; if (s.playerId && !ids.has(s.playerId)) s.playerId = null;
  for (const h of s.housemates) {
    for (const n of NEEDS) h.needs[n] = num(h.needs?.[n], 60); for (const e of EMOTIONS) h.emotions[e] = num(h.emotions?.[e], 0); for (const t of TRAITS) h.traits[t] = num(h.traits?.[t], 50); for (const k of SKILLS) h.skills[k] = num(h.skills?.[k], 40);
    h.memories ??= []; h.queue ??= []; h.cooldowns ??= {}; h.recent ??= []; h.path ??= []; if (!Number.isFinite(h.x) || !Number.isFinite(h.z)) { h.x = 17.25; h.z = 9.25; h.path = []; h.action = null; }
    if (h.action?.objId && !OBJ.get(h.action.objId)?.slots[h.action.slot ?? 0]) { h.action = null; h.asleep = false; }
    if (h.convo !== null && !s.convos.some((c) => c.id === h.convo)) h.convo = null;
  }
  for (const k in s.rels) { const [a, b] = k.split('>'); if (!ids.has(a) || !ids.has(b)) { delete s.rels[k]; continue; } for (const d of REL_DIMS) s.rels[k][d] = num(s.rels[k][d], 0); s.rels[k].history ??= []; }
  s.convos = s.convos.filter((c) => ids.has(c.a) && ids.has(c.b)); return s;
}

export function metaOf(s: GameState): SaveMeta { return { title: s.season.title, day: Math.floor(s.time / 1440) + 1, week: s.season.week, mode: s.mode, left: s.housemates.filter((h) => h.status === 'in').length, phase: s.season.phase, winner: s.season.winner ? s.housemates.find((h) => h.id === s.season.winner)?.name : undefined, cast: s.housemates.map((h) => h.id) }; }
export async function saveGame(slot: SlotId, s: GameState): Promise<Envelope> {
  const data = JSON.stringify(s), env: Envelope = { slot, version: SAVE_VERSION, savedAt: Date.now(), meta: metaOf(s), checksum: checksum(data), data };
  await tx(['saves', 'backups'], 'readwrite', (t) => { const saves = t.objectStore('saves'), r = saves.get(slot); r.onsuccess = () => { const old = r.result as Envelope | undefined; if (old && typeof old.data === 'string' && checksum(old.data) === old.checksum) t.objectStore('backups').put(old, slot); saves.put(env, slot); }; });
  return env;
}
function decode(e: Envelope): GameState { if (checksum(e.data) !== e.checksum) throw new Error('Sira ang save (hindi tugma ang checksum).'); return repair(migrate(JSON.parse(e.data), e.version)); }
export async function loadGame(slot: SlotId): Promise<{ state: GameState; recovered: boolean }> {
  const main = (await tx<Envelope>(['saves'], 'readonly', (t) => t.objectStore('saves').get(slot))) as Envelope | undefined; let why: unknown = new Error('Walang laman ang slot.');
  if (main) try { return { state: decode(main), recovered: false }; } catch (e) { why = e; }
  const bak = (await tx<Envelope>(['backups'], 'readonly', (t) => t.objectStore('backups').get(slot))) as Envelope | undefined;
  if (main && bak) try { return { state: decode(bak), recovered: true }; } catch { /* report the original problem */ }
  throw why;
}
export async function listSaves(): Promise<Omit<Envelope, 'data'>[]> { const all = ((await tx<Envelope[]>(['saves'], 'readonly', (t) => t.objectStore('saves').getAll())) ?? []) as Envelope[]; return all.filter((e) => e?.meta && e.slot).map(({ data: _d, ...rest }) => ({ ...rest, meta: { ...rest.meta, title: rebrand(rest.meta.title ?? '') } })).sort((a, b) => b.savedAt - a.savedAt); }
export async function deleteSave(slot: SlotId) { await tx(['saves', 'backups'], 'readwrite', (t) => { t.objectStore('saves').delete(slot); t.objectStore('backups').delete(slot); }); }
export async function kvGet<T>(k: string): Promise<T | undefined> { return (await tx<T>(['kv'], 'readonly', (t) => t.objectStore('kv').get(k))) as T | undefined; }
export async function kvSet(k: string, v: unknown) { await tx(['kv'], 'readwrite', (t) => { t.objectStore('kv').put(v, k); }); }
