import type { Anim } from '../sim/types';

/** Procedural animation. Each pose returns joint targets; the character eases toward them, so every change blends. */
export interface Pose {
  y: number; lie: number; tx: number; ty: number; tz: number; hx: number; hy: number; hz: number;
  lsx: number; lsz: number; lex: number; rsx: number; rsz: number; rex: number; lsy: number; rsy: number;
  ltx: number; lkx: number; rtx: number; rkx: number; ltz: number; rtz: number; roll: number; prop: Prop;
}
export type Prop = null | 'spoon' | 'pan' | 'mic' | 'pad' | 'broom' | 'can' | 'dumbbell' | 'sponge' | 'tray' | 'box';
export const REST: Pose = { y: 0, lie: 0, tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, lsx: 0.03, lsz: 0.1, lex: -0.16, rsx: 0.03, rsz: -0.1, rex: -0.16, lsy: 0, rsy: 0, ltx: 0, lkx: 0.02, rtx: 0, rkx: 0.02, ltz: 0.04, rtz: -0.04, roll: 0, prop: null };
const { sin, abs, cos, PI } = Math; type P = Partial<Pose>;
const SEAT: P = { ltx: -1.5, rtx: -1.5, lkx: 1.45, rkx: 1.45, ltz: 0.1, rtz: -0.1, tx: -0.06, lsx: -0.45, rsx: -0.45, lex: -0.75, rex: -0.75, lsz: 0.06, rsz: -0.06 };

