/** Playable games as plain objects: no DOM and no simulation access, so tests can play them too. Coordinates are in a 340 by 360 board. */
export const W = 340, H = 360;
export { PASS } from '../data/challenges';
export type Sound = 'good' | 'bad' | 'tap';
export type Key = 'left' | 'right' | 'go' | 0 | 1 | 2 | 3;
export interface Game {
  over: boolean; step(dt: number): void; draw(c: CanvasRenderingContext2D): void; score(): number; hud(): string;
  down(x: number, y: number): void; move?(x: number, y: number): void; up?(): void; key?(k: Key, on: boolean): void;
  /** A competent player, used by the tests to prove each game can be passed. */
  bot(): void;
}
export type EngineId = 'lanes' | 'mash' | 'stack' | 'catch' | 'hold' | 'balance' | 'ring' | 'simon' | 'pairs' | 'rhythm' | 'whack' | 'plants' | 'budget';
export interface Skin { good?: string[]; bad?: string[]; a?: string; b?: string; wild?: boolean }
export type Make = (r: () => number, fx: (s: Sound) => void, skin: Skin) => Game;

const INK = '#15141a', YEL = '#ffd400', PINK = '#ff2e88', CYAN = '#19c9e6', LIME = '#a6e22e', RED = '#e8303a', HUES = [PINK, YEL, CYAN, LIME];
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
type C = CanvasRenderingContext2D;
const box = (c: C, x: number, y: number, w: number, h: number, col: string, r = 8, line = true) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); if (line) { c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } };
const text = (c: C, t: string, x: number, y: number, px: number, col = '#fff', font = '"Figtree Variable", Figtree, system-ui, sans-serif', max?: number) => { c.font = `700 ${px}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y, max); };
const icon = (c: C, t: string, x: number, y: number, px: number) => { c.font = `${px}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(t, x, y); };
const bar = (c: C, v: number, col: string) => { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 0, W, 6); c.fillStyle = col; c.fillRect(0, 0, W * cl(v), 6); };
const secs = (v: number) => `${Math.max(0, Math.ceil(v))}s`;

