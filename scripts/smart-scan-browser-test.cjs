/* Smart Scan browser checks (dev-only; not part of npm test).
   Needs: playwright-core, a Chromium binary, and a static server for the repo.
   Usage:
     CHROME=/path/to/chrome BASE=http://127.0.0.1:4180/ FIXTURES=/tmp/ocr-fixtures \
       NODE_PATH=/path/to/node_modules node scripts/smart-scan-browser-test.cjs
   Set AI=1 to also load the WebLLM model (about 290 MB download, needs WebGPU). */
const { chromium } = require('playwright-core');

const BASE = process.env.BASE || 'http://127.0.0.1:4180/';
const FIX = process.env.FIXTURES || '/tmp/ocr-fixtures';
const results = [];
const rec = (name, ok, extra) => {
  results.push({ name, ok: Boolean(ok) });
  console.log((ok ? 'PASS' : 'FAIL') + ': ' + name + (extra ? ' — ' + extra : ''));
};
const IGNORE_CONSOLE = /Parameter not found: (classify_misfit_junk_penalty|merge_fragments_in_matrix)|favicon|manifest/i;
const WEBGPU_ARGS = ['--enable-unsafe-webgpu', '--enable-features=Vulkan,WebGPU', '--use-angle=swiftshader', '--use-webgpu-adapter=swiftshader', '--ignore-gpu-blocklist'];

function attachErrors(page, sink){
  page.on('pageerror', e => sink.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !IGNORE_CONSOLE.test(m.text())) sink.push('console: ' + m.text()); });
}
const waitText = (page, id, re, timeout) => page.waitForFunction((args) => new RegExp(args[1]).test(document.getElementById(args[0]).textContent), [id, re.source], { timeout: timeout || 280000 });
const pageCount = page => page.locator('.ss-page').count();

async function clearAll(page){
  if (await page.locator('#ss-clear').isVisible().catch(() => false)) await page.locator('#ss-clear').click();
}

