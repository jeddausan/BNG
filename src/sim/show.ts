import { GAME } from '../data/brand';
import type { ChallengeResult, GameState, Housemate, LiveKind, LiveShow, NominationBallot, PlayerFail, ScheduledItem } from './types';
import { CHALLENGES, MISSIONS, PASS, WEEKLY_TASKS, challengeById, type ChallengeDef } from '../data/challenges';
import { GATE, GATHER, OBJ } from '../data/houseLayout';
import { chance, clamp, newId, pick, range, rnd, shuffle } from './rng';
import { H, allied, atTime, bump, canRomance, dayOf, emit, feel, inHouse, partnerOf, rel, remember, warmth } from './social';
import { taskAverage, taskReady } from './rally';
import { checkShirkers, tickHearing } from './rules';
import { cancelConversations } from './conversation';
import { finish, walkTo } from './ai';
import { ACTION } from './actions';

/** Reality-show flow: weekly schedule, live events, challenges, nominations, voting, evictions and the finale. */
const at = (s: GameState, day: number, hour: number, type: ScheduledItem['type'], label: string, data?: ScheduledItem['data']): ScheduledItem => ({ id: newId(s), t: atTime(day, hour), type, label, data });

export function nextChallenge(s: GameState, mode: 'solo' | 'team'): ChallengeDef {
  const pool = CHALLENGES.filter((c) => c.mode === mode); let left = pool.filter((c) => !s.season.usedChallenges.includes(c.id));
  if (!left.length) { s.season.usedChallenges = s.season.usedChallenges.filter((id) => challengeById(id).mode !== mode); left = pool; }
  const c = pick(s, left); s.season.usedChallenges.push(c.id); return c;
}

export function buildWeek(s: GameState) {
  const S = s.season, D = S.weekStartDay, long = S.rules.weekDays === 7, solo = nextChallenge(s, 'solo'), team = nextChallenge(s, 'team'); const d = (a: number, b: number) => D + (long ? b : a);
  S.schedule = S.schedule.filter((x) => x.t > s.time && !['weeklyTask', 'taskResult', 'challenge', 'nomination', 'eviction', 'delivery'].includes(x.type));
  S.schedule.push(
    at(s, D, S.week === 1 ? 11 : 10, 'weeklyTask', 'Weekly Task'), at(s, D, 15, 'mission', 'Secret Mission'),
    at(s, d(1, 2), 14, 'challenge', `Ligtas Challenge: ${solo.name}`, { challengeId: solo.id, kind: 'immunity' }), at(s, d(2, 4), long ? 14 : 11, 'challenge', team.name, { challengeId: team.id, kind: 'reward' }),
    at(s, d(2, 3), 19.5, 'nomination', 'Nomination Night'), at(s, d(2, 3), 17, 'taskResult', 'Weekly Task Result'), at(s, d(3, 6), 20, 'eviction', 'Eviction Night'),
  );
  if (long) S.schedule.push(at(s, D + 3, 9, 'delivery', 'Grocery Delivery'));
  if (S.rules.twists && (S.week === 1 || chance(s, 0.4))) S.schedule.push(at(s, d(0, 1), 20.5, 'party', 'Pool Party'));
  S.schedule.sort((a, b) => a.t - b.t); S.immune = [];
}
export function buildFinals(s: GameState) {
  const S = s.season, D = dayOf(s.time) + 1, c = nextChallenge(s, 'solo'); S.phase = 'finals'; S.weekStartDay = D;
  S.schedule = [at(s, D, 10, 'finalists', 'Finalists Reveal'), at(s, D, 15, 'challenge', c.name, { challengeId: c.id, kind: 'reward' }), at(s, D + 1, 20, 'finale', 'Grand Finale')];
}

export function openVoting(s: GameState, ids: string[], mode: 'save' | 'winner', double = false) {
  s.season.voting = { open: true, nominees: [...ids], tally: Object.fromEntries(ids.map((i) => [i, 0])), history: [], double, mode, playerVotes: 0 };
}

function release(s: GameState) { for (const h of inHouse(s)) if (h.action?.source === 'show') { h.action = null; h.nextThink = s.time + range(s, 0.5, 5); } }

