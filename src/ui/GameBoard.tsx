import { useEffect, useRef, useState } from 'react';
import { ENGINES, H, W, type EngineId, type Key } from '../games/engines';
import type { GameSpec } from '../games/catalog';
import { sfx } from './audio';
import { view } from './view';

const KEYS: Record<string, Key> = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ' ': 'go', Enter: 'go', 1: 0, 2: 1, 3: 2, 4: 3 };
const STEPS: Record<string, Key> = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
/** Runs one game on a canvas: touch, mouse and keyboard all go through the same three calls. */
export function GameBoard({ spec, done }: { spec: GameSpec; done: (score: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), [hud, setHud] = useState(''), end = useRef(done); end.current = done;
  useEffect(() => {
    const el = ref.current!, c = el.getContext('2d')!, k = Math.min(2, devicePixelRatio || 1), g = ENGINES[spec.engine as EngineId](Math.random, sfx, spec.skin); el.width = W * k; el.height = H * k; el.focus({ preventScroll: true });
    view.hold = true; let id = 0, last = performance.now(), fin = 0, seen = '';
    const at = (e: PointerEvent): [number, number] => { const b = el.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H]; };
    const down = (e: PointerEvent) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } if (!g.over) g.down(...at(e)); }, move = (e: PointerEvent) => { if (!g.over) g.move?.(...at(e)); }, up = () => g.up?.();
    const key = (on: boolean) => (e: KeyboardEvent) => { const q = (spec.engine === 'rhythm' ? STEPS[e.key] : undefined) ?? KEYS[e.key]; if (q === undefined) return; e.preventDefault(); if (!(on && e.repeat) && !g.over) g.key?.(q, on); }, kd = key(true), ku = key(false);
    const frame = (now: number) => { const dt = Math.min(0.25, (now - last) / 1000); last = now; if (!g.over) for (let q = dt; q > 0 && !g.over; q -= 0.034) g.step(Math.min(q, 0.034)); else if ((fin += dt) > 0.7) { end.current(g.score()); return; } c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#232128'; c.fillRect(0, 0, W, H); g.draw(c); const h = g.hud(); if (h !== seen) { seen = h; setHud(h); } id = requestAnimationFrame(frame); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', ku); id = requestAnimationFrame(frame);
    return () => { view.hold = false; cancelAnimationFrame(id); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  }, [spec]);
  return <div className="board"><p className="bhud">{hud}</p><canvas ref={ref} tabIndex={0} role="application" aria-label={spec.how} /></div>;
}
