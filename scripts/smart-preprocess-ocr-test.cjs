'use strict';
/* Preprocessing effect on OCR (developer tool, not part of npm test).
   Renders known question lines, degrades them (dark, uneven light, blur, low resolution, rotation),
   then OCRs three candidates: the original, the binarized preprocessing, and the gentle preprocessing
   (no binarization). The chooser keeps the candidate with the highest mean line confidence.
   Needs dev-only packages (see scripts/smart-scan-ocr-test.cjs):
     NODE_PATH=/tmp/ocr-tools/node_modules node scripts/smart-preprocess-ocr-test.cjs */
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas, GlobalFonts, ImageData } = require('@napi-rs/canvas');
const { createWorker } = require('tesseract.js');
const core = require('../smart-ocr-core.js');
const P = require('../smart-preprocess.js');

const ROOT = path.resolve(__dirname, '..');
const FONT = process.env.NOTO_DEVA_FONT || '/tmp/ocr-fixtures/NotoSansDevanagari.ttf';
const OUT = process.env.OCR_TEST_OUT || '/tmp/ocr-fixtures';
GlobalFonts.registerFromPath(FONT, 'NotoDeva');

const SETS = {
  'ne-paper': ['प्रश्न १. तलको गणित हल गर्नुहोस्।', '१. (25 + 38) × 2 = ?', '२. ९० - २७ = ?', '३. (a) 63 (b) 53 (c) 73', '४. 2 + 3 x 4 = ?', '५. नेपालको राजधानी काठमाडौं हो। (सही / गलत)'],
  'ascii-math': ['1. 25 + 38 = ?', '2. 7 x 6 = ?', '3. 90 - 27 = ?', '4. 2 + 3 x 4 = ?']
};

function renderLines(lines){
  const c = createCanvas(1100, 80 + lines.length * 90);
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#111111'; g.font = '44px NotoDeva';
  lines.forEach((l, i) => g.fillText(l, 40, 90 + i * 90));
  return c;
}
/* Degradations: each takes a canvas and returns a canvas. */
function pixelMap(c, f){
  const g = c.getContext('2d');
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++){
    const p = (y * c.width + x) * 4;
    const k = f(x, y);
    d[p] = Math.min(255, d[p] * k); d[p + 1] = Math.min(255, d[p + 1] * k); d[p + 2] = Math.min(255, d[p + 2] * k);
  }
  g.putImageData(img, 0, 0);
  return c;
}
function copyCanvas(c){ const n = createCanvas(c.width, c.height); n.getContext('2d').drawImage(c, 0, 0); return n; }
const DEGRADE = {
  clean: c => c,
  dark: c => pixelMap(copyCanvas(c), () => 0.38),
  'uneven light': c => pixelMap(copyCanvas(c), (x, y) => 0.45 + 0.55 * x / c.width),
  blurred: c => {
    const n = copyCanvas(c), g = n.getContext('2d');
    g.filter = 'blur(2.5px)';
    const m = createCanvas(c.width, c.height); m.getContext('2d').filter = 'blur(2.5px)';
    m.getContext('2d').drawImage(c, 0, 0);
    return m;
  },
  'low resolution': c => {
    const s = createCanvas(Math.round(c.width * 0.3), Math.round(c.height * 0.3));
    s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
    const o = createCanvas(c.width, c.height);
    o.getContext('2d').imageSmoothingEnabled = false;
    o.getContext('2d').drawImage(s, 0, 0, o.width, o.height);
    return o;
  },
  rotated: c => {
    const o = createCanvas(c.width, c.height), g = o.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, o.width, o.height);
    g.translate(c.width / 2, c.height / 2); g.rotate(3 * Math.PI / 180); g.translate(-c.width / 2, -c.height / 2);
    g.drawImage(c, 0, 0);
    return o;
  }
};

/* Turn a canvas into the grey-level RGBA array used by smart-preprocess.js and back. */
function fromCanvas(c){ return c.getContext('2d').getImageData(0, 0, c.width, c.height).data; }
function toCanvas(rgba, w, h){
  const c = createCanvas(w, h);
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba), w, h), 0, 0);
  return c;
}
function similarity(a, b){
  const x = a.replace(/\s+/g, ''), y = b.replace(/\s+/g, '');
  const m = x.length, n = y.length;
  if (!m && !n) return 1;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++){
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}
function score(lines, truth){
  const sims = truth.map((t, i) => similarity(t, lines[i] ? lines[i].text : ''));
  const confs = lines.map(l => l.conf);
  return { sim: sims.reduce((s, v) => s + v, 0) / truth.length, conf: confs.length ? confs.reduce((s, v) => s + v, 0) / confs.length : 0 };
}

async function main(){
  const worker = await createWorker(['nep', 'eng'], 1, { langPath: path.join(ROOT, 'assets', 'ocr'), gzip: true, cacheMethod: 'none' });
  const rows = [];
  for (const [setName, truth] of Object.entries(SETS)){
    const base = renderLines(truth);
    for (const [dName, degrade] of Object.entries(DEGRADE)){
      const orig = degrade(base);
      const w = orig.width, h = orig.height;
      const rgba = fromCanvas(orig);
      const bin = P.preprocess(rgba, w, h, { binarize: true });
      const gentle = P.preprocess(rgba, w, h, { binarize: false });
      const cands = {
        original: orig,
        preprocessed: toCanvas(bin.rgba, w, h),
        gentle: toCanvas(gentle.rgba, w, h)
      };
      const res = {};
      for (const [cName, canvas] of Object.entries(cands)){
        const t0 = Date.now();
        const r = await worker.recognize(canvas.toBuffer('image/png'), {}, { blocks: true });
        res[cName] = Object.assign(score(core.linesFromResult(r.data), truth), { ms: Date.now() - t0 });
      }
      const chosen = Object.keys(res).reduce((a, b) => (res[b].conf > res[a].conf ? b : a));
      rows.push({ set: setName, degradation: dName, skew: bin.skew, res, chosen, chosenSim: res[chosen].sim });
      console.log(setName.padEnd(12) + dName.padEnd(15) + ' original ' + res.original.sim.toFixed(2) + ' | binarized ' + res.preprocessed.sim.toFixed(2) + ' | gentle ' + res.gentle.sim.toFixed(2) + ' | chooser picks ' + chosen + ' (' + res[chosen].sim.toFixed(2) + ')');
    }
  }
  await worker.terminate();
  const avg = key => rows.reduce((s, r) => s + r.res[key].sim, 0) / rows.length;
  const chooserAvg = rows.reduce((s, r) => s + r.chosenSim, 0) / rows.length;
  const summary = { original: avg('original'), binarized: avg('preprocessed'), gentle: avg('gentle'), chooser: chooserAvg, cases: rows.length };
  console.log('\nMean similarity over ' + rows.length + ' cases: original ' + summary.original.toFixed(3) + ' | binarized ' + summary.binarized.toFixed(3) + ' | gentle ' + summary.gentle.toFixed(3) + ' | chooser ' + summary.chooser.toFixed(3));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'preprocess-report.json'), JSON.stringify({ summary, rows }, null, 2));
  console.log('report written to ' + path.join(OUT, 'preprocess-report.json'));
}
main().catch(e => { console.error(e); process.exit(1); });
