import * as THREE from 'three';
import type { Gender, Look } from '../sim/types';
import { Character, type Expr } from './character';

/** Renders UI portraits from the same 3D model used in the house, so faces always match. Cached per look. */
const cache = new Map<string, string>(); let r: THREE.WebGLRenderer | null = null, scene: THREE.Scene, cam: THREE.PerspectiveCamera, idle = 0;
export function portrait(p: { id: string; look: Look; gender: Gender; age: number }, mode: 'bust' | 'full' = 'bust', expr: Expr = 'happy'): string {
  const k = `${mode}${expr}${p.gender}${p.age > 35}${JSON.stringify(p.look)}`; const hit = cache.get(k); if (hit) return hit;
  try {
    if (!r) { r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; scene = new THREE.Scene(); const key = new THREE.DirectionalLight('#fff1e0', 2.6), rim = new THREE.DirectionalLight('#a58bff', 2.2); key.position.set(1.5, 2.4, 3); rim.position.set(-2.5, 1.5, -2); scene.add(key, rim, new THREE.HemisphereLight('#ffffff', '#b79a8a', 1.7)); cam = new THREE.PerspectiveCamera(22, 1, 0.1, 20); }
    window.clearTimeout(idle); idle = window.setTimeout(() => { r?.dispose(); r?.forceContextLoss(); r = null; }, 4000);
    const c = new Character(p); c.update(1, 0.4, 'stand', null, expr, mode === 'bust' ? -0.12 : -0.05, true); scene.add(c.root); const full = mode === 'full'; r.setSize(full ? 300 : 224, full ? 560 : 224, false); cam.aspect = full ? 300 / 560 : 1; cam.fov = full ? 24 : 20; const t = c.tall; cam.position.set(full ? 0.5 : 0.24, full ? t * 0.56 : t - 0.1, full ? 4.55 : 1.72); cam.lookAt(0, full ? t * 0.5 : t - 0.175, 0); cam.updateProjectionMatrix(); r.render(scene, cam); const url = r.domElement.toDataURL('image/png'); scene.remove(c.root); c.dispose(); if (cache.size > 160) cache.delete(cache.keys().next().value!); cache.set(k, url); return url;
  } catch { return ''; }
}
