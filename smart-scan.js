/* AI Smart Scan & Solve: page controller.
   Everything runs in this browser. Images and PDF pages are never sent anywhere.
   Uses Tesseract.js (assets/ocr) for OCR, pdf.js (assets/pdf) for PDF pages, and smart-solve.js for answers. */
(function(){
'use strict';

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_PDF_PAGES = 10;
const MAX_PAGES = 20;
const OCR_MIN_WIDTH = 1400;

const $ = id => document.getElementById(id);
const L = {
  ne: {
    pageNo: 'पृष्ठ', remove: 'हटाउनुहोस्', up: 'माथि', down: 'तल', rotate: 'घुमाउनुहोस्', rescan: 'फेरि स्क्यान',
    bright: 'उज्यालो', contrast: 'कन्ट्रास्ट', cropT: 'माथिबाट काट्नुहोस्', cropB: 'तलबाट काट्नुहोस्', cropL: 'बायाँबाट काट्नुहोस्', cropR: 'दायाँबाट काट्नुहोस्',
    tooMany: 'एकपटकमा {n} वटासम्म मात्र राख्न सकिन्छ।', tooBig: 'फाइल धेरै ठूलो छ (१५ MB सम्म)।', badType: 'यो फाइल प्रकार समर्थित छैन।',
    pdfCap: 'PDF मा {n} पृष्ठ छन्। पहिलो {m} पृष्ठ मात्र पढिनेछ।', pdfFail: 'PDF पढ्न सकिएन।', imgFail: 'यो फोटो पढ्न सकिएन।',
    loading: 'लोड हुँदैछ…', none: 'अहिलेसम्म कुनै पृष्ठ छैन।', noText: 'कुनै पाठ भेटिएन। फोटो फेरि खिच्नुहोस्।',
    ocrProgress: 'पृष्ठ {i} / {n} पढ्दै… (नेपाली र English)', ocrDone: 'पढाइ सकियो। ⚠ लाइन जाँच गर्नुहोस्।',
    noQ: 'कुनै प्रश्न भेटिएन। पाठ सच्याएर फेरि प्रयास गर्नुहोस्।', solving: 'उत्तर निकाल्दै…', solved: 'उत्तर तयार छ।',
    qCount: '{n} वटा प्रश्न भेटियो।', statusSolved: '✅ उत्तर', statusCheck: '⚠ जाँच गर्नुहोस्', statusUnresolved: '❔ निकाल्न सकिएन',
    finalLabel: 'अन्तिम उत्तर', stepsLabel: 'चरणहरू', conceptsLabel: 'मुख्य अवधारणा', original: 'मूल प्रश्न', lowLabel: 'OCR ले स्पष्ट पढ्न सकेन',
    sheetTitle: 'AI Smart Scan & Solve — उत्तर पत्र', sheetDate: 'मिति', sheetNote: 'यो उत्तर यही उपकरणमा तयार भएको हो। जाँच गर्न आमाबाबु वा शिक्षकलाई देखाउनुहोस्।',
    prev: '← अघिल्लो', next: 'अर्को →', pos: '{i} / {n}', explain: 'चरण देखाउनुहोस्', cleared: 'सबै हटाइयो।',
    wrong: 'अन्य विकल्प', unsupportedLang: 'यो भाषा यो संस्करणमा अफलाइन उपलब्ध छैन।', pdfLoading: 'PDF पढ्दै…',
    pdfPage: 'PDF पृष्ठ {i} तयार हुँदैछ…'
  },
  en: {
    pageNo: 'Page', remove: 'Remove', up: 'Up', down: 'Down', rotate: 'Rotate', rescan: 'Scan again',
    bright: 'Brightness', contrast: 'Contrast', cropT: 'Crop top', cropB: 'Crop bottom', cropL: 'Crop left', cropR: 'Crop right',
    tooMany: 'You can add up to {n} pages at a time.', tooBig: 'This file is too large (up to 15 MB).', badType: 'This file type is not supported.',
    pdfCap: 'This PDF has {n} pages. Only the first {m} will be read.', pdfFail: 'Could not read this PDF.', imgFail: 'Could not read this image.',
    loading: 'Loading…', none: 'No pages yet.', noText: 'No text found. Please take the photo again.',
    ocrProgress: 'Reading page {i} of {n} (Nepali and English)…', ocrDone: 'Reading finished. Check the lines marked ⚠.',
    noQ: 'No questions found. Edit the text and try again.', solving: 'Working out answers…', solved: 'Answers are ready.',
    qCount: '{n} question(s) found.', statusSolved: '✅ Answer', statusCheck: '⚠ Please check', statusUnresolved: '❔ Not solved',
    finalLabel: 'Final answer', stepsLabel: 'Steps', conceptsLabel: 'Key idea', original: 'Original question', lowLabel: 'OCR was not sure about this line',
    sheetTitle: 'AI Smart Scan & Solve — Answer sheet', sheetDate: 'Date', sheetNote: 'These answers were made on this device. Ask a parent or teacher to check them.',
    prev: '← Previous', next: 'Next →', pos: '{i} / {n}', explain: 'Explain Answer', cleared: 'Everything was cleared.',
    wrong: 'Other options', unsupportedLang: 'This language is not available offline in this version.', pdfLoading: 'Reading PDF…',
    pdfPage: 'Preparing PDF page {i}…'
  }
};

const state = {
  pages: [], nextId: 1, texts: [], questions: [], results: [], current: 0,
  lang: 'ne', ui: 'ne', busy: false, workers: null
};

function t(key, vars){
  let s = (L[state.ui] || L.ne)[key] || key;
  if (vars) Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
  return s;
}
function setStatus(id, msg){ $(id).textContent = msg || ''; }
function el(tag, attrs, children){
  const n = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach(k => {
    if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) return;
    if (k === 'text') n.textContent = attrs[k];
    else if (k === 'html') n.innerHTML = attrs[k];
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]);
    else n.setAttribute(k, attrs[k]);
  });
  (children || []).forEach(c => { if (c) n.appendChild(c); });
  return n;
}

