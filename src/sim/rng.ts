import type { GameState } from './types';

/** Seeded mulberry32. The seed lives in the state so saves resume deterministically. */
export function rnd(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const range = (s: { rng: number }, a: number, b: number) => a + rnd(s) * (b - a);
export const chance = (s: { rng: number }, p: number) => rnd(s) < p;
export const pick = <T>(s: { rng: number }, arr: readonly T[]): T => arr[Math.floor(rnd(s) * arr.length)];
export function shuffle<T>(s: { rng: number }, arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(s) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function weighted<T>(s: { rng: number }, items: readonly T[], w: (t: T) => number): T {
  let total = 0;
  const ws = items.map((i) => { const v = Math.max(0, w(i)); total += v; return v; });
  let r = rnd(s) * total;
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}
export const clamp = (v: number, a = 0, b = 100) => (v < a ? a : v > b ? b : v);
export const newId = (s: GameState) => s.nextId++;
