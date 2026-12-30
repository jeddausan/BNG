import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Collects coloured parts and merges them into one mesh per surface type, keeping draw calls low. */
export type Surface = 'matte' | 'gloss' | 'metal' | 'glass' | 'glow' | 'fabric';
const PRESET: Record<Surface, THREE.MeshStandardMaterialParameters> = {
  matte: { roughness: 0.82 }, gloss: { roughness: 0.28 }, metal: { roughness: 0.32, metalness: 0.75 }, fabric: { roughness: 0.95 },
  glass: { roughness: 0.08, transparent: true, opacity: 0.28, depthWrite: false }, glow: { roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 1 },
};
export const surfaces = {} as Record<Surface, THREE.MeshStandardMaterial>;
for (const k in PRESET) surfaces[k as Surface] = new THREE.MeshStandardMaterial({ vertexColors: true, ...PRESET[k as Surface] });
// Glow parts emit their own vertex colour.
surfaces.glow.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); };

export interface Place { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number }
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P = new THREE.Vector3(), S3 = new THREE.Vector3(), C = new THREE.Color();
const boxCache = new Map<string, THREE.BufferGeometry>();

export class Kit {
  private parts = new Map<Surface, THREE.BufferGeometry[]>();
  base = new THREE.Matrix4();
  at(x: number, y: number, z: number, ry = 0) { this.base.makeRotationY(ry).setPosition(x, y, z); return this; }
  add(src: THREE.BufferGeometry, color: THREE.ColorRepresentation, p: Place = {}, surface: Surface = 'matte') {
    const g = src.index ? src.clone() : src.clone(); if (!g.index) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); }
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    M.compose(P.set(p.x ?? 0, p.y ?? 0, p.z ?? 0), Q.setFromEuler(EU.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0)), S3.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1)); g.applyMatrix4(M).applyMatrix4(this.base);
    C.set(color); const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!this.parts.has(surface)) this.parts.set(surface, []); this.parts.get(surface)!.push(g); return this;
  }
  /** Bevelled box, centred on x/z with its underside at y. */
  box(w: number, h: number, d: number, color: THREE.ColorRepresentation, p: Place = {}, surface: Surface = 'matte', r = 0.03) {
    const rad = Math.min(r, w / 2.05, h / 2.05, d / 2.05), key = [w, h, d, rad].map((v) => v.toFixed(3)).join(); let g = boxCache.get(key); if (!g) { g = rad < 0.006 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, rad); boxCache.set(key, g); }
    return this.add(g, color, { ...p, y: (p.y ?? 0) + h / 2 }, surface);
  }
  cyl(r0: number, r1: number, h: number, color: THREE.ColorRepresentation, p: Place = {}, surface: Surface = 'matte', seg = 16) { return this.add(new THREE.CylinderGeometry(r1, r0, h, seg), color, { ...p, y: (p.y ?? 0) + h / 2 }, surface); }
  ball(r: number, color: THREE.ColorRepresentation, p: Place = {}, surface: Surface = 'matte', seg = 14) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(8, seg - 4)), color, p, surface); }
  build(shadow = true): THREE.Group {
    const g = new THREE.Group();
    for (const [k, list] of this.parts) { const m = mergeGeometries(list, false)!; list.forEach((x) => x.dispose()); const mesh = new THREE.Mesh(m, surfaces[k]); mesh.castShadow = shadow && k !== 'glass' && k !== 'glow'; mesh.receiveShadow = k !== 'glow'; if (k === 'glass') mesh.renderOrder = 3; g.add(mesh); }
    this.parts.clear(); return g;
  }
  /** Single merged geometry, used for character limbs that share one material. */
  geometry(): THREE.BufferGeometry { const all = [...this.parts.values()].flat(); const m = mergeGeometries(all, false)!; all.forEach((x) => x.dispose()); this.parts.clear(); return m; }
}

export type Ring = [y: number, rx: number, rz: number, cx?: number, cz?: number];
/** Catmull-Rom resampling so a few profile rings become a smooth surface. */
export function smooth(r: Ring[], n: number): Ring[] {
  const out: Ring[] = []; const g = (i: number, k: number) => r[Math.max(0, Math.min(r.length - 1, i))][k] ?? 0;
  for (let j = 0; j <= n; j++) { const t = (j / n) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(t)), f = t - i; const v = [0, 1, 2, 3, 4].map((k) => { const a = g(i - 1, k), b = g(i, k), c = g(i + 1, k), d = g(i + 2, k); return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); out.push([v[0], Math.max(0.001, v[1]), Math.max(0.001, v[2]), v[3], v[4]]); }
  return out;
}
/** Sweeps elliptical rings along y. Column 0 starts at the back so any seam stays hidden. */
export function loft(rings: Ring[], seg = 16, cap = true, uv = false): THREE.BufferGeometry {
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [], w = seg + 1; const maxX = Math.max(...rings.map((r) => r[1])), y0 = rings[0][0], y1 = rings[rings.length - 1][0];
  rings.forEach(([y, rx, rz, cx = 0, cz = 0]) => { for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2 + Math.PI, x = Math.sin(a) * rx, z = Math.cos(a) * rz; pos.push(x + cx, y, z + cz); if (uv) uvs.push(z < -0.01 * maxX ? (i < seg / 2 ? 0.002 : 0.998) : 0.5 + (x / maxX) * 0.498, (y - y0) / (y1 - y0)); } });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if (y1 > y0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  if (cap) for (const [j, up] of [[0, y1 < y0], [rings.length - 1, y1 > y0]] as const) { const [y, , , cx = 0, cz = 0] = rings[j], c = pos.length / 3; pos.push(cx, y, cz); if (uv) uvs.push(0.002, j ? 0.998 : 0.002); for (let i = 0; i < seg; i++) { const a = j * w + i; if (up) idx.push(a, a + 1, c); else idx.push(a + 1, a, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j < rings.length; j++) { const a = j * w, b = a + seg; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
export const shade = (c: THREE.ColorRepresentation, l: number, s = 0) => { const k = new THREE.Color(c), h = { h: 0, s: 0, l: 0 }; k.getHSL(h); return k.setHSL(h.h, Math.max(0, Math.min(1, h.s + s)), Math.max(0, Math.min(1, h.l + l))); };
