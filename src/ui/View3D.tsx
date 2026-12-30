import { useEffect, useRef, useState } from 'react';
import { World, type PickHit } from '../render/world';
import { view } from './view';
import { useStore } from '../store/game';
import { newGame } from '../sim/factory';
import { castById } from '../data/cast';

/** A still season used only to dress the title screen. */
const LINEUP: [string, number, number][] = [['jolo', 17.75, 39.7], ['aya', 18.55, 39.1], ['macoy', 19.45, 39.9], ['mika', 20.3, 39.35], ['ken', 21.05, 38.9], ['trixie', 21.75, 39.5]];
function lineup() { const s = newGame({ mode: 'sandbox', title: '', seed: 7, cast: LINEUP.map(([i]) => castById(i)!) }); s.time = 1101; s.housemates.forEach((h, i) => { h.enterAt = 0; h.x = LINEUP[i][1]; h.z = LINEUP[i][2]; }); return s; }


export default function View3D({ menu, onPick }: { menu?: boolean; onPick?: (h: PickHit, x: number, y: number) => void }) {
  const host = useRef<HTMLDivElement>(null), over = useRef<HTMLDivElement>(null), cb = useRef(onPick), [err, setErr] = useState(''); cb.current = onPick;
  useEffect(() => {
    let w: World | null = null;
    try { w = new World(host.current!, { overlay: over.current!, menu, demo: menu ? lineup() : undefined, onPick: (h, x, y) => cb.current?.(h, x, y) }); view.world = w; if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).world = w; }
    catch (e) { console.error(e); setErr('Hindi mabuksan ang 3D view. Kailangan ng WebGL. I-update ang browser o i-on ang hardware acceleration.'); }
    return () => { w?.dispose(); if (view.world === w) view.world = null; };
  }, [menu]);
  const reduce = useStore((s) => s.settings.reduceMotion);
  return <div className={`view3d ${reduce ? 'calm' : ''}`}><div className="canvas-host" ref={host} /><div className="bubbles" ref={over} aria-hidden="true" />{err && <p className="view-err" role="alert">{err}</p>}</div>;
}
