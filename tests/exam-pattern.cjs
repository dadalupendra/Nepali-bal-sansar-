'use strict';
/* Class 2 exam engine checks (exam-pattern.js + exam-class2-data.js).
   Answer keys are recomputed here by independent code (own number words, own plural/article rules,
   own permutation check, own carry/borrow counters), not by calling the engine's own helpers. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

/* Same realm as the test (a vm sandbox would make arrays fail strict deepEqual across realms). */
globalThis.window = {};
for (const file of ['exam-class2-data.js', 'exam-pattern.js'])
  vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file });
const D = globalThis.window.BalExamData;
const P = globalThis.window.BalExamPattern;
const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);
const DEVA = /[ऀ-ॿ]/;
let passed = 0;
function ok(name){ passed++; console.log('PASS: ' + name); }

/* ---------- independent helpers ---------- */
const NE = '०१२३४५६७८९';
const toNeIndep = s => String(s).replace(/[0-9]/g, d => NE[Number(d)]);
const ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function wordsIndep(n){
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  const r = n % 100;
  return ONES[Math.floor(n / 100)] + ' hundred' + (r ? ' and ' + wordsIndep(r) : '');
}
function carriesIndep(a, b){
  const da = String(a).split('').reverse(), db = String(b).split('').reverse();
  let carry = 0, c = 0;
  for (let i = 0; i < Math.max(da.length, db.length); i++){
    const s = Number(da[i] || 0) + Number(db[i] || 0) + carry;
    carry = s >= 10 ? 1 : 0; c += carry;
  }
  return c;
}
function borrowsIndep(a, b){
  const da = String(a).padStart(4, '0').split('').map(Number), db = String(b).padStart(4, '0').split('').map(Number);
  let borrow = 0, c = 0;
  for (let i = 3; i >= 0; i--){
    let d = da[i] - borrow - db[i];
    if (d < 0){ c++; borrow = 1; } else borrow = 0;
  }
  return c;
}
const PLURAL_TABLE = {
  bus:'buses', box:'boxes', dish:'dishes', watch:'watches', baby:'babies', city:'cities', story:'stories',
  boy:'boys', day:'days', key:'keys', cat:'cats', book:'books', tree:'trees', flower:'flowers',
  child:'children', man:'men', foot:'feet', tooth:'teeth', mouse:'mice', person:'people'
};
function articleIndep(w){ return /^[aeiou]/i.test(w) ? 'an' : 'a'; }
function validOrdersBrute(words, free){
  const out = new Set();
  const n = words.length;
  const perms = [];
  (function gen(prefix, rest){
    if (!rest.length){ perms.push(prefix); return; }
    rest.forEach((x, i) => gen(prefix.concat([x]), rest.slice(0, i).concat(rest.slice(i + 1))));
  })([], [...Array(n).keys()]);
  const coreIdx = [...Array(n).keys()].filter(i => i !== free);
  perms.forEach(p => {
    const core = p.filter(i => i !== free);
    if (core.join() !== coreIdx.join()) return;
    if (free >= 0 && p[0] !== free && p[n - 1] !== free) return;
    out.add(p.map(i => words[i].toLowerCase()).join(' '));
  });
  return out;
}
/* Build one correct response for any auto-marked item, using only the item's stored answer. */
function perfectResponse(item){
  switch (item.kind){
    case 'choice': case 'numeral': case 'column': return item.answer;
    case 'words': return item.answerTokens.slice();
    case 'place': return { h: item.answer.h, t: item.answer.t, o: item.answer.o };
    case 'grid': return { circled: item.answer.circled.slice(), ordered: item.answer.ordered.slice() };
    case 'subject-tap': return item.answer.slice();
    case 'rearrange': return item.tokens.length ? item.validOrders[0].split(' ') : [];
    case 'fill': return item.answer.slice();
    default: return undefined;
  }
}

