# Smart Scan & Solve: test record

Branch: `feature/smart-scan-offline`. All tests run locally. No test sends images or text to any service.

## 1. Project checks
- `npm run check` (syntax checks plus full `npm test`, which now also runs the two Smart Scan checks below): exit code 0.
- `node tests/smart-solve.cjs`: 11 checks pass (splitting, arithmetic, division by zero, MCQ, blanks, true/false, uncertain OCR, unsupported questions, languages, OCR combination, forbidden-pattern scan of feature files including `smart-crop.js` and `smart-ai.js`).
- `node tests/smart-scan-features.cjs`: 5 groups pass.
  - Brackets: `(25 + 38) × 2 = 126` with steps; unbalanced brackets rejected; `1. 25 + 38` not merged into `1.25`.
  - Crop geometry: rotation mapping (90° clockwise checked against the picture), round trips, corner and move drags stay inside, touch hit areas.
  - OCR: six language plans, page ranges (including Nepali digits), uncertain words, manual replacement only.
  - AI helper: prompt asks for the chosen language and a `FINAL:` line; no invented final answers; WebGPU, adapter and shader-f16 detection.
  - Wiring: service worker `v49`, deletes only old `nepali-bal-sansar-*` caches (keeps the AI model cache), precaches new files; all new page controls exist; vendored files exist.

## 2. Browser end-to-end (headless Chromium 1255, Playwright)
Command: `CHROME=… NODE_PATH=… node scripts/smart-scan-browser-test.cjs` against a local static server. Result: **42/42 checks passed.**

Covered:
- Page load, upload labels, live camera button, no horizontal scroll at 390 px.
- Image upload; extract enabled; phase shows Completed.
- Crop dialog: dragging a corner changes the crop (top 19.9%, left 23.8%); preview becomes smaller; the original stays one page.
- OCR on the cropped area; uncertain-words panel; manual correction replaces the typed word only.
- Solve All: `(25 + 38) × 2` gives 126 first; navigation to question 4 gives 14; answer sheet downloads as `smart-scan-answers.txt`.
- AI panel: capability message; load button matches WebGPU availability; no AI claim without a running model.
- Hindi OCR: a printed Hindi fixture is read (`रामले एउटा किताब किने।`, `सीता विद्यालय जान्छिन्‌।`); OCR cache status shows Hindi ready.
- PDF: page options; range `2` adds one page; out-of-range `1-99` refused; `1-2` adds two pages (the sample PDF has two pages).
- Live camera with a fake device: starts, captures, "Use photo" adds a page, close hides the panel.
- Camera denied (overridden permission): clear permission message.
- Offline: after one online visit, the page reloads offline and the offline status shows.
- Existing pages without errors: index, homework, games, 3d-world, parent, life, english, resources. Index header links to Smart Scan.
- No unexpected console or page errors on Smart Scan.

Bugs found and fixed during these runs:
- Upload button stayed disabled after upload (busy flag rendered too early). Fixed earlier.
- OCR never finished: the relaxed-SIMD Tesseract core was missing. Added from the same package (7.0.0).
- Crop drag did nothing: the first pointer event landed on the scroll box border, not on the canvas. Test now starts inside the canvas; the page itself was not changed for this.
- Horizontal scroll on phones: the model `<select>` was wider than the screen. Fixed with CSS.
- Service worker update would have deleted the AI model cache. Fixed in `sw.js`.
- Smart Scan page did not register the service worker itself. Fixed.
- Solver read `1. 25 + 38` as `1.25 + 38`. Fixed (spaces separate tokens; digits are never joined).
- Solver read `(3 + 4) x (2 - 5)` with a stray `x`. Fixed.

## 3. OCR accuracy (dev-only script, rendered fixtures)
Command: `NODE_PATH=/tmp/ocr-tools/node_modules node scripts/smart-scan-ocr-test.cjs` (earlier run; the nep/eng data and pipeline were not changed since).

