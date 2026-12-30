import type { ActionState, GameState, Housemate, IntentId, NeedId } from './types';
import { bedOf, OBJECTS, OBJ, roomAt, type HouseObject } from '../data/houseLayout';
import { ACTIONS, ACTION, isNight, type ActionDef } from './actions';
import { compat, interruptible, startConversation } from './conversation';
import { allied, canRomance, coupleOf, dominant, hourOf, inHouse, memoryStrength, partnerOf, rel, warmth , PRIVILEGES, penaltyOf } from './social';
import { chance, clamp, range, rnd } from './rng';
import { findPath, lineClear, nearestOpen, sameSpace } from './nav';
import { MISSIONS } from '../data/challenges';

const INTENT_IDS: IntentId[] = ['chat', 'joke', 'compliment', 'deep_talk', 'gossip', 'roast', 'flirt', 'confess_feelings', 'argue', 'confront', 'apologize', 'comfort', 'strategize', 'hug'];
const tr = (h: Housemate, k: keyof Housemate['traits']) => (h.traits[k] - 50) / 50;

export function slotTaken(s: GameState, objId: string, slot: number, except?: string) {
  return s.housemates.some((h) => h.id !== except && h.status === 'in' && h.action?.objId === objId && h.action.slot === slot);
}
/** Closest free slot of any of the object types this action accepts. */
export function freeSlot(s: GameState, h: Housemate, d: ActionDef, only?: string): { obj: HouseObject; slot: number; dist: number } | null {
  let best: { obj: HouseObject; slot: number; dist: number } | null = null;
  for (const o of OBJECTS) {
    if (only ? o.id !== only : !d.objs.includes(o.type)) continue;
    if (d.id === 'sleep' && !only && o.id !== bedOf(h.bed).obj) continue;
    const slots = d.id === 'clean' ? [{ x: o.x, z: o.z }] : o.slots;
    slots.forEach((sl, i) => {
      if (slotTaken(s, o.id, i, h.id) || (d.id === 'sleep' && !only && i !== bedOf(h.bed).slot)) return;
      const dist = Math.hypot(sl.x - h.x, sl.z - h.z) + rnd(s) * 5;
      if (!best || dist < best.dist) best = { obj: o, slot: i, dist };
    });
  }
  return best;
}

export const urgency = (v: number) => ((100 - v) / 100) ** 2.1;
const WEIGHT: Record<NeedId, number> = { hunger: 1.45, energy: 1.3, hygiene: 1, fun: 0.95, social: 1, comfort: 0.7 };
export function needRelief(h: Housemate, gain: Partial<Record<NeedId, number>>): number {
  let u = 0;
  for (const k in gain) { const n = k as NeedId; u += Math.min(gain[n]!, 105 - h.needs[n]) * urgency(h.needs[n]) * WEIGHT[n]; }
  return u;
}

export interface Option { kind: 'act' | 'social'; id: string; target?: string; score: number; obj?: string; slot?: number }

