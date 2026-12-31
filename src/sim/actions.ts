import type { GameState, Housemate, NeedId, SkillId } from './types';
import type { ObjType } from '../data/houseLayout';
import { rally, taskReady } from './rally';
import { hourOf, inHouse, penaltyOf, strikes, feel } from './social';
import { clamp, range } from './rng';

export interface ActionDef {
  id: string; label: string; doing: string; objs: ObjType[]; pose?: string; dur: [number, number];
  gain: Partial<Record<NeedId, number>>; skill?: SkillId; talk: boolean;
  /** Extra utility on top of need relief. Return -Infinity to forbid. */
  bias: (s: GameState, h: Housemate) => number;
  done?: (s: GameState, h: Housemate, minutes: number) => void;
}
const no = -Infinity;
const t = (h: Housemate, k: keyof Housemate['traits']) => (h.traits[k] - 50) / 50;
const sk = (h: Housemate, k: SkillId) => (h.skills[k] - 50) / 50;
const near = (h: number, c: number, w: number) => Math.max(0, 1 - Math.min(Math.abs(h - c), 24 - Math.abs(h - c)) / w);
export const mealTime = (h: number) => Math.max(near(h, 8, 1.6), near(h, 12.5, 1.5), near(h, 19, 1.7));
const task = (s: GameState, m: string) => (s.season.weeklyTask && !s.season.weeklyTask.done && s.season.weeklyTask.metric === m ? 16 : 0);
export const isNight = (time: number) => { const h = hourOf(time); return h >= 22.5 || h < 6; };
const learn = (h: Housemate, k: SkillId, v: number) => { h.skills[k] = clamp(h.skills[k] + v * (1 - h.skills[k] / 110)); };