| Fixture | nep+eng | eng-only | Combined (used by app) | Notes |
| --- | --- | --- | --- | --- |
| English MCQ | 1.00 | 1.00 | 1.00 | Exact. |
| Nepali sentences | 0.98 | 0.04 | 0.98 | Nepali needs the nep model. |
| ASCII maths | 0.89 | 0.89 | 0.89 | `?` read as `7`. |
| Devanagari-digit maths | 0.64 | 0.34 | 0.64 | Unreliable. `+` read as `-`. |
| Mixed page | 0.84 | 0.35 | 0.84 | Text good; maths digits corrupted. |

Hindi (printed, rendered with Noto Sans Devanagari) was read correctly in the browser run above. Japanese, Korean and Chinese were **not measured**: no CJK fonts are installed here, and rendering test images in a browser with a downloaded web font was not done.

## 4. AI helper (WebLLM)
- Library and model files: the WebLLM bundle loads in headless Chromium and the 0.5B model (`Qwen2.5-0.5B-Instruct-q4f32_1-MLC`) loads in about 30–50 s on this sandbox's CPU-based WebGPU (SwiftShader), with the model downloaded from Hugging Face during the test.
- Inference: **not verified.** A 4-token reply did not finish within 10 minutes on this CPU-based WebGPU, so there is no measured answer quality or speed. Real devices with a GPU are needed.
- The 1.5B model (`Qwen2.5-1.5B-Instruct-q4f16_1-MLC`) needs shader-f16, which this sandbox does not provide; it is shown as unavailable here and was not loaded.
- Without WebGPU (the default headless run), the page shows the reason and the AI button stays disabled, as tested above.

## 5. Not tested
- Real phones (Android, iOS) and real camera photos (blur, shadows, skew).
- Handwriting (no model integrated).
- Japanese, Korean and Chinese OCR accuracy (see section 3).
- AI answer quality and speed on real GPUs; AI offline reuse after a browser restart.
- Very large PDFs and long sessions with 40 pages.
- Safari and Firefox.

## 6. Round 3 results (Nepali OCR, paper solving, AI measurements)

Date: 2026-12-09. Scripts: `scripts/smart-scan-ocr-test.cjs` (now includes Nepali sentences, Devanagari and English maths, a numbered Nepali-instruction paper, and an end-to-end answer check), `scripts/smart-scan-browser-test.cjs` (42/42), `npm run check` (exit 0).

### Nepali and English OCR (tesseract.js 7, `nep`+`eng`, rendered fixtures)
| Fixture | Similarity (nep+eng) | Note |
| --- | --- | --- |
| Nepali sentences (4 lines) | 1.00 | Exact. |
| Nepali text with question number | 0.98 | `ँ/‌` marks may differ. |
| English printed MCQ | 1.00 | Exact. |
| English-digit maths (`25 + 38 = ?`) | 0.89 | `?` read as `7`. |
| Devanagari-digit maths (`२५ + ३८ = ?`) | 0.64 | Unreliable: `+` lost, digits garbled. |
| Mixed Nepali + maths | 0.84 | Maths digits and operators corrupted. |

Paper test (Nepali instructions, 5 questions incl. brackets, Devanagari numbers, MCQ and a true/false line): answers for Q1 (126) and Q2 (63) were correct; Q4 (`2 + 3 x 4`) was read as `3Xx4` and solved wrongly before the fix; after the fix it is read as multiplication. The OCR script was NOT re-run after the `X`/`x` fix; the paper's Q4 result after that fix is therefore unmeasured (only the solver was tested on the misread string).

Conclusion: Nepali sentences are read well. Devanagari-digit maths is not reliable, so such answers are shown as "check". Question numbers are now renumbered in paper order and misread numbers are flagged.

