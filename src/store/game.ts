import { create } from 'zustand';
import type { GameState, HousemateProfile } from '../sim/types';
import { newGame, type NewGameOptions } from '../sim/factory';
import { tick, welcome } from '../sim/engine';
import { inHouse } from '../sim/social';
import { deleteSave, kvGet, kvSet, listSaves, loadGame, saveGame, slotName, type Envelope, type SlotId } from '../persistence/saves';
import { cueOf } from '../data/voice';
import { sfx, setVolumes, speak } from '../ui/audio';

export type Screen = 'menu' | 'new' | 'load' | 'settings' | 'creator' | 'live';
export type Panel = null | 'profile' | 'relations' | 'log' | 'confessions' | 'show' | 'social' | 'producer' | 'sandbox' | 'stats' | 'save' | 'settings' | 'rulebook';
export interface Settings { music: number; sfx: number; /** Volume of Yah's recorded lines. */ voice: number; quality: 'low' | 'medium' | 'high'; bubbles: boolean; status: boolean; skipSleep: boolean; pauseBig: boolean; reduceMotion: boolean; autosave: boolean }
export const DEFAULT_SETTINGS: Settings = { music: 0.35, sfx: 0.6, voice: 0.9, quality: 'medium', bubbles: true, status: true, skipSleep: true, pauseBig: true, reduceMotion: false, autosave: true };
export type CamMode = 'doll' | 'walk' | 'cctv';
export interface Toast { id: number; text: string; kind: 'info' | 'good' | 'bad' }
export interface Wheel { x: number; y: number; target?: string; obj?: string }

interface Store {
  screen: Screen; back: Screen; game: GameState | null; rev: number; speed: number; paused: boolean; selected: string | null; panel: Panel; wheel: Wheel | null; follow: boolean; exterior: boolean; skip: boolean; cam: CamMode; feed: number; radar: boolean; /** Id of a game opened for practice. */ practice: string | null;
  settings: Settings; custom: HousemateProfile[]; editing: HousemateProfile | null; toasts: Toast[]; saves: Omit<Envelope, 'data'>[]; hiddenLive: number | null; lastSaved: number;
  go: (s: Screen) => void; set: (p: Partial<Store>) => void; bump: () => void; toast: (text: string, kind?: Toast['kind']) => void;
  start: (o: NewGameOptions) => void; save: (slot: SlotId, quiet?: boolean) => Promise<boolean>; load: (slot: SlotId) => Promise<void>; remove: (slot: SlotId) => Promise<void>; refreshSaves: () => Promise<void>;
  setSettings: (p: Partial<Settings>) => void; saveCustom: (p: HousemateProfile) => void; removeCustom: (id: string) => void; quit: () => Promise<void>;
  /** Runs a command against the live game, shows its message and refreshes the UI. */
  act: (f: (g: GameState) => { ok: boolean; msg?: string } | void) => boolean;
}
let tid = 1;
export const useStore = create<Store>((set, get) => ({
  screen: 'menu', back: 'menu', game: null, rev: 0, speed: 1, paused: false, selected: null, panel: null, wheel: null, follow: false, exterior: false, skip: false, cam: 'doll', feed: 0, radar: true, practice: null,
  settings: DEFAULT_SETTINGS, custom: [], editing: null, toasts: [], saves: [], hiddenLive: null, lastSaved: 0,
  go: (screen) => { sfx('tap'); set({ back: get().screen, screen, wheel: null }); }, set: (p) => set(p), bump: () => set({ rev: get().rev + 1 }),
  toast: (text, kind = 'info') => { const id = tid++; set({ toasts: [...get().toasts.slice(-2), { id, text, kind }] }); setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 4200); },
  start: (o) => { const game = newGame(o); welcome(game); sfx('open'); set({ game, screen: 'live', speed: 1, paused: false, selected: game.playerId ?? game.housemates[0].id, panel: null, wheel: null, hiddenLive: null, exterior: false, skip: false, cam: 'doll', feed: 0, follow: !!game.playerId, rev: get().rev + 1 }); void get().save('auto', true); },
  save: async (slot, quiet) => { const g = get().game; if (!g) return false; try { await saveGame(slot, g); set({ lastSaved: Date.now() }); if (!quiet) { get().toast(`Na-save sa ${slotName(slot)}.`, 'good'); sfx('good'); await get().refreshSaves(); } return true; } catch (e) { get().toast(`Hindi na-save. ${e instanceof Error ? e.message : ''}`, 'bad'); return false; } },
  load: async (slot) => { try { const { state, recovered } = await loadGame(slot); sfx('open'); set({ game: state, screen: 'live', paused: false, speed: 1, selected: state.playerId ?? inHouse(state)[0]?.id ?? state.housemates[0].id, panel: null, wheel: null, hiddenLive: null, exterior: false, skip: false, cam: 'doll', feed: 0, follow: !!state.playerId, rev: get().rev + 1 }); if (recovered) get().toast('Sira ang huling save, kaya binalik ang naunang kopya.', 'info'); } catch (e) { get().toast(`Hindi ma-load. ${e instanceof Error ? e.message : ''}`, 'bad'); } },
  remove: async (slot) => { try { await deleteSave(slot); await get().refreshSaves(); get().toast(`Nabura ang ${slotName(slot)}.`); } catch { get().toast('Hindi mabura ang save.', 'bad'); } },
  refreshSaves: async () => { try { set({ saves: await listSaves() }); } catch { set({ saves: [] }); } },
  setSettings: (p) => { const settings = { ...get().settings, ...p }; set({ settings }); setVolumes(settings.music, settings.sfx, settings.voice); void kvSet('settings', settings).catch(() => {}); },
  saveCustom: (p) => { const custom = [...get().custom.filter((c) => c.id !== p.id), p]; set({ custom }); void kvSet('custom', custom).catch(() => get().toast('Hindi na-save ang housemate.', 'bad')); },
  removeCustom: (id) => { const custom = get().custom.filter((c) => c.id !== id); set({ custom }); void kvSet('custom', custom).catch(() => {}); },
  quit: async () => { if (get().game && get().settings.autosave) await get().save('auto', true); set({ game: null, practice: null, screen: 'menu', panel: null, wheel: null, paused: false }); void get().refreshSaves(); },
  act: (f) => { const g = get().game; if (!g) return false; const r = f(g); if (r?.msg) get().toast(r.msg, r.ok ? 'good' : 'bad'); sfx(r && !r.ok ? 'bad' : 'tap'); set({ rev: get().rev + 1 }); return r ? r.ok : true; },
}));

