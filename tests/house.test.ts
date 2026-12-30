import { describe, expect, it } from 'vitest';
import { season, run } from './helpers';
import { bedOf, OBJ, OBJECTS, roomAt } from '../src/data/houseLayout';
import { DEFAULT_CAST } from '../src/data/cast';
import { FEEDS } from '../src/data/cctv';
import { BANK } from '../src/dialogue/bank';
import { script } from '../src/dialogue/engine';
import { findPath, isWalkable } from '../src/sim/nav';
import { BUZZ_GAP } from '../src/sim/rally';
import { H } from '../src/sim/social';
import * as cmd from '../src/sim/commands';

describe('contemporary house', () => {
  it('sleeps twelve in eight beds, each in a slot of their own', () => {
    expect(OBJECTS.filter((o) => o.type === 'bed').length).toBe(8);
    const spots = Array.from({ length: 12 }, (_, i) => bedOf(i + 1)); for (const b of spots) expect(OBJ.get(b.obj)?.slots[b.slot], JSON.stringify(b)).toBeTruthy(); expect(new Set(spots.map((b) => `${b.obj}/${b.slot}`)).size).toBe(12);
  });
  it('has seven default housemates and eight feeds, none in a bathroom', () => { expect(DEFAULT_CAST.length).toBe(7); expect(FEEDS.length).toBe(8); for (const f of FEEDS) expect(['bathA', 'bathB']).not.toContain(roomAt(f.pos[0], f.pos[2])); });
  it('has a corridor that can be entered but is never a shortcut', () => {
    expect(findPath(22.75, 26.75, 1.25, 1.25)).toBeTruthy(); expect(isWalkable(1.25, 8.25)).toBe(true);
    for (const [a, b] of [[[5.25, 5.25], [23.25, 5.25]], [[6.25, 17.25], [29.75, 6.75]], [[5.25, 13.25], [24.25, 13.25]]]) for (const p of findPath(a[0], a[1], b[0], b[1])!) expect(roomAt(p[0], p[1])).not.toBe('corridor');
  });
  it('records a violation when a housemate walks into the corridor', () => { const s = season(6, 5, { mode: 'housemate', playerId: 'mika' }); run(s, 200); const p = H(s, 'mika'); for (let i = 0; i < 400 && !cmd.playerStep(s, 1.25, 8.25, 0); i++) run(s, 2); run(s, 3); expect(s.discipline.log.some((v) => v.rule === 'outside' && v.who.includes('mika'))).toBe(true); expect(p.status).toBe('in'); });
  it('rings the buzzer once, then rests', () => {
    const s = season(7, 6, { mode: 'producer' }); for (let i = 0; i < 400 && !(s.season.weeklyTask && !s.season.weeklyTask.done && !s.season.live); i++) run(s, 10); const w = s.season.weeklyTask!; w.buzzAt = undefined;
    expect(cmd.pressBuzzer(s).ok).toBe(true); expect(cmd.pressBuzzer(s).ok).toBe(false); w.buzzAt = s.time - BUZZ_GAP - 1; if (!w.done && !s.season.live) expect(cmd.pressBuzzer(s).ok).toBe(true);
  });
});

describe('Payag ka jokes', () => {
  const all = ['payag', 'payagfriend', 'payaglove'].flatMap((k) => BANK[`${k}.ask`].any!);
  it('has all twenty, unaltered in form', () => { expect(all.length).toBe(20); expect(new Set(all).size).toBe(20); for (const l of all) expect(l).toMatch(/^Payag ka, .+\?$/); });
  it('hears every one of them from housemates, love ones only with romance on', () => {
    const heard = new Set<string>(); const s = season(7, 8, { mode: 'producer' }); run(s, 60); s.season.nominees = ['jolo']; s.rels['mika>jolo'].attraction = 60;
    const say = () => { for (let i = 0; i < 900; i++) for (const l of script(s, 'joke', H(s, 'mika'), H(s, 'jolo'), true, {})) if (l.text.startsWith('Payag ka,')) heard.add(l.text); };
    s.season.rules.romance = false; say(); expect([...heard].some((l) => BANK['payaglove.ask'].any!.includes(l))).toBe(false); s.season.rules.romance = true; say(); expect(all.filter((l) => !heard.has(l))).toEqual([]);
  });
});
