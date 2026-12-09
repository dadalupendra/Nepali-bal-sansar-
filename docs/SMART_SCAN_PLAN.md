# Smart Scan & Solve: plan and status (free, offline-first)

Branch: `feature/smart-scan-offline`. Not pushed, not merged, not deployed.
Test results: `docs/SMART_SCAN_TESTS.md`.

## 1. Constraints (from the owner)
- Free for students. No paid AI or OCR APIs, no API keys, no tokens, no subscriptions, no payment data.
- Static GitHub Pages site, no backend. Images and PDFs are processed in the browser and never uploaded.
- Never connect silently to a paid service. Say clearly when a download is needed or a device cannot run a feature.
- Never claim AI-verified answers without a running AI engine. Never claim perfect recognition.

## 2. Status

### Completed and tested
| Feature | Status | Notes |
| --- | --- | --- |
| Live camera scanning | Done | `getUserMedia`, rear/front select, capture, preview, retake, close. Permission denial, no camera and busy camera each show a clear message. Upload labels remain as fallback (also on iOS). |
| Image upload (JPG, PNG, WebP, GIF) | Done | 15 MB per file. Large images reduced to 2600 px. Original kept in memory. |
| PDF upload | Done | Choose pages (`1-3, 5`), limit 5/10/20/40 pages, default 10. Pages rendered one at a time with yields, progress shown. Original file not modified. Max 40 pages per session. |
| Multi-page | Done | Up to 40 pages. Move, remove, rescan per page. Questions across pages are joined. |
| Drag-and-drop crop | Done | Drag inside to move, drag edges/corners to resize, touch supported, pinch zoom, zoom buttons, rotate 90°, reset, live preview. Stored as percentages of the original, so the original is never changed. Slider crop still available. |
| Rotate and brightness/contrast | Done | Existing controls. |
| Multilingual OCR | Done | Nepali+English (default), English, Hindi+English, Japanese+English, Korean+English, Chinese (Simplified)+English. Language data loads on first use and is cached. Manual selection. |
| Uncertain words | Done (manual) | Words with confidence below 60% are listed with the page number and confidence. The user types the correct word and presses Replace. Nothing is replaced automatically. |
| Maths: brackets | Done | `(25 + 38) × 2` is evaluated as a whole, with steps showing the brackets. Unbalanced brackets are rejected. |
| Maths: CHECK warnings | Done | Lines with Nepali digits, low OCR confidence, or a typed answer that differs from the calculation are marked "check". |
| Editing before solving | Done | Text boxes stay editable. "Re-read questions" re-splits. |
| Progress states | Done | Uploading, Loading OCR, Extracting Text, Processing AI, Solving, Completed, Failed. Progress bar for OCR and AI download. |
| Offline status | Done | Online/offline badge. Shows for the selected language whether its files are cached ("ready offline" or "needs internet the first time"). |
| Offline PWA | Done | `smart-scan.html` now registers `sw.js` itself (before, only `index.html` did). Scripts and CSS precached; OCR, PDF and WebLLM library files cached at runtime on first use. Cache version `nepali-bal-sansar-v49`. Verified: page opens offline after first visit. |
| Service worker cleanup | Fixed | Old code deleted every cache not matching the current version, which would also delete the AI model cache. Now only caches named `nepali-bal-sansar-*` are removed. |
| Answer sheet | Done | Text file. AI suggestions are labelled as not checked. |
| Navigation | Done | "📷 Smart Scan" link in the header of index, games, parent, resources, 3d-world, life, english. |

