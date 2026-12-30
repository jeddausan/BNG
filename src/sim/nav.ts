import { LOT, OBJECTS, WALLS } from '../data/houseLayout';

/** Grid navigation: half-metre cells, solid footprints block cells, walls block edges between cells. */
export const CELL = 0.5;
export const GW = LOT.w / CELL, GH = LOT.d / CELL;
const blocked = new Uint8Array(GW * GH);
const wallE = new Uint8Array(GW * GH); // wall on the east edge of the cell
const wallS = new Uint8Array(GW * GH); // wall on the south edge of the cell
const idx = (cx: number, cz: number) => cz * GW + cx;
const inside = (cx: number, cz: number) => cx >= 0 && cz >= 0 && cx < GW && cz < GH;

for (const o of OBJECTS) {
  if (!o.solid) continue;
  const x0 = Math.floor((o.x - o.w / 2) / CELL + 1e-6), x1 = Math.ceil((o.x + o.w / 2) / CELL - 1e-6);
  const z0 = Math.floor((o.z - o.d / 2) / CELL + 1e-6), z1 = Math.ceil((o.z + o.d / 2) / CELL - 1e-6);
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (inside(x, z)) blocked[idx(x, z)] = 1;
}
for (const w of WALLS) {
  const horiz = w.z0 === w.z1;
  const from = Math.round((horiz ? w.x0 : w.z0) / CELL), to = Math.round((horiz ? w.x1 : w.z1) / CELL);
  for (let i = from; i < to; i++) {
    const mid = (i + 0.5) * CELL;
    if (w.gaps?.some((g) => mid > g.a && mid < g.b)) continue;
    if (horiz) wallS[idx(i, Math.round(w.z0 / CELL) - 1)] = 1;
    else wallE[idx(Math.round(w.x0 / CELL) - 1, i)] = 1;
  }
}

/** Crew corridor cells cost more, so housemates never use them as a shortcut. */
const crew = (cx: number, cz: number) => (cz < 4 && cx < 68) || (cx < 4 && cz < 32);
const cellOf = (v: number) => Math.floor(v / CELL);
const centre = (c: number) => (c + 0.5) * CELL;
export const isWalkable = (x: number, z: number) => { const cx = cellOf(x), cz = cellOf(z); return inside(cx, cz) && !blocked[idx(cx, cz)]; };

function canStep(cx: number, cz: number, dx: number, dz: number): boolean {
  const nx = cx + dx, nz = cz + dz;
  if (!inside(nx, nz) || blocked[idx(nx, nz)]) return false;
  if (dx && dz) return canStep(cx, cz, dx, 0) && canStep(cx, cz, 0, dz) && canStep(cx + dx, cz, 0, dz) && canStep(cx, cz + dz, dx, 0);
  if (dx === 1) return !wallE[idx(cx, cz)];
  if (dx === -1) return !wallE[idx(nx, cz)];
  if (dz === 1) return !wallS[idx(cx, cz)];
  return !wallS[idx(cx, nz)];
}

// Flood fill from the gate so targets are always reachable.
const reach = new Uint8Array(GW * GH);
{
  const start = [cellOf(22.75), cellOf(26.75)];
  const q = [start]; reach[idx(start[0], start[1])] = 1;
  while (q.length) {
    const [x, z] = q.pop()!;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (canStep(x, z, dx, dz) && !reach[idx(x + dx, z + dz)]) { reach[idx(x + dx, z + dz)] = 1; q.push([x + dx, z + dz]); }
  }
}
export const isReachable = (x: number, z: number) => { const cx = cellOf(x), cz = cellOf(z); return inside(cx, cz) && reach[idx(cx, cz)] === 1; };

/** True when a straight segment stays on open cells and crosses no wall. */
export function lineClear(x0: number, z0: number, x1: number, z1: number, radius = 0.2): boolean {
  const len = Math.hypot(x1 - x0, z1 - z0);
  if (len < 1e-4) return true;
  const px = (-(z1 - z0) / len) * radius, pz = ((x1 - x0) / len) * radius;
  const n = Math.ceil(len / 0.12);
  for (const side of radius ? [-1, 0, 1] : [0]) {
    let cx = cellOf(x0 + px * side), cz = cellOf(z0 + pz * side);
    if (!inside(cx, cz) || blocked[idx(cx, cz)]) return false;
    for (let i = 1; i <= n; i++) {
      const t = i / n, nx = cellOf(x0 + (x1 - x0) * t + px * side), nz = cellOf(z0 + (z1 - z0) * t + pz * side);
      if (nx !== cx || nz !== cz) { if (!canStep(cx, cz, nx - cx, nz - cz)) return false; cx = nx; cz = nz; }
    }
  }
  return true;
}

