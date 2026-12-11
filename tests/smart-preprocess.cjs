'use strict';
/* Image preprocessing checks (smart-preprocess.js). Pure Node on synthetic pixel arrays. */
const assert = require('node:assert/strict');
const P = require('../smart-preprocess.js');

let passed = 0;
const ok = name => { passed++; console.log('PASS: ' + name); };

/* helpers: build RGBA canvases from a function (x,y) -> grey 0..255 */
const makeGray = (w, h, f) => { const g = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y * w + x] = f(x, y); return g; };
const toRgba = (g, w, h) => { const o = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < g.length; i++){ o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = g[i]; o[i * 4 + 3] = 255; } return o; };
/* Text-like rows: 6 px high dark bars every 20 px, in ~ 2/3 of the width. */
const textLines = (x, y, w0) => { const row = y % 20; return row >= 6 && row < 12 && x > 40 && x < 40 + w0 && ((x >> 3) % 5) !== 4 ? 30 : 245; };
const ink = (g, w, h, f) => { let n = 0; for (let i = 0; i < g.length; i++) if (f(g[i])) n++; return n / g.length; };
/* Rotate a grey image by deg using the library's own rotate (expands nothing, corners become white). */
const W = 600, H = 400;

/* 1. grayscale weights */
{
  const g = P.toGray(new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255]), 3, 1);
  assert.deepEqual(Array.from(g), [76, 150, 29]);
  ok('grayscale uses standard luminance weights');
}

/* 2. contrast stretch on a dull photo */
{
  const g = makeGray(100, 100, (x, y) => 100 + ((x + y) % 50));
  const s = P.stretchContrast(g, 1, 99);
  let mn = 255, mx = 0; for (const v of s){ if (v < mn) mn = v; if (v > mx) mx = v; }
  assert.equal(mn, 0); assert.equal(mx, 255);
  assert.ok(P.quality(s, 100, 100).contrast > P.quality(g, 100, 100).contrast * 2);
  ok('contrast stretch spreads a washed-out image over the full range');
}

/* 3. speck removal deletes isolated dots but keeps 1 px strokes */
{
  const g = makeGray(60, 60, (x, y) => (x === 30 && y === 30 ? 0 : (x === 10 ? 0 : 255)));
  const m = P.despeckle(g, 60, 60);
  assert.equal(m[30 * 60 + 30], 255, 'isolated speck removed');
  assert.equal(m[20 * 60 + 10], 0, 'a 1 px vertical stroke is kept');
  assert.equal(m[10 * 60 + 10], 0, 'stroke end is kept');
  ok('speck removal deletes isolated dots and keeps 1 px strokes (fraction bars, minus signs)');
}

/* 4. adaptive threshold handles a dark shadow where a global threshold fails */
{
  const bg = (x) => 60 + Math.round(x * 160 / W);            // left side dark, right side bright
  const g = makeGray(W, H, (x, y) => textLines(x, y, 500) === 30 ? bg(x) - 70 : bg(x));
  const adaptive = P.adaptiveThreshold(g, W, H, 15, 10);
  const global = g.map(v => (v < 128 ? 0 : 255));
  const isStroke = (x, y) => textLines(x, y, 500) === 30;
  let hit = 0, all = 0, bgInkAdaptive = 0, bgInkGlobal = 0, bgN = 0;
  for (let y = 0; y < H; y++) for (let x = 60; x < 540; x++){
    if (isStroke(x, y)){ all++; if (adaptive[y * W + x] === 0) hit++; }
    else { bgN++; if (adaptive[y * W + x] === 0) bgInkAdaptive++; if (global[y * W + x] === 0) bgInkGlobal++; }
  }
  assert.ok(hit / all > 0.9, 'strokes found on the shadowed side: ' + (hit / all).toFixed(2));
  assert.ok(bgInkAdaptive / bgN < 0.02, 'paper stays white: ' + (bgInkAdaptive / bgN).toFixed(3));
  assert.ok(bgInkGlobal / bgN > 0.2, 'control: a global threshold would blacken the shadow');
  ok('adaptive threshold reads strokes on a shadowed side; a global threshold does not');
}