export async function boot() {
  try { const s = await kvGet<Partial<Settings>>('settings'); if (s) useStore.setState({ settings: { ...DEFAULT_SETTINGS, ...s } }); const c = await kvGet<HousemateProfile[]>('custom'); if (Array.isArray(c)) useStore.setState({ custom: c }); } catch { useStore.getState().toast('Hindi mabuksan ang local storage. Hindi mase-save ang laro.', 'bad'); }
  const st = useStore.getState().settings; setVolumes(st.music, st.sfx, st.voice); if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) useStore.setState({ settings: { ...st, reduceMotion: true } }); await useStore.getState().refreshSaves();
}

/** Clock: turns real seconds into fixed simulation steps, with a per-frame budget so fast-forward never freezes the page. */
const STEP = 0.1; let acc = 0, uiT = 0, saveT = 0, lastLive = -1, lastDay = 0;
export const clock = { asleep: false, rate: 0 };
export function advance(realDt: number) {
  const st = useStore.getState(), g = st.game; if (!g || st.screen !== 'live') return; saveT += realDt; uiT += realDt;
  if (!st.paused && !g.pendingPick && g.season.phase !== 'finished') {
    const cast = inHouse(g); clock.asleep = cast.length > 0 && cast.every((h) => h.asleep || h.action?.def === 'sleep'); clock.rate = st.skip ? 60 : clock.asleep && st.settings.skipSleep ? Math.max(st.speed, 24) : st.speed;
    acc += Math.min(realDt, 0.1) * clock.rate; const step = clock.rate > 6 ? 0.25 : STEP, t0 = performance.now();
    while (acc >= step) { tick(g, step); acc -= step; if (g.pendingPick || performance.now() - t0 > 9) { acc = 0; break; } }
    const L = g.season.live; if (L && L.startedAt !== lastLive) { lastLive = L.startedAt; sfx('gong'); const cue = cueOf(L); if (cue) void speak(cue); if (st.skip) useStore.setState({ skip: false }); if (st.settings.pauseBig && st.speed > 3 && ['eviction', 'finale', 'hearing'].includes(L.kind)) useStore.setState({ speed: 1 }); useStore.setState({ hiddenLive: null }); }
    const day = Math.floor(g.time / 1440); if (day !== lastDay) { lastDay = day; saveT = 999; }
  }
  if (st.skip && (g.pendingPick || g.season.phase === 'finished')) useStore.setState({ skip: false });
  if (uiT > 0.25) { uiT = 0; useStore.setState({ rev: st.rev + 1 }); }
  if (saveT > 45 && st.settings.autosave) { saveT = 0; void st.save('auto', true); }
}
/** Subscribes a component to simulation refreshes (about four per second). */
export function useGame(): GameState { useStore((s) => s.rev); return useStore.getState().game!; }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { const s = useStore.getState(); if (document.visibilityState === 'hidden' && s.screen === 'live' && s.settings.autosave) void s.save('auto', true); });
if (import.meta.env?.DEV && typeof window !== 'undefined') (window as unknown as Record<string, unknown>).kalat = useStore;
