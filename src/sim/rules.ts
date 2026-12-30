import type { Conversation, GameState, Housemate, LiveShow, Penalty, PunishId, RoomId, RuleId, Violation, WeeklyTask } from './types';
import { PUNISH, ruleById } from '../data/rules';
import { ROOM_NAME, roomAt } from '../data/houseLayout';
import { chance, clamp, newId, pick } from './rng';
import { H, allied, bump, emit, feel, hourOf, inHouse, partnerOf, penaltyOf, rel, remember, strikes } from './social';
import { evict, startLive } from './show';
import { compat } from './conversation';

/**
 * House Rulebook. The chain is: behaviour -> detection -> record -> announcement -> punishment -> reaction -> escalation.
 * Every violation comes from something a housemate really did (a talk, an activity, a lapel left behind).
 */
const LEVEL = { off: { see: 0, limit: 99 }, maluwag: { see: 0.55, limit: 1.35 }, normal: { see: 0.85, limit: 1 }, istrikto: { see: 1, limit: 0.75 } };
const tr = (h: Housemate, k: keyof Housemate['traits']) => (h.traits[k] - 50) / 50;
const names = (s: GameState, ids: string[]) => ids.map((i) => H(s, i).nickname).join(' at ');
export const ruleOn = (s: GameState, r: RuleId) => s.season.rules.strictness !== 'off' && !s.season.rules.offRules.includes(r);

/** How tempted someone is to break a rule right now. Reading the rulebook and recent strikes both make people careful. */
function temptation(s: GameState, h: Housemate) {
  const recent = s.discipline.log.some((v) => v.who.includes(h.id) && v.status === 'resolved' && s.time - v.t < 2160);
  return Math.max(0.2, 1 + tr(h, 'impulsiveness') * 0.6 - tr(h, 'patience') * 0.35 - tr(h, 'honesty') * 0.2) * ((h.cooldowns.rulesread ?? 0) > s.time ? 0.5 : 1) * (recent ? 0.6 : 1);
}
export function record(s: GameState, who: string[], rule: RuleId, evidence: string, room?: RoomId): Violation | null {
  if (!ruleOn(s, rule) || s.season.phase === 'finished') return null; const h = H(s, who[0]), at = room ?? roomAt(h.x, h.z);
  if (s.discipline.log.some((v) => v.rule === rule && v.who.some((w) => who.includes(w)) && s.time - v.t < 240)) return null;
  const v: Violation = { id: newId(s), t: s.time, who, rule, severity: ruleById(rule).severity, room: at, evidence, witnesses: inHouse(s).filter((o) => !who.includes(o.id) && !o.asleep && roomAt(o.x, o.z) === at).map((o) => o.id), status: 'pending' };
  s.discipline.log.push(v); if (s.discipline.log.length > 160) s.discipline.log.shift(); return v;
}
/** The act happens with probability p, then production still has to notice it. */
function slip(s: GameState, h: Housemate, p: number) { return chance(s, p * temptation(s, h)) && chance(s, LEVEL[s.season.rules.strictness].see); }