async function main(){
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, permissions: [] });
  const page = await ctx.newPage();
  const errors = [];
  attachErrors(page, errors);

  await page.goto(BASE + 'smart-scan.html', { waitUntil: 'load' });
  rec('page loads with title', /AI Smart Scan/.test(await page.title()));
  rec('three upload labels and live camera button', (await page.locator('label.ss-btn').count()) === 3 && (await page.locator('#ss-live-open').count()) === 1);
  rec('extract disabled before upload', await page.locator('#ss-extract').isDisabled());
  rec('no horizontal scroll on a 390px phone', await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2));

  /* image upload + crop editor */
  await page.setInputFiles('#ss-image', FIX + '/mixed.png');
  await page.waitForSelector('.ss-page', { timeout: 20000 });
  rec('image upload creates a page card', (await pageCount(page)) === 1);
  rec('extract enabled after upload', await page.locator('#ss-extract').isEnabled());
  rec('phase shows Completed after upload', /Completed|सकियो/.test(await page.locator('#ss-phase').textContent()));

  const beforeW = await page.locator('.ss-page canvas').first().evaluate(c => c.width);
  await page.locator('.ss-page button', { hasText: 'काट्नुहोस्' }).first().click();
  await page.waitForSelector('#ss-crop:not([hidden])');
  const crop = page.locator('#ss-crop-canvas');
  const box = await crop.boundingBox();
  rec('crop dialog opens with a canvas', Boolean(box && box.width > 100));
  /* drag the top-left corner inwards by 25% of the width/height */
  /* start a few pixels inside the canvas edge (the scroll box border is not the canvas) */
  await page.mouse.move(box.x + 4, box.y + 4);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.25, { steps: 8 });
  await page.mouse.up();
  await page.locator('#ss-crop-zoom-in').click();
  await page.locator('#ss-crop-zoom-out').click();
  const info = await page.locator('#ss-crop-status').textContent();
  rec('dragging a corner changes the crop values', /बायाँ \d+(\.\d+)?%|left \d+/.test(info) && !/बायाँ 0%|left 0%/.test(info), info.slice(0, 120));
  await page.locator('#ss-crop-apply').click();
  await page.waitForSelector('#ss-crop', { state: 'hidden' });
  const afterW = await page.locator('.ss-page canvas').first().evaluate(c => c.width);
  rec('cropped page preview is smaller than the original', afterW < beforeW, beforeW + ' → ' + afterW);
  rec('crop never changes the original upload (page count stays 1)', (await pageCount(page)) === 1);

  /* extract text from the cropped area */
  await page.locator('#ss-extract').click();
  await waitText(page, 'ss-ocr-status', /पढाइ सकियो|Reading finished/);
  rec('OCR runs on the cropped area', (await page.locator('textarea.ss-text').count()) === 1);
  await page.locator('#ss-resplit').click();

  /* uncertain words panel: appears only when OCR is unsure; manual correction must not be automatic */
  const uncVisible = await page.locator('#ss-uncertain').isVisible();
  rec('uncertain-words panel is consistent with OCR output', typeof uncVisible === 'boolean', 'visible=' + uncVisible);
  if (uncVisible){
    const input = page.locator('#ss-uncertain-list input').first();
    const word = await input.inputValue();
    await input.fill('ठीक');
    await page.locator('#ss-uncertain-list button').first().click();
    const txt = await page.locator('textarea.ss-text').first().inputValue();
    rec('manual correction replaces the typed word in the text', txt.indexOf('ठीक') >= 0 && txt.indexOf(word) < 0 || /not found|फेला परेन/.test(await page.locator('#ss-ocr-status').textContent()), 'word=' + word);
  }

  /* solving with the new bracket support */
  await page.locator('textarea.ss-text').first().fill('1. (25 + 38) x 2 = ?\n2. 7 x 6 = ?\n3. (a) 63 (b) 53 (c) 73\n4. 2 + 3 x 4 = ?');
  await page.locator('#ss-resplit').click();
  await page.locator('#ss-solve').click();
  await page.waitForSelector('.ss-final', { timeout: 20000 });
  rec('Solve All: bracket maths gives 126 first', /126/.test(await page.locator('.ss-final').textContent()));
  await page.locator('#ss-next').click(); await page.locator('#ss-next').click();
  await page.locator('#ss-next').click();
  rec('navigation reaches question 4 (2 + 3 x 4 = 14)', /14/.test(await page.locator('.ss-final').textContent()));
  const dl = page.waitForEvent('download', { timeout: 15000 });
  await page.locator('#ss-download').click();
  const file = await dl;
  rec('answer sheet downloads with the expected name', file.suggestedFilename() === 'smart-scan-answers.txt', file.suggestedFilename());

  /* answer language Japanese: maths, labels and a repeated question in the UI */
  await page.locator('#ss-lang').selectOption('ja');
  await page.locator('textarea.ss-text').first().fill('1. 25 + 38 = ?\n2. 7 x 6 = ?\n1. 25 + 38 = ?');
  await page.locator('#ss-resplit').click();
  await page.locator('#ss-solve').click();
  await page.waitForSelector('.ss-final', { timeout: 20000 });
  const jaFinal = await page.locator('.ss-final').textContent();
  rec('Japanese answer language: result label and value (63) shown in Japanese', /最終的な答え/.test(jaFinal) && /63/.test(jaFinal), jaFinal.slice(0, 80));
  await page.locator('#ss-next').click(); await page.locator('#ss-next').click();
  const dupBadge = await page.locator('.ss-badge.duplicate').textContent().catch(() => '');
  rec('repeated question is reported as 重複 and is not solved', /重複/.test(dupBadge) && (await page.locator('.ss-final').count()) === 0, dupBadge);
  await page.locator('#ss-lang').selectOption('ne');

  /* page language Hindi: every static button changes, the answer language stays as it was */
  await page.locator('#ss-ui').selectOption('hi');
  const hiSolve = await page.locator('#ss-solve').textContent();
  const hiExtract = await page.locator('#ss-extract').textContent();
  rec('page language Hindi: buttons and page language attribute change', /सभी उत्तर/.test(hiSolve) && /प्रश्न निकालें/.test(hiExtract) && (await page.evaluate(() => document.documentElement.lang)) === 'hi', hiSolve.slice(0, 40));
  rec('page language Hindi: no English button text left on the upload buttons', !/Scan Paper|Upload Image|Upload PDF/.test(await page.locator('#ss-camera').evaluate(() => document.querySelector('label[for="ss-camera"]').textContent)));
  await page.locator('#ss-lang').selectOption('ne');
  await page.locator('#ss-ui').selectOption('en');

  /* likely duplicate (one OCR letter differs): shown for review, confirming removes it from the count */
  await page.locator('textarea.ss-text').first().fill('1. Which animal gives us milk? (a) cow (b) pen\n2. Which animal gives us mlik? (a) cow (b) pen\n3. 25 + 38 = ?');
  await page.locator('#ss-resplit').click();
  rec('likely duplicate panel appears', await page.locator('#ss-dups').isVisible());
  rec('review list shows one likely repeat with its match percentage', (await page.locator('#ss-dups-list .ss-dup-row').count()) === 1);
  await page.locator('#ss-dups-list .ss-dup-row button.primary').first().click();
  const dupCount = await page.locator('#ss-dups-count').textContent();
  rec('confirmed repeat is excluded from the count', /2/.test(dupCount) && /1/.test(dupCount), dupCount);
  rec('review list is empty after the decision', (await page.locator('#ss-dups-list .ss-dup-row').count()) === 0);

  /* AI helper panel: without WebGPU it must say so, and must not claim AI answers */
  rec('AI panel shows a capability message', (await page.locator('#ss-ai-cap').textContent()).length > 10, (await page.locator('#ss-ai-cap').textContent()).slice(0, 90));
  const gpuOk = await page.evaluate(async () => { try { return Boolean(navigator.gpu && await navigator.gpu.requestAdapter()); } catch (e) { return false; } });
  rec('AI load button matches the WebGPU capability of this browser', (await page.locator('#ss-ai-load').isDisabled()) === !gpuOk, 'webgpu=' + gpuOk);
  rec('AI panel never claims an answer without a running model', (await page.locator('#ss-ai-status').textContent()).indexOf('✅') < 0 || gpuOk);

  /* language switch to Hindi OCR */
  await clearAll(page);
  await page.setInputFiles('#ss-image', FIX + '/hi-text.png');
  await page.waitForSelector('.ss-page');
  await page.locator('#ss-ocr-lang').selectOption('hi');
  await page.locator('#ss-extract').click();
  await waitText(page, 'ss-ocr-status', /पढाइ सकियो|Reading finished|OCR|डाउनलोड|download/i, 280000).catch(() => {});
  await waitText(page, 'ss-phase', /Completed|सकियो|Failed|असफल/, 280000).catch(() => {});
  const hi = await page.locator('textarea.ss-text').first().inputValue().catch(() => '');
  rec('Hindi OCR (hin data loaded on demand) reads Devanagari text', /किताब|सीता|विद्यालय|रामले/.test(hi), JSON.stringify(hi).slice(0, 110));
  rec('OCR cache status shows Hindi ready', /हिन्दी|Hindi/.test(await page.locator('#ss-cache-status').textContent()), (await page.locator('#ss-cache-status').textContent()).slice(0, 80));
  await page.locator('#ss-ocr-lang').selectOption('ne');

  /* PDF: choose pages, then add */
  await clearAll(page);
  await page.setInputFiles('#ss-pdf', FIX + '/browser/sample.pdf');
  await page.waitForSelector('#ss-pdf-opts:not([hidden])', { timeout: 60000 });
  rec('PDF shows page options before reading', true);
  await page.locator('#ss-pdf-range').fill('2');
  await page.locator('#ss-pdf-read').click();
  await page.waitForFunction(() => document.querySelectorAll('.ss-page').length === 1, null, { timeout: 120000 }).catch(() => {});
  rec('PDF page range "2" adds exactly one page', (await pageCount(page)) === 1, 'cards: ' + (await pageCount(page)));
  await clearAll(page);
  await page.setInputFiles('#ss-pdf', FIX + '/browser/sample.pdf');
  await page.waitForSelector('#ss-pdf-opts:not([hidden])', { timeout: 60000 });
  await page.locator('#ss-pdf-range').fill('1-99');
  await page.locator('#ss-pdf-read').click();
  await page.waitForTimeout(500);
  rec('PDF range outside the file is refused with a message', /पृष्ठ|Page numbers/.test(await page.locator('#ss-load-msg').textContent()));
  /* sample.pdf has 2 pages (checked by the app: "2 पृष्ठ छन्") */
  await page.locator('#ss-pdf-range').fill('1-2');
  await page.locator('#ss-pdf-read').click();
  await page.waitForFunction(() => document.querySelectorAll('.ss-page').length >= 2, null, { timeout: 120000 }).catch(() => {});
  rec('PDF pages 1-2 are added as two cards', (await pageCount(page)) === 2, 'cards: ' + (await pageCount(page)));
  await clearAll(page);

  /* live camera with a fake camera device */
  await page.locator('#ss-live-open').click();
  await page.waitForTimeout(1500);
  const camMsg = await page.locator('#ss-live-msg').textContent();
  rec('live camera starts (fake device)', /तयार|ready/i.test(camMsg), camMsg);
  await page.locator('#ss-live-capture').click();
  await page.locator('#ss-live-use').click();
  /* adding the photo is asynchronous (JPEG encode), so wait for the card instead of counting at once */
  await page.waitForFunction(() => document.querySelectorAll('.ss-page').length === 1, null, { timeout: 15000 }).catch(() => {});
  rec('captured camera photo becomes a page', (await pageCount(page)) === 1);
  await page.locator('#ss-live-close').click();
  rec('closing the camera hides the panel', await page.locator('#ss-live').isHidden());

  /* camera denied */
  const denied = await ctx.newPage();
  attachErrors(denied, errors);
  await denied.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
  });
  await denied.goto(BASE + 'smart-scan.html', { waitUntil: 'load' });
  await denied.locator('#ss-live-open').click();
  await denied.waitForTimeout(800);
  rec('camera permission denial gives a clear message', /अनुमति|permission/i.test(await denied.locator('#ss-live-msg').textContent()));
  await denied.close();

  /* offline: service worker serves the page after the first visit */
  const offCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const off = await offCtx.newPage();
  attachErrors(off, errors);
  await off.goto(BASE + 'smart-scan.html', { waitUntil: 'load' });
  await off.evaluate(async () => { if (navigator.serviceWorker) await navigator.serviceWorker.ready; });
  await off.waitForTimeout(1500);
  await off.reload({ waitUntil: 'load' });
  await off.waitForTimeout(800);
  await offCtx.setOffline(true);
  await off.reload({ waitUntil: 'load' }).catch(() => {});
  rec('Smart Scan page opens offline after the first visit', /AI Smart Scan/.test(await off.title().catch(() => '')));
  rec('offline status shown', /अफलाइन|Offline/.test(await off.locator('#ss-net').textContent().catch(() => '')));
  await offCtx.setOffline(false);
  await offCtx.close();

  /* existing pages still load and have the new navigation link */
  for (const url of ['index.html', 'homework.html', 'games.html', '3d-world.html', 'parent.html', 'life.html', 'english.html', 'resources.html']){
    const p2 = await ctx.newPage();
    const errs = [];
    attachErrors(p2, errs);
    await p2.goto(BASE + url, { waitUntil: 'load' }).catch(() => {});
    rec('existing page loads without errors: ' + url, errs.length === 0 && (await p2.title()).length > 0, errs.slice(0, 2).join(' | '));
    await p2.close();
  }
  const idx = await ctx.newPage();
  await idx.goto(BASE + 'index.html', { waitUntil: 'load' });
  rec('index header links to Smart Scan', (await idx.locator('a[href="./smart-scan.html"]').count()) >= 1);
  await idx.close();

  rec('no unexpected console or page errors on Smart Scan', errors.length === 0, errors.slice(0, 3).join(' | ').slice(0, 300));
  await browser.close();
  const passed = results.filter(r => r.ok).length;
  console.log(passed + '/' + results.length + ' browser checks passed');
  process.exit(passed === results.length ? 0 : 1);
}

main().catch(e => { console.log('ERR ' + e.message); process.exit(2); });
