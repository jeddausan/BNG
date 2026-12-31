import { describe, expect, it } from 'vitest';
import { season, run } from './helpers';
import { newGame } from '../src/sim/factory';
import { CAST } from '../src/data/cast';
import { NEEDS } from '../src/sim/types';
import { inHouse, rel, H, recall, remember, emit } from '../src/sim/social';
import { findPath, isReachable, isWalkable, sameSpace } from '../src/sim/nav';
import { GATHER, OBJECTS } from '../src/data/houseLayout';
import { BANK, VOICE_KEY } from '../src/dialogue/bank';
import { CONFESS, TOPIC_TAG } from '../src/dialogue/confessions';
import * as cmd from '../src/sim/commands';

describe('navigation', () => {
  it('reaches every interaction slot and gather point from the gate', () => {
    for (const sl of [...OBJECTS.flatMap((o) => o.slots), ...Object.values(GATHER).flat()]) { const p = findPath(22.75, 26.75, sl.x, sl.z)!; expect(p, JSON.stringify(sl)).toBeTruthy(); expect(p.at(-1)).toEqual([sl.x, sl.z]); const prev = p.length > 1 ? p[p.length - 2] : [22.75, 26.75]; expect(Math.hypot(prev[0] - sl.x, prev[1] - sl.z) < 4.8 || isReachable(sl.x, sl.z), `approach ${JSON.stringify(sl)} from ${prev}`).toBe(true); }
  });
  it('never routes through walls', () => { const p = findPath(3.25, 5.25, 16.25, 5.75)!; let a = [3.25, 5.25]; for (const b of p) { expect(sameSpace(a[0], a[1], b[0], b[1])).toBe(true); a = b; } });
});

describe('dialogue bank', () => {
  it('has every beat for every voice and no unknown slots', () => {
    for (const bank of [BANK, CONFESS]) for (const [beat, b] of Object.entries(bank)) { for (const v of Object.values(VOICE_KEY)) expect((b[v]?.length ?? 0) + (b.any?.length ?? 0), `${beat}/${v}`).toBeGreaterThan(0); for (const l of Object.values(b).flat()) for (const m of l.matchAll(/\{(\w+)\}/g)) expect(['L', 'S', 'A', 'X', 'M', 'M2', 'W', 'fear', 'secret', 'N', 'F'], l).toContain(m[1]); }
  });
});

