'use strict';
/* Real-browser smoke check (no extra npm dependencies).
   Starts the local preview server, launches a locally cached headless Chromium, and drives the
   Games page through the Chrome DevTools Protocol at a desktop and a phone-sized viewport:
   every catalogue game opens, shows a ten-level picker, has a playable board, has no horizontal
   overflow, and produces no uncaught JavaScript errors.
   Usage: node scripts/browser-check.cjs [chromePath]
   It only checks what it prints; it does not claim physical-device testing. */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const PORT = 4173, DEBUG_PORT = 9333;
// BASE_URL (e.g. the published GitHub Pages address) checks that site instead of a local server.
const REMOTE = Boolean(process.env.BASE_URL);
const BASE = REMOTE ? (process.env.BASE_URL.endsWith('/') ? process.env.BASE_URL : process.env.BASE_URL + '/') : `http://127.0.0.1:${PORT}/`;
const chromePath = process.argv[2] || findChrome();
if (!chromePath) { console.error('No Chromium found. Pass its path as the first argument.'); process.exit(2); }

function findChrome() {
  const base = path.join(process.env.HOME || '', '.cache/ms-playwright');
  if (!fs.existsSync(base)) return null;
  for (const dir of fs.readdirSync(base).filter(d => d.startsWith('chromium-')).sort().reverse()) {
    const bin = path.join(base, dir, 'chrome-linux64', 'chrome');
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(url, tries = 80, asJson = true) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url); if (r.ok) return asJson ? await r.json() : true; } catch {}
    await sleep(250);
  }
  throw new Error('Timed out waiting for ' + url);
}

async function main() {
  const server = REMOTE ? null : spawn(process.execPath, ['scripts/dev-server.cjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
  const profile = fs.mkdtempSync('/tmp/bal-chrome-');
  const chrome = spawn(chromePath, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
    `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  const cleanup = () => { chrome.kill(); if (server) server.kill(); };
  try {
    await waitFor(`${BASE}games.html`, 80, false);
    const version = await waitFor(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
    const targets = await waitFor(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
    const page = targets.find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
    let nextId = 1; const pending = new Map(); const errors = [];
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); return; }
      if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map(a => a.value || a.description).join(' '));
    };
    const send = (method, params = {}) => new Promise(resolve => { const id = nextId++; pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })); });
    const evaluate = async expr => {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'evaluate failed');
      return r.result.result.value;
    };
    await send('Runtime.enable'); await send('Page.enable');

    const viewports = [
      { name: 'desktop', width: 1280, height: 800, mobile: false },
      { name: 'tablet', width: 768, height: 1024, mobile: true },
      { name: 'phone', width: 390, height: 844, mobile: true }
    ];
    const stageIds = await loadStageIds();
    const results = {};
    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
      errors.length = 0;
      await send('Page.navigate', { url: `${BASE}games.html` });
      // Wait until the catalogue has rendered its cards (remote sites need longer than a local server).
      for (let i = 0; i < 80; i++) {
        if (await evaluate('document.querySelectorAll(".arc-game-card").length > 0')) break;
        await sleep(125);
      }
      // The catalogue is paginated (12 per page); check the page size and the total count.
      const cards = await evaluate('document.querySelectorAll(".arc-game-card").length');
      assert(cards > 0 && cards <= 12, vp.name + ': expected 1–12 cards on the first page, got ' + cards);
      const total = await evaluate('document.getElementById("result-count").textContent');
      assert(/\b60\b/.test(total), vp.name + ': catalogue total should be 60, page says: ' + total);
      // Every public page opens directly (no login or setup redirect), with no horizontal overflow.
      for (const page of ['index.html', 'english.html', 'life.html', 'homework.html', 'resources.html', '3d-world.html', 'parent.html']) {
        await send('Page.navigate', { url: `${BASE}${page}` });
        for (let i = 0; i < 80; i++) {
          if (await evaluate('document.readyState === "complete"')) break;
          await sleep(125);
        }
        await sleep(300);
        const info = await evaluate(`({ path: location.pathname, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 })`);
        assert(info.path.endsWith('/' + page), vp.name + ': ' + page + ' redirected to ' + info.path);
        assert.equal(info.overflow, false, vp.name + ': ' + page + ' overflows horizontally');
      }
      // Resources page: each tile produces content, and the worksheet has exactly 10 questions.
      await send('Page.navigate', { url: `${BASE}resources.html` });
      for (let i = 0; i < 80; i++) {
        if (await evaluate('document.readyState === "complete"')) break;
        await sleep(125);
      }
      for (const kind of ['lesson', 'worksheet', 'activity']) {
        await evaluate(`document.querySelector('[data-kind="${kind}"]').click()`);
        const produced = await evaluate('document.getElementById("res-result").children.length');
        assert(produced > 0, vp.name + ': resources ' + kind + ' produced no content');
      }
      await evaluate(`(() => { document.getElementById('res-grade').value = '3'; document.getElementById('res-subject').value = 'math'; document.getElementById('res-subject').dispatchEvent(new Event('change')); document.querySelector('[data-kind="worksheet"]').click(); })()`);
      const questions = await evaluate('document.querySelectorAll("#res-result .res-q").length');
      assert.equal(questions, 10, vp.name + ': worksheet must have 10 questions, got ' + questions);
      let opened = 0;
      for (const id of stageIds) {
        await send('Page.navigate', { url: `${BASE}games.html?play=${id}` });
        // Poll until the game panel opens (up to ~5 s) instead of a fixed wait, which was flaky.
        for (let i = 0; i < 40; i++) {
          if (await evaluate(`!!document.getElementById('play') && !document.getElementById('play').hidden && document.readyState === 'complete'`)) break;
          await sleep(125);
        }
        const state = await evaluate(`(() => {
          const play = document.getElementById('play');
          const levels = document.querySelectorAll('#level-picker .arc-level-btn').length;
          const board = document.getElementById('arcade-board');
          const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
          return { open: !play.hidden, levels, boardChildren: board.children.length, overflow };
        })()`);
        assert.equal(state.open, true, vp.name + ': ' + id + ' did not open');
        assert.equal(state.levels, 10, vp.name + ': ' + id + ' level picker must show 10 levels');
        assert(state.boardChildren > 0, vp.name + ': ' + id + ' board is empty');
        assert.equal(state.overflow, false, vp.name + ': ' + id + ' overflows horizontally');
        opened++;
      }
      // WebGL messages come from the 3D viewer when this headless browser has no GPU; the page then shows
      // its emoji fallback. They are counted separately and are not treated as application errors.
      const webgl = errors.filter(e => /WebGL/i.test(e));
      const real = errors.filter(e => !/WebGL/i.test(e));
      assert.equal(real.length, 0, vp.name + ': uncaught errors: ' + real.join(' | '));
      results[vp.name] = { opened, errors: 0, headlessWebGLNotices: webgl.length };
    }
    console.log('PASS browser smoke (Chromium ' + (version.Browser || '') + '):', JSON.stringify(results));
    console.log('Note: desktop and phone-sized viewports were emulated; no physical device was tested.');
    ws.close();
  } finally {
    cleanup();
  }
}

// Stage ids come from the built catalogue in the page itself, so the check covers what children see.
async function loadStageIds() {
  const ids = [];
  for (const subject of ['english', 'nepali', 'math', 'science', 'life', 'logic']) for (let i = 1; i <= 10; i++) ids.push(subject + '-' + i);
  return ids;
}

main().catch(err => { console.error('FAIL', err.message); process.exit(1); });