/** Three lanes, things fly at you, change lanes to dodge. */
const lanes: Make = (r, fx, skin) => {
  const T = 24, bad = skin.bad!; let t = 0, next = 0.6, lane = 1, x = 1, hits = 0, safe = 0; const obs: { l: number; y: number; e: string; hit?: boolean }[] = [];
  const go = (d: number) => { lane = cl(lane + d, 0, 2); fx('tap'); };
  const g: Game = { over: false, score: () => cl(t / T) * cl(1 - hits * 0.08), hud: () => `Sapul: ${hits} · ${secs(T - t)}`, down: (px) => go(px < W / 2 ? -1 : 1), key: (k, on) => { if (on && (k === 'left' || k === 'right')) go(k === 'left' ? -1 : 1); },
    step(dt) { t += dt; safe -= dt; x += (lane - x) * Math.min(1, dt * 16); next -= dt; if (next <= 0) { next = Math.max(0.6, 0.95 - t * 0.016); const l = r() < 0.65 ? lane : Math.floor(r() * 3); obs.push({ l, y: -20, e: bad[Math.floor(r() * bad.length)] }); if (t > 9 && r() < 0.25) obs.push({ l: (l + 1 + Math.floor(r() * 2)) % 3, y: -20, e: bad[Math.floor(r() * bad.length)] }); }
      for (const o of obs) { o.y += (205 + t * 6) * dt; if (!o.hit && Math.abs(o.y - 300) < 24 && Math.abs(o.l - x) < 0.5 && safe <= 0) { o.hit = true; hits++; safe = 0.8; fx('bad'); } } while (obs.length && obs[0].y > H + 30) obs.shift(); if (t >= T) g.over = true; },
    draw(c) { for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#3a3940' : '#33323a'; c.fillRect(20 + i * 100, 0, 100, H); } c.strokeStyle = YEL; c.lineWidth = 4; c.setLineDash([22, 20]); c.lineDashOffset = -(t * 260) % 42; for (const q of [120, 220]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, H); c.stroke(); } c.setLineDash([]); for (const o of obs) if (!o.hit) icon(c, o.e, 70 + o.l * 100, o.y, 44); c.globalAlpha = safe > 0 && Math.floor(t * 14) % 2 ? 0.35 : 1; icon(c, skin.a!, 70 + x * 100, 302, 50); c.globalAlpha = 1; bar(c, 1 - t / T, YEL); },
    bot() { const near = (l: number) => Math.max(0, ...obs.filter((o) => !o.hit && o.l === l && o.y < 330).map((o) => o.y)); if (Math.abs(x - lane) > 0.2 || near(lane) < 110) return; const o = [lane - 1, lane + 1].filter((l) => l >= 0 && l <= 2).sort((a, b) => near(a) - near(b))[0]; if (near(o) < near(lane) - 40) go(o - lane); } };
  return g;
};

/** Alternate left and right to out-pull a rival who never stops. */
const mash: Make = (_r, fx, skin) => {
  const T = 15; let t = 0, p = 0, want: 0 | 1 | -1 = -1, last = 0, cool = 0;
  const hit = (s: 0 | 1) => { if (want === -1 || want === s) { p += 0.06; want = s ? 0 : 1; fx('tap'); } else { p -= 0.03; fx('bad'); } last = t; };
  const g: Game = { over: false, score: () => (p >= 1 ? 1 : cl(0.5 + p / 2)), hud: () => `${p >= 0.2 ? 'Lamang ka!' : p < -0.2 ? 'Talo na, bilisan!' : 'Dikit!'} · ${secs(T - t)}`, down: (x) => hit(x < W / 2 ? 0 : 1), key: (k, on) => { if (on && (k === 'left' || k === 'right')) hit(k === 'left' ? 0 : 1); },
    step(dt) { t += dt; p -= (0.15 + t * 0.008) * dt; if (Math.abs(p) >= 1 || t >= T) { p = cl(p, -1, 1); g.over = true; } },
    draw(c) { c.fillStyle = 'rgba(166,226,46,.2)'; c.fillRect(0, 60, W * 0.4, 120); c.fillStyle = 'rgba(232,48,58,.2)'; c.fillRect(W * 0.6, 60, W * 0.4, 120); const x = W / 2 - p * 110, j = t - last < 0.09 ? -4 : 0; c.strokeStyle = '#d8b27a'; c.lineWidth = 9; c.beginPath(); c.moveTo(40 + j, 122); c.lineTo(W - 40 + j, 122); c.stroke(); icon(c, skin.a!, 38 + j, 118, 46); icon(c, skin.b!, W - 38 + j, 118, 46); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, 66); c.lineTo(W / 2, 176); c.stroke(); box(c, x - 9, 96, 18, 52, PINK, 5); ['KALIWA', 'KANAN'].forEach((l, i) => { const on = want === i || want === -1; box(c, 14 + i * 160, 220, 152, 116, on ? YEL : '#4a4752', 16); text(c, l, 90 + i * 160, 278, 24, on ? INK : '#aaa5b2'); }); bar(c, 1 - t / T, YEL); },
    bot() { if (t > cool) { cool = t + 0.2; hit(want === 1 ? 1 : 0); } } };
  return g;
};

/** Drop each plank on the last one. Whatever hangs over is cut off. */
const stack: Make = (_r, fx) => {
  const N = 8, B = 150; let t = 0, x = 60, dir = 1, end = false; const s = [{ x: (W - B) / 2, w: B }]; const n = () => s.length - 1, top = () => s[s.length - 1];
  const drop = () => { if (end) return; const q = top(), a = Math.max(q.x, x), b = Math.min(q.x + q.w, x + q.w); if (b - a < 5) { end = true; fx('bad'); g.over = true; return; } const near = Math.abs(x - q.x) < 6; s.push(near ? { ...q } : { x: a, w: b - a }); fx(near ? 'good' : 'tap'); if (n() >= N) { end = true; g.over = true; } x = n() % 2 ? 0 : W - top().w; dir = n() % 2 ? 1 : -1; };
  const g: Game = { over: false, score: () => (n() / N) * (0.75 + 0.25 * (top().w / B)), hud: () => `Tabla ${n()} ng ${N} · ${secs(30 - t)}`, down: drop, key: (k, on) => { if (on && k === 'go') drop(); },
    step(dt) { t += dt; x += dir * (150 + n() * 18) * dt; if (x < 0) { x = 0; dir = 1; } if (x > W - top().w) { x = W - top().w; dir = -1; } if (t > 30) g.over = true; },
    draw(c) { c.fillStyle = '#1b6f88'; c.fillRect(0, H - 26, W, 26); s.forEach((q, i) => box(c, q.x, H - 54 - i * 28, q.w, 28, i ? HUES[i % 4] : '#a87a48', 4)); if (!g.over) box(c, x, H - 54 - s.length * 28 - 14, top().w, 28, HUES[s.length % 4], 4); bar(c, 1 - t / 30, YEL); },
    bot() { if (Math.abs(x - top().x) < 5) drop(); } };
  return g;
};

