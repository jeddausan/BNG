import type { ChallengeCategory, SkillId, TraitId } from '../sim/types';

/** Lowest game score that counts as a pass for the player. */
export const PASS = 0.6;
/** Weekly-task games the player gets, one per day. */
export const TASK_SHIFTS = 3;

export interface ChallengeDef {
  id: string; name: string; category: ChallengeCategory; mode: 'solo' | 'team'; place: 'activity' | 'living' | 'pool';
  instructions: string; rules: string[]; requirement: string; skills: Partial<Record<SkillId, number>>; traits: Partial<Record<TraitId, number>>;
  pose: string; reward: string; consequence: string; energy: number;
}
export const CATEGORY_LABEL: Record<ChallengeCategory, string> = {
  physical: 'Physical', mental: 'Mental', teamwork: 'Teamwork', cooking: 'Cooking', creative: 'Creative', performance: 'Performance', memory: 'Memory', endurance: 'Endurance', social: 'Social',
};
const lose = 'Ang huli sa ranking ang maghuhugas ng plato buong gabi.';
export const CHALLENGES: ChallengeDef[] = [
  { id: 'takbo', name: 'Takbo o Tago', category: 'physical', mode: 'solo', place: 'activity', instructions: 'Tapusin ang obstacle course nang tatlong ikot. Pinakamabilis ang panalo.', rules: ['Tatlong ikot, isang score bawat ikot.', 'Bawal mang-harang.', 'Pagod ka? Bawas sa bilis mo.'], requirement: 'Kailangan ng enerhiya.', skills: { sports: 1 }, traits: { ambition: 0.5, confidence: 0.3 }, pose: 'run', reward: 'Panalo: 300 pogi points at saya buong araw.', consequence: lose, energy: 22 },
  { id: 'hilahan', name: 'Hilahan ng Ego', category: 'physical', mode: 'team', place: 'activity', instructions: 'Tug of war, best of three. Lakas ng buong team ang binibilang.', rules: ['Dalawang team, tatlong hila.', 'Mas malakas pag magkakasundo ang team.', 'Bawal ang magwalk-out.'], requirement: 'Dalawang team.', skills: { sports: 0.8, leadership: 0.4 }, traits: { ambition: 0.4 }, pose: 'pull', reward: 'Dagdag groceries para sa bahay.', consequence: 'Talo: sila ang maglilinis ng sala.', energy: 24 },
  { id: 'quiz', name: 'Utak o Tulog', category: 'mental', mode: 'solo', place: 'living', instructions: 'Tatlong round ng mabilisang tanong. Tama ang sagot, bilis ang tiebreaker.', rules: ['Isang sagot bawat tanong.', 'Bawal magturo ng katabi.', 'Bawas puntos pag kabado.'], requirement: 'Malinaw na isip.', skills: { wits: 1 }, traits: { confidence: 0.4, patience: 0.3 }, pose: 'think', reward: 'Panalo: unang pili sa ulam bukas.', consequence: lose, energy: 8 },
  { id: 'budgetan', name: 'Budgetarian', category: 'mental', mode: 'team', place: 'living', instructions: 'Pagkasyahin ang ₱500 sa isang linggong menu ng team.', rules: ['May tatlong inspection.', 'Kailangan pumayag ang buong team.', 'Sobra sa budget, bawas puntos.'], requirement: 'Dalawang team.', skills: { wits: 0.7, negotiation: 0.6 }, traits: { patience: 0.4 }, pose: 'think', reward: 'Dagdag groceries para sa bahay.', consequence: 'Talo: bawas sa budget.', energy: 8 },
  { id: 'tulay', name: 'Tulay ng Tiwala', category: 'teamwork', mode: 'team', place: 'activity', instructions: 'Gumawa ng tulay mula sa kahon at lubid, saka patawirin ang buong team.', rules: ['Tatlong bahagi: plano, gawa, tawid.', 'Tiwala sa isa’t isa ang bonus.', 'Pag may nahulog, ulit.'], requirement: 'Dalawang team.', skills: { leadership: 0.7, crafting: 0.7 }, traits: { empathy: 0.4, patience: 0.4 }, pose: 'build', reward: 'Dagdag groceries para sa bahay.', consequence: 'Talo: sila ang maglilinis ng sala.', energy: 18 },
  { id: 'lutong', name: 'Lutong Laban', category: 'cooking', mode: 'team', place: 'activity', instructions: 'Isang oras, isang kawali, isang signature dish kada team.', rules: ['Tikim, presentation at teamwork ang score.', 'Pantay ang sangkap.', 'Bawal ang puro magic sarap.'], requirement: 'Dalawang team.', skills: { cooking: 1, leadership: 0.3 }, traits: { patience: 0.4 }, pose: 'cook', reward: 'May handa ang buong bahay.', consequence: 'Talo: sila ang maghuhugas.', energy: 14 },
  { id: 'adobo', name: 'Adobo Wars', category: 'cooking', mode: 'solo', place: 'activity', instructions: 'Kanya-kanyang adobo. Blind tasting ang magpapasya.', rules: ['Tatlong tikim, tatlong score.', 'Bawal magpakilala ng luto.', 'Sunog ay sunog.'], requirement: 'Marunong humawak ng sandok.', skills: { cooking: 1 }, traits: { patience: 0.5, confidence: 0.2 }, pose: 'cook', reward: 'Panalo: exempted sa pagluluto.', consequence: lose, energy: 12 },
  { id: 'obra', name: 'Obra Maestrakels', category: 'creative', mode: 'solo', place: 'living', instructions: 'Gumawa ng portrait ng kasamang pinakamalapit sa iyo gamit ang basura.', rules: ['Creativity, gawa at kuwento ang score.', 'Bawal manira ng gawa ng iba.', 'Recyclables lang ang gamit.'], requirement: 'Malikhaing kamay.', skills: { crafting: 1 }, traits: { empathy: 0.3, humor: 0.3 }, pose: 'build', reward: 'Panalo: naka-display sa sala ang obra.', consequence: lose, energy: 10 },
  { id: 'dula', name: 'Dula-dulaan sa Sala', category: 'performance', mode: 'team', place: 'activity', instructions: 'Limang minutong dula tungkol sa buhay sa bahay. Oo, puwedeng magparinig.', rules: ['Acting, tawa at team chemistry ang score.', 'Lahat may linya.', 'Bawal personalan.'], requirement: 'Dalawang team.', skills: { performance: 1 }, traits: { confidence: 0.4, humor: 0.4 }, pose: 'dance', reward: 'Party night para sa lahat.', consequence: 'Talo: sila ang maglilinis ng sala.', energy: 14 },
  { id: 'birit', name: 'Birit Royale', category: 'performance', mode: 'solo', place: 'living', instructions: 'Karaoke showdown. Tatlong kanta, tatlong score.', rules: ['Boses, dating at hatak sa audience.', 'Bawal ang lip sync.', 'Ang mic, huwag agawin.'], requirement: 'Lakas ng loob.', skills: { performance: 1 }, traits: { confidence: 0.6 }, pose: 'sing', reward: 'Panalo: solo mic buong gabi.', consequence: lose, energy: 10 },
  { id: 'resibo', name: 'Nasaan ang Resibo?', category: 'memory', mode: 'solo', place: 'living', instructions: 'Tandaan ang pagkakasunod-sunod ng mga nangyari sa bahay.', rules: ['Pahaba nang pahaba ang sequence.', 'Isang mali, tapos ang round.', 'Bawal ang notes.'], requirement: 'Matalas na alaala.', skills: { wits: 1 }, traits: { patience: 0.5 }, pose: 'think', reward: 'Panalo: silip sa isang boto.', consequence: lose, energy: 8 },
  { id: 'kapit', name: 'Kapit Lang, Beh', category: 'endurance', mode: 'solo', place: 'pool', instructions: 'Tumayo sa gilid ng pool na may hawak na tray ng baso. Huling matira, panalo.', rules: ['Bawal ibaba ang tray.', 'Bawal sumandal.', 'Puwedeng mang-asar, bawal manulak.'], requirement: 'Pahinga at pasensya.', skills: { sports: 0.6 }, traits: { patience: 0.8, ambition: 0.5 }, pose: 'hold', reward: 'Panalo: kama na malapit sa electric fan.', consequence: lose, energy: 26 },
  { id: 'planking', name: 'Plank para sa Pangarap', category: 'endurance', mode: 'solo', place: 'activity', instructions: 'Plank habang binabasahan ng sulat mula sa bahay.', rules: ['Tatlong checkpoint.', 'Tuhod sa sahig, tanggal.', 'Puwedeng umiyak, bawal tumigil.'], requirement: 'Core strength at lakas ng loob.', skills: { sports: 0.8 }, traits: { patience: 0.5, ambition: 0.5 }, pose: 'plank', reward: 'Panalo: dagdag na sulat mula sa pamilya.', consequence: lose, energy: 26 },
  { id: 'kilala', name: 'Kilala Mo Ba Ako?', category: 'social', mode: 'team', place: 'living', instructions: 'Hulaan ang sagot ng ka-team mo sa mga personal na tanong.', rules: ['Puntos bawat tugmang sagot.', 'Mas kilala ninyo ang isa’t isa, mas mataas.', 'Bawal ang senyasan.'], requirement: 'Dalawang team.', skills: { negotiation: 0.6 }, traits: { empathy: 0.7, sociability: 0.4 }, pose: 'think', reward: 'Dagdag groceries para sa bahay.', consequence: 'Talo: bawas sa budget.', energy: 6 },
];
export const challengeById = (id: string) => CHALLENGES.find((c) => c.id === id)!;

