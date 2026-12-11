/* Smart Scan feature checks (pure logic and wiring; no browser needed).
   Browser behaviour (camera, crop dragging, OCR, PDF, offline, WebGPU fallback) is in docs/SMART_SCAN_TESTS.md. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ok = msg => console.log('PASS: ' + msg);

const S = require('../smart-solve.js');
const O = require('../smart-ocr-core.js');
const C = require('../smart-crop.js');
const A = require('../smart-ai.js');

/* 1. brackets and precedence in the solver */
(function(){
  const r1 = S.evaluate('(25 + 38) * 2');
  assert.strictEqual(r1.text, '126');
  assert.ok(r1.steps.length >= 3 && r1.steps[1].indexOf('(') >= 0, 'bracket steps are shown');
  assert.strictEqual(S.evaluate('((2+3)*(4-1))/5').text, '3');
  assert.strictEqual(S.evaluate('10 / (2 + 3)').text, '2');
  assert.strictEqual(S.evaluate('(3 + 4) * (2 - 5)').text, '-21');
  assert.strictEqual(S.evaluate('(2 + 3'), null, 'unbalanced bracket is rejected');
  assert.strictEqual(S.evaluate('2 + 3)'), null);
  /* the whole bracketed expression is used, not only the inner part */
  assert.strictEqual(S.findExpression('(25 + 38) * 2 = ?').expr, '(25 + 38) * 2');
  /* "1. 25 + 38" must not merge the question number with the first operand */
  assert.strictEqual(S.findExpression('1. 25 + 38 = ?').expr, '25 + 38');
  assert.strictEqual(S.findExpression('1 . 2 + 3').expr, '2 + 3', 'spaced number is not joined');
  const q = S.splitQuestions('1. (25 + 38) x 2 = ?')[0];
  assert.strictEqual(S.solveQuestion(q, 'en').finalAnswer, '126');
  ok('brackets: (25 + 38) × 2 = 126 with visible steps; unbalanced brackets rejected; question number not merged');
})();

/* 2. crop geometry: rotation mapping and round trips */
(function(){
  for (const r of [0, 90, 180, 270]){
    const rect = { x0: 0.1, y0: 0.2, x1: 0.6, y1: 0.9 };
    const crop = C.rectToCrop(rect, r);
    const back = C.cropToRect(crop, r);
    [['x0', 'x0'], ['y0', 'y0'], ['x1', 'x1'], ['y1', 'y1']].forEach(([a, b]) => assert.ok(Math.abs(back[a] - rect[b]) < 0.002, 'round trip ' + a + ' at ' + r));
  }
  /* 90 degrees clockwise: the top-left of the rotated picture is the bottom-left of the original */
  assert.deepStrictEqual(C.toSource(0, 0, 90), { x: 0, y: 1 });
  assert.deepStrictEqual(C.toSource(0, 0, 270), { x: 1, y: 0 });
  assert.deepStrictEqual(C.toDisplay(0, 0, 90), { u: 1, v: 0 }, 'original top-left is top-right after 90 degrees');
  assert.deepStrictEqual(C.rectToCrop({ x0: 0.1, y0: 0.2, x1: 0.6, y1: 0.9 }, 90), { t: 40, b: 10, l: 20, r: 10 });
  const clamped = C.clampRect({ x0: 0.9, y0: 0.5, x1: 0.91, y1: 0.52 }, 0.05);
  assert.ok(clamped.x1 <= 1 && clamped.x1 - clamped.x0 >= 0.0499 && clamped.y1 - clamped.y0 >= 0.0499);
  const grown = C.resizeRect({ x0: 0.2, y0: 0.2, x1: 0.5, y1: 0.5 }, 'se', 0.9, 0.9, 0.05);
  assert.deepStrictEqual(grown, { x0: 0.2, y0: 0.2, x1: 1, y1: 1 }, 'corner drag stays inside the image');
  const moved = C.moveRect({ x0: 0.8, y0: 0.8, x1: 0.9, y1: 0.9 }, 0.5, 0.5);
  assert.ok(moved.x1 <= 1 && moved.y1 <= 1 && Math.abs((moved.x1 - moved.x0) - 0.1) < 1e-9, 'moving keeps size and stays inside');
  assert.strictEqual(C.hitTest({ x0: 0.2, y0: 0.2, x1: 0.5, y1: 0.5 }, 0.2, 0.2, 0.02), 'nw');
  assert.strictEqual(C.hitTest({ x0: 0.2, y0: 0.2, x1: 0.5, y1: 0.5 }, 0.35, 0.35, 0.02), 'move');
  assert.strictEqual(C.hitTest({ x0: 0.2, y0: 0.2, x1: 0.5, y1: 0.5 }, 0.9, 0.9, 0.02), null);
  assert.strictEqual(C.clampZoom(9), 4); assert.strictEqual(C.clampZoom(0.1), 1);
  ok('crop: rotation mapping matches the image, round trips, corner/move drags stay inside, touch hit areas');
})();