/** Slide the pan under good things and away from bad ones. */
const catcher: Make = (r, fx, skin) => {
  const T = 22, good = skin.good!, bad = skin.bad!; let t = 0, x = W / 2, next = 0.3, got = 0, all = 0, wrong = 0; const it: { x: number; y: number; e: string; ok: boolean }[] = [];
  const g: Game = { over: false, score: () => (all ? cl(got / all - wrong * 0.08) : 0), hud: () => `Salo: ${got}/${all}${wrong ? ` · Mali: ${wrong}` : ''} · ${secs(T - t)}`, down: (px) => { x = cl(px, 38, W - 38); }, move: (px) => { x = cl(px, 38, W - 38); }, key: (k, on) => { if (on && (k === 'left' || k === 'right')) x = cl(x + (k === 'left' ? -42 : 42), 38, W - 38); },
    step(dt) { t += dt; next -= dt; if (next <= 0 && t < T - 1.6) { next = Math.max(0.48, 0.74 - t * 0.012); const ok = r() < 0.64, p = ok ? good : bad; it.push({ x: 28 + r() * (W - 56), y: -20, e: p[Math.floor(r() * p.length)], ok }); }
      for (let i = it.length - 1; i >= 0; i--) { const o = it[i]; o.y += (165 + t * 4) * dt; if (o.y > 298 && o.y < 326 && Math.abs(o.x - x) < 44) { if (o.ok) { got++; all++; fx('good'); } else { wrong++; fx('bad'); } it.splice(i, 1); } else if (o.y > H + 16) { if (o.ok) all++; it.splice(i, 1); } } if (t >= T) g.over = true; },
    draw(c) { c.fillStyle = '#6a6478'; c.fillRect(0, 0, W, H); box(c, 8, 14, W - 16, 34, 'rgba(255,255,255,.12)', 8, false); good.forEach((e, i) => icon(c, e, W / 2 + (i - (good.length - 1) / 2) * 38, 32, 23)); for (const o of it) icon(c, o.e, o.x, o.y, 36); c.fillStyle = '#0c0b10'; c.beginPath(); c.ellipse(x, 322, 44, 15, 0, 0, 7); c.fill(); c.strokeStyle = '#8b8894'; c.lineWidth = 5; c.stroke(); box(c, x + 40, 317, 34, 9, '#a87a48', 4, false); bar(c, 1 - t / T, YEL); },
    bot() { const n = it.filter((o) => o.ok && o.y < 324).sort((a, b) => b.y - a.y)[0]; if (n) x += cl(n.x - x, -14, 14); } };
  return g;
};

