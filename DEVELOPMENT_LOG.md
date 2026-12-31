# Development log

## 2026-12-31
- Yah speaks: five recorded lines (`public/voice`, `src/data/voice.ts`, `speak()` in `src/ui/audio.ts`) for season start, Ligtas Challenge, nomination, pass and fail, with a "Boses ni Yah" volume in Settings. Voice made with ElevenLabs (Roger).
- Replaced the wall signs that echoed the old poster with ten original geng geng signs.
- Replaced the supplied lettering poster with three original posters drawn in code (`src/render/pinoy.ts`) and removed its image file.
- Playable games (`src/games/engines.ts`, `catalog.ts`): 13 canvas games plus quizzes, one themed game for each weekly task and challenge, with practice under Show > Mga laro. The 3D house stops drawing while a game is on.
- Stakes: pass mark 60%. Failing the Ligtas Challenge means no immunity; failing the weekly-task average fails the task for the house; both, and a failed team game on a losing team, raise the player's chance of nomination. The weekly task is now judged before Nomination Night.
- `tests/games.test.ts` proves each game can be passed and is failed by doing nothing, and checks the stakes and the random draw.
- Confession Room street makeover (`src/render/confession.ts`): graffiti block walls, asphalt, tire-and-monobloc throne, props; a street layer of confession lines, `yah.<topic>` comebacks and topic stickers.
- Walk view hides a housemate standing on the camera, so their head no longer blocks the screen.
- Phone walking pad moved to the left thumb; the player picture sits on the right in Walk view.
- New phone layout (`src/ui/Phone.tsx`): the whole house fills the screen, with a thin top line, four bottom buttons and pop-up sheets.
- Renamed to Crib ni Yah! (previously KALAT HOUSE, Housemates PH). The announcer is now Yah.
- Street look: `render/graffiti.ts`, `render/pinoy.ts`, street-style UI layer in `styles.css`.
- Added `dialogue/genggeng.ts`.
- Fixed: overlapping conversations split into fragments in the chat log; tree hiding the basketball hoop; mobile top bar, radar and hint overlaps; quick talk bar covering the player card.
- `tests/rules.test.ts` now clears the violation record first, so naturally occurring violations do not affect it.
- Added 12 original scene themes, a Soundtrack list in Settings, and `tests/music.test.ts`. Sound now unlocks on phones and pauses when the game is hidden.
- Added home-screen icons, a web manifest and `.github/workflows/pages.yml` (publishes the game on each push to `main`).
- Removed the development-only inspection helper.

## Earlier
- Simulation, dialogue, show, Rulebook, contemporary house, camera systems, saves and UI.