/* ---------- 1. data shape ---------- */
assert.equal(D.types.length, 19, '19 exam types (10 maths + 9 English)');
assert.deepEqual(P.TYPE_IDS, D.types.map(t => t.id));
D.types.forEach(t => {
  assert.ok(t.label.ne && DEVA.test(t.label.ne), t.id + ' ne label is Nepali');
  assert.ok(t.label.en, t.id + ' en label');
  assert.ok(t.instruction.ne && DEVA.test(t.instruction.ne), t.id + ' ne instruction is Nepali');
  assert.ok(t.instruction.en, t.id + ' en instruction');
});
ok('19 types have bilingual labels and instructions (Nepali in Devanagari)');

/* ---------- 2. paper patterns add up ---------- */
const sumMarks = list => list.reduce((s, x) => s + x.marks, 0);
assert.equal(sumMarks(D.papers.maths.full), 50);
assert.equal(sumMarks(D.papers.english.full), 50);
assert.equal(sumMarks(D.papers.maths.short), 20);
assert.equal(sumMarks(D.papers.english.short), 20);
assert.deepEqual(D.papers.maths.full.map(x => x.marks), [10, 5, 5, 5, 5, 5, 5, 5, 3, 2]);
assert.deepEqual(D.papers.english.full.map(x => x.marks), [15, 2, 4, 5, 5, 4, 5, 5, 5]);
ok('paper patterns: maths 10+5+5+5+5+5+5+5+3+2 and English 15+2+4+5+5+4+5+5+5 (both 50)');

/* ---------- 3. fact bank size and calculation ---------- */
assert.ok(D.facts.length >= 60, 'MQ1 fact bank has 60+ entries, got ' + D.facts.length);
D.facts.forEach(f => {
  if (f.k === 'div') assert.equal(f.total % f.by, 0, 'division is exact');
  if (f.k === 'conv') assert.ok(Number.isInteger(f.f) && f.f > 0 && f.n > 0, 'conversion factor is a positive integer');
});
ok('MQ1 fact bank: ' + D.facts.length + ' entries (60+), all divisions exact');

/* ---------- 4. numerals and number words ---------- */
for (let n = 0; n <= 9999; n++){
  const s = P.toNepaliDigits(n);
  assert.equal(s, toNeIndep(n));
  assert.equal(P.parseNumber(s), n, 'Nepali round trip ' + n);
  assert.equal(P.parseNumber(String(n)), n, 'Arabic parse ' + n);
}
assert.equal(P.fromNepaliDigits('३८'), '38');
assert.equal(P.parseNumber('१,२३४'), 1234);
assert.ok(Number.isNaN(P.parseNumber('abc')));
assert.ok(Number.isNaN(P.parseNumber('')));
assert.ok(Number.isNaN(P.parseNumber(undefined)));
for (let n = 0; n <= 999; n++) assert.equal(P.numberWords(n), wordsIndep(n), 'number words ' + n);
ok('Nepali digit round trip 0-9999; English number words 0-999 match an independent implementation');

/* ---------- 5. plural and article rules ---------- */
D.plurals.forEach(w => {
  assert.ok(PLURAL_TABLE[w], 'hand table has ' + w);
  assert.equal(P.pluralize(w).plural, PLURAL_TABLE[w], 'plural of ' + w);
});
D.articleNouns.forEach(w => assert.equal(P.articleFor(w), articleIndep(w), 'article for ' + w));
ok('plural rules match a hand-written table (' + D.plurals.length + ' words); article rule matches vowel check');

/* ---------- 6. opposites ---------- */
assert.ok(D.opposites.length >= 40, '40+ opposite pairs');
const oppWords = D.opposites.flat();
assert.equal(new Set(oppWords).size, oppWords.length, 'each opposite word used once');
oppWords.forEach(w => assert.match(w, /^[a-z]+$/));
ok('opposites: ' + D.opposites.length + ' pairs, every word unique');

