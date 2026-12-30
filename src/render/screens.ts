import { nameplate } from './graffiti';
import { GAME } from '../data/brand';
import * as THREE from 'three';
import type { GameState } from '../sim/types';
import { challengeById } from '../data/challenges';
import { voteShare } from '../sim/show';
import { crownPath } from './textures';

/** Two live displays inside the house: the LED broadcast wall in the sala and the arena scoreboard. */
export const CHANNELS = ['Live', 'TrendPH', 'Botohan', 'Schedule'] as const;
const F = (n: number) => `${n}px "Lilita One", sans-serif`, B = (n: number, w = 700) => `${w} ${n}px "Figtree Variable", sans-serif`;
const clock = (t: number) => { const h = Math.floor((t % 1440) / 60); return `${h % 12 || 12}:${String(Math.floor(t % 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number, max: number) { const words = text.split(' '); let line = '', n = 0; for (const word of words) { const t = line ? `${line} ${word}` : word; if (c.measureText(t).width > w && line) { c.fillText(n === max - 1 ? `${line}...` : line, x, y + n * lh); if (++n >= max) return n; line = word; } else line = t; } c.fillText(line, x, y + n * lh); return n + 1; }
export class Screens {
  channel = 0; private seed = 7; private last = ''; private at = -1;
  led = this.tex(1024, 512); board = this.tex(1536, 384);
  private tex(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  next() { this.channel = (this.channel + 1) % CHANNELS.length; this.at = -1; return CHANNELS[this.channel]; }
  update(g: GameState, t: number) { if (t - this.at < 1 && this.at >= 0) return; this.at = t; const key = `${this.channel}|${Math.floor(g.time)}|${g.house.style}`; if (key === this.last) return; this.last = key; this.wall(g); this.score(g); this.led.needsUpdate = this.board.needsUpdate = true; }
  private name = (g: GameState, id: string) => g.housemates.find((h) => h.id === id)?.nickname ?? '?';
  private wall(g: GameState) {
    const c = (this.led.image as HTMLCanvasElement).getContext('2d')!, S = g.season, gr = c.createLinearGradient(0, 0, 1024, 512); gr.addColorStop(0, '#231f20'); gr.addColorStop(0.55, '#3b2526'); gr.addColorStop(1, '#a32f22'); c.fillStyle = gr; c.fillRect(0, 0, 1024, 512); c.fillStyle = 'rgba(18,15,16,.82)'; c.fillRect(0, 0, 1024, 84); c.fillRect(0, 440, 1024, 72); c.textAlign = 'left'; c.fillStyle = '#ffc72e'; crownPath(c, 56, 42, 24); c.fill(); c.font = F(42); c.fillText(GAME, 98, 57); c.fillStyle = '#fff'; c.textAlign = 'right'; c.font = B(34); c.fillText(`Day ${Math.floor(g.time / 1440) + 1}  ${clock(g.time)}`, 996, 54); c.textAlign = 'left';
    const rows = (list: [string, string][]) => list.slice(0, 5).forEach(([a, b], i) => { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(32, 162 + i * 54, 960, 46); c.fillStyle = '#fff'; c.font = B(31); c.fillText(a.length > 40 ? `${a.slice(0, 39)}...` : a, 50, 196 + i * 54); c.textAlign = 'right'; c.fillStyle = '#ffd75c'; c.fillText(b, 976, 196 + i * 54); c.textAlign = 'left'; }); const head = (t: string) => { c.fillStyle = '#ffd75c'; c.font = F(44); c.fillText(t, 32, 140); };
    const ev = [...g.events].reverse().find((e) => e.drama >= 14 && e.type !== 'confession');
    if (this.channel === 1) { head('Trending ngayon'); rows(g.social.trends.map((x) => [x.tag, `${Math.round(x.posts / 1000)}K posts`])); }
    else if (this.channel === 2) { const sh = voteShare(g), v = S.voting; head(v ? (v.mode === 'winner' ? 'Sino ang Big Winner?' : 'Sino ang mananatili?') : 'Wala pang botohan'); if (v) rows(v.nominees.map((i): [string, number] => [this.name(g, i), sh[i] ?? 0]).sort((a, b) => b[1] - a[1]).map(([n, p]) => [n, `${Math.round(p * 100)}%`])); }
    else if (this.channel === 3) { head(`Week ${S.week}`); rows(S.schedule.filter((x) => x.type !== 'mission').map((x) => [x.label, `Day ${Math.floor(x.t / 1440) + 1}, ${clock(x.t)}`])); }
    else { c.fillStyle = '#e02a4c'; c.fillRect(32, 112, 112, 46); c.fillStyle = '#fff'; c.font = F(32); c.fillText('LIVE', 52, 147); c.font = F(52); wrap(c, ev?.text ?? 'Mabuhay! Simula na ng bagong season.', 32, 226, 960, 62, 4); }
    c.fillStyle = '#fff'; c.font = B(27); const post = g.social.posts.at(-1); wrap(c, post ? `${post.handle}: ${post.text}` : S.title, 32, 485, 960, 30, 1);
  }
  private score(g: GameState) {
    this.seed = 7;
    const c = (this.board.image as HTMLCanvasElement).getContext('2d')!, S = g.season, w = S.weeklyTask, L = S.live?.challenge; c.fillStyle = '#231f20'; c.fillRect(0, 0, 1536, 384); const gr = c.createLinearGradient(0, 0, 470, 384); gr.addColorStop(0, '#2c2a33'); gr.addColorStop(1, '#15141a'); c.fillStyle = gr; c.fillRect(0, 0, 430, 384); c.textAlign = 'center'; c.fillStyle = '#ffc72e'; crownPath(c, 215, 58, 34); c.fill(); nameplate(c, () => ((this.seed = (this.seed * 16807) % 2147483647) - 1) / 2147483646, 215, 240, 400, 250); c.lineJoin = 'round';
    c.textAlign = 'left'; c.fillStyle = '#ffd75c'; c.font = F(40); c.fillText(L ? challengeById(L.id).name : w ? `Weekly task: ${w.name}` : `Week ${S.week}`, 466, 60);
    if (!L && w) { const p = Math.min(1, w.progress / w.goal); c.fillStyle = '#4a4243'; c.fillRect(466, 84, 1034, 50); c.fillStyle = w.done ? (w.success ? '#2fc276' : '#e84360') : '#ffc72e'; c.fillRect(466, 84, 1034 * p, 50); c.fillStyle = '#fff'; c.font = B(32, 800); c.strokeStyle = '#160c44'; c.lineWidth = 7; const tx = w.done ? (w.success ? 'PASADO' : 'BAGSAK') : `${Math.round(p * 100)}%`; c.strokeText(tx, 484, 121); c.fillText(tx, 484, 121); }
    const rows: [string, string][] = L ? Object.keys(L.rounds[0] ?? {}).map((id): [string, number] => [id, L.rounds.reduce((n, r) => n + (r[id] ?? 0), 0)]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => [this.name(g, id), String(n)]) : [...g.housemates].filter((h) => h.status !== 'evicted').sort((a, b) => b.stats.wins - a.stats.wins || b.popularity - a.popularity).slice(0, 8).map((h) => [h.nickname, `${h.stats.wins} panalo`]); if (L && !rows.length) rows.push(['Naghahanda ang lahat', '']);
    rows.forEach(([a, b], i) => { const x = 466 + (i % 2) * 526, y = 156 + Math.floor(i / 2) * 55; c.fillStyle = i ? '#383132' : '#147f8d'; c.fillRect(x, y, 508, 47); c.fillStyle = '#fff'; c.font = B(31); c.fillText(`${i + 1}. ${a}`, x + 14, y + 34); c.textAlign = 'right'; c.fillStyle = '#ffd75c'; c.fillText(b, x + 494, y + 34); c.textAlign = 'left'; });
  }
  dispose() { this.led.dispose(); this.board.dispose(); }
}
