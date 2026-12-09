# Smart Scan & Solve: plan and implementation status (free, offline-first)

Status: implemented on branch `feature/smart-scan-offline` (not pushed, not merged, not deployed). Page: `smart-scan.html`, linked from the header of every main page as "📷 Smart Scan".
Test results: see `docs/SMART_SCAN_TESTS.md`.

## 1. Constraints (from the owner)
- Free for students. No paid AI or OCR APIs, no API keys, no subscriptions, no payment data.
- Keep the GitHub Pages static site. No backend. No change to the existing architecture.
- Process images and PDFs in the browser. Never upload children's photos or documents.
- Never connect silently to a paid service. Say clearly when a feature needs a download or the device cannot run it.

## 2. What the existing site already provides (inspected)
- Static HTML, CSS and JavaScript pages, `i18n.js`, PWA (`sw.js`), `practice.css` for feature pages, `install-ui.js`.
- `sw.js`: version `nepali-bal-sansar-v48`. The Smart Scan page, its scripts and CSS are in `APP_FILES`. Files under `/assets/ocr/` and `/assets/pdf/` are cached at runtime after first use, so installing the app does not download about 11 MB.
- Tests in `tests/` run in `npm test`. `tests/quality.cjs` and `tests/links.cjs` check the PWA, privacy markers, local links and cached files.
- No `.env`, no API keys, no backend. `parent.html`, progress keys and the exam feature are unchanged.

## 3. Components (all free and open source)

| Need | Choice | Licence | Notes |
| --- | --- | --- | --- |
| OCR engine | Tesseract.js 7.0.0 (`tesseract.min.js`, `worker.min.js`) with WASM core `tesseract-core-simd-lstm` and `tesseract-core-relaxedsimd-lstm` | Apache-2.0 | Runs in a Web Worker. Vendored under `assets/ocr/`. |
| Language data | `nep.traineddata.gz`, `eng.traineddata.gz` | Apache-2.0 (tessdata) | Vendored, so OCR works offline after first load. |
| PDF reading | pdf.js 4.10 (`pdfjs-dist`) | Apache-2.0 | Vendored under `assets/pdf/`. Loaded only when a PDF is chosen. |
| Question understanding and answers | Deterministic local solver (`smart-solve.js`) | project code | Exact rational arithmetic, step-by-step text. Works fully offline. |
| OCR line combination | `smart-ocr-core.js` | project code | Combines the nep+eng pass and the eng-only pass by line position. |
| Open language model | WebLLM | Apache-2.0 | **Not implemented.** Investigated only. It needs WebGPU and a model download of hundreds of MB. |

## 4. OCR routing (measured)
Measured on rendered test images with Noto Sans Devanagari (OFL). Figures are in `docs/SMART_SCAN_TESTS.md`.

| Input | Model used | Result |
| --- | --- | --- |
| Nepali sentences | nep + eng | Read accurately (similarity about 0.98). |
| English printed question with options | nep + eng (eng-only gives the same) | Read accurately (similarity 1.0). |
| ASCII math (`25 + 38 = ?`) | eng-only | Operators are read. The answer placeholder `?` is misread as `7` (for example `1.25+38=7`), so a line that should be left blank can look like an answer. The solver marks such lines as needing a check instead of trusting the `=` result. |
| Nepali-text lines with math | nep + eng | Text is read well. Digits and operators on the same line are often corrupted. |
| Devanagari-digit math (`२५ + ३८ = ?`) | nep + eng | Unreliable. `+` is read as `-` and digits are garbled. Results for these lines are marked as checks. |

Decision: run two passes per page (nep+eng and eng-only), pair lines by vertical position (overlap above 0.5), and keep the reading with higher confidence. A Devanagari reading is kept only when the English reading has no Devanagari. Lines below confidence 60 get a ⚠ mark in the editor. Nothing is invented: the user can edit the text before solving.

## 5. Answer generation
- Arithmetic: `a + b = ?`, `a - b`, `a × b` / `a x b` / `a * b`, `a ÷ b`, with precedence and exact results (decimal where needed). Steps are shown. Division by zero is reported.
- A typed right-hand side that differs from the computed result is marked "check" (not silently replaced).
- Multiple choice: when the question is arithmetic and options contain numbers, the matching option is selected and the other options are explained. Inline options `(a) ... (b) ...` and one-option-per-line are both supported.
- Fill in the blank and true/false: answered only when the solver can verify them. Otherwise the app says the question is not resolved offline.
- Explanations in Nepali and English. Hindi, Japanese, Korean and other languages are disabled in the language menu with a note; no translation service is called.

## 6. Features in the page
- Input: camera (`capture=environment`), image upload (JPG, PNG, WebP, GIF; 15 MB per file), PDF upload (up to 10 pages, rendered at 2× scale).
- Per page: rotate (90° steps), crop (percent sliders, not drag), brightness, contrast, move up/down, remove, rescan.
- Multi-page: several images and PDF pages in one session, read in order.
- Editing: OCR text is shown in editable boxes. "Re-read questions" re-splits after edits.
- Solve All, one question at a time with previous/next, Explain toggle, concept notes.
- Download answer sheet as a text file (`smart-scan-answers.txt`, with a note that it was made on this device).
- Clear Scan removes all pages, text and answers from memory.

## 7. Limitations to report to users
- Handwriting: not supported. Tesseract is weak on handwriting.
- Devanagari-digit maths and `+` signs: unreliable. Lines with these are marked "check". Retyping the line in the editor is the fallback.
- Crop uses sliders, not dragging on the image.
- Languages: Nepali and English only, offline.
- No language model (WebLLM) is included. Questions the solver cannot verify stay unresolved.
- PDF: first 10 pages only. Large files take time on phones.
- Device: OCR takes several seconds per page on older phones. Not tested on real phones or real photos yet.
- No processing limit is promised; very large batches may be slow or run out of memory on low-end devices.
- Storage: no scan history. Pages live in browser memory and are cleared on Clear Scan or when the page is closed.

## 8. Privacy
- No network call with the child's image, PDF or text. The only network use is loading the OCR program, language data and PDF reader from this site, which are vendored files.
- No analytics, no account, no advertisements, no payment.

## 9. Test plan and status
- Pure logic (`tests/smart-solve.cjs`, 11 checks): passing.
- Feature-level checks (`tests/smart-solve.cjs` also scans the feature files for paid API, key, upload and unseeded randomness): passing.
- OCR accuracy on rendered images (`scripts/smart-scan-ocr-test.cjs`, dev-only, not in `npm test`): measured, see `docs/SMART_SCAN_TESTS.md`.
- Browser end-to-end (headless Chromium, Playwright, 22 checks): passing, see `docs/SMART_SCAN_TESTS.md`.
- Not yet verified: real phones, real photos, handwriting, blur, camera capture on a device, and installed-PWA offline use.