function summon(s: GameState, h: Housemate, place: LiveShow['place'], i: number, def = 'gather') {
  const sl = GATHER[place][i % GATHER[place].length]; if (h.action && h.action.stage === 'do' && h.action.source !== 'show' && ACTION.has(h.action.def) && s.time - h.action.startedAt > 8) finish(s, h);
  h.asleep = false; h.action = { def, stage: 'goto', source: 'show', slot: i, startedAt: s.time, endsAt: 0, x: sl.x, z: sl.z }; if (!walkTo(s, h, sl.x, sl.z)) { h.x = sl.x; h.z = sl.z; h.path = []; h.moving = false; }
}
export function startLive(s: GameState, kind: LiveKind, extra: Partial<LiveShow> = {}) {
  const place = extra.place ?? (kind === 'finale' ? 'activity' : kind === 'party' ? 'pool' : 'living');
  s.season.live = { kind, stage: 'summon', startedAt: s.time, stageAt: s.time, place, ...extra }; cancelConversations(s);
  inHouse(s).forEach((h, i) => summon(s, h, place, i));
}
export function startChallenge(s: GameState, id: string, kind: 'immunity' | 'reward') {
  const d = challengeById(id); let teams: string[][] = [];
  if (d.mode === 'team') { const ids = shuffle(s, inHouse(s)).sort((a, b) => skillScore(b, d) - skillScore(a, d)).map((h) => h.id); teams = [[], []]; ids.forEach((x, i) => teams[i % 4 === 0 || i % 4 === 3 ? 0 : 1].push(x)); }
  startLive(s, 'challenge', { place: d.place, challenge: { id, kind, teams, rounds: [] } });
  emit(s, 'announce', [], `${kind === 'immunity' ? 'Ligtas Challenge' : 'Challenge time'}! ${d.name}${kind === 'immunity' ? '. Ang makalusot, ligtas sa nominasyon.' : ''}`, 20, 1);
}

function skillScore(h: Housemate, d: ChallengeDef) { let v = 0, w = 0; for (const k in d.skills) { const kk = k as keyof typeof d.skills; v += h.skills[kk] * d.skills[kk]!; w += d.skills[kk]!; } return v / w; }
function traitScore(h: Housemate, d: ChallengeDef) { let v = 0, w = 0; for (const k in d.traits) { const kk = k as keyof typeof d.traits; v += h.traits[kk] * d.traits[kk]!; w += d.traits[kk]!; } return w ? v / w : 50; }
/** Skill first, then temperament, then condition. Luck is only the last 15 percent. */
export function roundScore(s: GameState, h: Housemate, d: ChallengeDef, player?: number): number {
  const cond = h.needs.energy * 0.6 + h.mood * 0.4 - h.emotions.anxious * 0.2, sk = skillScore(h, d), tr = traitScore(h, d), luck = rnd(s) * 100;
  return clamp(player === undefined ? sk * 0.5 + tr * 0.2 + cond * 0.15 + luck * 0.15 : sk * 0.27 + tr * 0.13 + cond * 0.1 + player * 100 * 0.5);
}
export function teamChemistry(s: GameState, ids: string[]) { let v = 0, n = 0; for (const a of ids) for (const b of ids) if (a !== b) { v += warmth(s, a, b); n++; } return n ? v / n : 0; }