/** Hold to rise, let go to fall. Stay inside the gold band. */
const hold: Make = (r, _fx, skin) => {
  const T = 20, ph = r() * 6, wild = !!skin.wild; let t = 0, v = 0.1, vel = 0, on = false, inside = 0; const hist: [number, number][] = []; const mid = (q: number) => (wild ? 0.52 + 0.24 * Math.sin(q * 0.85 + ph) * Math.sin(q * 0.31 + 1) + 0.09 * Math.sin(q * 1.9) : 0.55 + 0.2 * Math.sin(q * 0.55 + ph)), B = wild ? 0.13 : 0.12;
  const g: Game = { over: false, score: () => cl(inside / (T * 0.85)), hud: () => `${Math.abs(v - mid(t)) < B ? 'Sakto!' : v < mid(t) ? 'Kulang!' : 'Sobra!'} · ${secs(T - t)}`, down: () => { on = true; }, up: () => { on = false; }, key: (k, d) => { if (k === 'go') on = d; },
    step(dt) { t += dt; vel += (on ? 1.7 : -1.5) * dt; vel *= 1 - 1.4 * dt; v += vel * dt; if (v < 0 || v > 1) { v = cl(v); vel = 0; } if (Math.abs(v - mid(t)) < B) inside += dt; hist.push([t, v]); while (hist[0][0] < t - 1.4) hist.shift(); if (t >= T) g.over = true; },
    draw(c) { const Y = (q: number) => 330 - q * 290, X = (q: number) => 130 + (q - t) * 85; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(i * 8.5, Y(mid(t + (i * 8.5 - 130) / 85) + B)); for (let i = 40; i >= 0; i--) c.lineTo(i * 8.5, Y(mid(t + (i * 8.5 - 130) / 85) - B)); c.closePath(); c.fillStyle = 'rgba(255,212,0,.32)'; c.fill(); c.strokeStyle = YEL; c.lineWidth = 3; c.stroke(); c.strokeStyle = PINK; c.lineWidth = 5; c.beginPath(); hist.forEach(([q, k]) => c.lineTo(X(q), Y(k))); c.stroke(); icon(c, skin.a!, 130, Y(v), 38); bar(c, 1 - t / T, YEL); },
    bot() { on = v + vel * 0.35 < mid(t + 0.3); } };
  return g;
};

/** Keep a tray of glasses level while people push you around. */
const balance: Make = (r, fx) => {
  const T = 20; let t = 0, a = 0.06 * (r() < 0.5 ? -1 : 1), v = 0, push = 0, gust = 2.4, note = 0;
  const g: Game = { over: false, score: () => cl(t / T), hud: () => `Tibay: ${Math.floor(t)}s ng ${T}s`, down: (x) => { push = x < W / 2 ? -1 : 1; }, move: (x) => { if (push) push = x < W / 2 ? -1 : 1; }, up: () => { push = 0; }, key: (k, on) => { if (k === 'left' || k === 'right') push = on ? (k === 'left' ? -1 : 1) : 0; },
    step(dt) { t += dt; note -= dt; gust -= dt; if (gust <= 0) { gust = 1.7 + r() * 1.5; v += (r() < 0.5 ? -1 : 1) * (0.35 + t * 0.018); note = 0.7; fx('tap'); } v += (2.7 * Math.min(1, 0.25 + t * 0.15) * a + push * 4) * dt; v *= 1 - 0.5 * dt; a += v * dt; if (Math.abs(a) >= 1) { a = Math.sign(a); fx('bad'); g.over = true; } if (t >= T) { t = T; g.over = true; } },
    draw(c) { c.fillStyle = '#1b6f88'; c.fillRect(0, 300, W, 60); icon(c, '🧍', W / 2, 252, 84); c.save(); c.translate(W / 2, 176); c.rotate(a * 0.62); box(c, -92, -6, 184, 13, '#c9ccd2', 6); for (let i = 0; i < 4; i++) icon(c, '🥤', -60 + i * 40, -28, 34); c.restore(); box(c, 50, 30, 240, 14, '#37343e', 7); c.fillStyle = LIME; c.fillRect(140, 33, 60, 8); c.fillStyle = Math.abs(a) > 0.6 ? RED : YEL; c.beginPath(); c.arc(W / 2 + a * 112, 37, 10, 0, 7); c.fill(); if (note > 0) text(c, 'Huy, tulak!', W / 2, 74, 20, PINK); text(c, '◀', 32, 330, 34, push < 0 ? YEL : '#fff'); text(c, '▶', W - 32, 330, 34, push > 0 ? YEL : '#fff'); },
    bot() { const e = a + v * 0.45; push = Math.abs(e) < 0.03 ? 0 : e > 0 ? -1 : 1; } };
  return g;
};

