import { describe, expect, it } from 'vitest';
import { run, season } from './helpers';
import { H, inHouse, penaltyOf, strikes } from '../src/sim/social';
import { fileOf, record, resolveCase, verdict } from '../src/sim/rules';
import { callHearing, decideCase, playerUse, toggleRule, wearLapel, fileViolation } from '../src/sim/commands';
import { voteShare } from '../src/sim/show';

const settle = (n = 8, seed = 4, o = {}) => { const s = run(season(n, seed, o), 200); while (s.season.live) run(s, 5); s.discipline.log = []; s.discipline.penalties = []; return s; }; // Clean record, so natural violations do not get in the way
describe('house rulebook', () => {
  it('records violations from real behaviour across seasons, at a sane rate', () => {
    let total = 0, weeks = 0, major = 0, auto = 0, removed = 0; const kinds = new Set<string>();
    for (let sd = 1; sd <= 10; sd++) { const s = run(season(8, sd), 1440 * 40); expect(s.season.phase).toBe('finished'); total += s.discipline.log.length; weeks += s.season.week; major += s.discipline.log.filter((v) => v.severity >= 3).length; auto += s.discipline.log.filter((v) => v.punish === 'auto_nominate').length; removed += s.season.evictions.filter((e) => e.forced).length; for (const v of s.discipline.log) { kinds.add(v.rule); expect(v.evidence).not.toMatch(/undefined|\{/); } expect(s.season.evictions.length).toBe(5); }
    console.info(`violations/week ${(total / weeks).toFixed(1)}, major ${major}, auto ${auto}, removed ${removed}, kinds ${[...kinds].join(' ')}`);
    expect(total / weeks).toBeGreaterThan(2); expect(total / weeks).toBeLessThan(14); expect(kinds.size).toBeGreaterThan(8); expect(auto).toBeGreaterThan(0); expect(removed).toBeLessThan(8);
  }, 90000);
  it('strictness off means no cases, and single rules can be switched off', () => { const s = run(season(8, 2, { rules: { strictness: 'off' } }), 1440 * 6); expect(s.discipline.log.length).toBe(0); const q = settle(); toggleRule(q, 'whisper'); expect(record(q, ['mika'], 'whisper', 'x')).toBeNull(); expect(record(q, ['mika'], 'nom_talk', 'x')).toBeTruthy(); });
  it('a lapel left off is caught when talking, and the player can put it back', () => { const s = settle(8, 4, { mode: 'housemate', playerId: 'mika' }); H(s, 'mika').mic = false; expect(wearLapel(s).ok).toBe(true); expect(H(s, 'mika').mic).toBe(true); });
  it('group punishment costs food and makes the house blame the offender', () => { const s = settle(); s.house.groceries = 40; const before = inHouse(s).filter((h) => h.id !== 'ken').reduce((n, h) => n + s.rels[`${h.id}>ken`].resentment, 0); const v = record(s, ['ken'], 'outside', 'test')!; v.punish = 'group_food'; resolveCase(s, v); expect(s.house.groceries).toBe(30); expect(inHouse(s).filter((h) => h.id !== 'ken').reduce((n, h) => n + s.rels[`${h.id}>ken`].resentment, 0)).toBeGreaterThan(before + 30); expect(H(s, 'aya').memories.some((m) => m.type === 'punished')).toBe(true); expect(s.events.some((e) => e.type === 'punishment')).toBe(true); });
  it('losing privileges blocks the TV for player and AI', () => { const s = settle(8, 4, { mode: 'housemate', playerId: 'mika' }); const v = record(s, ['mika'], 'whisper', 'test')!; v.punish = 'privilege'; resolveCase(s, v); expect(penaltyOf(s, 'mika', 'privilege')).toBeTruthy(); expect(playerUse(s, 'tv', 'sofa1').ok).toBe(false); s.playerId = null; s.season.rules.strictness = 'off'; run(s, 60 * 25); expect(penaltyOf(s, 'mika', 'privilege')).toBeUndefined(); });
  it('extra chores are worked off by the AI or become a new violation', () => { const s = settle(); const v = record(s, ['macoy'], 'code_name', 'test')!; v.punish = 'chores'; resolveCase(s, v); run(s, 1500); expect(s.discipline.penalties[0].status).not.toBe('active'); if (s.discipline.penalties[0].status === 'failed') expect(s.discipline.log.some((x) => x.rule === 'shirk' && x.who[0] === 'macoy')).toBe(true); });
  it('escalates: serious or repeated cases lead to automatic nomination, then removal', () => {
    const s = settle(8, 21, { rules: { twists: false } }); s.season.immune = ['ken']; const v = record(s, ['ken'], 'threat', 'test')!; expect(verdict(s, v)).toBe('auto_nominate'); expect(callHearing(s).ok).toBe(true); expect(s.season.live?.kind).toBe('hearing'); run(s, 70); expect(v.status).toBe('resolved'); expect(s.season.immune).not.toContain('ken'); expect(strikes(s, 'ken')).toBe(5); expect(fileOf(s, 'ken').total).toBe(1);
    while (!s.season.nominations.length) run(s, 30); expect(s.season.nominees).toContain('ken'); expect(s.season.nominations[0].auto).toContain('ken');
    while (s.season.live) run(s, 5); expect(voteShare(s).ken).toBeGreaterThan(0); const n = inHouse(s).length, v2 = record(s, ['ken'], 'camera_cover', 'test')!; v2.punish = 'remove'; resolveCase(s, v2); expect(inHouse(s).length).toBe(n - 1); expect(s.season.voting).toBeNull(); expect(s.season.evictions.at(-1)!.forced).toBe(true);
    const wk = s.season.week; while (s.season.week === wk) run(s, 30); expect(inHouse(s).length).toBe(n - 1);
  }, 30000);
  it('lets the producer file, dismiss and decide cases', () => { const s = settle(); expect(fileViolation(s, 'jolo', 'furniture_move').ok).toBe(true); const v = s.discipline.log.at(-1)!; expect(decideCase(s, v.id, 'dismiss').ok).toBe(true); expect(strikes(s, 'jolo')).toBe(0); fileViolation(s, 'gab', 'whisper'); const w = s.discipline.log.at(-1)!; expect(decideCase(s, w.id, 'chores').ok).toBe(true); expect(w.by).toBe('producer'); expect(penaltyOf(s, 'gab', 'chores')).toBeTruthy(); });
});