function runRound(s: GameState, L: LiveShow) {
  const c = L.challenge!, d = challengeById(c.id), r: Record<string, number> = {};
  for (const h of inHouse(s)) { r[h.id] = Math.round(roundScore(s, h, d, h.id === s.playerId ? c.playerSkill : undefined)); h.needs.energy = clamp(h.needs.energy - d.energy / 3); if (['physical', 'endurance'].includes(d.category)) h.needs.hygiene = clamp(h.needs.hygiene - 7); }
  c.rounds.push(r);
}
function finishChallenge(s: GameState, L: LiveShow): ChallengeResult {
  const c = L.challenge!, d = challengeById(c.id), ids = Object.keys(c.rounds[0]), sum = (id: string) => c.rounds.reduce((x, r) => x + (r[id] ?? 0), 0) / c.rounds.length; let winners: string[], totals: ChallengeResult['totals']; const me = s.playerId && ids.includes(s.playerId) && c.playerSkill !== undefined ? s.playerId : null, pass = me !== null && c.playerSkill! >= PASS;
  if (d.mode === 'team') {
    const sc = c.teams.map((t) => t.reduce((x, id) => x + sum(id), 0) / Math.max(1, t.length) + teamChemistry(s, t) * 0.18); const w = sc[0] >= sc[1] ? 0 : 1; winners = c.teams[w];
    totals = ids.map((id) => ({ id, score: Math.round(sum(id)) })).sort((a, b) => b.score - a.score);
    c.teams.forEach((t, i) => { for (const a of t) for (const b of t) if (a !== b) { if (i === w) bump(s, a, b, { friendship: 3, respect: 2, trust: 1.5 }, `Nanalo bilang team sa ${d.name}`); else bump(s, a, b, { friendship: H(s, a).traits.patience < 45 ? -2.5 : 1 }, `Natalo bilang team sa ${d.name}`); } });
    for (const id of c.teams[1 - w]) H(s, id).queue.unshift({ def: d.category === 'cooking' ? 'dishes' : 'clean', stage: 'goto', source: 'player', startedAt: 0, endsAt: 0 });
    s.house.groceries += ids.length * 1.6; if (d.category === 'cooking') { s.house.meals += ids.length; s.house.mealQuality = 86; }
  } else {
    totals = ids.map((id) => ({ id, score: Math.round(sum(id) * 10) / 10 })).sort((a, b) => b.score - a.score); winners = [(me && !pass ? totals.find((t) => t.id !== me) ?? totals[0] : totals[0]).id]; // A failed game can never win.
    const lastId = totals[totals.length - 1].id; if (lastId !== winners[0]) H(s, lastId).queue.unshift({ def: 'dishes', stage: 'goto', source: 'player', startedAt: 0, endsAt: 0 });
    for (const h of inHouse(s)) if (h.id !== winners[0] && h.traits.ambition > 60) bump(s, h.id, winners[0], { rivalry: 5, respect: 3 }, `Natalo kay ${H(s, winners[0]).nickname} sa ${d.name}`);
  }
  for (const id of ids) {
    const h = H(s, id), won = winners.includes(id);
    if (won) { h.stats.wins++; feel(h, 'proud', 38); feel(h, 'happy', 26); h.needs.fun = clamp(h.needs.fun + 16); remember(s, h, 'won', [], 7, 46, `Nanalo sa ${d.name}`); }
    else { feel(h, h.traits.ambition > 65 ? 'irritated' : 'sad', h.traits.ambition / 4.5); remember(s, h, 'lost', [], -3, 24 + h.traits.ambition / 5, `Natalo sa ${d.name}`); }
  }
  if (c.kind === 'immunity') { s.season.immune = [winners[0]]; if (me && pass && passIsSafe(s) && winners[0] !== me) s.season.immune.push(me); if (me && !pass) failed(s, 'ligtas'); }
  else if (me && !pass && d.mode === 'team' && !winners.includes(me)) { failed(s, 'team'); for (const id of c.teams.find((t) => t.includes(me)) ?? []) if (id !== me) bump(s, id, me, { respect: -4, resentment: 5 }, `Sinisi sa talo ng team sa ${d.name}`); }
  const res: ChallengeResult = { challengeId: d.id, t: s.time, kind: c.kind, mode: d.mode, teams: c.teams, rounds: c.rounds, totals, winners, reward: c.kind === 'immunity' ? `Ligtas sa susunod na nominasyon. ${d.reward}` : d.reward, consequence: d.consequence, ...(me ? { player: { score: c.playerSkill!, pass, safe: c.kind === 'immunity' && s.season.immune.includes(me) } } : {}) };
  s.season.challenges.push(res); const wn = winners.map((i) => H(s, i).nickname).join(', ');
  emit(s, 'challenge', winners, `${wn} ang panalo sa ${d.name}!${c.kind === 'immunity' ? ' Ligtas sa susunod na nominasyon.' : ''}`, 46, 3, { big: true }); return res;
}

/** With five or more left, passing the Ligtas Challenge is enough. Below that only the winner is safe, so a ballot always has two names to pick from. */
export const passIsSafe = (s: GameState) => inHouse(s).length >= 5;
function failed(s: GameState, what: PlayerFail) { const f = (s.season.fails ??= []); if (!f.includes(what)) f.push(what); }
const BLAME: [PlayerFail, number, string][] = [['task', 22, 'Dahil kay {o}, bagsak kami sa weekly task.'], ['team', 13, 'Natalo ang team namin dahil kay {o}.'], ['ligtas', 9, 'Bumagsak si {o} sa Ligtas Challenge. Mahina ang laban niya.']];