/* ---------- page images ---------- */
function canvasFrom(source, maxSide){
  let w = source.width, h = source.height;
  const k = maxSide && Math.max(w, h) > maxSide ? maxSide / Math.max(w, h) : 1;
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
  return c;
}
/* Output size after crop and rotation (before any enlargement). */
function baseSize(page){
  const src = page.source;
  const cw = Math.max(1, Math.round(src.width * (100 - page.crop.l - page.crop.r) / 100));
  const ch = Math.max(1, Math.round(src.height * (100 - page.crop.t - page.crop.b) / 100));
  const swap = page.rotation % 360 === 90 || page.rotation % 360 === 270;
  return swap ? { w: ch, h: cw } : { w: cw, h: ch };
}
/* Crop, rotate and adjust brightness/contrast. scale > 1 enlarges small text for OCR. */
function renderPage(page, scale){
  const src = page.source, k = scale || 1;
  const cx = Math.round(src.width * page.crop.l / 100), cy = Math.round(src.height * page.crop.t / 100);
  const cw = Math.max(1, Math.round(src.width * (100 - page.crop.l - page.crop.r) / 100));
  const ch = Math.max(1, Math.round(src.height * (100 - page.crop.t - page.crop.b) / 100));
  const cropped = document.createElement('canvas');
  cropped.width = Math.max(1, Math.round(cw * k)); cropped.height = Math.max(1, Math.round(ch * k));
  cropped.getContext('2d').drawImage(src, cx, cy, cw, ch, 0, 0, cropped.width, cropped.height);
  const quarter = ((page.rotation % 360) + 360) % 360;
  const swap = quarter === 90 || quarter === 270;
  const out = document.createElement('canvas');
  out.width = swap ? cropped.height : cropped.width;
  out.height = swap ? cropped.width : cropped.height;
  const g = out.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, out.width, out.height);
  g.translate(out.width / 2, out.height / 2);
  g.rotate(quarter * Math.PI / 180);
  g.drawImage(cropped, -cropped.width / 2, -cropped.height / 2);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const img = g.getImageData(0, 0, out.width, out.height);
  const d = img.data;
  const c = page.contrast / 100, b = (page.brightness - 100) * 2;
  for (let i = 0; i < d.length; i += 4){
    for (let j = 0; j < 3; j++){
      const v = (d[i + j] - 128) * c + 128 + b;
      d[i + j] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
  }
  g.putImageData(img, 0, 0);
  return out;
}
function previewCanvas(page){ return renderPage(page, Math.min(1, 900 / Math.max(page.source.width, page.source.height))); }

