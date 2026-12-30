import type { GameState, Housemate } from './types';
import { ACTION, SHOW_DOING } from './actions';
import { INTENTS } from './conversation';

const nick = (g: GameState, id: string) => g.housemates.find((h) => h.id === id)?.nickname ?? '?';
/** One plain phrase for what someone is doing right now. Used by profiles, the rail and the bubbles over their heads. */
export function doing(g: GameState, h: Housemate): string {
  if (h.status === 'evicted') return `Lumabas noong Day ${h.evictedDay}`; if (h.status === 'winner') return 'Big Winner!'; if (h.status === 'finalist') return `${h.placement} placer`; if (g.time < h.enterAt) return 'Papasok pa lang ng bahay'; if (h.asleep) return 'Natutulog';
  const c = h.convo !== null ? g.convos.find((x) => x.id === h.convo) : null; if (c) return h.id === c.a ? `${cap(INTENTS[c.intent].doing)} kay ${nick(g, c.b)}` : `Kausap si ${nick(g, c.a)}`;
  const a = h.action; if (!a) return 'Nagmumuni-muni'; if (a.source === 'show' && a.def === 'gather' && a.stage === 'goto') return 'Papunta sa pagtitipon'; const d = ACTION.get(a.def); if (d) return a.stage === 'goto' ? `Papunta para ${d.label.toLowerCase()}` : cap(d.doing); return cap(SHOW_DOING[a.def] ?? 'naglalakad') + (a.def === 'social' && a.targetId ? ` ${nick(g, a.targetId)}` : '');
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