/** Who a housemate would nominate and why, from real relationships and strategy. */
export function chooseNominees(s: GameState, v: Housemate): NominationBallot {
  const pool = nominable(s, v.id);
  const scored = pool.map((o) => {
    const r = rel(s, v.id, o.id), strat = v.traits.ambition / 100; const why: [number, string][] = [
      [r.resentment * 0.75, `Hindi ko pa nakakalimutan ang ginawa ni ${o.nickname}.`], [r.jealousy * 0.6, `Hindi ako komportable kay ${o.nickname} ngayon.`], [Math.max(0, -r.friendship) * 0.6 + 6, `Hindi kami masyadong nagkakaintindihan ni ${o.nickname}.`],
      [(r.rivalry * 0.4 + Math.max(0, o.popularity - 48) * 0.6 + o.stats.wins * 4) * strat * 1.3, `Malakas si ${o.nickname}. Laro ito, kaya siya.`], [Math.max(0, 34 - r.trust) * 0.6, `Hindi ko pa buo ang tiwala kay ${o.nickname}.`], [Math.max(0, 55 - o.skills.cleaning) * 0.14 * (s.house.clean < 60 ? 1.6 : 0.6), `Kulang sa kilos sa bahay si ${o.nickname}.`],
    ];
    if (o.id === s.playerId) for (const [k, n, t] of BLAME) if (s.season.fails?.includes(k)) why.push([n, t.replace('{o}', o.nickname)]);
    why.sort((a, b) => b[0] - a[0]); const shield = Math.max(0, r.friendship) * 0.55 + r.loyalty * 0.3 + (allied(s, v.id, o.id) ? 22 - strat * 9 : 0) + (partnerOf(s, v.id) === o.id ? 60 : 0);
    return { o, score: why.reduce((x, w) => x + w[0], 0) - shield + range(s, 0, 9), reason: why[0][1] };
  }).sort((a, b) => b.score - a.score);
  return { voter: v.id, picks: scored.slice(0, 2).map((x, i) => ({ id: x.o.id, points: 2 - i, reason: x.reason })) };
}
export function nominable(s: GameState, voter: string) { const all = inHouse(s).filter((h) => h.id !== voter), open = all.filter((h) => !s.season.immune.includes(h.id)); return open.length >= 2 ? open : all; }

function finishNomination(s: GameState, L: LiveShow) {
  const points: Record<string, number> = {}; for (const b of L.ballots!) for (const p of b.picks) points[p.id] = (points[p.id] ?? 0) + p.points;
  const ranked = Object.entries(points).filter(([id]) => H(s, id).status === 'in').sort((a, b) => b[1] - a[1]); const n = Math.min(s.season.rules.nominees, ranked.length), cut = ranked[n - 1]?.[1] ?? 0;
  // A tie at the cut adds one more nominee at most, and never leaves fewer than one person safe.
  const nominees = ranked.filter(([, p]) => p >= cut).slice(0, Math.min(n + 1, inHouse(s).length - 1)).map(([id]) => id); const exposed = !!L.message;
  const auto = s.discipline.autoNominees.filter((id) => H(s, id).status === 'in'); s.discipline.autoNominees = []; for (const id of auto) if (!nominees.includes(id) && nominees.length < inHouse(s).length - 1) nominees.push(id);
  s.season.nominees = nominees; s.season.nominations.push({ week: s.season.week, t: s.time, ballots: L.ballots!, points, nominees, immune: [...s.season.immune], exposed, ...(auto.length ? { auto } : {}) }); openVoting(s, nominees, 'save', L.double);
  for (const id of nominees) { const h = H(s, id); h.stats.timesNominated++; feel(h, 'anxious', 46); feel(h, 'sad', 24); remember(s, h, 'nominated', [], -6, 60, `Na-nominate sa Week ${s.season.week}`); }
  emit(s, 'nomination', nominees, `Nominado ngayong linggo: ${nominees.map((i) => H(s, i).nickname).join(', ')}.`, 62, -2, { big: true });
  for (const b of L.ballots!) for (const p of b.picks) {
    const v = H(s, b.voter), t = H(s, p.id), ally = allied(s, v.id, t.id) || rel(s, t.id, v.id).friendship > 45; if (!exposed && !(ally && chance(s, 0.2))) continue;
    bump(s, t.id, v.id, { trust: -7, resentment: ally ? 16 : 8, friendship: ally ? -9 : -3, loyalty: ally ? -14 : 0 }, `Nalamang ni-nominate siya ni ${v.nickname}`);
    if (ally) { remember(s, t, 'betrayed', [v.id], -9, 88, `Ni-nominate ako ni ${v.nickname}, kala ko kakampi`); feel(t, 'irritated', 34); feel(t, 'sad', 30); s.alliances = s.alliances.map((a) => (a.members.includes(v.id) && a.members.includes(t.id) ? { ...a, members: a.members.filter((m) => m !== v.id) } : a)).filter((a) => a.members.length > 1); emit(s, 'betrayal', [v.id, t.id], `Laglagan! Nalaman ni ${t.nickname} na si ${v.nickname} ang isa sa nag-nominate sa kanya.`, 80, -4, { big: true }); }
  }
}

