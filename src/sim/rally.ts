import type { GameState } from './types';
import { emit, feel, inHouse } from './social';

/** The arena buzzer: calls everyone free to work on this week's task. Once every six in-game hours. */
export const BUZZ_GAP = 360;
export function rally(s: GameState, by?: string): boolean {
  const w = s.season.weeklyTask; if (!w || w.done || s.season.live || s.time - (w.buzzAt ?? -9999) < BUZZ_GAP) return false; w.buzzAt = s.time; const who = by ? s.housemates.find((h) => h.id === by) : undefined;
  for (const h of inHouse(s)) {
    if (h.asleep || h.id === s.playerId || h.convo !== null || h.action?.source === 'show' || ['shower', 'cr', 'eat', 'sleep'].includes(h.action?.def ?? '') || h.needs.energy < 25 || h.needs.hunger < 25) continue;
    h.queue.push({ def: w.metric, stage: 'goto', source: 'player', startedAt: 0, endsAt: 0 }); feel(h, h.traits.patience < 40 && h.traits.ambition < 55 ? 'irritated' : 'excited', 10);
  }
  emit(s, 'weeklyTask', by ? [by] : [], `${who ? `Pinindot ni ${who.nickname}` : 'Pinatunog ni Yah'} ang buzzer. Lahat, balik sa ${w.name}!`, 18, 1); return true;
}