### Implemented but only partly verified
| Feature | What works | What is not verified |
| --- | --- | --- |
| Optional AI helper (WebLLM 0.2.89, Apache-2.0) | Capability check (WebGPU, adapter, shader-f16). Model choice (0.5B always, 1.5B only with shader-f16). Download/load with progress. Stop and free memory. Per-question "Ask AI", automatic AI for unresolved questions after Solve All. Answers labelled "AI suggestion, not checked". Prompt asks for the chosen language and a `FINAL:` line. Without WebGPU, the page explains why and only calculated answers work. | Actual model inference was **not verified**. In this sandbox the WebGPU adapter is a CPU emulation (SwiftShader); the model loaded in about 30–50 s, but a 4-token reply did not finish within 10 minutes. Speed on real devices is unknown. Offline reuse of the model is expected from the browser cache but not tested. |
| Handwriting | Fallback only: uncertain words are shown for manual correction. | No free offline handwriting model was integrated. See limitations. |

### Not implemented
- Handwriting recognition model (see limitations).
- Drag-based crop of very large images on very slow phones (works, but untested on real devices).
- Automatic language detection (the user chooses the OCR language).
- Image preprocessing (grayscale, noise reduction, threshold) is not in the pipeline yet; deskew is not implemented.
- Near-duplicate detection: only exact repeats after normalising spacing, case, punctuation and digit script are flagged. Questions with OCR errors that repeat are not caught.

## 3. Free technologies used
| Need | Technology | Licence | Where |
| --- | --- | --- | --- |
| OCR engine | Tesseract.js 7.0.0 (worker, WASM cores `simd-lstm`, `relaxedsimd-lstm`) | Apache-2.0 | `assets/ocr/` |
| Nepali and English data | `nep`, `eng` (tessdata_best, gzip) | Apache-2.0 | `assets/ocr/` (precached when first used) |
| Hindi, Japanese, Korean, Chinese data | `hin`, `jpn`, `kor`, `chi_sim` (tessdata_fast, gzip) | Apache-2.0 | `assets/ocr/` |
| PDF reading | pdf.js 4.10 | Apache-2.0 | `assets/pdf/` |
| Maths solver | project code, exact BigInt arithmetic | project | `smart-solve.js` |
| AI runtime | WebLLM `@mlc-ai/web-llm` 0.2.89 (bundle plus two WebGPU libraries) | Apache-2.0 | `assets/webllm/` |
| AI model weights | Qwen2.5-0.5B-Instruct (q4f32, ~290 MB) and Qwen2.5-1.5B-Instruct (q4f16, ~880 MB) from Hugging Face `mlc-ai` | Qwen2.5 licence as published on the model cards (Apache-2.0 for these sizes; verify before redistribution) | Downloaded by the user only, never bundled |

Vendored licence texts: `assets/ocr/LICENSE-tesseract-core.txt`, `assets/ocr/LICENSE-tessdata.txt`, `assets/ocr/LICENSE-tesseract.js.md`, `assets/pdf/LICENSE-pdfjs.txt`, `assets/webllm/LICENSE-web-llm.txt`.

## 4. Supported OCR languages
| Choice | Data files | Notes |
| --- | --- | --- |
| नेपाली + English (default) | nep, eng | Best measured result for Nepali text and printed English. Devanagari digits in maths are unreliable. |
| English | eng | One pass. |
| हिन्दी + English | hin, eng | Measured on a printed Hindi sentence (see tests). |
| 日本語 + English | jpn, eng | Loaded on demand. Not measured on real Japanese text in this environment (no CJK fonts available for rendering test images). |
| 한국어 + English | kor, eng | Loaded on demand. Not measured. |
| 中文（简体）+ English | chi_sim, eng | Loaded on demand. Not measured. |

Do not claim perfect recognition for any language. Print quality, fonts and photo quality change the result.

## 5. Offline requirements
- Open the page once while online. The service worker then caches the page and scripts.
- OCR works offline for each language after its data file has been used once (the page shows "ready offline" for the selected language).
- PDF reading works offline once pdf.js has been loaded once.
- The AI helper works offline only after the model weights are in the browser cache and the WebLLM library has been loaded once. The page does not check this automatically (it would download 6 MB of library code); the user presses the AI button.

