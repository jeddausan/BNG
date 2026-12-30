import { HASHTAG } from '../data/brand';
import type { EventType, GameEvent, GameState } from './types';
import { chance, clamp, newId, pick, range, rnd, shuffle } from './rng';
import { H, inHouse, onEvent } from './social';

/** Fictional audience. Every post, trend and popularity change is derived from an emitted GameEvent. */
const FANS: [string, string][] = [['BahayUpdates', '@BahayUpdatesDaw'], ['TitaNgMandaluyong', '@titang_live'], ['PuyatClub', '@puyatclub247'], ['RealityReply', '@realityreply'], ['Marisol_Nanonood', '@marisolnanood'], ['KanalAnalyst', '@kanalanalyst'], ['OFW Dubai Boy', '@ofwdxbboy'], ['ChikaNiBebang', '@chikanibebang'], ['Lolo Streams', '@lolostreams'], ['PopcornPatrol', '@popcornpatrol'], ['Sana All Fan', '@sanaallfan'], ['DormRoom12', '@dormroom12'], ['JeepneyCritic', '@jeepneycritic'], ['HindiAkoBias', '@hindiakobias']];
type Tpl = [string, number]; // text, sentiment
const T: Partial<Record<EventType, Tpl[]>> = {
  argue: [['Kapag talaga gutom, umiinit ang ulo. Kumain muna, {a}.', 0], ['Grabe ang sagutan nina {a} at {b}! Nabitawan ko ang kape ko.', -1], ['Team {b} ako rito. Sorry not sorry.', -1], ['{a}, hinga muna. Pinapanood ka ng lola ko.', -1], ['Sino ba talaga ang mali? Kasi parang pareho, pero mas mali si {a}.', -2], ['Finally may nagsabi! Go {a}!', 1]],
  joke: [['GENG GENG! {a}, idol!', 2], ['Napabuga ako ng kape kay {a}. Bayad mo keyboard ko.', 2], ['Kanal humor ni {a}, dito ako nakatira.', 1], ['HAHAHAHA si {a} talaga ang rason kaya ako nanonood!', 2], ['Yung tawa ni {b}, ringtone ko na.', 2], ['{a} for Big Winner, tapos na ang usapan.', 2], ['Sinubukan ko yung joke ni {a} sa opisina. Tahimik. Siya lang pala ang may kaya.', 1], ['Napahinto ako sa paghuhugas dahil kay {a}.', 2], ['May sariling laugh track si {b}.', 1]],
  roast: [['Lods {b}, may ice pack ka ba? Nasunog ka ni {a}.', 1], ['Walang aray-aray, {b}!', 0], ['Na-roast si {b} nang live, HAHAHA {a} walang awa!', 1], ['Medyo below the belt na si {a} ah.', -2], ['Kailangan ng ointment ni {b}.', 1]],
  gossip: [['Si {a}, walking press conference.', 0], ['Hoy {a}, tantanan mo si {c}!', -2], ['Kung wala si {a}, tahimik ang show. Kailangan natin siya.', 1], ['Grabe ang marites network sa bahay na ’to, mas mabilis pa sa WiFi ko.', 0]],
  flirt: [['{a} at {b}?! AYIEEE!', 2], ['Hindi ako kinikilig. *kinikilig*', 2], ['Yung tingin ni {b} kay {a}, magpakasal na kayo.', 2], ['Eme lang yan para sa airtime.', -1]],
  couple: [['SILA NA!!! {a} at {b}!!! Umiiyak ako sa jeep!', 3], ['Tama ang hula ko mula Day 1. Bayaran niyo ako.', 2], ['Sana all sinasagot.', 1]], rejected: [['Aray {a}. Virtual hug, beh.', 2], ['Ang respectful ng pag-reject ni {b}. Ganun dapat.', 2]], breakup: [['Hindi ako okay. Hindi kami okay. #TeamIyak', -1], ['{a}, deserve mo ang better.', 1]],
  jealous: [['Yung mukha ni {a} nung nakita niya sina {b} at {c}, HAHA selos yarn?', 1], ['{a}, kalma, walang kayo.', -1]], comfort: [['Ang bait ni {a}. Protektahan natin siya.', 3], ['Pinaiyak ako ni {a}. Tunay na kaibigan.', 3], ['Kailangan ko ng {a} sa buhay ko.', 2]], defend: [['{a} defending {b}? AYIEEE!', 3], ['Green flag si {a}, periodt.', 3], ['Yan ang {a} na binoto ko!', 3]],
  apologize: [['Character development ni {a}, love to see it.', 2], ['Buti pa sila nagkakabati, kami ng kapitbahay hindi pa.', 2]], alliance: [['Grabe si {a}, tahimik lang pero siya pala ang mastermind.', 1], ['Alyansa agad? {a} at {b}, nakikita namin kayo.', -1]], exposed: [['BUKING! Lagot ka {b}!', -2], ['{a}, huwag mong palagpasin yan!', 1]], betrayal: [['TRAYDOR SI {a}! Hindi ako makakatulog!', -3], ['Laro lang yan, pero ang sakit para kay {b}.', -2]],
  violation: [['Lagot si {a}! Nasa listahan na naman ni Yah.', 0], ['Ang pasaway ni {a}, pero content ha.', 1], ['Basahin mo kasi ang rulebook, {a}! Nandiyan lang sa sala!', -1], ['Bakit parang mas strict pa si Yah kaysa sa nanay ko?', 1], ['Deserve ni {a} yung parusa. Rules are rules.', -2]], punishment: [['HAHAHA {a} vs {b}, parusa edition.', 1], ['Nadamay ang buong bahay kay {b}. Group project feels.', -1], ['Kawawa naman si {b}, pero ayan, sumunod kasi.', 0]],
  challenge: [['DASURV ni {a}! Ang galing!', 3], ['Luto. Joke, ang husay ni {a}.', 1], ['{a} carrying the season on their back.', 2]], nomination: [['Hindi puwedeng umalis si {a}! Boto na!', 2], ['Sakit ng listahan ngayon. Save {a}!', 2], ['Oras na siguro para kay {b}.', -1]], eviction: [['Hindi ko matanggap. Ibalik si {a}!', 2], ['Salamat sa lahat ng tawa, {a}. Mami-miss ka namin.', 3], ['Tama lang. Sorry, {a}.', -1]],
  weeklyTask: [['Bahay na ’to, minsan may disiplina, minsan wala.', 0], ['Manalo kayo, gutom na gutom na sila oh.', 0]], mission: [['Halata si {a} na may mission HAHA.', 1], ['Ang galing umarte ni {a}, best actress/actor!', 1]], party: [['Pool party! Bakit wala akong invite?', 2], ['May sasayaw, may iiyak, may aamin. Kilala ko na ’to.', 1]], bestfriends: [['{a} at {b} friendship goals, huwag niyo silang paghihiwalayin!', 3]], hug: [['Yakap nina {a} at {b}, naka-loop sa phone ko.', 2]],
  twist: [['TWIST?! Sino ang nag-isip nito, bigyan ng raise!', 1], ['Yah, tama na, may altapresyon ang nanay ko.', 0]], finale: [['Finale na! Hindi ako maghuhugas ng plato hangga’t walang panalo.', 2]], winner: [['{a} PALDO!!! GENG GENG!!!', 3], ['{a} ANG BIG WINNER! Sulit lahat ng puyat!', 3], ['Congrats {a}! Pa-burger naman!', 3]], confession: [['Yung confession ni {a}, tagos.', 2]], cooked: [['Gutom na ako sa luto ni {a}.', 2], ['Pahingi ng recipe, {a}!', 2], ['Naamoy ko hanggang dito yung niluluto ni {a}.', 1]],
};
/** Popularity change for each actor position. */
const POP: Partial<Record<EventType, number[]>> = { violation: [-0.9, -0.6], joke: [1.1, 0.4], roast: [0.4, 0.4], gossip: [-0.25, 0.1, 0.1], flirt: [0.35, 0.35], couple: [3.5, 3.5], rejected: [1.6, 0.3], breakup: [0.4, 0.4], jealous: [-0.4, 0, 0], argue: [-1, -0.3], comfort: [1.5, 0.8], defend: [2.6, 0.6, -1], apologize: [1.6, 0.9], alliance: [0.2, 0], exposed: [0.8, -2.2], betrayal: [-3.2, 2.2], challenge: [1.9], mission: [0.4], bestfriends: [1.6, 1.6], hug: [0.7, 0.7], cooked: [0.7], nomination: [0.5, 0.5, 0.5], confession: [0.5] };