export const POSES: Record<string, (t: number, k: number) => P> = {
  stand: (t, k) => ({ tz: sin(t * 0.5 + k) * 0.025, y: sin(t * 1.7 + k) * 0.004 - 0.004, hy: sin(t * 0.37 + k * 2) * 0.28, hx: sin(t * 0.6 + k) * 0.04, lsx: sin(t * 0.8 + k) * 0.04, rsx: -sin(t * 0.7 + k) * 0.04, ...(k % 3 < 1 ? { rsx: -0.12, rsz: -0.52, rex: -1.55, rsy: 0.75 } : k % 3 < 2 ? { lsx: -0.42, rsx: -0.34, lex: -1.2, rex: -1.36, lsy: -0.98, rsy: 1.0, lsz: 0.1, rsz: -0.1 } : {}) }),
  walk: (t) => { const s = t * 7.4, a = sin(s); return { ltx: -a * 0.56, rtx: a * 0.56, lkx: 0.12 + Math.max(0, sin(s - 1.0 + PI)) * 0.85 * (a < 0.4 ? 1 : 0.6), rkx: 0.12 + Math.max(0, sin(s - 1.0)) * 0.85, lsx: a * 0.5, rsx: -a * 0.5, lex: -0.34, rex: -0.34, y: abs(cos(s)) * 0.022 - 0.022, ty: a * 0.09, tx: 0.03, tz: cos(s) * 0.015 }; },
  run: (t) => { const s = t * 11, a = sin(s); return { ltx: -a * 0.95 - 0.15, rtx: a * 0.95 - 0.15, lkx: 0.35 + Math.max(0, sin(s - 1.1 + PI)) * 1.35, rkx: 0.35 + Math.max(0, sin(s - 1.1)) * 1.35, lsx: a * 0.95, rsx: -a * 0.95, lex: -1.5, rex: -1.5, y: abs(cos(s)) * 0.05 - 0.03, tx: 0.16, ty: a * 0.13 }; },
  sit: (t, k) => ({ ...SEAT, hy: sin(t * 0.33 + k) * 0.22, tx: -0.08 + sin(t * 1.4 + k) * 0.01, ...(k % 2 < 1 ? {} : { ltx: -1.52, lkx: 1.2, rtx: -1.42, rkx: 1.55, rsx: -0.25, rsz: -0.35 }) }),
  eat: (t, k) => { const c = Math.max(0, sin(t * 1.7 + k)); return { ...SEAT, tx: 0.14, hx: 0.14 - c * 0.1, rsx: -0.72 - c * 0.42, rex: -1.35 - c * 0.92, rsy: 0.35, lsx: -0.72, lex: -1.1, lsy: -0.2, prop: 'spoon' }; },
  game: (t, k) => ({ ...SEAT, tx: 0.16 + sin(t * 2.3 + k) * 0.03, hx: -0.06, lsx: -0.62, rsx: -0.62, lex: -1.35 + sin(t * 13) * 0.04, rex: -1.35 + cos(t * 11) * 0.04, lsy: -0.5, rsy: 0.5, tz: sin(t * 1.9 + k) * 0.08, prop: 'pad' }),
  sleep: (t, k) => ({ lie: -PI / 2, y: sin(t * 1.2 + k) * 0.008, lsz: 0.16, rsz: k % 2 < 1 ? -0.16 : -0.5, rsx: k % 2 < 1 ? 0 : -0.25, rex: k % 2 < 1 ? -0.1 : -1.5, ltz: 0.08, rtz: -0.08, hy: k % 2 < 1 ? 0.4 : -0.3, rkx: 0.25, rtx: -0.14 }),
  lounge: (t, k) => ({ lie: -0.92, tx: 0.1, ltx: -0.62, rtx: -0.55, lkx: 0.2, rkx: 0.32, lsx: -2.7, lex: -2, lsz: 0.45, rsx: -0.2, rex: -0.8, rsy: 0.5, hx: 0.2, hy: sin(t * 0.4 + k) * 0.2 }),
  cook: (t, k) => ({ tx: 0.13, hx: 0.22, rsx: -0.82 + sin(t * 4 + k) * 0.08, rex: -0.95 + cos(t * 4 + k) * 0.1, rsz: -0.12 + sin(t * 4 + k) * 0.12, lsx: -0.72, lex: -1.0, lsz: 0.1, ty: sin(t * 2 + k) * 0.05, prop: 'pan' }),
  washdish: (t, k) => ({ tx: 0.2, hx: 0.28, lsx: -0.75, lex: -0.95, lsy: -0.3, rsx: -0.75 + sin(t * 6 + k) * 0.1, rex: -0.95 + cos(t * 6) * 0.14, rsy: 0.35, prop: 'sponge' }),
  wash: (t) => { const c = 0.5 + sin(t * 3) * 0.5; return { tx: 0.42, hx: 0.25, lsx: -0.95 - c * 0.4, rsx: -0.95 - c * 0.4, lex: -1.5 - c * 0.5, rex: -1.5 - c * 0.5, lsy: -0.4, rsy: 0.4 }; },
  reach: (t, k) => ({ rsx: -1.45 + sin(t * 1.6 + k) * 0.35, rex: -0.45, lsx: -0.9 - sin(t * 1.6 + k) * 0.3, lex: -0.8, hx: 0.1 + sin(t * 1.6) * 0.1, tx: 0.08 }),
  clean: (t, k) => ({ tx: 0.24, hx: 0.2, rsx: -0.8 + sin(t * 3 + k) * 0.32, rex: -0.8, lsx: -0.95 + sin(t * 3 + k) * 0.32, lex: -1.1, lsy: -0.4, rsy: 0.35, ty: sin(t * 3 + k) * 0.18, prop: 'broom' }),
  water: (t, k) => ({ rsx: -0.92, rex: -0.45, rsz: -0.1 + sin(t * 1.1 + k) * 0.22, tx: 0.1, hx: 0.24, ty: sin(t * 1.1 + k) * 0.16, prop: 'can' }),
  shower: (t, k) => ({ lsx: -2.55 + sin(t * 5 + k) * 0.12, rsx: -2.55 - sin(t * 5 + k) * 0.12, lex: -1.9, rex: -1.9, hx: -0.12, ty: sin(t * 0.9) * 0.4 }),
  sing: (t, k) => ({ rsx: -1.05, rex: -2.0, rsy: 0.55, lsx: -0.5 - (0.5 + sin(t * 1.1 + k) * 0.5) * 1.7, lsz: 0.55, lex: -0.4, tz: sin(t * 2.2) * 0.09, hx: -0.16 + sin(t * 1.1) * 0.12, ltx: sin(t * 2.2) * 0.06, lkx: 0.12, y: abs(sin(t * 2.2)) * 0.012, prop: 'mic' }),
  dance: (t, k) => { const b = t * 4.6 + k, s = sin(b), m = Math.floor((t * 0.32 + k) % 3); const base: P = { y: abs(s) * 0.055 - 0.045, tz: s * 0.13, ty: sin(b / 2) * 0.25, ltx: -0.18 - Math.max(0, s) * 0.42, lkx: 0.3 + Math.max(0, s) * 0.65, rtx: -0.18 - Math.max(0, -s) * 0.42, rkx: 0.3 + Math.max(0, -s) * 0.65, hz: -s * 0.12, hx: abs(s) * 0.1 }; return m === 0 ? { ...base, lsx: -2.7 + s * 0.25, rsx: -2.7 - s * 0.25, lsz: 0.35, rsz: -0.35, lex: -0.5, rex: -0.5 } : m === 1 ? { ...base, lsx: -1.2 + s * 0.6, rsx: -1.2 - s * 0.6, lex: -1.4, rex: -1.4, lsz: 0.4, rsz: -0.4 } : { ...base, lsx: -0.3, rsx: -1.9 + s * 0.4, rsz: -0.8, lsz: 1.2, lex: -1.1, rex: -0.9 }; },
  celebrate: (t, k) => { const j = abs(sin(t * 5 + k)); return { y: j * 0.16, lsx: -2.8, rsx: -2.8, lsz: 0.35 + sin(t * 9) * 0.15, rsz: -0.35 - sin(t * 9) * 0.15, lex: -0.35, rex: -0.35, ltx: -0.1 - j * 0.25, rtx: -0.1 - j * 0.2, lkx: 0.2 + j * 0.6, rkx: 0.2 + j * 0.5, hx: -0.2 }; },
  punch: (t, k) => { const a = sin(t * 8 + k), l = Math.max(0, a), r = Math.max(0, -a); return { tx: 0.12, ty: a * 0.4, lsx: -1.1 - l * 0.45, lex: -2.1 + l * 1.95, rsx: -1.1 - r * 0.45, rex: -2.1 + r * 1.95, lsy: -0.2, rsy: 0.2, ltx: -0.35, lkx: 0.45, rtx: 0.2, rkx: 0.35, y: -0.03 + abs(a) * 0.02 }; },
  lift: (t, k) => { const a = 0.5 + sin(t * 2.4 + k) * 0.5; return { lsx: -0.1, rsx: -0.1, lex: -0.25 - a * 2, rex: -0.25 - (1 - a) * 2, ltz: 0.12, rtz: -0.12, lkx: 0.1, rkx: 0.1, tx: -0.03, prop: 'dumbbell' }; },
  benchpress: (t, k) => { const a = 0.5 + sin(t * 2.2 + k) * 0.5; return { lie: -PI / 2, lsx: -1.5, rsx: -1.5, lsz: 0.75 - a * 0.45, rsz: -0.75 + a * 0.45, lex: -1.5 + a * 1.35, rex: -1.5 + a * 1.35, ltx: -0.2, rtx: -0.2, lkx: 1.55, rkx: 1.55, ltz: 0.24, rtz: -0.24, prop: 'dumbbell' }; },
  stretch: (t, k) => { const a = sin(t * 0.8 + k); return { lsx: -2.95, rsx: -2.95, lsz: 0.12, rsz: -0.12, lex: -0.1, rex: -0.1, tz: a * 0.42, hz: a * 0.2, ltz: 0.22, rtz: -0.22, y: -0.02 }; },
  swim: (t, k) => { const s = t * 3 + k; return { lie: 1.35, lsx: -1.6 - ((s % 6.283) - PI) * 0.8, rsx: -1.6 - (((s + PI) % 6.283) - PI) * 0.8, lex: -0.35, rex: -0.35, ltx: sin(t * 9) * 0.25, rtx: -sin(t * 9) * 0.25, lkx: 0.2, rkx: 0.2, hx: -0.75, roll: sin(s) * 0.25, y: sin(t * 2 + k) * 0.03 }; },
  plank: (t, k) => ({ lie: 1.42, y: 0.42 + sin(t * 14 + k) * 0.004, lsx: -1.5, rsx: -1.5, lex: -1.5, rex: -1.5, hx: -0.5 }),
  hold: (t, k) => ({ lsx: -1.15, rsx: -1.15, lex: -0.65, rex: -0.65, lsy: -0.12, rsy: 0.12, tz: sin(t * 9 + k) * 0.012 + sin(t * 1.3 + k) * 0.05, hx: 0.08, prop: 'tray' }),
  build: (t, k) => ({ tx: 0.42, hx: 0.12, ltx: -0.35, rtx: -0.35, lkx: 0.65, rkx: 0.65, y: -0.07, lsx: -0.95 + sin(t * 3 + k) * 0.3, rsx: -0.95 - sin(t * 3 + k) * 0.3, lex: -0.7, rex: -0.7, ty: sin(t * 1.5 + k) * 0.25, prop: 'box' }),
  pull: (t, k) => { const a = sin(t * 4 + k * 0.1); return { tx: -0.32 + a * 0.12, lsx: -1.15, rsx: -1.15, lex: -0.6 - a * 0.3, rex: -0.6 - a * 0.3, lsy: -0.25, rsy: 0.25, ltx: -0.6, lkx: 0.75, rtx: 0.05, rkx: 0.4, y: -0.1, hx: 0.1 }; },
  think: (t, k) => ({ rsx: -0.75, rex: -2.25, rsy: 0.45, lsx: -0.55, lex: -1.55, lsy: -0.9, hx: 0.05 + sin(t * 0.9 + k) * 0.08, hz: 0.12, hy: sin(t * 0.7 + k) * 0.25 }),
  read: (t, k) => ({ tx: 0.12, hx: 0.34, hy: sin(t * 0.7 + k) * 0.12, lsx: -0.75, rsx: -0.8 + Math.max(0, sin(t * 0.9 + k)) * 0.16, lex: -0.85, rex: -0.8, lsy: -0.15, rsy: 0.1 }),
};