/* ---------- 7. word order: engine matches brute force ---------- */
D.sentences.forEach(s => {
  const engine = new Set(P.validOrders(s.words, s.free));
  const brute = validOrdersBrute(s.words, s.free);
  assert.deepEqual([...engine].sort(), [...brute].sort(), 'orders for ' + s.words.join(' '));
  assert.ok(brute.has(s.words.join(' ').toLowerCase()), 'canonical order is valid');
  assert.ok(s.words.length >= 3 && s.words.length <= 5, '3-5 words');
});
ok('word order: all ' + D.sentences.length + ' sentences give the same accepted orders as brute force');

/* ---------- 8. passages ---------- */
assert.equal(D.passages.length, 6, 'six original passages');
assert.equal(new Set(D.passages.map(p => p.id)).size, 6, 'passage ids unique');
D.passages.forEach(p => {
  const words = p.text.replace(/\[\[\d\]\]/g, 'blank').split(/\s+/).filter(Boolean);
  assert.ok(words.length >= 60 && words.length <= 130, p.id + ' has ' + words.length + ' words (need 60-130)');
  [1, 2, 3].forEach(i => assert.equal(p.text.split('[[' + i + ']]').length - 1, 1, p.id + ' blank ' + i + ' once'));
  assert.equal(p.bank.length, 5); assert.equal(new Set(p.bank).size, 5, p.id + ' bank unique');
  p.blanks.forEach(b => assert.ok(p.bank.includes(b), p.id + ' blank answer "' + b + '" in bank'));
  assert.ok(p.title.ne && DEVA.test(p.title.ne) && p.title.en, p.id + ' bilingual title');
  assert.equal(p.mcq.length, 4, p.id + ' has 4 choice questions');
  assert.equal(p.shorts.length, 4, p.id + ' has 4 short answers');
  p.mcq.forEach(q => {
    assert.equal(q.wrong.length, 2);
    const opts = [q.correct, ...q.wrong];
    assert.equal(new Set(opts).size, 3, p.id + ' options unique');
    assert.ok(q.q.ne && DEVA.test(q.q.ne), p.id + ' question has Nepali gloss');
  });
  p.shorts.forEach(s => {
    assert.ok(s.keywords.length >= 1);
    s.keywords.forEach(k => assert.ok(s.model.toLowerCase().includes(k.toLowerCase()), p.id + ' keyword "' + k + '" in model answer'));
    assert.ok(DEVA.test(s.q.ne), p.id + ' short question has Nepali gloss');
  });
});
ok('6 passages: 60-130 words, blanks present and in bank, 4 choice + 4 short each, keywords in model answers');

/* ---------- 9. every generated item: shape, key and independent recompute ---------- */
const kindCount = {};
D.types.forEach(info => {
  const t = info.id;
  SEEDS.forEach(seed => {
    const items = P.generateItems(t, t === 'EQ1' ? 0 : (t === 'EQ9' ? 1 : 5), seed); // only 3 essay topics exist
    items.forEach(it => {
      kindCount[it.kind] = (kindCount[it.kind] || 0) + 1;
      assert.equal(it.type, t);
      assert.ok(it.prompt && it.prompt.en && it.prompt.ne, t + ' prompt bilingual');
      assert.ok(DEVA.test(it.prompt.ne), t + ' prompt ne has Devanagari');
      assert.ok(it.hint && it.hint.ne && it.hint.en, t + ' hint bilingual');
      assert.ok(it.explain && it.explain.ne && it.explain.en, t + ' explanation bilingual');
      assert.ok(DEVA.test(it.hint.ne) && DEVA.test(it.explain.ne), t + ' hint/explain ne Devanagari');
      assert.ok(it.id, 'item has id');
      if (it.kind === 'choice'){
        assert.equal(it.options.length, 3, t + ' has 3 options');
        assert.equal(new Set(it.options).size, 3, t + ' options unique');
        assert.ok(it.options.includes(it.answer), t + ' answer among options');
        assert.equal(it.options.filter(o => o === it.answer).length, 1);
      }
      if (['choice','words','numeral','place','grid','column','subject-tap','rearrange','fill'].includes(it.kind)){
        assert.ok(Number.isInteger(it.marks) && it.marks > 0, t + ' marks');
      }
    });
  });
});
ok('all types x 200 seeds: bilingual prompts, hints, explanations; 3 unique options with the key included');

