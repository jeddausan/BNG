import { needsHearing, openHearing, optionsFor, record, resolveCase, ruleOn } from './rules';
import type { PunishId, RuleId, Strictness, EmotionId, GameState, HouseState, HousemateProfile, IntentId, NeedId, RelDim, TraitId, Tone } from './types';
import { rally, scoreTask, taskReady } from './rally';
import { ACTION, ACTIONS } from './actions';
import { OBJ } from '../data/houseLayout';
import { applyTone, startConversation, compat } from './conversation';
import { makeHousemate, MAX_CAST, MIN_CAST } from './factory';
import { beginObject } from './ai';
import { H, addRumor, atTime, bump, emit, feel, inHouse, newRel, rel, remember, penaltyOf, PRIVILEGES } from './social';
import { addConfession } from './engine';
import { assignMission, evict, nominable, startChallenge, startLive } from './show';
import { clamp, newId, range } from './rng';
import { challengeById } from '../data/challenges';

/** Everything the player can do. The UI never mutates simulation state directly. */
export type Result = { ok: boolean; msg?: string };
const fail = (msg: string): Result => ({ ok: false, msg }); const OK: Result = { ok: true };
const player = (s: GameState) => (s.playerId ? s.housemates.find((h) => h.id === s.playerId && h.status === 'in') : undefined);

export const actionsFor = (objId: string) => { const o = OBJ.get(objId); return o ? ACTIONS.filter((a) => a.objs.includes(o.type)) : []; };
function busy(s: GameState) { const p = player(s); if (!p) return 'Wala kang kontroladong housemate.'; if (p.action?.source === 'show') return 'May live event pa. Mamaya na.'; return null; }
function clearAct(s: GameState) { const p = player(s)!; if (p.action && p.action.source !== 'show') p.action = null; p.queue = []; p.path = []; p.moving = false; p.asleep = false; p.cooldowns.idle = s.time + 25; return p; }

export function playerGoto(s: GameState, x: number, z: number): Result { const b = busy(s); if (b) return fail(b); const p = clearAct(s); if (p.convo !== null) return fail('Tapusin muna ang usapan.'); p.queue.push({ def: 'goto', stage: 'goto', source: 'player', startedAt: 0, endsAt: 0, x, z }); return OK; }
export function playerUse(s: GameState, def: string, objId: string): Result {
  const b = busy(s); if (b) return fail(b); const p = player(s)!, d = ACTION.get(def)!; if (p.convo !== null) return fail('Tapusin muna ang usapan.');
  if (PRIVILEGES.includes(def) && penaltyOf(s, p.id, 'privilege')) return fail('Bawal muna. May parusa ka pang bawas-pribilehiyo.');
  if (def === 'repair' && !penaltyOf(s, p.id, 'repair')) return fail('Wala kang kailangang ayusin.');
  if (def === 'eat' && s.house.meals < 1) return fail('Walang lutong ulam. Magluto muna.'); if (def === 'cook' && s.house.groceries < 4) return fail('Kulang ang groceries.'); if (def === 'dishes' && s.house.dishes < 1) return fail('Malinis na ang lababo.'); clearAct(s);
  return beginObject(s, p, def, 'player', objId) || beginObject(s, p, def, 'player') ? OK : fail(`Hindi magawa ang ${d.label.toLowerCase()} ngayon. May gumagamit pa.`);
}
export function playerTalk(s: GameState, target: string, intent: IntentId): Result { const b = busy(s); if (b) return fail(b); const p = player(s)!; if (p.convo !== null) return fail('May kausap ka pa.'); const o = H(s, target); if (o.status !== 'in' || o.id === p.id) return fail('Hindi siya makakausap.'); if (o.asleep) return fail(`Tulog si ${o.nickname}. Huwag gisingin.`); clearAct(s); p.queue.push({ def: 'social', stage: 'goto', source: 'player', targetId: target, intent, startedAt: 0, endsAt: 0 }); return OK; }
export function playerTone(s: GameState, tone: Tone): Result { const p = player(s); const c = p && s.convos.find((x) => x.id === p.convo); if (!c || c.tone) return fail('Wala nang masasagot ngayon.'); applyTone(s, c, tone); return OK; }
export function submitNomination(s: GameState, first: string, second: string): Result {
  const L = s.season.live; if (s.pendingPick !== 'nominate' || !L?.ballots || !s.playerId) return fail('Wala pang nominasyon.'); const ok = nominable(s, s.playerId).map((h) => h.id); if (first === second || !ok.includes(first) || !ok.includes(second)) return fail('Pumili ng dalawang magkaibang housemate.');
  L.ballots.push({ voter: s.playerId, picks: [{ id: first, points: 2, reason: 'Sariling pasya.' }, { id: second, points: 1, reason: 'Sariling pasya.' }] }); s.pendingPick = null; return OK;
}
export function submitMinigame(s: GameState, score: number): Result { const c = s.season.live?.challenge; if (s.pendingPick !== 'minigame' || !c) return fail('Walang challenge ngayon.'); c.playerSkill = Math.max(0, Math.min(1, score)); s.pendingPick = null; return OK; }

