import { score, THEMES, type SceneId } from '../data/music';
import { VOICE, type VoiceId } from '../data/voice';
import { Director, sceneOf } from '../sim/scene';
import { roomAt } from '../data/houseLayout';
import { FEEDS } from '../data/cctv';
import { useStore } from '../store/game';
import { view } from './view';
import { playDrum, playNote, room } from './synth';

/** Original music and interface sounds, all synthesised. Themes live in src/data/music.ts; scene choice in src/sim/scene.ts. */
interface Bus { id: SceneId; dry: GainNode; send: GainNode; bar: number; next: number }
let ctx: AudioContext | null = null, music: GainNode | null = null, fx: GainNode | null = null, hall: ConvolverNode | null = null, bus: Bus | null = null, trial: SceneId | null = null, vols = { m: 0.35, s: 0.6, v: 0.9 };
let voice: GainNode | null = null, talking: AudioBufferSourceNode | null = null; const clips = new Map<VoiceId, Promise<AudioBuffer>>();
const director = new Director(), AHEAD = 1.3, FADE = 1.1;

export function unlock() {
  if (typeof AudioContext === 'undefined') return; if (ctx) { void ctx.resume(); return; }
  ctx = new AudioContext(); music = ctx.createGain(); fx = ctx.createGain(); hall = room(ctx); const glue = ctx.createDynamicsCompressor(); hall.connect(music); music.connect(glue).connect(ctx.destination); fx.connect(ctx.destination); setVolumes(vols.m, vols.s, vols.v);
  document.addEventListener('visibilitychange', () => void (document.hidden ? ctx?.suspend() : ctx?.resume())); beat(); window.setInterval(beat, 250);
}
export function setVolumes(m: number, s: number, v = vols.v) { vols = { m, s, v }; if (voice) voice.gain.value = v; if (music && ctx) music.gain.setTargetAtTime(m * 1.4, ctx.currentTime, 0.05); if (fx) fx.gain.value = s * 0.4; }

/** Schedules one bar of a theme. Exported so a theme can be rendered offline. */
export function scheduleBar(c: BaseAudioContext, id: SceneId, bar: number, at: number, dry: AudioNode, send: AudioNode) {
  const t = THEMES[id], s = score(id), b = s[bar % s.length], q = 60 / t.bpm;
  const both = c.createGain(); both.gain.value = t.gain; both.connect(dry); both.connect(send);
  // Drums skip the reverb so the groove stays tight.
  const tight = c.createGain(); tight.gain.value = t.gain; tight.connect(dry);
  for (const n of b.notes) playNote(c, both, n.v, n.midi, at + n.at * q, n.len * q, n.vol); for (const h of b.hits) playDrum(c, h.d === 'heart' || h.d === 'taiko' ? both : tight, h.d, at + h.at * q, h.vol);
  return 4 * q;
}
function open(id: SceneId) {
  const c = ctx!, t = c.currentTime, old = bus; if (old) for (const g of [old.dry, old.send]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, FADE / 4); window.setTimeout(() => g.disconnect(), FADE * 1500); }
  const dry = c.createGain(), send = c.createGain(); dry.connect(music!); send.connect(hall!); send.gain.value = THEMES[id].reverb; dry.gain.setValueAtTime(0, t); dry.gain.linearRampToValueAtTime(1, t + (old ? 0.5 : 0.05)); bus = { id, dry, send, bar: 0, next: t + (old ? 0.3 : 0.1) };
}
function watching() {
  const s = useStore.getState(), g = s.game; if (!g || s.screen !== 'live') return sceneOf(null); const w = view.world?.walk, f = FEEDS[s.feed - 1];
  // Dollhouse follows the selected housemate; walking and CCTV follow the room on screen.
  return sceneOf(g, { who: s.cam === 'cctv' ? null : g.playerId ?? (s.cam === 'doll' ? s.selected : null), room: s.cam === 'walk' && w ? roomAt(w.x, w.z) : s.cam === 'cctv' && f ? roomAt(f.look[0], f.look[2]) : null });
}
function beat() {
  if (!ctx || !music || ctx.state !== 'running') return; const id = trial ?? director.update(watching(), ctx.currentTime); if (vols.m === 0) return;
  if (bus?.id !== id) open(id); const b = bus!; if (b.next < ctx.currentTime) b.next = ctx.currentTime + 0.05; while (b.next < ctx.currentTime + AHEAD) { b.next += scheduleBar(ctx, id, b.bar, b.next, b.dry, b.send); b.bar++; }
}
export const nowPlaying = () => bus?.id ?? null;
/** Auditions one theme from Settings; null hands the music back to the scene. */
export function preview(id: SceneId | null) { trial = id; if (id) unlock(); beat(); }

/** Plays one of Yah's lines and lowers the music under it. A new line replaces the one still playing. */
export async function speak(id: VoiceId) {
  if (!ctx || !vols.v || ctx.state !== 'running') return; const c = ctx;
  if (!voice) { voice = c.createGain(); voice.gain.value = vols.v; voice.connect(c.destination); }
  try {
    let p = clips.get(id); if (!p) { p = fetch(`${import.meta.env.BASE_URL}voice/${id}.mp3`).then((r) => { if (!r.ok) throw new Error(`voice ${id}: ${r.status}`); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)); clips.set(id, p); }
    const buf = await p, n = c.createBufferSource(); talking?.stop(); talking = n; n.buffer = buf; n.connect(voice); n.start(c.currentTime + 0.05); music?.gain.setTargetAtTime(vols.m * 0.45, c.currentTime, 0.08); document.documentElement.dataset.yah = VOICE[id];
    n.onended = () => { if (talking !== n) return; talking = null; delete document.documentElement.dataset.yah; music?.gain.setTargetAtTime(vols.m * 1.4, c.currentTime, 0.25); };
  } catch { clips.delete(id); /* Offline or blocked: the text is on screen anyway. */ }
}
function blip(f: number, t: number, d: number, v: number) { if (!ctx || !fx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(fx); o.start(t); o.stop(t + d + 0.05); }
const SFX = { tap: [[880, 0, 0.06]], good: [[660, 0, 0.12], [990, 0.09, 0.18]], bad: [[220, 0, 0.16], [185, 0.1, 0.2]], open: [[523, 0, 0.15], [659, 0.1, 0.15], [784, 0.2, 0.3]], gong: [[392, 0, 0.5], [588, 0.12, 0.7]], win: [[523, 0, 0.2], [659, 0.14, 0.2], [784, 0.28, 0.2], [1046, 0.42, 0.7]] };
export function sfx(k: keyof typeof SFX) { if (!ctx || !vols.s) return; for (const [f, d, l] of SFX[k]) blip(f, ctx.currentTime + d, l, k === 'tap' ? 0.12 : 0.4); }