export interface WeeklyTaskDef { id: string; name: string; text: string; metric: string; perHead: number }
/** metric is an action id; progress counts minutes spent on it. perHead is minutes per housemate per day. */
export const WEEKLY_TASKS: WeeklyTaskDef[] = [
  { id: 'sayaw', name: 'Sayaw Hanggang Sumakit', text: 'Mag-ensayo ng production number sa Activity Area.', metric: 'practice', perHead: 26 },
  { id: 'linis', name: 'Kintab o Kahihiyan', text: 'Panatilihing malinis ang buong bahay.', metric: 'clean', perHead: 17 },
  { id: 'pawis', name: 'Pawis Republic', text: 'Mag-ipon ng oras ng ehersisyo bilang isang bahay.', metric: 'exercise', perHead: 24 },
  { id: 'luto', name: 'Lutong Bahay Marathon', text: 'Magluto ng totoong pagkain. Hindi binibilang ang noodles.', metric: 'cook', perHead: 13 },
  { id: 'halaman', name: 'Plantito Plantita Week', text: 'Buhayin ang gulayan. Diligan, kausapin, mahalin.', metric: 'garden', perHead: 14 },
];

export interface MissionDef { kind: string; intent?: string; action?: string; goal: number; targeted: boolean; text: string }
export const MISSIONS: MissionDef[] = [
  { kind: 'patawa', intent: 'joke', goal: 3, targeted: true, text: 'Patawanin si {T} nang tatlong beses. Bawal sabihin kung bakit.' },
  { kind: 'papuri', intent: 'compliment', goal: 4, targeted: false, text: 'Magbigay ng apat na papuri na mukhang totoo.' },
  { kind: 'asar', intent: 'roast', goal: 3, targeted: true, text: 'I-roast si {T} nang tatlong beses nang hindi siya napipikon.' },
  { kind: 'chismis', intent: 'gossip', goal: 3, targeted: false, text: 'Magkalat ng tatlong chismis nang hindi nahuhuli.' },
  { kind: 'karamay', intent: 'comfort', goal: 2, targeted: false, text: 'Maging sandalan. Mag-comfort ng dalawang housemate.' },
  { kind: 'chef', action: 'cook', goal: 2, targeted: false, text: 'Ipagluto ang bahay nang dalawang beses nang walang reklamo.' },
  { kind: 'katulong', action: 'dishes', goal: 2, targeted: false, text: 'Maghugas ng plato nang dalawang beses kahit hindi mo toka.' },
];
