'use strict';
/* OCR policy checks: misread placeholders in duplicate checks, and uncertain lines still get a checked answer. */
const assert = require('node:assert/strict');
const S = require('../smart-solve.js');

let passed = 0;
const ok = name => { passed++; console.log('PASS: ' + name); };
const split = pages => S.splitPages(pages.map((text, i) => ({ page: i + 1, text })));

/* 1. the "?" misread as a quote or 7 still matches the same question on another page */
{
  const qs = split(['1. 13 + 30 = ?', '19. 13 +30 =" ⚠']);
  assert.equal(qs[1].duplicate, true, 'quote placeholder: exact repeat after normalisation');
  const qs2 = split(['1. 13 + 30 = ?', '19. 13 + 30 = 7']);
  assert.equal(qs2[1].duplicate, true, 'misread 7 placeholder: exact repeat');
  ok('placeholder misreads ("?" read as a quote or 7) do not hide a repeated question');
}

/* 2. but a different number is still a different question */
{
  const qs = split(['1. 13 + 30 = ?', '2. 13 + 31 = ?']);
  assert.equal(qs[1].duplicate, false);
  assert.equal(qs[1].likely, null);
  ok('a different number on the right-hand side of the stem is not merged');
}

/* 3. a low-confidence line still gets the calculated answer, marked for checking */
{
  const q = S.splitQuestions('1. 25 + 38 = ?')[0];
  q.lowConfidence = true;
  const r = S.solveQuestion(q, 'en');
  assert.equal(r.status, 'check', 'not shown as solved');
  assert.equal(r.finalAnswer, '63', 'calculated answer is shown');
  assert.match(r.note, /unclear|not be verified|rescan/i, 'warning explains why');
  ok('uncertain OCR line: calculated answer shown with status "check" and a warning');
}

/* 4. a low-confidence line that cannot be calculated stays unresolved and says why */
{
  const q = S.splitQuestions('1. Which noun is correct? (a) run (b) table')[0];
  q.lowConfidence = true;
  const r = S.solveQuestion(q, 'en');
  assert.equal(r.status, 'unresolved');
  assert.equal(r.finalAnswer, null);
  ok('uncertain line that cannot be calculated: unresolved, no answer guessed');
}

console.log('\nAll ' + passed + ' OCR policy checks passed.');
