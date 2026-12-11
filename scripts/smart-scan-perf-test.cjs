'use strict';
/* Smart Scan large PDF measurements (developer tool, not part of npm test). Headless Chromium, real page.
   Measures per page count N: load time, JS heap, longest frame gap (responsiveness), and optionally full OCR
   time with answer accuracy read from the downloaded answer sheet. Also checks cancel during load and
   stop during OCR.
   Env: CHROME (chromium binary), NODE_PATH (playwright-core), BASE (default http://127.0.0.1:4180/),
        PDF_DIR (folder with pages-N.pdf from scripts/make-test-pdf.cjs), NS (e.g. "1,10"), OCR ("1" to run OCR),
        OUT (json report path). */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { pageLines } = require('./make-test-pdf.cjs');

const BASE = process.env.BASE || 'http://127.0.0.1:4180/';
const PDF_DIR = process.env.PDF_DIR || '/tmp/perf-pdfs';
const NS = (process.env.NS || '1,10').split(',').map(Number);
const DO_OCR = process.env.OCR === '1';
const OUT = process.env.OUT || '/tmp/perf-pdfs/perf-report.json';
const LIMIT_FOR = n => [5, 10, 20, 50, 100].find(x => x >= n);

/* expected answers in paper order, skipping the repeated question on page 7 */
function expectedAnswers(n){
  const out = [];
  for (let p = 1; p <= n; p++){
    pageLines(p).forEach((q, i) => {
      if (p === 7 && i === 0) return;
      const m = /^(\d+) \+ (\d+) = \?$/.exec(q.text);
      out.push(Number(m[1]) + Number(m[2]));
    });
  }
  return out;
}

function parseSheet(text){
  const blocks = text.split(/\n\s*\n/).filter(b => /\[/.test(b));
  const results = [];
  for (const b of blocks){
    if (/Repeated/.test(b)) { results.push({ dup: true }); continue; }
    const m = /Final answer: (.+)/.exec(b);
    results.push({ dup: false, answer: m ? m[1].trim() : null });
  }
  return results;
}

async function run(browser, n){
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  await page.goto(BASE + 'smart-scan.html', { waitUntil: 'load' });
  await page.waitForFunction(() => 'serviceWorker' in navigator);
  await page.evaluate(() => { window.__gaps = []; let last = performance.now(); const tick = () => { const now = performance.now(); window.__gaps.push(now - last); last = now; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const heap = () => page.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null));
  const report = { pages: n, file: `pages-${n}.pdf` };
  report.heapStartMB = await heap();

  await page.setInputFiles('#ss-pdf', path.join(PDF_DIR, `pages-${n}.pdf`));
  await page.waitForSelector('#ss-pdf-opts:not([hidden])', { timeout: 120000 });
  await page.locator('#ss-pdf-limit').selectOption(String(LIMIT_FOR(n)));
  await page.locator('#ss-pdf-range').fill(`1-${n}`);
  await page.evaluate(() => { window.__gaps = []; });
  const t0 = Date.now();
  await page.locator('#ss-pdf-read').click();
  await page.waitForFunction(k => document.querySelectorAll('.ss-page').length === k, n, { timeout: 900000 });
  report.loadSeconds = (Date.now() - t0) / 1000;
  const gaps = await page.evaluate(() => window.__gaps);
  report.maxFrameGapMs = Math.round(Math.max(...gaps));
  report.framesOver250ms = gaps.filter(g => g > 250).length;
  report.heapAfterLoadMB = await heap();
  report.loadedPages = await page.locator('.ss-page').count();

  /* cancel during load (only meaningful for larger files) */
  if (n >= 50){
    const cancelCheck = await browser.newContext({ acceptDownloads: true });
    const p2 = await cancelCheck.newPage();
    await p2.goto(BASE + 'smart-scan.html', { waitUntil: 'load' });
    await p2.setInputFiles('#ss-pdf', path.join(PDF_DIR, `pages-${n}.pdf`));
    await p2.waitForSelector('#ss-pdf-opts:not([hidden])', { timeout: 120000 });
    await p2.locator('#ss-pdf-limit').selectOption('100');
    await p2.locator('#ss-pdf-range').fill(`1-${n}`);
    await p2.locator('#ss-pdf-read').click();
    await p2.waitForTimeout(2500);
    await p2.locator('#ss-pdf-cancel').click();
    await p2.waitForTimeout(4000);
    report.cancelledAfterLoad = await p2.locator('.ss-page').count();
    report.cancelWorked = report.cancelledAfterLoad < n;
    await cancelCheck.close();
  }

  if (DO_OCR){
    await page.locator('#ss-ocr-lang').selectOption('en');
    await page.locator('#ss-lang').selectOption('en');
    const o0 = Date.now();
    await page.locator('#ss-extract').click();
    await page.waitForFunction(() => !document.getElementById('ss-ocr-stop').hidden, null, { timeout: 60000 });
    await page.waitForFunction(() => document.getElementById('ss-ocr-stop').hidden, null, { timeout: 3600000 });
    report.ocrSeconds = (Date.now() - o0) / 1000;
    report.ocrSecondsPerPage = report.ocrSeconds / n;
    report.heapAfterOcrMB = await heap();
    report.questionsFound = await page.locator('textarea.ss-text').count();
    await page.locator('#ss-solve').click();
    await page.waitForSelector('#ss-results-tools:not([hidden])', { timeout: 120000 });
    const dl = page.waitForEvent('download', { timeout: 120000 });
    await page.locator('#ss-download').click();
    const file = await dl;
    const text = fs.readFileSync(await file.path(), 'utf8');
    const got = parseSheet(text);
    const want = expectedAnswers(n);
    const solvedGot = got.filter(g => !g.dup);
    let correct = 0;
    want.forEach((w, i) => { if (solvedGot[i] && String(solvedGot[i].answer) === String(w)) correct++; });
    report.expectedUnique = want.length;
    report.sheetEntries = got.length;
    report.sheetDuplicates = got.filter(g => g.dup).length;
    report.correctAnswers = correct;
    report.answerAccuracy = Math.round(correct / want.length * 1000) / 1000;
    report.orderPreserved = want.every((w, i) => !solvedGot[i] || String(solvedGot[i].answer) === String(w) || solvedGot[i].answer === null);
  }
  report.pageErrors = errors;
  await ctx.close();
  return report;
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME, args: ['--no-sandbox', '--enable-precise-memory-info'] });
  const out = [];
  try {
    for (const n of NS){
      const r = await run(browser, n);
      out.push(r);
      console.log(JSON.stringify(r));
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log('report written to ' + OUT);
})().catch(e => { console.error(e); process.exit(1); });
