import { useEffect, useRef, useState, type PointerEvent as PE } from 'react';
import { Box, Cctv, Footprints, LocateFixed, Maximize, Building2, Map as MapIcon, Minus, Plus, RotateCcw, RotateCw, Grid2x2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGame, useStore, type CamMode } from '../store/game';
import { FEEDS } from '../data/cctv';
import { LOT, ROOMS, WALLS, OBJ, roomAt } from '../data/houseLayout';
import { doing } from '../sim/status';
import { view } from './view';
import { clock, day, Icon } from './bits';

const MODES: [CamMode, string, typeof Box][] = [['doll', 'Dollhouse', Box], ['walk', 'Walk', Footprints], ['cctv', 'CCTV', Cctv]];
export function CamBar() {
  const { cam, exterior, follow, radar, set } = useStore(), w = () => view.world;
  return <div className="cams" role="group" aria-label="Camera"><div className="modes3" role="group" aria-label="Uri ng view">{MODES.map(([k, l, I]) => <button type="button" key={k} aria-pressed={cam === k} onClick={() => set({ cam: k, exterior: false, follow: false, feed: 0, wheel: null })}><I size={16} />{l}</button>)}</div>
    <div className="camtools"><Icon icon={MapIcon} label="Radar map" on={radar} onClick={() => set({ radar: !radar })} />{cam === 'doll' && <><Icon icon={LocateFixed} label="Sundan ang napili" on={follow} onClick={() => set({ follow: !follow, exterior: false })} /><Icon icon={Maximize} label="Buong bahay" onClick={() => { set({ follow: false, exterior: false }); w()?.home(); }} /><Icon icon={Building2} label="Labas ng bahay, may bubong" on={exterior} onClick={() => set({ exterior: !exterior, follow: false })} /><Icon className="wide-only" icon={RotateCcw} label="Iikot pakaliwa" onClick={() => w()?.rotate(0.5)} /><Icon className="wide-only" icon={RotateCw} label="Iikot pakanan" onClick={() => w()?.rotate(-0.5)} /><Icon className="wide-only" icon={Plus} label="Lapit" onClick={() => w()?.zoom(0.8)} /><Icon className="wide-only" icon={Minus} label="Layo" onClick={() => w()?.zoom(1.25)} /></>}</div></div>;
}

