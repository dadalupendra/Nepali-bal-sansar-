# 60-game catalogue: status and continuation

Stage IDs (`subject-level`, e.g. `math-1`) are stable and used by saved progress
(`bal-sansar-game-results-v1`). Never rename or renumber them.

## Architecture

- `game-kit.js` — shared helpers (buttons, keypad, sound, speech) and the module registry
  (`BalGameKit.modes()`, `meta(mode)`, `moduleFor(mode)`).
- One module per subject, each exporting `MODES`, `META` and `run(mode, ctx)`:
  `math-games.js`, `english-games.js`, `nepali-games.js`, `science-games.js`,
  `life-games.js`, `logic-games.js`.
- `arcade-modes.js` maps each subject's ten stage levels to its ten game ids (`MAP`) and dispatches to the owning module.
- `games.js` builds card names and colours from `META`; `arcade-art.js` draws thumbnails from `META.scene`.
- `game-kit.css` styles the game boards and keypad; `sw.js` caches every game file.

## Status (all 60 games are wired into the catalogue)

| Subject | Games (stage id: game) |
|---|---|
| Math | math-1 Number Adventure · math-2 Addition Island · math-3 Subtraction Mountain · math-4 Multiplication Race · math-5 Division Challenge · math-6 Fraction Pizza · math-7 Shopping Money Game · math-8 Geometry Puzzle · math-9 Math Maze · math-10 Math Treasure Hunt |
| English | en-abc ABC Adventure · en-word-builder · en-picture-match · en-spelling-bee · en-sentence-puzzle · en-listening · en-alphabet-tracing · en-vocab-memory · en-reading · en-word-catch |
| Nepali | ne-alphabet · ne-tracing · ne-word-builder · ne-picture-vocab · ne-sentence · ne-spelling · ne-word-match · ne-story · ne-reading · ne-listening |
| Science | sci-body · sci-solar · sci-animals · sci-plants · sci-water · sci-weather · sci-food · sci-living · sci-environment · sci-experiment |
| Daily Life | life-teeth · life-eating · life-handwash · life-road · life-school · life-routine · life-habits · life-phone · life-home · life-shopping |
| Logic & Coding | logic-robot · logic-maze · logic-pattern · logic-memory · logic-puzzle · logic-blocks · logic-traffic · logic-building · logic-treasure · logic-problem |

Test coverage (run by `npm test`): `tests/math-games.cjs`, `english-games.cjs`, `nepali-games.cjs`,
`science-games.cjs`, `life-games.cjs`, `logic-games.cjs` play each game through its controls
(buttons, keypad, pointer, arrow keys) to a win at difficulty levels 1 and 10, check wrong-action
feedback and restart. `tests/arcade-smoke.cjs` mounts all 60 stages; `tests/games-ui.cjs` checks the
single Games page, 60 cards and win-to-unlock progression.

## Difficulty and grades (in progress)

- `BalGameKit.ramp(level, lo, hi)` gives ten distinct steps from `lo` (level 1) to `hi` (level 10).
- `BalGameKit.LEVEL_GRADES` labels levels 1–10 as Pre-K … Grade 8 for display. This ladder is a design
  assumption, not verified against any official curriculum.
- **Math (10 games) uses `ramp`** for sizes, time limits, number ranges and maze/treasure grids.
  `tests/math-games.cjs` checks that prompt numbers grow from level 1 to level 10 for every math game.
- The other 50 games still use the old three bands (levels 1–3, 4–7, 8–10). Convert them to `ramp`
  one subject at a time, with the same growth test.
- `scripts/browser-check.cjs` drives the Games page in headless Chromium (desktop and phone-sized viewports).
  It needs system libraries (libnss3, libnspr4, libasound2) that were missing in the last session, so it has
  not been run successfully yet.

## Known limits (not yet done)

- **Level model:** each game is one catalogue stage, so its difficulty follows the stage level (1–10)
  inside its subject. The spec asked for ten levels *inside* each game (600 levels in total). That
  needs a product decision; it is not implemented.
- Mid-difficulty levels (2–9) are mounted by the smoke test but not played to a win by a test.
- Not verified on real phones, with real audio, or with a screen reader. Tests use a DOM shim.
- Nepali and English wording has not been reviewed by a native speaker.
- Some mechanics overlap in spirit: en-vocab-memory and logic-memory are memory matching; sci-living is a tap-the-set game close to math-count.
- Subject data is small (e.g. 12 Nepali words, 18 English words).
- Dead code left behind: the old mechanic functions in `arcade-modes.js` (gameWord, gameMemory, gameTyping, gameSentence, gameCatch, gameNumberline, gameRunner, gameMaze, gameCoding, gameSorting) and unused entries in `games.js` (`gameNames`, `artColors`) and `arcade-art.js` (old `thumb` scenes). Delete them in a cleanup commit.

## Adding a game later

1. Edit the subject module's `MODES`, `META` and `run` (keep stage ids in `arcade-modes.js` `MAP`).
2. Update the counts in `tests/quality.cjs` and the test for that subject.
3. Run `npm test`.