/** Breathe on the beat: tap when the ring closes on the circle. */
const ring: Make = (_r, fx, skin) => {
  const N = 12; let i = 0, q = 0, sum = 0, tapped = false, say = ''; const len = () => 1.6 - i * 0.06; const err = () => q - len() * 0.75;
  const tap = () => { if (tapped || g.over) return; tapped = true; const s = cl(1 - Math.max(0, Math.abs(err()) - 0.04) / 0.24); sum += s; say = s > 0.85 ? 'Perfect!' : s > 0.4 ? 'Pwede na' : 'Sablay'; fx(s > 0.4 ? 'good' : 'bad'); };
  const g: Game = { over: false, score: () => cl(sum / N / 0.9), hud: () => `Hinga ${Math.min(i + 1, N)} ng ${N}`, down: tap, key: (k, on) => { if (on && k === 'go') tap(); },
    step(dt) { q += dt; if (q >= len()) { if (!tapped) { say = 'Nakalimutang huminga!'; fx('bad'); } q = 0; tapped = false; if (++i >= N) g.over = true; } },
    draw(c) { const k = cl(1 - q / (len() * 0.75), -0.4, 1); c.fillStyle = tapped ? LIME : PINK; c.beginPath(); c.arc(W / 2, 170, 52, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); icon(c, skin.a!, W / 2, 172, 52); if (!tapped) { c.strokeStyle = YEL; c.lineWidth = 8; c.beginPath(); c.arc(W / 2, 170, Math.max(8, 54 + k * 100), 0, 7); c.stroke(); } text(c, say, W / 2, 318, 24, YEL); bar(c, 1 - i / N, YEL); },
    bot() { if (Math.abs(err()) < 0.05) tap(); } };
  return g;
};

/** Watch the order, then repeat it. One more each round. */
const simon: Make = (r, fx, skin) => {
  const seq = Array.from({ length: 7 }, () => Math.floor(r() * 4)), e = skin.good!; let len = 3, at = 0, q = -0.7, mine = false, lit = -1, off = 0, idle = 0, full = false, shown = -1;
  const pad = (x: number, y: number) => (x < W / 2 ? 0 : 1) + (y < H / 2 + 8 ? 0 : 2);
  const tap = (k: number) => { if (!mine || g.over) return; idle = 0; lit = k; off = 0.2; if (seq[at] !== k) { fx('bad'); g.over = true; return; } at++; fx('tap'); if (at === len) { fx('good'); if (len === 7) { full = true; g.over = true; return; } len++; at = 0; mine = false; q = -0.8; shown = -1; } };
  const g: Game = { over: false, score: () => (full ? 1 : cl((len - 3 + at / len) / 5)), hud: () => (mine ? `Ulitin: ${at} ng ${len}` : `Tandaan ang ${len}...`), down: (x, y) => tap(pad(x, y)), key: (k, on) => { if (on && typeof k === 'number') tap(k); },
    step(dt) { off -= dt; if (off <= 0) lit = -1; if (mine) { idle += dt; if (idle > 7) g.over = true; return; } q += dt; const i = Math.floor(q / 0.58); if (q >= 0 && i !== shown) { shown = i; if (i < len) { lit = seq[i]; off = 0.38; fx('tap'); } else { mine = true; idle = 0; } } },
    draw(c) { for (let k = 0; k < 4; k++) { const x = 12 + (k % 2) * 162, y = 18 + (k > 1 ? 1 : 0) * 170; c.globalAlpha = lit === k ? 1 : mine ? 0.62 : 0.34; box(c, x, y, 154, 160, HUES[k], 18); c.globalAlpha = lit === k ? 1 : 0.85; icon(c, e[k], x + 77, y + 82, lit === k ? 70 : 54); } c.globalAlpha = 1; },
    bot() { if (mine && off <= 0) tap(seq[at]); } };
  return g;
};

