import type { GameState } from './types';
import { PASS, TASK_SHIFTS } from '../data/challenges';
import { dayOf, emit, feel, inHouse } from './social';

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

/** True when the player can still play today's weekly-task game. */
export function taskReady(s: GameState): boolean {
  const w = s.season.weeklyTask; return !!w && !w.done && !s.season.live && !s.pendingPick && s.season.phase === 'running' && inHouse(s).some((h) => h.id === s.playerId) && (w.plays?.length ?? 0) < TASK_SHIFTS && !w.plays?.some((p) => p.day === dayOf(s.time));
}
/** Records one game and turns a good score into progress for the whole house. */
export function scoreTask(s: GameState, score: number) {
  const w = s.season.weeklyTask!, h = s.housemates.find((x) => x.id === s.playerId)!, v = Math.max(0, Math.min(1, score)); (w.plays ??= []).push({ day: dayOf(s.time), score: v }); w.progress += v * w.goal * 0.2; w.by ??= {}; w.by[h.id] = (w.by[h.id] ?? 0) + v * w.goal * 0.2;
  feel(h, v >= PASS ? 'proud' : 'embarrassed', 16); emit(s, 'weeklyTask', [h.id], v >= PASS ? `Ang galing ni ${h.nickname} sa ${w.name}!` : `Sablay si ${h.nickname} sa ${w.name}. Tumingin ang lahat.`, 20, v >= PASS ? 2 : -2);
}
/** Average of the player's games this week, or null when none were played. */
export const taskAverage = (s: GameState) => { const p = s.season.weeklyTask?.plays; return p?.length ? p.reduce((a, b) => a + b.score, 0) / p.length : null; };
