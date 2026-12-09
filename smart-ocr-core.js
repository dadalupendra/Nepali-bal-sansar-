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

const api = { LOW_CONFIDENCE, combineLines, toEditorText, linesFromResult, overlapRatio };
root.BalSmartOcr = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