## 6. WebGPU requirements (AI helper only)
- A browser with WebGPU (Chrome/Edge on desktop and recent Android; Safari support varies). The page checks `navigator.gpu` and requests an adapter.
- The 1.5B model needs the `shader-f16` feature; the 0.5B model does not.
- The AI helper needs memory for the model (roughly 1 GB GPU memory for 0.5B). Low-memory phones may fail; the page then shows the error and keeps the calculated answers.
- Without WebGPU, the page says so and works with calculated answers only.

## 7. Browser compatibility
- Uses ES2020 features, Canvas, Pointer Events, `getUserMedia`, Service Workers, Cache API.
- Tested only in headless Chromium 1255 on Linux (desktop size and a 390 px viewport). Not tested on real Android, iOS or Safari devices.

## 8. Limitations to report to users
- **Handwriting**: not recognised. Tesseract is a printed-text engine. No free offline handwriting model was integrated. Investigated options (for example TrOCR-type models) need large downloads and a runtime for each model; they were not measured. Users can correct uncertain words manually.
- **Maths OCR**: `?` can be read as `7`; `+` can be read as `-`; Devanagari digits in maths are unreliable. Such lines are marked "check". Never treated as correct automatically.
- **Solver scope**: only arithmetic, multiple choice, fill in the blank and true/false with numbers. Grammar, science and reading questions are not solved by the rule-based solver; only the optional AI helper can suggest answers.
- **AI answers**: not checked by a calculator, may be wrong, and small models are weaker in Nepali and other languages. Always labelled as suggestions.
- **AI speed and memory**: unknown on real devices. The 1.5B model is large (about 880 MB download).
- **Crop**: works by dragging, but not tested on real touch screens.
- **PDF**: up to 40 pages per session; large PDFs are slow on low-end phones.
- **Storage**: no scan history. Pages live in browser memory and are cleared by "Clear Scan" or when the page closes. The AI model stays in the browser cache until the user clears site data.
- **Camera**: depends on browser permission. On iOS, Live Camera depends on the Safari version; the upload fallback always works.
- **Sitemap**: `sitemap.xml` lists only the home page; Smart Scan was not added (as before).

## 9. Privacy
- No network request contains a child's image, PDF or text.
- Network use: first-time downloads of OCR data, the PDF reader, the WebLLM library (this site), and, only when the user presses the AI button, model weights from Hugging Face.
- No analytics, no account, no advertisements, no payment.

## 10. Round 3 status (AI and paper solving)
- AI: measured, not integrated into the page. The Qwen2.5-0.5B ONNX model answers maths and science well on CPU (9 of 12 test questions) but fails on Nepali questions. In a browser on CPU it is too slow (about 145 s for one answer here). WebLLM (WebGPU) remains optional and was not verifiable in this sandbox.
- Nepali OCR: sentences read well; Devanagari-digit maths is unreliable and flagged for checking.
- Question numbering: renumbered in paper order with printed numbers kept; disagreements flagged.
- Remaining work: display of answers in Japanese/Hindi/Korean/Chinese (beyond English with a note), AI integration with a verified speed target, full-paper tests with PDFs and multiple pages beyond the current checks.

## 11. Round 4 status (answer languages, paper pages, duplicates)
- Answer languages: the rule-based solver now writes arithmetic, MCQ, true/false and unresolved-question text in Nepali, English, Japanese, Hindi, Korean and Simplified Chinese. Each language has its own message set and result labels (checked by `tests/smart-answer-languages.cjs`). Nepali and Hindi share the word for "correct option", so only the rest of their text differs.
- Paper pages: pages are split in order with their page number kept (`splitPages`). A question that continues onto the next page is joined.
- Repeated questions: the same text on another page, or the same printed number on the same page, is marked as a repeat. It is shown in the results, not counted, and not solved again. Numbering runs over unique questions only.
- Result cards and the answer sheet use the labels of the language the answers were written in.
- Not done in this round: image preprocessing, near-duplicate detection, AI answers in the six languages (the AI helper is still not integrated and its output is not checked), and large-PDF timing tests on real devices.
