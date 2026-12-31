import * as THREE from 'three';
import { Kit } from './kit';
import { canvasTex } from './textures';
import { crown, nameplate, SPRAY, tag, throwUp, type C } from './graffiti';

/** Filipino fiesta decor: charcoal ground, seven bright inks, ribbons, zigzags and banderitas. */
export const INK = { char: '#231f20', red: '#e23d28', yellow: '#f8dc4f', teal: '#1eb4c6', pink: '#e5508f', green: '#6fc04b', orange: '#f39a1f', white: '#ffffff' };
const HUES = [INK.red, INK.yellow, INK.teal, INK.pink, INK.green, INK.orange];
type Style = 'solid' | 'line' | 'ribbon' | 'box' | 'flags';
type Row = [text: string, ink: string, style: Style, weight: number];
const F = (px: number) => `${px}px "Lilita One", sans-serif`;

/** Lays rows of lettering edge to edge on charcoal. */
const mural = (w: number, h: number, rows: Row[]) => canvasTex(w, h, (c) => {
  c.fillStyle = INK.char; c.fillRect(0, 0, w, h); const pad = w * 0.06, gap = h * 0.025, W = w - pad * 2, sum = rows.reduce((n, r) => n + r[3], 0), unit = (h - pad * 2 - gap * (rows.length - 1)) / sum; let y = pad; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const [text, ink, style, weight] of rows) {
    const rh = unit * weight, cy = y + rh / 2;
    if (style === 'flags') { const n = Math.max(6, Math.round(W / (rh * 1.1))), s = W / n; for (let i = 0; i < n; i++) { c.fillStyle = HUES[i % 6]; c.beginPath(); c.moveTo(pad + i * s, y); c.lineTo(pad + (i + 1) * s, y); c.lineTo(pad + (i + 0.5) * s, y + rh); c.fill(); } y += rh + gap; continue; }
    let inner = W; if (style === 'ribbon') { c.fillStyle = ink; c.beginPath(); c.moveTo(pad, y); c.lineTo(w - pad, y); c.lineTo(w - pad - rh * 0.3, cy); c.lineTo(w - pad, y + rh); c.lineTo(pad, y + rh); c.fill(); inner = W - rh * 0.8; } if (style === 'box') { c.strokeStyle = ink; c.lineWidth = Math.max(3, rh * 0.05); c.strokeRect(pad + 3, y + 3, W - 6, rh - 6); inner = W * 0.86; }
    const px = rh * (style === 'ribbon' || style === 'box' ? 0.86 : 1.16); c.font = F(px); const m = c.measureText(text).width, sx = Math.min(1.35, inner / m); c.save(); c.translate(w / 2 - (style === 'ribbon' ? rh * 0.13 : 0), cy + px * 0.045); c.scale(sx, 1);
    c.fillStyle = style === 'ribbon' ? (ink === INK.red || ink === INK.pink ? INK.white : INK.red) : ink; c.fillText(text, 0, 0); if (style === 'line') { c.strokeStyle = INK.char; c.lineWidth = Math.max(2, px * 0.035); c.strokeText(text, 0, 0); c.lineWidth = Math.max(2, px * 0.03); c.beginPath(); c.moveTo(-m / 2, 0); c.lineTo(m / 2, 0); c.stroke(); } c.restore(); y += rh + gap;
  }
});
/** Repeating zigzag and triangle border. */
const frieze = (rep: number) => canvasTex(384, 64, (c) => { c.fillStyle = INK.char; c.fillRect(0, 0, 384, 64); for (let i = 0; i < 6; i++) { c.fillStyle = HUES[i]; c.beginPath(); c.moveTo(i * 64 + 6, 6); c.lineTo(i * 64 + 58, 6); c.lineTo(i * 64 + 32, 42); c.fill(); } c.strokeStyle = INK.yellow; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(i * 16, i % 2 ? 46 : 58); c.stroke(); }, [rep, 1]);
/** Stacked letters for the tall fins. */
const upright = (word: string, bg: string, ink: string) => canvasTex(64, 64 * word.length, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 64, 64 * word.length); c.fillStyle = ink; c.font = F(58); c.textAlign = 'center'; c.textBaseline = 'middle'; [...word].forEach((l, i) => c.fillText(l, 32, i * 64 + 35)); });
/** Woven rug with banig diamonds and zigzag borders. */
export const pinoyRug = (a: string, b: string, d: string) => canvasTex(512, 384, (c) => { c.fillStyle = INK.char; c.fillRect(0, 0, 512, 384); c.fillStyle = a; c.fillRect(30, 30, 452, 324); for (const y of [30, 318]) for (let i = 0; i < 14; i++) { c.fillStyle = HUES[i % 6]; c.beginPath(); const x = 32 + i * 32; c.moveTo(x, y + (y > 99 ? 36 : 0)); c.lineTo(x + 32, y + (y > 99 ? 36 : 0)); c.lineTo(x + 16, y + (y > 99 ? 4 : 32)); c.fill(); } for (let r = 0; r < 4; r++) { c.strokeStyle = r % 2 ? d : b; c.lineWidth = 13; c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(32 + i * 32, 104 + r * 58 + (i % 2 ? 26 : -10)); c.stroke(); } });

