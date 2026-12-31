import * as THREE from 'three';
import { Kit, shade } from './kit';
import { canvasTex } from './textures';
import { blockWall, clear, crown, decal, G, SPRAY, tag, throwUp, type Own } from './graffiti';

/** Asphalt with a sprayed spot for the throne. North is up, so it reads from the dollhouse camera. */
const floorTex = () => canvasTex(1000, 1200, (c, r) => {
  c.fillStyle = '#3a3940'; c.fillRect(0, 0, 1000, 1200); for (let i = 0; i < 6500; i++) { c.globalAlpha = r() * 0.17; c.fillStyle = r() > 0.5 ? '#000' : '#fff'; c.fillRect(r() * 1000, r() * 1200, 2, 2); } c.globalAlpha = 1;
  c.lineWidth = 26; c.strokeStyle = SPRAY.pink; c.beginPath(); c.arc(500, 500, 225, 0, 7); c.stroke(); c.lineWidth = 9; c.strokeStyle = SPRAY.yellow; c.beginPath(); c.arc(500, 500, 254, 0.2, 6.1); c.stroke();
  throwUp(c, r, 'UPO, BEH', 500, 865, 170, 860, SPRAY.yellow, SPRAY.orange); tag(c, 'dito ang iyakan', 500, 1000, 62, SPRAY.cyan, -0.03); crown(c, 130, 130, 48, SPRAY.lime); tag(c, 'awit', 860, 140, 80, SPRAY.pink);
});
const neonTex = () => clear(1024, 200, (c) => { c.font = G(120); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const [blur, w, col] of [[44, 12, '#ff2e88'], [18, 8, '#ff62a8'], [0, 2.5, '#fff']] as const) { c.shadowColor = '#ff2e88'; c.shadowBlur = blur; c.strokeStyle = col; c.lineWidth = w; c.strokeText('Nakikinig si Yah', 512, 104, 940); } });
/** Cardboard sign lettered with a marker. */
const board = (title: string, rows: string[]) => canvasTex(760, 560, (c, r) => {
  c.fillStyle = '#c99a62'; c.fillRect(0, 0, 760, 560); for (let i = 0; i < 95; i++) { c.fillStyle = `rgba(90,55,20,${r() * 0.1})`; c.fillRect(i * 8, 0, 3, 560); } c.fillStyle = 'rgba(240,235,210,.85)'; for (const [x, y, a] of [[60, 20, -0.5], [700, 20, 0.5], [60, 540, 0.5], [700, 540, -0.5]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-70, -20, 140, 40); c.restore(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = SPRAY.red; c.font = G(76); c.fillText(title, 380, 84, 640); c.fillStyle = SPRAY.ink; c.textAlign = 'left'; c.font = '43px "Permanent Marker", cursive'; const step = 400 / rows.length; rows.forEach((t, i) => c.fillText(t, 52, 168 + i * step, 660));
});

/** Tire-and-monobloc throne on a wooden pallet. The seat top stays at the 0.46 m the sit pose expects. */
export function throne(k: Kit) {
  for (let i = 0; i < 6; i++) k.box(1.36, 0.035, 0.18, i % 2 ? '#b98a55' : '#a87a48', { y: 0.05, z: -0.56 + i * 0.225 }); for (const x of [-0.58, 0, 0.58]) k.box(0.1, 0.05, 1.3, '#8a6238', { x });
  for (const [y, c] of [[0.17, SPRAY.pink], [0.31, SPRAY.cyan]] as const) { k.add(new THREE.TorusGeometry(0.33, 0.095, 10, 28), c, { y, rx: Math.PI / 2 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; k.box(0.05, 0.1, 0.03, shade(c, -0.22), { x: Math.sin(a) * 0.422, y: y - 0.05, z: Math.cos(a) * 0.422, ry: a }); } }
  k.box(0.66, 0.1, 0.62, '#fbfaf5', { y: 0.36, z: 0.02 }, 'gloss', 0.045);
  // Monobloc back: slats between two posts, arched rail on top.
  for (const s of [-1, 1]) { k.box(0.09, 1.02, 0.07, '#fbfaf5', { x: s * 0.36, y: 0.42, z: -0.32 }, 'gloss', 0.03); k.box(0.1, 0.05, 0.6, '#fbfaf5', { x: s * 0.41, y: 0.68, z: -0.03 }, 'gloss', 0.02); k.box(0.07, 0.34, 0.07, '#fbfaf5', { x: s * 0.41, y: 0.36, z: 0.23 }, 'gloss', 0.03); }
  for (let i = 0; i < 5; i++) k.box(0.075, 0.84, 0.035, '#f1efe6', { x: (i - 2) * 0.125, y: 0.44, z: -0.33 }, 'gloss', 0.015); k.box(0.82, 0.17, 0.08, '#fbfaf5', { y: 1.27, z: -0.32 }, 'gloss', 0.04);
  // Crown bolted on the rail.
  k.box(0.7, 0.13, 0.1, '#ffc21a', { y: 1.44, z: -0.32 }, 'metal', 0.02); for (let i = 0; i < 5; i++) { const h = i === 2 ? 0.4 : i % 2 ? 0.26 : 0.32, x = (i - 2) * 0.15; k.add(new THREE.ConeGeometry(0.085, h, 4), '#ffc21a', { x, y: 1.55 + h / 2, z: -0.32 }, 'metal'); k.ball(0.04, [SPRAY.pink, SPRAY.cyan, SPRAY.red, SPRAY.lime, SPRAY.pink][i], { x, y: 1.57 + h, z: -0.32 }, 'gloss', 10); }
}

/** Dresses the Confession Room (x 14 to 19, z 2 to 8). `north` hides with the outer wall, `inner` only shows in walk and CCTV views. */
export function streetConfession(g: THREE.Object3D, north: THREE.Object3D, inner: THREE.Object3D, own: Own) {
  const fm = new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.92 }); own.push(fm, fm.map!); const f = new THREE.Mesh(new THREE.PlaneGeometry(5, 6).rotateX(-Math.PI / 2), fm); f.position.set(16.5, 0.006, 5); f.receiveShadow = true; g.add(f);
  // The block wall is one drawing in two strips, because the upper half hides with the outer wall.
  const strip = (h: number, draw: Parameters<typeof blockWall>[2]) => blockWall(1240, h, draw);
  decal(g, own, strip(236, (c, r) => { tag(c, 'omsim', 130, 90, 76, SPRAY.pink); throwUp(c, r, 'LODI', 340, 130, 130, 260, SPRAY.lime, SPRAY.cyan); tag(c, 'eme lang', 1090, 70, 66, SPRAY.ink); tag(c, 'charot', 900, 160, 70, SPRAY.red); }), 4.82, 0.92, 16.5, 0.5, 2.1, 0, true);
  decal(north, own, strip(436, (c, r) => { throwUp(c, r, 'SPILL', 270, 235, 250, 500, SPRAY.cyan, SPRAY.pink); throwUp(c, r, 'MO NA!', 960, 235, 250, 520, SPRAY.yellow, SPRAY.orange); crown(c, 70, 66, 34, SPRAY.lime); }), 4.82, 1.7, 16.5, 1.82, 2.11, 0, true);
  { const t = neonTex(), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }); own.push(t, m); const n = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.45), m); n.position.set(16.5, 2.44, 2.16); north.add(n); }
  decal(inner, own, blockWall(1100, 500, (c, r) => { throwUp(c, r, 'IYAK NOW', 550, 160, 190, 980, SPRAY.pink, SPRAY.red); throwUp(c, r, 'TAWA LATER', 550, 350, 180, 1000, SPRAY.lime, SPRAY.cyan); }), 4.6, 2.1, 14.1, 1.4, 5, Math.PI / 2, true);
  decal(inner, own, board('Rules dito, ante', ['1. Bawal plastic.', '2. Chismis muna bago drama.', '3. Pa-victim? Magdala ng resibo.', '4. Libre ang iyak, tissue bayad.', '5. Pikon talo. Laging talo.']), 2.3, 1.7, 18.89, 1.55, 4.3, -Math.PI / 2, true);
  decal(inner, own, clear(420, 420, (c, r) => { throwUp(c, r, 'BAWAL', 210, 130, 130, 390, SPRAY.red, SPRAY.orange); throwUp(c, r, 'PLASTIC', 210, 280, 120, 400, SPRAY.yellow, SPRAY.pink); }), 1.5, 1.5, 18.89, 1.5, 6.6, -Math.PI / 2);
  // Props hug the walls and the throne, clear of the path from the door.
  const k = new Kit(); const crate = (x: number, y: number, z: number, col: string) => { k.box(0.42, 0.05, 0.34, col, { x, y, z }); for (const s of [-1, 1]) { k.box(0.42, 0.26, 0.03, col, { x, y, z: z + s * 0.155 }); k.box(0.03, 0.26, 0.34, col, { x: x + s * 0.195, y, z }); k.box(0.16, 0.06, 0.035, shade(col, -0.25), { x, y: y + 0.16, z: z + s * 0.157 }); } k.box(0.38, 0.02, 0.3, shade(col, -0.18), { x, y: y + 0.24, z }); };
  crate(18.55, 0, 2.45, SPRAY.red); crate(18.55, 0.27, 2.45, SPRAY.yellow); crate(17.35, 0, 4.2, '#2f6fe0');
  // Boombox on the stack, tissue on the side crate, and a bucket for the tears.
  k.box(0.52, 0.28, 0.17, '#26252c', { x: 18.55, y: 0.54, z: 2.45 }, 'gloss'); for (const s of [-1, 1]) { k.cyl(0.095, 0.095, 0.02, SPRAY.pink, { x: 18.55 + s * 0.15, y: 0.67, z: 2.535, rx: Math.PI / 2 }, 'gloss', 20); k.cyl(0.06, 0.06, 0.025, '#111', { x: 18.55 + s * 0.15, y: 0.67, z: 2.54, rx: Math.PI / 2 }, 'gloss', 16); } k.box(0.4, 0.025, 0.03, '#c9ccd2', { x: 18.55, y: 0.88, z: 2.45 }, 'metal'); for (const s of [-1, 1]) k.box(0.025, 0.08, 0.03, '#c9ccd2', { x: 18.55 + s * 0.19, y: 0.81, z: 2.45 }, 'metal');
  k.cyl(0.065, 0.065, 0.12, '#ffffff', { x: 17.3, y: 0.26, z: 4.2 }, 'fabric', 18); k.cyl(0.022, 0.022, 0.125, '#a87a48', { x: 17.3, y: 0.26, z: 4.2 });
  k.cyl(0.14, 0.18, 0.3, '#1f8fe6', { x: 15.6, z: 4.9 }, 'gloss', 22); k.cyl(0.165, 0.165, 0.012, '#8fe0ff', { x: 15.6, y: 0.295, z: 4.9 }, 'gloss', 22); k.add(new THREE.TorusGeometry(0.18, 0.012, 6, 24), '#f5f5f5', { x: 15.6, y: 0.3, z: 4.9, rx: Math.PI / 2 });
  // Cone, spray cans and a string of bulbs.
  k.box(0.34, 0.03, 0.34, '#22212a', { x: 14.45, z: 2.5 }); k.cyl(0.13, 0.03, 0.5, '#ff6a1a', { x: 14.45, y: 0.03, z: 2.5 }); k.cyl(0.095, 0.067, 0.12, '#ffffff', { x: 14.45, y: 0.24, z: 2.5 });
  [SPRAY.lime, SPRAY.pink, SPRAY.cyan].forEach((q, i) => { k.cyl(0.035, 0.035, 0.16, q, { x: 14.8 + i * 0.12, z: 2.36 + (i % 2) * 0.09 }, 'gloss'); k.cyl(0.018, 0.018, 0.035, '#fff', { x: 14.8 + i * 0.12, y: 0.16, z: 2.36 + (i % 2) * 0.09 }); }); g.add(k.build());
  const b = new Kit(); for (let i = 0; i < 13; i++) { const x = 14.3 + i * 0.367, y = 2.66 - Math.sin(((i % 4) / 4) * Math.PI) * 0.1; b.ball(0.045, [SPRAY.yellow, SPRAY.pink, SPRAY.cyan, SPRAY.lime][i % 4], { x, y, z: 2.2 }, 'glow', 10); } north.add(b.build(false));
  decal(g, own, clear(256, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(8, 14, 240, 100); c.fillStyle = SPRAY.ink; c.font = G(84); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LUHA', 128, 68, 220); }), 0.25, 0.125, 15.6, 0.17, 5.085);
}
