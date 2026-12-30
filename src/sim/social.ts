import type { EmotionId, EventType, GameEvent, GameState, Housemate, Memory, MemoryType, RelDim, Relationship, Rumor, RumorKind, Penalty } from './types';
import { REL_DIMS } from './types';
import { chance, clamp, newId, pick } from './rng';

/** Shared state helpers: lookups, relationships, memories, emotions, rumors and the event log. */
export const H = (s: GameState, id: string): Housemate => s.housemates.find((h) => h.id === id)!;
export const inHouse = (s: GameState) => s.housemates.filter((h) => h.status === 'in');
export const dayOf = (t: number) => Math.floor(t / 1440) + 1;
export const hourOf = (t: number) => (t % 1440) / 60;
export const atTime = (day: number, hour: number) => (day - 1) * 1440 + hour * 60;

export function newRel(): Relationship {
  return { friendship: 0, trust: 30, respect: 35, attraction: 0, jealousy: 0, resentment: 0, rivalry: 0, loyalty: 0, last: -9999, history: [] };
}
export function rel(s: GameState, a: string, b: string): Relationship { return (s.rels[`${a}>${b}`] ??= newRel()); }

const LO: Partial<Record<RelDim, number>> = { friendship: -100 };
/** Applies a gradual change. Gains shrink near the extremes and one event can never move a value by more than 18. */
export function bump(s: GameState, a: string, b: string, d: Partial<Record<RelDim, number>>, reason?: string) {
  const r = rel(s, a, b); let net = 0;
  for (const k of REL_DIMS) {
    const v = d[k]; if (!v) continue;
    const damp = v > 0 ? 1 - Math.max(0, r[k]) / 130 : 1;
    const delta = Math.max(-18, Math.min(18, v * damp));
    r[k] = clamp(r[k] + delta, LO[k] ?? 0, 100);
    net += (k === 'jealousy' || k === 'resentment' || k === 'rivalry' ? -1 : 1) * delta;
  }
  if (reason && Math.abs(net) >= 2) {
    r.history.push({ t: s.time, text: reason, delta: Math.round(net) });
    if (r.history.length > 14) r.history.shift();
  }
}
export const canRomance = (a: Housemate, b: Housemate) => a.likes.includes(b.gender) && b.likes.includes(a.gender) && a.age >= 18 && b.age >= 18;
export const coupleOf = (s: GameState, id: string) => s.couples.find((c) => c.a === id || c.b === id);
export const partnerOf = (s: GameState, id: string) => { const c = coupleOf(s, id); return c ? (c.a === id ? c.b : c.a) : undefined; };
export const allied = (s: GameState, a: string, b: string) => s.alliances.some((x) => x.members.includes(a) && x.members.includes(b));

/** Overall warmth from a to b, roughly -100..100. */
export function warmth(s: GameState, a: string, b: string): number {
  const r = rel(s, a, b);
  return r.friendship * 0.6 + (r.trust - 30) * 0.25 + r.loyalty * 0.15 + r.attraction * 0.15 - r.resentment * 0.6 - r.rivalry * 0.25 - r.jealousy * 0.2;
}
export function relLabel(s: GameState, a: string, b: string): string {
  const r = rel(s, a, b);
  if (partnerOf(s, a) === b) return 'Mag-jowa';
  if (r.resentment > 55) return 'Kaaway';
  if (r.rivalry > 50) return 'Karibal';
  if (r.friendship > 65 && r.trust > 55) return 'Best friend';
  if (r.attraction > 45 && r.friendship > 15) return 'May gusto';
  if (allied(s, a, b)) return 'Ka-alyansa';
  if (r.friendship > 35) return 'Tropa';
  if (r.friendship < -25 || r.resentment > 30) return 'Hindi kasundo';
  if (r.friendship > 12) return 'Kasundo';
  return 'Kakilala';
}

export function feel(h: Housemate, e: EmotionId, v: number) { h.emotions[e] = clamp(h.emotions[e] + v); }
export function dominant(h: Housemate): { id: EmotionId; v: number } | null {
  let best: EmotionId = 'happy', v = 0;
  for (const k in h.emotions) { const e = k as EmotionId; if (h.emotions[e] > v) { v = h.emotions[e]; best = e; } }
  return v >= 18 ? { id: best, v } : null;
}
export const NEG: EmotionId[] = ['irritated', 'anxious', 'embarrassed', 'lonely', 'jealous', 'sad', 'overwhelmed'];

export function remember(s: GameState, h: Housemate, type: MemoryType, who: string[], valence: number, importance: number, text: string, about?: string) {
  const same = h.memories.find((m) => m.type === type && m.about === about && s.time - m.t < 720 && m.who.join() === who.join());
  if (same) { same.t = s.time; same.importance = clamp(Math.max(same.importance, importance) + 3); same.valence = (same.valence + valence) / 2; return; }
  h.memories.push({ id: newId(s), t: s.time, type, who, valence, importance, text, about });
  if (h.memories.length > 48) {
    // Forget the least important, oldest memory rather than simply the oldest.
    let wi = 0, wv = Infinity;
    h.memories.forEach((m, i) => { const v = memoryStrength(s, m); if (v < wv) { wv = v; wi = i; } });
    h.memories.splice(wi, 1);
  }
}
export const memoryStrength = (s: GameState, m: Memory) => m.importance * Math.exp(-(s.time - m.t) / (1440 * (1 + m.importance / 18)));
/** Strongest memories involving any of the given people. */
export function recall(s: GameState, h: Housemate, who?: string, filter?: (m: Memory) => boolean): Memory[] {
  return h.memories.filter((m) => (!who || m.who.includes(who) || m.about === who) && (!filter || filter(m)))
    .sort((a, b) => memoryStrength(s, b) - memoryStrength(s, a));
}

