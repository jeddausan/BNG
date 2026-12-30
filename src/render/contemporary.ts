import { signTex } from './graffiti';
import * as THREE from 'three';
import { WALLS } from '../data/houseLayout';
import { Kit, shade } from './kit';
import { sprayExterior } from './graffiti';
import { dressExterior } from './pinoy';

const WHITE = '#f6f1e7', TIMBER = '#a8693c', DARK = '#6e4022', YEL = '#ffc81e', BLUE = '#1f55c9', RED = '#d8343f', FRAME = '#262a35', ROOF = '#3a3f4d', STONE = '#b3a693';
/** Default house: contemporary Filipino. A butterfly roof between two skillions, timber louvers, tall glass, colour fins and a marquee. */
export function buildContemporary(night: THREE.Material): THREE.Group {
  const k = new Kit(), g = new THREE.Group(), F = 16.12, own: (THREE.Material | THREE.Texture)[] = [];
  /** Extrudes a front-on outline from z0 to z1, so walls can follow a sloping roof. */
  const mass = (pts: [number, number][], z0: number, z1: number, c: string) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), c, { z: z0 }); };
  const slope = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2; k.add(new THREE.BoxGeometry(L, 0.22, z1 - z0), ROOF, { x, y: y + 0.14, z, rz: a }); k.add(new THREE.BoxGeometry(L - 0.12, 0.07, z1 - z0 - 0.12), TIMBER, { x, y: y - 0.01, z, rz: a }); k.add(new THREE.BoxGeometry(L, 0.3, 0.1), WHITE, { x, y: y + 0.12, z: z1 + 0.05, rz: a }); };
  const glass = (x0: number, x1: number, y0: number, y1: number, z: number, n: number, ry = 0) => { const w = x1 - x0, m = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), night); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + 0.03); m.rotation.y = ry; g.add(m); for (let i = 0; i <= n; i++) k.box(0.08, y1 - y0 + 0.08, 0.12, FRAME, { x: x0 + (w * i) / n, y: y0 - 0.04, z: z + 0.05 }, 'metal', 0.01); for (const y of [y0 - 0.06, y1 - 0.02]) k.box(w + 0.1, 0.09, 0.14, FRAME, { x: (x0 + x1) / 2, y, z: z + 0.05 }, 'metal', 0.01); };
  const louvers = (x0: number, x1: number, y0: number, y1: number, z: number, step = 0.24) => { const n = Math.round((x1 - x0) / step); for (let i = 0; i <= n; i++) k.box(0.075, y1 - y0, 0.17, shade(TIMBER, ((i * 3) % 4) * 0.02 - 0.03), { x: x0 + ((x1 - x0) * i) / n, y: y0, z, ry: 0.35 }, 'matte', 0.008); for (const y of [y0, y1 - 0.08]) k.box(x1 - x0 + 0.2, 0.1, 0.1, DARK, { x: (x0 + x1) / 2, y, z: z - 0.08 }); };

  // Ground floor: pale stucco with tall glass, leaving the real doorways open.
  const south = WALLS.find((w) => w.ext === 's')!; let at = 0.4; for (const q of [...(south.gaps ?? []), { a: 34.2, b: 0 }]) { const from = at === 0.4 ? 2 : at; k.box(q.a - from, 2.75, 0.1, WHITE, { x: (q.a + from) / 2, z: F - 0.02 }, 'matte', 0.004); at = q.b; }
  for (const q of south.gaps ?? []) { for (const x of [q.a, q.b]) k.box(0.12, 2.45, 0.2, FRAME, { x, z: F + 0.04 }, 'metal', 0.01); k.box(q.b - q.a + 0.12, 0.38, 0.2, FRAME, { x: (q.a + q.b) / 2, y: 2.38, z: F + 0.04 }, 'metal', 0.01); }
  glass(3, 9, 0.12, 2.45, F + 0.04, 4); glass(15, 18.5, 0.12, 2.45, F + 0.04, 3); glass(26.9, 29.4, 0.12, 2.45, F + 0.04, 2); louvers(9.7, 12.3, 0.1, 2.6, F + 0.14); louvers(32, 34, 0.1, 2.6, F + 0.14);
  k.box(34, 0.24, 15.9, WHITE, { x: 17.3, y: 2.72, z: 8.6 }, 'matte', 0.02); k.box(34, 0.1, 16.1, DARK, { x: 17.3, y: 2.68, z: 8.65 });

  // West wing: timber screen under a skillion that climbs toward the garden.
  mass([[0.6, 2.9], [12.6, 2.9], [12.6, 5.75], [0.6, 7.25]], 2.4, 15.7, WHITE); glass(1.6, 12, 3.1, 5.5, 15.7, 6); louvers(1, 7.3, 2.98, 6.05, F + 0.1); mass([[1, 6.02], [7.3, 6.02], [7.3, 6.32], [1, 7.1]], F - 0.3, F + 0.05, WHITE); slope(-0.5, 7.42, 13.1, 5.72, 1.6, 17.3);
  // Centre: set back behind a balcony, glass from floor to roof, butterfly roof with its valley off centre.
  mass([[12.6, 2.9], [26.2, 2.9], [26.2, 7.6], [17.4, 5.7], [12.6, 6.9]], 2.4, 13.4, WHITE); glass(13.5, 25.6, 3.1, 5.4, 13.4, 7); { const m = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(19.4, 5.6); s.lineTo(25.6, 5.6); s.lineTo(25.6, 7.25); s.lineTo(19.4, 5.92); s.closePath(); return s; })()), night); m.position.z = 13.44; g.add(m); for (const x of [21.4, 23.5, 25.6]) k.box(0.08, (x - 19.4) * 0.215 + 0.32, 0.1, FRAME, { x, y: 5.55, z: 13.45 }, 'metal', 0.01); }
  slope(11.7, 7.32, 17.5, 5.82, 1.6, 16.6); slope(17.3, 5.8, 27.2, 7.98, 1.6, 17.1); k.box(0.36, 0.16, 15.4, '#8d94a5', { x: 17.4, y: 5.9, z: 9.2 }, 'metal');
  k.box(13.2, 0.95, 0.05, '#bfe3ee', { x: 19.4, y: 2.98, z: F - 0.02 }, 'glass', 0.004); k.box(13.3, 0.06, 0.1, FRAME, { x: 19.4, y: 3.93, z: F - 0.02 }, 'metal'); for (const [x, z] of [[14.2, 14.7], [24.8, 14.8]]) { k.cyl(0.2, 0.26, 0.45, YEL, { x, y: 2.96, z }); for (let i = 0; i < 9; i++) k.add(new THREE.SphereGeometry(0.5, 8, 6), shade('#3d8b3f', (i % 3) * 0.03 - 0.03), { x: x + Math.sin(i * 0.7) * 0.32, y: 3.75 + (i % 3) * 0.12, z: z + Math.cos(i * 0.7) * 0.32, sx: 0.2, sy: 0.05, sz: 0.85, rx: -0.8, ry: i * 0.7 }); }
  // East wing: a yellow frame around a corner of glass, under a skillion that climbs the other way.
  mass([[26.2, 2.9], [34.1, 2.9], [34.1, 6.95], [26.2, 5.65]], 2.4, 15.7, WHITE); glass(27.4, 33.2, 3.2, 5.3, 15.75, 4); for (const x of [27.15, 33.45]) k.box(0.3, 2.75, 1.1, YEL, { x, y: 2.9, z: F }, 'gloss', 0.02); for (const y of [2.86, 5.42]) k.box(6.6, 0.28, 1.1, YEL, { x: 30.3, y, z: F }, 'gloss', 0.02); slope(25.8, 5.62, 35.3, 7.22, 1.6, 17.2);

  // Fins: one tall yellow, one royal blue, and a rhythm of thin red blades.
  k.box(0.42, 8.5, 2.9, YEL, { x: 12.75, z: 16.7 }, 'gloss', 0.03); k.box(0.42, 7.1, 2.4, BLUE, { x: 26.35, z: 16.6 }, 'gloss', 0.03); k.box(0.3, 3.5, 1.7, BLUE, { x: 0.6, z: 16.6 }, 'gloss', 0.03); for (let i = 0; i < 5; i++) k.box(0.07, 2.5 - i * 0.22, 0.5, RED, { x: 8.1 + i * 0.62, y: 2.98, z: F + 0.05 }, 'gloss', 0.008); for (let i = 0; i < 3; i++) k.box(0.07, 2.3, 0.42, RED, { x: 28.9 + i * 1.45, y: 3.14, z: F - 0.05 }, 'gloss', 0.008);
  // Crown mark on the yellow fin's west and east faces.
  for (const s of [-1, 1]) { const c = new THREE.Shape(); [[-0.62, -0.36], [-0.7, 0.32], [-0.3, 0.02], [0, 0.55], [0.3, 0.02], [0.7, 0.32], [0.62, -0.36]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); k.add(new THREE.ExtrudeGeometry(c, { depth: 0.07, bevelEnabled: false }), BLUE, { x: 12.75 + s * 0.2, y: 7.2, z: 16.9, ry: s * Math.PI / 2 }, 'gloss'); }

  // Marquee canopy over the main door.
  { const x = 20.5, y = 2.95, z = 17.45; k.box(5.6, 0.42, 2.9, '#231f20', { x, y, z }, 'gloss', 0.04); k.box(5.8, 0.12, 3.1, YEL, { x, y: y + 0.42, z }, 'gloss', 0.02); k.box(5.8, 0.1, 3.1, YEL, { x, y: y - 0.06, z }, 'gloss', 0.02); for (let i = 0; i < 17; i++) k.ball(0.07, '#fff0bd', { x: x - 2.64 + i * 0.33, y: y + 0.2, z: z + 1.5 }, 'glow', 8); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) k.ball(0.07, '#fff0bd', { x: x + s * 2.83, y: y + 0.2, z: z - 1.2 + i * 0.35 }, 'glow', 8); for (let i = 0; i < 5; i++) k.box(0.7, 0.03, 0.12, '#fff0bd', { x: x - 2 + i, y: y - 0.09, z: z + 0.2 }, 'glow', 0.004);
    k.box(5.1, 1.42, 0.16, '#231f20', { x, y: y + 0.6, z: z + 1.2 }, 'gloss', 0.03); for (const s of [-1, 1]) k.box(0.08, 0.9, 0.08, FRAME, { x: x + s * 1.8, y: y + 0.5, z: z + 1 }, 'metal'); const t = signTex(), m = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.5 }), me = new THREE.Mesh(new THREE.PlaneGeometry(4.95, 1.27), m); own.push(t, m); me.position.set(x, y + 1.31, z + 1.29); g.add(me); for (let i = 0; i < 16; i++) k.ball(0.055, '#fff0bd', { x: x - 2.5 + i * 0.333, y: y + 2.05, z: z + 1.22 }, 'glow', 8);
    for (const s of [-1, 1]) { k.cyl(0.11, 0.11, 2.95, s < 0 ? BLUE : RED, { x: x + s * 2.45, z: z + 1.05, rz: s * -0.09 }, 'gloss', 18); k.cyl(0.24, 0.24, 0.12, STONE, { x: x + s * 2.58, z: z + 1.05 }); } }
  // Umbrellas, stone planters and climbing greens.
  for (const x of [12.02, 18.82]) { k.add(new THREE.ConeGeometry(1.15, 0.5, 10, 1), YEL, { x, y: 2.45, z: 18.45 }, 'fabric'); k.add(new THREE.ConeGeometry(0.55, 0.26, 10, 1), BLUE, { x, y: 2.6, z: 18.45 }, 'fabric'); }
  for (const [a, b] of [[3, 9], [15, 18.3], [27, 29.3], [32, 34]]) { k.box(b - a, 0.34, 0.42, STONE, { x: (a + b) / 2, z: F + 0.32 }, 'matte', 0.03); for (let i = 0; i < (b - a) * 3; i++) k.add(new THREE.SphereGeometry(0.5, 7, 5), shade('#458f3f', ((i * 5) % 4) * 0.025 - 0.04), { x: a + 0.2 + i / 3, y: 0.5 + (i % 3) * 0.05, z: F + 0.32, sx: 0.16, sy: 0.05, sz: 0.62, rx: -0.9 - (i % 2) * 0.3, ry: i * 2.1 }); }
  dressExterior(g, own); sprayExterior(g, own); g.add(k.build()); g.userData.own = own; return g;
}