export const ACTIONS: ActionDef[] = [
  { id: 'sleep', label: 'Matulog', doing: 'natutulog', objs: ['bed'], dur: [420, 500], gain: { energy: 100, comfort: 40 }, talk: false,
    bias: (s, h) => { const hr = hourOf(s.time); return hr >= 21.5 || hr < 5 ? 34 + (hr >= 23 || hr < 5 ? 34 : 0) : h.needs.energy < 14 ? 20 : no; } },
  { id: 'nap', label: 'Umidlip', doing: 'umiidlip', objs: ['bed', 'hammock'], dur: [50, 90], gain: { energy: 22, comfort: 18 }, talk: false,
    bias: (s, h) => { const hr = hourOf(s.time); return hr > 12 && hr < 18 && h.needs.energy < 60 ? 2 : no; } },
  { id: 'eat', label: 'Kumain ng ulam', doing: 'kumakain', objs: ['chair'], pose: 'eat', dur: [22, 34], gain: { hunger: 62, comfort: 6, social: 4 }, talk: true,
    bias: (s) => (s.house.meals >= 1 ? 6 + mealTime(hourOf(s.time)) * 26 : no),
    done: (s, h) => { if (s.house.meals >= 1) { s.house.meals--; s.house.dishes++; h.stats.meals++; h.needs.fun = clamp(h.needs.fun + (s.house.mealQuality - 50) / 8); } } },
  { id: 'snack', label: 'Mag-merienda', doing: 'nagme-merienda', objs: ['fridge'], dur: [8, 14], gain: { hunger: 26, fun: 3 }, talk: true,
    bias: (s, h) => (h.needs.hunger > 72 ? no : s.house.meals >= 1 && mealTime(hourOf(s.time)) > 0.3 ? -14 : 0),
    // Emergency lugaw keeps an empty fridge from being a dead end, but it is a poor meal.
    done: (s, h) => { if (s.house.groceries >= 1) s.house.groceries--; else { h.needs.hunger = clamp(h.needs.hunger - 4); h.needs.fun = clamp(h.needs.fun - 6); } } },
  { id: 'cook', label: 'Magluto', doing: 'nagluluto', objs: ['stove', 'island'], dur: [28, 42], gain: { fun: 5 }, skill: 'cooking', talk: true,
    bias: (s, h) => { const n = inHouse(s).length; if (s.house.groceries < 4 || s.house.meals >= n) return task(s, 'cook') && s.house.groceries > n * 3 && s.house.meals < n * 1.5 ? 4 : no; return 10 + mealTime((hourOf(s.time) + 0.9) % 24) * 26 + sk(h, 'cooking') * 13 + t(h, 'empathy') * 3 + task(s, 'cook') - s.house.meals * 2.4; },
    done: (s, h) => { const n = Math.min(6, Math.floor(s.house.groceries / 0.7)); s.house.groceries -= n * 0.7; const q = clamp(h.skills.cooking * 0.8 + range(s, 0, 28)); s.house.mealQuality = s.house.meals + n ? (s.house.mealQuality * s.house.meals + q * n) / (s.house.meals + n) : q; s.house.meals += n; s.house.dishes += 2; learn(h, 'cooking', 1.6); } },
  { id: 'dishes', label: 'Maghugas ng plato', doing: 'naghuhugas ng plato', objs: ['kitchenSink'], dur: [14, 24], gain: { hygiene: 2 }, skill: 'cleaning', talk: true,
    bias: (s, h) => (s.house.dishes < 3 ? no : Math.min(26, s.house.dishes * 1.7) + sk(h, 'cleaning') * 11 + t(h, 'patience') * 5),
    done: (s, h) => { s.house.dishes = Math.max(0, s.house.dishes - 9); learn(h, 'cleaning', 0.8); } },
  { id: 'clean', label: 'Maglinis', doing: 'naglilinis', objs: ['coffeeTable', 'diningTable', 'counter', 'wardrobe'], pose: 'clean', dur: [18, 32], gain: { comfort: 4 }, skill: 'cleaning', talk: true,
    bias: (s, h) => (s.house.clean > 93 ? no : (100 - s.house.clean) * 0.34 + sk(h, 'cleaning') * 12 + t(h, 'patience') * 4 + task(s, 'clean')),
    done: (s, h) => { s.house.clean = clamp(s.house.clean + 7 + h.skills.cleaning / 11); learn(h, 'cleaning', 1); } },
  { id: 'laundry', label: 'Maglaba', doing: 'naglalaba', objs: ['washer', 'ironing'], dur: [20, 34], gain: { hygiene: 6 }, skill: 'cleaning', talk: true,
    bias: (s, h) => (s.house.laundry < 25 ? no : s.house.laundry * 0.26 + sk(h, 'cleaning') * 8), done: (s) => { s.house.laundry = Math.max(0, s.house.laundry - 34); } },
  { id: 'inventory', label: 'Mag-ayos ng supplies', doing: 'nag-aayos ng bodega', objs: ['shelf'], dur: [14, 22], gain: { comfort: 2 }, talk: true,
    bias: (_s, h) => -4 + sk(h, 'leadership') * 9 + sk(h, 'wits') * 4, done: (s, h) => { s.house.groceries += 0.6; learn(h, 'leadership', 0.5); } },
  { id: 'shower', label: 'Maligo', doing: 'naliligo', objs: ['shower'], dur: [13, 22], gain: { hygiene: 78, comfort: 8, energy: 3 }, talk: false,
    bias: (s) => { const h = hourOf(s.time); return 2 + (near(h, 7.5, 2.5) + near(h, 20.5, 2)) * 9; }, done: (s) => { s.house.laundry = clamp(s.house.laundry + 3.4); } },
  { id: 'freshen', label: 'Maghilamos', doing: 'naghihilamos', objs: ['sink'], dur: [5, 9], gain: { hygiene: 20, energy: 2 }, talk: false, bias: (_s, h) => (h.needs.hygiene > 78 ? no : -3) },
  { id: 'cr', label: 'Mag-CR', doing: 'nasa CR', objs: ['toilet'], dur: [5, 11], gain: { comfort: 16 }, talk: false, bias: (_s, h) => (h.needs.comfort > 80 ? no : 0) },
  { id: 'tv', label: 'Manood ng TV', doing: 'nanonood ng TV', objs: ['sofa'], dur: [28, 60], gain: { fun: 30, comfort: 16 }, talk: true, bias: (s, h) => near(hourOf(s.time), 20.5, 3) * 11 - t(h, 'ambition') * 4 },
  { id: 'videogame', label: 'Maglaro ng console', doing: 'naglalaro ng console', objs: ['sofa'], pose: 'game', dur: [28, 55], gain: { fun: 40, comfort: 6 }, skill: 'wits', talk: true, bias: (_s, h) => (h.hobbies.includes('video games') ? 9 : -4) + t(h, 'humor') * 2, done: (_s, h) => learn(h, 'wits', 0.7) },
  { id: 'karaoke', label: 'Mag-karaoke', doing: 'nagka-karaoke', objs: ['karaoke'], dur: [16, 34], gain: { fun: 46, social: 10 }, skill: 'performance', talk: false,
    bias: (s, h) => { const hr = hourOf(s.time); return hr < 9 || hr > 22.5 ? no : sk(h, 'performance') * 11 + t(h, 'confidence') * 7 - 3; }, done: (_s, h) => learn(h, 'performance', 1.1) },
  { id: 'relax', label: 'Mag-relax', doing: 'nagre-relax', objs: ['armchair', 'lounger', 'hammock', 'logSeat', 'sofa'], dur: [18, 42], gain: { comfort: 36, fun: 8 }, talk: true, bias: (s, h) => (h.mood < 40 ? 6 : 0) + near(hourOf(s.time), 16.5, 2.5) * 5 },
  { id: 'exercise', label: 'Mag-ehersisyo', doing: 'nag-eehersisyo', objs: ['treadmill', 'bench', 'weights', 'yogaMat', 'punchbag'], dur: [22, 44], gain: { fun: 15 }, skill: 'sports', talk: false,
    bias: (s, h) => (h.needs.energy < 38 ? no : sk(h, 'sports') * 15 + t(h, 'ambition') * 6 + near(hourOf(s.time), 6.8, 1.8) * 9 + near(hourOf(s.time), 17, 2) * 6 + task(s, 'exercise') + 2),
    done: (_s, h, m) => { h.needs.energy = clamp(h.needs.energy - m * 0.17); h.needs.hygiene = clamp(h.needs.hygiene - m * 0.38); learn(h, 'sports', 1.4); } },
  { id: 'swim', label: 'Lumangoy', doing: 'lumalangoy', objs: ['poolWater'], dur: [20, 40], gain: { fun: 42, hygiene: 8, comfort: 6 }, skill: 'sports', talk: true,
    bias: (s, h) => { const hr = hourOf(s.time); return hr < 8 || hr > 21 || h.needs.energy < 30 ? no : near(hr, 15, 4.5) * 9 + t(h, 'impulsiveness') * 3; }, done: (s, h, m) => { h.needs.energy = clamp(h.needs.energy - m * 0.13); s.house.laundry = clamp(s.house.laundry + 1.5); } },
  { id: 'practice', label: 'Mag-ensayo', doing: 'nag-eensayo', objs: ['stageSpot'], dur: [22, 42], gain: { fun: 18, social: 3 }, skill: 'performance', talk: true,
    bias: (s, h) => { const hr = hourOf(s.time), soon = s.season.schedule.some((e) => e.type === 'challenge' && e.t > s.time && e.t - s.time < 1200); return hr < 7 || hr > 21.5 ? no : t(h, 'ambition') * 9 + sk(h, 'performance') * 6 + (soon ? 7 : 0) + task(s, 'practice') - 4; },
    done: (_s, h, m) => { learn(h, 'performance', 1.2); learn(h, 'wits', 0.4); h.needs.energy = clamp(h.needs.energy - m * 0.09); } },
  { id: 'garden', label: 'Magdilig ng halaman', doing: 'nagdidilig ng halaman', objs: ['plantBed'], dur: [12, 24], gain: { comfort: 14, fun: 8 }, skill: 'crafting', talk: true,
    bias: (s, h) => { const hr = hourOf(s.time); return hr < 6 || hr > 19 ? no : (100 - s.house.plants) * 0.16 + t(h, 'patience') * 6 + (h.hobbies.includes('halaman') ? 9 : 0) + task(s, 'garden') - 4; }, done: (s) => { s.house.plants = clamp(s.house.plants + 24); } },
  { id: 'bonfire', label: 'Tumambay sa bonfire', doing: 'nasa bonfire', objs: ['logSeat'], dur: [30, 60], gain: { comfort: 24, fun: 18, social: 6 }, talk: true, bias: (s, h) => { const hr = hourOf(s.time); return hr < 18.5 && hr > 1 ? no : 10 + t(h, 'sociability') * 5; } },
  { id: 'grill', label: 'Mag-ihaw', doing: 'nag-iihaw', objs: ['grill'], dur: [24, 38], gain: { fun: 12 }, skill: 'cooking', talk: true,
    bias: (s, h) => { const hr = hourOf(s.time); return s.house.groceries < 14 || s.house.meals > 3 || hr < 15.5 || hr > 20 ? no : sk(h, 'cooking') * 12 + 2; }, done: (s, h) => { s.house.groceries -= 3.5; s.house.meals += 5; s.house.mealQuality = clamp(62 + h.skills.cooking / 4); s.house.clean = clamp(s.house.clean - 2); } },
  { id: 'rulebook', label: 'Basahin ang Rulebook', doing: 'nagbabasa ng House Rulebook', objs: ['rulebook'], dur: [8, 14], gain: { comfort: 3 }, talk: false,
    bias: (s, h) => { const hr = hourOf(s.time); return s.season.rules.strictness === 'off' || hr < 7 || hr > 22 || (h.cooldowns.rulesread ?? 0) > s.time ? no : -7 + t(h, 'patience') * 7 + t(h, 'honesty') * 3 + Math.min(12, strikes(s, h.id) * 2.5); }, done: (s, h) => { h.cooldowns.rulesread = s.time + 2880; } },
  { id: 'vanity', label: 'Mag-ayos sa salamin', doing: 'nag-aayos sa vanity', objs: ['vanity'], pose: 'wash', dur: [6, 12], gain: { hygiene: 12, comfort: 6, fun: 4 }, talk: true,
    bias: (s, h) => { const hr = hourOf(s.time); return hr < 6.5 || hr > 22 ? no : -4 + t(h, 'confidence') * 4 + (h.voice === 'clout_chaser' ? 7 : 0) + near(hr, 8.5, 1.5) * 5; }, done: (_s, h) => feel(h, 'proud', 6) },
  { id: 'buzz', label: 'Pindutin ang task buzzer', doing: 'pumipindot ng task buzzer', objs: ['buzzer'], dur: [1.5, 2.5], gain: { fun: 3 }, talk: false,
    // Pressed by whoever cares most when the house is falling behind.
    bias: (s, h) => { const w = s.season.weeklyTask, hr = hourOf(s.time); if (!w || w.done || hr < 8 || hr > 20 || s.time - (w.buzzAt ?? -9999) < 360) return no; return w.progress / w.goal < 0.85 ? -5 + t(h, 'ambition') * 9 + sk(h, 'leadership') * 9 : no; }, done: (s, h) => { rally(s, h.id); if (h.id === s.playerId && taskReady(s)) s.pendingPick = 'task'; } },
  { id: 'repair', label: 'Mag-ayos ng sinira', doing: 'nagkukumpuni', objs: ['ironing', 'shelf'], pose: 'build', dur: [28, 40], gain: { comfort: 2 }, skill: 'crafting', talk: true,
    bias: (s, h) => (penaltyOf(s, h.id, 'repair') ? 16 : no), done: (_s, h) => learn(h, 'crafting', 1.5) },
  { id: 'confess', label: 'Pumunta sa Confession Room', doing: 'nasa Confession Room', objs: ['confessChair'], dur: [14, 22], gain: { comfort: 12, social: 6 }, talk: false,
    bias: (s, h) => { const hr = hourOf(s.time); if (hr < 8 || hr > 23) return no; const intense = Math.max(...Object.values(h.emotions)); return -6 + intense * 0.3 + (s.season.nominees.includes(h.id) ? 8 : 0) + (h.voice === 'clout_chaser' ? 7 : 0); } },
];
export const ACTION = new Map(ACTIONS.map((a) => [a.id, a]));
/** Show-driven stances that are not tied to an object. */
export const SHOW_DOING: Record<string, string> = { gather: 'nagtitipon', perform: 'nasa challenge', ballot: 'bumoboto sa Confession Room', social: 'lalapit kay', leave: 'umaalis ng bahay', goto: 'naglalakad' };
