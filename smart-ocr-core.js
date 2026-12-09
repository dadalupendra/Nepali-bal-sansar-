/* Smart Scan: combine two OCR passages into one list of lines (pure logic, no network).
   Pass A = Nepali + English language data. Pass B = English data only.
   For each line position the reading with the higher OCR confidence is kept.
   Exposes window.BalSmartOcr (and module.exports in Node tests). */
(function(root){
'use strict';

const LOW_CONFIDENCE = 60;

function hasDevanagari(s){ return /[ऀ-ॿ]/.test(s); }

function overlapRatio(a, b){
  const top = Math.max(a.y0, b.y0), bottom = Math.min(a.y1, b.y1);
  const h = Math.max(1, Math.min(a.y1 - a.y0, b.y1 - b.y0));
  return Math.max(0, bottom - top) / h;
}

/* nep: [{text, conf, bbox:{y0,y1}}], eng: same shape. Returns [{text, conf, y0, source, low}] in reading order. */
function combineLines(nep, eng){
  const out = [];
  const usedEng = new Set();
  (nep || []).forEach(n => {
    const near = (eng || []).filter(e => overlapRatio(n.bbox, e.bbox) > 0.5);
    near.forEach(e => usedEng.add(e));
    const engText = near.map(e => e.text).join(' ').trim();
    const engConf = near.length ? Math.min(...near.map(e => e.conf)) : -1;
    let pick = { text: n.text, conf: n.conf, source: 'nep+eng' };
    if (engText && engConf > n.conf && !hasDevanagari(engText)){
      pick = { text: engText, conf: engConf, source: 'eng' };
    }
    out.push({ text: pick.text, conf: pick.conf, y0: n.bbox.y0, source: pick.source });
  });
  (eng || []).forEach(e => {
    if (usedEng.has(e) || !e.text.trim()) return;
    out.push({ text: e.text, conf: e.conf, y0: e.bbox.y0, source: 'eng' });
  });
  out.sort((a, b) => a.y0 - b.y0);
  return out.filter(l => l.text.trim()).map(l => Object.assign(l, { low: l.conf < LOW_CONFIDENCE }));
}

/* Plain text for the editor. Low-confidence lines are marked so the user can check them. */
function toEditorText(lines){
  return lines.map(l => (l.low ? l.text + ' ⚠' : l.text)).join('\n');
}

/* Collect tesseract.js line objects from a recognize() result (needs blocks output). */
function linesFromResult(data){
  const out = [];
  (data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => {
    const text = String(l.text || '').trim();
    if (text) out.push({ text, conf: Math.round(l.confidence), bbox: { y0: l.bbox.y0, y1: l.bbox.y1 } });
  })));
  return out;
}

/* ---------- languages (Tesseract data files, all free, loaded on demand) ---------- */
const OCR_LANGS = {
  ne: { label: 'नेपाली + English', primary: ['nep', 'eng'], secondary: ['eng'], files: ['nep', 'eng'] },
  en: { label: 'English', primary: ['eng'], secondary: null, files: ['eng'] },
  hi: { label: 'हिन्दी + English', primary: ['hin', 'eng'], secondary: ['eng'], files: ['hin', 'eng'] },
  ja: { label: '日本語 + English', primary: ['jpn', 'eng'], secondary: ['eng'], files: ['jpn', 'eng'] },
  ko: { label: '한국어 + English', primary: ['kor', 'eng'], secondary: ['eng'], files: ['kor', 'eng'] },
  zh: { label: '中文（简体）+ English', primary: ['chi_sim', 'eng'], secondary: ['eng'], files: ['chi_sim', 'eng'] }
};
/* Returns the OCR plan for a selected language code, or null if unknown. */
function ocrPlan(code){
  const p = OCR_LANGS[code];
  if (!p) return null;
  return { code, primary: p.primary.slice(), secondary: p.secondary ? p.secondary.slice() : null, files: p.files.slice() };
}
/* Worker key so each language combination is created once. */
function workerKey(langs){ return langs.join('+'); }

/* Words with low OCR confidence, for the "check these words" list. data = tesseract.js result. */
function uncertainWords(data, threshold){
  const limit = threshold === undefined ? LOW_CONFIDENCE : threshold;
  const out = [];
  (data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => (l.words || []).forEach(w => {
    const text = String(w.text || '').trim();
    if (!text || !/[\p{L}\p{N}]/u.test(text)) return;
    const conf = Math.round(w.confidence);
    if (conf < limit) out.push({ text, conf });
  }))));
  return out;
}

/* Replace the first whole occurrence of `wrong` with `right` in page text. Returns null when not found. */
function replaceWord(text, wrong, right){
  if (!wrong) return null;
  const i = text.indexOf(wrong);
  if (i < 0) return null;
  return text.slice(0, i) + right + text.slice(i + wrong.length);
}

/* "1-3, 5" -> [1,2,3,5] within 1..max. Returns { pages, error }. Nepali digits are accepted. */
function parsePageRanges(spec, max){
  const s = String(spec || '').replace(/[०-९]/g, c => String('०१२३४५६७८९'.indexOf(c)));
  const parts = s.split(/[,\s]+/).filter(Boolean);
  if (!parts.length) return { pages: [], error: 'empty' };
  const set = new Set();
  for (const part of parts){
    const m = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!m) return { pages: [], error: 'bad' };
    const a = Number(m[1]), b = m[2] === undefined ? a : Number(m[2]);
    if (a < 1 || b < a || b > max) return { pages: [], error: 'range' };
    for (let i = a; i <= b; i++) set.add(i);
  }
  return { pages: Array.from(set).sort((x, y) => x - y), error: null };
}

const api = { LANGS_OCR: OCR_LANGS, OCR_LANGS, ocrPlan, workerKey, uncertainWords, replaceWord, parsePageRanges, LOW_CONFIDENCE, combineLines, toEditorText, linesFromResult, overlapRatio };
root.BalSmartOcr = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