export function voteShare(s: GameState): Record<string, number> { const v = s.season.voting; if (!v) return {}; const sum = Object.values(v.tally).reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(v.nominees.map((i) => [i, v.tally[i] / sum])); }

export function evict(s: GameState, id: string, share = 0) {
  const h = H(s, id); if (h.status !== 'in') return; cancelConversations(s, [id]); h.status = 'evicted'; h.evictedDay = dayOf(s.time); h.placement = inHouse(s).length + 1; h.action = null; h.path = []; h.moving = false; h.convo = null; h.queue = []; h.asleep = false;
  s.season.evictions.push({ id, t: s.time, week: s.season.week, share }); s.season.nominees = s.season.nominees.filter((x) => x !== id); s.season.immune = s.season.immune.filter((x) => x !== id);
  s.couples = s.couples.filter((c) => c.a !== id && c.b !== id); s.alliances = s.alliances.map((a) => ({ ...a, members: a.members.filter((m) => m !== id) })).filter((a) => a.members.length > 1);
  for (const m of s.season.missions) if (m.who === id && m.status === 'active') m.status = 'failed'; else if (m.target === id && m.status === 'active') m.target = undefined;
  for (const o of inHouse(s)) { const r = rel(s, o.id, id); feel(o, 'sad', Math.max(4, r.friendship * 0.6 + r.attraction * 0.2)); if (r.friendship > 15) remember(s, o, 'evicted', [id], -5, 40 + r.friendship * 0.3, `Umalis si ${h.nickname} sa bahay`); }
}

function placeAtSlot(h: Housemate, face: number) { if (h.action) { h.action.stage = 'do'; h.face = face; } }

export function tickShow(s: GameState) {
  const S = s.season; if (S.phase === 'finished') return;
  while (S.schedule.length && S.schedule[0].t <= s.time) S.pendingLive.push(S.schedule.shift()!);
  if (!S.live && S.pendingLive.length) dispatch(s, S.pendingLive.shift()!);
  if (S.live) tickLive(s, S.live);
  // The day's weekly-task game comes up by itself at four if the player has not started it.
  { const hr = (s.time % 1440) / 60; if (hr >= 16 && hr < 22 && !S.pendingLive.length && taskReady(s)) s.pendingPick = 'task'; }
  for (const m of S.missions) if (m.status === 'active' && s.time > m.deadline) { m.status = 'failed'; const h = H(s, m.who); feel(h, 'embarrassed', 20); s.house.groceries = Math.max(0, s.house.groceries - 3); emit(s, 'mission', [m.who], `Nabigo si ${h.nickname} sa secret mission. Bawas groceries ang bahay.`, 26, -1); }
}

