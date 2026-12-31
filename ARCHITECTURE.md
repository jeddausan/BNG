# Architecture

React + TypeScript + Three.js + Zustand + IndexedDB. The simulation is plain TypeScript with no DOM access, so it runs in tests.

| Folder | Job |
| --- | --- |
| `src/data` | Cast, house layout, challenges, rules, CCTV feeds, brand text |
| `src/sim` | `tick(state, dt)` in `engine.ts`: needs, utility AI, navigation, relationships, show, rules, audience |
| `src/dialogue` | Contextual line bank, geng geng pack, confessions, template engine |
| `src/persistence` | Save slots, autosave, migration, repair |
| `src/render` | 3D house, characters, graffiti, screens, cameras |
| `src/store` | Zustand store linking the simulation and the UI |
| `src/games` | Playable games as plain objects (no DOM), and which task or challenge uses each |
| `src/ui` | Screens, HUD, panels, minigames, audio |

- One simulation minute is one real second at 1x. AI decides at intervals, not per frame.
- Randomness is seeded and stored in the save. Changing dialogue or layout changes what a seed produces, so tests should wait for a condition, not a moment.
- The UI changes the game only through `src/sim/commands.ts`.
- Music: `data/music.ts` holds the 12 themes as notes, `sim/scene.ts` picks the scene, `ui/synth.ts` plays the instruments, `ui/audio.ts` schedules and crossfades. No audio files.
- Units are metres; x runs west to east, z north to south.
- The style id `kalat` and database name `kalat-house` keep the first working title so old saves load.