/** Detection from conversations. */
export function watchTalk(s: GameState, c: Conversation) {
  if (s.season.rules.strictness === 'off' || s.season.live) return; const a = H(s, c.a), b = H(s, c.b); if (a.status !== 'in' || b.status !== 'in') return; const where = ROOM_NAME[c.room], two = [a.id, b.id], rumor = s.rumors.find((r) => r.id === c.rumor);
  for (const h of [a, b]) if (!h.mic && c.lines.some((l) => l.who === h.id) && chance(s, LEVEL[s.season.rules.strictness].see)) record(s, [h.id], 'no_lapel', `Nakipag-usap si ${h.nickname} sa ${where} nang walang lapel.`, c.room);
  if (rumor?.kind === 'vote' && slip(s, a, 0.3)) { record(s, two, 'nom_talk', `Pinag-usapan nina ${names(s, two)} ang boto sa ${where}.`, c.room); return; }
  if (c.intent === 'strategize') {
    if (slip(s, a, 0.085)) record(s, two, 'nom_talk', `Nagplano ng boto sina ${names(s, two)} sa ${where}.`, c.room);
    else if (allied(s, a.id, b.id) && slip(s, a, 0.09)) record(s, two, 'code_name', `May code name sina ${names(s, two)} para sa ibang housemate.`, c.room);
    else if (slip(s, a, 0.11)) record(s, two, 'whisper', `Nagbulungan sina ${names(s, two)} sa ${where}.`, c.room);
    else if (slip(s, a, 0.018)) record(s, two, 'camera_cover', `Tinakpan ni ${a.nickname} ang camera sa ${where} habang nagpaplano.`, c.room);
  } else if (c.intent === 'gossip' && slip(s, a, 0.045)) record(s, two, 'whisper', `Bulungan nina ${names(s, two)} sa ${where}, takip-bibig pa.`, c.room);
  else if ((c.intent === 'flirt' || c.intent === 'hug') && partnerOf(s, a.id) === b.id && slip(s, a, 0.03)) record(s, two, 'camera_cover', `Isinabit ni ${a.nickname} ang tuwalya sa camera para sa sandaling sila lang ni ${b.nickname}.`, c.room);
  else if (c.intent === 'deep_talk' && s.season.missions.some((m) => m.who === a.id && m.status === 'active') && slip(s, a, 0.16 + Math.max(0, tr(a, 'honesty')) * 0.12)) { const m = s.season.missions.find((x) => x.who === a.id && x.status === 'active')!; if (record(s, [a.id], 'confidential', `Ibinulong ni ${a.nickname} kay ${b.nickname} ang secret mission niya.`, c.room)) m.status = 'failed'; }
  else if ((c.intent === 'argue' || c.intent === 'confront') && !c.success) {
    const hot = rel(s, a.id, b.id).resentment / 100 + a.emotions.irritated / 160;
    if (slip(s, a, 0.035 * (0.4 + hot))) record(s, [a.id], 'threat', `Nagbanta at nanulak si ${a.nickname} sa gitna ng away kay ${b.nickname}.`, c.room);
    else if (slip(s, a, 0.13 * (0.5 + hot))) { if (record(s, [a.id], 'furniture_damage', `Naibagsak ni ${a.nickname} ang ${pick(s, ['side table', 'plorera', 'lampshade', 'silya'])} sa galit kay ${b.nickname}.`, c.room)) s.house.clean = clamp(s.house.clean - 6); }
  }
}

/** Detection from solo activities, plus lapel handling and penalty progress. */
export function watchAct(s: GameState, h: Housemate, def: string) {
  if (['shower', 'swim', 'sleep'].includes(def) && chance(s, 0.13 * temptation(s, h))) h.mic = false;
  const pen = def === 'repair' ? penaltyOf(s, h.id, 'repair') : ['clean', 'dishes', 'laundry'].includes(def) ? penaltyOf(s, h.id, 'chores') : undefined;
  if (pen && ++pen.progress >= pen.goal) { pen.status = 'served'; feel(h, 'proud', 14); emit(s, 'punishment', [h.id], `Natapos ni ${h.nickname} ang parusa niya. Malinis na ulit ang pangalan.`, 14, 2); }
  if (s.season.rules.strictness === 'off') return; const hr = hourOf(s.time);
  if (def === 'nap' && (hr < 13 || hr >= 15.6) && slip(s, h, 0.42)) record(s, [h.id], 'oversleep', `Tulog si ${h.nickname} nang ${Math.floor(hr) % 12 || 12} ${hr < 12 ? 'AM' : 'PM'}, labas sa siesta.`);
  if (def === 'snack' && s.house.groceries < inHouse(s).length * 2 && slip(s, h, 0.12)) record(s, [h.id], 'food', `Patagong kumain si ${h.nickname} kahit kapos ang groceries.`, 'kitchen');
  if ((def === 'videogame' || def === 'karaoke' || def === 'tv') && slip(s, h, 0.022)) record(s, [h.id], 'furniture_move', `Iniusog ni ${h.nickname} ang sofa para mas malapit sa TV.`, 'living');
  if (['garden', 'relax', 'swim'].includes(def) && roomAt(h.x, h.z) !== 'living' && h.emotions.lonely > 12 && slip(s, h, 0.05)) record(s, [h.id], 'outside', `Sumigaw si ${h.nickname} sa mga fans sa labas ng bakod para makibalita sa pamilya.`, 'garden');
}
export function wearMic(s: GameState, h: Housemate) { h.mic = true; void s; }
/** The weekly task keeps minutes per person, so whoever dodged it is known. */
export function checkShirkers(s: GameState, w: WeeklyTask) {
  const cast = inHouse(s), total = Object.values(w.by ?? {}).reduce((a, b) => a + b, 0), fair = total / Math.max(1, cast.length); if (total < 30) return;
  const lazy = cast.filter((h) => (w.by?.[h.id] ?? 0) < fair * 0.12).sort((a, b) => a.traits.patience - b.traits.patience)[0]; if (lazy && chance(s, 0.6)) record(s, [lazy.id], 'shirk', `Halos walang ambag si ${lazy.nickname} sa ${w.name}.`, 'living');
}