/* ---------- loading files ---------- */
async function loadImageFile(file){
  if (file.size > MAX_FILE_BYTES) throw new Error(t('tooBig'));
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error(t('badType'));
  let bmp;
  try { bmp = await createImageBitmap(file); }
  catch (e){ throw new Error(t('imgFail')); }
  return canvasFrom(bmp, 2600);
}
async function loadPdfFile(file){
  if (file.size > MAX_FILE_BYTES) throw new Error(t('tooBig'));
  setStatus('ss-load-msg', t('pdfLoading'));
  let pdfjs;
  try { pdfjs = await import('./assets/pdf/pdf.min.mjs'); }
  catch (e){ throw new Error(t('pdfFail')); }
  pdfjs.GlobalWorkerOptions.workerSrc = './assets/pdf/pdf.worker.min.mjs';
  const data = new Uint8Array(await file.arrayBuffer());
  let doc;
  try { doc = await pdfjs.getDocument({ data }).promise; }
  catch (e){ throw new Error(t('pdfFail')); }
  const count = Math.min(doc.numPages, MAX_PDF_PAGES);
  if (doc.numPages > MAX_PDF_PAGES) setStatus('ss-load-msg', t('pdfCap', { n: doc.numPages, m: MAX_PDF_PAGES }));
  const out = [];
  for (let i = 1; i <= count; i++){
    setStatus('ss-load-msg', t('pdfPage', { i }));
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 2 });
    const c = document.createElement('canvas');
    c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    out.push({ canvas: c, name: file.name + ' · ' + i });
  }
  return out;
}
function addPage(source, name){
  state.pages.push({ id: state.nextId++, name, source, rotation: 0, brightness: 100, contrast: 100, crop: { t: 0, b: 0, l: 0, r: 0 }, text: null });
}

async function handleFiles(files, kind){
  if (state.busy) return;
  const list = Array.from(files || []);
  if (!list.length) return;
  state.busy = true;
  try {
    for (const file of list){
      if (state.pages.length >= MAX_PAGES){ setStatus('ss-load-msg', t('tooMany', { n: MAX_PAGES })); break; }
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)){
        const pages = await loadPdfFile(file);
        pages.forEach(p => { if (state.pages.length < MAX_PAGES) addPage(p.canvas, p.name); });
      } else {
        const c = await loadImageFile(file);
        addPage(c, file.name || ('Photo ' + state.nextId));
      }
    }
    setStatus('ss-load-msg', '');
    resetAnswers(false);
    renderPages();
  } catch (e){
    setStatus('ss-load-msg', e.message || t('imgFail'));
  } finally {
    state.busy = false;
    $('ss-camera').value = ''; $('ss-image').value = ''; $('ss-pdf').value = '';
    renderPages();
  }
}