/** Opens today's weekly-task game early. It opens by itself at four in the afternoon. */
export function startTask(s: GameState): Result { if (!taskReady(s)) return fail(s.season.live ? 'May live event pa.' : 'Wala kang task game ngayon. Balik bukas.'); s.pendingPick = 'task'; return OK; }
export function submitTask(s: GameState, score: number): Result { if (s.pendingPick !== 'task' || !s.season.weeklyTask) return fail('Walang task ngayon.'); s.pendingPick = null; scoreTask(s, score); return OK; }

/** One batch per in-game hour, so the audience still decides most votes. */
export function castVote(s: GameState, id: string): Result { const v = s.season.voting; if (!v?.open || !v.nominees.includes(id)) return fail('Sarado ang botohan.'); const c = H(s, id).cooldowns; if (Object.values(v.nominees).some((n) => (H(s, n).cooldowns.fanvote ?? 0) > s.time)) return fail('Nakaboto ka na. Balik pagkatapos ng isang oras sa laro.'); c.fanvote = s.time + 60; v.tally[id] += 2500; v.playerVotes++; return { ok: true, msg: `Pumasok ang 2,500 boto mo para kay ${H(s, id).nickname}.` }; }

// Producer tools
const live = (s: GameState) => (s.season.phase === 'finished' ? 'Tapos na ang season.' : s.season.live ? 'May live event pa. Hintaying matapos.' : null);
export function runChallenge(s: GameState, id: string): Result { const l = live(s); if (l) return fail(l); startChallenge(s, id, 'reward'); return OK; }
export function giveMission(s: GameState, who: string, kind?: string): Result { const m = assignMission(s, who, kind); return m ? { ok: true, msg: `Naipadala ang misyon kay ${H(s, who).nickname}.` } : fail('Hindi maibigay ang misyon.'); }
export function callConfession(s: GameState, who: string): Result { const h = H(s, who); if (h.status !== 'in') return fail('Wala na siya sa bahay.'); if (h.action?.source === 'show') return fail('May live event pa.'); if (h.asleep) return fail(`Tulog si ${h.nickname}.`); h.queue = [{ def: 'confess', stage: 'goto', source: 'player', startedAt: 0, endsAt: 0 }]; if (h.convo === null) { h.action = null; h.path = []; } return { ok: true, msg: `Ipinatawag si ${h.nickname} sa Confession Room.` }; }
export const TWISTS = [
  { id: 'party', name: 'Pool Party', text: 'Sayawan ang buong bahay. Taas ang saya, gulo ang sala.' }, { id: 'expose', name: 'Buking Night', text: 'Ilantad ang boto ng huling nominasyon.' }, { id: 'double', name: 'Double Eviction', text: 'Dalawa ang aalis kung tatlo o higit ang nominado.' },
  { id: 'date', name: 'Dinner for Two', text: 'Pagtabihin sa hapunan ang dalawang may tinginan.' }, { id: 'budget', name: 'Budget Cut', text: 'Kalahati na lang ang groceries.' }, { id: 'feast', name: 'Surprise Handaan', text: 'Magpadala ng handa sa bahay.' }, { id: 'letters', name: 'Sulat Mula sa Bahay', text: 'Bawat isa may sulat mula sa pamilya.' }, { id: 'rumor', name: 'Pakawalang Chismis', text: 'Magpakalat ng hindi beripikadong tsismis.' },
] as const;
export function twist(s: GameState, id: (typeof TWISTS)[number]['id']): Result {
  if (s.season.phase === 'finished') return fail('Tapos na ang season.'); const cast = inHouse(s);
  switch (id) {
    case 'party': { const l = live(s); if (l) return fail(l); startLive(s, 'party'); emit(s, 'party', cast.map((h) => h.id), 'Biglaang pool party mula kay Yah!', 34, 4, { big: true }); return OK; }
    case 'expose': { const r = s.season.nominations.at(-1); if (!r || r.exposed) return fail('Walang botong puwedeng ilantad.'); r.exposed = true; for (const b of r.ballots) for (const p of b.picks) if (H(s, p.id).status === 'in' && H(s, b.voter).status === 'in') { bump(s, p.id, b.voter, { trust: -8, resentment: 10, friendship: -4 }, `Nalamang ni-nominate siya ni ${H(s, b.voter).nickname}`); feel(H(s, p.id), 'irritated', 14); } emit(s, 'twist', [], 'Buking Night! Inilantad ang lahat ng boto sa huling nominasyon.', 78, -2, { big: true }); return OK; }
    case 'double': { const v = s.season.voting; if (!v?.open || v.mode !== 'save') return fail('Kailangan ng bukas na eviction voting.'); if (v.nominees.length < 3) return fail('Kailangan ng tatlong nominado.'); if (cast.length - 2 < s.season.rules.finalists) return fail('Kulang na ang matitira para sa finals.'); v.double = true; emit(s, 'twist', v.nominees, 'Twist: double eviction ngayong linggo!', 70, -2, { big: true }); return OK; }
    case 'date': { let best: [string, string] | null = null, bv = 14; for (const a of cast) for (const b of cast) if (a.id < b.id) { const v = rel(s, a.id, b.id).attraction + rel(s, b.id, a.id).attraction; if (v > bv) { bv = v; best = [a.id, b.id]; } } if (!best) return fail('Wala pang may tinginan sa bahay.'); const [a, b] = best.map((i) => H(s, i)); for (const [x, y] of [[a, b], [b, a]]) { bump(s, x.id, y.id, { attraction: 9, friendship: 5, trust: 3 }, 'Dinner for two'); feel(x, 'excited', 34); x.needs.hunger = clamp(x.needs.hunger + 40); } emit(s, 'flirt', best, `Dinner for two! Magkaharap sina ${a.nickname} at ${b.nickname} sa kandila.`, 52, 4, { big: true, room: 'garden' }); return OK; }
    case 'budget': s.house.groceries = Math.floor(s.house.groceries / 2); cast.forEach((h) => { feel(h, 'irritated', 16); feel(h, 'anxious', 14); }); emit(s, 'twist', [], 'Budget cut! Kalahati na lang ang groceries.', 44, -3, { big: true }); return OK;
    case 'feast': s.house.meals += cast.length + 2; s.house.mealQuality = 92; cast.forEach((h) => { feel(h, 'happy', 24); }); emit(s, 'twist', [], 'May dumating na handa! Lechon, pancit at leche flan.', 34, 4, { big: true }); return OK;
    case 'letters': cast.forEach((h) => { feel(h, 'happy', 22); feel(h, 'sad', 24); feel(h, 'lonely', -30); }); emit(s, 'twist', [], 'Dumating ang mga sulat mula sa pamilya. Maraming umiyak.', 46, 3, { big: true }); return OK;
    case 'rumor': { if (cast.length < 3) return fail('Kulang ang tao para sa chismis.'); const [a, b, c] = [...cast].sort(() => range(s, -1, 1)); addRumor(s, 'vote', a.id, c.id, `Ino-nominate daw ni ${a.nickname} si ${b.nickname}`, false, b.id); c.cooldowns['i:gossip'] = 0; emit(s, 'twist', [], `May pakawalang chismis. Unang nakaalam si ${c.nickname}.`, 38, -1); return OK; }
  }
}
export function setStyle(s: GameState, style: HouseState['style']): Result { s.house.style = style; return OK; }