/** Line of sight that ignores furniture but not walls; used for hearing and approach points. */
export function sameSpace(x0: number, z0: number, x1: number, z1: number): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1));
  let cx = cellOf(x0), cz = cellOf(z0);
  for (let i = 1; i <= n; i++) {
    const nx = cellOf(x0 + ((x1 - x0) * i) / n), nz = cellOf(z0 + ((z1 - z0) * i) / n);
    if (nx !== cx) { if (wallE[idx(Math.min(nx, cx), cz)]) return false; cx = nx; }
    if (nz !== cz) { if (wallS[idx(cx, Math.min(nz, cz))]) return false; cz = nz; }
  }
  return true;
}

/** Closest reachable cell centre that is not on the far side of a wall. */
export function nearestOpen(x: number, z: number, avoid: { x: number; z: number }[] = []): [number, number] {
  const cx = cellOf(x), cz = cellOf(z);
  let best: [number, number] | null = null, bd = Infinity;
  for (let r = 0; r <= 8; r++) {
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      const nx = cx + dx, nz = cz + dz;
      if (!inside(nx, nz) || !reach[idx(nx, nz)]) continue;
      const wx = centre(nx), wz = centre(nz), d = Math.hypot(wx - x, wz - z);
      if (d >= bd || !sameSpace(x, z, wx, wz) || avoid.some((a) => Math.hypot(a.x - wx, a.z - wz) < 0.5)) continue;
      bd = d; best = [wx, wz];
    }
    if (best && bd < (r + 0.5) * CELL) break;
  }
  return best ?? [22.75, 26.75];
}

const g = new Float32Array(GW * GH), from = new Int32Array(GW * GH), stamp = new Int32Array(GW * GH), closed = new Int32Array(GW * GH);
let run = 0;
const heapK: number[] = [], heapV: number[] = [];
function push(k: number, v: number) {
  let i = heapK.length; heapK.push(k); heapV.push(v);
  while (i > 0) { const p = (i - 1) >> 1; if (heapK[p] <= heapK[i]) break; [heapK[p], heapK[i]] = [heapK[i], heapK[p]]; [heapV[p], heapV[i]] = [heapV[i], heapV[p]]; i = p; }
}
function pop(): number {
  const v = heapV[0], lk = heapK.pop()!, lv = heapV.pop()!;
  if (heapK.length) {
    heapK[0] = lk; heapV[0] = lv; let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1; let m = i;
      if (l < heapK.length && heapK[l] < heapK[m]) m = l;
      if (r < heapK.length && heapK[r] < heapK[m]) m = r;
      if (m === i) break;
      [heapK[m], heapK[i]] = [heapK[i], heapK[m]]; [heapV[m], heapV[i]] = [heapV[i], heapV[m]]; i = m;
    }
  }
  return v;
}

/** A* with string pulling. Returns waypoints ending exactly at the destination (which may be inside furniture). */
export function findPath(x0: number, z0: number, x1: number, z1: number): [number, number][] | null {
  const out: [number, number][] = [];
  let sx = x0, sz = z0;
  if (!isReachable(x0, z0)) { [sx, sz] = nearestOpen(x0, z0); out.push([sx, sz]); }
  const direct = isReachable(x1, z1);
  const [ex, ez] = direct ? [x1, z1] : nearestOpen(x1, z1);
  const s = idx(cellOf(sx), cellOf(sz)), e = idx(cellOf(ex), cellOf(ez)), egx = e % GW, egz = (e / GW) | 0;
  if (s !== e) {
    run++; heapK.length = heapV.length = 0; g[s] = 0; from[s] = -1; stamp[s] = run; push(0, s);
    let found = false;
    while (heapK.length) {
      const c = pop();
      if (c === e) { found = true; break; }
      if (closed[c] === run) continue; closed[c] = run;
      const cx = c % GW, cz = (c / GW) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dz) || !canStep(cx, cz, dx, dz)) continue;
        const n = idx(cx + dx, cz + dz), ng = g[c] + (dx && dz ? 1.4142 : 1) * (crew(cx + dx, cz + dz) ? 9 : 1);
        if (stamp[n] === run && ng >= g[n]) continue;
        stamp[n] = run; g[n] = ng; from[n] = c;
        const hx = Math.abs(cx + dx - egx), hz = Math.abs(cz + dz - egz);
        push(ng + Math.max(hx, hz) + 0.4142 * Math.min(hx, hz), n);
      }
    }
    if (!found) return null;
    const cells: [number, number][] = [];
    for (let c = e; c !== s; c = from[c]) cells.push([centre(c % GW), centre((c / GW) | 0)]);
    cells.reverse();
    let ax = sx, az = sz, i = 0;
    while (i < cells.length) {
      let j = cells.length - 1;
      while (j > i && !lineClear(ax, az, cells[j][0], cells[j][1])) j--;
      out.push(cells[j]); [ax, az] = cells[j]; i = j + 1;
    }
  }
  if (Math.hypot((out.at(-1)?.[0] ?? x0) - x1, (out.at(-1)?.[1] ?? z0) - z1) > 0.02) out.push([x1, z1]);
  return out;
}