function dispatch(s: GameState, e: ScheduledItem) {
  const S = s.season;
  switch (e.type) {
    case 'weeklyTask': startWeeklyTask(s); break;
    case 'taskResult': resolveWeeklyTask(s); break;
    case 'mission': assignMission(s); break;
    case 'delivery': s.house.groceries += inHouse(s).length * 3; emit(s, 'announce', [], 'May dumating na groceries sa bodega!', 14, 3); break;
    case 'challenge': if (inHouse(s).length > 1) startChallenge(s, e.data?.challengeId ?? nextChallenge(s, 'solo').id, e.data?.kind ?? 'reward'); break;
    case 'nomination': if (inHouse(s).length > S.rules.finalists) startLive(s, 'nomination', { ballots: [], order: shuffle(s, inHouse(s)).map((h) => h.id), cursor: 0, message: S.rules.twists && chance(s, 0.14) ? 'exposed' : undefined, double: S.rules.twists && inHouse(s).length > S.rules.finalists + 3 && chance(s, 0.12) }); break;
    case 'eviction': startLive(s, 'eviction', S.voting ? {} : { message: 'Walang lalabas ngayong linggo dahil may sapilitang umalis na.' }); break;
    case 'party': startLive(s, 'party'); emit(s, 'party', inHouse(s).map((h) => h.id), 'Pool party! Isang gabi na walang laro, puro sayaw.', 30, 4, { big: true }); break;
    case 'finalists': { const f = inHouse(s).map((h) => h.id); openVoting(s, f, 'winner'); startLive(s, 'announce', { message: `Sila ang finalists: ${f.map((i) => H(s, i).nickname).join(', ')}. Bukas na ang botohan para sa Big Winner!` }); emit(s, 'finale', f, `Finalists na sina ${f.map((i) => H(s, i).nickname).join(', ')}!`, 60, 5, { big: true }); break; }
    case 'finale': startLive(s, 'finale'); break;
  }
}

function tickLive(s: GameState, L: LiveShow) {
  const S = s.season, el = s.time - L.stageAt, cast = inHouse(s); const go = (st: LiveShow['stage']) => { L.stage = st; L.stageAt = s.time; };
  for (const h of cast) if (h.action?.source === 'show' && h.action.stage === 'goto' && !h.moving && h.action.def !== 'ballot' && h.action.def !== 'leave') placeAtSlot(h, GATHER[L.place][h.action.slot! % GATHER[L.place].length].face);
  if (L.stage === 'summon') {
    if (!cast.every((h) => h.action?.source === 'show' && h.action.stage === 'do') && el < 40) return;
    for (const h of cast) { if (h.action?.source !== 'show') continue; if (h.action.stage !== 'do') { h.x = h.action.x!; h.z = h.action.z!; h.path = []; h.moving = false; h.action.stage = 'do'; } }
    go('run'); if (L.kind === 'challenge') { cast.forEach((h) => { if (h.action) h.action.def = 'perform'; }); if (s.playerId && cast.some((h) => h.id === s.playerId)) s.pendingPick = 'minigame'; }
    return;
  }
  switch (L.kind) {
    case 'welcome': case 'announce': if (el > 14) end(s); break;
    case 'party':
      if (el > 80) { for (const h of cast) { h.needs.fun = clamp(h.needs.fun + 45); h.needs.social = clamp(h.needs.social + 25); feel(h, 'happy', 26); feel(h, 'excited', 20); remember(s, h, 'party', [], 6, 34, 'Pool party'); } for (let i = 0; i < cast.length * 1.5; i++) { const a = pick(s, cast), b = pick(s, cast); if (a !== b) { const v = { friendship: 3, attraction: canRomance(a, b) ? 2 : 0 }; bump(s, a.id, b.id, v, 'Nagsayaw sa party'); bump(s, b.id, a.id, v, 'Nagsayaw sa party'); } } s.house.clean = clamp(s.house.clean - 16); s.house.dishes += 4; end(s); } break;
    case 'challenge': {
      const c = L.challenge!; if (L.stage === 'run') { if (c.rounds.length < 3 && el >= 9 * (c.rounds.length + 1)) runRound(s, L); if (c.rounds.length === 3 && el >= 31) { L.results = finishChallenge(s, L); go('reveal'); cast.forEach((h) => { if (h.action) h.action.def = 'gather'; }); } } else if (el > 10) end(s); break;
    }
    case 'nomination': tickNomination(s, L, el, go); break;
    case 'hearing': tickHearing(s, L, el, () => end(s)); break;
    case 'eviction': {
      if (L.stage === 'run') { if (el < 14) return; const noms = (S.voting?.nominees ?? []).filter((i) => H(s, i).status === 'in'); if (!noms.length) { end(s); nextWeek(s); return; } const share = voteShare(s); noms.sort((a, b) => (share[a] ?? 0) - (share[b] ?? 0)); const n = S.voting?.double && noms.length > 2 && cast.length - 2 >= S.rules.finalists ? 2 : 1; L.evictees = noms.slice(0, n); if (S.voting) S.voting.open = false; go('reveal');
        for (const id of L.evictees) { const h = H(s, id); emit(s, 'eviction', [id], `${h.nickname}, ikaw ang lalabas ng ${GAME} ${Math.round((share[id] ?? 0) * 100)}% ng boto.`, 88, -3, { big: true }); feel(h, 'sad', 60); } for (const id of S.nominees) if (!L.evictees.includes(id)) { const h = H(s, id); feel(h, 'happy', 30); feel(h, 'anxious', -60); } }
      else if (L.stage === 'reveal') { if (el < 12) return; for (const id of L.evictees!) { const h = H(s, id); h.action = { def: 'leave', stage: 'goto', source: 'show', startedAt: s.time, endsAt: 0 }; walkTo(s, h, GATE.x, GATE.z); } go('done'); }
      else if (L.evictees!.every((id) => !H(s, id).moving) || el > 60) { const share = voteShare(s); for (const id of L.evictees!) evict(s, id, share[id] ?? 0); S.voting = null; end(s); nextWeek(s); } break;
    }
    case 'finale': {
      if (L.stage === 'run') { if (el < 16) return; const share = voteShare(s); L.ranking = cast.map((h) => h.id).sort((a, b) => (share[a] ?? 0) - (share[b] ?? 0)); L.cursor = 0; go('reveal'); }
      else if (L.stage === 'reveal' && el > 7 * (L.cursor! + 1)) { const id = L.ranking![L.cursor!], place = L.ranking!.length - L.cursor!, h = H(s, id); h.placement = place; L.cursor!++; if (place > 1) emit(s, 'finale', [id], `${h.nickname}, ${place === 2 ? 'Second' : place === 3 ? 'Third' : `${place}th`} Placer!`, 60, 3, { big: true }); else { S.winner = id; feel(h, 'happy', 100); emit(s, 'winner', [id], `Si ${h.name} ang BIG WINNER ng ${S.title}! ₱${S.rules.prize.toLocaleString('en-US')} ang premyo.`, 100, 5, { big: true }); if (S.voting) S.voting.open = false; S.phase = 'finished'; cast.forEach((x) => { x.status = x.id === id ? 'winner' : 'finalist'; if (x.action) x.action.def = 'celebrate'; }); } } break;
    }
  }
}