// Sandbox tools
export function editNeed(s: GameState, id: string, n: NeedId, v: number) { H(s, id).needs[n] = clamp(v); }
export function editTrait(s: GameState, id: string, t: TraitId, v: number) { H(s, id).traits[t] = clamp(v); }
export function editRel(s: GameState, a: string, b: string, d: RelDim, v: number) { rel(s, a, b)[d] = clamp(v, d === 'friendship' ? -100 : 0, 100); }
export function forceTalk(s: GameState, a: string, b: string, intent: IntentId): Result { const A = H(s, a), B = H(s, b); if (a === b || A.status !== 'in' || B.status !== 'in') return fail('Pumili ng dalawang nasa bahay.'); if (s.season.live) return fail('May live event pa.'); if (A.convo !== null || B.convo !== null) return fail('May kausap pa ang isa sa kanila.'); if (A.asleep || B.asleep) return fail('May natutulog pa.'); A.queue = [{ def: 'social', stage: 'goto', source: 'player', targetId: b, intent, startedAt: 0, endsAt: 0 }]; A.action = null; A.path = []; A.moving = false; return OK; }
export function addHousemate(s: GameState, p: HousemateProfile): Result {
  if (p.age < 18) return fail('18 pataas lang ang puwede.'); const old = s.housemates.find((h) => h.id === p.id); if (old?.status === 'in') return fail('Nasa bahay na siya.'); if (inHouse(s).length >= MAX_CAST) return fail(`Hanggang ${MAX_CAST} lang ang kama.`); if (s.season.phase !== 'running') return fail('Sarado na ang bahay para sa finals.');
  const beds = new Set(inHouse(s).map((h) => h.bed)); let bed = 1; while (beds.has(bed)) bed++; const h = makeHousemate(s, p, bed, s.time); s.housemates = s.housemates.filter((x) => x.id !== p.id); s.housemates.push(h);
  for (const o of s.housemates) if (o !== h) for (const [x, y] of [[o, h], [h, o]] as const) { const r = newRel(); r.friendship = Math.round(compat(x, y) * 8); r.attraction = x.likes.includes(y.gender) ? Math.max(0, range(s, -6, 18)) : 0; s.rels[`${x.id}>${y.id}`] = r; } emit(s, 'twist', [h.id], `May bagong pasok! Si ${h.name}.`, 50, 2, { big: true }); return OK;
}
export function removeHousemate(s: GameState, id: string): Result { if (inHouse(s).length <= Math.max(MIN_CAST - 1, s.season.rules.finalists)) return fail('Kulang na ang matitira para sa season.'); if (s.season.live) return fail('May live event pa.'); evict(s, id); if (s.season.voting) { s.season.voting.nominees = s.season.voting.nominees.filter((x) => x !== id); delete s.season.voting.tally[id]; } if (s.playerId === id) s.playerId = null; emit(s, 'eviction', [id], `Inalis ni Yah si ${H(s, id).nickname} sa bahay.`, 50, -2, { big: true }); return OK; }
export function sandboxConfess(s: GameState, id: string): Result { const h = H(s, id); if (h.status !== 'in') return fail('Wala na siya sa bahay.'); addConfession(s, h); return OK; }
export { startConversation };

