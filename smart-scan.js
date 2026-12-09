/* AI Smart Scan & Solve: page controller.
   Everything runs in this browser. Images and PDF pages are never sent anywhere.
   OCR: Tesseract.js (assets/ocr). PDF: pdf.js (assets/pdf). Answers: smart-solve.js (exact maths).
   Optional AI: smart-ai.js (WebLLM, loaded only when the user asks). Crop editor: smart-crop.js. */
(function(){
'use strict';

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const PDF_LIMIT_CHOICES = [5, 10, 20, 40];
const MAX_PAGES = 40;
const OCR_MIN_WIDTH = 1400;
const CAMERA_MAX_SIDE = 2000;
const VERSION_PREFIX = 'nepali-bal-sansar-';

const $ = id => document.getElementById(id);
const L = {
  ne: {
    pageNo: 'पृष्ठ', remove: 'हटाउनुहोस्', up: 'माथि', down: 'तल', rotate: 'घुमाउनुहोस्', rescan: 'फेरि स्क्यान', crop: 'काट्नुहोस्',
    bright: 'उज्यालो', contrast: 'कन्ट्रास्ट', cropT: 'माथिबाट काट्नुहोस्', cropB: 'तलबाट काट्नुहोस्', cropL: 'बायाँबाट काट्नुहोस्', cropR: 'दायाँबाट काट्नुहोस्',
    tooMany: 'एकपटकमा {n} वटासम्म मात्र राख्न सकिन्छ।', tooBig: 'फाइल धेरै ठूलो छ (१५ MB सम्म)।', badType: 'यो फाइल प्रकार समर्थित छैन।',
    pdfFail: 'PDF पढ्न सकिएन। फाइल बिग्रिएको वा पासवर्ड लगाइएको हुन सक्छ।', imgFail: 'यो फोटो पढ्न सकिएन।',
    pdfOnePerTime: 'एकपटक एउटै PDF छान्नुहोस्। बाँकी फाइलहरू छोडिए।', pdfInfo: 'यो PDF मा {n} पृष्ठ छन्। छान्नुहोस् (अधिकतम {m})।',
    pdfRangeBad: 'पृष्ठ नम्बर मिलेन। उदाहरण: 1-3, 5 (PDF मा {n} पृष्ठसम्म)।', pdfRangeLimit: 'एकपटकमा अधिकतम {m} पृष्ठ मात्र।',
    pdfKept: 'मूल PDF परिवर्तन गरिएको छैन।',
    loading: 'लोड हुँदैछ…', none: 'अहिलेसम्म कुनै पृष्ठ छैन।', noText: 'कुनै पाठ भेटिएन। फोटो फेरि खिच्नुहोस्।',
    ocrProgress: 'पृष्ठ {i} / {n} पढ्दै… ({lang})', ocrDone: 'पढाइ सकियो। ⚠ लाइन जाँच गर्नुहोस्।',
    ocrLoadFail: 'भाषा डाटा डाउनलोड हुन सकेन। इन्टरनेट जडान गरेर फेरि प्रयास गर्नुहोस्। (OCR ले भाषा फाइल खोज्न सकेन)',
    ocrLangFiles: 'फाइल {files} अफलाइनका लागि तयार छन्।',
    noQ: 'कुनै प्रश्न भेटिएन। पाठ सच्याएर फेरि प्रयास गर्नुहोस्।', solving: 'उत्तर निकाल्दै…', solved: 'उत्तर तयार छ।',
    qCount: '{n} वटा प्रश्न भेटियो।',
    finalLabel: 'अन्तिम उत्तर', stepsLabel: 'चरणहरू', conceptsLabel: 'मुख्य अवधारणा', original: 'मूल प्रश्न', lowLabel: 'OCR ले स्पष्ट पढ्न सकेन',
    sheetTitle: 'AI Smart Scan & Solve — उत्तर पत्र', sheetDate: 'मिति', sheetNote: 'यो उत्तर यही उपकरणमा तयार भएको हो। जाँच गर्न आमाबाबु वा शिक्षकलाई देखाउनुहोस्।',
    prev: '← अघिल्लो', next: 'अर्को →', pos: '{i} / {n}', explain: 'चरण देखाउनुहोस्', cleared: 'सबै हटाइयो।',
    wrong: 'अन्य विकल्प', pdfLoading: 'PDF पढ्दै…', pdfPage: 'PDF पृष्ठ {i} / {n} तयार हुँदैछ…',
    phase: { idle: 'तयार', uploading: 'अपलोड हुँदैछ', loadingOcr: 'OCR लोड हुँदैछ', extracting: 'पाठ निकाल्दै', processingAi: 'AI प्रशोधन', solving: 'उत्तर निकाल्दै', completed: 'सकियो', failed: 'असफल' },
    cropInfo: 'काटिएको भाग: माथि {t}%, तल {b}%, बायाँ {l}%, दायाँ {r}%',
    camNoApi: 'यो ब्राउजरले क्यामेरा खोल्न सक्दैन। "Scan Paper" वा Upload Image प्रयोग गर्नुहोस्।',
    camDenied: 'क्यामेरा अनुमति दिइएन। ब्राउजरको सेटिङमा क्यामेरा अनुमति दिनुहोस्, वा फोटो अपलोड गर्नुहोस्।',
    camNone: 'यो उपकरणमा क्यामेरा भेटिएन। फोटो अपलोड गर्नुहोस्।', camBusy: 'क्यामेरा अर्को एपले प्रयोगमा छ। अर्को एप बन्द गरेर फेरि प्रयास गर्नुहोस्।',
    camFail: 'क्यामेरा खुलेन। फोटो अपलोड गर्नुहोस्।', camOn: 'क्यामेरा तयार छ। फोटो खिच्नुहोस्।', camCaptured: 'फोटो हेर्नुहोस्। राख्न "Use photo" वा फेरि "Retake" थिच्नुहोस्।',
    camNotReady: 'क्यामेरा अझै तयार छैन। केही सेकेन्ड पर्खनुहोस्।', camAdded: 'फोटो थपियो।',
    netOn: '🌐 इन्टरनेट जडान छ', netOff: '📴 अफलाइन: तयार भएका फाइलले काम गर्छ',
    cacheReady: '✅ अफलाइन तयार: {lang}', cacheMissing: '⬇️ पहिलो पटक इन्टरनेट चाहिन्छ: {lang}',
    cacheNone: 'Offline भण्डारण उपलब्ध छैन।',
    uncHead: 'शंकास्पद शब्दहरू', uncEmpty: 'कुनै शंकास्पद शब्द छैन।', uncReplace: 'बदल्नुहोस्', uncNotFound: 'यो शब्द पाठमा फेला परेन।',
    dupNote: 'यस्तै {n} वटा प्रश्न दोहोरिएका छन्; तिनलाई गणना गरिएको छैन।',
    aiChecking: 'AI सहायक जाँच हुँदैछ…', aiNoWebgpu: 'यो ब्राउजरमा WebGPU छैन, त्यसैले AI सहायक चल्दैन। गणित र MCQ गणनाले काम गर्छ। कुनै पनि उत्तर अनुमानले दिइँदैन।',
    aiNoAdapter: 'WebGPU छ, तर यो उपकरणको ग्राफिक्स कार्डले सहयोग गरेन। AI सहायक बन्द छ; गणनाका उत्तर उपलब्ध छन्।',
    aiReady: '✅ AI सहायक तयार छ। यो उपकरणमा मोडेल चल्छ।', aiF16: 'यो उपकरणमा shader-f16 छैन; 1.5B मोडेल उपलब्ध छैन।',
    aiLoad: 'मोडेल डाउनलोड/लोड हुँदैछ…', aiDownloading: 'मोडेल डाउनलोड हुँदैछ: {p}%', aiError: 'AI मोडेल लोड हुन सकेन: {msg}। इन्टरनेट वा मेमोरी जाँच गर्नुहोस्।',
    aiStopped: 'AI बन्द गरियो। मेमोरी खाली भयो।', aiOff: 'AI बन्द छ।', aiBusy: 'AI अहिले काम गर्दैछ। केही पर्खनुहोस्।',
    aiAsk: '🤖 AI सँग सोध्नुहोस्', aiLabel: 'AI सुझाव (गणकले जाँचेको होइन)', aiNote: 'यो AI सुझाव हो, जाँचिएको उत्तर होइन। आमाबाबु वा शिक्षकले जाँच्नुहोस्।',
    aiNeedReady: 'पहिले AI सहायक लोड गर्नुहोस्।', aiNoAnswerLine: 'AI ले अन्तिम उत्तर स्पष्ट रूपमा दिएन।',
    aiNeedMB: 'पहिलो पटक लगभग {mb} MB डाउनलोड हुन सक्छ।'
  },
  en: {
    pageNo: 'Page', remove: 'Remove', up: 'Up', down: 'Down', rotate: 'Rotate', rescan: 'Scan again', crop: 'Crop',
    bright: 'Brightness', contrast: 'Contrast', cropT: 'Crop top', cropB: 'Crop bottom', cropL: 'Crop left', cropR: 'Crop right',
    tooMany: 'You can add up to {n} pages at a time.', tooBig: 'This file is too large (up to 15 MB).', badType: 'This file type is not supported.',
    pdfFail: 'Could not read this PDF. It may be damaged or password-protected.', imgFail: 'Could not read this image.',
    pdfOnePerTime: 'Please choose one PDF at a time. The other files were skipped.', pdfInfo: 'This PDF has {n} pages. Choose up to {m}.',
    pdfRangeBad: 'Page numbers not understood. Example: 1-3, 5 (PDF has {n} pages).', pdfRangeLimit: 'You can read up to {m} pages at a time.',
    pdfKept: 'The original PDF is not changed.',
    loading: 'Loading…', none: 'No pages yet.', noText: 'No text found. Please take the photo again.',
    ocrProgress: 'Reading page {i} of {n} ({lang})…', ocrDone: 'Reading finished. Check the lines marked ⚠.',
    ocrLoadFail: 'Language data could not be downloaded. Connect to the internet once and try again. (OCR could not fetch the language file.)',
    ocrLangFiles: 'Files ready for offline use: {files}.',
    noQ: 'No questions found. Edit the text and try again.', solving: 'Working out answers…', solved: 'Answers are ready.',
    qCount: '{n} question(s) found.',
    finalLabel: 'Final answer', stepsLabel: 'Steps', conceptsLabel: 'Key idea', original: 'Original question', lowLabel: 'OCR was not sure about this line',
    sheetTitle: 'AI Smart Scan & Solve — Answer sheet', sheetDate: 'Date', sheetNote: 'These answers were made on this device. Ask a parent or teacher to check them.',
    prev: '← Previous', next: 'Next →', pos: '{i} / {n}', explain: 'Explain Answer', cleared: 'Everything was cleared.',
    wrong: 'Other options', pdfLoading: 'Reading PDF…', pdfPage: 'Preparing PDF page {i} of {n}…',
    phase: { idle: 'Ready', uploading: 'Uploading', loadingOcr: 'Loading OCR', extracting: 'Extracting text', processingAi: 'Processing AI', solving: 'Solving', completed: 'Completed', failed: 'Failed' },
    cropInfo: 'Cropped area: top {t}%, bottom {b}%, left {l}%, right {r}%',
    camNoApi: 'This browser cannot open the camera. Use "Scan Paper" or Upload Image.',
    camDenied: 'Camera permission was not allowed. Allow the camera in browser settings, or upload a photo.',
    camNone: 'No camera was found on this device. Please upload a photo.', camBusy: 'The camera is being used by another app. Close it and try again.',
    camFail: 'The camera could not start. Please upload a photo.', camOn: 'Camera is ready. Take the photo.', camCaptured: 'Check the photo. Press "Use photo" to keep it, or "Retake".',
    camNotReady: 'The camera is not ready yet. Wait a moment.', camAdded: 'Photo added.',
    netOn: '🌐 Online (only files are downloaded)', netOff: '📴 Offline: files already saved on this device are used',
    cacheReady: '✅ Ready offline: {lang}', cacheMissing: '⬇️ Needs internet the first time: {lang}',
    cacheNone: 'Offline storage is not available in this browser.',
    uncHead: 'Uncertain words', uncEmpty: 'No uncertain words.', uncReplace: 'Replace', uncNotFound: 'This word was not found in the text.',
    dupNote: 'Found {n} repeated question(s); they are not counted.',
    aiChecking: 'Checking the AI helper…', aiNoWebgpu: 'This browser has no WebGPU, so the AI helper cannot run. Maths and multiple-choice answers still work. No answer is guessed.',
    aiNoAdapter: 'WebGPU exists, but this device\'s graphics did not provide an adapter. The AI helper is off; calculated answers still work.',
    aiReady: '✅ AI helper is ready. The model runs on this device.', aiF16: 'This device has no shader-f16; the 1.5B model is not available.',
    aiLoad: 'Downloading / loading the model…', aiDownloading: 'Downloading model: {p}%', aiError: 'The AI model could not load: {msg}. Check the internet connection and device memory.',
    aiStopped: 'AI stopped and memory was freed.', aiOff: 'AI is off.', aiBusy: 'AI is busy. Please wait.',
    aiAsk: '🤖 Ask AI', aiLabel: 'AI suggestion (not checked by the calculator)', aiNote: 'This is an AI suggestion, not a checked answer. A parent or teacher should check it.',
    aiNeedReady: 'Load the AI helper first.', aiNoAnswerLine: 'The AI did not give a clear final answer.',
    aiNeedMB: 'The first download may be about {mb} MB.'
  }
};

const OCR_FILE_LABEL = { ne: 'नेपाली', en: 'English', hi: 'हिन्दी', ja: '日本語', ko: '한국어', zh: '中文' };

const state = {
  pages: [], nextId: 1, texts: [], questions: [], results: [], current: 0,
  lang: 'ne', resultLang: 'ne', ocrLang: 'ne', ui: 'ne', busy: false, workers: {}, uncertain: [],
  pdfPending: null, pdfDoc: null, pdfjs: null,
  live: { stream: null, captured: null, facing: 'environment' },
  ai: { engine: null, status: 'off', model: null, busy: false, cap: null }
};

function t(key, vars){
  const dict = L[state.ui] || L.ne;
  let s = dict[key] !== undefined ? dict[key] : (L.ne[key] !== undefined ? L.ne[key] : key);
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
function yieldFrame(){ return new Promise(r => setTimeout(r, 0)); }

/* Progress states: Uploading, Loading OCR, Extracting Text, Processing AI, Solving, Completed, Failed. */
function setPhase(key, detail, pct){
  const p = t('phase')[key] || key;
  $('ss-phase').textContent = p + (detail ? ' — ' + detail : '');
  const bar = $('ss-progress');
  if (pct === undefined || pct === null){ bar.hidden = true; }
  else { bar.hidden = false; bar.value = Math.max(0, Math.min(100, pct)); }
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
/* Crop, rotate and adjust brightness/contrast. scale > 1 enlarges small text for OCR.
   The original upload (page.source) is never changed. */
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
async function getPdfJs(){
  if (state.pdfjs) return state.pdfjs;
  let pdfjs;
  try { pdfjs = await import('./assets/pdf/pdf.min.mjs'); }
  catch (e){ throw new Error(t('pdfFail')); }
  pdfjs.GlobalWorkerOptions.workerSrc = './assets/pdf/pdf.worker.min.mjs';
  state.pdfjs = pdfjs;
  return pdfjs;
}
/* Opens a PDF and asks which pages to read. The file itself is kept untouched. */
async function openPdf(file){
  if (file.size > MAX_FILE_BYTES) throw new Error(t('tooBig'));
  setPhase('uploading', file.name);
  const pdfjs = await getPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  let doc;
  try { doc = await pdfjs.getDocument({ data }).promise; }
  catch (e){ throw new Error(t('pdfFail')); }
  state.pdfPending = { file, name: file.name, doc, numPages: doc.numPages };
  const limit = Number($('ss-pdf-limit').value) || 10;
  const first = Math.min(doc.numPages, limit);
  $('ss-pdf-range').value = first > 1 ? '1-' + first : '1';
  $('ss-pdf-info').textContent = t('pdfInfo', { n: doc.numPages, m: limit }) + ' ' + t('pdfKept');
  $('ss-pdf-opts').hidden = false;
  $('ss-pdf-range').focus();
  setPhase('idle');
}
/* Render chosen PDF pages one by one, yielding between pages so the page stays responsive. */
async function readPdfPages(){
  const pending = state.pdfPending;
  if (!pending) return;
  const limit = Number($('ss-pdf-limit').value) || 10;
  const parsed = BalSmartOcr.parsePageRanges($('ss-pdf-range').value, pending.numPages);
  if (parsed.error){ setStatus('ss-load-msg', t('pdfRangeBad', { n: pending.numPages })); return; }
  if (parsed.pages.length > limit){ setStatus('ss-load-msg', t('pdfRangeLimit', { m: limit })); return; }
  if (state.pages.length + parsed.pages.length > MAX_PAGES){ setStatus('ss-load-msg', t('tooMany', { n: MAX_PAGES })); return; }
  state.busy = true; updateButtons();
  try {
    const n = parsed.pages.length;
    for (let k = 0; k < n; k++){
      const pageNo = parsed.pages[k];
      setPhase('uploading', t('pdfPage', { i: k + 1, n }), Math.round((k / n) * 100));
      setStatus('ss-load-msg', t('pdfLoading'));
      const page = await pending.doc.getPage(pageNo);
      const vp1 = page.getViewport({ scale: 1 });
      const scale = Math.min(2, 2000 / Math.max(vp1.width, vp1.height));
      const vp = page.getViewport({ scale });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      addPage(c, pending.name + ' · ' + pageNo);
      await yieldFrame();
    }
    setStatus('ss-load-msg', t('pdfKept'));
    state.pdfPending = null;
    $('ss-pdf-opts').hidden = true;
    resetAnswers(false);
    setPhase('completed');
  } catch (e){
    setStatus('ss-load-msg', e.message || t('pdfFail'));
    setPhase('failed', e.message || '');
  } finally {
    state.busy = false; renderPages();
  }
}
function addPage(source, name){
  state.pages.push({ id: state.nextId++, name, source, rotation: 0, brightness: 100, contrast: 100, crop: { t: 0, b: 0, l: 0, r: 0 }, text: null });
}

async function handleFiles(files, kind){
  if (state.busy) return;
  const list = Array.from(files || []);
  if (!list.length) return;
  state.busy = true; updateButtons();
  try {
    const pdfs = list.filter(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    const images = list.filter(f => !pdfs.includes(f));
    if (pdfs.length > 1) setStatus('ss-load-msg', t('pdfOnePerTime'));
    for (const file of images){
      if (state.pages.length >= MAX_PAGES){ setStatus('ss-load-msg', t('tooMany', { n: MAX_PAGES })); break; }
      setPhase('uploading', file.name);
      const c = await loadImageFile(file);
      addPage(c, file.name || ('Photo ' + state.nextId));
    }
    if (pdfs.length){
      state.busy = false;
      await openPdf(pdfs[0]);
      return;
    }
    setStatus('ss-load-msg', '');
    setPhase('completed');
    resetAnswers(false);
  } catch (e){
    setStatus('ss-load-msg', e.message || t('imgFail'));
    setPhase('failed', e.message || '');
  } finally {
    state.busy = false;
    $('ss-camera').value = ''; $('ss-image').value = ''; $('ss-pdf').value = '';
    renderPages();
  }
}

/* ---------- live camera ---------- */
function cameraMessage(err){
  const name = err && err.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') return t('camDenied');
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return t('camNone');
  if (name === 'NotReadableError' || name === 'AbortError') return t('camBusy');
  return t('camFail');
}
async function startCamera(){
  const msg = $('ss-live-msg');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ msg.textContent = t('camNoApi'); return; }
  stopCamera(false);
  msg.textContent = t('loading');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: state.live.facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false
    });
    state.live.stream = stream;
    const v = $('ss-video');
    v.srcObject = stream;
    await v.play().catch(() => {});
    showLiveView(true);
    msg.textContent = t('camOn');
  } catch (err){
    stopCamera(false);
    msg.textContent = cameraMessage(err);
  }
}
function stopCamera(hide){
  const s = state.live.stream;
  if (s) s.getTracks().forEach(tr => tr.stop());
  state.live.stream = null; state.live.captured = null;
  const v = $('ss-video'); if (v) v.srcObject = null;
  if (hide){ $('ss-live').hidden = true; $('ss-live-open').setAttribute('aria-expanded', 'false'); }
  showLiveView(false);
}
function showLiveView(live){
  const hasCapture = Boolean(state.live.captured);
  $('ss-video').hidden = hasCapture;
  $('ss-live-preview').classList.toggle('ss-hidden', !hasCapture);
  $('ss-live-capture').hidden = hasCapture;
  $('ss-live-use').hidden = !hasCapture;
  $('ss-live-retake').hidden = !hasCapture;
  if (live === false && !hasCapture) $('ss-live-msg').textContent = '';
}
function captureFrame(){
  const v = $('ss-video');
  if (!state.live.stream || !v.videoWidth){ $('ss-live-msg').textContent = t('camNotReady'); return; }
  const k = Math.min(1, CAMERA_MAX_SIDE / Math.max(v.videoWidth, v.videoHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  state.live.captured = c;
  const pv = $('ss-live-preview');
  pv.width = c.width; pv.height = c.height;
  pv.getContext('2d').drawImage(c, 0, 0);
  showLiveView(true);
  $('ss-live-msg').textContent = t('camCaptured');
}
function useCaptured(){
  if (!state.live.captured) return;
  addPage(state.live.captured, 'Camera ' + state.nextId);
  state.live.captured = null;
  showLiveView(true);
  $('ss-live-msg').textContent = t('camAdded');
  resetAnswers(false);
  renderPages();
}
function retakeCaptured(){
  state.live.captured = null;
  showLiveView(true);
  $('ss-live-msg').textContent = t('camOn');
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
        el('button', { type: 'button', class: 'secondary', text: '✂️ ' + t('crop'), onclick: () => openCrop(page, cv) }),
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
  updateButtons();
}
function updateButtons(){
  $('ss-extract').disabled = state.pages.length === 0 || state.busy;
  $('ss-solve').disabled = state.busy || !state.questions.length;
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
function openCrop(page, cv){
  if (!window.BalSmartCrop) return;
  window.BalSmartCrop.open({
    page,
    t: t,
    sourceCanvas: p => p.source,
    previewCanvas: (p, rot, crop) => renderPage(Object.assign({}, p, { rotation: rot, crop }), Math.min(1, 700 / Math.max(p.source.width, p.source.height))),
    onApply: (crop, rot) => { page.crop = crop; page.rotation = rot; state.texts = []; resetAnswers(false); refreshPage(page, cv); renderPages(); setStatus('ss-ocr-status', ''); }
  });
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
function langLabel(code){ return OCR_FILE_LABEL[code] || code; }

/* Creates (once) the workers for the selected language. Other languages' workers are stopped to save memory. */
async function ensureWorkers(plan){
  const key = BalSmartOcr.workerKey(plan.primary);
  if (state.workers[key]) return state.workers[key];
  if (typeof Tesseract === 'undefined') throw new Error(t('ocrLoadFail'));
  for (const k of Object.keys(state.workers)){
    const old = state.workers[k];
    try { await old.primary.terminate(); if (old.secondary) await old.secondary.terminate(); } catch (e){ /* ignore */ }
    delete state.workers[k];
  }
  try {
    const primary = await Tesseract.createWorker(plan.primary, 1, ocrOptions());
    const secondary = plan.secondary ? await Tesseract.createWorker(plan.secondary, 1, ocrOptions()) : null;
    state.workers[key] = { primary, secondary };
    return state.workers[key];
  } catch (e){
    throw new Error(t('ocrLoadFail'));
  }
}
async function ocrPage(page, workers){
  const base = baseSize(page);
  const scale = Math.max(1, Math.min(2, OCR_MIN_WIDTH / Math.max(1, Math.min(base.w, base.h))));
  const img = renderPage(page, scale);
  const ra = await workers.primary.recognize(img, {}, { blocks: true });
  let lines;
  if (workers.secondary){
    const rb = await workers.secondary.recognize(img, {}, { blocks: true });
    lines = BalSmartOcr.combineLines(BalSmartOcr.linesFromResult(ra.data), BalSmartOcr.linesFromResult(rb.data));
  } else {
    lines = BalSmartOcr.linesFromResult(ra.data).map(l => ({ text: l.text, conf: l.conf, y0: l.bbox.y0, source: 'primary', low: l.conf < BalSmartOcr.LOW_CONFIDENCE }));
  }
  return { text: BalSmartOcr.toEditorText(lines), uncertain: BalSmartOcr.uncertainWords(ra.data) };
}
async function extractAll(){
  if (state.busy || !state.pages.length) return;
  const plan = BalSmartOcr.ocrPlan(state.ocrLang) || BalSmartOcr.ocrPlan('ne');
  state.busy = true; updateButtons();
  resetAnswers(true);
  try {
    setPhase('loadingOcr', t('ocrLangFiles', { files: plan.files.join(', ') }), 0);
    setStatus('ss-ocr-status', t('loading'));
    const workers = await ensureWorkers(plan);
    state.texts = []; state.uncertain = [];
    setPhase('extracting', '', 0);
    for (let i = 0; i < state.pages.length; i++){
      setStatus('ss-ocr-status', t('ocrProgress', { i: i + 1, n: state.pages.length, lang: langLabel(state.ocrLang) }));
      setPhase('extracting', (i + 1) + ' / ' + state.pages.length, Math.round((i / state.pages.length) * 100));
      const r = await ocrPage(state.pages[i], workers);
      state.texts.push(r.text);
      state.uncertain.push(r.uncertain);
      await yieldFrame();
    }
    setStatus('ss-ocr-status', t('ocrDone'));
    setPhase('completed', '', 100);
    renderTexts();
    resplit();
    refreshCacheStatus();
  } catch (e){
    setStatus('ss-ocr-status', (e && e.message) || t('ocrLoadFail'));
    setPhase('failed', (e && e.message) || '');
  } finally {
    state.busy = false; updateButtons();
  }
}
async function rescanPage(idx){
  if (state.busy || !state.pages[idx]) return;
  const plan = BalSmartOcr.ocrPlan(state.ocrLang) || BalSmartOcr.ocrPlan('ne');
  state.busy = true;
  try {
    setPhase('loadingOcr', '', 0);
    const workers = await ensureWorkers(plan);
    setPhase('extracting', (idx + 1) + ' / ' + state.pages.length, 0);
    const r = await ocrPage(state.pages[idx], workers);
    state.texts[idx] = r.text; state.uncertain[idx] = r.uncertain;
    renderTexts();
    resetAnswers(true);
    setStatus('ss-ocr-status', t('ocrDone'));
    setPhase('completed', '', 100);
  } catch (e){
    setStatus('ss-ocr-status', (e && e.message) || t('ocrLoadFail'));
    setPhase('failed', (e && e.message) || '');
  } finally {
    state.busy = false; updateButtons();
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
  renderUncertain();
}
/* Uncertain words: shown for manual correction. Never replaced automatically. */
function renderUncertain(){
  const box = $('ss-uncertain-list');
  box.innerHTML = '';
  let count = 0;
  state.uncertain.forEach((words, i) => {
    (words || []).forEach(w => {
      count++;
      const input = el('input', { type: 'text', 'aria-label': t('uncReplace') + ': ' + w.text, value: w.text });
      box.appendChild(el('div', { class: 'ss-unc-row' }, [
        el('span', { class: 'ss-unc-word', text: t('pageNo') + ' ' + (i + 1) + ' · ' + w.text + ' (' + w.conf + '%)' }),
        input,
        el('button', { type: 'button', class: 'secondary', text: t('uncReplace'), onclick: () => {
          const next = BalSmartOcr.replaceWord(state.texts[i] || '', w.text, input.value.trim());
          if (next === null){ setStatus('ss-ocr-status', t('uncNotFound')); return; }
          state.texts[i] = next;
          state.uncertain[i] = state.uncertain[i].filter(x => x !== w);
          renderTexts(); resetAnswers(true);
        } })
      ]));
    });
  });
  $('ss-uncertain').hidden = count === 0;
  if (count === 0 && state.texts.length) setStatus('ss-ocr-status', t('ocrDone'));
}
function resplit(){
  /* pages keep their order and number, so questions and duplicates can be reported per page */
  const pages = state.texts.map((text, i) => ({ page: i + 1, text: text || '' }));
  state.questions = BalSmartSolve.splitPages(pages);
  state.results = []; state.current = 0;
  const dups = state.questions.filter(q => q.duplicate).length;
  if (!state.questions.length){
    setStatus('ss-solve-status', t('noQ'));
  } else {
    setStatus('ss-solve-status', t('qCount', { n: state.questions.length - dups }) + (dups ? ' ' + t('dupNote', { n: dups }) : ''));
  }
  renderResults();
  updateButtons();
}

/* ---------- solving and results ---------- */
/* Every answer language has deterministic maths messages (see BalSmartSolve.MSG). */
function solverLang(){ return BalSmartSolve.LANGS.indexOf(state.lang) >= 0 ? state.lang : 'ne'; }
/* Labels for cards and the answer sheet follow the language the answers were written in. */
function resLabels(){ return BalSmartSolve.MSG[state.resultLang || 'ne'].labels; }
function questionPrompt(q){
  const opts = (q.options || []).map(o => o.label + ') ' + o.text).join('\n');
  return (q.text || '') + (opts ? '\n' + opts : '');
}
function solveAllNow(){
  if (!state.questions.length) return;
  setPhase('solving', '', 0);
  state.resultLang = solverLang();
  state.results = BalSmartSolve.solveAll(state.questions, state.resultLang);
  state.current = 0;
  setStatus('ss-solve-status', t('solved'));
  setPhase('completed', '', 100);
  renderResults();
  if (aiReady()) processUnresolvedWithAi();
}
function statusText(r){
  const lab = resLabels();
  return r.status === 'duplicate' ? lab.duplicate : r.status === 'solved' ? lab.solved : r.status === 'check' ? lab.check : r.status === 'ai' ? lab.ai : lab.unresolved;
}
function statusBadge(r){
  const cls = ['solved', 'check', 'ai', 'duplicate'].indexOf(r.status) >= 0 ? r.status : 'unresolved';
  return el('span', { class: 'ss-badge ' + cls, text: statusText(r) });
}
/* "Q2 · Page 1" or the repeated-question label; page is shown when the paper has a page number */
function questionTitle(r){
  const lab = resLabels();
  const head = r.status === 'duplicate' ? lab.duplicate : 'Q' + (r.no || (state.current + 1));
  return r.page ? head + ' · ' + lab.page + ' ' + r.page : head;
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
  cardChildren.push(el('header', {}, [el('strong', { text: questionTitle(r) }), statusBadge(r)]));
  if (state.questions[state.current] && state.questions[state.current].lowConfidence){
    cardChildren.push(el('p', { class: 'ss-note', text: '⚠ ' + t('lowLabel') }));
  }
  cardChildren.push(el('p', { class: 'muted', text: resLabels().original }));
  cardChildren.push(el('div', { class: 'ss-original', text: r.original }));
  if (r.finalAnswer !== null && r.finalAnswer !== undefined){
    cardChildren.push(el('div', { class: 'ss-final', role: 'status' }, [el('span', { text: resLabels().final }), document.createTextNode(String(r.finalAnswer))]));
  }
  if (r.note) cardChildren.push(el('p', { class: 'ss-note', text: r.note }));
  if (explain && r.steps && r.steps.length){
    cardChildren.push(el('p', { class: 'muted', text: resLabels().steps }));
    cardChildren.push(el('ol', { class: 'ss-steps' }, r.steps.map(s => el('li', { text: s }))));
  }
  if (explain && r.explanation && r.status !== 'ai') cardChildren.push(el('p', { text: r.explanation }));
  if (explain && r.concepts && r.concepts.length){
    cardChildren.push(el('p', { class: 'muted', text: resLabels().concepts }));
    cardChildren.push(el('ul', {}, r.concepts.map(c => el('li', { text: c }))));
  }
  if (explain && r.wrongOptions && r.wrongOptions.length){
    cardChildren.push(el('p', { class: 'muted', text: t('wrong') }));
    cardChildren.push(el('ul', {}, r.wrongOptions.map(w => el('li', { text: w.label + ') ' + w.text + ' — ' + w.why }))));
  }
  if (r.aiBody){
    cardChildren.push(el('div', { class: 'ss-ai-block' }, [
      el('p', { class: 'ss-note', text: '🤖 ' + t('aiLabel') }),
      el('p', { text: r.aiBody })
    ]));
  }
  cardChildren.push(el('button', {
    type: 'button', class: 'secondary ss-ask-ai', text: t('aiAsk'),
    disabled: aiReady() && !state.ai.busy ? null : 'disabled',
    onclick: () => askAiFor(state.current)
  }));
  box.appendChild(el('article', { class: 'ss-q' }, cardChildren));
}

/* ---------- AI helper (optional) ---------- */
function aiReady(){ return Boolean(state.ai.engine) && state.ai.status === 'ready'; }
function setAiStatus(msg){ setStatus('ss-ai-status', msg); }
function renderAiCap(){
  const cap = state.ai.cap;
  const box = $('ss-ai-cap');
  if (!cap){ box.textContent = t('aiChecking'); return; }
  if (!cap.ok){ box.textContent = cap.reason === 'no-webgpu' ? t('aiNoWebgpu') : t('aiNoAdapter'); return; }
  box.textContent = t('aiReady').replace('✅ ', '') + (cap.f16 ? '' : ' ' + t('aiF16'));
}
function renderAiModels(){
  const sel = $('ss-ai-model');
  sel.innerHTML = '';
  const models = BalSmartAi.modelsFor(state.ai.cap || { ok: false });
  models.forEach(m => {
    sel.appendChild(el('option', { value: m.id, disabled: m.available ? null : 'disabled', text: m.label + ' (~' + m.sizeMB + ' MB)' + (m.available ? '' : ' — यो उपकरणमा छैन') }));
  });
  const first = models.find(m => m.available);
  if (first) sel.value = first.id;
  $('ss-ai-load').disabled = !first || state.ai.status === 'loading' || state.ai.status === 'ready';
  $('ss-ai-stop').disabled = !state.ai.engine;
}
async function initAi(){
  state.ai.cap = await BalSmartAi.capability(navigator);
  renderAiCap();
  renderAiModels();
  updateButtons();
}
async function loadAi(){
  if (state.ai.status === 'loading' || state.ai.status === 'ready') return;
  const id = $('ss-ai-model').value;
  const model = BalSmartAi.MODELS.find(m => m.id === id);
  if (!model) return;
  state.ai.status = 'loading'; state.ai.model = model;
  $('ss-ai-load').disabled = true;
  const bar = $('ss-ai-progress');
  bar.hidden = false; bar.value = 0;
  setAiStatus(t('aiNeedMB', { mb: model.sizeMB }) + ' ' + t('aiLoad'));
  setPhase('processingAi', model.label, 0);
  try {
    state.ai.engine = await BalSmartAi.load(model, p => {
      const pct = Math.round((p.progress || 0) * 100);
      bar.value = pct;
      setAiStatus(t('aiDownloading', { p: pct }) + ' ' + (p.text || '').slice(0, 120));
      setPhase('processingAi', model.label, pct);
    });
    state.ai.status = 'ready';
    bar.hidden = true;
    setAiStatus(t('aiReady'));
    setPhase('completed', '', 100);
  } catch (e){
    state.ai.engine = null; state.ai.status = 'error';
    bar.hidden = true;
    setAiStatus(t('aiError', { msg: (e && e.message) || '' }));
    setPhase('failed', (e && e.message) || '');
  } finally {
    renderAiModels(); renderResults();
  }
}
async function stopAi(){
  await BalSmartAi.unload(state.ai.engine);
  state.ai.engine = null; state.ai.status = 'off';
  setAiStatus(t('aiStopped'));
  renderAiModels(); renderResults();
}
/* Ask the AI about one question. AI answers are labelled and never change a calculated answer to "solved". */
async function askAiFor(idx){
  const r = state.results[idx];
  const q = state.questions[idx];
  if (!q){ return; }
  if (!aiReady()){ setStatus('ss-solve-status', t('aiNeedReady')); return; }
  if (state.ai.busy){ setStatus('ss-solve-status', t('aiBusy')); return; }
  state.ai.busy = true; renderResults();
  setPhase('processingAi', (idx + 1) + ' / ' + state.questions.length, 50);
  try {
    const out = await BalSmartAi.ask(state.ai.engine, questionPrompt(q), state.lang);
    const body = out.body || out.raw || '';
    if (r && (r.status === 'solved' || r.status === 'check')){
      r.aiBody = body;
    } else {
      state.results[idx] = Object.assign({}, r || { no: q.no, original: q.raw || q.text, steps: [], concepts: [] }, {
        status: 'ai', finalAnswer: out.answer || null, aiBody: body, note: out.answer ? t('aiNote') : t('aiNoAnswerLine')
      });
    }
    setPhase('completed', '', 100);
  } catch (e){
    setPhase('failed', (e && e.message) || '');
    setStatus('ss-solve-status', t('aiError', { msg: (e && e.message) || '' }));
  } finally {
    state.ai.busy = false; renderResults();
  }
}
async function processUnresolvedWithAi(){
  const pending = [];
  state.results.forEach((r, i) => { if (r.status === 'unresolved') pending.push(i); });
  for (let k = 0; k < pending.length; k++){
    if (!aiReady()) break;
    const idx = pending[k];
    setPhase('processingAi', (k + 1) + ' / ' + pending.length, Math.round(((k) / pending.length) * 100));
    await askAiFor(idx);
  }
}

/* ---------- answer sheet ---------- */
function answerSheetText(){
  const lines = [t('sheetTitle'), t('sheetDate') + ': ' + new Date().toISOString().slice(0, 10), t('sheetNote'), ''];
  const lab = resLabels();
  state.results.forEach(r => {
    const head = r.status === 'duplicate' ? lab.duplicate : 'Q' + (r.no || '');
    lines.push(head + (r.page ? ' [' + lab.page + ' ' + r.page + ']' : '') + (r.status === 'duplicate' ? '' : ' [' + statusText(r) + ']'));
    lines.push(lab.original + ': ' + r.original);
    if (r.finalAnswer !== null && r.finalAnswer !== undefined) lines.push(lab.final + ': ' + r.finalAnswer);
    if (r.steps && r.steps.length) lines.push(lab.steps + ': ' + r.steps.join(' → '));
    if (r.explanation && r.status !== 'ai') lines.push(r.explanation);
    if (r.aiBody) lines.push(t('aiLabel') + ': ' + r.aiBody);
    if (r.concepts && r.concepts.length) lines.push(lab.concepts + ': ' + r.concepts.join(' | '));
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

/* ---------- offline status ---------- */
function updateNet(){
  const on = navigator.onLine !== false;
  $('ss-net').textContent = on ? t('netOn') : t('netOff');
}
async function refreshCacheStatus(){
  const box = $('ss-cache-status');
  const plan = BalSmartOcr.ocrPlan(state.ocrLang);
  if (!('caches' in window) || !plan){ box.textContent = t('cacheNone'); return; }
  const names = (await caches.keys()).filter(n => n.indexOf(VERSION_PREFIX) === 0);
  const have = [];
  for (const f of plan.files){
    let found = false;
    for (const n of names){
      const c = await caches.open(n);
      if (await c.match('./assets/ocr/' + f + '.traineddata.gz')){ found = true; break; }
    }
    if (found) have.push(f);
  }
  const missing = plan.files.filter(f => have.indexOf(f) < 0);
  const lang = OCR_FILE_LABEL[state.ocrLang] || state.ocrLang;
  box.textContent = missing.length ? t('cacheMissing', { lang }) : t('cacheReady', { lang });
}

/* ---------- reset ---------- */
function resetAnswers(keepQuestions){
  state.results = []; state.current = 0;
  if (!keepQuestions){ state.questions = []; }
  renderResults();
  updateButtons();
}
function clearScan(){
  stopCamera(true);
  state.pages = []; state.texts = []; state.questions = []; state.results = []; state.current = 0; state.uncertain = [];
  state.pdfPending = null; $('ss-pdf-opts').hidden = true;
  renderPages(); renderTexts(); renderResults();
  $('ss-texts').innerHTML = '';
  setStatus('ss-ocr-status', ''); setStatus('ss-solve-status', ''); setStatus('ss-load-msg', t('cleared'));
  setPhase('idle');
  $('ss-solve').disabled = true; $('ss-resplit').disabled = true;
  $('ss-result-actions').hidden = true;
  $('ss-uncertain').hidden = true;
}

/* ---------- wiring ---------- */
function init(){
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ne';
  state.ui = lang;
  $('ss-camera').addEventListener('change', e => handleFiles(e.target.files, 'camera'));
  $('ss-image').addEventListener('change', e => handleFiles(e.target.files, 'image'));
  $('ss-pdf').addEventListener('change', e => handleFiles(e.target.files, 'pdf'));
  $('ss-live-open').addEventListener('click', () => {
    const open = $('ss-live').hidden;
    $('ss-live').hidden = !open;
    $('ss-live-open').setAttribute('aria-expanded', String(open));
    if (open) startCamera(); else stopCamera(false);
  });
  $('ss-facing').addEventListener('change', e => { state.live.facing = e.target.value; if (state.live.stream) startCamera(); });
  $('ss-live-capture').addEventListener('click', captureFrame);
  $('ss-live-use').addEventListener('click', useCaptured);
  $('ss-live-retake').addEventListener('click', retakeCaptured);
  $('ss-live-close').addEventListener('click', () => stopCamera(true));
  window.addEventListener('pagehide', () => stopCamera(false));
  $('ss-pdf-read').addEventListener('click', readPdfPages);
  $('ss-pdf-cancel').addEventListener('click', () => { state.pdfPending = null; $('ss-pdf-opts').hidden = true; });
  $('ss-pdf-limit').addEventListener('change', () => {
    if (!state.pdfPending) return;
    const limit = Number($('ss-pdf-limit').value) || 10;
    const first = Math.min(state.pdfPending.numPages, limit);
    $('ss-pdf-range').value = first > 1 ? '1-' + first : '1';
    $('ss-pdf-info').textContent = t('pdfInfo', { n: state.pdfPending.numPages, m: limit }) + ' ' + t('pdfKept');
  });
  $('ss-extract').addEventListener('click', extractAll);
  $('ss-ocr-lang').addEventListener('change', e => {
    state.ocrLang = e.target.value;
    refreshCacheStatus();
  });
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
  $('ss-ai-load').addEventListener('click', loadAi);
  $('ss-ai-stop').addEventListener('click', stopAi);
  $('ss-ai-model').addEventListener('change', () => { if (state.ai.status !== 'ready' && state.ai.status !== 'loading') $('ss-ai-load').disabled = false; });
  window.addEventListener('online', updateNet);
  window.addEventListener('offline', updateNet);
  updateNet();
  refreshCacheStatus();
  setPhase('idle');
  renderPages(); renderResults(); renderUncertain();
  initAi();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