/** Scores every solo activity and every intent toward every reachable housemate. */
export function options(s: GameState, h: Housemate): Option[] {
  const out: Option[] = []; const mission = s.season.missions.find((m) => m.who === h.id && m.status === 'active'); const mdef = mission && MISSIONS.find((m) => m.kind === mission.kind);
  const barred = penaltyOf(s, h.id, 'privilege'), chores = penaltyOf(s, h.id, 'chores');
  for (const d of ACTIONS) {
    let b = d.bias(s, h); if (b === -Infinity) continue;
    if (mdef?.action === d.id) b += 15; if (barred && PRIVILEGES.includes(d.id)) continue; if (chores && ['clean', 'dishes', 'laundry'].includes(d.id)) b += 16;
    if ((h.cooldowns[d.id] ?? 0) > s.time) b -= 22 * Math.min(1, (h.cooldowns[d.id] - s.time) / 90);
    const score = needRelief(h, d.gain) + b; if (score < 1) continue;
    out.push({ kind: 'act', id: d.id, score });
  }
  const night = isNight(s.time) ? -26 : 0; const need = urgency(h.needs.social) * 30; const emo = dominant(h);
  for (const o of inHouse(s)) {
    if (o.id === h.id || !interruptible(o)) continue;
    const r = rel(s, h.id, o.id), w = warmth(s, h.id, o.id), dist = Math.hypot(o.x - h.x, o.z - h.z), base = need + night - dist * 0.22 + tr(h, 'sociability') * 5 + (o.id === s.playerId ? 2 : 0);
    const od = dominant(o), sadly = od && ['sad', 'lonely', 'anxious', 'embarrassed', 'overwhelmed'].includes(od.id) ? od.v : 0; const c = compat(h, o);
    const add = (id: IntentId, v: number) => {
      if (mdef?.intent === id && (!mission!.target || mission!.target === o.id)) v += 20;
      if ((h.cooldowns[`${id}:${o.id}`] ?? 0) > s.time) return; if ((h.cooldowns[`i:${id}`] ?? 0) > s.time) v -= 14; v -= (h.cooldowns.lastIntent === INTENT_IDS.indexOf(id) ? 4 : 0);
      const score = base + v; if (score > 1) out.push({ kind: 'social', id, target: o.id, score });
    };
    add('chat', 5.5 + w * 0.1 + c * 4);
    add('joke', 0.5 + tr(h, 'humor') * 10 + w * 0.06 + (emo?.id === 'happy' ? 3 : 0));
    add('compliment', 0 + tr(h, 'empathy') * 7 + w * 0.07 + (h.voice === 'flirt' ? 3 : 0));
    if (r.friendship > 14) add('deep_talk', 0 + tr(h, 'honesty') * 4 + r.trust * 0.12 + (hourOf(s.time) > 20 ? 5 : 0) + (emo && ['sad', 'lonely', 'anxious'].includes(emo.id) ? emo.v * 0.14 : 0));
    add('gossip', 0.5 + (h.voice === 'marites' ? 12 : 0) + (h.voice === 'clout_chaser' ? 4 : 0) + tr(h, 'impulsiveness') * 5 - tr(h, 'honesty') * 2 + w * 0.05);
    add('roast', -3 + (h.voice === 'kanal_comedian' ? 9 : 0) + tr(h, 'humor') * 5 + tr(h, 'impulsiveness') * 3 + r.rivalry * 0.07 - tr(h, 'empathy') * 3);
    if (s.season.rules.romance && canRomance(h, o)) {
      const taken = partnerOf(s, o.id), mine = coupleOf(s, h.id); const block = (taken && taken !== h.id) || (mine && partnerOf(s, h.id) !== o.id) ? -16 + tr(h, 'impulsiveness') * 7 - tr(h, 'honesty') * 5 : 0;
      add('flirt', -8 + r.attraction * 0.27 + (h.voice === 'flirt' ? 8 : 0) + tr(h, 'confidence') * 4 + c * 3 + w * 0.05 + block);
      if (r.attraction > 56 && r.friendship > 28 && !mine && !taken) add('confess_feelings', -4 + (r.attraction - 50) * 0.5 + tr(h, 'confidence') * 8);
    }
    const anger = h.emotions.irritated * 0.13;
    add('argue', -12 + r.resentment * 0.36 + r.rivalry * 0.08 + r.jealousy * 0.13 + anger + tr(h, 'impulsiveness') * 7 - tr(h, 'patience') * 5 - w * 0.1);
    const grudge = h.memories.find((m) => (m.type === 'exposed' || m.type === 'betrayed') && m.who[0] === o.id && s.time - m.t < 4320);
    if (grudge) add('confront', -10 + memoryStrength(s, grudge) * 0.34 + tr(h, 'confidence') * 7 + tr(h, 'honesty') * 4);
    const fought = h.memories.some((m) => ['argued', 'roasted', 'betrayed', 'exposed'].includes(m.type) && m.valence < -3 && m.who.includes(o.id));
    if (fought) add('apologize', -5 + rel(s, o.id, h.id).resentment * 0.2 + tr(h, 'empathy') * 9 + tr(h, 'honesty') * 4 - h.emotions.irritated * 0.16 + r.friendship * 0.13 - r.resentment * 0.1);
    if (sadly > 22) add('comfort', 1 + sadly * 0.2 + tr(h, 'empathy') * 11 + w * 0.1);
    const nomSoon = s.season.schedule.some((e) => e.type === 'nomination' && e.t > s.time && e.t - s.time < 2000);
    if (s.season.phase === 'running' && !allied(s, h.id, o.id)) add('strategize', -16 + tr(h, 'ambition') * 9 + (h.voice === 'strategist' ? 8 : 0) + r.trust * 0.14 + (nomSoon ? 6 : 0)); else if (nomSoon) add('strategize', -6 + tr(h, 'ambition') * 5);
    if (r.friendship > 30 || partnerOf(s, h.id) === o.id) add('hug', -3 + w * 0.12 + tr(h, 'empathy') * 5 + sadly * 0.08);
  }
  return out;
}

