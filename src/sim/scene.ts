import type { SceneId } from '../data/music';
import { roomAt } from '../data/houseLayout';
import type { GameState, IntentId, RoomId } from './types';

/** Which music each kind of talk calls for. Anything missing is ordinary house life. */
const TALK: Partial<Record<IntentId, SceneId>> = {
  joke: 'funny', roast: 'funny', gossip: 'chismis', strategize: 'chismis', flirt: 'romance', confess_feelings: 'romance',
  argue: 'argument', confront: 'argument', deep_talk: 'confession', apologize: 'confession', comfort: 'confession',
};
const WEIGHT: Partial<Record<SceneId, number>> = { argument: 5, romance: 4, confession: 3, chismis: 2, funny: 1 };
/** What the player is paying attention to: a housemate, a room, or both. */
export interface Watching { who?: string | null; room?: RoomId | null }

/** Picks the scene to score from what is really happening in the simulation. */
export function sceneOf(g: GameState | null, w: Watching = {}): SceneId {
  if (!g) return 'opening';
  const S = g.season, L = S.live; if (S.phase === 'finished') return S.winner ? 'winner' : 'daily';
  if (L) switch (L.kind) {
    case 'challenge': return 'challenge';
    case 'eviction': return 'eviction';
    case 'nomination': case 'finale': case 'hearing': return 'nomination';
    case 'party': return 'entrance';
    default: break;
  }
  const inside = g.housemates.filter((h) => h.status === 'in'), last = Math.max(...inside.map((h) => h.enterAt));
  if (g.time < last + 6) return g.time < Math.min(...inside.map((h) => h.enterAt)) ? 'opening' : 'entrance';
  let best: SceneId = 'daily', top = 0; const offer = (s: SceneId | undefined) => { const v = s ? WEIGHT[s] ?? 0 : 0; if (s && v > top) { best = s; top = v; } };
  for (const c of g.convos) {
    if (c.resolved || g.time < c.start) continue; const mine = c.a === w.who || c.b === w.who;
    // A shouting match carries through the whole house; quieter talk only counts when it is being watched.
    if (!mine && c.room !== w.room && c.intent !== 'argue') continue;
    const couple = g.couples.some((x) => (x.a === c.a && x.b === c.b) || (x.a === c.b && x.b === c.a)); offer(c.intent === 'hug' ? (couple ? 'romance' : 'confession') : TALK[c.intent]);
  }
  for (const h of inside) if (h.action?.def === 'confess' && h.action.stage === 'do' && (h.id === w.who || roomAt(h.x, h.z) === w.room)) offer('confession');
  return best;
}

const SHOW = new Set<SceneId>(['opening', 'entrance', 'nomination', 'eviction', 'challenge', 'winner']);
/** Smooths scene changes: the show cuts in at once, while small moments must last before the music follows. Times in seconds. */
export class Director {
  now: SceneId = 'opening'; private next: SceneId = 'opening'; private since = 0; private changed = -99;
  update(want: SceneId, t: number): SceneId {
    if (want === this.now) { this.next = want; return want; }
    if (want !== this.next) { this.next = want; this.since = t; }
    const cut = SHOW.has(want) || SHOW.has(this.now), hold = want === 'argument' ? 3 : 9;
    if (cut || (t - this.since >= (want === 'daily' ? 3 : 0.6) && t - this.changed >= hold)) { this.now = want; this.changed = t; }
    return this.now;
  }
}
