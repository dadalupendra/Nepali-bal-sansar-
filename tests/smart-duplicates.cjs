'use strict';
/* Duplicate question checks (smart-solve.js): exact repeats, OCR-error repeats, different numbering,
   and genuinely different questions. Nothing is removed automatically; the user confirms. */
const assert = require('node:assert/strict');
const S = require('../smart-solve.js');

let passed = 0;
const ok = name => { passed++; console.log('PASS: ' + name); };
const split = pages => S.splitPages(pages.map((text, i) => ({ page: i + 1, text })));
const counted = qs => S.solveAll(qs, 'en').filter(r => r.status !== 'duplicate').length;

/* 1. exact repeat on another page: excluded, both page numbers in the note */
{
  const qs = split(['1. Which animal gives us milk? (a) cow (b) pen', '2. Which animal gives us milk? (a) cow (b) pen']);
  const r = S.solveAll(qs, 'en');
  assert.equal(r[1].status, 'duplicate');
  assert.match(r[1].note, /1/);
  assert.match(r[1].note, /page 1/);
  assert.equal(counted(qs), 1, 'exact repeat is not counted');
  ok('exact repeat on another page: marked, not counted, note gives the original page and number');
}

/* 2. small OCR errors in the words: likely duplicate, shown with both pages, still solved until confirmed */
{
  const qs = split(['1. Which animal gives us milk? (a) cow (b) pen', '1. Which animal gives us mlik? (a) cow (b) pen']);
  const q = qs[1];
  assert.ok(q.likely, 'OCR-error repeat is flagged');
  assert.equal(q.likely.page, 1);
  assert.ok(q.likely.similarity >= 0.9 && q.likely.similarity < 1, 'similarity ' + q.likely.similarity);
  const r = S.solveAll(qs, 'en');
  assert.notEqual(r[1].status, 'duplicate', 'not removed automatically');
  assert.match(r[1].likely.note, /page 1/);
  assert.equal(counted(qs), 2, 'until the user confirms, both are counted');
  ok('minor OCR error in the words: flagged as likely duplicate with page 1, not removed automatically');
}

/* 3. the user confirms: excluded from the count; the user rejects: kept */
{
  const qs = split(['1. Which animal gives us milk? (a) cow (b) pen', '5. Which animal gives us mlik? (a) cow (b) pen']);
  qs[1].userDup = true;
  assert.equal(S.solveAll(qs, 'en')[1].status, 'duplicate');
  assert.equal(counted(qs), 1, 'confirmed duplicate excluded from the count');
  qs[1].userDup = false;
  assert.equal(counted(qs), 2, 'rejected match is kept');
  ok('user review: confirmed likely duplicate is excluded from the count; rejected match is kept');
}

/* 4. different question numbers across pages: still detected */
{
  /* the original is the 2nd question on page 1 (shown as Q2); the repeat is printed as 5 on page 2 */
  const qs = split(['1. What is 9 + 1?\n2. Which animal gives us milk? (a) cow (b) pen', '5. Which animal gives us milk? (a) cow (b) pen']);
  assert.equal(qs[2].duplicate, true);
  assert.equal(qs[2].dupNo, 2, 'original shown as question 2');
  assert.equal(qs[2].dupPage, 1, 'original on page 1');
  assert.equal(qs[2].printedNo, 5, 'printed number kept');
  ok('different question numbers on different pages: repeat detected, original Q2 on page 1 reported');
}

/* 5. genuinely different questions are kept */
{
  const cases = [
    ['1. Which is an animal? (a) cat (b) pen', '2. Which is a fruit? (a) cat (b) pen'],
    ['1. Which animal gives us milk? (a) cow (b) pen', '2. Which animal gives us milk? (a) cow (b) bag'],
    ['1. 25 + 38 = ?', '2. 25 + 83 = ?'],
    ['1. 7 + 6 = ?', '2. 7 × 6 = ?'],
    ['1. Add 25 and 38.', '2. Subtract 25 from 38.'],
    ['1. २५ + ३८ = ?', '2. २५ + ३९ = ?']
  ];
  for (const [a, b] of cases){
    const qs = split([a, b]);
    assert.equal(qs.filter(q => q.duplicate || q.likely).length, 0, 'kept as two questions: ' + a + ' / ' + b);
  }
  ok('similar but different questions (other option, other number, other operator, other sentence) are kept');
}

/* 6. OCR error in a digit is not merged silently (digits must match exactly) */
{
  const qs = split(['1. 25 + 38 = ?', '2. 25 + 36 = ?']);
  assert.equal(qs[1].likely, null);
  ok('a digit that OCR may have misread is never used to merge two questions');
}

/* 7. Nepali: anusvara and chandrabindu variants are the same text */
{
  const qs = split(['१. रामले हँसिलो फूल देख्यो।', '२. रामले हंसिलो फूल देख्यो।']);
  assert.equal(qs[1].duplicate, true, 'treated as an exact repeat');
  ok('Nepali spelling variant (chandrabindu/anusvara) counts as the same text');
}

/* 8. the similarity helper and the threshold behave as documented */
{
  assert.equal(S.textSimilarity('abc', 'abc'), 1);
  assert.equal(S.textSimilarity('', ''), 1);
  assert.ok(Math.abs(S.textSimilarity('abcd', 'abce') - 0.75) < 1e-9);
  assert.equal(S.LIKELY_DUP, 0.9);
  ok('textSimilarity: identical 1, one of four characters different 0.75, threshold 0.9');
}

console.log('\nAll ' + passed + ' duplicate checks passed.');