/** Find the matching pairs after one look. */
const pairs: Make = (r, fx, skin) => {
  const e = skin.good!.slice(0, 6), d = [...e, ...e].map((v) => [r(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]), T = 40, up: number[] = [], done = new Set<number>(); let t = -2.8, miss = 0, hide = 0, cool = 0;
  const tap = (i: number) => { if (t < 0 || hide > 0 || done.has(i) || up.includes(i) || i < 0 || i > 11) return; up.push(i); fx('tap'); if (up.length === 2) { if (d[up[0]] === d[up[1]]) { done.add(up[0]); done.add(up[1]); up.length = 0; fx('good'); if (done.size === 12) g.over = true; } else { miss++; hide = 0.65; fx('bad'); } } };
  const g: Game = { over: false, score: () => cl((done.size / 12) * (1 - 0.05 * Math.max(0, miss - 3))), hud: () => (t < 0 ? 'Tandaan ang pwesto...' : `Pares: ${done.size / 2} ng 6 · Mali: ${miss} · ${secs(T - t)}`), down: (x, y) => { const cx = Math.floor((x - 8) / 82), cy = Math.floor((y - 20) / 112); if (cx >= 0 && cx < 4 && cy >= 0 && cy < 3) tap(cy * 4 + cx); },
    step(dt) { t += dt; if (hide > 0 && (hide -= dt) <= 0) up.length = 0; if (t >= T) g.over = true; },
    draw(c) { d.forEach((v, i) => { const x = 10 + (i % 4) * 82, y = 22 + Math.floor(i / 4) * 112, open = t < 0 || up.includes(i) || done.has(i); c.globalAlpha = done.has(i) ? 0.45 : 1; box(c, x, y, 74, 104, open ? '#fffdf7' : HUES[(i + Math.floor(i / 4)) % 4], 10); if (open) icon(c, v, x + 37, y + 54, 42); else text(c, '?', x + 37, y + 54, 34, INK); c.globalAlpha = 1; }); bar(c, t < 0 ? 1 : 1 - t / T, YEL); },
    bot() { if (t < 0 || hide > 0 || t < cool) return; cool = t + 0.5; const i = up.length ? d.findIndex((v, k) => v === d[up[0]] && k !== up[0]) : d.findIndex((_, k) => !done.has(k)); tap(i); } };
  return g;
};

/** Four lanes of steps. Tap each one on the line. */
const rhythm: Make = (r, fx) => {
  const T = 22, LINE = 288, SP = 175, notes: { l: number; at: number; s?: number }[] = []; let t = 0, off = 0, say = '', lit = -1, gl = 0; for (let q = 2; q < T - 0.6; q += Math.max(0.42, 0.62 - q * 0.008)) notes.push({ l: Math.floor(r() * 4), at: q });
  const tap = (l: number) => { lit = l; gl = 0.12; const n = notes.find((x) => x.s === undefined && x.l === l && Math.abs(x.at - t) < 0.24); if (!n) { off++; say = 'Sala!'; fx('bad'); return; } const d = Math.abs(n.at - t); n.s = d < 0.1 ? 1 : 0.65; say = d < 0.1 ? 'Perfect!' : 'Ayos'; fx('tap'); };
  const g: Game = { over: false, score: () => cl((notes.reduce((x, n) => x + (n.s ?? 0), 0) - off * 0.4) / (notes.length * 0.9)), hud: () => `Tama: ${notes.filter((n) => n.s).length}/${notes.length} · ${secs(T - t)}`, down: (x) => tap(cl(Math.floor(x / 85), 0, 3)), key: (k, on) => { if (on && typeof k === 'number') tap(k); },
    step(dt) { t += dt; gl -= dt; for (const n of notes) if (n.s === undefined && t - n.at > 0.24) { n.s = 0; say = 'Lampas!'; } if (t >= T) g.over = true; },
    draw(c) { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2b2932' : '#24222a'; c.fillRect(i * 85, 0, 85, H); box(c, i * 85 + 6, LINE - 24, 73, 48, lit === i && gl > 0 ? HUES[i] : 'rgba(255,255,255,.14)', 12); text(c, '←↓↑→'[i], i * 85 + 42, LINE, 28); } for (const n of notes) if (n.s === undefined) { const y = LINE - (n.at - t) * SP; if (y > -30) { box(c, n.l * 85 + 9, y - 19, 67, 38, HUES[n.l], 10); text(c, '←↓↑→'[n.l], n.l * 85 + 42, y, 26, INK); } } text(c, say, W / 2, 338, 19, YEL); bar(c, 1 - t / T, YEL); },
    bot() { const n = notes.find((x) => x.s === undefined && Math.abs(x.at - t) < 0.04); if (n) tap(n.l); } };
  return g;
};

/** Mess appears all over. Clean it fast, and leave the cat alone. */
const whack: Make = (r, fx, skin) => {
  const T = 22, cells: ({ e: string; ok: boolean; life: number } | null)[] = Array(12).fill(null), pop: { i: number; t: number; ok: boolean }[] = []; let t = 0, next = 0.4, got = 0, all = 0, wrong = 0, cool = 0;
  const tap = (i: number) => { const q = cells[i]; if (!q) return; cells[i] = null; pop.push({ i, t: 0.3, ok: q.ok }); if (q.ok) { got++; fx('good'); } else { wrong++; fx('bad'); } };
  const g: Game = { over: false, score: () => (all ? cl((got / all) * 1.05 - wrong * 0.07) : 0), hud: () => `Linis: ${got}${wrong ? ` · Mali: ${wrong}` : ''} · ${secs(T - t)}`, down: (x, y) => { const a = Math.floor((x - 8) / 108), b = Math.floor((y - 16) / 85); if (a >= 0 && a < 3 && b >= 0 && b < 4) tap(b * 3 + a); },
    step(dt) { t += dt; next -= dt; if (next <= 0 && t < T - 1) { next = Math.max(0.4, 0.68 - t * 0.014); const free = cells.map((q, i) => (q ? -1 : i)).filter((i) => i >= 0), ok = r() < 0.76; if (free.length) { const p = ok ? skin.good! : skin.bad!; cells[free[Math.floor(r() * free.length)]] = { e: p[Math.floor(r() * p.length)], ok, life: Math.max(1.05, 1.7 - t * 0.03) }; if (ok) all++; } } cells.forEach((q, i) => { if (q && (q.life -= dt) <= 0) cells[i] = null; }); for (let i = pop.length - 1; i >= 0; i--) if ((pop[i].t -= dt) <= 0) pop.splice(i, 1); if (t >= T) g.over = true; },
    draw(c) { cells.forEach((q, i) => { const x = 10 + (i % 3) * 108, y = 18 + Math.floor(i / 3) * 85; box(c, x, y, 104, 80, (i + Math.floor(i / 3)) % 2 ? '#c9a06c' : '#d8b484', 8); const p = pop.find((z) => z.i === i); if (p) text(c, p.ok ? 'Kintab!' : 'Hoy!', x + 52, y + 40, 20, p.ok ? '#0f6b3a' : RED); else if (q) icon(c, q.e, x + 52, y + 42, 46); }); bar(c, 1 - t / T, YEL); },
    bot() { if (t < cool) return; const i = cells.findIndex((q) => q?.ok && q.life < 1.3); if (i >= 0) { cool = t + 0.22; tap(i); } } };
  return g;
};

/** Six pots drying at different speeds. Water the thirsty, never the soaked. */
const plants: Make = (r, fx) => {
  const T = 24, p = Array.from({ length: 6 }, () => ({ m: 0.5 + r() * 0.3, d: 0.08 + r() * 0.05, wet: 0 })); let t = 0, ok = 0, cool = 0;
  const tap = (i: number) => { const q = p[i]; if (!q) return; q.m += 0.4; if (q.m > 1) { q.m = 1; q.wet = 2.2; fx('bad'); } else fx('tap'); };
  const good = (q: (typeof p)[0]) => q.m > 0.22 && q.wet <= 0; const g: Game = { over: false, score: () => cl(ok / (6 * T * 0.92)), hud: () => `Buhay: ${p.filter(good).length} ng 6 · ${secs(T - t)}`, down: (x, y) => { const a = Math.floor((x - 8) / 108), b = Math.floor((y - 16) / 170); if (a >= 0 && a < 3 && b >= 0 && b < 2) tap(b * 3 + a); },
    step(dt) { t += dt; for (const q of p) { if (good(q)) ok += dt; q.wet -= dt; q.m = Math.max(0, q.m - q.d * (1 + t * 0.045) * dt); } if (t >= T) g.over = true; },
    draw(c) { p.forEach((q, i) => { const x = 10 + (i % 3) * 108, y = 18 + Math.floor(i / 3) * 170; box(c, x, y, 104, 162, good(q) ? '#cfe8b8' : q.wet > 0 ? '#9fd4ee' : '#e3c9a0', 10); icon(c, q.wet > 0 ? '🌊' : q.m > 0.22 ? '🪴' : '🥀', x + 52, y + 66, 62); box(c, x + 12, y + 126, 80, 18, '#fff', 6); c.fillStyle = q.m > 0.22 ? (q.m > 0.6 ? '#0e7fa3' : '#1b8f50') : RED; c.fillRect(x + 14, y + 128, 76 * q.m, 14); }); bar(c, 1 - t / T, YEL); },
    bot() { if (t < cool) return; const i = p.findIndex((q) => q.m < 0.5); if (i >= 0) { cool = t + 0.3; tap(i); } } };
  return g;
};

/** Spend as close to the budget as possible without going over. Three rounds. */
const budget: Make = (r, fx, skin) => {
  const LEN = 16; let round = 0, t = 0, sum = 0, max = 0, wait = 0, say = ''; let items: { e: string; p: number; on: boolean }[] = [];
  const deal = () => { const e = [...skin.good!].sort(() => r() - 0.5); items = Array.from({ length: 6 }, (_, i) => ({ e: e[i], p: 5 * Math.round(9 + r() * 32), on: false })); const k = [0, 1, 2, 3, 4, 5].sort(() => r() - 0.5).slice(0, 3 + (round > 1 ? 1 : 0)); max = k.reduce((x, i) => x + items[i].p, 0); t = 0; };
  const total = () => items.reduce((x, i) => x + (i.on ? i.p : 0), 0), val = () => (total() > max ? 0 : cl(1 - (1 - total() / max) * 3));
  const send = () => { if (wait > 0) return; const v = val(); sum += v; say = total() > max ? 'Lampas sa budget!' : v > 0.95 ? 'Sakto! Wais!' : v > 0.6 ? 'Pwede na' : 'Kulang ang ulam'; fx(v > 0.6 ? 'good' : 'bad'); wait = 0.9; };
  const g: Game = { over: false, score: () => sum / 3, hud: () => `Listahan ${Math.min(3, round + 1)} ng 3 · ${secs(LEN - t)}`, down: (x, y) => { if (wait > 0) return; if (y > 308) { send(); return; } const a = Math.floor((x - 8) / 108), b = Math.floor((y - 70) / 116); if (a >= 0 && a < 3 && b >= 0 && b < 2) { const i = items[b * 3 + a]; i.on = !i.on; fx('tap'); } }, key: (k, on) => { if (on && k === 'go') send(); },
    step(dt) { if (wait > 0) { if ((wait -= dt) <= 0) { if (++round >= 3) g.over = true; else deal(); } return; } t += dt; if (t >= LEN) send(); },
    draw(c) { const o = total() > max; text(c, wait > 0 ? say : `₱${total()} ng ₱${max}`, W / 2, 38, 27, o ? '#ff8b95' : YEL); items.forEach((i, k) => { const x = 10 + (k % 3) * 108, y = 70 + Math.floor(k / 3) * 116; box(c, x, y, 104, 108, i.on ? LIME : '#fffdf7', 10); icon(c, i.e, x + 52, y + 44, 42); text(c, `₱${i.p}`, x + 52, y + 88, 19, INK); }); box(c, 60, 310, 220, 42, PINK, 10); text(c, 'Bayad na!', W / 2, 332, 20); bar(c, 1 - t / LEN, YEL); },
    bot() { if (wait > 0) return; let best = 0, bv = -1; for (let m = 0; m < 64; m++) { const v = items.reduce((x, i, k) => x + (m >> k & 1 ? i.p : 0), 0); if (v <= max && v > bv) { bv = v; best = m; } } items.forEach((i, k) => { i.on = !!(best >> k & 1); }); send(); } };
  deal(); return g;
};
export const ENGINES: Record<EngineId, Make> = { lanes, mash, stack, catch: catcher, hold, balance, ring, simon, pairs, rhythm, whack, plants, budget };
