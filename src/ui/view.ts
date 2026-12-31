import type { World } from '../render/world';
/** Shared handle to the live 3D world, kept apart so the UI bundle does not pull in Three.js. `hold` freezes drawing while a game is on, so phones can spend everything on the game. */
export const view: { world: World | null; hold: boolean } = { world: null, hold: false };
