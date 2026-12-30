import type { Drum, Voice } from '../data/music';

/** Small software instruments. They take any audio context, so a theme can also be rendered offline and measured. */
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
interface Kit { noise: AudioBuffer; strings: Map<string, AudioBuffer> }
const kits = new WeakMap<BaseAudioContext, Kit>();
function kit(c: BaseAudioContext): Kit {
  let k = kits.get(c); if (!k) { const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; k = { noise, strings: new Map() }; kits.set(c, k); } return k;
}
/** Plucked string (Karplus-Strong), rendered once per pitch and then reused. */
function pluck(c: BaseAudioContext, midi: number, soft: boolean): AudioBuffer {
  const k = kit(c), key = `${midi}${soft}`; let b = k.strings.get(key); if (b) return b;
  const sr = c.sampleRate, n = Math.floor(sr * (soft ? 2.2 : 0.9)), p = sr / hz(midi) - 0.5, N = Math.max(2, Math.floor(p)), frac = p - N, ring = new Float32Array(N + 1); b = c.createBuffer(1, n, sr); const o = b.getChannelData(0); let last = 0, prev = 0;
  for (let i = 0; i <= N; i++) { last += (Math.random() * 2 - 1 - last) * (soft ? 0.45 : 0.75); ring[i] = last; }
  const keep = soft ? 0.997 : 0.988; let peak = 0; for (let i = 0; i < n; i++) { const a = i % (N + 1), y = ring[a], z = ring[(a + 1) % (N + 1)], v = (y * (1 - frac) + z * frac); ring[a] = keep * 0.5 * (v + prev); prev = v; o[i] = v; peak = Math.max(peak, Math.abs(v)); }
  for (let i = 0; i < n; i++) o[i] *= (0.9 / (peak || 1)) * Math.min(1, (n - i) / (sr * 0.05)); k.strings.set(key, b); return b;
}
function env(c: BaseAudioContext, out: AudioNode, t: number, a: number, len: number, rel: number, v: number, decay = 0): GainNode {
  const g = c.createGain(), hold = Math.max(t + a + 0.01, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (decay) g.gain.exponentialRampToValueAtTime(Math.max(0.0005, v * decay), hold); else g.gain.setValueAtTime(v, hold); g.gain.linearRampToValueAtTime(0, hold + rel); g.connect(out); return g;
}
function osc(c: BaseAudioContext, out: AudioNode, type: OscillatorType, f: number, t: number, end: number, detune = 0) { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune; o.connect(out); o.start(t); o.stop(end); return o; }
function low(c: BaseAudioContext, out: AudioNode, f: number, q = 0.7) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; }

