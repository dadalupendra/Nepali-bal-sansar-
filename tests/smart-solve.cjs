'use strict';
/* Smart Scan logic checks (smart-solve.js and smart-ocr-core.js). Pure Node, no OCR engine needed. */
const fs = require('node:fs');
const assert = require('node:assert/strict');
const S = require('../smart-solve.js');
const O = require('../smart-ocr-core.js');

let passed = 0;
const ok = name => { passed++; console.log('PASS: ' + name); };
const solve = (text, lang = 'en') => S.splitQuestions(text).map(q => S.solveQuestion(q, lang));

/* 1. splitting keeps order, numbering in Nepali digits and inline options */
{
  const qs = S.splitQuestions('१. २५ + ३८ = ?\ncontinued line\n२. (a) cat (b) pen (c) dog\n3) 7 x 6 = ?');
  assert.deepEqual(qs.map(q => q.no), [1, 2, 3]);
  assert.match(qs[0].text, /continued line/);
  assert.deepEqual(qs[1].options.map(o => o.label), ['a', 'b', 'c']);
  assert.equal(qs[1].options[1].text, 'pen');
  assert.equal(S.splitQuestions('').length, 0);
  ok('splitting: order, Nepali numbering, continuation lines, inline (a)(b)(c) options');
}

/* 2. exact arithmetic with precedence and decimals */
{
  const r = solve('1. 25 + 38 = ?\n2. 7 x 6 = ?\n3. 90 - 27 = ?\n4. 2 + 3 x 4 = ?\n5. 1 ÷ 4 = ?\n6. 0.5 + 0.25 = ?\n7. 100 ÷ 3 = ?');
  assert.deepEqual(r.map(x => x.finalAnswer), ['63', '42', '63', '14', '0.25', '0.75', '100/3']);
  assert.deepEqual(r[3].steps, ['2 + 3 * 4', '2 + 12', '14']);
  ok('arithmetic: exact results, × and ÷ before + and −, decimals, fraction when not terminating');
}

/* 3. division by zero is reported, never answered */
{
  const [r] = solve('8 ÷ 0 = ?');
  assert.equal(r.finalAnswer, null);
  assert.equal(r.note, 'Division by zero is not possible.');
  ok('division by zero: no answer, clear message');
}

/* 4. multiple choice: the matching option is selected and wrong options explained */
{
  const [r] = solve('1. 25 + 38 = ?\n(a) 53 (b) 63 (c) 73'.replace('\n', ' ').replace(' (a)', '\n(a)'));
  assert.equal(r.kind, 'mcq');
  assert.equal(r.status, 'solved');
  assert.equal(r.finalAnswer, 'b) 63');
  assert.equal(r.wrongOptions.length, 2);
  ok('multiple choice: correct option found by calculation, other options explained');
}

/* 5. fill in the blank: the missing value is solved in both forms */
{
  const r = solve('1. 5 + __ = 9\n2. __ - 4 = 6\n3. 3 × __ = 12\n4. 12 ÷ __ = 4');
  assert.deepEqual(r.map(x => x.finalAnswer), ['4', '10', '4', '3']);
  ok('fill in the blank: a + __ = c, __ - b = c, a × __ = c, __ ÷ b = c');
}

/* 6. true / false is verified */
{
  const r = solve('1. 3 × 4 = 12 सही वा गलत\n2. 3 × 4 = 13 True or False\n3. 4 + 5 = 9 True/False');
  assert.deepEqual(r.map(x => x.finalAnswer), ['True', 'False', 'True']);
  ok('true or false: statement checked by calculation (Nepali and English wording)');
}

/* 7. OCR conflict and Nepali digit lines are never shown as confirmed */
{
  const [a] = solve('1. 1.25+38=7');
  assert.equal(a.status, 'check', 'a visible "= 7" that conflicts must be checked');
  assert.match(a.note, /= 7/);
  const [b] = solve('1. 25 + 38 = 7?');
  assert.equal(b.status, 'solved', '"7?" is an unknown-answer placeholder, not a value');
  const [c] = solve('१. २५ + ३८ = ?');
  assert.equal(c.status, 'check', 'Nepali digits require user check');
  assert.equal(c.finalAnswer, '63');
  ok('uncertain OCR: conflicting "= 7" and Nepali-digit lines are marked for checking');
}

/* 8. unsupported questions never get an invented answer */
{
  const qs = solve('1. Which is an animal? (a) cat (b) pen\n2. रामले एउटा किताब किने।\n3. Read the passage and answer.');
  qs.forEach(r => {
    assert.equal(r.status, 'unresolved');
    assert.equal(r.finalAnswer, null, 'no guessed answer');
    assert.ok(r.note && r.note.length > 10);
  });
  ok('unsupported questions (grammar, reading, science, MCQ without numbers): unresolved, no guessed answer');
}

/* 9. the answer language follows the selection */
{
  const ne = solve('25 + 38 = ?', 'ne')[0], en = solve('25 + 38 = ?', 'en')[0];
  assert.notEqual(ne.concepts[0], en.concepts[0]);
  assert.match(ne.concepts[0], /जोड/);
  assert.match(en.concepts[0], /Addition/);
  const ja = solve('25 + 38 = ?', 'ja')[0];
  assert.match(ja.concepts[0], /[\u3040-\u30FF\u4E00-\u9FFF]/, 'Japanese explanation uses Japanese script');
  assert.notEqual(ja.concepts[0], en.concepts[0]);
  ok('language: Nepali, English and Japanese explanations are different and in their own script (full check: tests/smart-answer-languages.cjs)');
}

/* 10. OCR line combination */
{
  const nep = [
    { text: 'रामले किताब किने।', conf: 93, bbox: { y0: 10, y1: 50 } },
    { text: '१. २५ + ३८ = ?', conf: 30, bbox: { y0: 100, y1: 140 } }
  ];
  const eng = [
    { text: 'g. fehdra: 25 +38 =?', conf: 40, bbox: { y0: 96, y1: 142 } },
    { text: 'What is 2 + 2?', conf: 92, bbox: { y0: 200, y1: 240 } }
  ];
  const lines = O.combineLines(nep, eng);
  assert.deepEqual(lines.map(l => l.text), ['रामले किताब किने।', 'g. fehdra: 25 +38 =?', 'What is 2 + 2?']);
  assert.equal(lines[0].source, 'nep+eng');
  assert.equal(lines[1].source, 'eng', 'higher-confidence English reading wins on a math line');
  const weak = O.combineLines([{ text: 'x', conf: 20, bbox: { y0: 0, y1: 10 } }], []);
  assert.equal(weak[0].low, true, 'low-confidence lines are flagged');
  assert.match(O.toEditorText(weak), /⚠/);
  ok('OCR combination: lines ordered by position, higher-confidence reading kept, low lines flagged');
}

/* 11. no paid service, no key, no upload in the feature code */
['smart-solve.js', 'smart-ocr-core.js', 'smart-preprocess.js', 'smart-crop.js', 'smart-ai.js', 'smart-scan.js', 'smart-scan.html'].forEach(f => {
  if (!fs.existsSync(f)) return;
  const src = fs.readFileSync(f, 'utf8');
  ['api_key', 'apiKey', 'openai', 'anthropic', 'googleapis', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'Math.random'].forEach(bad => {
    assert.ok(!src.includes(bad), f + ' must not contain ' + bad);
  });
});
ok('feature code has no paid API, key, upload, or unseeded randomness');

console.log('\nAll ' + passed + ' smart-scan logic checks passed.');