export const shipName = (a: string, b: string) => { const [x, y] = [a, b].sort(); return x.slice(0, Math.ceil(x.length / 2)) + y.slice(Math.floor(y.length / 2)).toLowerCase(); };
function heat(s: GameState, tag: string, v: number) { const t = s.social.trends.find((x) => x.tag === tag); if (t) { t.heat += v; t.posts += Math.round(v * range(s, 60, 140)); } else s.social.trends.push({ tag, heat: v, posts: Math.round(v * range(s, 60, 140)) }); }

onEvent((s, e) => {
  if (s.mode !== undefined) {
    const p = POP[e.type]; if (p) e.who.forEach((id, i) => {
      const h = H(s, id); let d = p[Math.min(i, p.length - 1)] ?? 0; if (!d) return; if (e.type === 'argue' && e.valence >= 0) d = Math.abs(d) * 0.5; if (e.type === 'roast' && e.valence < 0) d = i === 0 ? -0.8 : 0.8;
      // Repeating the same behaviour bores viewers, so the effect fades within a day.
      const rep = s.events.filter((x) => x.type === e.type && s.time - x.t < 1440 && x.who[i] === id).length; d /= 1 + rep * 0.35;
      h.popularity = clamp(h.popularity + d * (d > 0 ? (104 - h.popularity) / 55 : h.popularity / 55), 3, 98); h.sentiment = Math.max(-100, Math.min(100, h.sentiment + d * 2.6)); h.fans = Math.max(500, Math.round(h.fans * (1 + d * 0.006) + e.drama * range(s, 2, 8)));
    });
    if (T[e.type] && (e.big || chance(s, 0.35 + e.drama / 140))) { const n = 1 + Math.floor(e.drama / 34); for (let i = 0; i < n; i++) s.social.queue.push({ t: s.time + 4 + i * range(s, 5, 22), eventId: e.id }); }
    const n = e.who.map((i) => H(s, i).nickname); heat(s, HASHTAG, e.drama / 9);
    if ((e.type === 'flirt' || e.type === 'couple' || e.type === 'defend') && n.length > 1) heat(s, `#${shipName(n[0], n[1])}`, e.drama / 5); if (e.type === 'argue') { heat(s, `#Team${n[0]}`, e.drama / 9); heat(s, `#Team${n[1]}`, e.drama / 8); } if (e.type === 'nomination') n.forEach((x) => heat(s, `#Save${x}`, 12)); if (e.type === 'eviction') heat(s, `#Paalam${n[0]}`, 26); if (e.type === 'betrayal') heat(s, '#Laglagan', 24); if (e.type === 'exposed') heat(s, '#BukingSeason', 14); if (e.type === 'challenge') heat(s, `#Galing${n[0]}`, 9); if (e.type === 'winner') heat(s, `#BigWinner${n[0]}`, 90); if (e.type === 'comfort') heat(s, `#Protect${n[0]}`, 5);
  }
});

