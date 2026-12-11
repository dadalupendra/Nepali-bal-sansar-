# FEATURES.md — inventory across all branches

Snapshot: 2026-12-11. Read-only survey. No branch was switched, reset or changed in the main folder.

Branch names: `main` = `origin/main` (both at 1efbf0d). "unity" = `feature/unity-3d-games` (this file's branch, pushed as PR #8, draft). "smart-scan" = `feature/smart-scan-complete`.

## 1. Branch inventory

Counts are commits ahead/behind local `main` (`git rev-list --left-right --count main...<branch>`; behind first, ahead second).

| Branch | Last commit | Behind / ahead of main | Pushed? | Notes |
|---|---|---|---|---|
| `main` | 1efbf0d 2026-12-07 Link Math Adventure 3D from home… (v47) | 0 / 0 | yes | Base product. |
| `feature/unity-3d-games` | aeea8ce 2026-12-11 headless screenshots for 3D Hand Washing and Pattern | 0 / 17 | yes (PR #8, draft) | Current branch of the Unity worktree. Clean. |
| `feature/smart-scan-complete` | fb5b703 2026-12-09 Smart Scan: six-language answers, page-aware splitting | 0 / 6 | **no** (local only) | Main folder is checked out on it, **with uncommitted work** (see §3). |
| `feature/smart-scan-offline` | 3a542d2 2026-12-09 Record the browser regression result (42/42) | 0 / 5 | **no** | Ancestor of smart-scan-complete (subset). |
| `feature/smart-scan-solver` | fb5b703 (same tip as smart-scan-complete) | 0 / 6 | **no** | Alias of smart-scan-complete. |
| `feature/class2-exam-practice` | 6985d69 2026-12-09 M1: Class 2 exam practice engine | 0 / 1 | yes | Engine + tests; no UI. |
| `feature/unity-nepali-bal-sansar-3d` | c562ed9 2026-12-09 M0: scaffold project folders and art bible | 0 / 2 | **partly** (90fd18f pushed; c562ed9 local only) | Pushed commit 90fd18f deletes the whole game suite (see §5). |
| `feature/unity-nepali-bal-sansar-3d-clean` | dbc2e5d 2026-12-09 M0: scaffold (same content) | 0 / 1 | **no** (remote is at main) | Folders, `.gitkeep`, ART_BIBLE, a Reference copy of math-adventure-3d.html. No code. |
| `origin/feature/new-3d-game-suite` | 90fd18f 2026-12-07 Replace old game hub with single 3D learning suite | 0 / 1 | yes | **Deletes** the game suite (≈7,960 lines removed). Do not merge. |
| `origin/chore/browser-check-remote` | 2a66108 2026-12-03 browser check targets published site | 27 / 0 | yes | Already in main. |
| `origin/feature/60-games-math-batch` | 0ddb603 2026-12-03 CI runs level distinctness gate; PWA v26 | 28 / 0 | yes | Already in main. |
| `origin/feature/games-ui-improvement` | 0e6ec34 2026-12-07 single-file 3D math adventure | 4 / 0 | yes | Already in main. |
| `origin/feature/remove-auth` | 4cd6a50 2026-12-03 remove login gate | 24 / 0 | yes | Already in main. |
| `origin/fix/resources-page` | c0c0aa1 2026-12-03 Fix Resources page | 22 / 0 | yes | Already in main. |
| `origin/feature/unity-nepali-bal-sansar-3d-clean` | 1efbf0d (= main) | 0 / 0 | yes | Remote tip is main; local `-clean` has the unpushed M0 commit. |

Working trees:

- **Unity worktree** (`/home/upend/Nepali-bal-sansar-unity`, branch `feature/unity-3d-games`): clean (`git status` empty).
- **Main folder** (`/home/upend/Nepali-bal-sansar-`, branch `feature/smart-scan-complete`): **uncommitted changes**, 9 modified files (`package.json`, `scripts/smart-scan-browser-test.cjs`, `smart-scan.css`, `smart-scan.html`, `smart-scan.js`, `smart-solve.js`, `sw.js`, `tests/smart-scan-features.cjs`, `tests/smart-solve.cjs`) and 9 untracked files (`scripts/make-test-pdf.cjs`, `scripts/smart-preprocess-ocr-test.cjs`, `scripts/smart-scan-perf-test.cjs`, `smart-preprocess.js`, `smart-ui-i18n.js`, `tests/smart-duplicates.cjs`, `tests/smart-ocr-policy.cjs`, `tests/smart-preprocess.cjs`, `tests/smart-ui.cjs`). This work is in no commit and no remote.

## 2. Feature table

Status key: **Main** = in main; **Unity** = only on unity; **Smart** = only on smart-scan; **Class2** = only on class2; **Uncommitted** = only in the main folder's working tree. "Visible" = a menu link, button or card reaches it. "Offline" = listed in the service-worker precache (`sw.js` APP_FILES) on the branch where the feature lives; runtime-cached means cached on first fetch.

| Feature | Files | Branch(es) | Status | Visible in UI? | Offline | Tests |
|---|---|---|---|---|---|---|
| **Games (2D, main)** | | | | | | |
| English games (10 mechanics × 10 levels) | `english-games.js` | main, unity | Main | Yes: games.html (English filter) | Yes | `english-games.cjs`, `english-game-variety.cjs` |
| Nepali games (10 mechanics) | `nepali-games.js` | main, unity | Main | Yes: games.html | Yes | `nepali-games.cjs`, `nepali-game-variety.cjs` |
| Math games (9 modes + 2D fallback) | `math-games.js` | main, unity | Main | Yes: games.html | Yes | `math-games.cjs`, `math-game-variety.cjs` |
| Science games (10) | `science-games.js` | main, unity | Main | Yes: games.html | Yes | `science-games.cjs` (flaky, Issue #9), `science-game-variety.cjs` |
| Daily Life games (9 modes + 2D Hand Washing fallback) | `life-games.js` | main, unity | Main | Yes: games.html | Yes | `life-games.cjs`, `life-game-variety.cjs` |
| Logic & Coding games (9 modes + 2D Pattern fallback) | `logic-games.js` | main, unity | Main | Yes: games.html | Yes | `logic-games.cjs`, `logic-game-variety.cjs` |
| Practice bank: 60 chain stages (6 subjects × 10 levels) | `practice-bank.js`, `arcade-modes.js` | main, unity | Main | Yes: games.html | Yes | `level-progression.cjs`, `level-distinct.cjs`, `quality.cjs` |
| Unlock chain and progress | `game-progress.js`, `games.js` | main, unity | Main | Yes: progress bars, "Play Level" button | Yes | `game-progress.cjs`, `games-ui.cjs`, `level-progression.cjs` |
| Stars and best time per game | `game-progress.js` (`mergeResult`) | unity | Unity (main stores won/level only) | Yes on unity: progress shows stars | Yes | `game-progress.cjs` |
| **Games (3D and bonus, unity)** | | | | | | |
| 3D Letter Tracing, English A–Z (bonus) | `letter-tracing-3d.js`, `three-kit.js`, `vendor/three/*` | unity | Unity | Yes on unity: bonus card in games.html | Yes (precached) | `letter-tracing-3d.cjs`, `letter-tracing-3d-backend.cjs` |
| 3D Letter Tracing, Nepali अ–ज्ञ (bonus) | `nepali-strokes.js`, `letter-tracing-3d.js` | unity | Unity; hand-authored strokes, needs teacher review | Yes on unity | Yes | `letter-tracing-3d.cjs` |
| Subtraction Mountain 3D (math level 3) | `cross-out-3d.js` | unity (2D version: main) | Unity | Yes on unity | Yes | `cross-out-3d.cjs` |
| Hand Washing 3D (Daily Life level 3) | `life-handwash-3d.js` | unity (2D: main) | Unity | Yes on unity | Yes | `handwash-3d.cjs` |
| Pattern Recognition 3D (Logic level 3) | `logic-pattern-3d.js` | unity (2D: main) | Unity | Yes on unity | Yes | `pattern-3d.cjs` |
| Himalaya English bonus games (3, ages 4–6) | `english-himalaya-games.js` | unity | Unity | Yes on unity (bonus cards) | Yes | `english-himalaya-games.cjs` |
| Nepali 2D tracing (8 letters) | `nepali-games.js` (`TRACE_STROKES`) | main, unity | Main | Yes: games.html | Yes | `nepali-games.cjs` |
| **Navigation, filters and language** | | | | | | |
| Filters: subject tabs, grade, age, theme | `games.html`, `games.js`, `game-catalog.js` | main, unity | Main | Yes | Yes | `age-filter.cjs`, `theme-filter.cjs`, `games-ui.cjs` |
| Search, sort (level, A–Z, unfinished first), pagination (12/page) | `games.html`, `games.js`, `game-catalog.js` | main, unity | Main | Yes | Yes | `games-ui.cjs`, `card-design.cjs` |
| Language switch EN / NE | `i18n.js`, `games.js` (`#game-lang`), `index.html` (`#language-select`), localStorage `bal-sansar-language` | main, unity | Main | Yes: games and home | Yes | `smoke.cjs`, `quality.cjs` |
| Sound on/off and sound effects | `game-kit.js` (`sfx`, `setSound`), `games.html` (`#sound-toggle`) | main, unity | Main | Yes: "Sound on" button | Yes | `sound-settings.cjs`, `feedback-motion.cjs` |
| Voice narration (speech synthesis, no network) | `game-kit.js` (`speak`), `life-demo.js` | main, unity | Main | Yes: life.html narration | Yes | `life-demo.cjs` |
| Voice input (speech recognition) | none | none | **Not built** | No | n/a | n/a |
| **Profiles, parent and screen time** | | | | | | |
| Player profiles (child name; results stored per child id, default `local`) | `games.js` (`childKey`), `parent.js`, `parent-core.js` | main, unity | Main | Yes: Parent page → Children | Yes | `quality.cjs` (no dedicated profile test) |
| Parent Center: children, screen-time rules, homework book, install, delete data | `parent.html`, `parent.js`, `parent-core.js` | main, unity | Main | Yes: "Parent" nav link | Yes | `quality.cjs` |
| Screen-time guard (local overlay; not OS-level) | `parent-guard.js` | main, unity | Main | Enforced in pages that load it (games, home, English, Daily Life, homework, resources, 3D World) | Yes | none dedicated |
| Homework page (daily homework from the bank) | `homework.html`, `homework.js` | main, unity | Main | Yes: "Homework" nav link | Yes | none dedicated |
| Resources page (lesson plans, worksheets, games, activities) | `resources.html`, `resources.js`, `resources.css` | main, unity | Main | Yes: "Resources" nav link | Yes | `browser-check.cjs` only (not in `npm test`) |
| Backup export/restore, feedback, error log | `app-ops.js` | main, unity | Main | Yes: panel in the home-page parent box | Yes | `quality.cjs` |
| **Home, English and 3D pages** | | | | | | |
| Home page: handwriting tracing, letter missions, 3D rewards | `index.html`, `experience.js`, `experience.css` | main, unity | Main | Yes: home | Yes | `smoke.cjs`, `quality.cjs` |
| English learning page (ABCD, word meanings, quiz, tips) | `english.html` (inline script) | main, unity | Main | Yes: "ABCD" nav link | Yes | `smoke.cjs` |
| Daily Life 3D story cinema | `life.html`, `life.js`, `life-demo.js`, `life-demo-3d.js`, `life-demo-data.js` | main, unity | Main; Three.js from CDN (importmap) | Yes: "Daily Life" nav link | **No** for the 3D part (CDN, not cached) | `life-demo.cjs` |
| Daily Life 3D objects | `life.js`, `procedural-objects.js` | unity | Built in code for the 35 picture objects; no model files, no network | Yes, offline | n/a | `tests/procedural-objects.cjs` |
| 3D World: A–Z objects | `3d-world.html`, `world3d.js`, `procedural-objects.js` | main (GLB, broken), unity | Built in code for the 26 letters; Three.js vendored locally | Yes | Yes (offline) | `tests/procedural-objects.cjs`, `links.cjs` |
| Math Adventure 3D (single-file game) | `math-adventure-3d.html` | main, unity | Main; **not in precache**; Three.js from unpkg | Yes: link from home | **No** | none |
| **Install and offline** | | | | | | |
| Install as app (PWA) | `install-ui.js`, `install-ui.css`, `manifest.webmanifest`, `icon.svg` | main, unity | Main | Yes: "Install App" button | Yes | `quality.cjs` |
| Service worker, offline cache | `sw.js` | main (v47), unity (v54) | Main; unity adds the 3D files and vendor Three.js | n/a | n/a | `offline-cache.cjs` (unity only) |
| Analytics / telemetry | none found | none | Not present (no network calls) | n/a | n/a | n/a |
| **Smart Scan (paper → answers)** | | | | | | |
| Smart Scan page: upload image, PDF, live camera capture | `smart-scan.html`, `smart-scan.js`, `smart-scan.css` | smart | **Smart, local only**; plus uncommitted edits in main folder | No on main (nav links only on smart-scan branch) | HTML/JS precached; camera needs permission | `smart-scan-features.cjs`, `smart-answer-languages.cjs` |
| OCR (Tesseract; Nepali, Hindi, English, others) | `smart-ocr-core.js`, `assets/ocr/*` (≈42 MiB with PDF and WebLLM) | smart | Smart, local only | No on main | **Runtime-cached** on first use (assets not in precache) | `scripts/smart-scan-ocr-test.cjs`; uncommitted `tests/smart-ocr-policy.cjs` |
| Preprocessing and page-aware paper splitting | `smart-preprocess.js` (uncommitted), `smart-scan.js` | smart (main folder WIP) | **Uncommitted** | No on main | Not in precache (uncommitted) | uncommitted `tests/smart-preprocess.cjs`, `scripts/smart-preprocess-ocr-test.cjs` |
| Crop editor (drag, zoom, rotate) | `smart-crop.js` | smart | Smart, local only | No on main | Precached | (smart-scan tests) |
| Answer solver (exact answers only; six languages) | `smart-solve.js` | smart | Smart, local only | No on main | Precached | `smart-solve.cjs`, `smart-answer-languages.cjs` |
| Duplicate-question handling; UI i18n | `smart-solve.js`, `smart-ui-i18n.js` (uncommitted) | smart (WIP) | **Uncommitted** (i18n); duplicates committed | No on main | Not in precache (uncommitted file) | uncommitted `tests/smart-duplicates.cjs`, `tests/smart-ui.cjs` |
| Optional AI helper (WebLLM, WebGPU only; model from Hugging Face on demand) | `smart-ai.js`, `assets/webllm/*` | smart | Smart, local only; needs WebGPU and a model download | No on main | Runtime-cached assets; model is a network download | none dedicated |
| Smart Scan performance test | `scripts/smart-scan-perf-test.cjs` | smart (WIP) | **Uncommitted** | No | n/a | script only |
| **Exam practice (Class 2)** | | | | | | |
| Class 2 exam pattern engine and content bank | `exam-pattern.js`, `exam-class2-data.js`, `docs/EXAM_PATTERN.md` | class2 | Class2, pushed; engine only | **No UI** | Not in precache | `tests/exam-pattern.cjs` |

Test files: `tests/` on unity has about 35 entries; the `npm test` chain on main names 26 test files. The smart-scan branch's `npm test` adds its three smart tests; the class-2 branch's `npm test` adds `exam-pattern.cjs`.
| Diagram Book: all 12 tenses, grade 1–3 noun, verb, singular/plural (16 JSON pages) | `diagram-book.html`, `diagram-book.js`, `diagram-book.css`, `data/diagram-book/*.json`; entry cards in `index.html` and `games.html` | unity | One renderer for JSON pages: meaning, formula (helper, V1/V2/V3/V-ing, s/es, labelled), tappable steps that show and speak the sentence (BalGameKit.speak), examples table, red note, 2–3 question quiz, EN/NE toggle. Tenses use blue (present), orange (past), green (future), each with a text chip. | Yes: 64px cards on Home and Games | Yes (precached v59) | `tests/diagram-book.cjs` |

## 3. Built but not visible

These exist in code but a child or parent cannot reach them from the menus (or cannot use them as shipped).

| Feature | Where it lives | Why it is not usable as shipped |
|---|---|---|
| Smart Scan (all of §2) | `smart-scan` branch and main folder WIP | Not merged; no menu link on main. Local-only branch, unpushed. |
| Class 2 exam practice | `class2` branch | Engine and tests only; no page, no nav entry. |
| 3D games: Letter Tracing, Subtraction Mountain 3D, Hand Washing 3D, Pattern 3D, Himalaya bonus games | `unity` branch | Only on unity. Visible after merging to main. |
| Daily Life 3D objects | `life.js` builds `procedural-objects.js` shapes | Replaced the missing GLB models (unity). The picture fallback still shows if WebGL is unavailable. |
| 3D World objects | `world3d.js` builds `procedural-objects.js` shapes | Replaced the missing GLB models (unity). The viewer and games run offline. |
| Math Adventure 3D | `math-adventure-3d.html` | Linked from home, but not in the precache and loads Three.js from unpkg, so it fails offline. |
| Daily Life 3D and 3D World, offline | `life.html`, `3d-world.html` | Load Three.js from jsDelivr through an importmap. The service worker only caches same-origin requests, so these fail offline. |
| Backup / restore / feedback / error log | `app-ops.js` | Only inside the home page's parent box, not in the Parent Center. |
| Resources page | `resources.html` | Visible, but only `browser-check.cjs` covers it, and that is not in `npm test`. |
| Stars and best time | `game-progress.js` (unity) | Only on unity; main does not store them. |
| Voice narration in Daily Life | `life-demo.js` | Depends on device voices; falls back silently when none are installed. |
| Smart Scan AI helper | `smart-ai.js` | Needs WebGPU and a one-time model download; hidden behind an explicit button. |

Precache gaps found while surveying (not in `sw.js` on the branch where the file lives):

- `math-adventure-3d.html`: not in the precache on main or unity.
- `smart-preprocess.js`, `smart-ui-i18n.js` (main folder, uncommitted): not in any precache.
- `assets/ocr`, `assets/pdf`, `assets/webllm` (smart branch): intentionally runtime-cached, not precached.
- Cross-origin Three.js (`life.html`, `3d-world.html`, `math-adventure-3d.html`): not cached by design of the current fetch handler.

## 4. Risks to fix before merging

- **Smart Scan is not backed up.** `feature/smart-scan-complete` has no remote branch, and `smart-scan-offline` and `smart-scan-solver` are also local only. The main folder holds 18 uncommitted files on top of it. Push or commit before any branch switch or cleanup.
- **Two remote branches delete the game suite** (`origin/feature/new-3d-game-suite`, `origin/feature/unity-nepali-bal-sansar-3d`). They must not be merged.
- **Five remote branches are already in main** (`chore/browser-check-remote`, `60-games-math-batch`, `games-ui-improvement`, `remove-auth`, `fix/resources-page`). They can be deleted after confirmation.
- **GLB models are missing** (Daily Life 3D, 3D World). Either generate and commit them or hide the links.

## 5. Recommended merge order

Tested with `git merge-tree --write-tree` (no branch touched). Results:

- `unity` → `main`: clean (fast-forward).
- `class2` → `main`: clean.
- `smart-scan` → `main`: clean.
- `class2` → `unity`: conflict in `package.json` (test chain and `check` script).
- `smart-scan` → `unity`: conflicts in `package.json` and `sw.js`.
- `smart-scan` → `class2`: conflict in `package.json`.

Order that minimises conflicts:

1. **`feature/unity-3d-games` → main** (clean). Do this once PR #8 is reviewed; the PR is still a draft.
2. **`feature/class2-exam-practice` → main** (conflicts in `package.json` only). Keep both test entries; the class-2 `check` line goes in the same `check` chain.
3. **`feature/smart-scan-complete` → main** (conflicts in `package.json` and `sw.js`). Keep both precache lists; bump `VERSION` once (v55 or higher). Push the branch and commit or stash the main-folder WIP first.
4. Leave out `feature/smart-scan-offline` and `feature/smart-scan-solver`: both are already inside `smart-scan-complete`.
5. `feature/unity-nepali-bal-sansar-3d-clean`: optional. Adds only empty folders and a reference copy; merge only if the Unity scaffold is still wanted (decided against Unity, so probably not).
6. Do **not** merge `origin/feature/new-3d-game-suite` or `origin/feature/unity-nepali-bal-sansar-3d`.

Expected conflicts, all in the same two files: `package.json` (the `test` chain and the `check` script) and `sw.js` (`VERSION` and `APP_FILES`). `games.html` merges automatically but needs review for duplicate script tags.

## 6. Method and limits

- Branch data from `git branch -a -vv`, `git rev-list --left-right --count`, `git merge-base --is-ancestor`, `git ls-tree`, `git show <branch>:<path>`, `git grep <branch>`.
- Feature rows were read from code (grep and file headers), not from running the app. The UI visibility column comes from `href`s and `id`s in the HTML.
- Test coverage is taken from file names and keyword matches in `tests/`; a test that only mentions a keyword is not counted as covering the feature.
- Nothing in this file was verified in a browser for branches other than unity.