const HAS_HEARING = new Set<PunishId>(['group_food', 'group_privilege', 'auto_nominate', 'remove']);
const canRemove = (s: GameState) => s.season.phase === 'running' && inHouse(s).length > s.season.rules.finalists + 1;
/** Yah's own verdict, used whenever the producer has not decided. */
export function verdict(s: GameState, v: Violation): PunishId {
  const k = LEVEL[s.season.rules.strictness].limit, pts = Math.max(...v.who.map((i) => strikes(s, i))), running = s.season.phase === 'running';
  const nominated = v.who.some((i) => s.discipline.autoNominees.includes(i) || s.discipline.log.some((x) => x !== v && x.who.includes(i) && x.punish === 'auto_nominate' && s.time - x.t < 10080));
  if (canRemove(s) && nominated && (v.severity === 5 || pts >= 13 * k)) return 'remove'; if (running && !nominated && (v.severity === 5 || pts >= 8 * k)) return 'auto_nominate';
  if (v.rule === 'furniture_damage') return 'repair'; if (v.rule === 'mess') return 'group_privilege'; if (v.severity >= 3) return (['group_food', 'privilege', 'questioning', 'privilege'] as const)[v.id % 4]; if (v.severity === 2) return v.id % 2 ? 'chores' : 'privilege'; return pts >= 3 * k ? (v.id % 2 ? 'chores' : 'questioning') : 'warning';
}
/** Punishments that fit a case, for the producer's menu. */
export function optionsFor(s: GameState, v: Violation): PunishId[] { return (Object.keys(PUNISH) as PunishId[]).filter((p) => (p === 'repair' ? v.rule === 'furniture_damage' : p === 'auto_nominate' ? s.season.phase === 'running' : p === 'remove' ? canRemove(s) : true)); }