function tickNomination(s: GameState, L: LiveShow, el: number, go: (st: LiveShow['stage']) => void) {
  if (L.stage === 'reveal') { if (el > 12) end(s); return; }
  const order = L.order!.filter((id) => H(s, id).status === 'in'), chair = OBJ.get('confessChair1')!.slots[0]; if (L.cursor! >= order.length) { finishNomination(s, L); go('reveal'); return; }
  const h = H(s, order[L.cursor!]), a = h.action; if (!a || a.def !== 'ballot') { h.action = { def: 'ballot', stage: 'goto', source: 'show', slot: a?.slot ?? L.cursor!, startedAt: s.time, endsAt: 0 }; walkTo(s, h, chair.x, chair.z); return; }
  if (a.stage === 'goto') { if (!h.moving || s.time - a.startedAt > 30) { h.x = chair.x; h.z = chair.z; h.path = []; h.moving = false; h.face = chair.face; a.stage = 'do'; a.endsAt = s.time + 3; if (h.id === s.playerId) s.pendingPick = 'nominate'; } return; }
  // The player's ballot is filled by submitNomination; everyone else decides here.
  if (s.time >= a.endsAt) { if (!L.ballots!.some((b) => b.voter === h.id)) L.ballots!.push(chooseNominees(s, h)); L.cursor!++; const slot = a.slot!; summon(s, h, L.place, slot); }
}

function end(s: GameState) { s.season.live = null; release(s); }
function nextWeek(s: GameState) {
  const S = s.season; S.nominees = []; S.voting = null; S.fails = []; if (inHouse(s).length <= S.rules.finalists) { buildFinals(s); return; }
  S.week++; S.weekStartDay = dayOf(s.time) + 1; buildWeek(s);
}

