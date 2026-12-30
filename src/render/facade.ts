import { signTex } from './graffiti';
import * as THREE from 'three';
import { WALLS } from '../data/houseLayout';
import { Kit, shade } from './kit';

const YEL = '#ffd60a', LINE = '#e0ab00', BLUE = '#1f6fd6', DEEP = '#1857b0', WHITE = '#fbfcff', STONE = '#a59a8c';
/** "Classic Gable" front: yellow clapboard, chunky blue trim, stacked gables, shuttered windows and a columned porch. */
export function buildGable(night: THREE.Material): THREE.Group {
  const k = new Kit(), g = new THREE.Group(), slab = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, rz = 0) => k.add(new THREE.BoxGeometry(w, h, d), c, { x, y, z, rz });
  const prism = (x0: number, x1: number, y: number, rise: number, z0: number, z1: number, c: string) => { const s = new THREE.Shape(); s.moveTo(x0, y); s.lineTo(x1, y); s.lineTo((x0 + x1) / 2, y + rise); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), c, { z: z0 }); };
  const siding = (x0: number, x1: number, y0: number, y1: number, z: number) => { for (let y = y0 + 0.26; y < y1 - 0.05; y += 0.27) slab(x1 - x0, 0.03, 0.035, LINE, (x0 + x1) / 2, y, z + 0.012); };
  /** Gable roof with its ridge running front to back. */
  const roof = (x0: number, x1: number, eave: number, rise: number, z0: number, z1: number, over: number, t = 0.2) => {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, th = Math.atan(rise / hw), L = (hw + over) / Math.cos(th), top = eave + rise + t * 0.6;
    for (const s of [-1, 1]) { const x = cx + (s * L * Math.cos(th)) / 2, y = top - (L * Math.sin(th)) / 2; slab(L, t, z1 - z0, BLUE, x, y, (z0 + z1) / 2, -s * th); slab(L, t * 1.9, 0.16, BLUE, x, y - t * 0.25, z1 + 0.06, -s * th); slab(L * 0.985, t * 0.9, 0.12, WHITE, x - s * Math.sin(th) * t * 1.3, y - Math.cos(th) * t * 1.45, z1 - 0.02, -s * th); slab(L, 0.05, z1 - z0 - 0.1, WHITE, x, y - t * 0.62, (z0 + z1) / 2, -s * th);
      for (let i = 1; i < 6; i++) { const q = i / 6; slab(0.05, 0.04, z1 - z0, DEEP, cx + s * L * q * Math.cos(th) + s * Math.sin(th) * t * 0.5, top - L * q * Math.sin(th) + Math.cos(th) * t * 0.5, (z0 + z1) / 2, -s * th); } }
    k.box(0.3, 0.14, z1 - z0 + 0.12, DEEP, { x: cx, y: top - 0.02, z: (z0 + z1) / 2 });
  };
  const gable = (x0: number, x1: number, eave: number, rise: number, z0: number, z1: number, over: number) => { prism(x0, x1, eave, rise, z0, z1, YEL); const w = x1 - x0; for (let y = 0.27; y < rise - 0.3; y += 0.27) slab(w * (1 - y / rise) - 0.1, 0.03, 0.035, LINE, (x0 + x1) / 2, eave + y, z1 + 0.012); roof(x0, x1, eave, rise, z0, z1 + 0.75, over); };
  const poster = new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.6 }); g.userData.own = [poster, poster.map];
  const win = (x: number, y: number, z: number, w: number, h: number, art: boolean) => {
    k.box(w + 0.26, h + 0.26, 0.12, WHITE, { x, y: y - 0.13, z: z + 0.05 }, 'gloss', 0.02); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), art ? poster : night); m.position.set(x, y + h / 2, z + 0.125); g.add(m);
    if (!art) { k.box(0.06, h, 0.05, WHITE, { x, y, z: z + 0.13 }); k.box(w, 0.06, 0.05, WHITE, { x, y: y + h * 0.5, z: z + 0.13 }); }
    for (const s of [-1, 1]) { const sx = x + s * (w / 2 + 0.42); k.box(0.5, h + 0.26, 0.09, BLUE, { x: sx, y: y - 0.13, z: z + 0.05 }, 'matte', 0.015); for (let i = 0; i < Math.round(h / 0.13); i++) k.box(0.36, 0.05, 0.05, DEEP, { x: sx, y: y + i * 0.13, z: z + 0.095, rx: 0.5 }, 'matte', 0.004); }
    k.box(w + 1.5, 0.16, 0.32, BLUE, { x, y: y - 0.3, z: z + 0.12 }, 'matte', 0.03); const hw = w / 2 + 0.75; prism(x - hw, x + hw, y + h + 0.2, 0.62, z, z + 0.16, YEL); roof(x - hw, x + hw, y + h + 0.2, 0.62, z, z + 0.42, 0.16, 0.11); slab(hw * 2, 0.1, 0.24, BLUE, x, y + h + 0.17, z + 0.12);
  };
  const F = 16.12;
  // Ground floor skin over the real walls, leaving the doors open.
  const south = WALLS.find((w) => w.ext === 's')!; let at = south.x0 - 0.1; for (const q of [...(south.gaps ?? []), { a: south.x1 + 0.1, b: 0 }]) { k.box(q.a - at, 2.75, 0.08, YEL, { x: (q.a + at) / 2, z: F - 0.02 }, 'matte', 0.004); siding(at, q.a, 0.1, 2.7, F + 0.02); at = q.b; }
  for (const q of south.gaps ?? []) { for (const x of [q.a, q.b]) k.box(0.2, 2.45, 0.2, BLUE, { x, z: F + 0.03 }); k.box(q.b - q.a + 0.2, 0.36, 0.2, BLUE, { x: (q.a + q.b) / 2, y: 2.4, z: F + 0.03 }); }
  // Upper floor: roof deck on the left, a small gable overlapping the big centre one, and a wing on the right.
  const D = 8.1; k.box(34.1 - D, 2.95, 13.1, YEL, { x: (34.1 + D) / 2, y: 2.72, z: 9.55 }, 'matte', 0.004); siding(D, 34.1, 2.9, 5.7, F); for (const [x, top] of [[1.9, 2.7], [D, 5.6], [34.1, 5.6]]) for (let y = 0.3; y < top; y += 0.27) if (x !== D || y > 2.8) slab(0.035, 0.03, x === D ? 13 : 14, LINE, x + (x < 10 ? -0.02 : 0.02), y, x === D ? 9.6 : 9);
  gable(11.4, 26.6, 5.6, 4.4, 2.8, F, 0.7); gable(D, 15.2, 5.5, 2.3, 3, F + 0.3, 0.5); gable(23.6, 34.1, 5.5, 2.8, 3, F + 0.3, 0.55);
  for (const [p, q] of [[D, 15.2], [23.6, 34.1]]) { k.box(q - p, 2.8, 0.32, YEL, { x: (p + q) / 2, y: 2.75, z: F + 0.14 }, 'matte', 0.004); siding(p, q, 2.9, 5.6, F + 0.3); }
  for (const [x, y] of [[2, 0], [D + 0.1, 0], [15.1, 0], [23.7, 0], [34, 0]]) k.box(0.28, x === 2 ? 2.7 : 5.55, 0.3, BLUE, { x, y, z: F + 0.24 }); k.box(32.5, 0.36, 0.5, BLUE, { x: 18, y: 2.68, z: F + 0.2 }, 'matte', 0.04); k.box(32.5, 0.26, 14.3, BLUE, { x: 18, y: 2.7, z: 9 }, 'matte', 0.04); k.box(9, 0.24, 0.34, BLUE, { x: 19.4, y: 5.45, z: F + 0.1 });
  for (const x of [11.65, 26.4, 31.2]) win(x, 3.65, F + 0.3, 1.5, 1.35, x > 30); win(19.4, 3.65, F, 1.6, 1.3, false); for (const x of [4.6, 11.6]) win(x, 0.92, F, 1.45, 1.2, x > 5); win(16.9, 0.92, F, 1.3, 1.2, true); win(28, 0.92, F, 1.2, 1.2, false);
  // Roof deck: white railing and a dark slatted pergola.
  { const y = 2.96; k.box(6.2, 0.05, 13.8, '#b98a5a', { x: 5, y, z: 9 }); const rail = (x: number, z: number, len: number, side: boolean) => { for (const h of [0.14, 0.92]) k.box(side ? 0.08 : len, 0.08, side ? len : 0.08, WHITE, { x, y: y + h, z }); for (let i = 0; i <= len / 0.24; i++) { const o = -len / 2 + i * 0.24; k.box(0.045, 0.8, 0.045, WHITE, { x: x + (side ? 0 : o), y: y + 0.14, z: z + (side ? o : 0) }, 'matte', 0.004); } }; rail(5, F + 0.1, 6.1, false); rail(2.02, 9.1, 14, true); for (const x of [2.05, 5, 7.9]) k.box(0.18, 1.12, 0.18, WHITE, { x, y, z: F + 0.1 });
    const W = '#4b3226'; for (const x of [2.7, 7.5]) for (const z of [9.6, 15]) k.box(0.18, 2.4, 0.18, W, { x, y, z }); for (const x of [2.7, 7.5]) k.box(0.16, 0.22, 6.4, W, { x, y: y + 2.4, z: 12.3 }); for (let i = 0; i < 14; i++) k.box(5.8, 0.14, 0.07, W, { x: 5.1, y: y + 2.6, z: 9.4 + i * 0.45 }); k.box(1.8, 0.38, 0.75, '#f4ead6', { x: 4.4, y, z: 11 }, 'fabric', 0.08); k.box(1.8, 0.5, 0.2, '#f4ead6', { x: 4.4, y: y + 0.3, z: 10.7 }, 'fabric', 0.08); }
  // Front door standing open, wall lamps, mailbox and planters.
  k.box(0.08, 2.32, 0.98, '#7a4322', { x: 19.42, z: F + 0.6 }, 'gloss', 0.02); for (const y of [0.25, 1.3]) k.box(0.1, 0.8, 0.66, '#5f3218', { x: 19.42, y, z: F + 0.6 }, 'matte', 0.02); k.ball(0.05, '#ffcf1f', { x: 19.5, y: 1.1, z: F + 0.98 }, 'metal');
  for (const x of [18.95, 22.1]) { k.box(0.14, 0.3, 0.12, '#2b2f3c', { x, y: 1.75, z: F + 0.1 }); k.ball(0.09, '#ffe2a0', { x, y: 1.9, z: F + 0.22 }, 'glow'); } k.box(0.42, 0.3, 0.16, BLUE, { x: 22.75, y: 1.15, z: F + 0.1 }, 'gloss'); k.box(0.3, 0.03, 0.03, WHITE, { x: 22.75, y: 1.32, z: F + 0.2 });
  // Climbing vines on the deck corner and the right wing.
  { const leaf = new THREE.IcosahedronGeometry(0.19, 0), vine = (x: number, z: number, h: number, n: number) => { for (let i = 0; i < n; i++) { const t = i / n; k.add(leaf, shade('#3d9140', ((i * 7) % 5) * 0.03 - 0.06), { x: x + Math.sin(i * 2.3) * (0.5 - t * 0.28), y: 0.15 + t * h, z: z + (i % 3) * 0.05, ry: i, sz: 0.55, sx: 1.25 }); } }; vine(2.3, F + 0.36, 3.9, 58); vine(33.6, F + 0.42, 4.6, 66); vine(15.3, F + 0.42, 2.7, 34); }
  // Crown emblem in the main gable.
  { const y = 7.75, z = F + 0.06; k.add(new THREE.CylinderGeometry(1.12, 1.12, 0.16, 40), '#4a25b8', { x: 19, y, z, rx: Math.PI / 2 }, 'gloss'); k.add(new THREE.TorusGeometry(1.12, 0.13, 12, 48), '#ff3f9a', { x: 19, y, z: z + 0.06 }, 'gloss'); k.add(new THREE.TorusGeometry(0.93, 0.03, 8, 48), WHITE, { x: 19, y, z: z + 0.1 }, 'gloss');
    const s = new THREE.Shape(); [[-0.6, -0.36], [-0.68, 0.3], [-0.3, 0.02], [0, 0.52], [0.3, 0.02], [0.68, 0.3], [0.6, -0.36]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), '#ffcf1f', { x: 19, y: y - 0.04, z: z + 0.1 }, 'gloss'); for (const [a, b] of [[-0.68, 0.36], [0, 0.6], [0.68, 0.36]]) k.ball(0.08, '#ff3f9a', { x: 19 + a, y: y + b - 0.02, z: z + 0.18 }, 'gloss'); }
  // Porch on white columns with stone footings.
  { const x = 20.5, z = 17.75; prism(x - 2.35, x + 2.35, 2.98, 1.25, F, 18.05, WHITE); roof(x - 2.35, x + 2.35, 2.98, 1.25, F - 0.1, 18.35, 0.42, 0.18); k.box(4.7, 0.2, 0.3, WHITE, { x, y: 2.8, z }); for (const s of [-1, 1]) { const cx = x + s * 1.95; k.box(0.56, 0.72, 0.56, STONE, { x: cx, z }, 'matte', 0.03); for (let i = 0; i < 7; i++) k.box(0.24, 0.15, 0.03, shade(STONE, (i % 3) * 0.05 - 0.07), { x: cx + (i % 2 ? 0.13 : -0.13), y: 0.04 + Math.floor(i / 2) * 0.17, z: z + 0.28 }, 'matte', 0.008); k.box(0.62, 0.1, 0.62, WHITE, { x: cx, y: 0.72, z }); k.cyl(0.17, 0.145, 1.86, WHITE, { x: cx, y: 0.8, z }, 'gloss', 20); k.box(0.46, 0.14, 0.46, WHITE, { x: cx, y: 2.66, z }); k.cyl(0.21, 0.17, 0.08, WHITE, { x: cx, y: 2.58, z }, 'gloss', 20); } k.ball(0.11, '#ffe9b0', { x, y: 2.72, z: 17.2 }, 'glow'); }
  // The old tree beside the house.
  { const bx = 39.5, bz = 10; k.cyl(0.75, 0.42, 5.2, '#6d5138', { x: bx, z: bz, rz: 0.08 }, 'matte', 12); k.cyl(0.32, 0.16, 4.2, '#6d5138', { x: bx - 1.3, y: 4, z: bz + 0.4, rz: 0.6 }, 'matte', 9); k.cyl(0.3, 0.16, 4, '#6d5138', { x: bx + 0.9, y: 4, z: bz, rz: -0.5 }, 'matte', 9); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.6 + (i % 5) * 0.75; k.add(new THREE.IcosahedronGeometry(1.35 + (i % 4) * 0.22, 1), shade('#3f8a3a', (i % 5) * 0.025 - 0.05), { x: bx - 0.3 + Math.sin(a) * r, y: 7.6 + Math.cos(i * 1.7) * 1.5, z: bz + Math.cos(a) * r, sy: 0.75 }); } }
  g.add(k.build()); return g;
}
