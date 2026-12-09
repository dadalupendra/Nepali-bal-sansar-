# Smart Scan & Solve: test record

Date of runs: 2026-12-09. Branch: `feature/smart-scan-offline`. All tests run locally; no test sends images or text anywhere.

## 1. Project checks
- `npm run check` (syntax checks plus full `npm test`): exit code 0.
- `node tests/smart-solve.cjs`: "All 11 smart-scan logic checks passed."
  Covers: line splitting (numbered, inline options, one option per line), Nepali digits, arithmetic precedence and decimals, division by zero, MCQ matching, blank solving, true/false (including numeric right side and "True or False"), OCR-uncertainty flags, unsupported questions left unresolved, language selection, OCR combination, and no paid-API or unseeded random code in feature files.

## 2. OCR accuracy (dev-only script)
Command: `NODE_PATH=/tmp/ocr-tools/node_modules node scripts/smart-scan-ocr-test.cjs`
Fixtures are rendered with Noto Sans Devanagari (OFL) using `@napi-rs/canvas`. Score is a similarity ratio between the OCR text and the true text (1.00 = identical).

| Fixture | nep+eng | eng-only | Combined (used by app) | Notes |
| --- | --- | --- | --- | --- |
| English MCQ (`1. What is 25 + 38?`, `(a) cat (b) pen`) | 1.00 | 1.00 | 1.00 | Exact. |
| Nepali sentences | 0.98 | 0.04 | 0.98 | Nepali needs the nep model. Small `ँ/‌` marks may differ. |
| ASCII math (`1. 25 + 38 = ?` ...) | 0.89 | 0.89 | 0.89 | `?` is read as `7`, e.g. `1.25+38=7`. Operators mostly read. |
| Devanagari-digit math (`१. २५ + ३८ = ?`) | 0.64 | 0.34 | 0.64 | Unreliable. `+` read as `-`; digits garbled. |
| Mixed page (Nepali text plus math line) | 0.84 | 0.35 | 0.84 | Text good, math digits and operators corrupted in the same line. |

Conclusions:
- English printed text and Nepali sentences are read well by the nep+eng pass.
- Math digits written as ASCII are read, but the answer placeholder `?` is not reliable. The solver therefore flags results that disagree with a typed right-hand side as "check".
- Devanagari digits in math are not reliable. The app shows these lines with a ⚠ and marks solutions as "check". Users should correct the text in the editor.

Raw output: `/tmp/ocr-fixtures/ocr-report.json` (scratch, not in the repo).

## 3. Browser end-to-end (headless Chromium 1255 via Playwright-core)
Command: `node /tmp/ocr-tools/browser-test.cjs` against a local static server (`python3 -m http.server`). Result: **22/22 checks passed.**

Checks, in order:
1. Page loads with title; three input buttons present.
2. Extract disabled before upload.
3. Image upload creates a page card.
4. Extract enabled after upload (this failed before the `renderPages()` fix in `handleFiles`; fixed).
5. Rotate buttons used; OCR fills the editable text box.
6. Nepali text read in the box.
7. Questions counted after re-read.
8. Solve All shows a final answer (`63` for `(a) 63 (b) 53 (c) 73` on the math page).
9. Steps shown with Explain on.
10. Next question navigates (`42` for `7 x 6`).
11. Answer sheet downloads as a text file.
12. English explanation after language switch.
13. Clear Scan empties pages.
14. English printed text read (`1. What is 25 + 38?`, `(a) cat (b) pen`).
15. PDF upload adds one card per page (3-page sample PDF).
16. Existing pages load without errors: index, homework, games, 3d-world, parent.
17. No page errors on Smart Scan (see note).

Note on check 17: during OCR, Tesseract prints two console warnings, `Parameter not found: classify_misfit_junk_penalty` and `Parameter not found: merge_fragments_in_matrix`. They come from the Tesseract core build and do not change results. The test ignores these two messages specifically; any other console error still fails the check.

Earlier problems found and fixed during these runs:
- Extract button stayed disabled after upload (busy flag was still set when the button state was rendered). Fixed in `smart-scan.js`.
- OCR never completed: the browser asked for `tesseract-core-relaxedsimd-lstm.wasm(.js)`, which was missing from `assets/ocr/`. Copied from the same tesseract.js-core package (Tesseract.js 7.0.0) and cached by the service worker.

## 4. Not tested
- Real phones and camera capture.
- Real photos of paper (blur, shadows, skew). Only rendered images were used.
- Handwriting (not supported).
- Installed PWA running offline.
- Performance on low-end devices; PDF pages beyond 10 are rejected by design.
- Repeated large batches (memory).