/** Upper-body layers for conversation. They sit on top of standing or seated poses. */
export const TALK: Record<Anim, (t: number, k: number) => P> = {
  talk: (t, k) => ({ rsx: -0.55 - (0.5 + sin(t * 2.6 + k) * 0.5) * 0.55, rex: -1.25 + sin(t * 3.4 + k) * 0.4, rsz: -0.22, rsy: 0.2, lsx: -0.32 - Math.max(0, sin(t * 1.7 + k)) * 0.4, lex: -0.95, lsz: 0.15, lsy: -0.1, hx: sin(t * 3.1) * 0.07, hz: sin(t * 1.9 + k) * 0.07, tx: 0.03 }),
  listen: (t, k) => ({ hx: 0.03 + Math.max(0, sin(t * 2.2 + k)) * 0.1, hz: 0.09, lsx: -0.1, rsx: -0.1, lex: -0.4, rex: -0.4 }),
  laugh: (t) => ({ tx: -0.1 + sin(t * 13) * 0.04, hx: -0.26 + sin(t * 13) * 0.05, lsx: -0.6, lex: -1.8, lsy: -0.75, rsx: -0.4, rex: -1.3, rsz: -0.25 }),
  argue: (t, k) => ({ tx: 0.13, rsx: -1.4 + sin(t * 7 + k) * 0.22, rex: -0.32, rsz: -0.05, lsx: -0.18, lsz: 0.62, lex: -1.6, lsy: -0.6, hx: 0.05, hz: sin(t * 6) * 0.05 }),
  whisper: (t) => ({ tx: 0.18, tz: 0.08, rsx: -1.15, rex: -2.25, rsy: 0.15, rsz: -0.25, hx: 0.08, hy: sin(t * 0.9) * 0.18, lsx: -0.2, lex: -0.5 }),
  cry: (t) => ({ tx: 0.22 + sin(t * 5) * 0.02, hx: 0.38, lsx: -1.05, rsx: -1.05, lex: -2.3, rex: -2.3, lsy: -0.35, rsy: 0.35 }),
  hug: () => ({ tx: 0.1, lsx: -1.35, rsx: -1.2, lsz: 0.5, rsz: -0.5, lex: -0.95, rex: -0.95, lsy: -0.55, rsy: 0.55, hz: 0.22 }),
  flirt: (t, k) => ({ hz: 0.18 + sin(t * 1.3 + k) * 0.05, hx: 0.05, rsx: -0.95, rex: -2.25, rsz: -0.55, tz: 0.06, lsx: -0.1, lsz: 0.45, lex: -1.5, lsy: 0.7 }),
  shrug: (t) => ({ lsx: -0.35, rsx: -0.35, lsz: 0.42 + sin(t * 3) * 0.05, rsz: -0.42, lex: -1.5, rex: -1.5, lsy: 0.65, rsy: -0.65, hz: 0.15 }),
};