/** Producer scheduling. Core nights (nomination, eviction, finale) stay fixed so the season always moves forward. */
export const CANCELLABLE = ['challenge', 'party', 'mission'];
export function scheduleChallenge(s: GameState, id: string, day: number, hour: number, kind: 'immunity' | 'reward'): Result {
  const S = s.season; if (S.phase !== 'running') return fail('Sarado na ang schedule para sa finals.'); const t = atTime(day, hour); if (t < s.time + 20) return fail('Lumipas na ang oras na iyon.'); if (hour < 8 || hour > 22) return fail('Tulog na ang bahay sa oras na iyon.');
  const hit = S.schedule.find((x) => Math.abs(x.t - t) < 90); if (hit) return fail(`Masyadong malapit sa ${hit.label}.`); S.schedule.push({ id: newId(s), t, type: 'challenge', label: challengeById(id).name, data: { challengeId: id, kind } }); S.schedule.sort((a, b) => a.t - b.t); return { ok: true, msg: `Naka-schedule ang ${challengeById(id).name}.` };
}
export function cancelScheduled(s: GameState, id: number): Result { const x = s.season.schedule.find((e) => e.id === id); if (!x || !CANCELLABLE.includes(x.type)) return fail('Hindi puwedeng kanselahin iyan.'); s.season.schedule = s.season.schedule.filter((e) => e !== x); return { ok: true, msg: `Kinansela ang ${x.label}.` }; }
export function toggleImmunity(s: GameState, id: string): Result { const S = s.season; if (S.live?.kind === 'nomination' || S.voting?.open) return fail('Tapos na ang palugit. May nominado na o bumoboto na.'); if (S.immune.includes(id)) { S.immune = S.immune.filter((x) => x !== id); return OK; } if (inHouse(s).length - S.immune.length <= 3) return fail('Kailangan ng sapat na puwedeng i-nominate.'); S.immune.push(id); emit(s, 'twist', [id], `Binigyan ni Yah ng immunity si ${H(s, id).nickname}.`, 30, 1); return OK; }
/** A player-written situation: everyone involved feels it, remembers it, and the audience hears about it. */
export function customSituation(s: GameState, who: string[], text: string, emotion: EmotionId, effect: number): Result {
  const t = text.trim().slice(0, 140); if (t.length < 4) return fail('Isulat muna kung ano ang nangyari.'); const hs = [...new Set(who)].map((i) => H(s, i)).filter((h) => h?.status === 'in'); if (!hs.length) return fail('Pumili ng housemate.');
  for (const h of hs) { feel(h, emotion, 45); const others = hs.filter((o) => o !== h); remember(s, h, 'mission', others.map((o) => o.id), Math.sign(effect) * 6, 46, t); for (const o of others) if (effect) bump(s, h.id, o.id, effect > 0 ? { friendship: effect, trust: effect * 0.6 } : { friendship: effect, resentment: -effect * 0.7, trust: effect * 0.4 }, t); }
  emit(s, 'twist', hs.map((h) => h.id), t, 40 + Math.abs(effect), Math.sign(effect) * 2, { big: true }); return OK;
}