export function startWeeklyTask(s: GameState) {
  const S = s.season, prev = S.weeklyTask?.id, d = pick(s, WEEKLY_TASKS.filter((w) => w.id !== prev)), n = inHouse(s).length, days = S.rules.weekDays === 7 ? 3.3 : 2.3; const ok = S.weeklyTask ? S.weeklyTask.success : true;
  if (S.week > 1) { s.house.groceries += Math.round(n * 2.2 * S.rules.weekDays * (ok ? 1 : 0.62)); s.house.budget = ok ? 6500 : 3500; }
  S.weeklyTask = { id: d.id, name: d.name, text: d.text, metric: d.metric, goal: Math.round(d.perHead * n * days * 0.62), progress: 0, done: false };
  emit(s, 'weeklyTask', [], `Weekly task: ${d.name}. ${d.text}${S.week > 1 ? (ok ? ' Buo ang budget ngayong linggo.' : ' Bawas ang budget dahil sa nakaraang task.') : ''}`, 24, 1, { big: true });
}
export function resolveWeeklyTask(s: GameState) {
  const w = s.season.weeklyTask; if (!w || w.done) return; checkShirkers(s, w); w.done = true; const avg = taskAverage(s), me = inHouse(s).find((h) => h.id === s.playerId); if (me && avg !== null) w.playerPass = avg >= PASS;
  // The player carries the house: a failing average fails the task for everyone.
  w.success = w.progress >= w.goal && w.playerPass !== false; if (me && w.playerPass === false) { failed(s, 'task'); for (const h of inHouse(s)) if (h !== me) bump(s, h.id, me.id, { respect: -5, resentment: 6 }, `Bumagsak ang ${w.name} dahil sa kanya`); }
  for (const h of inHouse(s)) { feel(h, w.success ? 'proud' : 'sad', 22); feel(h, w.success ? 'happy' : 'irritated', 16); }
  if (!w.success) { const lazy = [...inHouse(s)].sort((a, b) => a.traits.patience - b.traits.patience)[0]; for (const h of inHouse(s)) if (h.id !== lazy.id && chance(s, 0.4)) bump(s, h.id, lazy.id, { respect: -4, resentment: 4 }, 'Sinisi sa bagsak na weekly task'); }
  emit(s, 'weeklyTask', [], w.success ? `Pasado ang bahay sa ${w.name}! Buo ang budget sa susunod na linggo.` : w.playerPass === false ? `Bagsak ang bahay sa ${w.name} dahil kay ${me!.nickname}. Bawas ang budget, at may mga nakatingin nang masama.` : `Bagsak ang bahay sa ${w.name}. Bawas ang budget.`, 36, w.success ? 3 : -3, { big: true });
}

export function assignMission(s: GameState, who?: string, kind?: string) {
  const S = s.season, free = inHouse(s).filter((h) => !S.missions.some((m) => m.who === h.id && m.status === 'active')); const h = who ? H(s, who) : free.length ? pick(s, free) : null; if (!h || h.status !== 'in') return null;
  S.missions.filter((m) => m.who === h.id && m.status === 'active').forEach((m) => { m.status = 'failed'; });
  const d = kind ? MISSIONS.find((m) => m.kind === kind)! : pick(s, MISSIONS), t = d.targeted ? pick(s, inHouse(s).filter((o) => o.id !== h.id)) : undefined;
  const m = { id: newId(s), who: h.id, kind: d.kind, target: t?.id, text: d.text.replace('{T}', t?.nickname ?? ''), count: 0, goal: d.goal, deadline: s.time + 2880, status: 'active' as const, reward: 'Dagdag groceries at suporta ng fans' };
  S.missions.push(m); if (S.missions.length > 40) S.missions.shift(); emit(s, 'mission', [h.id], `May secret mission si ${h.nickname}: ${m.text}`, 22, 0); return m;
}
/** Called whenever an action or conversation completes, to advance secret missions. */
export function progressMission(s: GameState, who: string, what: { intent?: string; action?: string; target?: string; ok: boolean }) {
  for (const m of s.season.missions) {
    if (m.status !== 'active' || m.who !== who || !what.ok) continue; const d = MISSIONS.find((x) => x.kind === m.kind)!; if (d.intent ? d.intent !== what.intent : d.action !== what.action) continue; if (m.target && m.target !== what.target) continue;
    if (++m.count >= m.goal) { m.status = 'success'; const h = H(s, who); feel(h, 'proud', 34); feel(h, 'excited', 18); s.house.groceries += 6; remember(s, h, 'mission', [], 6, 40, 'Natapos ang secret mission'); emit(s, 'mission', [who], `Tagumpay ang secret mission ni ${h.nickname}! Dagdag groceries sa bahay.`, 40, 3, { big: true }); }
  }
}