function penalize(s: GameState, who: string, kind: Penalty['kind'], hours: number, goal: number, violation: number) { const old = penaltyOf(s, who, kind); if (old) { old.until = Math.max(old.until, s.time + hours * 60); old.goal += kind === 'privilege' ? 0 : 1; return; } s.discipline.penalties.push({ id: newId(s), who, kind, until: s.time + hours * 60, goal, progress: 0, status: 'active', violation }); if (s.discipline.penalties.length > 80) s.discipline.penalties.shift(); }
/** Announces and applies one verdict, then lets the house react to it. */
export function resolveCase(s: GameState, v: Violation) {
  if (v.status !== 'pending') return; const who = v.who.filter((i) => H(s, i).status === 'in'); if (!who.length) { v.status = 'dismissed'; v.resolvedAt = s.time; return; }
  if (v.punish === 'remove' && !canRemove(s)) v.punish = undefined; const p = (v.punish ??= verdict(s, v)), d = ruleById(v.rule), P = PUNISH[p], cast = inHouse(s); v.by ??= 'direk'; v.status = 'resolved'; v.resolvedAt = s.time;
  const big = v.severity >= 3 || HAS_HEARING.has(p); emit(s, 'violation', who, `${d.name}: ${v.evidence} Hatol: ${P.name}.`, 14 + v.severity * 9 + (HAS_HEARING.has(p) ? 14 : 0), -1, { big, room: v.room });
  for (const id of who) { const h = H(s, id); feel(h, 'embarrassed', 12 + v.severity * 5); remember(s, h, 'violation', who.filter((x) => x !== id), -3 - v.severity * 0.6, 24 + v.severity * 8, `Nahuli sa ${d.name.toLowerCase()} (${P.name.toLowerCase()})`); }
  switch (p) {
    case 'questioning': for (const id of who) { const h = H(s, id); feel(h, 'anxious', 16); h.queue.push({ def: 'confess', stage: 'goto', source: 'player', startedAt: 0, endsAt: 0 }); } break;
    case 'chores': for (const id of who) { penalize(s, id, 'chores', 24, 3, v.id); feel(H(s, id), 'irritated', 14); } break;
    case 'repair': for (const id of who) { penalize(s, id, 'repair', 24, 1, v.id); feel(H(s, id), 'irritated', 10); } break;
    case 'privilege': for (const id of who) { penalize(s, id, 'privilege', 24, 1, v.id); feel(H(s, id), 'irritated', 20); } break;
    case 'group_food': s.house.groceries *= 0.75; break;
    case 'group_privilege': for (const h of cast) penalize(s, h.id, 'privilege', 12, 1, v.id); break;
    case 'auto_nominate': for (const id of who) { const h = H(s, id); if (!s.discipline.autoNominees.includes(id)) s.discipline.autoNominees.push(id); s.season.immune = s.season.immune.filter((x) => x !== id); feel(h, 'anxious', 40); feel(h, 'sad', 20); } break;
    case 'remove': for (const id of who.slice(0, 1)) forceOut(s, id, d.name); break;
  }
  react(s, v, who, p);
}
function forceOut(s: GameState, id: string, why: string) {
  const h = H(s, id); evict(s, id); const e = s.season.evictions.at(-1)!; e.forced = true; s.discipline.autoNominees = s.discipline.autoNominees.filter((x) => x !== id);
  // A removal replaces this week's public eviction, so the house never loses two people for one offence.
  if (s.season.voting) { s.season.voting = null; s.season.nominees = []; } emit(s, 'eviction', [id], `Sapilitang inilabas si ${h.nickname} dahil sa ${why.toLowerCase()}.`, 95, -4, { big: true });
}
/** Same news, different people: jokers laugh, friends worry, and a shared punishment always finds someone to blame. */
function react(s: GameState, v: Violation, who: string[], p: PunishId) {
  const group = !!PUNISH[p].group, lead = H(s, who[0]);
  for (const o of inHouse(s)) {
    if (who.includes(o.id)) { if (o.traits.honesty < 45 && v.witnesses.length) { const w = pick(s, v.witnesses); if (w !== o.id && H(s, w).status === 'in' && chance(s, 0.4)) bump(s, o.id, w, { trust: -6, resentment: 6 }, 'Pinaghinalaang nagsumbong'); } continue; }
    const r = rel(s, o.id, lead.id), close = r.friendship > 25;
    if (group) { const hit = close ? 0.5 : 1; feel(o, 'irritated', 20 * hit - tr(o, 'patience') * 6); bump(s, o.id, lead.id, { friendship: -4 * hit, resentment: 11 * hit - tr(o, 'empathy') * 3, respect: -4 }, `Nadamay sa parusa dahil kay ${lead.nickname}`); remember(s, o, 'punished', [lead.id], -5 * hit, 36, `Nadamay sa parusa dahil kay ${lead.nickname}`); }
    else if (p === 'auto_nominate' || p === 'remove') { feel(o, close ? 'sad' : 'anxious', close ? 24 : 10); if (close) bump(s, o.id, lead.id, { friendship: 2, loyalty: 3 }, 'Naawa sa parusa niya'); }
    else if (tr(o, 'humor') > 0.3 && !close) feel(o, 'happy', 9); else if (tr(o, 'patience') < -0.1 && r.friendship < 0) { feel(o, 'irritated', 8); bump(s, o.id, lead.id, { respect: -3 }, 'Pasaway daw'); } else if (close) feel(o, 'sad', 5);
  }
  const cast = inHouse(s).filter((o) => !who.includes(o.id)); if (!cast.length || lead.status !== 'in') return;
  if (group) { const angry = [...cast].sort((a, b) => rel(s, b.id, lead.id).resentment - rel(s, a.id, lead.id).resentment)[0]; emit(s, 'punishment', [angry.id, lead.id], `Sinisi ni ${angry.nickname} si ${lead.nickname} sa parusa ng buong bahay.`, 34, -2); }
  else if (v.severity < 3) { const fun = cast.filter((o) => tr(o, 'humor') > 0.3).sort((a, b) => b.traits.humor - a.traits.humor)[0]; if (fun && chance(s, 0.35)) emit(s, 'punishment', [fun.id, lead.id], `Tawang-tawa si ${fun.nickname} sa parusa ni ${lead.nickname}.`, 16, 1); }
  else { const ally = cast.filter((o) => rel(s, o.id, lead.id).friendship > 25).sort((a, b) => compat(b, lead) - compat(a, lead))[0]; if (ally) emit(s, 'defend', [ally.id, lead.id], `Ipinagtanggol ni ${ally.nickname} si ${lead.nickname} matapos ang hatol.`, 28, 2); }
}

