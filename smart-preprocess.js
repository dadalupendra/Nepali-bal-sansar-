/* Smart Scan: image preprocessing for OCR (pure functions, no DOM, no network).
   Works on RGBA pixel arrays (Uint8ClampedArray, same layout as ImageData).
   Steps: grayscale -> contrast stretch -> speck removal -> mild sharpening ->
          deskew (projection profile) -> adaptive threshold (binarization).
   The caller decides which result to use: OCR runs on the original too, and the better result wins.
   Exposes window.BalSmartPre (and module.exports in Node tests). */
(function(root){
'use strict';

/* RGBA -> one brightness value per pixel (ITU-R BT.601 weights). */
function toGray(rgba, w, h){
  const g = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < g.length; i++, p += 4){
    g[i] = Math.round(0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]);
  }
  return g;
}

/* Map the darkest lowPct% and brightest highPct% to 0 and 255. Fixes dull or washed-out photos. */
function stretchContrast(g, lowPct, highPct){
  const hist = new Uint32Array(256);
  for (let i = 0; i < g.length; i++) hist[g[i]]++;
  const lo = percentile(hist, g.length, lowPct === undefined ? 1 : lowPct);
  const hi = percentile(hist, g.length, highPct === undefined ? 99 : highPct);
  const out = new Uint8Array(g.length);
  if (hi <= lo) { out.set(g); return out; }
  const k = 255 / (hi - lo);
  for (let i = 0; i < g.length; i++){
    const v = Math.round((g[i] - lo) * k);
    out[i] = v < 0 ? 0 : v > 255 ? 255 : v;
  }
  return out;
}
function percentile(hist, total, pct){
  const target = total * pct / 100;
  let acc = 0;
  for (let v = 0; v < 256; v++){
    acc += hist[v];
    if (acc >= target) return v;
  }
  return 255;
}

/* Removes isolated dark specks (dust, scanner noise): a dark pixel whose 8 neighbours are all light.
   Strokes are never touched, even 1 px wide ones such as fraction bars and minus signs. */
function despeckle(g, w, h){
  const out = g.slice();
  for (let y = 1; y < h - 1; y++){
    for (let x = 1; x < w - 1; x++){
      const i = y * w + x;
      if (g[i] >= 128) continue;
      let lone = true;
      for (let dy = -1; dy <= 1 && lone; dy++) for (let dx = -1; dx <= 1; dx++){
        if (dx || dy){ if (g[i + dy * w + dx] < 200){ lone = false; break; } }
      }
      if (lone) out[i] = 255;
    }
  }
  return out;
}

/* Unsharp mask with a 3x3 box blur. amount 0.5 is mild; larger values add halos. */
function sharpen(g, w, h, amount){
  const a = amount === undefined ? 0.5 : amount;
  const out = new Uint8Array(g.length);
  for (let y = 0; y < h; y++){
    for (let x = 0; x < w; x++){
      let sum = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++){
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        for (let dx = -1; dx <= 1; dx++){
          const xx = x + dx;
          if (xx < 0 || xx >= w) continue;
          sum += g[yy * w + xx]; n++;
        }
      }
      const v0 = g[y * w + x];
      const v = Math.round(v0 + a * (v0 - sum / n));
      out[y * w + x] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
  }
  return out;
}

/* Summed-area table, used for fast local averages. */
function integral(g, w, h){
  const S = new Float64Array((w + 1) * (h + 1));
  for (let y = 1; y <= h; y++){
    let row = 0;
    for (let x = 1; x <= w; x++){
      row += g[(y - 1) * w + (x - 1)];
      S[y * (w + 1) + x] = S[(y - 1) * (w + 1) + x] + row;
    }
  }
  return S;
}

/* Adaptive (local-mean) threshold: a pixel is ink when it is darker than its neighbourhood mean minus C.
   Handles shadows and uneven lighting, which a single global threshold does not. Output: 0 = ink, 255 = paper. */
function adaptiveThreshold(g, w, h, radius, C){
  const r = Math.max(1, Math.round(radius));
  const offset = C === undefined ? 10 : C;
  const S = integral(g, w, h);
  const out = new Uint8Array(g.length);
  for (let y = 0; y < h; y++){
    const y0 = Math.max(0, y - r), y1 = Math.min(h - 1, y + r);
    for (let x = 0; x < w; x++){
      const x0 = Math.max(0, x - r), x1 = Math.min(w - 1, x + r);
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum = S[(y1 + 1) * (w + 1) + (x1 + 1)] - S[y0 * (w + 1) + (x1 + 1)] - S[(y1 + 1) * (w + 1) + x0] + S[y0 * (w + 1) + x0];
      const mean = sum / area;
      out[y * w + x] = g[y * w + x] < mean - offset ? 0 : 255;
    }
  }
  return out;
}

/* Bilinear rotation about the centre; same canvas size; empty corners become white paper. */
function rotate(g, w, h, deg){
  const out = new Uint8Array(g.length).fill(255);
  if (!deg) { out.set(g); return out; }
  const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  for (let y = 0; y < h; y++){
    for (let x = 0; x < w; x++){
      const dx = x - cx, dy = y - cy;
      const sx = c * dx + s * dy + cx, sy = -s * dx + c * dy + cy;
      if (sx < 0 || sy < 0 || sx > w - 1 || sy > h - 1) continue;
      const x0 = Math.floor(sx), y0 = Math.floor(sy);
      const x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
      const fx = sx - x0, fy = sy - y0;
      const v = g[y0 * w + x0] * (1 - fx) * (1 - fy) + g[y0 * w + x1] * fx * (1 - fy) + g[y1 * w + x0] * (1 - fx) * fy + g[y1 * w + x1] * fx * fy;
      out[y * w + x] = Math.round(v);
    }
  }
  return out;
}