/* ---------- page cards ---------- */
function renderPages(){
  const box = $('ss-pages');
  box.innerHTML = '';
  $('ss-pages-empty').hidden = state.pages.length > 0;
  state.pages.forEach((page, idx) => {
    const cv = el('canvas', { 'aria-label': t('pageNo') + ' ' + (idx + 1) });
    const card = el('article', { class: 'ss-page' }, [
      el('h3', { text: t('pageNo') + ' ' + (idx + 1) + ' · ' + page.name }),
      cv,
      el('div', { class: 'ss-row' }, [
        el('button', { type: 'button', class: 'secondary', text: '⟳ ' + t('rotate'), onclick: () => { page.rotation = (page.rotation + 90) % 360; refreshPage(page, cv); } }),
        el('button', { type: 'button', class: 'secondary', text: '↑ ' + t('up'), disabled: idx === 0 ? 'disabled' : null, onclick: () => move(idx, -1) }),
        el('button', { type: 'button', class: 'secondary', text: '↓ ' + t('down'), disabled: idx === state.pages.length - 1 ? 'disabled' : null, onclick: () => move(idx, 1) }),
        el('button', { type: 'button', class: 'secondary', text: '✕ ' + t('remove'), onclick: () => removePage(idx) }),
        el('button', { type: 'button', class: 'secondary', text: '↻ ' + t('rescan'), onclick: () => rescanPage(idx) })
      ]),
      el('div', { class: 'ss-controls' }, [
        slider(t('bright'), 50, 150, page.brightness, v => { page.brightness = v; refreshPage(page, cv); }),
        slider(t('contrast'), 50, 150, page.contrast, v => { page.contrast = v; refreshPage(page, cv); }),
        slider(t('cropT'), 0, 30, page.crop.t, v => { page.crop.t = v; refreshPage(page, cv); }),
        slider(t('cropB'), 0, 30, page.crop.b, v => { page.crop.b = v; refreshPage(page, cv); }),
        slider(t('cropL'), 0, 30, page.crop.l, v => { page.crop.l = v; refreshPage(page, cv); }),
        slider(t('cropR'), 0, 30, page.crop.r, v => { page.crop.r = v; refreshPage(page, cv); })
      ])
    ]);
    box.appendChild(card);
    refreshPage(page, cv);
  });
  $('ss-extract').disabled = state.pages.length === 0 || state.busy;
}
let sliderSeq = 0;
function slider(label, min, max, value, onInput){
  const id = 'ss-slider-' + (++sliderSeq);
  const input = el('input', { type: 'range', min: String(min), max: String(max), value: String(value), id });
  input.addEventListener('input', () => onInput(Number(input.value)));
  return el('label', { for: id }, [document.createTextNode(label + ' '), input]);
}
function refreshPage(page, cv){
  const pv = previewCanvas(page);
  cv.width = pv.width; cv.height = pv.height;
  cv.getContext('2d').drawImage(pv, 0, 0);
}
function move(idx, dir){
  const j = idx + dir;
  if (j < 0 || j >= state.pages.length) return;
  const tmp = state.pages[idx]; state.pages[idx] = state.pages[j]; state.pages[j] = tmp;
  state.texts = []; resetAnswers(true); renderPages();
}
function removePage(idx){
  state.pages.splice(idx, 1);
  state.texts = []; resetAnswers(true); renderPages();
}