// Discipline
export const wearLapel = (s: GameState): Result => { const p = player(s); if (!p) return fail('Wala kang kontroladong housemate.'); if (['shower', 'swim'].includes(p.action?.def ?? '')) return fail('Patuyuin mo muna ang sarili mo.'); p.mic = true; return { ok: true, msg: 'Suot mo na ulit ang lapel.' }; };
const openCase = (s: GameState, id: number) => s.discipline.log.find((v) => v.id === id && v.status === 'pending');
/** The producer's verdict. Light ones are announced on the speaker at once, heavy ones at the next hearing. */
export function decideCase(s: GameState, id: number, p: PunishId | 'dismiss'): Result {
  const v = openCase(s, id); if (!v) return fail('Sarado na ang kasong iyan.'); v.by = 'producer'; if (p === 'dismiss') { v.status = 'dismissed'; v.resolvedAt = s.time; return { ok: true, msg: 'Pinalampas ang kaso.' }; }
  if (!optionsFor(s, v).includes(p)) return fail('Hindi puwede ang parusang iyan ngayon.'); v.punish = p; if (needsHearing(s, v)) { s.discipline.hearingNow = true; return { ok: true, msg: 'Babasahin ang hatol sa susunod na pagtitipon.' }; } if (s.season.live) return { ok: true, msg: 'Iaanunsyo pagkatapos ng live event.' }; resolveCase(s, v); return { ok: true, msg: 'Naianunsyo na ang hatol.' };
}
export function fileViolation(s: GameState, who: string, rule: RuleId): Result { if (!ruleOn(s, rule)) return fail('Hindi aktibo ang patakarang iyan ngayong season.'); const h = H(s, who); if (h.status !== 'in') return fail('Wala na siya sa bahay.'); return record(s, [who], rule, `Nakita ni Yah sa camera si ${h.nickname}.`) ? { ok: true, msg: 'Naitala sa Book of Violations.' } : fail('May bukas nang ganyang kaso para sa kanya.'); }
export function callHearing(s: GameState): Result { const l = live(s); if (l) return fail(l); const open = s.discipline.log.filter((v) => v.status === 'pending'); if (!open.length) return fail('Walang nakabinbing kaso.'); openHearing(s, open); return OK; }
export function setStrictness(s: GameState, v: Strictness): Result { s.season.rules.strictness = v; return OK; }
export function toggleRule(s: GameState, id: RuleId): Result { const R = s.season.rules; R.offRules = R.offRules.includes(id) ? R.offRules.filter((x) => x !== id) : [...R.offRules, id]; return OK; }

/** Producer and sandbox buzzer press. In Housemate mode the player walks over and presses it instead. */
export function pressBuzzer(s: GameState): Result { const w = s.season.weeklyTask; if (!w || w.done) return fail('Walang weekly task ngayon.'); const l = live(s); if (l) return fail(l); return rally(s) ? { ok: true, msg: `Tumunog ang buzzer: ${w.name}!` } : fail('Kakapindot lang. Pahinga muna ang buzzer.'); }
/** First-person movement of the controlled housemate. Returns false while the show or a talk holds them. */
export function playerStep(s: GameState, x: number, z: number, face: number): boolean {
  const p = player(s); if (!p || p.convo !== null || p.action?.source === 'show' || s.pendingPick) return false; if (p.action || p.path.length || p.queue.length) clearAct(s); p.x = x; p.z = z; p.face = face; p.asleep = false; p.cooldowns.idle = s.time + 25; return true;
}
