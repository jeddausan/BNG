import type { EmotionId, GameState, Housemate, NeedId } from './types';
import { NEEDS } from './types';
import { roomAt } from '../data/houseLayout';
import { confess } from '../dialogue/engine';
import { move, setActionDone, tickAction } from './ai';
import { tickAudience } from './audience';
import { tickConversations } from './conversation';
import { makeEpisode } from './episodes';
import { clamp, newId } from './rng';
import { progressMission, startLive, tickShow } from './show';
import { tickRules, watchAct, watchTalk } from './rules';
import { NEG, emit, feel, inHouse } from './social';

const DECAY: Record<NeedId, number> = { hunger: 5.6, energy: 4.7, hygiene: 3.9, fun: 4.6, social: 4.4, comfort: 3.8 }; // per hour awake
const HALF: Partial<Record<EmotionId, number>> = { jealous: 420, sad: 330, irritated: 220, anxious: 300 }; // minutes

setActionDone((s, h, def) => {
  progressMission(s, h.id, { action: def, ok: true }); watchAct(s, h, def);
  if (def === 'cook' || def === 'grill') { if (h.skills.cooking > 45) emit(s, 'cooked', [h.id], `Nagluto si ${h.nickname} para sa bahay.`, 10, 2, { room: roomAt(h.x, h.z) }); for (const o of inHouse(s)) if (o !== h) feel(o, 'happy', 3); }
  if (def === 'confess') addConfession(s, h);
});
export function addConfession(s: GameState, h: Housemate) {
  const c = confess(s, h); s.confessions.push({ id: newId(s), t: s.time, who: h.id, text: c.text, topic: c.topic, seen: false, yah: c.yah }); if (s.confessions.length > 90) s.confessions.shift(); h.stats.confessions++;
  for (const e of NEG) h.emotions[e] *= 0.7; emit(s, 'confession', [h.id], `Nag-spill si ${h.nickname} sa Confession Room.`, 14, 1, { room: 'confession' });
}

export function moodOf(h: Housemate): number {
  const n = NEEDS.reduce((x, k) => x + Math.min(70, h.needs[k]), 0) / NEEDS.length, low = Math.min(...NEEDS.map((k) => h.needs[k])), e = h.emotions;
  return clamp(12 + n * 0.75 - Math.max(0, 25 - low) * 0.5 + e.happy * 0.22 + e.proud * 0.12 + e.excited * 0.14 - e.sad * 0.3 - e.irritated * 0.24 - e.anxious * 0.18 - e.lonely * 0.2 - e.jealous * 0.22 - e.embarrassed * 0.12 - e.overwhelmed * 0.2);
}

/**
 * Advances the whole simulation by dt in-game minutes (keep dt at or below 0.25).
 * Pure state in, state mutated: no rendering, no DOM, no clock.
 */
export function tick(s: GameState, dt: number) {
  if (s.pendingPick || s.season.phase === 'finished') return;
  const before = s.time; s.time += dt;
  for (const h of s.housemates) { if (h.status !== 'in' || s.time < h.enterAt) continue; tickAction(s, h, dt); move(s, h, dt); }
  tickConversationsWithMissions(s);
  tickShow(s);
  if (Math.floor(s.time) !== Math.floor(before)) minute(s);
  if (Math.floor(s.time / 10) !== Math.floor(before / 10)) { tickAudience(s); house(s); }
  if (Math.floor(s.time / 1440) !== Math.floor(before / 1440)) daily(s, Math.floor(before / 1440) + 1);
}
function tickConversationsWithMissions(s: GameState) {
  const ending = s.convos.filter((c) => s.time >= c.end); tickConversations(s);
  for (const e of ending) { progressMission(s, e.a, { intent: e.intent, target: e.b, ok: e.success }); watchTalk(s, e); }
}

function minute(s: GameState) {
  tickRules(s);
  const h1 = 1 / 60;
  for (const h of inHouse(s)) {
    if (s.time < h.enterAt) continue;
    if (!h.cooldowns.entered) { h.cooldowns.entered = 1e9; emit(s, 'enter', [h.id], `Pumasok na sa bahay si ${h.name}, “${h.tagline}”.`, 16, 2); }
    const sleep = h.asleep; for (const n of NEEDS) { if (sleep && n === 'energy') continue; const f = sleep ? (n === 'social' || n === 'fun' ? 0.12 : 0.42) : n === 'social' ? 0.7 + h.traits.sociability / 170 : 1; h.needs[n] = clamp(h.needs[n] - DECAY[n] * f * h1); }
    for (const k in h.emotions) { const e = k as EmotionId; h.emotions[e] *= Math.pow(0.5, 1 / (HALF[e] ?? 170)); if (h.emotions[e] < 0.5) h.emotions[e] = 0; }
    if (h.needs.social < 24) feel(h, 'lonely', 0.35); if (h.needs.hunger < 18 || h.needs.comfort < 14) feel(h, 'irritated', 0.3); if (h.needs.energy < 12) feel(h, 'overwhelmed', 0.35); h.mood = moodOf(h);
    if (h.needs.energy <= 2 && !h.asleep && h.action?.source !== 'show' && h.convo === null && h.action?.def !== 'sleep') { h.action = null; h.path = []; h.nextThink = s.time; }
  }
}
function house(s: GameState) { const n = inHouse(s).filter((h) => !h.asleep).length; s.house.clean = clamp(s.house.clean - n * 0.055 - (s.house.dishes > 10 ? 0.12 : 0)); s.house.plants = clamp(s.house.plants - 0.2); if (s.house.clean < 25) for (const h of inHouse(s)) h.needs.comfort = clamp(h.needs.comfort - 0.4); }

function daily(s: GameState, day: number) {
  s.episodes.push(makeEpisode(s, day));
  for (const k in s.rels) { const r = s.rels[k]; r.resentment *= 0.93; r.jealousy *= 0.84; r.rivalry *= 0.985; r.friendship *= r.friendship > 0 ? 0.985 : 0.95; }
  if (s.house.meals > 0) { s.house.mealQuality *= 0.8; s.house.meals = Math.floor(s.house.meals * 0.7); } for (const h of s.housemates) for (const k in h.cooldowns) if (h.cooldowns[k] < s.time) delete h.cooldowns[k];
}

/** Opening announcement, called once for a brand new season. */
export function welcome(s: GameState) { startLive(s, 'welcome', { message: `Geng geng! Ito si Yah, at crib ko ito. Simula ngayon, lahat ng kuwento ninyo, kuwento na ng buong bansa.` }); }