/* 5. thin mathematical strokes survive binarization (fraction bar, minus sign) */
{
  const g = makeGray(W, H, (x, y) => (y >= 200 && y <= 201 && x >= 150 && x <= 450 ? 40 : 255));
  const out = P.preprocess(toRgba(g, W, H), W, H, { deskew: false, denoise: false, sharpen: false }).rgba;
  let cols = 0;
  for (let x = 150; x <= 450; x++) if (out[(200 * W + x) * 4] === 0 || out[(201 * W + x) * 4] === 0) cols++;
  assert.ok(cols / 301 > 0.95, 'fraction bar kept along its length: ' + (cols / 301).toFixed(2));
  ok('thin fraction bar / minus sign stays continuous after binarization');
}

/* 6. faint pencil stroke (light grey) is not removed */
{
  const g = makeGray(W, H, (x, y) => (y >= 150 && y <= 152 && x >= 100 && x <= 500 ? 190 : 250));
  const out = P.preprocess(toRgba(g, W, H), W, H, { deskew: false, denoise: false, sharpen: false }).rgba;
  let cols = 0;
  for (let x = 100; x <= 500; x++) if (out[(151 * W + x) * 4] === 0) cols++;
  assert.ok(cols / 401 > 0.9, 'light stroke kept: ' + (cols / 401).toFixed(2));
  ok('light-grey printed or pencil strokes are kept after binarization');
}

/* 7. skew: a tilted text block is detected and corrected */
{
  const base = makeGray(W, H, (x, y) => textLines(x, y, 500));
  const tilted = P.rotate(base, W, H, 4);          // content turned by 4 degrees
  const r = P.preprocess(toRgba(tilted, W, H), W, H, { deskew: true, denoise: false, sharpen: false, binarize: false });
  assert.ok(Math.abs(Math.abs(r.skew) - 4) <= 0.6, 'skew estimate close to 4 degrees: ' + r.skew);
  const after = P.toGray(r.rgba, W, H);
  assert.ok(Math.abs(P.estimateSkew(after, W, H, 10, 0.5)) <= 0.5, 'corrected image is level');
  ok('deskew: a 4 degree tilt is detected (' + r.skew + '°) and corrected to level');
}

/* 8. level page keeps zero skew */
{
  const base = makeGray(W, H, (x, y) => textLines(x, y, 500));
  assert.equal(P.estimateSkew(base, W, H, 10, 0.5), 0);
  ok('deskew: a level page is left alone (0°)');
}

/* 9. quality metrics tell blurry, dark and good images apart */
{
  const sharp = makeGray(W, H, (x, y) => textLines(x, y, 500));
  const blurred = new Uint8Array(sharp.length);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){
    let s = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) s += sharp[(y + dy) * W + x + dx];
    blurred[y * W + x] = Math.round(s / 25);
  }
  const qs = P.quality(sharp, W, H), qb = P.quality(blurred, W, H);
  assert.ok(qs.sharpness > qb.sharpness * 3, 'blur lowers sharpness: ' + qs.sharpness + ' vs ' + qb.sharpness);
  assert.equal(P.needsPreprocessing(qb), true, 'blurry image is flagged for preprocessing');
  const dark = sharp.map(v => Math.round(v * 0.25));
  assert.equal(P.needsPreprocessing(P.quality(dark, W, H)), true, 'dark image is flagged');
  const bright = makeGray(W, H, (x, y) => textLines(x, y, 500) === 30 ? 30 : 245);
  assert.equal(P.needsPreprocessing(P.quality(bright, W, H)), false, 'good image is not changed');
  ok('quality: blurred and dark images are flagged; a good image is left as it is');
}

/* 10. degenerate sizes do not crash */
{
  const r = P.preprocess(new Uint8ClampedArray([200, 200, 200, 255]), 1, 1, {});
  assert.equal(r.rgba.length, 4);
  const e = P.preprocess(toRgba(makeGray(20, 20, () => 255), 20, 20), 20, 20, {});
  assert.equal(e.skew, 0);
  ok('tiny and blank images are handled without errors');
}

/* 11. the preprocessed image is black and white only when binarize is on */
{
  const g = makeGray(100, 100, (x, y) => (x + y) % 37 * 6);
  const out = P.preprocess(toRgba(g, 100, 100), 100, 100, { deskew: false }).rgba;
  for (let i = 0; i < out.length; i += 4) assert.ok(out[i] === 0 || out[i] === 255);
  ok('binarized output contains only black (0) and white (255)');
}

console.log('\nAll ' + passed + ' image preprocessing checks passed.');