/** Once per in-game minute: lapels, deadlines, announcements and hearings. */
export function tickRules(s: GameState) {
  const D = s.discipline; if (s.season.phase === 'finished') return;
  for (const h of inHouse(s)) if (!h.mic && !h.asleep && !['shower', 'swim'].includes(h.action?.def ?? '') && chance(s, h.id === s.playerId ? 0.004 : 0.017)) h.mic = true;
  for (const h of inHouse(s)) if (roomAt(h.x, h.z) === 'corridor' && h.action?.source !== 'show') record(s, [h.id], 'outside', `Nahuli si ${h.nickname} sa Production Corridor, kung saan crew lang ang puwede.`, 'corridor');
  for (const p of D.penalties) if (p.status === 'active' && s.time >= p.until) { if (p.kind === 'privilege' || H(s, p.who).status !== 'in') { p.status = 'served'; continue; } p.status = 'failed'; const h = H(s, p.who); record(s, [h.id], 'shirk', `Hindi tinapos ni ${h.nickname} ang iniatas na parusa.`); }
  if (s.season.rules.strictness === 'off') { for (const v of D.log) if (v.status === 'pending') { v.status = 'dismissed'; v.resolvedAt = s.time; } return; }
  if (Math.floor(s.time) % 1440 === 1260 && (s.house.clean < 32 || s.house.dishes > 18)) { const h = [...inHouse(s)].filter((o) => !o.asleep).sort((a, b) => a.skills.cleaning + a.traits.patience - b.skills.cleaning - b.traits.patience)[0]; if (h && s.season.phase === 'running') record(s, [h.id], 'mess', `Naabutan ni Yah na makalat ang bahay. Kay ${h.nickname} ang pinakamaraming kalat.`, 'kitchen'); }
  if (s.season.live || s.season.pendingLive.length) return; const hr = hourOf(s.time), open = D.log.filter((v) => v.status === 'pending'); if (!open.length || hr < 7.5 || hr > 22) return;
  const heavy = open.filter((v) => needsHearing(s, v));
  for (const v of open) if (!heavy.includes(v) && s.time - v.t > 12) { resolveCase(s, v); return; }
  const soon = s.season.schedule.some((e) => e.t - s.time < 70 && !['weeklyTask', 'mission', 'delivery', 'taskResult'].includes(e.type));
  // Producers get three in-game hours to decide a serious case before Yah calls the house himself.
  if (heavy.length && !soon && hr > 8 && hr < 21 && (D.hearingNow || (s.time - D.lastHearing > 300 && s.time - Math.min(...heavy.map((v) => v.t)) > (s.mode === 'housemate' ? 40 : 180)))) openHearing(s, heavy);
}
export const needsHearing = (s: GameState, v: Violation) => v.severity >= 3 || HAS_HEARING.has(v.punish ?? verdict(s, v));
export function openHearing(s: GameState, cases: Violation[]) { s.discipline.hearingNow = false; s.discipline.lastHearing = s.time; startLive(s, 'hearing', { cases: cases.slice(0, 3).map((v) => v.id), cursor: 0, message: 'Buksan natin ang Book of Violations.' }); }
/** Yah reads each case aloud, ten minutes apiece, in front of everyone. */
export function tickHearing(s: GameState, L: LiveShow, el: number, end: () => void) {
  const ids = L.cases ?? [], i = L.cursor ?? 0; if (i < ids.length && el >= 5 + i * 10) { const v = s.discipline.log.find((x) => x.id === ids[i]); L.cursor = i + 1; if (v) resolveCase(s, v); } if (el > 5 + ids.length * 10) end();
}
/** Short summary for profiles and the producer's private file. */
export function fileOf(s: GameState, id: string) { const log = s.discipline.log.filter((v) => v.who.includes(id) && v.status !== 'dismissed'); return { log, total: log.length, points: strikes(s, id), penalties: s.discipline.penalties.filter((p) => p.who === id), worst: log.reduce((m, v) => Math.max(m, v.severity), 0) }; }
