import { describe, expect, it } from 'vitest';
import { chordOf, SCENES, score, THEMES, type SceneId } from '../src/data/music';
import { Director, sceneOf } from '../src/sim/scene';
import type { Conversation, IntentId } from '../src/sim/types';
import { run, season } from './helpers';

const talk = (intent: IntentId, a: string, b: string, t: number) => ({ id: 1, intent, a, b, room: 'living', start: t, end: t + 9, lines: [], idx: 0, success: true, resolved: false, heardBy: [] }) as Conversation;
describe('music', () => {
  it('has twelve complete, distinct themes', () => {
    expect(SCENES).toHaveLength(12); expect(new Set(SCENES.map(([s]) => JSON.stringify(score(s)))).size).toBe(12);
    for (const [id] of SCENES) {
      const t = THEMES[id], n = t.chords.split('|').length; expect(n, id).toBe(8);
      for (const k of t.tracks) { if (k.mel) expect(k.mel.split('|'), id).toHaveLength(n); if (k.pat) expect(k.pat, id).toHaveLength(16); }
      for (const b of t.beats) for (const p of b.pat.split('|')) expect(p, `${id} ${b.d}`).toHaveLength(16);
      for (const b of score(id)) { expect(b.notes.length, id).toBeGreaterThan(0); for (const e of b.notes) { expect(e.midi).toBeGreaterThanOrEqual(28); expect(e.midi).toBeLessThanOrEqual(100); expect(e.at + e.len).toBeLessThanOrEqual(4.2); } }
    }
  });
  it('starts most long melody notes on or near the chord', () => {
    for (const [id] of SCENES) { const t = THEMES[id], ch = t.chords.split('|'); let ok = 0, all = 0; score(id).forEach((b, i) => { const c = chordOf(ch[i % 8]); for (const n of b.notes) if (n.at === 0) { all++; if (c.pcs.includes(n.midi % 12)) ok++; } }); expect(ok / all, id).toBeGreaterThan(0.85); }
  });
  it('follows the talk being watched, and hears arguments anywhere', () => {
    const g = season(6, 3); run(g, 120); while (g.season.live) run(g, 5); g.convos = []; for (const h of g.housemates) h.action = null; const [a, b, c] = g.housemates.map((h) => h.id), at = (i: IntentId, w = {}) => { g.convos = [talk(i, a, b, g.time)]; return sceneOf(g, w); };
    expect(sceneOf(null)).toBe('opening'); expect(sceneOf(g)).toBe('daily');
    const want: [IntentId, SceneId][] = [['joke', 'funny'], ['gossip', 'chismis'], ['flirt', 'romance'], ['comfort', 'confession'], ['argue', 'argument'], ['chat', 'daily']];
    for (const [i, s] of want) expect(at(i, { who: a }), i).toBe(s);
    expect(at('gossip', { who: c })).toBe('daily'); expect(at('gossip', { room: 'living' })).toBe('chismis'); expect(at('argue', { who: c })).toBe('argument');
  });
  it('scores a whole season from entrance to winner', () => {
    const g = season(8, 2), seen = new Set<SceneId>([sceneOf(g)]); for (let i = 0; i < 60 && g.season.phase !== 'finished'; i++) run(g, 1440, (s) => { for (const h of s.housemates) seen.add(sceneOf(s, { who: h.id })); });
    expect(g.season.phase).toBe('finished'); expect([...seen].sort()).toEqual(SCENES.map(([s]) => s).sort());
  });
  it('cuts to the show at once but ignores flickers', () => {
    const d = new Director(); expect(d.update('daily', 0)).toBe('daily'); expect(d.update('funny', 20)).toBe('daily'); expect(d.update('daily', 20.3)).toBe('daily');
    d.update('funny', 30); expect(d.update('funny', 31)).toBe('funny'); expect(d.update('daily', 35)).toBe('funny'); expect(d.update('daily', 41)).toBe('daily'); expect(d.update('eviction', 41.2)).toBe('eviction');
  });
});