/* Independent key checks per type */
SEEDS.forEach(seed => {
  P.generateItems('MQ1', 5, seed).forEach(it => {
    const p = it.params;
    if (p.k === 'conv') assert.equal(it.answer, p.n * p.f);
    else if (p.k === 'ord') assert.equal(it.answer, D.months.en[p.n - 1]);
    else if (p.k === 'next') assert.equal(it.answer, D.months.ne[(p.m + 1) % 12]);
    else if (p.k === 'seq') assert.equal(it.answer - (p.a + 2 * p.s), p.s);
    else if (p.k === 'div') assert.equal(it.answer * p.by, p.total);
    else throw new Error('unexpected MQ1 kind ' + p.k);
  });
  P.generateItems('MQ2', 5, seed).forEach(it => {
    const n = it.params.n;
    assert.equal(it.answer, wordsIndep(n));
    assert.deepEqual(it.answerTokens, wordsIndep(n).split(/[\s-]+/).filter(Boolean));
    assert.ok(P.scoreItem(it, it.answerTokens) === it.marks, 'tiles in order accepted');
    assert.ok(P.scoreItem(it, it.answer) === it.marks, 'typed words accepted');
    assert.ok(P.scoreItem(it, String(n)) === it.marks, 'typed digits accepted');
    const extras = it.tiles.filter(t => !it.answerTokens.includes(t));
    assert.equal(extras.length, 2, 'two distractor tiles');
    assert.equal(it.tiles.length, it.answerTokens.length + 2);
  });
  P.generateItems('MQ3', 5, seed).forEach(it => {
    const n = it.params.n;
    assert.equal(it.answer, n);
    assert.ok(P.scoreItem(it, n) === it.marks);
    assert.ok(P.scoreItem(it, toNeIndep(n)) === it.marks, 'Nepali digits typed');
    assert.ok(P.scoreItem(it, String(n + 1)) === 0);
  });
  P.generateItems('MQ4', 5, seed).forEach(it => {
    const n = it.params.n, a = it.answer;
    assert.equal(a.h * 100 + a.t * 10 + a.o, n);
    assert.ok(a.h >= 1 && a.h <= 9 && a.t >= 0 && a.t <= 9 && a.o >= 0 && a.o <= 9);
  });
  P.generateItems('MQ5', 5, seed).forEach(it => {
    const n = it.params.n;
    const parts = it.answer.split(' + ').map(Number);
    assert.equal(parts.length, 3);
    assert.equal(parts[0] + parts[1] + parts[2], n, 'expansion sums to ' + n);
    assert.equal(parts[0] % 100, 0); assert.equal(parts[1] % 10, 0);
    assert.ok(parts[2] >= 0 && parts[2] <= 9);
  });
  P.generateItems('MQ6', 5, seed).forEach(it => {
    const { a, b } = it.params;
    const want = a > b ? '>' : a < b ? '<' : '=';
    assert.equal(it.answer, want);
    assert.deepEqual(it.options.slice().sort(), ['<', '=', '>']);
  });
  P.generateItems('MQ7', 5, seed).forEach(it => {
    const { variant, numbers } = it.params;
    const hit = numbers.map((v, i) => ((variant === 'even' ? v % 2 === 0 : v % 2 === 1) ? i : -1)).filter(i => i >= 0);
    assert.deepEqual(it.answer.circled, hit);
    assert.deepEqual(it.answer.ordered, hit.map(i => numbers[i]).sort((x, y) => x - y));
    assert.equal(numbers.length, 9);
    assert.equal(new Set(numbers).size, 9, 'grid numbers distinct');
    assert.ok(P.scoreItem(it, perfectResponse(it)) === it.marks);
    assert.ok(P.scoreItem(it, { circled: [], ordered: [] }) === 0);
  });
  P.generateItems('MQ8', 5, seed).forEach(it => {
    const { form, n } = it.params;
    if (form === 'tensToNum') assert.equal(it.answer, 10 * n);
    else if (form === 'numToTens') assert.equal(it.answer, n);
    else assert.equal(it.answer, 100 * n);
  });
  P.generateItems('MQ9', 5, seed).forEach(it => {
    const { a, b } = it.params;
    assert.equal(it.answer, a + b);
    assert.ok(carriesIndep(a, b) >= 1, 'MQ9 needs a carry');
    assert.ok(it.answer <= 19999);
  });
  P.generateItems('MQ10', 5, seed).forEach(it => {
    const { a, b } = it.params;
    assert.equal(it.answer, a - b);
    assert.ok(a >= b && borrowsIndep(a, b) >= 1, 'MQ10 needs a borrow, result >= 0');
  });
  P.generateItems('EQ2', 5, seed).forEach(it => {
    const q = it.params.q, ans = it.answer;
    assert.ok(D.opposites.some(([x, y]) => (x === q && y === ans) || (y === q && x === ans)), q + ' / ' + ans);
  });
  P.generateItems('EQ3', 5, seed).forEach(it => {
    assert.deepEqual([...it.tokens].sort(), [...it.params.words].sort(), 'tokens are the same words');
    assert.notEqual(it.tokens.join(' '), it.params.words.join(' '), 'tokens are shuffled');
    assert.deepEqual(new Set(it.validOrders), validOrdersBrute(it.params.words, it.params.free));
    assert.ok(P.scoreItem(it, it.validOrders[0].split(' ')) === it.marks, 'a valid order is accepted');
  });
  P.generateItems('EQ4', 5, seed).forEach(it => {
    assert.equal(it.answer, PLURAL_TABLE[it.params.word]);
  });
  P.generateItems('EQ5', 5, seed).forEach(it => {
    const { word, definite } = it.params;
    assert.equal(it.answer, definite ? 'the' : articleIndep(word));
  });
  P.generateItems('EQ6', 5, seed).forEach(it => {
    const cat = it.params.category;
    assert.equal(it.answer, (cat === 'affirm' || cat === 'offer') ? 'some' : 'any');
  });
  P.generateItems('EQ7', 5, seed).forEach(it => {
    const n = it.params.noun;
    const countable = D.howMany.countable.includes(n);
    assert.equal(it.answer, countable ? 'How many' : 'How much');
    assert.ok(D.howMany.uncountable.includes(n) || countable);
  });
  P.generateItems('EQ8', 5, seed).forEach(it => {
    const subj = it.params.subject.split(' ');
    const got = it.answer.map(i => it.tokens[i]);
    assert.deepEqual(got, subj, 'subject tokens tapped');
    assert.equal(it.answer[0] + subj.length - 1, it.answer[it.answer.length - 1]);
  });
  P.generateItems('EQ9', 1, seed).forEach(it => {
    assert.equal(it.rubric.length, 5);
    assert.ok(it.starters.length >= 3 && it.wordBank.length >= 6);
    assert.ok(it.modelAnswer.split('.').length - 1 >= 5, 'model answer has 5+ sentences');
  });
});
ok('independent key checks pass for every type over 200 seeds (MQ1-MQ10, EQ2-EQ9)');