export function playNote(c: BaseAudioContext, out: AudioNode, v: Voice, midi: number, t: number, len: number, vol: number) {
  const f = hz(midi);
  switch (v) {
    case 'guitar': case 'uke': { const s = c.createBufferSource(), g = c.createGain(), soft = v === 'guitar'; s.buffer = pluck(c, midi, soft); g.gain.value = vol; s.connect(low(c, g, soft ? 3200 : 4200)); g.connect(out); s.start(t); break; }
    case 'piano': case 'epiano': { const e = v === 'epiano', d = Math.max(len, e ? 0.9 : 1.6), g = env(c, out, t, 0.006, d, 0.25, vol, 0.03), l = low(c, g, e ? 1500 : Math.min(5200, f * 6)); osc(c, l, e ? 'sine' : 'triangle', f, t, t + d + 0.3); const h = env(c, l, t, 0.004, d * 0.45, 0.1, e ? 0.22 : 0.3, 0.02); osc(c, h, 'sine', f * 2, t, t + d); if (!e) osc(c, h, 'sine', f * 3.01, t, t + d); break; }
    case 'strings': { const g = env(c, out, t, Math.min(0.35, len * 0.35), len, 0.5, vol), l = low(c, g, 1500); for (const d of [-9, 8]) osc(c, l, 'sawtooth', f, t, t + len + 0.6, d); break; }
    case 'pizz': { const g = env(c, out, t, 0.003, 0.2, 0.05, vol, 0.01); osc(c, g, 'triangle', f, t, t + 0.3); const h = env(c, out, t, 0.002, 0.04, 0.02, vol * 0.3, 0.05); osc(c, h, 'sine', f * 3, t, t + 0.1); break; }
    case 'bass': { const d = Math.max(0.16, len * 0.95), g = env(c, out, t, 0.01, d, 0.06, vol, 0.35); osc(c, g, 'sine', f, t, t + d + 0.1); const h = env(c, out, t, 0.008, d * 0.6, 0.05, vol * 0.25, 0.1); osc(c, h, 'triangle', f * 2, t, t + d + 0.1); break; }
    case 'pulse': { const g = env(c, out, t, 0.006, Math.max(0.12, len * 0.8), 0.05, vol, 0.2), l = low(c, g, 900, 4); l.frequency.setValueAtTime(1100, t); l.frequency.exponentialRampToValueAtTime(220, t + 0.16); osc(c, l, 'sawtooth', f, t, t + 0.4 + len); osc(c, l, 'square', f, t, t + 0.4 + len, 6); break; }
    case 'lead': { const d = len * 0.9, g = env(c, out, t, 0.012, d, 0.09, vol, 0.45), l = low(c, g, 2600); osc(c, l, 'square', f, t, t + d + 0.12, -5); osc(c, l, 'triangle', f, t, t + d + 0.12, 5); break; }
    case 'flute': { const d = len * 0.96, g = env(c, out, t, 0.05, d, 0.12, vol), o = osc(c, g, 'triangle', f, t, t + d + 0.2), m = c.createGain(); m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(f * 0.006, t + 0.35); osc(c, m, 'sine', 5.2, t, t + d + 0.2); m.connect(o.frequency); break; }
    case 'bell': { const d = Math.max(1.1, len), g = env(c, out, t, 0.003, d, 0.1, vol, 0.01); osc(c, g, 'sine', f, t, t + d + 0.1); const h = env(c, out, t, 0.002, 0.35, 0.05, vol * 0.35, 0.02); osc(c, h, 'sine', f * 2.76, t, t + 0.45); break; }
    case 'brass': { const d = len * 0.92, g = env(c, out, t, 0.035, d, 0.1, vol, 0.6), l = low(c, g, 700, 1.2); l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(2600, t + 0.09); l.frequency.linearRampToValueAtTime(1400, t + 0.09 + d); for (const x of [-7, 6]) osc(c, l, 'sawtooth', f, t, t + d + 0.15, x); break; }
  }
}

function hiss(c: BaseAudioContext, out: AudioNode, type: BiquadFilterType, f: number, t: number, len: number, vol: number, q = 0.8) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = kit(c).noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.8); s.stop(t + len + 0.02); }
function thump(c: BaseAudioContext, out: AudioNode, from: number, to: number, t: number, len: number, vol: number) { const g = c.createGain(), o = osc(c, g, 'sine', from, t, t + len + 0.02); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * 0.4); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + len); g.connect(out); }
export function playDrum(c: BaseAudioContext, out: AudioNode, d: Drum, t: number, vol: number) {
  switch (d) {
    case 'kick': thump(c, out, 140, 46, t, 0.28, vol); break;
    case 'snare': thump(c, out, 210, 150, t, 0.12, vol * 0.7); hiss(c, out, 'highpass', 1500, t, 0.17, vol); break;
    case 'clap': for (const x of [0, 0.011, 0.023]) hiss(c, out, 'bandpass', 1500, t + x, x ? 0.14 : 0.03, vol, 1.1); break;
    case 'hat': hiss(c, out, 'highpass', 7500, t, 0.045, vol); break;
    case 'shaker': hiss(c, out, 'bandpass', 6200, t, 0.07, vol, 0.9); break;
    case 'snap': hiss(c, out, 'bandpass', 2300, t, 0.07, vol, 3.5); thump(c, out, 1700, 1100, t, 0.03, vol * 0.25); break;
    // The upper partial keeps the heartbeat audible on phone speakers.
    case 'heart': thump(c, out, 78, 42, t, 0.3, vol); thump(c, out, 170, 95, t, 0.12, vol * 0.35); break;
    case 'taiko': thump(c, out, 120, 58, t, 0.5, vol); hiss(c, out, 'lowpass', 500, t, 0.09, vol * 0.5); break;
    case 'crash': hiss(c, out, 'highpass', 4200, t, 1.6, vol); break;
    case 'crackle': for (let i = 0; i < 7; i++) hiss(c, out, 'highpass', 3000, t + Math.random() * 2.8, 0.006, vol * (0.4 + Math.random())); break;
  }
}
/** A short room, built from decaying noise. */
export function room(c: BaseAudioContext): ConvolverNode { const n = Math.floor(c.sampleRate * 2.1), b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * 0.45; d[i] = y * (1 - i / n) ** 3.2; } } const v = c.createConvolver(); v.buffer = b; return v; }