/* ---------- OCR ---------- */
function ocrOptions(){
  return {
    workerPath: './assets/ocr/worker.min.js',
    corePath: './assets/ocr/',
    langPath: './assets/ocr/',
    gzip: true,
    logger: () => {}
  };
}
async function ensureWorkers(){
  if (state.workers) return state.workers;
  if (typeof Tesseract === 'undefined') throw new Error('OCR library not loaded');
  const a = await Tesseract.createWorker(['nep', 'eng'], 1, ocrOptions());
  const b = await Tesseract.createWorker(['eng'], 1, ocrOptions());
  state.workers = { a, b };
  return state.workers;
}
async function ocrPage(page, workers){
  const base = baseSize(page);
  const scale = Math.max(1, Math.min(2, OCR_MIN_WIDTH / Math.max(1, Math.min(base.w, base.h))));
  const img = renderPage(page, scale);
  const ra = await workers.a.recognize(img, {}, { blocks: true });
  const rb = await workers.b.recognize(img, {}, { blocks: true });
  const lines = BalSmartOcr.combineLines(BalSmartOcr.linesFromResult(ra.data), BalSmartOcr.linesFromResult(rb.data));
  return BalSmartOcr.toEditorText(lines);
}
async function extractAll(){
  if (state.busy || !state.pages.length) return;
  state.busy = true; $('ss-extract').disabled = true;
  resetAnswers(true);
  try {
    setStatus('ss-ocr-status', t('loading'));
    const workers = await ensureWorkers();
    state.texts = [];
    for (let i = 0; i < state.pages.length; i++){
      setStatus('ss-ocr-status', t('ocrProgress', { i: i + 1, n: state.pages.length }));
      state.texts.push(await ocrPage(state.pages[i], workers));
    }
    setStatus('ss-ocr-status', t('ocrDone'));
    renderTexts();
    resplit();
  } catch (e){
    setStatus('ss-ocr-status', (e && e.message) || 'OCR error');
  } finally {
    state.busy = false; $('ss-extract').disabled = state.pages.length === 0;
  }
}
async function rescanPage(idx){
  if (state.busy || !state.pages[idx]) return;
  state.busy = true;
  try {
    setStatus('ss-ocr-status', t('ocrProgress', { i: idx + 1, n: state.pages.length }));
    const workers = await ensureWorkers();
    state.texts[idx] = await ocrPage(state.pages[idx], workers);
    renderTexts();
    resetAnswers(true);
    setStatus('ss-ocr-status', t('ocrDone'));
  } catch (e){
    setStatus('ss-ocr-status', (e && e.message) || 'OCR error');
  } finally {
    state.busy = false;
  }
}
function renderTexts(){
  const box = $('ss-texts');
  box.innerHTML = '';
  state.texts.forEach((txt, i) => {
    const area = el('textarea', { class: 'ss-text', 'aria-label': t('pageNo') + ' ' + (i + 1) + ' text', 'data-page': String(i) });
    area.value = txt;
    area.addEventListener('input', () => { state.texts[i] = area.value; });
    box.appendChild(el('div', {}, [el('h3', { text: t('pageNo') + ' ' + (i + 1) }), area]));
  });
  $('ss-resplit').disabled = state.texts.length === 0;
  $('ss-solve').disabled = true;
}
function resplit(){
  const all = state.texts.join('\n');
  state.questions = BalSmartSolve.splitQuestions(all);
  state.results = []; state.current = 0;
  if (!state.questions.length){
    setStatus('ss-solve-status', t('noQ'));
    $('ss-solve').disabled = true;
  } else {
    setStatus('ss-solve-status', t('qCount', { n: state.questions.length }));
    $('ss-solve').disabled = false;
  }
  renderResults();
}

/* ---------- solving and results ---------- */
function solveAllNow(){
  if (!state.questions.length) return;
  state.results = BalSmartSolve.solveAll(state.questions, state.lang);
  state.current = 0;
  setStatus('ss-solve-status', t('solved'));
  renderResults();
}
function statusBadge(r){
  const cls = r.status === 'solved' ? 'solved' : r.status === 'check' ? 'check' : 'unresolved';
  const text = r.status === 'solved' ? t('statusSolved') : r.status === 'check' ? t('statusCheck') : t('statusUnresolved');
  return el('span', { class: 'ss-badge ' + cls, text });
}
function renderResults(){
  const box = $('ss-results');
  box.innerHTML = '';
  const tools = $('ss-results-tools');
  const actions = $('ss-result-actions');
  if (!state.results.length){
    tools.hidden = true; actions.hidden = !state.pages.length;
    $('ss-download').disabled = true;
    return;
  }
  tools.hidden = false; actions.hidden = false; $('ss-download').disabled = false;
  const n = state.results.length;
  const r = state.results[state.current];
  $('ss-pos').textContent = t('pos', { i: state.current + 1, n });
  $('ss-prev').disabled = state.current === 0;
  $('ss-next').disabled = state.current >= n - 1;
  const explain = $('ss-explain').checked;
  const cardChildren = [];
  cardChildren.push(el('header', {}, [el('strong', { text: 'Q' + (r.no || (state.current + 1)) }), statusBadge(r)]));
  if (state.questions[state.current] && state.questions[state.current].lowConfidence){
    cardChildren.push(el('p', { class: 'ss-note', text: '⚠ ' + t('lowLabel') }));
  }
  cardChildren.push(el('p', { class: 'muted', text: t('original') }));
  cardChildren.push(el('div', { class: 'ss-original', text: r.original }));
  if (r.finalAnswer !== null && r.finalAnswer !== undefined){
    cardChildren.push(el('div', { class: 'ss-final', role: 'status' }, [el('span', { text: t('finalLabel') }), document.createTextNode(String(r.finalAnswer))]));
  }
  if (r.note) cardChildren.push(el('p', { class: 'ss-note', text: r.note }));
  if (explain && r.steps && r.steps.length){
    cardChildren.push(el('p', { class: 'muted', text: t('stepsLabel') }));
    cardChildren.push(el('ol', { class: 'ss-steps' }, r.steps.map(s => el('li', { text: s }))));
  }
  if (explain && r.explanation) cardChildren.push(el('p', { text: r.explanation }));
  if (explain && r.concepts && r.concepts.length){
    cardChildren.push(el('p', { class: 'muted', text: t('conceptsLabel') }));
    cardChildren.push(el('ul', {}, r.concepts.map(c => el('li', { text: c }))));
  }
  if (explain && r.wrongOptions && r.wrongOptions.length){
    cardChildren.push(el('p', { class: 'muted', text: t('wrong') }));
    cardChildren.push(el('ul', {}, r.wrongOptions.map(w => el('li', { text: w.label + ') ' + w.text + ' — ' + w.why }))));
  }
  box.appendChild(el('article', { class: 'ss-q' }, cardChildren));
}

