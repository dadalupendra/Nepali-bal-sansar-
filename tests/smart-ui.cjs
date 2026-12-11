'use strict';
/* Smart Scan interface translation checks (smart-ui-i18n.js, smart-scan.html, smart-scan.js). Pure Node. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const I = require('../smart-ui-i18n.js');

const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const html = read('smart-scan.html');
const js = read('smart-scan.js');

let passed = 0;
const ok = name => { passed++; console.log('PASS: ' + name); };
const LANGS = ['ne', 'en', 'hi', 'ja', 'ko', 'zh'];
const EN = I.STRINGS.en;
const keys = Object.keys(EN).sort();

/* 1. the same keys in all six languages, and the page offers exactly these six */
{
  for (const l of LANGS) assert.deepEqual(Object.keys(I.STRINGS[l]).sort(), keys, 'keys for ' + l);
  assert.deepEqual(I.UI_LANGS.map(x => x.code), LANGS);
  ok('all six interface languages have the same ' + keys.length + ' keys');
}

/* 2. values are filled (empty only for optional subtitles) and phase objects are complete */
{
  const flat = (o, p) => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? flat(v, p + k + '.') : [[p + k, v]]);
  for (const l of LANGS){
    for (const [k, v] of flat(I.STRINGS[l], '')){
      assert.equal(typeof v, 'string', l + '.' + k + ' is text');
      if (!/sub$/i.test(k)) assert.ok(v.trim().length > 0, l + '.' + k + ' is not empty');
    }
    assert.deepEqual(Object.keys(I.STRINGS[l].phase).sort(), Object.keys(EN.phase).sort(), 'phase states for ' + l);
  }
  ok('no empty text except optional subtitles; progress phase names complete in all languages');
}

/* 3. placeholders such as {n} are the same as in English */
{
  const ph = s => (s.match(/\{[a-z]+\}/g) || []).sort().join(' ');
  for (const l of LANGS) for (const k of keys){
    const v = I.STRINGS[l][k];
    if (typeof v === 'string') assert.equal(ph(v), ph(EN[k]), l + '.' + k + ' keeps its placeholders');
  }
  ok('placeholders ({n}, {lang}, {files}…) are kept in every translation');
}

/* 4. no untranslated English words in the translated interfaces (technical terms allowed) */
{
  /* product name, and technical parts of names/codes (checked piece by piece, e.g. Apache-2.0 -> Apache) */
  const allowed = new Set(['ocr', 'ai', 'pdf', 'jpg', 'png', 'txt', 'webgpu', 'qwen', 'apache', 'hugging', 'face', 'tesseract',
    'mcq', 'api', 'key', 'shader', 'f16', 'adapter', 'english', 'js', 'mb', 'gpu', 'html', 'wasm']);
  const PRODUCT = /AI Smart Scan & Solve/gi;
  const problems = [];
  for (const l of ['hi', 'ja', 'ko', 'zh']){
    for (const k of keys){
      const v = I.STRINGS[l][k];
      const text = (typeof v === 'string' ? v : Object.values(v).join(' ')).replace(PRODUCT, ' ');
      const words = (text.replace(/<[^>]+>/g, ' ').replace(/\{[a-z]+\}/g, ' ').match(/[A-Za-z][A-Za-z0-9.+-]*/g) || []);
      for (const w of words){
        for (const part of w.split(/[-._]/)){
          const base = part.replace(/[0-9]+/g, '').toLowerCase();
          if (base.length >= 3 && !allowed.has(base)) problems.push(l + '.' + k + ': ' + w);
        }
      }
    }
  }
  assert.deepEqual(problems, [], 'untranslated English words');
  ok('hi, ja, ko, zh: no English words except technical terms (OCR, AI, PDF, WebGPU…)');
}

