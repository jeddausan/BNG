# Character models

The housemates on screen are procedural stand-ins, not final character art. To replace one:

1. Export a GLB from Blender (metres, Y up, facing +Z, feet at the origin). It is scaled to the housemate's height.
2. Put it in this folder and list it in `manifest.json` by housemate id: `{ "mika": "mika.glb" }`.
3. Name the animation clips (case-insensitive): Idle, Walk, Run, Sit, Eat, Sleep, Cook, Clean, Dance, Exercise, Talk, Laugh, Cry, Argue, Hug. A missing clip falls back to Idle.

If a file fails to load, the game keeps the procedural character. Ids are in `src/data/cast.ts`; the loader is `src/render/glbActor.ts`.
No authored GLB has been tested yet, because none was supplied.