export function decide(s: GameState, h: Housemate): Option | null {
  const opts = options(s, h).sort((a, b) => b.score - a.score).slice(0, 6);
  if (!opts.length) return null;
  // Softmax over the best few: sensible but not robotic. Impulsive people are noisier.
  const temp = 2.6 + h.traits.impulsiveness / 26, top = opts[0].score; let total = 0;
  const ws = opts.map((o) => { const w = Math.exp((o.score - top) / temp); total += w; return w; });
  let r = rnd(s) * total; for (let i = 0; i < opts.length; i++) { r -= ws[i]; if (r <= 0) return opts[i]; }
  return opts[0];
}

export function walkTo(s: GameState, h: Housemate, x: number, z: number): boolean {
  const p = findPath(h.x, h.z, x, z); if (!p) return false; h.path = p; h.moving = p.length > 0; void s; return true;
}

/** Sends a housemate to use an object. */
export function beginObject(s: GameState, h: Housemate, id: string, source: ActionState['source'], only?: string): boolean {
  const d = ACTION.get(id); if (!d) return false; const f = freeSlot(s, h, d, only); if (!f) return false;
  const p = id === 'clean' ? nearestOpen(f.obj.x + (rnd(s) - 0.5) * f.obj.w, f.obj.z + f.obj.d / 2 + 0.3) : [f.obj.slots[f.slot].x, f.obj.slots[f.slot].z];
  if (!walkTo(s, h, p[0], p[1])) return false;
  h.asleep = false; h.action = { def: id, stage: 'goto', source, objId: f.obj.id, slot: f.slot, startedAt: s.time, endsAt: 0 }; return true;
}
export function beginSocial(s: GameState, h: Housemate, target: string, intent: IntentId, source: ActionState['source']): boolean {
  const o = s.housemates.find((x) => x.id === target); if (!o || o.status !== 'in') return false;
  const d = Math.hypot(o.x - h.x, o.z - h.z);
  // Already together (same sofa, same table): talk without getting up.
  if (d < 2.4 && sameSpace(h.x, h.z, o.x, o.z) && !h.moving && interruptible(o)) { const keep = h.action; if (startConversation(s, h, o, intent)) { if (!keep) h.action = null; return true; } return false; }
  const [x, z] = spotNear(s, h, o); if (!walkTo(s, h, x, z)) return false;
  h.asleep = false; h.action = { def: 'social', stage: 'goto', source, targetId: target, intent, startedAt: s.time, endsAt: s.time + 45 }; return true;
}
export function spotNear(s: GameState, h: Housemate, o: Housemate): [number, number] {
  const a0 = Math.atan2(h.x - o.x, h.z - o.z); const others = inHouse(s).filter((x) => x.id !== h.id && x.id !== o.id);
  for (const off of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, 3.1]) { const x = o.x + Math.sin(a0 + off) * 1.05, z = o.z + Math.cos(a0 + off) * 1.05, [nx, nz] = nearestOpen(x, z, others); if (Math.hypot(nx - o.x, nz - o.z) < 1.9 && Math.hypot(nx - o.x, nz - o.z) > 0.55 && sameSpace(nx, nz, o.x, o.z)) return [nx, nz]; }
  return nearestOpen(o.x, o.z, [o, ...others]);
}

export function think(s: GameState, h: Housemate) {
  h.nextThink = s.time + range(s, 1.5, 4);
  if (h.id === s.playerId && (!s.freeWill || s.time < (h.cooldowns.idle ?? 0))) return;
  const o = decide(s, h); if (!o) return;
  if (o.kind === 'act') beginObject(s, h, o.id, 'ai'); else { h.cooldowns.lastIntent = INTENT_IDS.indexOf(o.id as IntentId); beginSocial(s, h, o.target!, o.id as IntentId, 'ai'); }
}

