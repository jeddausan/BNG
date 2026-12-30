import type { World } from '../render/world';
/** Shared handle to the live 3D world, kept apart so the UI bundle does not pull in Three.js. */
export const view: { world: World | null } = { world: null };
