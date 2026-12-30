import { CAST } from '../src/data/cast';
import { newGame, type NewGameOptions } from '../src/sim/factory';
import { tick, welcome } from '../src/sim/engine';
import type { GameState } from '../src/sim/types';
export function season(n = 8, seed = 1, o: Partial<NewGameOptions> = {}): GameState { const s = newGame({ mode: 'producer', title: 'Test', cast: CAST.slice(0, n), seed, ...o }); welcome(s); return s; }
export function run(s: GameState, minutes: number, each?: (s: GameState) => void) { const end = s.time + minutes; while (s.time < end && s.season.phase !== 'finished' && !s.pendingPick) { tick(s, 0.25); each?.(s); } return s; }
