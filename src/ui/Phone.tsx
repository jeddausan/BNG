import { taskReady } from '../sim/rally';
import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Bot, Box, Building2, Cctv, Clapperboard, FastForward, FlaskConical, Flame, Footprints, Gamepad2, Heart, LocateFixed, LogOut, Menu, MessagesSquare, Mic, Pause, Play, Save, Settings as Gear, Shirt, SkipForward, User, Users, Vote, Wand2, X, type LucideIcon } from 'lucide-react';
import { clock as pace, useGame, useStore, type CamMode, type Panel } from '../store/game';
import { inHouse } from '../sim/social';
import { playerTone, startTask, wearLapel } from '../sim/commands';
import type { Tone } from '../sim/types';
import { NEEDS } from '../sim/types';
import { clock, day, Face, NEED, needColor } from './bits';
import { Radar } from './Views';
import { view } from './view';

const QUERY = '(max-width: 760px), (max-height: 500px)';
/** True on phones, held upright or sideways. */
export function useCompact() { const [on, set] = useState(() => matchMedia(QUERY).matches); useEffect(() => { const m = matchMedia(QUERY), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return on; }

type Sheet = 'cast' | 'view' | 'menu' | null;
const VIEWS: [CamMode, string, LucideIcon][] = [['doll', 'Buong bahay', Box], ['walk', 'Maglakad', Footprints], ['cctv', 'CCTV', Cctv]];
const TONES: [Tone, string][] = [['sakay', 'Sakyan'], ['seryoso', 'Seryosohin'], ['barahin', 'Barahin']];

/** Phone controls: a thin line on top, four buttons below, and everything else one tap away, so the house stays in view. */
export function PhoneHud({ onQuit }: { onQuit: () => void }) {
  const g = useGame(), st = useStore(), { set, act, speed, paused, skip, cam, panel, follow, exterior, selected } = st, [sheet, setSheet] = useState<Sheet>(null);
  const me = g.housemates.find((h) => h.id === g.playerId && h.status === 'in'), over = g.season.phase === 'finished', watching = g.mode !== 'housemate', mine = g.convos.find((c) => c.a === g.playerId || c.b === g.playerId);
  const fresh = [...g.events].reverse().find((x) => !['chat', 'confession', 'nap', 'joke'].includes(x.type) && g.time - x.t < 8 * Math.max(1, speed)), news = watching ? g.confessions.filter((c) => !c.seen).length : 0;
  const open = (p: Panel) => { setSheet(null); set({ panel: p, wheel: null }); }, flip = (s: Sheet) => { set({ panel: null, wheel: null }); setSheet(sheet === s ? null : s); };
  const choose = (id: string, out: boolean) => {
    const h = g.housemates.find((x) => x.id === id)!; setSheet(null); if (!out && cam === 'doll' && !follow) view.world?.focus(h.x, h.z, 14);
    // As a housemate, picking someone means talking to them; the producer reads their profile instead.
    if (me && !out && id !== me.id && !g.season.live) set({ selected: id, wheel: { x: innerWidth / 2, y: innerHeight - 70, target: id } }); else set({ selected: id, panel: 'profile' });
  };
  const more: [Panel, string, LucideIcon, number?][] = [['profile', 'Profile', User], ['relations', 'Relasyon', Heart], ['confessions', 'Confess', Mic, news], ['social', 'TrendPH', Flame], ['rulebook', 'Rulebook', BookOpen], ['stats', 'Stats', BarChart3], ...(g.mode === 'producer' ? [['producer', 'Producer', Wand2] as [Panel, string, LucideIcon]] : g.mode === 'sandbox' ? [['sandbox', 'Sandbox', FlaskConical] as [Panel, string, LucideIcon]] : []), ['save', 'I-save', Save], ['settings', 'Settings', Gear]];
  const tile = (k: string, label: string, I: LucideIcon, run: () => void, on?: boolean, n?: number, off?: boolean) => <button type="button" key={k} className="tile" aria-pressed={on} disabled={off} onClick={run}><I size={20} /><span>{label}</span>{!!n && <em>{n > 9 ? '9+' : n}</em>}</button>;
  return <>
    <header className="ptop"><div className="pgroup"><button type="button" aria-label={paused ? 'Ituloy' : 'I-pause'} onClick={() => set({ paused: !paused, skip: false })}>{paused ? <Play size={17} /> : <Pause size={17} />}</button><button type="button" aria-label={`Bilis ng oras: ${speed}x. Pindutin para palitan.`} onClick={() => set({ speed: speed === 1 ? 3 : speed === 3 ? 8 : 1, paused: false, skip: false })}>{skip ? <SkipForward size={16} /> : `${speed}x`}</button><span className="ptime">Day {day(g.time)} <b>{clock(g.time)}</b>{pace.asleep && !paused && <FastForward size={12} aria-label="Binibilisan ang gabi" />}</span></div>
      <div className="pgroup">{g.season.voting?.open && <button type="button" className="hot" aria-label="Bukas ang botohan" onClick={() => open('social')}><Vote size={17} /></button>}<button type="button" aria-label="Palitan ang view" aria-pressed={sheet === 'view'} onClick={() => flip('view')}>{cam === 'walk' ? <Footprints size={17} /> : cam === 'cctv' ? <Cctv size={17} /> : <Box size={17} />}</button></div></header>
    {!panel && !sheet && !st.wheel && cam !== 'cctv' && <div className="pnews">{mine && !mine.tone && mine.idx <= 0 && !g.season.live ? <div className="tones" role="group" aria-label="Paano ka sasagot?">{TONES.map(([t, l]) => <button type="button" key={t} className={t} onClick={() => act((s) => playerTone(s, t))}>{l}</button>)}</div> : me && !me.mic && !g.season.live ? <button type="button" className="pline neg" onClick={() => act(wearLapel)}><Shirt size={14} /> Isuot ang lapel</button> : taskReady(g) ? <button type="button" className="pline play" onClick={() => act(startTask)}><Gamepad2 size={15} /> Laruin ang weekly task</button> : fresh && !g.season.live && <button type="button" key={fresh.id} className={`pline ${fresh.valence < 0 ? 'neg' : ''}`} onClick={() => open('log')}>{fresh.text}</button>}</div>}
    {me && !panel && !sheet && cam !== 'cctv' && <button type="button" className="pme" aria-label={`Ikaw si ${me.nickname}. Buksan ang profile.`} onClick={() => { set({ selected: me.id }); open('profile'); }}><Face h={me} size={36} mood={me.mood} live /><span>{NEEDS.map((n) => <i key={n} role="meter" aria-label={NEED[n]} aria-valuenow={Math.round(me.needs[n])}><u style={{ height: `${me.needs[n]}%`, background: needColor(me.needs[n]) }} /></i>)}</span></button>}
    {sheet && <button type="button" className="pscrim" aria-label="Isara" onClick={() => setSheet(null)} />}
    {sheet === 'cast' && <section className="psheet" aria-label="Mga housemate"><div className="pcast">{[...inHouse(g), ...g.housemates.filter((h) => h.status !== 'in')].map((h) => { const out = h.status !== 'in', tag = g.season.nominees.includes(h.id) ? 'nom' : g.season.immune.includes(h.id) ? 'imm' : ''; return <button type="button" key={h.id} className={`${out ? 'out' : ''} ${h.id === g.playerId ? 'me' : ''}`} aria-pressed={selected === h.id} onClick={() => choose(h.id, out)}><Face h={h} size={46} mood={out ? undefined : h.mood} />{h.nickname}{tag && !out && <small className={tag}>{tag === 'nom' ? 'Nominado' : 'Immune'}</small>}</button>; })}</div></section>}
    {sheet === 'view' && <section className="psheet" aria-label="View"><div className="ptiles">{VIEWS.map(([k, l, I]) => tile(k, l, I, () => { set({ cam: k, exterior: false, follow: false, feed: 0, wheel: null }); if (k === 'doll' && cam === 'doll') view.world?.home(); setSheet(null); }, cam === k && !exterior))}{tile('ext', 'Labas', Building2, () => { set({ cam: 'doll', exterior: !exterior, follow: false }); setSheet(null); }, exterior)}{cam === 'doll' && tile('follow', 'Sundan', LocateFixed, () => { set({ follow: !follow, exterior: false }); setSheet(null); }, follow)}</div><Radar always /></section>}
    {sheet === 'menu' && <section className="psheet" aria-label="Menu"><div className="ptiles">{more.map(([k, l, I, n]) => tile(k!, l, I, () => open(k), false, n))}{tile('skip', 'Next event', SkipForward, () => { set({ skip: !skip, paused: false }); setSheet(null); }, skip, 0, !!g.season.live || over)}{me && tile('fw', g.freeWill ? 'Free will on' : 'Free will off', Bot, () => act((s) => { s.freeWill = !s.freeWill; return { ok: true, msg: s.freeWill ? 'Kikilos siya mag-isa kapag wala kang utos.' : 'Maghihintay siya ng utos mo.' }; }), g.freeWill)}{tile('quit', 'Lumabas', LogOut, () => { setSheet(null); onQuit(); })}</div></section>}
    {!panel && <nav className="pbar" aria-label="Mga kontrol"><button type="button" aria-pressed={sheet === 'cast'} onClick={() => flip('cast')}><Users size={20} />Housemates</button><button type="button" onClick={() => open('log')}><MessagesSquare size={20} />Usapan</button><button type="button" onClick={() => open('show')}><Clapperboard size={20} />Show</button><button type="button" aria-pressed={sheet === 'menu'} onClick={() => flip('menu')}>{sheet === 'menu' ? <X size={20} /> : <Menu size={20} />}Menu{news > 0 && <em />}</button></nav>}
  </>;
}
