'use strict';
/* Answer-language checks for smart-solve.js: every language gives real, language-specific output.
   Pure Node; no OCR engine or browser needed. */
const assert = require('node:assert/strict');
const S = require('../smart-solve.js');

let passed = 0;
const ok = name => { passed++; console.log('PASS: ' + name); };

const LANGS = ['ne', 'en', 'ja', 'hi', 'ko', 'zh'];
/* Script each language's explanations must contain, and scripts that must NOT appear in it. */
const SCRIPT = {
  ne: { need: /[ऀ-ॿ]/, forbid: /[぀-ヿ一-鿿가-힯]/ },
  hi: { need: /[ऀ-ॿ]/, forbid: /[぀-ヿ一-鿿가-힯]/ },
  ja: { need: /[぀-ヿ]/, forbid: /[가-힯]/ },
  ko: { need: /[가-힯]/, forbid: /[぀-ヿ一-鿿]/ },
  zh: { need: /[一-鿿]/, forbid: /[぀-ヿ가-힯ऀ-ॿ]/ },
  en: { need: /[A-Za-z]/, forbid: /[ऀ-ॿ぀-ヿ一-鿿가-힯]/ }
};
const check = (lang, text, what) => {
  assert.equal(typeof text, 'string', what + ' is text (' + lang + ')');
  assert.ok(text.length > 0, what + ' is not empty (' + lang + ')');
  assert.match(text, SCRIPT[lang].need, what + ' is written in the ' + lang + ' script: ' + text);
  assert.doesNotMatch(text, SCRIPT[lang].forbid, what + ' has no other script (' + lang + '): ' + text);
};

/* 1. the message sets are complete and every translation is real (not a copy of English) */
{
  const keys = Object.keys(S.MSG.en).sort();
  for (const lang of LANGS){
    assert.deepEqual(Object.keys(S.MSG[lang]).sort(), keys, 'same message keys for ' + lang);
    for (const k of keys){
      if (k === 'concepts' || k === 'labels') continue;
      if (typeof S.MSG.en[k] !== 'string') continue;
      assert.ok(S.MSG[lang][k].length > 0, lang + '.' + k + ' not empty');
      if (lang !== 'en') assert.notEqual(S.MSG[lang][k], S.MSG.en[k], lang + '.' + k + ' is translated, not copied');
    }
    assert.deepEqual(Object.keys(S.MSG[lang].concepts).sort(), ['*', '+', '-', '/', 'order']);
    assert.deepEqual(Object.keys(S.MSG[lang].labels).sort(), Object.keys(S.MSG.en.labels).sort());
    for (const v of Object.values(S.MSG[lang].labels)) assert.ok(v.length > 0);
    assert.ok(S.LANGS.includes(lang), lang + ' is a supported answer language');
  }
  ok('message sets: all six languages have the same keys and real (non-copied) text');
}

/* 2. real solver output in every language */
const samples = {
  arithmetic: '25 + 38 = ?',
  mcq: '(25 + 38) × 2 = ?\n(a) 126\n(b) 63\n(c) 100',
  trueFalse: '3 × 4 = 12 True or False',
  falseStatement: '3 × 4 = 13 True or False',
  grammar: 'Which is a noun? (a) run (b) table'
};
const solveIn = (text, lang) => S.splitQuestions(text).map(q => S.solveQuestion(q, lang))[0];
for (const lang of LANGS){
  const a = solveIn(samples.arithmetic, lang);
  assert.equal(a.status, 'solved');
  assert.equal(a.finalAnswer, '63', 'arithmetic value is the same in every language');
  check(lang, a.concepts[0], 'addition explanation');

  const m = solveIn(samples.mcq, lang);
  assert.equal(m.status, 'solved');
  assert.match(m.finalAnswer, /a\) 126/, 'MCQ picks the calculated option');
  check(lang, m.explanation, 'MCQ explanation');
  assert.ok(m.explanation.includes(S.MSG[lang].correct), 'MCQ explanation uses the ' + lang + ' label');
  assert.equal(m.wrongOptions.length, 2, 'wrong options are explained');
  assert.match(m.wrongOptions[0].why, /126/, 'wrong option reason names the calculated value');

  const t = solveIn(samples.trueFalse, lang);
  assert.equal(t.finalAnswer, S.MSG[lang].trueLabel, 'true label in ' + lang);
  check(lang, t.finalAnswer, 'true label');
  check(lang, t.explanation, 'true explanation');

  const f = solveIn(samples.falseStatement, lang);
  assert.equal(f.finalAnswer, S.MSG[lang].falseLabel, 'false label in ' + lang);
  assert.notEqual(t.finalAnswer, f.finalAnswer);

  const g = solveIn(samples.grammar, lang);
  assert.equal(g.status, 'unresolved', 'grammar question is not guessed');
  assert.equal(g.finalAnswer, null);
  assert.equal(g.note, S.MSG[lang].other, 'unresolved note in ' + lang);
  check(lang, g.note, 'unresolved note');
}
ok('solver output: arithmetic, MCQ, true/false and unresolved text use each language script');