describe('season', () => {
  for (const [n, seed, days] of [[8, 11, 4], [12, 12, 4], [5, 13, 7], [4, 14, 4]] as const) it(`${n} housemates, ${days}-day weeks: runs to a Big Winner`, () => {
    const s = season(n, seed, { rules: { weekDays: days } }); const start = structuredClone(s.rels); const seen = new Set<string>(); let bad = 0, checks = 0, clash = 0; const lines = new Map<string, number>(); let logged = 0;
    run(s, 1440 * 90, (g) => { if (g.time % 5) return; for (const h of inHouse(g)) { checks++; expect(Number.isFinite(h.x + h.z)).toBe(true); for (const k of NEEDS) { expect(h.needs[k]).toBeGreaterThanOrEqual(0); if (h.needs[k] < 6) bad++; } if (h.action) seen.add(h.action.def); if (h.action?.stage === 'do' && h.action.objId) clash += inHouse(g).filter((o) => o !== h && o.action?.objId === h.action!.objId && o.action?.slot === h.action!.slot && o.action?.stage === 'do' && h.action!.def !== 'clean').length; } for (const l of g.chatLog) if (l.t > logged) lines.set(l.text, (lines.get(l.text) ?? 0) + 1); logged = g.chatLog.at(-1)?.t ?? 0; });
    expect(s.season.phase).toBe('finished'); expect(s.season.winner).toBeTruthy(); expect(s.season.evictions.length).toBe(n - 3 < 0 ? 0 : n - s.season.rules.finalists);
    expect(new Set(s.housemates.map((h) => h.placement)).size).toBe(n); expect(clash).toBe(0); expect(bad / checks).toBeLessThan(0.02);
    for (const a of ['sleep', 'eat', 'cook', 'shower', 'dishes', 'clean', ...(n > 4 ? ['exercise'] : []), 'confess', 'social']) expect(seen, a).toContain(a);
    expect(Object.keys(start).some((k) => Math.abs(s.rels[k].friendship - start[k].friendship) > 20)).toBe(true); expect(s.social.posts.length).toBeGreaterThan(20); expect(s.confessions.length).toBeGreaterThan(5); for (const c of s.confessions) { expect(c.yah, c.topic).toBeTruthy(); expect([...c.text, c.yah].join(' ')).not.toMatch(/[{}]|undefined/); expect(TOPIC_TAG[c.topic], c.topic).toBeTruthy(); }
    const total = [...lines.values()].reduce((a, b) => a + b, 0); expect(lines.size / total).toBeGreaterThan(0.25); for (const l of lines.keys()) expect(l).not.toMatch(/\{|undefined|sa yung|  /);
    for (const e of s.social.posts) expect(e.eventId).toBeTypeOf('number');
  }, 60000);
  it('is deterministic for a seed and across a save round trip', () => { const a = run(season(6, 5), 1500), b = JSON.parse(JSON.stringify(a)); run(a, 700); run(b, 700); expect(JSON.stringify(b)).toBe(JSON.stringify(a)); });
  it('nominees come from ballots and the least supported nominee leaves', () => { const s = season(8, 21); run(s, 1440 * 5); const r = s.season.nominations[0]; const pts: Record<string, number> = {}; r.ballots.forEach((b) => { expect(b.picks.map((p) => p.id)).not.toContain(b.voter); b.picks.forEach((p) => { pts[p.id] = (pts[p.id] ?? 0) + p.points; expect(r.immune).not.toContain(p.id); }); }); expect(pts).toEqual(r.points); expect(r.nominees).toContain(s.season.evictions[0].id); expect(s.season.evictions[0].share).toBeLessThanOrEqual(0.5); });
});

describe('player modes and tools', () => {
  it('lets a player nominate, play and talk', () => {
    const s = season(6, 3, { mode: 'housemate', playerId: 'mika' }); run(s, 200);
    // Refusals while someone is talking or asleep are correct, so wait for a free moment.
    let said = false; for (let i = 0; i < 60 && !said; i++) { said = cmd.playerTalk(s, 'jolo', 'joke').ok; if (!said) run(s, 10); } expect(said).toBe(true); run(s, 60); expect(s.chatLog.some((l) => l.who === 'mika' && l.intent === 'joke')).toBe(true);
    let nominated = false, played = false; for (let i = 0; i < 40 && !(nominated && played); i++) { run(s, 720); if (s.pendingPick === 'minigame') { expect(cmd.submitMinigame(s, 1).ok).toBe(true); played = true; } if (s.pendingPick === 'task') expect(cmd.submitTask(s, 0.9).ok).toBe(true); if (s.pendingPick === 'nominate') { expect(cmd.submitNomination(s, 'jolo', 'jolo').ok).toBe(false); const o = inHouse(s).filter((h) => h.id !== 'mika' && !s.season.immune.includes(h.id)); expect(cmd.submitNomination(s, o[0].id, o[1].id).ok).toBe(true); nominated = true; } }
    expect(nominated && played).toBe(true);
  });
  it('supports producer and sandbox commands', () => {
    const s = season(6, 4, { mode: 'sandbox' }); run(s, 180); expect(cmd.giveMission(s, 'aya', 'patawa').ok).toBe(true); expect(cmd.callConfession(s, 'ken').ok).toBe(true); const c = s.confessions.length; run(s, 90); expect(s.confessions.length).toBeGreaterThan(c); expect(cmd.twist(s, 'feast').ok).toBe(true); expect(cmd.addHousemate(s, CAST[8]).ok).toBe(true); expect(cmd.removeHousemate(s, 'jolo').ok).toBe(true); cmd.editRel(s, 'mika', 'ken', 'attraction', 90); expect(rel(s, 'mika', 'ken').attraction).toBe(90); expect(cmd.twist(s, 'party').ok).toBe(true); run(s, 200); expect(s.season.live).toBeNull();
  });
  it('rejects minors and bad casts', () => { expect(() => newGame({ mode: 'sandbox', title: '', cast: [{ ...CAST[0], age: 17 }, ...CAST.slice(1, 5)] })).toThrow(); expect(() => newGame({ mode: 'sandbox', title: '', cast: CAST.slice(0, 2) })).toThrow(); });
  it('memories steer later behaviour', () => { const s = season(5, 9); run(s, 240); const a = H(s, 'mika'); remember(s, a, 'betrayed', ['ken'], -9, 90, 'x'); expect(recall(s, a, 'ken')[0].type).toBe('betrayed'); s.rels['mika>ken'].resentment = 70; const p = H(s, 'ken').popularity; emit(s, 'defend', ['ken', 'mika'], 't', 50, 3); expect(H(s, 'ken').popularity).toBeGreaterThan(p); run(s, 1440); expect(s.chatLog.concat().some((l) => ['argue', 'confront'].includes(l.intent) && l.who === 'mika') || a.stats.fights > 0 || s.events.some((e) => e.type === 'argue' && e.who.includes('mika'))).toBe(true); expect(isWalkable(a.x, a.z) || !!a.action || a.convo !== null).toBe(true); });
});
