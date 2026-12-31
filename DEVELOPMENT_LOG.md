# Development log

## 2026-12-31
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