/* Nearest-neighbour shrink, used only for the skew search (speed). */
function shrink(g, w, h, maxSide){
  const k = Math.min(1, maxSide / Math.max(w, h));
  const nw = Math.max(1, Math.round(w * k)), nh = Math.max(1, Math.round(h * k));
  const out = new Uint8Array(nw * nh);
  for (let y = 0; y < nh; y++){
    const sy = Math.min(h - 1, Math.floor(y / k));
    for (let x = 0; x < nw; x++){
      out[y * nw + x] = g[sy * w + Math.min(w - 1, Math.floor(x / k))];
    }
  }
  return { g: out, w: nw, h: nh };
}

/* Skew angle in degrees. Text lines are horizontal when the row-sum profile of the ink is sharpest.
   Searches -maxDeg..maxDeg. Returns 0 when the image has too little ink to judge. */
function estimateSkew(g, w, h, maxDeg, stepDeg){
  const limit = maxDeg === undefined ? 10 : maxDeg;
  const step = stepDeg === undefined ? 0.5 : stepDeg;
  const small = shrink(g, w, h, 600);
  const bin = adaptiveThreshold(small.g, small.w, small.h, Math.max(8, Math.round(Math.min(small.w, small.h) / 30)), 12);
  const pts = [];
  for (let y = 0; y < small.h; y++) for (let x = 0; x < small.w; x++){
    if (bin[y * small.w + x] === 0) pts.push(x, y);
  }
  if (pts.length < 200) return 0;
  const cx = small.w / 2, cy = small.h / 2;
  const rows = Math.ceil(Math.hypot(small.w, small.h)) + 2;
  let best = 0, bestScore = -1;
  for (let a = -limit; a <= limit + 1e-9; a += step){
    const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    const prof = new Float64Array(rows);
    for (let i = 0; i < pts.length; i += 2){
      const dx = pts[i] - cx, dy = pts[i + 1] - cy;
      const r = Math.round(-s * dx + c * dy + rows / 2);
      if (r >= 0 && r < rows) prof[r]++;
    }
    let mean = 0;
    for (let r = 0; r < rows; r++) mean += prof[r];
    mean /= rows;
    let v = 0;
    for (let r = 0; r < rows; r++) v += (prof[r] - mean) * (prof[r] - mean);
    if (v > bestScore){ bestScore = v; best = a; }
  }
  return Math.round(best * 10) / 10;
}

/* Sharpness (variance of a 4-neighbour Laplacian) and contrast (standard deviation) of a grey image. */
function quality(g, w, h){
  let mean = 0;
  for (let i = 0; i < g.length; i++) mean += g[i];
  mean /= g.length;
  let varc = 0;
  for (let i = 0; i < g.length; i++) varc += (g[i] - mean) * (g[i] - mean);
  let lap = 0, lap2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++){
    const i = y * w + x;
    const L = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w];
    lap += L; lap2 += L * L; n++;
  }
  const lapMean = n ? lap / n : 0;
  return {
    sharpness: n ? Math.round(lap2 / n - lapMean * lapMean) : 0,
    contrast: Math.round(Math.sqrt(varc / g.length)),
    meanLuma: Math.round(mean)
  };
}

/* Full pipeline. Returns { rgba, width, height, steps, skew, before, after }.
   Options: deskew (default true), maxSkew (10), denoise (true), sharpen (true), binarize (true). */
function preprocess(rgba, w, h, opts){
  const o = Object.assign({ deskew: true, maxSkew: 10, denoise: true, sharpen: true, binarize: true }, opts || {});
  const steps = [];
  let g = toGray(rgba, w, h);
  const before = quality(g, w, h);
  g = stretchContrast(g, 1, 99); steps.push('contrast');
  if (o.denoise){ g = despeckle(g, w, h); steps.push('denoise'); }
  let skew = 0;
  if (o.deskew){
    skew = estimateSkew(g, w, h, o.maxSkew, 0.5);
    if (skew){ g = rotate(g, w, h, -skew); steps.push('deskew ' + skew + '°'); }
  }
  if (o.sharpen){ g = sharpen(g, w, h, 0.5); steps.push('sharpen'); }
  if (o.binarize){
    const r = Math.max(8, Math.round(Math.min(w, h) / 40));
    g = adaptiveThreshold(g, w, h, r, 10); steps.push('threshold');
  }
  const out = new Uint8ClampedArray(w * h * 4);
  for (let i = 0, p = 0; i < g.length; i++, p += 4){ out[p] = out[p + 1] = out[p + 2] = g[i]; out[p + 3] = 255; }
  return { rgba: out, width: w, height: h, steps, skew, before, after: quality(g, w, h) };
}

/* Decide between the original and the preprocessed image before OCR. Blurry or very dark photos
   gain the most from preprocessing; sharp, well-lit ones may lose thin strokes, so OCR tries both. */
function needsPreprocessing(q){
  /* sharpness is divided by contrast squared so that the test does not depend on how dark the ink is */
  const edge = q.sharpness / Math.max(1, q.contrast * q.contrast);
  return edge < 0.5 || q.contrast < 45 || q.meanLuma < 90 || q.meanLuma > 225;
}

const api = { toGray, stretchContrast, despeckle, sharpen, integral, adaptiveThreshold, rotate, estimateSkew, quality, preprocess, needsPreprocessing };
root.BalSmartPre = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