const COL: Record<string, string> = { bedroomA: '#8f7be8', bedroomB: '#4fb39a', bathA: '#8fc3cf', bathB: '#8fc3cf', confession: '#b04fd8', kitchen: '#e9b04a', dining: '#e08a4a', living: '#4f7be0', laundry: '#97a3bd', storage: '#97a3bd', gym: '#6d7691', hall: '#c8a97c', pool: '#4cbfe0', activity: '#7d58d6', garden: '#67a951', corridor: '#3a4055' };
const LABEL: [string, number, number][] = [['Sampaguita', 6, 5.2], ['Narra', 6, 13.2], ['Sala', 17.8, 12.6], ['Kusina', 23, 5.2], ['Dining', 25, 12.6], ['Gym', 31, 12.6], ['Confess', 16.5, 5.2], ['Banyo', 12, 5.2], ['Banyo', 12, 13.2], ['Arena', 30, 23.6], ['Pool', 15, 23.6], ['Garden', 4.6, 24.6]];
const lines = WALLS.flatMap((w) => { const hz = w.z0 === w.z1, a = hz ? w.x0 : w.z0, b = hz ? w.x1 : w.z1, out: [number, number, number, number][] = []; let c = a; for (const g of [...(w.gaps ?? []), { a: b, b }].sort((x, y) => x.a - y.a)) { if (g.a > c) out.push(hz ? [c, w.z0, g.a, w.z0] : [w.x0, c, w.x0, g.a]); c = g.b; } return out; });
/** Floor-plan radar: live dots, clickable rooms, and the visitor's position and view cone while walking. */
export function Radar({ always }: { always?: boolean }) {
  const g = useGame(), { radar, cam, selected, set, follow } = useStore(), W = view.world?.walk; if (!radar && !always) return null; const pool = OBJ.get('poolWater1')!;
  const go = (x: number, z: number) => { if (cam === 'doll') { set({ follow: false, exterior: false }); view.world?.focus(x, z, 11); } else if (cam === 'walk' && !g.playerId && W) { W.x = x; W.z = z; } else if (cam === 'cctv') { const r = roomAt(x, z), i = ({ living: 1, kitchen: 2, dining: 3, bedroomA: 4, bedroomB: 5, confession: 6, activity: 7, pool: 8, garden: 8 } as Record<string, number>)[r]; if (i) set({ feed: i }); } };
  return <section className="radar" aria-label="Radar map ng bahay"><svg viewBox={`-0.4 0 ${LOT.w + 0.8} ${LOT.d + 0.2}`} role="group">
    <rect width={LOT.w} height={LOT.d} rx="0.6" fill="#86a56c" />{ROOMS.filter((r) => r.id !== 'lanai').map((r, i) => <rect key={i} x={r.x0} y={r.z0} width={r.x1 - r.x0} height={r.z1 - r.z0} fill={r.id === 'pool' ? '#d8cfbd' : COL[r.id]} className="rm" role="button" aria-label={`Pumunta sa ${r.name}`} onClick={() => go((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2)} />)}<rect x={pool.x - pool.w / 2} y={pool.z - pool.d / 2} width={pool.w} height={pool.d} rx=".3" fill={COL.pool} pointerEvents="none" />
    {lines.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#fff" strokeWidth=".22" strokeLinecap="round" />)}{LABEL.map(([t, x, z], i) => <text key={i} x={x} y={z} textAnchor="middle">{t}</text>)}
    {g.discipline.log.some((v) => v.status === 'pending') && g.mode !== 'housemate' && <circle cx="23.25" cy="15.25" r=".5" fill="#ff3b55" pointerEvents="none" />}
    {g.housemates.filter((h) => h.status !== 'evicted' && g.time >= h.enterAt).map((h) => <g key={h.id} className="dot" role="button" aria-label={`${h.nickname}, ${doing(g, h)}`} onClick={() => { set({ selected: h.id }); if (cam === 'doll' && !follow) view.world?.focus(h.x, h.z); }}><title>{`${h.nickname}: ${doing(g, h)}`}</title><circle cx={h.x} cy={h.z} r="1.15" fill="transparent" /><circle cx={h.x} cy={h.z} r={selected === h.id ? 0.85 : 0.62} fill={h.look.topColor} stroke={h.id === g.playerId ? '#ffc72e' : selected === h.id ? '#160c44' : '#fff'} strokeWidth=".26" /></g>)}
    {cam === 'walk' && W && <g transform={`translate(${W.x} ${W.z}) rotate(${(-W.yaw * 180) / Math.PI})`} pointerEvents="none"><path d="M0 0L-1.9 3.6L1.9 3.6Z" fill="#ffc72e" opacity=".6" /><circle r=".6" fill="#ffc72e" stroke="#160c44" strokeWidth=".2" /></g>}</svg></section>;
}

/** Walk mode overlay: aim point, short instructions, and a thumb pad on touch screens. */
export function WalkHud() {
  const g = useGame(), pad = useRef<HTMLDivElement>(null), [nub, setNub] = useState({ x: 0, y: 0 }), touch = matchMedia('(pointer: coarse)').matches, [hint, setHint] = useState(true); useEffect(() => { const t = setTimeout(() => setHint(false), 9000); return () => clearTimeout(t); }, []);
  const W = view.world?.walk, room = W ? ROOMS.find((r) => r.id === roomAt(W.x, W.z))?.name : ''; const move = (e: PE) => { if (!e.buttons && e.type !== 'pointerdown') return; const b = pad.current!.getBoundingClientRect(), x = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1)), y = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1)); setNub({ x, y }); if (view.world) view.world.stick = { x, y: -y }; }, stop = () => { setNub({ x: 0, y: 0 }); if (view.world) view.world.stick = { x: 0, y: 0 }; };
  return <><i className="cross" aria-hidden="true" />{!g.season.live && <p className="walkroom">{room}</p>}{hint && !g.season.live && <p className="walkhint">{touch ? 'Pad para lumakad, i-drag ang screen para tumingin, i-tap ang tao o gamit.' : `WASD para lumakad, i-click ang screen para tumingin gamit ang mouse, E para makipag-usap o gumamit${g.playerId ? '' : ', Shift para tumakbo'}. Esc para ibalik ang cursor.`}</p>}{touch && <div className="pad-stick" ref={pad} role="application" aria-label="Pad sa paglalakad" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}><i style={{ transform: `translate(${nub.x * 30}px, ${nub.y * 30}px)` }} /></div>}</>;
}

/** Eight live feeds as a monitor wall, or one feed full size. */
export function CctvHud() {
  const g = useGame(), { feed, set } = useStore(), box = useRef<HTMLDivElement>(null); useEffect(() => { if (view.world) view.world.tiles = feed ? [] : [...(box.current?.querySelectorAll<HTMLElement>('button') ?? [])]; }, [feed]); useEffect(() => { let t = 0; const f = () => { if (!view.world) { t = window.setTimeout(f, 100); return; } if (!useStore.getState().feed) view.world.tiles = [...(box.current?.querySelectorAll<HTMLElement>('button') ?? [])]; }; f(); return () => clearTimeout(t); }, []);
  const tag = `Day ${day(g.time)} ${clock(g.time)}`; if (feed) return <div className="feed1"><span className="rec">REC</span><b>CAM {feed} {FEEDS[feed - 1].name}</b><small>{tag}</small><span className="btns"><Icon icon={ChevronLeft} label="Nakaraang camera" onClick={() => set({ feed: feed === 1 ? 8 : feed - 1 })} /><Icon icon={Grid2x2} label="Lahat ng camera" onClick={() => set({ feed: 0 })} /><Icon icon={ChevronRight} label="Susunod na camera" onClick={() => set({ feed: feed === 8 ? 1 : feed + 1 })} /></span></div>;
  return <div className="wall8" ref={box}>{FEEDS.map((f, i) => <button type="button" key={f.name} aria-label={`Buksan ang camera ${i + 1}, ${f.name}`} onClick={() => set({ feed: i + 1 })}><span className="rec">REC</span><b>{i + 1}. {f.name}</b><small>{tag}</small></button>)}</div>;
}