/* ---------- answer sheet ---------- */
function answerSheetText(){
  const lines = [t('sheetTitle'), t('sheetDate') + ': ' + new Date().toISOString().slice(0, 10), t('sheetNote'), ''];
  state.results.forEach(r => {
    lines.push('Q' + (r.no || '') + ' [' + (r.status === 'solved' ? t('statusSolved') : r.status === 'check' ? t('statusCheck') : t('statusUnresolved')) + ']');
    lines.push(t('original') + ': ' + r.original);
    if (r.finalAnswer !== null && r.finalAnswer !== undefined) lines.push(t('finalLabel') + ': ' + r.finalAnswer);
    if (r.steps && r.steps.length) lines.push(t('stepsLabel') + ': ' + r.steps.join(' → '));
    if (r.explanation) lines.push(r.explanation);
    if (r.concepts && r.concepts.length) lines.push(t('conceptsLabel') + ': ' + r.concepts.join(' | '));
    if (r.note) lines.push('⚠ ' + r.note);
    lines.push('');
  });
  return lines.join('\n');
}
function downloadSheet(){
  const blob = new Blob(['﻿' + answerSheetText()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: 'smart-scan-answers.txt' });
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
}

/* ---------- reset ---------- */
function resetAnswers(keepQuestions){
  state.results = []; state.current = 0;
  if (!keepQuestions){ state.questions = []; }
  renderResults();
}
function clearScan(){
  state.pages = []; state.texts = []; state.questions = []; state.results = []; state.current = 0;
  renderPages(); renderTexts(); renderResults();
  $('ss-texts').innerHTML = '';
  setStatus('ss-ocr-status', ''); setStatus('ss-solve-status', ''); setStatus('ss-load-msg', t('cleared'));
  $('ss-solve').disabled = true; $('ss-resplit').disabled = true;
  $('ss-result-actions').hidden = true;
}

/* ---------- wiring ---------- */
function init(){
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ne';
  state.ui = lang;
  $('ss-camera').addEventListener('change', e => handleFiles(e.target.files, 'camera'));
  $('ss-image').addEventListener('change', e => handleFiles(e.target.files, 'image'));
  $('ss-pdf').addEventListener('change', e => handleFiles(e.target.files, 'pdf'));
  $('ss-extract').addEventListener('click', extractAll);
  $('ss-resplit').addEventListener('click', resplit);
  $('ss-solve').addEventListener('click', solveAllNow);
  $('ss-lang').addEventListener('change', e => {
    state.lang = e.target.value;
    if (state.results.length) solveAllNow();
  });
  $('ss-prev').addEventListener('click', () => { if (state.current > 0){ state.current--; renderResults(); } });
  $('ss-next').addEventListener('click', () => { if (state.current < state.results.length - 1){ state.current++; renderResults(); } });
  $('ss-explain').addEventListener('change', renderResults);
  $('ss-download').addEventListener('click', downloadSheet);
  $('ss-clear').addEventListener('click', clearScan);
  renderPages(); renderResults();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
