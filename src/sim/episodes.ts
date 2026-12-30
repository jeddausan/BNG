import type { Episode, EventType, GameState } from './types';
import { H } from './social';
import { hash } from './util';

/** Turns the day's real events into an episode title and recap. */
export function makeEpisode(s: GameState, day: number): Episode {
  const ev = s.events.filter((e) => Math.floor(e.t / 1440) + 1 === day && e.type !== 'announce'), n = (t: EventType) => ev.filter((e) => e.type === t).length; const top = [...ev].sort((a, b) => b.drama - a.drama), of = (t: EventType) => top.find((e) => e.type === t); const nm = (t: EventType, i = 0) => { const id = of(t)?.who[i]; return id ? H(s, id).nickname : ''; };
  const c: [number, string][] = [];
  if (n('winner')) c.push([200, `${nm('winner')} ang Big Winner!`]); if (n('eviction')) c.push([90, 'Laban o Layas?'], [92, `Paalam, ${nm('eviction')}`]); if (n('couple')) c.push([88, 'May Something Na Sila!']); if (n('breakup')) c.push([86, 'Walang Forever sa Sala']); if (n('betrayal')) c.push([84, 'Friendship Over, Bes?'], [83, `Insurance Pala, ${nm('betrayal')}?`]); if (n('nomination')) c.push([76, 'Nomination na May Kasamang Sakit'], [74, 'Listahan ng Sama ng Loob']); if (n('exposed')) c.push([72, 'Sino ang Plastik?'], [71, `Buking si ${nm('exposed', 1)}`]); if (n('rejected')) c.push([70, `Hanggang Kaibigan Lang, ${nm('rejected')}`]);
  if (n('violation')) c.push([62, 'Nasa Libro ang Pangalan Mo'], [49, `Rulebook 1, ${nm('violation')} 0`]); if (n('argue') >= 2) c.push([66, 'Kampihan Na Naman']); if (n('argue')) c.push([58, `${nm('argue')} vs. ${nm('argue', 1)}`]); if (n('alliance')) c.push([54, 'Kampihan sa Dilim']); if (n('enter')) c.push([80, 'Bukas na ang Gate!']); if (n('party')) c.push([60, 'Basa Lahat, Pati Pride']); if (n('flirt') >= 2) c.push([50, 'May Something Ba Sila?']); if (n('challenge')) c.push([52, `Panalo si ${nm('challenge')}, Paano na Tayo?`]);
  const kg = ev.filter((e) => e.type === 'gossip' && e.room === 'kitchen').length; if (kg) c.push([44 + kg, 'Ang Mga Marites sa Kusina'], [43, 'Lutong Bahay, Lutong Chismis']); if (n('gossip') > 3) c.push([42, 'Sa Atin Lang ’To Ha']); if (s.house.groceries < 8) c.push([48, 'Awit ang Budget']); if (n('comfort')) c.push([38, `Sandal Muna kay ${nm('comfort')}`]);
  c.push([5, 'Tahimik na Araw, Himala']); const used = new Set(s.episodes.map((e) => e.title)); c.sort((a, b) => b[0] - a[0]); const title = (c.find(([, t]) => !used.has(t)) ?? c[hash(String(day)) % c.length])[1];
  const best: typeof top = []; for (const e of top) { if (best.length >= 6) break; if (best.filter((b) => b.type === e.type).length < 2) best.push(e); } best.sort((a, b) => a.t - b.t);
  const drama = top.slice(0, 8).reduce((x, e) => x + e.drama, 0); return { day, title, recap: best.length ? best.map((e) => e.text) : ['Walang malaking ganap. Kumain, natulog, nagwalis ang bahay.'], rating: Math.round(30 + 68 * (1 - Math.exp(-drama / 420))), highlights: best.map((e) => e.id) };
}
