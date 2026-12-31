import { describe, expect, it } from 'vitest';
import { ENGINES, PASS, type EngineId } from '../src/games/engines';
import { GAMES } from '../src/games/catalog';
import { CHALLENGES, WEEKLY_TASKS } from '../src/data/challenges';
import { season } from './helpers';
import { tick } from '../src/sim/engine';
import { nominable, startWeeklyTask } from '../src/sim/show';
import * as cmd from '../src/sim/commands';
const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const play = (id: string, seed: number, bot: boolean) => { const q = GAMES[id], g = ENGINES[q.engine as EngineId](rng(seed), () => {}, q.skin); let n = 0; while (!g.over && n++ < 60 * 120) { if (bot) g.bot(); g.step(1 / 60); } expect(g.over, `${id} ends`).toBe(true); return g.score(); };
describe('games', () => {
  it('every challenge and weekly task has its own game', () => { for (const d of [...CHALLENGES, ...WEEKLY_TASKS]) expect(GAMES[d.id], d.id).toBeTruthy(); });
  for (const id of Object.keys(GAMES)) if (GAMES[id].engine !== 'quiz') it(`${id}: doing nothing fails, playing well passes`, () => { for (let s = 1; s <= 12; s++) { const idle = play(id, s * 977, false), good = play(id, s * 977, true); expect(idle, `idle ${s}`).toBeLessThan(PASS); expect(good, `bot ${s}`).toBeGreaterThanOrEqual(PASS); expect(good).toBeLessThanOrEqual(1); } });
});

/** Runs a housemate season up to its first nomination with fixed game scores. */
const week = (seed: number, score: number) => {
  const s = season(8, seed, { mode: 'housemate', playerId: 'mika', rules: { strictness: 'off' } }); for (let i = 0; i < 60000 && !s.season.nominations.length; i++) { if (s.pendingPick === 'task') expect(cmd.submitTask(s, score).ok).toBe(true); else if (s.pendingPick === 'minigame') cmd.submitMinigame(s, score); else if (s.pendingPick === 'nominate') { const o = nominable(s, 'mika'); cmd.submitNomination(s, o[0].id, o[1].id); } tick(s, 0.25); } return s;
};
describe('stakes', () => {
  it('draws the weekly task and the Ligtas Challenge at random', () => { const t = new Set<string>(), c = new Set<string>(); for (let seed = 1; seed <= 40; seed++) { const s = season(8, seed * 7919); c.add(s.season.schedule.find((e) => e.data?.kind === 'immunity')!.data!.challengeId!); startWeeklyTask(s); const a = s.season.weeklyTask!.id; t.add(a); startWeeklyTask(s); expect(s.season.weeklyTask!.id).not.toBe(a); } expect(t.size).toBe(5); expect(c.size).toBeGreaterThanOrEqual(7); });
  it('failing costs the task and the immunity, and gets the player nominated more', () => {
    let bad = 0; for (let seed = 1; seed <= 6; seed++) {
      const s = week(seed, 0.2), w = s.season.weeklyTask!, c = s.season.challenges.find((x) => x.kind === 'immunity')!; expect(w.plays!.length).toBe(3); expect(w.done).toBe(true); expect(w.success).toBe(false); expect(s.season.fails).toEqual(expect.arrayContaining(['task', 'ligtas']));
      expect(c.winners).not.toContain('mika'); expect(c.player).toMatchObject({ pass: false, safe: false }); expect(s.season.nominations[0].immune).not.toContain('mika'); if (s.season.nominees.includes('mika')) bad++;
      const g = week(seed, 0.95); expect(g.season.weeklyTask!.playerPass).toBe(true); expect(g.season.nominations[0].immune).toContain('mika'); expect(g.season.nominees).not.toContain('mika'); expect(g.season.fails ?? []).toEqual([]);
    } expect(bad).toBeGreaterThanOrEqual(3); console.log('nominated after failing', bad, 'of 6');
  }, 60000);
});
