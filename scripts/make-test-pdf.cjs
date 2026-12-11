'use strict';
/* Writes a text-only test PDF with N pages (developer tool; output goes outside the repo).
   Each page has three numbered addition questions. Page 7 (when present) repeats question 1 of page 1,
   so cross-page duplicate detection can be tested. Usage: node scripts/make-test-pdf.cjs N out.pdf */
const fs = require('node:fs');
const path = require('node:path');

function questionsFor(page){
  const base = (page - 1) * 3;
  const a = [12 + page, 30 + (page * 7) % 50, 5 + (page * 3) % 40];
  const b = [25 + (page * 5) % 60, 8 + page, 14 + (page * 2) % 30];
  return [0, 1, 2].map(i => ({ no: base + i + 1, text: a[i] + ' + ' + b[i] + ' = ?', sum: a[i] + b[i] }));
}
function pageLines(page){
  if (page === 7){
    const first = questionsFor(1)[0];
    return [{ no: 19, text: first.text }].concat(questionsFor(7).slice(1).map(q => ({ no: q.no, text: q.text })));
  }
  return questionsFor(page);
}

function build(n){
  const objects = [];
  const add = s => { objects.push(s); return objects.length; };
  const catalogId = add(null), pagesId = add(null), fontId = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const pageIds = [];
  for (let p = 1; p <= n; p++){
    const lines = pageLines(p).map(q => q.no + '. ' + q.text);
    let stream = 'BT /F1 22 Tf 60 780 Td 28 TL\n';
    lines.forEach((l, i) => { stream += (i ? 'T* ' : '') + '(' + l.replace(/[()\\]/g, '') + ') Tj\n'; });
    stream += 'ET\n';
    const contentId = add('<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream');
    const pageId = add('<< /Type /Page /Parent ' + pagesId + ' 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ' + fontId + ' 0 R >> >> /Contents ' + contentId + ' 0 R >>');
    pageIds.push(pageId);
  }
  objects[pagesId - 1] = '<< /Type /Pages /Count ' + n + ' /Kids [' + pageIds.map(i => i + ' 0 R').join(' ') + '] >>';
  objects[catalogId - 1] = '<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>';
  let out = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, i) => { offsets.push(Buffer.byteLength(out, 'latin1')); out += (i + 1) + ' 0 obj\n' + body + '\nendobj\n'; });
  const xref = Buffer.byteLength(out, 'latin1');
  out += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
  offsets.forEach(o => { out += String(o).padStart(10, '0') + ' 00000 n \n'; });
  out += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root ' + catalogId + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  return Buffer.from(out, 'latin1');
}

if (require.main === module){
  const n = Number(process.argv[2] || 1), file = process.argv[3];
  if (!file || !(n >= 1)) { console.error('Usage: node scripts/make-test-pdf.cjs N out.pdf'); process.exit(1); }
  fs.writeFileSync(file, build(n));
  console.log('wrote ' + n + ' page(s) to ' + path.resolve(file));
}
module.exports = { questionsFor, pageLines, build };