/* 3. the output really differs between languages */
{
  const texts = Object.fromEntries(LANGS.map(lang => [lang, solveIn(samples.mcq, lang).explanation]));
  for (const lang of LANGS.filter(l => l !== 'en')) assert.notEqual(texts[lang], texts.en, lang + ' differs from English');
  /* Nepali and Hindi share the word for "correct option" (सही विकल्प); every other pair must differ */
  for (const x of LANGS) for (const y of LANGS) {
    if (x >= y || (x === 'hi' && y === 'ne') || (x === 'ne' && y === 'hi')) continue;
    assert.notEqual(texts[x], texts[y], x + ' and ' + y + ' differ');
  }
  const notes = LANGS.map(lang => solveIn(samples.grammar, lang).note);
  assert.equal(new Set(notes).size, LANGS.length, 'each language gives a different unresolved note');
  ok('output differs between all six languages (no English fallback)');
}

/* 4. unsupported language codes fall back to Nepali, never to a silent English copy */
{
  const q = S.splitQuestions(samples.arithmetic)[0];
  const fallback = S.solveQuestion(q, 'fr');
  assert.equal(fallback.concepts[0], S.MSG.ne.concepts['+']);
  ok('unsupported language code falls back to Nepali explanations');
}

/* 5. pages: order kept, numbering over unique questions, repeated question reported not solved */
{
  const pages = [
    { page: 1, text: '1. 25 + 38 = ?\n2. 3 × 4 = ?' },
    { page: 2, text: '3. 7 + 8 = ?\n1. 25 + 38 = ?' }
  ];
  const qs = S.splitPages(pages);
  assert.equal(qs.length, 4);
  assert.deepEqual(qs.map(q => q.page), [1, 1, 2, 2]);
  const unique = qs.filter(q => !q.duplicate);
  assert.deepEqual(unique.map(q => q.no), [1, 2, 3], 'numbering follows the paper order');
  const dup = qs.find(q => q.duplicate);
  assert.equal(dup.page, 2);
  assert.equal(dup.dupPage, 1);
  assert.equal(dup.dupNo, 1);
  const results = S.solveAll(qs, 'ja');
  const d = results.find(r => r.status === 'duplicate');
  assert.ok(d, 'duplicate is reported');
  assert.equal(d.finalAnswer, null, 'duplicate is not solved again');
  assert.match(d.note, /1/);
  assert.match(d.note, /[぀-ヿ一-鿿]/, 'duplicate note is in Japanese');
  assert.equal(results.filter(r => r.status === 'solved').length, 3, 'only unique questions are solved');
  ok('pages: order and page numbers kept, numbering over unique questions, repeated question not solved');
}

/* 6. same text with different printed numbers on the same page is not a duplicate */
{
  const qs = S.splitPages([{ page: 1, text: '1. 2 + 2 = ?\n2. 2 + 2 = ?' }]);
  assert.equal(qs.filter(q => q.duplicate).length, 0);
  assert.deepEqual(qs.map(q => q.no), [1, 2]);
  ok('duplicates: same text on one page with different numbers is kept as two questions');
}

/* 7. a question continuing onto the next page is joined, not split */
{
  const qs = S.splitPages([{ page: 1, text: '4. Add the numbers:' }, { page: 2, text: '25 + 38 = ?' }]);
  assert.equal(qs.length, 1);
  assert.match(qs[0].text, /25 \+ 38/);
  assert.equal(qs[0].no, 1);
  ok('pages: a question that continues onto the next page is joined');
}

console.log('\nAll ' + passed + ' answer-language checks passed.');