/* 5. each translated value contains the script of its language */
{
  const script = { hi: /[ऀ-ॿ]/, ja: /[぀-ヿ一-鿿]/, ko: /[가-힯]/, zh: /[一-鿿]/ };
  const techOk = new Set(['ocr', 'ai', 'pdf', 'jpg', 'png', 'txt', 'webgpu', 'qwen', 'apache', 'hugging', 'face', 'tesseract', 'mcq', 'api', 'key', 'shader', 'f16', 'adapter', 'english', 'js', 'mb', 'gpu', 'html', 'wasm']);
  /* values made only of the product name and technical tokens are exempt (nothing to translate) */
  const onlyTech = s => (s.replace(/AI Smart Scan & Solve/gi, ' ').replace(/<[^>]+>/g, ' ').match(/[A-Za-z][A-Za-z0-9.+-]*/g) || [])
    .every(w => w.split(/[-._]/).every(p => techOk.has(p.replace(/[0-9]+/g, '').toLowerCase()) || p.replace(/[0-9]+/g, '') === ''));
  for (const l of Object.keys(script)){
    for (const k of keys){
      const v = I.STRINGS[l][k];
      const texts = typeof v === 'string' ? [v] : Object.values(v);
      for (const s of texts){
        if (s.replace(/<[^>]+>/g, '').replace(/\{[a-z]+\}/g, '').trim().length < 4) continue;
        if (onlyTech(s)) continue;
        assert.match(s, script[l], l + '.' + k + ' contains ' + l + ' script: ' + s.slice(0, 40));
      }
    }
  }
  ok('hi, ja, ko, zh: translated values use their own script');
}

/* 6. page text: every data-i18n key used in the HTML exists, and every visible text element is translatable */
{
  const used = [...html.matchAll(/data-i18n(?:-html|-aria)?="([^"]+)"/g)].map(m => m[1]);
  assert.ok(used.length > 80, 'page uses translation keys: ' + used.length);
  for (const k of used) assert.ok(keys.includes(k), 'HTML key exists: ' + k);
  /* visible English or Nepali text directly inside an element must come from data-i18n */
  /* <title> is set by the script from docTitle (checked below) */
  const body = html.replace(/<title>[\s\S]*?<\/title>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<option[\s\S]*?<\/option>/g, '').replace(/<small>[\s\S]*?<\/small>/g, '');
  const bare = [];
  for (const m of body.matchAll(/<([a-z0-9]+)([^>]*)>([^<]*[A-Za-zऀ-ॿ]{3}[^<]*)<\/\1>/g)){
    if (/data-i18n/.test(m[2])) continue;
    bare.push(m[1] + ': ' + m[3].trim().slice(0, 50));
  }
  assert.deepEqual(bare, [], 'visible text without data-i18n');
  ok('every visible text element on the page is translatable (' + used.length + ' keys in use)');
}

/* 7. controller: every t('key') used in smart-scan.js exists in the table */
{
  const used = new Set([...js.matchAll(/\bt\('([A-Za-z0-9]+)'/g)].map(m => m[1]));
  for (const k of used) assert.ok(keys.includes(k), 'controller key exists: ' + k);
  assert.ok(used.size > 60, 'controller uses ' + used.size + ' keys');
  assert.match(js, /document\.title = t\('docTitle'\)/, 'controller sets the page title from docTitle');
  assert.match(js, /applyStaticText\(\)/, 'static page text is applied');
  ok('controller: all ' + used.size + ' t(\'…\') keys exist in every language');
}

/* 8. interface language is independent of answer language and falls back safely */
{
  assert.notEqual(I.t('hi', 'btnScan'), I.t('ne', 'btnScan'));
  assert.equal(I.t('xx', 'btnScan'), I.t('ne', 'btnScan'), 'unknown language falls back to Nepali');
  assert.equal(I.t('hi', 'missingKey'), 'missingKey', 'missing key returns the key');
  assert.equal(I.t('hi', 'tooMany', { n: 5 }), I.STRINGS.hi.tooMany.split('{n}').join('5'));
  ok('interface language lookup: separate from answer language, unknown codes fall back to Nepali');
}

console.log('\nAll ' + passed + ' interface translation checks passed.');