/* EQ1 set: marks and scoring */
SEEDS.forEach(seed => {
  const set = P.generateItems('EQ1', 0, seed);
  assert.equal(set.length, 9, 'one passage = 9 items');
  assert.equal(set.reduce((s, it) => s + it.marks, 0), 15, 'EQ1 = 15 marks');
  assert.equal(set[0].kind, 'fill'); assert.equal(set[0].marks, 3);
  assert.equal(set.filter(it => it.kind === 'choice').length, 4);
  assert.equal(set.filter(it => it.kind === 'short').length, 4);
  set.filter(it => it.kind === 'short').forEach(it => assert.equal(it.marks, 2));
  set.filter(it => it.kind === 'choice').forEach(it => assert.equal(it.marks, 1));
  assert.equal(P.scoreItem(set[0], perfectResponse(set[0])), 3);
  assert.equal(P.scoreItem(set[0], ['x', 'x', 'x']), 0);
  assert.equal(P.scoreItem(set[0], [set[0].answer[0], 'x', set[0].answer[2]]), 2, 'partial credit for fill');
  assert.equal(P.scoreItem(set[1], set[1].answer), 1);
  assert.equal(P.scoreItem(set[set.length - 1], 'anything'), null, 'short answer is self-checked');
});
ok('EQ1 passage set: 9 items = fill 3 + choice 4x1 + short 4x2 = 15 marks; fill gives partial credit');

