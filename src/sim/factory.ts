import { GAME } from '../data/brand';
import type { Discipline, EmotionId, GameState, Housemate, HousemateProfile, Mode, NeedId, SeasonRules, HouseState } from './types';
import { EMOTIONS, NEEDS } from './types';
import { GATE } from '../data/houseLayout';
import { range } from './rng';
import { newRel } from './social';
import { compat } from './conversation';
import { buildWeek } from './show';

export const SAVE_VERSION = 2;
export const DEFAULT_RULES: SeasonRules = { strictness: 'normal', offRules: [], weekDays: 4, finalists: 3, nominees: 2, twists: true, romance: true, prize: 1000000 };
export const MIN_CAST = 4, MAX_CAST = 12;

export function makeHousemate(s: { rng: number }, p: HousemateProfile, bed: number, enterAt: number): Housemate {
  return {
    ...structuredClone(p), status: 'in', enterAt, mood: 60, x: GATE.x, z: GATE.z, face: Math.PI, path: [], moving: false, action: null, queue: [], convo: null, nextThink: enterAt, cooldowns: {}, recent: [], memories: [],
    needs: Object.fromEntries(NEEDS.map((n) => [n, range(s, 62, 92)])) as Record<NeedId, number>, emotions: Object.fromEntries(EMOTIONS.map((e) => [e, e === 'excited' ? 40 : e === 'anxious' ? 18 : 0])) as Record<EmotionId, number>,
    popularity: 42 + range(s, 0, 20), sentiment: range(s, -4, 18), fans: Math.round(range(s, 9000, 30000)), wakeAt: 345 + range(s, 0, 120) - (p.traits.ambition - 50) * 0.9, bed, asleep: false, mic: true,
    stats: { convos: 0, fights: 0, wins: 0, timesNominated: 0, confessions: 0, meals: 0 },
  };
}
export const newDiscipline = (): Discipline => ({ log: [], penalties: [], autoNominees: [], lastHearing: -9999, hearingNow: false });
export interface NewGameOptions { mode: Mode; title: string; cast: HousemateProfile[]; playerId?: string | null; rules?: Partial<SeasonRules>; style?: HouseState['style']; seed?: number; number?: number }

export function newGame(o: NewGameOptions): GameState {
  if (o.cast.length < MIN_CAST || o.cast.length > MAX_CAST) throw new Error(`Kailangan ng ${MIN_CAST} hanggang ${MAX_CAST} housemates.`);
  if (o.cast.some((c) => c.age < 18)) throw new Error('Mga nasa hustong gulang lang (18+) ang puwedeng housemate.');
  if (new Set(o.cast.map((c) => c.id)).size !== o.cast.length) throw new Error('May naulit na housemate.');
  const n = o.cast.length, rules = { ...DEFAULT_RULES, ...o.rules }; rules.finalists = Math.max(2, Math.min(rules.finalists, n - 1));
  const s: GameState = {
    version: SAVE_VERSION, rng: o.seed ?? (Math.random() * 2 ** 31) | 0, nextId: 1, time: 540, mode: o.mode, playerId: o.mode === 'housemate' ? o.playerId ?? o.cast[0].id : null, freeWill: true,
    housemates: [], rels: {}, convos: [], chatLog: [], lineUse: {}, rumors: [], confessions: [], events: [], alliances: [], couples: [],
    house: { style: o.style ?? 'kalat', groceries: Math.round(n * 2.2 * rules.weekDays), meals: Math.ceil(n / 2), mealQuality: 62, dishes: 1, clean: 88, laundry: 12, plants: 70, budget: 5000 },
    season: { title: o.title || `${GAME} Season 1`, number: o.number ?? 1, phase: 'running', week: 1, weekStartDay: 1, rules, schedule: [], live: null, pendingLive: [], immune: [], nominees: [], nominations: [], challenges: [], evictions: [], weeklyTask: null, missions: [], voting: null, usedChallenges: [] },
    social: { posts: [], trends: [], queue: [] }, discipline: newDiscipline(), episodes: [], pendingPick: null,
  };
  s.housemates = o.cast.map((p, i) => makeHousemate(s, p, i + 1, 541 + i * 3.2));
  for (const a of s.housemates) for (const b of s.housemates) if (a !== b) { const r = newRel(), c = compat(a, b); r.friendship = Math.round(c * 9 + range(s, -3, 5)); r.respect += Math.round(c * 6); r.attraction = a.likes.includes(b.gender) ? Math.max(0, Math.round(range(s, -8, 20) + c * 7)) : 0; s.rels[`${a.id}>${b.id}`] = r; }
  buildWeek(s);
  return s;
}