/** Banderitas on a sagging line between two points. */
export function banderitas(k: Kit, a: [number, number, number], b: [number, number, number], sag: number, phase = 0) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / 0.42), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), P = (t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t];
  const tri = new THREE.Shape(); tri.moveTo(-0.16, 0); tri.lineTo(0.16, 0); tri.lineTo(0, -0.4); tri.closePath();
  for (let i = 0; i < n; i++) { const p = P((i + 0.5) / n), q = P(i / n), r = P((i + 1) / n), len = Math.hypot(r[0] - q[0], r[1] - q[1], r[2] - q[2]), flat = Math.hypot(r[0] - q[0], r[2] - q[2]); k.add(new THREE.BoxGeometry(len, 0.018, 0.018), INK.white, { x: p[0], y: p[1], z: p[2], ry: yaw, rz: Math.atan2(r[1] - q[1], flat) }); k.add(new THREE.ExtrudeGeometry(tri, { depth: 0.012, bevelEnabled: false }), HUES[(i + phase) % 6], { x: p[0], y: p[1], z: p[2], ry: yaw }, 'fabric'); }
}

const panel = (g: THREE.Object3D, own: (THREE.Material | THREE.Texture)[], t: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0) => { const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); own.push(t, m); const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(x, y, z); me.rotation.y = ry; me.receiveShadow = true; g.add(me); };
/** Original street posters, drawn in code. Each has a flat ground with rays, one picture and one joke. */
const rays = (c: C, x: number, y: number, a: string, b: string) => { c.fillStyle = a; c.fillRect(0, 0, 800, 565); c.fillStyle = b; for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.283; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t) * 1100, y + Math.sin(t) * 1100); c.lineTo(x + Math.cos(t + 0.262) * 1100, y + Math.sin(t + 0.262) * 1100); c.fill(); } };
const POSTERS = {
  /** Bedroom: a sleeping moon. */
  tulog: (c: C, r: () => number) => {
    rays(c, 610, 200, '#2b2463', '#352d78'); c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { c.globalAlpha = 0.3 + r() * 0.7; c.beginPath(); c.arc(r() * 800, r() * 565, 1 + r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = SPRAY.yellow; c.strokeStyle = SPRAY.ink; c.lineWidth = 10; c.beginPath(); c.arc(610, 190, 125, 0, 6.283); c.fill(); c.stroke(); c.lineCap = 'round'; for (const x of [562, 652]) { c.beginPath(); c.arc(x, 175, 23, 0.25, 2.9); c.stroke(); } c.beginPath(); c.ellipse(610, 243, 14, 19, 0, 0, 7); c.fillStyle = SPRAY.ink; c.fill();
    tag(c, 'z', 712, 92, 60, SPRAY.cyan, 0.1); tag(c, 'Z', 756, 48, 78, SPRAY.cyan, 0.1); throwUp(c, r, 'TULOG', 285, 185, 210, 490, SPRAY.cyan, SPRAY.pink); throwUp(c, r, 'MUNA!', 390, 385, 190, 620, SPRAY.yellow, SPRAY.orange); tag(c, 'bukas na ang drama', 400, 512, 52, SPRAY.white, -0.03);
  },
  /** Hallway: a very long receipt. */
  resibo: (c: C, r: () => number) => {
    rays(c, 190, 280, '#ff2e88', '#ff4c9a'); c.save(); c.translate(180, 285); c.rotate(-0.09); c.fillStyle = '#fffdf5'; c.strokeStyle = SPRAY.ink; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-125, -235); c.lineTo(125, -235); c.lineTo(125, 225); for (let i = 1; i <= 10; i++) c.lineTo(125 - i * 25, i % 2 ? 250 : 225); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = SPRAY.ink; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = F(33); c.fillText('RESIBO NI MARITES', 0, -196, 220); c.font = F(25); [['Tsismis', '3 pcs'], ['Parinig', '7 pcs'], ['Plastik', '1 kilo'], ['Iyak', 'LIBRE']].forEach(([a, b], i) => { c.textAlign = 'left'; c.fillText(a, -104, -132 + i * 46); c.textAlign = 'right'; c.fillText(b, 104, -132 + i * 46); }); c.fillRect(-104, 62, 208, 5); c.textAlign = 'left'; c.fillText('TOTAL', -104, 98); c.textAlign = 'right'; c.fillText('AWAY', 104, 98); for (let i = 0, x = -100; x < 96; i++) { const w = 3 + ((i * 7) % 4) * 2; c.fillRect(x, 135, w, 58); x += w + 5; } c.restore();
    throwUp(c, r, 'MAY', 520, 118, 165, 380, SPRAY.yellow, SPRAY.orange); throwUp(c, r, 'RESIBO', 556, 285, 180, 440, SPRAY.cyan, SPRAY.lime); throwUp(c, r, 'KA BA?', 556, 432, 135, 420, SPRAY.yellow, SPRAY.orange); tag(c, 'wala? kwento mo sa pagong', 558, 528, 36, SPRAY.white, -0.02);
  },
  /** Front door: the show's own bill. */
  crib: (c: C, r: () => number) => { rays(c, 400, 270, '#15141a', '#24222c'); crown(c, 400, 62, 38, SPRAY.cyan); nameplate(c, r, 400, 290, 740, 400); tag(c, 'tropa, pasok. plastik, labas.', 400, 520, 46, SPRAY.lime, -0.02); },
};
/** One framed poster, standing off its wall. */
function poster(g: THREE.Object3D, own: (THREE.Material | THREE.Texture)[], art: keyof typeof POSTERS, w: number, x: number, y: number, z: number) {
  const h = w * (565 / 800), k = new Kit(); k.box(w + 0.1, h + 0.1, 0.05, INK.yellow, { x, y: y - h / 2 - 0.05, z: z + 0.02 }, 'gloss', 0.01); g.add(k.build()); panel(g, own, canvasTex(800, 565, POSTERS[art]), w, h, x, y, z + 0.05);
}

/** Interior lettering. `north` and `west` hide with those outer walls; `inner` only shows in walk and CCTV views. */
export function dressInterior(north: THREE.Object3D, west: THREE.Object3D, inner: THREE.Object3D, own: (THREE.Material | THREE.Texture)[]) {
  poster(north, own, 'tulog', 2, 7, 1.84, 2.09); poster(inner, own, 'resibo', 2.15, 13.85, 1.75, 8.09);
  panel(west, own, mural(512, 448, [['HABANG MAY', INK.orange, 'solid', 0.7], ['BUHAY', INK.red, 'solid', 1.3], ['', '', 'flags', 0.35], ['PAG-ASA', INK.yellow, 'line', 1.3]]), 1.6, 1.4, 2.1, 1.85, 7.05, Math.PI / 2);
  panel(west, own, mural(512, 448, [['MABUHAY', INK.white, 'solid', 0.9], ['', '', 'flags', 0.4], ['PAMILYA', INK.pink, 'ribbon', 1.1], ['MUNA', INK.teal, 'solid', 1]]), 1.6, 1.4, 2.1, 1.85, 10.95, Math.PI / 2);
  const wall = canvasTex(1160, 530, (c) => { c.fillStyle = INK.char; c.fillRect(0, 0, 1160, 530); for (let i = 0; i < 20; i++) { c.fillStyle = HUES[i % 6]; c.beginPath(); c.moveTo(i * 58 + 5, 0); c.lineTo(i * 58 + 53, 0); c.lineTo(i * 58 + 29, 40); c.fill(); } c.lineWidth = 7; [INK.yellow, INK.red, INK.teal].forEach((q, r) => { c.strokeStyle = q; c.beginPath(); for (let i = 0; i <= 58; i++) c.lineTo(i * 20, 470 + r * 18 + (i % 2 ? 8 : -6)); c.stroke(); }); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = F(58); [['SAYA', 118, INK.green], ['KULIT', 1042, INK.orange]].forEach(([w, x, q]) => { [...(w as string)].forEach((l, i, a) => { c.fillStyle = q as string; c.fillText(l, x as number, 265 + (i - (a.length - 1) / 2) * 66); }); }); });
  panel(inner, own, wall, 5.8, 2.6, 14.09, 1.35, 13, Math.PI / 2);
  panel(inner, own, mural(512, 420, [['KAPIT', INK.yellow, 'ribbon', 1], ['BISIG', INK.orange, 'ribbon', 1], ['', '', 'flags', 0.3]]), 1.75, 1.44, 18.05, 1.75, 8.09);
  panel(inner, own, mural(768, 460, [['MASIYAHIN', INK.orange, 'solid', 1], ['', '', 'flags', 0.35], ['FIESTA', INK.pink, 'solid', 1.2]]), 2.5, 1.5, 27.91, 1.75, 14.5, -Math.PI / 2);
  panel(inner, own, mural(768, 460, [['SALO-SALO', INK.teal, 'solid', 1.1], ['KAIN NA!', INK.red, 'ribbon', 1]]), 2.5, 1.5, 27.91, 1.75, 9.5, -Math.PI / 2);
  panel(inner, own, mural(768, 520, [['PAG MAY', INK.yellow, 'solid', 0.8], ['TIYAGA', INK.white, 'line', 1.1], ['MAY NILAGA', INK.yellow, 'box', 1]]), 2.5, 1.7, 28.09, 1.75, 14.5, Math.PI / 2);
  for (const [z, r] of [[5, [['BAYANIHAN', INK.teal, 'solid', 1.2], ['', '', 'flags', 0.35], ['HARANA', INK.pink, 'box', 1]]], [13, [['PO AT OPO', INK.white, 'box', 1], ['MANO', INK.teal, 'solid', 1.1], ['', '', 'flags', 0.35]]]] as [number, Row[]][]) panel(inner, own, mural(768, 460, r), 2.5, 1.5, 9.91, 1.75, z, -Math.PI / 2);
}

/** Exterior lettering for the contemporary front: poster by the door, frieze on the slab, names up the fins, banderitas over the courtyard. */
export function dressExterior(g: THREE.Object3D, own: (THREE.Material | THREE.Texture)[]) {
  poster(g, own, 'crib', 2.05, 22.75, 1.5, 16.13); panel(g, own, frieze(24), 34, 0.24, 17.3, 2.84, 16.565);
  panel(g, own, upright('MABUHAY', INK.yellow, INK.char), 0.4, 4.2, 12.75, 4.7, 18.157); panel(g, own, upright('LODI!!', '#1f55c9', INK.white), 0.4, 3.6, 26.35, 4.8, 17.807);
  const k = new Kit(); for (const [x, z] of [[2.2, 27.6], [17.4, 27.6]]) { k.cyl(0.05, 0.07, 4.1, INK.char, { x, z }); k.ball(0.11, INK.yellow, { x, y: 4.12, z }, 'gloss', 12); }
  banderitas(k, [12.75, 6.3, 18.1], [2.2, 4.05, 27.6], 1.1); banderitas(k, [12.75, 6.3, 18.1], [17.4, 4.05, 27.6], 1, 2); banderitas(k, [26.35, 6.2, 17.75], [35.4, 3.6, 18.6], 0.7, 4); g.add(k.build());
}