function post(s: GameState, e: GameEvent) {
  const opts = T[e.type]; if (!opts) return; const n = e.who.map((i) => H(s, i).nickname); const usable = opts.filter(([t]) => (!t.includes('{b}') || n[1]) && (!t.includes('{c}') || n[2]) && (e.valence >= 0 || e.type !== 'joke')); const recent = s.social.posts.slice(-26); if (!usable.length) return;
  const fresh = usable.map(([t, v]) => [t.replaceAll('{a}', n[0] ?? '').replaceAll('{b}', n[1] ?? '').replaceAll('{c}', n[2] ?? ''), v] as Tpl).filter(([t]) => !recent.some((r) => r.text === t)); if (!fresh.length) return;
  const [text, sent] = pick(s, fresh); const used = recent.slice(-5).map((r) => r.handle), [name, handle] = shuffle(s, FANS).find((f) => !used.includes(f[1]))!; const pop = e.who[0] ? H(s, e.who[0]).fans / 20000 : 1, likes = Math.round((200 + e.drama * range(s, 20, 160)) * Math.min(4, pop));
  const tag = s.social.trends.length > 1 && chance(s, 0.6) ? [...s.social.trends].sort((a, b) => b.heat - a.heat).slice(0, 5).find((t) => t.heat > 5 && n.some((x) => t.tag.toLowerCase().includes(x.toLowerCase().slice(0, 3))))?.tag : undefined;
  s.social.posts.push({ id: newId(s), t: s.time, handle, name, text, likes, shares: Math.round(likes * range(s, 0.05, 0.3)), tag: tag ?? HASHTAG, sentiment: sent, eventId: e.id }); if (s.social.posts.length > 140) s.social.posts.splice(0, 20);
}

/** Runs every ten in-game minutes. */
export function tickAudience(s: GameState) {
  const due = s.social.queue.filter((q) => q.t <= s.time); if (due.length) { s.social.queue = s.social.queue.filter((q) => q.t > s.time); for (const q of due) { const e = s.events.find((x) => x.id === q.eventId); if (e) post(s, e); } }
  for (const t of s.social.trends) t.heat *= 0.985; s.social.trends = s.social.trends.filter((t) => t.heat > 1); if (s.social.trends.length > 14) s.social.trends = [...s.social.trends].sort((a, b) => b.heat - a.heat).slice(0, 12);
  for (const h of inHouse(s)) { h.sentiment *= 0.9985; h.popularity += (50 + h.sentiment * 0.25 - h.popularity) * 0.0026 + range(s, -0.42, 0.42); }
  const v = s.season.voting; if (v?.open) { const hr = (s.time % 1440) / 60, act = hr > 1 && hr < 7 ? 0.2 : hr > 18 && hr < 23 ? 1.7 : 1; for (const id of v.nominees) { const h = H(s, id); if (h.status !== 'in') continue; v.tally[id] += Math.round(voteWeight(s, id) * 900 * act * (0.75 + rnd(s) * 0.5)); } const last = v.history.at(-1); if (!last || s.time - last.t >= 60) { const sum = Object.values(v.tally).reduce((a, b) => a + b, 0) || 1; v.history.push({ t: s.time, share: Object.fromEntries(v.nominees.map((i) => [i, v.tally[i] / sum])) }); if (v.history.length > 72) v.history.shift(); } }
}
export function voteWeight(s: GameState, id: string) { const h = H(s, id); return Math.exp((h.popularity - 50) / 17) * (1 + h.sentiment / 260) * Math.sqrt(h.fans / 20000); }
