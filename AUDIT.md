# AUDIT — Nepali Bal Sansar (Step 1, before the Unity plan)

Date: 2026-12-11 · Branch: `feature/unity-3d-games` (from `main` @ 1efbf0d)

## 1. Current stack (what is actually in the repo)
- **Plain HTML / CSS / JavaScript**, no build step, no React/Next/Vite. `AGENTS.md` forbids migrating to a framework without approval.
- Hosting: GitHub Pages, from this repository. Offline: `sw.js` service worker + `manifest.webmanifest` (cache version bumped by hand).
- Tests: Node scripts in `tests/*.cjs`, run by `npm test` (all pass on this branch). `scripts/browser-check.cjs` drives Chromium through CDP.
- Persistence: `localStorage` only (`bal-sansar-progress`, `nepali-bal-unlocked`, `nepali-bal-mission-wins`, `bal-sansar-language`, game progress via `game-progress.js`). No backend, no accounts.
- Games are DOM/CSS mini-games (`english-games.js`, `nepali-games.js`, `math-games.js`, `science-games.js`, `life-games.js`, `logic-games.js`), with the catalogue in `game-catalog.js`, stage data in `practice-bank.js`, and thumbnails drawn as SVG in `arcade-art.js`.
- Separate 3D pieces (Three.js, loaded on demand): `math-adventure-3d.html`, `3d-world.html`, `world3d.js`, `life-demo-3d.js` (animated "Daily Life" stories).
- Other pages: `index.html`, `games.html`, `english.html`, `life.html`, `homework.html`, `resources.html`, `parent.html` (math gate, not authentication), `smart-scan.html` (paper scan helper).

## 2. Existing games
- **60 game stages** = 6 subjects × 10 levels (`practice-bank.js`): English, Nepali, Math, Science, Daily Life, Logic & Coding.
- **12 mechanics** shared across levels (`arcade-modes.js`): letter tiles, matching, typing, sentence ordering, falling words, number-line frog, fraction pizza, coin prices, lane runner, grid maze, robot commands, sorting.
- Named in the plan and present here: Letter Tracing (Nepali `ne-tracing`, English `en-alphabet-tracing`), Subtraction Mountain (`math-crossout`), Hand Washing (`life-handwash`), Pattern Recognition (Logic). Not yet present as 3D: all of them.
- Not present yet: Unity project, Unity WebGL builds, Unity bridge, game-ci workflow, offline "download all games" button, CREDITS.md, DECISIONS.md, GameConfig/template scene.

## 3. Bugs found
| # | Where | Finding | Status |
|---|-------|---------|--------|
| B1 | `arcade-art.js` | Thumbnail label came from the module constant (`CROSS OUT AND COUNT`) while the card title is `Subtraction Mountain`, so picture and title disagreed. | **Fixed**: the picture now uses the stage's `nameEn` (same data source as the card). |
| B2 | `arcade-art.js` | Banner title on the thumbnail was unbounded and could run under the `LEVEL n` badge; long names were cut. | **Fixed**: width-limited with `textLength`; title capped at 40 characters. |
| B3 | `arcade.css` | Card titles could overflow without wrapping. | **Fixed (CSS guard)**: `overflow-wrap:anywhere` and `overflow:hidden` on the art block. **Not visually verified** (see §5). |
| B4 | `games.js` | "Play <subject> Level N" was built from the full subject list, so it ignored the active filters and could offer a game that is not shown. | **Fixed**: the button picks from the filtered results; with no match it is disabled and says so. |
| B5 | `practice-bank.js` `THEMES` | English + Himalaya + Ages 4–6 shows **0 games**. Ages 4–6 are levels 1–3 (jungle, treasure, food); the English Himalaya level is level 6, which is age 7+. Theme × age combinations are sparse because each age band has only 3–4 levels, while there are 6 themes. | **Fixed**: three original standalone English games for Himalaya, ages 4–6 (Yeti Sound Safari, Rhyming Balloons, Sight Word Pop) now match this filter. Theme × age combinations for the 10-level chain remain sparse by design; the empty state explains it. |
| B6 | `games.js` pagination | The reported "4 games · page 1 of 1" does not occur in this code: pagination already exists (`PAGE_SIZE` 12, prev/next and page numbers). | **Not reproduced in code**. Browser reproduction was not possible (see §5). |

## 4. Missing features compared with the plan
- Unity 2022.3 LTS/URP/WebGL project and shared package (`/unity`): **not started**. Unity is not installed on this machine, so no Unity build or test can be produced here.
- React/Next/Vite shell: **not applicable**; the repo uses a static shell by design (`AGENTS.md`).
- Offline "Download for offline play" for all games, with a progress indicator: **missing**.
- Parent report (printable), PIN lock for the parent area (a math gate exists, which is not authentication), homework assignment per game: partial/missing.
- Accessibility targets (≥64 px taps, dark/light mode check, colour-blind palette): not audited on this branch.

## 5. Verification limits
- `npm test`: passes (exit 0) on the changed branch.
- Node check of the thumbnail output: picture label/title and long-title fitting confirmed.
- **Headless Chromium could not run here**: the cached browser (`~/.cache/ms-playwright`) needs `libnspr4`, `libnss3`, `libasound`, which are not installed and cannot be installed without root. So card layout at 360/768/1366/1920 px, dark/light mode, and the B6 pagination claim are **not verified**.