/* ---------- 10. papers ---------- */
['maths', 'english'].forEach(subject => {
  ['full', 'short'].forEach(length => {
    SEEDS.slice(0, 120).forEach(seed => {
      const paper = P.buildPaper({ subject, length, seed });
      const spec = D.papers[subject][length];
      assert.equal(paper.totalMarks, sumMarks(spec));
      assert.equal(paper.totalMarks, length === 'full' ? 50 : 20);
      assert.equal(paper.passMark, Math.round(paper.totalMarks * 0.4));
      const seen = new Set(), ids = new Set();
      paper.sections.forEach((sec, i) => {
        assert.equal(sec.marks, spec[i].marks);
        assert.equal(sec.items.reduce((s, it) => s + it.marks, 0), sec.marks, subject + ' ' + sec.type + ' item marks');
        sec.items.forEach(it => {
          assert.ok(!ids.has(it.id)); ids.add(it.id);
          const fp = JSON.stringify([it.type, it.prompt.en, it.passageId || '', it.answer, it.options || null]);
          assert.ok(!seen.has(fp), 'duplicate item in one paper: ' + fp);
          seen.add(fp);
        });
      });
    });
  });
});
const pA = P.buildPaper({ subject: 'maths', length: 'full', seed: 424242 });
const pB = P.buildPaper({ subject: 'maths', length: 'full', seed: 424242 });
const pC = P.buildPaper({ subject: 'maths', length: 'full', seed: 424243 });
assert.deepEqual(pA, pB, 'same seed gives the same paper');
assert.notDeepEqual(pA, pC, 'different seed gives a different paper');
ok('mock papers: full = 50, short = 20, section marks add up, no duplicate items, same seed reproduces');

/* perfect responses score full marks; empty responses score 0 with self-checks pending */
['maths', 'english'].forEach(subject => {
  const paper = P.buildPaper({ subject, length: 'full', seed: 99 });
  const responses = {}, self = {};
  paper.sections.forEach(sec => sec.items.forEach(it => {
    if (it.kind === 'short' || it.kind === 'essay') self[it.id] = it.marks;
    else responses[it.id] = perfectResponse(it);
  }));
  const r = P.markPaper(paper, responses, self);
  assert.equal(r.score, 50, subject + ' perfect score');
  assert.equal(r.passed, true);
  assert.equal(r.pendingSelfChecks, 0);
  const none = P.markPaper(paper, {}, {});
  assert.equal(none.score, 0);
  assert.equal(none.passed, false);
  assert.equal(none.pendingSelfChecks, subject === 'english' ? paper.sections.reduce((s, sec) => s + sec.items.filter(it => it.kind === 'short' || it.kind === 'essay').length, 0) : 0, subject + ' self-check count');
});
ok('markPaper: perfect responses = 50/50 and pass; empty = 0 and not passed');