/* 3. OCR languages, page ranges, uncertain words, manual correction */
(function(){
  ['ne', 'en', 'hi', 'ja', 'ko', 'zh'].forEach(code => {
    const p = O.ocrPlan(code);
    assert.ok(p && p.primary.length >= 1, code);
    assert.ok(p.files.every(f => /^[a-z_]+$/.test(f)));
  });
  assert.deepStrictEqual(O.ocrPlan('ja').primary, ['jpn', 'eng']);
  assert.strictEqual(O.ocrPlan('en').secondary, null, 'English uses one pass');
  assert.strictEqual(O.ocrPlan('xx'), null, 'unknown language rejected');
  assert.deepStrictEqual(O.parsePageRanges('1-3, 5', 10).pages, [1, 2, 3, 5]);
  assert.deepStrictEqual(O.parsePageRanges('१-२', 10).pages, [1, 2], 'Nepali digits accepted');
  assert.strictEqual(O.parsePageRanges('2-12', 10).error, 'range');
  assert.strictEqual(O.parsePageRanges('a', 10).error, 'bad');
  assert.strictEqual(O.parsePageRanges('', 10).error, 'empty');
  const data = { blocks: [{ paragraphs: [{ lines: [{ words: [
    { text: 'hello', confidence: 92 }, { text: 'xyz', confidence: 20 }, { text: '!!', confidence: 5 }, { text: '२५', confidence: 40 }
  ] }] }] }] };
  assert.deepStrictEqual(O.uncertainWords(data).map(w => w.text), ['xyz', '२५'], 'low-confidence words listed; punctuation ignored');
  assert.strictEqual(O.replaceWord('रामले किताब किने', 'किताब', 'कलम'), 'रामले कलम किने');
  assert.strictEqual(O.replaceWord('abc', 'zzz', 'x'), null, 'missing word is not replaced');
  ok('OCR: 6 language plans, page ranges (incl. Nepali digits), uncertain words, manual replacement only');
})();

