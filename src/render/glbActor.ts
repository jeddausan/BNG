import * as THREE from 'three';
import type { Anim } from '../sim/types';

/**
 * Drop-in replacement point for authored characters. List files in public/models/manifest.json as
 * { "mika": "mika.glb" }. Clip names are documented in public/models/README.md.
 */
export const CLIPS: Record<string, string> = { stand: 'Idle', walk: 'Walk', run: 'Run', sit: 'Sit', eat: 'Eat', sleep: 'Sleep', lounge: 'Sleep', cook: 'Cook', washdish: 'Clean', wash: 'Clean', clean: 'Clean', water: 'Clean', dance: 'Dance', sing: 'Dance', celebrate: 'Dance', punch: 'Exercise', lift: 'Exercise', benchpress: 'Exercise', stretch: 'Exercise', plank: 'Exercise', swim: 'Exercise', game: 'Sit', talk: 'Talk', whisper: 'Talk', flirt: 'Talk', shrug: 'Talk', listen: 'Idle', laugh: 'Laugh', cry: 'Cry', argue: 'Argue', hug: 'Hug' };
let manifest: Promise<Record<string, string>> | null = null;
const getManifest = () => (manifest ??= fetch('./models/manifest.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));

export class GlbActor {
  root: THREE.Object3D; private mixer: THREE.AnimationMixer; private clips: Map<string, THREE.AnimationAction>; private cur = '';
  constructor(scene: THREE.Object3D, clips: THREE.AnimationClip[], height: number) {
    this.root = scene; const box = new THREE.Box3().setFromObject(scene), h = box.max.y - box.min.y; if (h > 0) scene.scale.multiplyScalar(height / h); scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    this.mixer = new THREE.AnimationMixer(scene); this.clips = new Map(clips.map((c) => [c.name.toLowerCase(), this.mixer.clipAction(c)]));
  }
  update(dt: number, base: string, layer: Anim | null) { const want = (CLIPS[layer && base !== 'sit' ? layer : base] ?? 'Idle').toLowerCase(), name = this.clips.has(want) ? want : 'idle'; if (name !== this.cur) { const a = this.clips.get(name), b = this.clips.get(this.cur); a?.reset().fadeIn(0.25).play(); b?.fadeOut(0.25); this.cur = name; } this.mixer.update(dt); }
}
export async function loadActor(id: string, height: number): Promise<GlbActor | null> {
  const f = ((await getManifest()) as Record<string, string>)[id]; if (!f) return null;
  try { const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js'); const g = await new GLTFLoader().loadAsync(`./models/${f}`); return new GlbActor(g.scene, g.animations, height); } catch (e) { console.warn(`Hindi ma-load ang modelong ${f}; gagamitin ang procedural na karakter.`, e); return null; }
}
