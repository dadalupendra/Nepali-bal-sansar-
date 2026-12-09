'use strict';
/* Smart Scan OCR accuracy check (developer tool, not part of npm test).
   Renders known question lines with Noto Sans Devanagari, runs the two OCR passes with the
   vendored language data in assets/ocr, combines them with smart-ocr-core.js, and reports accuracy.
   Needs dev-only packages: tesseract.js@7 and @napi-rs/canvas (install them outside this repo, then set
   NODE_PATH to their node_modules folder). Usage:
     NODE_PATH=/path/to/node_modules node scripts/smart-scan-ocr-test.cjs [fontFile.ttf] */
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const { createWorker } = require('tesseract.js');
const core = require('../smart-ocr-core.js');
const BalSmartSolve = require('../smart-solve.js');

const ROOT = path.resolve(__dirname, '..');
const FONT = process.argv[2] || process.env.NOTO_DEVA_FONT || '/tmp/ocr-fixtures/NotoSansDevanagari.ttf';
const OUT = process.env.OCR_TEST_OUT || '/tmp/ocr-fixtures';
GlobalFonts.registerFromPath(FONT, 'NotoDeva');

const CASES = [
  { id: 'eng-mcq', truth: ['1. What is 25 + 38?', '2. Which is an animal? (a) cat (b) pen'] },
  { id: 'ne-text', truth: ['रामले एउटा किताब किने।', 'सीता विद्यालय जान्छिन्।', '१. किताब भनेको के हो?'] },
  { id: 'ne-sentences', truth: ['नेपाल हाम्रो प्यारो देश हो।', 'विद्यालयमा शिक्षकले पढाउनुहुन्छ।', 'हामी रोज बिहान खेल्छौं।', 'आमाले भात पकाउनुभयो।'] },
  { id: 'ascii-math', truth: ['1. 25 + 38 = ?', '2. 7 x 6 = ?', '3. 90 - 27 = ?', '4. 2 + 3 x 4 = ?'] },
  { id: 'deva-math', truth: ['१. २५ + ३८ = ?', '२. ७ × ६ = ?'] },
  { id: 'mixed', truth: ['१. किताब: 25 + 38 = ?', '२. रामसँग 7 x 6 वटा कलम छन्।'] },
  { id: 'ne-paper', truth: [
    'प्रश्न १. तलको गणित हल गर्नुहोस्।',
    '१. (25 + 38) × 2 = ?',
    '२. ९० - २७ = ?',
    '३. (a) 63 (b) 53 (c) 73',
    '४. 2 + 3 x 4 = ?',
    '५. नेपालको राजधानी काठमाडौं हो। (सही / गलत)'
  ], expected: { '१': '126', '२': '63', '४': '14' } }
];

function render(lines, file){
  const c = createCanvas(1100, 80 + lines.length * 90);
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#111111'; g.font = '44px NotoDeva';
  lines.forEach((l, i) => g.fillText(l, 40, 90 + i * 90));
  fs.writeFileSync(file, c.toBuffer('image/png'));
  return file;
}

/* Normalised similarity: 1 - levenshtein / max length. */
function similarity(a, b){
  const x = a.replace(/\s+/g, ''), y = b.replace(/\s+/g, '');
  const m = x.length, n = y.length;
  if (!m && !n) return 1;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++){
    const cur = [i];
    for (let j = 1; j <= n; j++){
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}

async function main(){
  const langPath = path.join(ROOT, 'assets', 'ocr');
  const opts = { langPath, gzip: true, cacheMethod: 'none' };
  const pairA = await createWorker(['nep', 'eng'], 1, opts);
  const pairB = await createWorker(['eng'], 1, opts);
  const report = [];
  for (const c of CASES){
    const img = render(c.truth, path.join(OUT, c.id + '.png'));
    const a = await pairA.recognize(img, {}, { blocks: true });
    const b = await pairB.recognize(img, {}, { blocks: true });
    const lineA = core.linesFromResult(a.data), lineB = core.linesFromResult(b.data);
    const combined = core.combineLines(lineA, lineB).map(l => l.text);
    const rows = c.truth.map((t, i) => ({
      truth: t,
      nepEng: lineA[i] ? lineA[i].text : '',
      engOnly: lineB[i] ? lineB[i].text : '',
      combined: combined[i] || ''
    }));
    const avg = key => rows.reduce((s, r) => s + similarity(r.truth, r[key]), 0) / rows.length;
    const text = combined.join('\n');
    const solved = c.expected ? BalSmartSolve.solveAll(BalSmartSolve.splitQuestions(text), 'ne') : null;
    const e2e = c.expected ? Object.keys(c.expected).map(no => {
      const r = solved.find(q => String(q.no) === String(BalSmartSolve.toAsciiDigits(no)));
      return { no, expected: c.expected[no], got: r ? r.finalAnswer : null, ok: Boolean(r && String(r.finalAnswer) === c.expected[no]) };
    }) : null;
    report.push({ id: c.id, rows, nepEng: avg('nepEng'), engOnly: avg('engOnly'), combined: avg('combined'), e2e });
  }
  await pairA.terminate(); await pairB.terminate();
  for (const r of report){
    console.log('\n== ' + r.id + '  similarity: nep+eng ' + r.nepEng.toFixed(2) + ' | eng ' + r.engOnly.toFixed(2) + ' | combined ' + r.combined.toFixed(2));
    r.rows.forEach(row => console.log('  truth:    ' + row.truth + '\n  nep+eng:  ' + row.nepEng + '\n  eng:      ' + row.engOnly + '\n  combined: ' + row.combined));
    if (r.e2e) r.e2e.forEach(x => console.log('  answer Q' + x.no + ': expected ' + x.expected + ', got ' + x.got + (x.ok ? '  OK' : '  WRONG')));
  }
  fs.writeFileSync(path.join(OUT, 'ocr-report.json'), JSON.stringify(report, null, 2));
  console.log('\nreport written to ' + path.join(OUT, 'ocr-report.json'));
}

main().catch(e => { console.error(e); process.exit(1); });