/* 4. AI helper: prompt, answer parsing, device capability (no model is loaded here) */
(function(){
  const msgs = A.buildMessages('What is 2 + 3?', 'hi');
  assert.strictEqual(msgs[0].role, 'system');
  assert.ok(msgs[0].content.indexOf('Hindi') >= 0, 'answer language is requested');
  assert.ok(msgs[0].content.indexOf('FINAL:') >= 0, 'final answer line is requested');
  assert.deepStrictEqual(A.parseReply('Step: 25+38=63\nFINAL: 63'), { body: 'Step: 25+38=63', answer: '63' });
  assert.deepStrictEqual(A.parseReply('no final line').answer, null, 'no invented final answer');
  assert.strictEqual(A.parseReply('अन्तिम उत्तर: ६३').answer, '६३');
  assert.ok(A.MODELS.every(m => m.id && m.wasm.indexOf('./assets/webllm/') === 0), 'model libraries are vendored');
  return Promise.all([
    A.capability(undefined), A.capability({}),
    A.capability({ gpu: { requestAdapter: async () => null } }),
    A.capability({ gpu: { requestAdapter: async () => ({ features: new Set() }) } }),
    A.capability({ gpu: { requestAdapter: async () => ({ features: new Set(['shader-f16']) }) } })
  ]).then(([none, noGpu, noAdapter, noF16, f16]) => {
    assert.strictEqual(none.reason, 'no-webgpu');
    assert.strictEqual(noGpu.reason, 'no-webgpu');
    assert.strictEqual(noAdapter.reason, 'no-adapter');
    assert.strictEqual(noF16.ok, true); assert.strictEqual(noF16.f16, false);
    assert.strictEqual(f16.f16, true);
    const offF16 = A.modelsFor({ ok: true, f16: false });
    assert.strictEqual(offF16.find(m => m.needsF16).available, false, '1.5B model hidden without shader-f16');
    assert.strictEqual(A.modelsFor({ ok: false }).every(m => !m.available), true, 'no model without WebGPU');
    ok('AI: prompt requests the chosen language and a FINAL line; no invented answers; WebGPU/adapter/f16 detection');
  });
})();

/* 5. wiring: service worker, vendored assets, page IDs */
(function(){
  const sw = read('sw.js');
  assert.ok(/nepali-bal-sansar-v52/.test(sw), 'cache version bumped (v52: i18n file precached)');
  assert.ok(sw.indexOf("k.indexOf('nepali-bal-sansar-')===0&&k!==VERSION") >= 0, 'only our old caches are deleted');
  assert.ok(sw.indexOf('/assets\\/(ocr|pdf|webllm)\\//.test') >= 0, 'runtime cache covers WebLLM files');
  ['./smart-preprocess.js', './smart-ui-i18n.js', './smart-crop.js', './smart-ai.js', './smart-scan.html', './smart-scan.js'].forEach(f => assert.ok(sw.indexOf("'" + f + "'") >= 0, 'precached ' + f));
  const html = read('smart-scan.html');
  ['ss-camera', 'ss-image', 'ss-pdf', 'ss-live-open', 'ss-video', 'ss-facing', 'ss-live-capture', 'ss-pdf-range', 'ss-pdf-limit', 'ss-ocr-lang',
    'ss-uncertain-list', 'ss-phase', 'ss-progress', 'ss-ai-model', 'ss-ai-load', 'ss-ai-stop', 'ss-ai-status', 'ss-ai-cap',
    'ss-crop', 'ss-crop-canvas', 'ss-crop-apply', 'ss-crop-preview', 'ss-net', 'ss-cache-status'].forEach(id => {
    assert.ok(html.indexOf('id="' + id + '"') >= 0, 'page has #' + id);
  });
  assert.strictEqual((html.match(/<label class="p-secondary ss-btn"/g) || []).length, 3, 'three upload labels kept');
  assert.ok(html.indexOf("serviceWorker") >= 0, 'Smart Scan page registers the offline service worker');
  ['assets/ocr/hin.traineddata.gz', 'assets/ocr/jpn.traineddata.gz', 'assets/ocr/kor.traineddata.gz', 'assets/ocr/chi_sim.traineddata.gz',
    'assets/ocr/LICENSE-tessdata.txt', 'assets/webllm/web-llm.js', 'assets/webllm/LICENSE-web-llm.txt',
    'assets/webllm/Qwen2-0.5B-Instruct-q4f32_1_cs1k-webgpu.wasm', 'assets/webllm/Qwen2-1.5B-Instruct-q4f16_1_cs1k-webgpu.wasm'].forEach(f => {
    assert.ok(fs.existsSync(path.join(ROOT, f)), 'vendored file exists: ' + f);
  });
  ok('wiring: offline service worker keeps AI model cache, all new page controls and vendored files exist');
})();

Promise.resolve().then(() => {
  console.log('All Smart Scan feature checks passed.');
}).catch(e => { console.error(e); process.exit(1); });