type Hook = (s: GameState, e: GameEvent) => void;
const hooks: Hook[] = [];
/** The audience system subscribes here so every reaction comes from a real event. */
export const onEvent = (h: Hook) => { hooks.push(h); };
export function emit(s: GameState, type: EventType, who: string[], text: string, drama: number, valence: number, extra: Partial<GameEvent> = {}): GameEvent {
  const e: GameEvent = { id: newId(s), t: s.time, type, who, text, drama, valence, ...extra };
  s.events.push(e);
  if (s.events.length > 420) {
    const i = s.events.findIndex((x) => !x.big && x.drama < 40);
    s.events.splice(i < 0 ? 0 : i, 1);
  }
  for (const h of hooks) h(s, e);
  return e;
}

export function addRumor(s: GameState, kind: RumorKind, about: string, origin: string, text: string, truth: boolean, other?: string): Rumor {
  const ex = s.rumors.find((r) => r.kind === kind && r.about === about && r.other === other && !r.exposed);
  if (ex) { if (!ex.knownBy.includes(origin)) ex.knownBy.push(origin); return ex; }
  const r: Rumor = { id: newId(s), kind, about, other, truth, origin, text, knownBy: [origin], exposed: false, t: s.time };
  s.rumors.push(r); if (s.rumors.length > 60) s.rumors.shift();
  return r;
}

/** Someone learns a secret or rumor about themselves is going around. */
export function exposeTo(s: GameState, r: Rumor, victim: Housemate, source: string, teller?: string) {
  r.exposed = true; if (!r.knownBy.includes(victim.id)) r.knownBy.push(victim.id);
  if (source === victim.id) return;
  const src = H(s, source);
  feel(victim, r.kind === 'secret' || r.kind === 'crush' ? 'embarrassed' : 'irritated', 35); feel(victim, 'irritated', 20);
  bump(s, victim.id, source, { trust: -14, resentment: r.truth ? 15 : 18, friendship: -8 }, `Nalaman niyang si ${src.nickname} ang nagkalat ng chismis`);
  remember(s, victim, 'exposed', [source], -8, 82, `Si ${src.nickname} pala ang nagkalat: “${r.text}”`, r.other);
  emit(s, 'exposed', [victim.id, source], `Nabuking ni ${victim.nickname} na si ${src.nickname} ang nagkalat ng chismis tungkol sa kanya${teller && teller !== source ? `. Si ${H(s, teller).nickname} ang nagsabi` : ''}.`, 72, -2, { big: true });
}

export function makeRumor(s: GameState, h: Housemate): Rumor | null {
  // Observed facts first; low honesty can invent or twist.
  const opts: (() => Rumor)[] = [];
  for (const a of inHouse(s)) {
    if (a.id === h.id) continue;
    for (const b of inHouse(s)) {
      if (b.id === a.id || b.id === h.id) continue;
      const r = rel(s, a.id, b.id);
      if (r.attraction > 38) opts.push(() => addRumor(s, 'crush', a.id, h.id, `May gusto si ${a.nickname} kay ${b.nickname}`, true, b.id));
      if (r.resentment > 28) opts.push(() => addRumor(s, 'badmouth', a.id, h.id, `Inis na inis si ${a.nickname} kay ${b.nickname}`, true, b.id));
    }
  }
  for (const al of s.alliances) if (al.members.length > 1 && (!al.members.includes(h.id) || h.traits.honesty < 45)) opts.push(() => addRumor(s, 'alliance', al.members[0], h.id, `May alyansa sina ${al.members.map((m) => H(s, m).nickname).join(' at ')}`, true, al.members[1]));
  if (h.traits.honesty < 62 && chance(s, 0.4)) {
    const o = inHouse(s).filter((x) => x.id !== h.id);
    if (o.length > 1) { const a = pick(s, o), b = pick(s, o.filter((x) => x.id !== a.id)); opts.push(() => addRumor(s, chance(s, 0.5) ? 'vote' : 'badmouth', a.id, h.id, `Ino-nominate daw ni ${a.nickname} si ${b.nickname}`, false, b.id)); }
  }
  return opts.length ? pick(s, opts)() : null;
}

/** Active discipline points: severity of every upheld violation in the last seven in-game days. */
export const strikes = (s: GameState, id: string) => s.discipline.log.reduce((n, v) => n + (v.who.includes(id) && v.status !== 'dismissed' && s.time - v.t < 10080 ? v.severity : 0), 0);
export const penaltyOf = (s: GameState, id: string, kind?: Penalty['kind']) => s.discipline.penalties.find((p) => p.who === id && p.status === 'active' && (!kind || p.kind === kind));
/** Fun activities taken away by the "privilege" punishment. */
export const PRIVILEGES = ['tv', 'videogame', 'karaoke', 'swim'];