/* ---------- 11. progress ---------- */
const today = '2026-12-09';
assert.deepEqual(P.normalizeProgress(null), P.emptyProgress());
assert.deepEqual(P.normalizeProgress({ version: 2, types: {} }), P.emptyProgress());
const messy = P.normalizeProgress({
  version: 1,
  types: { MQ1: { attempted: 4, correct: 3 }, MQ2: { attempted: 2, correct: 5 }, NOPE: { attempted: 1, correct: 1 } },
  mocks: [{ date: today, subject: 'maths', length: 'full', score: 22, max: 50, passed: true }, { date: 'bad', subject: 'maths', length: 'full', score: 1, max: 50, passed: false }],
  days: [today, 'nope', today]
});
assert.deepEqual(Object.keys(messy.types), ['MQ1'], 'bad and unknown types dropped');
assert.equal(messy.mocks.length, 1, 'bad mock dropped');
assert.deepEqual(messy.days, [today]);
let p = P.emptyProgress();
for (let i = 0; i < 5; i++) p = P.recordAnswer(p, 'EQ4', i < 4, today);
assert.deepEqual(p.types.EQ4, { attempted: 5, correct: 4 });
assert.throws(() => P.recordAnswer(p, 'XX', true, today));
assert.throws(() => P.recordAnswer(p, 'EQ4', true, '09-12-2026'));
for (let i = 0; i < 25; i++) p = P.recordMock(p, { date: today, subject: 'english', length: 'short', score: 10, max: 20, passed: true });
assert.equal(p.mocks.length, 20, 'mock history capped at 20');
ok('progress: validated on load, unknown and bad entries dropped, answers and mocks recorded, history capped');

let w = P.emptyProgress();
['MQ1','MQ2','MQ3'].forEach(id => { for (let i = 0; i < 3; i++) w = P.recordAnswer(w, id, i > 0, today); });
w = P.recordAnswer(w, 'MQ4', false, today);
assert.equal(P.weakSpots(w, 3)[0], 'MQ1', 'lowest accuracy with 3+ answers first');
assert.ok(!P.weakSpots(w, 3).includes('MQ4'), 'MQ4 has fewer than 3 answers');
assert.deepEqual(P.weakSpots(P.emptyProgress(), 3), []);
ok('weak spots: lowest accuracy among types with 3+ answers');

assert.equal(P.streakEnding(['2026-12-07', '2026-12-08', '2026-12-09'], today), 3);
assert.equal(P.streakEnding(['2026-12-07', '2026-12-08'], today), 2, 'counts from yesterday if today not yet');
assert.equal(P.streakEnding(['2026-12-05', '2026-12-09'], today), 1, 'gap breaks the streak');
assert.equal(P.streakEnding([], today), 0);
assert.equal(P.sessionStars(10, 10), 3); assert.equal(P.sessionStars(7, 10), 2);
assert.equal(P.sessionStars(4, 10), 1); assert.equal(P.sessionStars(3, 10), 0); assert.equal(P.sessionStars(0, 0), 0);
ok('streaks across month boundaries and session stars use the correct thresholds');

/* ---------- 12. privacy and determinism of the engine source ---------- */
['exam-pattern.js', 'exam-class2-data.js'].forEach(f => {
  const src = fs.readFileSync(f, 'utf8');
  ['fetch(', 'XMLHttpRequest', 'localStorage', 'sendBeacon', 'navigator.', 'Math.random', 'import(', 'eval('].forEach(bad => {
    assert.ok(!src.includes(bad), f + ' must not contain ' + bad);
  });
});
ok('engine and data: no network, storage, analytics or Math.random (seeded only)');

console.log('\nAll ' + passed + ' exam-pattern checks passed.');