/** Advances the current action: arrival, duration, need gains and completion. */
export function tickAction(s: GameState, h: Housemate, dt: number) {
  const a = h.action;
  if (!a) {
    if (h.queue.length && h.convo === null) { const q = h.queue.shift()!; if (q.def === 'goto') { walkTo(s, h, q.x!, q.z!); h.action = { ...q, stage: 'goto', startedAt: s.time }; } else if (q.def === 'social') beginSocial(s, h, q.targetId!, q.intent!, 'player'); else beginObject(s, h, q.def, 'player', q.objId); h.cooldowns.idle = s.time + 25; }
    else if (h.convo === null && s.time >= h.nextThink) think(s, h);
    return;
  }
  if (a.source === 'show') return;
  if (a.stage === 'goto') {
    if (a.def === 'social') {
      const o = s.housemates.find((x) => x.id === a.targetId);
      if (h.convo !== null) return;
      if (!o || o.status !== 'in' || s.time > a.endsAt) { h.action = null; h.path = []; h.moving = false; return; }
      const d = Math.hypot(o.x - h.x, o.z - h.z);
      if (d < 1.75 && sameSpace(h.x, h.z, o.x, o.z)) {
        if (interruptible(o)) { h.path = []; h.moving = false; a.stage = 'do'; if (!startConversation(s, h, o, a.intent!)) h.action = null; }
        else if (!h.moving && s.time - (a.wait ??= s.time) > 9) h.action = null;
      } else if (!h.moving || (o.moving && chance(s, 0.05))) { const [x, z] = spotNear(s, h, o); if (!walkTo(s, h, x, z)) h.action = null; }
      return;
    }
    if (h.moving) return;
    if (a.def === 'goto') { h.action = null; return; }
    const d = ACTION.get(a.def)!, o = OBJ.get(a.objId!)!;
    a.stage = 'do'; a.startedAt = s.time; a.endsAt = s.time + range(s, d.dur[0], d.dur[1]);
    h.face = a.def === 'clean' ? Math.atan2(o.x - h.x, o.z - h.z) : o.slots[a.slot!].face;
    if (a.def === 'sleep' || a.def === 'nap') { h.asleep = true; if (a.def === 'sleep') a.endsAt = wakeTime(s, h); }
    return;
  }
  if (a.def === 'social') { if (h.convo === null) h.action = null; return; }
  const d = ACTION.get(a.def)!; const total = Math.max(1, a.def === 'sleep' ? 430 : a.endsAt - a.startedAt);
  for (const k in d.gain) { const n = k as NeedId; h.needs[n] = clamp(h.needs[n] + (d.gain[n]! / total) * dt); }
  const wt = s.season.weeklyTask; if (wt && !wt.done && wt.metric === a.def) { wt.progress += dt; wt.by ??= {}; wt.by[h.id] = (wt.by[h.id] ?? 0) + dt; }
  if (s.time >= a.endsAt && h.convo === null) finish(s, h);
}
export function finish(s: GameState, h: Housemate) {
  const a = h.action; if (!a) return; const d = ACTION.get(a.def);
  if (d && a.stage === 'do') { d.done?.(s, h, s.time - a.startedAt); h.cooldowns[a.def] = s.time + (a.def === 'sleep' ? 600 : 100 + rnd(s) * 60); onDone?.(s, h, a.def); }
  h.asleep = false; h.action = null; h.nextThink = s.time + range(s, 0.5, 2.5);
}
let onDone: ((s: GameState, h: Housemate, def: string) => void) | null = null;
export const setActionDone = (f: typeof onDone) => { onDone = f; };
function wakeTime(s: GameState, h: Housemate) { const h0 = hourOf(s.time), day = Math.floor(s.time / 1440) + (h0 > 12 ? 1 : 0); return Math.max(s.time + 120, day * 1440 + h.wakeAt + range(s, -25, 35)); }

const SPEED = 1.35;
/** Path following with light local avoidance. */
export function move(s: GameState, h: Housemate, dt: number) {
  if (!h.path.length) { h.moving = false; return; }
  let left = SPEED * dt * (h.action?.source === 'show' ? 1.25 : 1); h.moving = true;
  while (left > 0 && h.path.length) {
    const [tx, tz] = h.path[0], dx = tx - h.x, dz = tz - h.z, d = Math.hypot(dx, dz);
    if (d <= left) { h.x = tx; h.z = tz; left -= d; h.path.shift(); continue; }
    h.x += (dx / d) * left; h.z += (dz / d) * left; h.face = Math.atan2(dx, dz); left = 0;
  }
  if (!h.path.length) { h.moving = false; return; }
  for (const o of s.housemates) {
    if (o === h || o.status !== 'in' || o.asleep) continue; const dx = h.x - o.x, dz = h.z - o.z, d2 = dx * dx + dz * dz; if (d2 > 0.22 || d2 < 1e-6) continue;
    const d = Math.sqrt(d2), push = (0.47 - d) * Math.min(1, dt * 5), fx = Math.sin(h.face), fz = Math.cos(h.face);
    // Slide to the right of the walking direction so two people pass instead of locking.
    const nx = h.x + (dx / d) * push * 0.5 - fz * push, nz = h.z + (dz / d) * push * 0.5 + fx * push;
    if (openStep(h.x, h.z, nx, nz)) { h.x = nx; h.z = nz; }
  }
}

const openStep = (x0: number, z0: number, x1: number, z1: number) => lineClear(x0, z0, x1, z1, 0);
export { roomAt };