### AI answers (Qwen2.5-0.5B-Instruct, q4f16 ONNX, transformers.js 4.3.2)
Node, CPU, 12 questions (script `/tmp/ai-tools/suite.mjs`, not in repo):
- Maths: 5 of 5 correct (addition 63, word problem Rs 84, brackets 5, linear x = 6, precedence 14). MCQ `6 × 7`: self-contradictory ("(c) 48" and then "42 matches (a)") — counted as wrong.
- Science: 2 of 2 correct (carbon dioxide, 100 °C).
- English: 2 of 2 correct answers (goes; "I ate rice"), explanations are short.
- Nepali: 0 of 2 correct (capital; subject of a sentence). Output degenerates into unrelated sentences.
- Total: 9 of 12. Speed about 11–12 tokens/second on CPU; 1–16 s per answer.

Browser WASM (CPU, single thread, no GPU, this sandbox): model load about 48 s, one 120-token answer about 145 s. Answer was correct in its first lines but not usable interactively here.

Not verified: WebGPU speed on real devices; Nepali answers at any speed.

### Status of this round
- Implemented: numbering fixes, misread markers, `X`/`x` handling, header filtering, OCR accuracy script extended.
- Not integrated into the page: transformers.js browser runtime (about 45 MB of WASM, removed from the repo; kept outside the repo), WebLLM (kept as optional; not verifiable here).
- Not done (superseded in section 7): answer language display for Japanese/Hindi/Korean/Chinese beyond English-with-note; full paper solving with the AI for all question types; PDF and multi-page tests beyond the existing 42 checks.

### Browser regression run (after the numbering and maths fixes)
`node scripts/smart-scan-browser-test.cjs` (headless Chromium 1255): **42/42 checks passed**, log at `/tmp/sst-final.log`. Covers the same flows as section 2 (upload, crop, OCR, solve, Hindi OCR, PDF pages, camera, denial message, offline reload, existing pages, console errors).

## 7. Round 4 results (answer languages, paper pages, duplicates)

| Check | Command | Result |
| --- | --- | --- |
| Solver logic (existing 11 checks, Japanese check now real) | `node tests/smart-solve.cjs` | 11/11 passed |
| Answer languages (7 checks) | `node tests/smart-answer-languages.cjs` | 7/7 passed |
| Feature wiring and brackets/crop/OCR plans | `node tests/smart-scan-features.cjs` | all passed |
| Full project check | `npm run check` | exit 0 |
| Browser flow (Smart Scan page, headless Chromium 1255) | `CHROME=… NODE_PATH=… node scripts/smart-scan-browser-test.cjs` | **44/44 passed**, log `/tmp/sst-final-r4.log` (includes Japanese answer labels and a repeated question shown as 重複 and not solved) |
| OCR fixtures + end-to-end paper | `NODE_PATH=/tmp/ocr-tools/node_modules node scripts/smart-scan-ocr-test.cjs` | exit 0; answers Q1 126, Q2 63, Q4 14 match the expected values |

What the language tests check, per language (ne, en, ja, hi, ko, zh):
- Every message key exists, and no translation is a copy of the English text.
- Arithmetic, MCQ, true/false and unresolved-question output contain the expected script (Devanagari for ne/hi, kana for ja, Hangul for ko, Han without kana/Hangul for zh). Output in one language contains no other script.
- Each language's explanation differs from English and from every other language, except Nepali and Hindi, which share the word for "correct option".
- An unsupported language code falls back to Nepali.

Page and duplicate checks (node): order kept across pages, numbering over unique questions, repeated text on another page reported with its original page and number, not solved, same text with different printed numbers on one page not treated as a repeat, and a question continuing onto the next page joined.

Service worker cache bumped to `nepali-bal-sansar-v50` because the precached Smart Scan files changed; the wiring check now expects v50.

Not verified in this round: image preprocessing (not implemented), near-duplicate detection, AI answers in the six languages, and large-PDF timing on real devices. The Japanese check in the browser verifies the UI labels; OCR of Japanese text was not re-measured in this round.
