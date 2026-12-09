/* Class 2 exam practice engine: pure logic, no DOM, no storage, no network.
   Items come from exam-class2-data.js using a seeded RNG (same seed = same paper).
   Every answer key is computed here; tests/exam-pattern.cjs recomputes the keys independently.
   Exposes window.BalExamPattern. */
(function(root){
'use strict';
const D = root.BalExamData;
if (!D) throw new Error('exam-class2-data.js must load before exam-pattern.js');

const NE_DIGITS = '०१२३४५६७८९';
const PASS_RATE = 0.4;

/* ---------- seeded random ---------- */
function rngFrom(seed){
  let a = (seed >>> 0) || 0x9E3779B9;
  return function(){
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function int(rng, lo, hi){ return lo + Math.floor(rng() * (hi - lo + 1)); }
function pick(rng, arr){ return arr[Math.floor(rng() * arr.length)]; }
function shuffle(rng, arr){
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function sample(rng, arr, k){ return shuffle(rng, arr).slice(0, k); }

/* ---------- Nepali digits ---------- */
function toNe(n){ return String(n).replace(/[0-9]/g, d => NE_DIGITS[+d]); }
function fromNe(s){ return String(s).replace(/[०-९]/g, c => String(NE_DIGITS.indexOf(c))); }
/* Accepts Arabic or Nepali digits, optional commas/spaces. Returns an integer or NaN. */
function parseNumber(input){
  const s = fromNe(input == null ? '' : String(input)).replace(/[,\s]/g, '');
  return /^\d+$/.test(s) ? Number(s) : NaN;
}

/* ---------- English number names (0-999) ---------- */
const ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numberWords(n){
  if (n < 20) return ONES[n];
  if (n < 100){ const o = n % 10; return TENS[Math.floor(n / 10)] + (o ? '-' + ONES[o] : ''); }
  const r = n % 100;
  return ONES[Math.floor(n / 100)] + ' hundred' + (r ? ' and ' + numberWords(r) : '');
}
function wordTokens(text){ return String(text).toLowerCase().replace(/-/g, ' ').split(/\s+/).filter(Boolean); }
function normalizeTyped(text){
  return wordTokens(String(text).replace(/,/g, ' ')).filter(w => w !== 'and');
}

/* ---------- plural and article rules ---------- */
function pluralize(word){
  if (Object.prototype.hasOwnProperty.call(D.pluralIrregular, word)){
    return { plural: D.pluralIrregular[word], rule: 'irregular' };
  }
  if (/[^aeiou]y$/i.test(word)) return { plural: word.slice(0, -1) + 'ies', rule: 'y-ies' };
  if (/(s|x|z|ch|sh)$/i.test(word)) return { plural: word + 'es', rule: 'es' };
  return { plural: word + 's', rule: 's' };
}
function articleFor(word){ return /^[aeiou]/i.test(word) ? 'an' : 'a'; }

/* ---------- sentence word order ---------- */
function permutations(list){
  if (list.length <= 1) return [list.slice()];
  const out = [];
  list.forEach((x, i) => {
    const rest = list.slice(0, i).concat(list.slice(i + 1));
    permutations(rest).forEach(p => out.push([x].concat(p)));
  });
  return out;
}
/* All accepted orders. Core words keep their order; the movable word may start or end the sentence. */
function validOrders(words, freeIndex){
  const idx = words.map((_, i) => i);
  const coreOrder = idx.filter(i => i !== freeIndex).join(',');
  const out = new Set();
  permutations(idx).forEach(perm => {
    if (perm.filter(i => i !== freeIndex).join(',') !== coreOrder) return;
    if (freeIndex >= 0 && perm[0] !== freeIndex && perm[perm.length - 1] !== freeIndex) return;
    out.add(perm.map(i => words[i].toLowerCase()).join(' '));
  });
  return [...out];
}

/* ---------- type helpers ---------- */
const TYPE_BY_ID = {};
D.types.forEach(t => { TYPE_BY_ID[t.id] = t; });
const TYPE_IDS = D.types.map(t => t.id);
function typeInfo(id){
  if (!TYPE_BY_ID[id]) throw new Error('Unknown exam type: ' + id);
  return TYPE_BY_ID[id];
}
function unitName(u, n){ return n === 1 ? u.one : u.many; }
function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

/* numeric distractors: plausible wrong answers, never equal to the answer, never below 1 */
function numericDistractors(rng, answer, k, extra){
  const cands = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10, answer * 2, Math.floor(answer / 2)]
    .concat(extra || []);
  const uniq = [...new Set(cands)].filter(v => Number.isInteger(v) && v >= 1 && v !== answer);
  if (uniq.length < k) throw new Error('not enough distractors for ' + answer);
  return sample(rng, uniq, k);
}
function choice(rng, answer, distractors){ return { options: shuffle(rng, [answer].concat(distractors)), answer }; }

function bi(ne, en){ return { ne, en }; }
function base(type, fields){
  const info = typeInfo(type);
  return Object.assign({ type, subject: info.subject, marks: info.itemMarks }, fields);
}

/* ---------- generators (one item per call unless noted) ---------- */
function genMQ1(rng){
  const f = pick(rng, D.facts);
  if (f.k === 'conv'){
    const answer = f.n * f.f;
    const from = D.units[f.from], to = D.units[f.to];
    const note30 = f.note === true;
    const en = `${f.n} ${unitName(from, f.n)} = ? ${unitName(to, answer)}` + (note30 ? ' (count each month as 30 days)' : '');
    const ne = `${toNe(f.n)} ${from.ne} = कति ${to.ne}?` + (note30 ? ' (प्रत्येक महिना ३० दिनको मानेर)' : '');
    return base('MQ1', Object.assign({
      kind: 'choice', params: { k: 'conv', n: f.n, f: f.f },
      prompt: bi(ne, en),
      hint: bi(`पहिलो सङ्ख्यालाई ${toNe(f.f)} ले गुणा गर्नुहोस्।`, `Multiply the first number by ${f.f}.`),
      explain: bi(`${toNe(f.n)} × ${toNe(f.f)} = ${toNe(answer)}`, `${f.n} × ${f.f} = ${answer}`)
    }, choice(rng, answer, numericDistractors(rng, answer, 2))));
  }
  if (f.k === 'ord'){
    const answer = D.months.en[f.n - 1];
    const others = D.months.en.filter(m => m !== answer);
    return base('MQ1', Object.assign({
      kind: 'choice', params: { k: 'ord', n: f.n },
      prompt: bi(`वर्षको ${D.ordinalsNe[f.n - 1]} महिना कुन हो?`, `Which is month number ${f.n} of the year?`),
      hint: bi('जनवरीबाट गन्नुहोस्।', 'Count the months starting from January.'),
      explain: bi(`${toNe(f.n)} नम्बरको महिना ${answer} हो।`, `Month ${f.n} is ${answer}.`)
    }, choice(rng, answer, sample(rng, others, 2))));
  }
  if (f.k === 'next'){
    const cur = D.months.ne[f.m], answer = D.months.ne[(f.m + 1) % 12];
    const others = D.months.ne.filter(m => m !== cur && m !== answer);
    return base('MQ1', Object.assign({
      kind: 'choice', params: { k: 'next', m: f.m },
      prompt: bi(`${cur} पछि कुन महिना आउँछ?`, `Which Nepali month comes after ${cur}?`),
      hint: bi('महिनाहरूको क्रम हेर्नुहोस्।', 'Look at the months in their order.'),
      explain: bi(`क्रम: ${D.months.ne.join(', ')}`, `Order: ${D.months.ne.join(', ')}`)
    }, choice(rng, answer, sample(rng, others, 2))));
  }
  if (f.k === 'seq'){
    const t0 = f.a, t1 = f.a + f.s, t2 = f.a + 2 * f.s, answer = f.a + 3 * f.s;
    return base('MQ1', Object.assign({
      kind: 'choice', params: { k: 'seq', a: f.a, s: f.s },
      prompt: bi(`अर्को सङ्ख्या कति हो? ${toNe(t0)}, ${toNe(t1)}, ${toNe(t2)}, ___`, `Write the next number: ${t0}, ${t1}, ${t2}, ___`),
      hint: bi('जोडिएका दुई सङ्ख्याको फरक हेर्नुहोस्।', 'Find the difference between two neighbouring numbers.'),
      explain: bi(`सङ्ख्या हरेक पटक ${toNe(f.s)} ले बढ्छ। ${toNe(t2)} + ${toNe(f.s)} = ${toNe(answer)}`, `The numbers go up by ${f.s} each time: ${t2} + ${f.s} = ${answer}.`)
    }, choice(rng, answer, numericDistractors(rng, answer, 2, [answer + f.s, answer - f.s]))));
  }
  if (f.k === 'div'){
    const answer = f.total / f.by;
    const g = D.groupUnits[f.unit];
    return base('MQ1', Object.assign({
      kind: 'choice', params: { k: 'div', total: f.total, by: f.by },
      prompt: bi(`${toNe(f.total)} = कति ${g.ne}?`, `${f.total} = ? ${g.en}`),
      hint: bi(`${toNe(f.by)} ले भाग गर्नुहोस्।`, `Divide ${f.total} by ${f.by}.`),
      explain: bi(`${toNe(f.total)} ÷ ${toNe(f.by)} = ${toNe(answer)}`, `${f.total} ÷ ${f.by} = ${answer}`)
    }, choice(rng, answer, numericDistractors(rng, answer, 2))));
  }
  throw new Error('unknown fact kind ' + f.k);
}

function genMQ2(rng){
  const n = int(rng, 10, 999);
  const tokens = wordTokens(numberWords(n));
  const pool = ['twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety','hundred','and','one','two','three','four','five','six','seven','eight','nine','ten'];
  const extra = sample(rng, pool.filter(w => !tokens.includes(w)), 2);
  return base('MQ2', {
    kind: 'words', params: { n }, answer: numberWords(n), answerTokens: tokens,
    tiles: shuffle(rng, tokens.concat(extra)), answerNumber: n,
    prompt: bi(`${toNe(n)} को अंग्रेजी नाम लेख्नुहोस्।`, `Write the number name for ${n}.`),
    hint: bi('सयबाट सुरु गर्नुहोस्, त्यसपछि दहाइ र एकाइ।', 'Start with the hundreds, then the tens and ones.'),
    explain: bi(`${toNe(n)} लाई "${numberWords(n)}" लेखिन्छ।`, `${n} is written as "${numberWords(n)}".`)
  });
}

function genMQ3(rng){
  const n = int(rng, 10, 999);
  const dir = pick(rng, ['toArabic', 'toNepali']);
  const toArabic = dir === 'toArabic';
  return base('MQ3', {
    kind: 'numeral', params: { n, dir }, answer: n,
    prompt: toArabic
      ? bi(`${toNe(n)} लाई सामान्य अङ्कमा (0–9) लेख्नुहोस्।`, `Write ${toNe(n)} in normal digits (0–9).`)
      : bi(`${n} लाई नेपाली अङ्कमा (०–९) लेख्नुहोस्।`, `Write ${n} in Nepali digits (०–९).`),
    hint: bi('० = 0, १ = 1, २ = 2, ३ = 3, ४ = 4, ५ = 5, ६ = 6, ७ = 7, ८ = 8, ९ = 9', '० = 0, १ = 1, २ = 2, ३ = 3, ४ = 4, ५ = 5, ६ = 6, ७ = 7, ८ = 8, ९ = 9'),
    explain: bi(`${n} = ${toNe(n)}`, `${toNe(n)} = ${n}`)
  });
}

function genMQ4(rng){
  const n = int(rng, 100, 999);
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
  return base('MQ4', {
    kind: 'place', params: { n }, answer: { h, t, o },
    prompt: bi(`${toNe(n)} मा सय, दहाइ र एकाइको अङ्क लेख्नुहोस्।`, `Write the hundreds, tens and ones of ${n}.`),
    hint: bi('अन्तिम अङ्क एकाइ हो; त्यसअघिको अङ्क दहाइ हो।', 'The last digit is the ones. The digit before it is the tens.'),
    explain: bi(`${toNe(n)} = ${toNe(h)} सय + ${toNe(t)} दहाइ + ${toNe(o)} एकाइ`, `${n} = ${h} hundreds + ${t} tens + ${o} ones`)
  });
}

function genMQ5(rng){
  for (let tries = 0; tries < 300; tries++){
    const n = int(rng, 100, 999);
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
    const correct = `${h * 100} + ${t * 10} + ${o}`;
    const cands = [
      `${h * 100} + ${o}`,
      `${h} + ${t} + ${o}`,
      `${h * 100} + ${t} + ${o}`,
      `${h} + ${t * 10} + ${o}`,
      `${o} + ${t * 10} + ${h * 100}`
    ].filter(s => s !== correct);
    const uniq = [...new Set(cands)];
    if (uniq.length < 2) continue;
    return base('MQ5', Object.assign({
      kind: 'choice', params: { n },
      prompt: bi(`${toNe(n)} लाई विस्तारित रूपमा लेख्नुहोस्।`, `Write ${n} in expanded form.`),
      hint: bi('सबै स्थान गन्नुहोस्, शून्य भए पनि 0 लेख्नुहोस्।', 'Count every place, and write 0 when a place is empty.'),
      explain: bi(`${toNe(h)} सय = ${toNe(h * 100)}, ${toNe(t)} दहाइ = ${toNe(t * 10)}, ${toNe(o)} एकाइ = ${toNe(o)}`, `${h} hundreds = ${h * 100}, ${t} tens = ${t * 10}, ${o} ones = ${o}`)
    }, choice(rng, correct, sample(rng, uniq, 2))));
  }
  throw new Error('could not build MQ5 item');
}

function genMQ6(rng){
  const mode = pick(rng, ['equal', 'thousand', 'diff']);
  let a, b;
  if (mode === 'equal'){ a = int(rng, 10, 999); b = a; }
  else if (mode === 'thousand'){ a = int(rng, 100, 999); b = 1000; if (rng() < 0.5){ const t = a; a = b; b = t; } }
  else { a = int(rng, 10, 999); b = int(rng, 10, 999); if (a === b) b = a < 999 ? a + 1 : a - 1; }
  const answer = a > b ? '>' : (a < b ? '<' : '=');
  return base('MQ6', Object.assign({
    kind: 'choice', params: { a, b },
    prompt: bi(`${toNe(a)} र ${toNe(b)} मध्ये कुन चिन्ह मिल्छ? (>, <, =)`, `Compare: ${a} ___ ${b}. Choose >, < or =.`),
    hint: bi('पहिले सय हेर्नुहोस्; बराबर भए दहाइ हेर्नुहोस्।', 'Compare the hundreds first. If they are the same, compare the tens.'),
    explain: bi(`${toNe(a)} ${answer} ${toNe(b)}`, `${a} ${answer} ${b}`)
  }, choice(rng, answer, ['>', '<', '='].filter(s => s !== answer))));
}

function genMQ7(rng){
  const variant = pick(rng, ['even', 'odd']);
  const isTarget = v => (variant === 'even' ? v % 2 === 0 : v % 2 === 1);
  for (let tries = 0; tries < 500; tries++){
    const nums = [];
    while (nums.length < 9){ const v = int(rng, 1, 999); if (!nums.includes(v)) nums.push(v); }
    const targets = nums.filter(isTarget);
    if (targets.length < 3 || targets.length > 5) continue;
    const circled = nums.map((v, i) => (isTarget(v) ? i : -1)).filter(i => i >= 0);
    const ordered = targets.slice().sort((x, y) => x - y);
    const vne = variant === 'even' ? 'जोर' : 'बिजोर';
    return base('MQ7', {
      kind: 'grid', params: { variant, numbers: nums }, cells: nums,
      answer: { circled, ordered },
      prompt: bi(`${vne} सङ्ख्या घेरा लगाउनुहोस्, त्यसपछि सानोदेखि ठूलोसम्म क्रममा लेख्नुहोस्।`, `Circle all the ${variant} numbers. Then write them in order from smallest to biggest.`),
      hint: bi(variant === 'even' ? 'जोर सङ्ख्या ०, २, ४, ६ वा ८ मा अन्त्य हुन्छन्।' : 'बिजोर सङ्ख्या १, ३, ५, ७ वा ९ मा अन्त्य हुन्छन्।', variant === 'even' ? 'Even numbers end in 0, 2, 4, 6 or 8.' : 'Odd numbers end in 1, 3, 5, 7 or 9.'),
      explain: bi(`${vne} सङ्ख्या: ${ordered.map(toNe).join(', ')}`, `${variant === 'even' ? 'Even' : 'Odd'} numbers: ${ordered.join(', ')}`)
    });
  }
  throw new Error('could not build MQ7 item');
}

function genMQ8(rng){
  const form = pick(rng, ['tensToNum', 'numToTens', 'hundredsToNum']);
  const n = int(rng, 1, 9);
  const w = D.neOnes[n];
  if (form === 'tensToNum'){
    const answer = 10 * n;
    return base('MQ8', Object.assign({
      kind: 'choice', params: { form, n },
      prompt: bi(`${w} दहाइ = कति?`, `"${cap(ONES[n])} tens" = ?`),
      hint: bi('दहाइ भनेको १० ले गुणा।', 'Tens: multiply by 10.'),
      explain: bi(`${w} दहाइ = ${toNe(n)} × १० = ${toNe(answer)}`, `${cap(ONES[n])} tens = ${n} × 10 = ${answer}`)
    }, choice(rng, answer, numericDistractors(rng, answer, 2, [answer + 5]))));
  }
  if (form === 'numToTens'){
    const shown = 10 * n;
    return base('MQ8', Object.assign({
      kind: 'choice', params: { form, n },
      prompt: bi(`${toNe(shown)} = कति दहाइ?`, `${shown} = ? tens`),
      hint: bi(`${toNe(shown)} मा कति पटक १० छ?`, `How many groups of 10 are in ${shown}?`),
      explain: bi(`${toNe(shown)} = ${toNe(n)} × १० = ${toNe(n)} दहाइ`, `${shown} = ${n} × 10, so it is ${n} tens.`)
    }, choice(rng, n, numericDistractors(rng, n, 2))));
  }
  const answer = 100 * n;
  return base('MQ8', Object.assign({
    kind: 'choice', params: { form, n },
    prompt: bi(`${w} सय = कति?`, `"${cap(ONES[n])} hundreds" = ?`),
    hint: bi('सय भनेको १०० ले गुणा।', 'Hundreds: multiply by 100.'),
    explain: bi(`${w} सय = ${toNe(n)} × १०० = ${toNe(answer)}`, `${cap(ONES[n])} hundreds = ${n} × 100 = ${answer}`)
  }, choice(rng, answer, numericDistractors(rng, answer, 2, [answer + 50]))));
}

function carryCount(a, b){
  let x = a, y = b, carry = 0, count = 0;
  while (x > 0 || y > 0){
    const s = (x % 10) + (y % 10) + carry;
    carry = s >= 10 ? 1 : 0;
    count += carry;
    x = Math.floor(x / 10); y = Math.floor(y / 10);
  }
  return count;
}
function borrowCount(a, b){
  let x = a, y = b, borrow = 0, count = 0;
  while (x > 0 || y > 0){
    const d = (x % 10) - borrow;
    if (d < (y % 10)){ count++; borrow = 1; } else borrow = 0;
    x = Math.floor(x / 10); y = Math.floor(y / 10);
  }
  return count;
}

function genMQ9(rng){
  let a, b;
  do { a = int(rng, 1000, 9999); b = int(rng, 1000, 9999); } while (carryCount(a, b) < 1);
  const answer = a + b;
  return base('MQ9', {
    kind: 'column', params: { a, b }, answer,
    prompt: bi(`${toNe(a)} + ${toNe(b)} = कति?`, `Add in columns: ${a} + ${b} = ?`),
    hint: bi('एकाइबाट जोड्नुहोस्। १० वा सोभन्दा बढी भए अर्को स्थानमा एक सार्नुहोस्।', 'Add from the ones. Carry 1 when a column makes 10 or more.'),
    explain: bi(`उत्तर: ${toNe(answer)}`, `Answer: ${answer}`)
  });
}

function genMQ10(rng){
  let a, b;
  do { a = int(rng, 1000, 9999); b = int(rng, 1000, a); } while (borrowCount(a, b) < 1);
  const answer = a - b;
  return base('MQ10', {
    kind: 'column', params: { a, b }, answer,
    prompt: bi(`${toNe(a)} − ${toNe(b)} = कति?`, `Subtract in columns: ${a} − ${b} = ?`),
    hint: bi('माथिल्लो अङ्क सानो भए अर्को स्थानबाट एक सापट लिनुहोस्।', 'If the top digit is smaller, borrow 1 from the next place.'),
    explain: bi(`उत्तर: ${toNe(answer)}`, `Answer: ${answer}`)
  });
}

function genEQ2(rng){
  const pair = pick(rng, D.opposites);
  const flip = rng() < 0.5;
  const q = flip ? pair[1] : pair[0];
  const answer = flip ? pair[0] : pair[1];
  const others = [];
  D.opposites.forEach(p => { if (p !== pair){ others.push(p[0]); others.push(p[1]); } });
  return base('EQ2', Object.assign({
    kind: 'choice', params: { q, answer },
    prompt: bi(`"${q}" को विपरीत शब्द कुन हो?`, `What is the opposite of "${q}"?`),
    hint: bi('अर्को पट्टिको अर्थ भएको शब्द सोच्नुहोस्।', 'Think of a word that means the other side.'),
    explain: bi(`"${q}" र "${answer}" विपरीत शब्द हुन्।`, `"${q}" and "${answer}" are opposites.`)
  }, choice(rng, answer, sample(rng, others, 2))));
}

function genEQ3(rng){
  const s = pick(rng, D.sentences);
  let tokens;
  do { tokens = shuffle(rng, s.words); } while (tokens.join(' ') === s.words.join(' '));
  const orders = validOrders(s.words, s.free);
  return base('EQ3', {
    kind: 'rearrange', params: { words: s.words, free: s.free }, tokens,
    answer: s.words.join(' '), validOrders: orders,
    prompt: bi('शब्दहरू सही क्रममा मिलाएर वाक्य बनाउनुहोस्।', 'Tap the words in the right order to make a sentence.'),
    hint: bi('कर्ता पहिले, त्यसपछि क्रिया आउँछ।', 'The subject comes first, then the verb.'),
    explain: bi(`सही वाक्य: "${s.words.join(' ')}"। अर्को सही क्रम पनि स्वीकार हुन्छ।`, `"${s.words.join(' ')}" is one correct order. Other correct orders are also accepted.`)
  });
}

function genEQ4(rng){
  const word = pick(rng, D.plurals);
  const p = pluralize(word);
  const ruleLabel = {
    's': { en: 'add -s', ne: '-s थप्नुहोस्' },
    'es': { en: 'add -es', ne: '-es थप्नुहोस्' },
    'y-ies': { en: 'change y to -ies', ne: 'y हटाएर -ies थप्नुहोस्' },
    'irregular': { en: 'irregular plural', ne: 'अनियमित बहुवचन' }
  }[p.rule];
  const wrong = [word + 's', word + 'es', word.replace(/y$/, 'ies'), word].filter(w => w !== p.plural);
  return base('EQ4', Object.assign({
    kind: 'choice', params: { word }, answer: p.plural,
    prompt: bi(`"${word}" को बहुवचन छान्नुहोस्।`, `Plural of "${word}"?`),
    hint: bi('शब्दको अन्तिम अक्षर हेर्नुहोस्।', 'Look at the last letter of the word.'),
    explain: bi(`"${word}" → "${p.plural}" (${ruleLabel.ne})`, `"${word}" → "${p.plural}" (${ruleLabel.en})`)
  }, choice(rng, p.plural, sample(rng, [...new Set(wrong)], 2))));
}

function genEQ5(rng){
  const definite = rng() < 0.3;
  const word = definite ? pick(rng, D.uniqueNouns) : pick(rng, D.articleNouns);
  const answer = definite ? 'the' : articleFor(word);
  const frame = definite ? pick(rng, D.articleFrames.def) : pick(rng, D.articleFrames.indef);
  const vowel = /^[aeiou]/i.test(word);
  return base('EQ5', Object.assign({
    kind: 'choice', params: { word, definite }, answer,
    prompt: bi('सही आर्टिकल छान्नुहोस्।', frame.replace('{n}', word)),
    hint: bi("स्वर ध्वनिअघि 'an', अन्यमा 'a'; एउटै मात्र भएको वस्तुअघि 'the'।", "Use 'an' before a vowel sound, 'a' before other sounds, and 'the' for one-of-a-kind things."),
    explain: bi(definite ? `"${word}" एउटै मात्र हो, त्यसैले "the"।` : `"${word}" ${vowel ? 'स्वरबाट' : 'व्यञ्जनबाट'} सुरु हुन्छ, त्यसैले "${answer}"।`, definite ? `"${word}" is one of a kind, so use "the".` : `"${word}" starts with a ${vowel ? 'vowel' : 'consonant'} sound, so use "${answer}".`)
  }, choice(rng, answer, ['a', 'an', 'the'].filter(s => s !== answer))));
}

function genEQ6(rng){
  const category = pick(rng, ['affirm', 'offer', 'neg', 'question']);
  const noun = pick(rng, D.someAnyNouns);
  const answer = (category === 'affirm' || category === 'offer') ? 'some' : 'any';
  const sentence = D.someAnyFrames[category].replace('{n}', noun);
  return base('EQ6', Object.assign({
    kind: 'choice', params: { category, noun }, answer,
    prompt: bi('सही शब्द छान्नुहोस्: some वा any', sentence),
    hint: bi("सकारात्मक वाक्य र प्रस्तावमा 'some'; नकारात्मक र प्रश्नमा 'any'।", "Use 'some' in positive sentences and offers. Use 'any' in negatives and questions."),
    explain: bi(`"${answer}" लाग्छ।`, `Use "${answer}" here.`)
  }, choice(rng, answer, ['some', 'any', 'no'].filter(s => s !== answer))));
}

function genEQ7(rng){
  const countable = rng() < 0.5;
  const noun = pick(rng, countable ? D.howMany.countable : D.howMany.uncountable);
  const answer = countable ? 'How many' : 'How much';
  return base('EQ7', Object.assign({
    kind: 'choice', params: { noun, countable }, answer,
    prompt: bi('सही प्रश्न-शब्द छान्नुहोस्।', D.howManyFrame.replace('{n}', noun)),
    hint: bi("गन्न सकिने चीजमा 'How many', नगन्न सकिने चीजमा 'How much'।", "Countable things (books, apples) take 'How many'. Uncountable things (water, rice) take 'How much'."),
    explain: bi(`"${noun}" ${countable ? 'गन्न सकिने' : 'नगन्न सकिने'} हो, त्यसैले "${answer}"।`, `"${noun}" is ${countable ? 'countable' : 'uncountable'}, so use "${answer}".`)
  }, choice(rng, answer, ['How many', 'How much', 'How long'].filter(s => s !== answer))));
}

function genEQ8(rng){
  const entry = pick(rng, D.subjectSentences);
  const pred = pick(rng, entry.predicates);
  const prefix = pick(rng, [''].concat(D.subjectPrefixes));
  const pTokens = prefix ? prefix.split(/\s+/) : [];
  const sTokens = entry.subject.split(/\s+/);
  const tokens = pTokens.concat(sTokens, pred.split(/\s+/));
  const indices = sTokens.map((_, i) => pTokens.length + i);
  return base('EQ8', {
    kind: 'subject-tap', params: { subject: entry.subject, prefix }, tokens,
    answer: indices,
    prompt: bi('वाक्यको कर्ता (कसले वा के गर्छ) थिच्नुहोस्।', 'Tap the subject: who or what the sentence is about.'),
    hint: bi('क्रिया (गर्छ, हुन्छ, खान्छ आदि) भन्दा अघिको शब्दहरू हेर्नुहोस्।', 'Look at the words before the verb.'),
    explain: bi(`कर्ता: "${entry.subject}"`, `The subject is "${entry.subject}".`)
  });
}

function genEQ9(rng){
  const topic = pick(rng, D.essays);
  return base('EQ9', {
    kind: 'essay', params: { topic: topic.id }, topicId: topic.id,
    title: topic.title, starters: topic.starters, wordBank: topic.wordBank,
    rubric: D.essayRubric, modelAnswer: topic.model,
    prompt: bi('यो विषयमा ५–६ वाक्य लेख्नुहोस्। सुरुवाती वाक्य र शब्दहरू प्रयोग गर्नुहोस्।', 'Write 5–6 sentences on this topic. Use the starters and word bank.'),
    hint: bi('पहिले परिचय, त्यसपछि ३ काम, अन्तमा भावना लेख्नुहोस्।', 'Start with an introduction, then 3 activities, then your feelings.'),
    explain: bi('नमुना उत्तर सहित रुब्रिकसँग आफैँले वा आमाबाबुले जाँच्नुहोस्।', 'Check your essay with the model answer and rubric (self or parent check).')
  });
}

/* EQ1: one passage gives 11 items (fill 3 marks, 4 choice x 1 mark, 4 short x 2 marks = 15). */
function genEQ1(rng){
  const p = pick(rng, D.passages);
  const items = [];
  const ref = p.id;
  items.push(base('EQ1', {
    kind: 'fill', passageId: ref, params: { passage: p.id }, marks: 3,
    bank: shuffle(rng, p.bank), answer: p.blanks.slice(),
    prompt: bi('खाली ठाउँमा बैंकबाट सही शब्द राख्नुहोस्।', 'Fill the 3 blanks with words from the word bank.'),
    hint: bi('वाक्यको अर्थ मिल्ने शब्द छान्नुहोस्।', 'Pick the word that fits the meaning of the sentence.'),
    explain: bi('अनुच्छेदमा उत्तर लेखिएको छ।', 'The answers are in the passage.')
  }));
  p.mcq.forEach(q => {
    items.push(base('EQ1', Object.assign({
      kind: 'choice', passageId: ref, params: { passage: p.id },
      prompt: bi(q.q.ne, q.q.en),
      hint: bi('मुख्य शब्द भएको वाक्य खोज्नुहोस्।', 'Find the sentence with the key word.'),
      explain: bi('उत्तर अनुच्छेदमा नै लेखिएको छ।', 'The answer is stated in the passage.')
    }, choice(rng, q.correct, q.wrong.slice()), { marks: 1 })));
  });
  p.shorts.forEach(s => {
    items.push(base('EQ1', {
      kind: 'short', passageId: ref, params: { passage: p.id }, marks: 2,
      prompt: bi(s.q.ne, s.q.en), modelAnswer: s.model, keywords: s.keywords.slice(),
      hint: bi('अनुच्छेदबाट मुख्य विवरण लेख्नुहोस्।', 'Write the main detail from the passage in your own words.'),
      explain: bi('नमुना उत्तर र शब्दसूचीसँग आफैँले वा आमाबाबुले जाँच्नुहोस्।', 'Check with the model answer and keyword list (self or parent check).')
    }));
  });
  return items;
}

const GEN = {
  MQ1: genMQ1, MQ2: genMQ2, MQ3: genMQ3, MQ4: genMQ4, MQ5: genMQ5,
  MQ6: genMQ6, MQ7: genMQ7, MQ8: genMQ8, MQ9: genMQ9, MQ10: genMQ10,
  EQ1: genEQ1, EQ2: genEQ2, EQ3: genEQ3, EQ4: genEQ4, EQ5: genEQ5,
  EQ6: genEQ6, EQ7: genEQ7, EQ8: genEQ8, EQ9: genEQ9
};

function fingerprint(it){
  return [it.type, it.kind, it.passageId || '', it.prompt.en, JSON.stringify(it.answer), (it.options || []).join('/')].join('|');
}

/* Generate items of one type. EQ1 always returns the full passage set (11 items). */
function generateItems(type, count, seed){
  if (!GEN[type]) throw new Error('No generator for ' + type);
  const rng = rngFrom(seed);
  if (type === 'EQ1') return GEN.EQ1(rng).map((it, i) => Object.assign(it, { id: 'EQ1-' + i }));
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < count){
    if (++guard > 20000) throw new Error('could not generate ' + count + ' unique ' + type + ' items');
    const it = GEN[type](rng);
    const fp = fingerprint(it);
    if (seen.has(fp)) continue;
    seen.add(fp);
    out.push(Object.assign(it, { id: type + '-' + out.length }));
  }
  return out;
}

/* Build a mock paper. Same subject, length and seed always give the same paper. */
function buildPaper(opts){
  const subject = opts.subject, length = opts.length, seed = opts.seed >>> 0;
  const spec = D.papers[subject] && D.papers[subject][length];
  if (!spec) throw new Error('Unknown paper: ' + subject + ' ' + length);
  const rng = rngFrom(seed);
  const seen = new Set();
  const sections = spec.map((sec, si) => {
    const info = typeInfo(sec.type);
    let items;
    if (sec.type === 'EQ1'){
      items = GEN.EQ1(rng).map((it, i) => Object.assign(it, { id: 'S' + si + '-' + i }));
    } else {
      items = [];
      const need = sec.marks / info.itemMarks;
      let guard = 0;
      while (items.length < need){
        if (++guard > 20000) throw new Error('paper section ' + sec.type + ' stuck');
        const it = GEN[sec.type](rng);
        const fp = fingerprint(it);
        if (seen.has(fp)) continue;
        seen.add(fp);
        items.push(Object.assign(it, { id: 'S' + si + '-' + items.length }));
      }
    }
    const sum = items.reduce((s, it) => s + it.marks, 0);
    if (sum !== sec.marks) throw new Error(sec.type + ' marks ' + sum + ' != ' + sec.marks);
    return { type: sec.type, marks: sec.marks, items };
  });
  const totalMarks = sections.reduce((s, sec) => s + sec.marks, 0);
  return { subject, length, seed, sections, totalMarks, passMark: Math.round(totalMarks * PASS_RATE) };
}

/* ---------- marking ---------- */
function sameList(a, b){ return a.length === b.length && a.every((v, i) => v === b[i]); }

/* Points for an auto-marked item, or null for self/parent-checked items (short, essay). */
function scoreItem(item, resp){
  const manual = item.kind === 'short' || item.kind === 'essay';
  if (resp === undefined || resp === null) return manual ? null : 0;
  switch (item.kind){
    case 'choice':
      return resp === item.answer ? item.marks : 0;
    case 'words': {
      if (Array.isArray(resp)) return sameList(resp.map(String), item.answerTokens) ? item.marks : 0;
      if (parseNumber(resp) === item.answerNumber) return item.marks;
      return sameList(normalizeTyped(resp), normalizeTyped(item.answer)) ? item.marks : 0;
    }
    case 'numeral':
    case 'column':
      return parseNumber(resp) === item.answer ? item.marks : 0;
    case 'place': {
      if (!resp) return 0;
      return Number(resp.h) === item.answer.h && Number(resp.t) === item.answer.t && Number(resp.o) === item.answer.o ? item.marks : 0;
    }
    case 'grid': {
      if (!resp || !Array.isArray(resp.circled) || !Array.isArray(resp.ordered)) return 0;
      const circled = resp.circled.map(Number).slice().sort((x, y) => x - y);
      const ordered = resp.ordered.map(Number);
      const okC = sameList(circled, item.answer.circled.slice().sort((x, y) => x - y));
      const okO = sameList(ordered, item.answer.ordered);
      return okC && okO ? item.marks : 0;
    }
    case 'subject-tap': {
      if (!Array.isArray(resp)) return 0;
      const got = resp.map(Number).slice().sort((x, y) => x - y);
      return sameList(got, item.answer) ? item.marks : 0;
    }
    case 'rearrange': {
      if (!Array.isArray(resp)) return 0;
      const s = resp.map(w => String(w).toLowerCase()).join(' ');
      return item.validOrders.includes(s) ? item.marks : 0;
    }
    case 'fill': {
      if (!Array.isArray(resp)) return 0;
      let points = 0;
      item.answer.forEach((a, i) => { if (resp[i] === a) points++; });
      return points;
    }
    case 'short':
    case 'essay':
      return null;
    default:
      throw new Error('unknown item kind ' + item.kind);
  }
}
function checkAnswer(item, resp){
  const p = scoreItem(item, resp);
  return p !== null && p === item.marks;
}

/* Mark a whole paper. responses: {itemId: answer}. selfScores: {itemId: 0..marks} for short and essay items. */
function markPaper(paper, responses, selfScores){
  const resp = responses || {}, self = selfScores || {};
  let score = 0, pending = 0;
  const bySection = {};
  paper.sections.forEach(sec => {
    let secScore = 0;
    sec.items.forEach(it => {
      let p = scoreItem(it, resp[it.id]);
      if (p === null){
        if (Object.prototype.hasOwnProperty.call(self, it.id)){
          p = Math.max(0, Math.min(it.marks, Number(self[it.id]) || 0));
        } else { p = 0; pending++; }
      }
      secScore += p;
    });
    bySection[sec.type] = { score: secScore, max: sec.marks };
    score += secScore;
  });
  return { score, max: paper.totalMarks, passMark: paper.passMark, passed: score >= paper.passMark, pendingSelfChecks: pending, bySection };
}

/* ---------- progress (pure; storage is done by the UI in a later milestone) ---------- */
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function dayNumber(key){ return Date.parse(key + 'T00:00:00Z') / 86400000; }
function emptyProgress(){ return { version: 1, types: {}, mocks: [], days: [] }; }
function isInt(v, lo, hi){ return Number.isInteger(v) && v >= lo && v <= hi; }

function normalizeProgress(raw){
  if (!raw || typeof raw !== 'object' || raw.version !== 1) return emptyProgress();
  const out = emptyProgress();
  if (raw.types && typeof raw.types === 'object'){
    TYPE_IDS.forEach(id => {
      const t = raw.types[id];
      if (t && isInt(t.attempted, 0, 100000) && isInt(t.correct, 0, 100000) && t.correct <= t.attempted){
        out.types[id] = { attempted: t.attempted, correct: t.correct };
      }
    });
  }
  if (Array.isArray(raw.mocks)){
    out.mocks = raw.mocks.filter(m => m && DAY_RE.test(m.date) && (m.subject === 'maths' || m.subject === 'english')
      && (m.length === 'full' || m.length === 'short') && isInt(m.score, 0, 50) && isInt(m.max, 1, 50) && m.score <= m.max && typeof m.passed === 'boolean')
      .slice(-20).map(m => ({ date: m.date, subject: m.subject, length: m.length, score: m.score, max: m.max, passed: m.passed }));
  }
  if (Array.isArray(raw.days)){
    out.days = [...new Set(raw.days.filter(d => typeof d === 'string' && DAY_RE.test(d)))].sort().slice(-400);
  }
  return out;
}

function recordAnswer(progress, typeId, correct, dayKey){
  if (!TYPE_BY_ID[typeId]) throw new Error('Unknown exam type: ' + typeId);
  if (!DAY_RE.test(dayKey)) throw new Error('dayKey must be YYYY-MM-DD');
  const p = normalizeProgress(progress);
  const cur = p.types[typeId] || { attempted: 0, correct: 0 };
  p.types[typeId] = { attempted: cur.attempted + 1, correct: cur.correct + (correct ? 1 : 0) };
  if (!p.days.includes(dayKey)) p.days = p.days.concat([dayKey]).sort().slice(-400);
  return p;
}

function recordMock(progress, record){
  const p = normalizeProgress(progress);
  p.mocks = p.mocks.concat([record]).slice(-20);
  return p;
}

/* Lowest-accuracy types with at least 3 answers. Ties keep the paper order. */
function weakSpots(progress, n){
  const p = normalizeProgress(progress);
  const rows = TYPE_IDS.filter(id => p.types[id] && p.types[id].attempted >= 3)
    .map(id => ({ id, acc: p.types[id].correct / p.types[id].attempted, order: TYPE_IDS.indexOf(id) }));
  rows.sort((a, b) => (a.acc - b.acc) || (a.order - b.order));
  return rows.slice(0, n || 3).map(r => r.id);
}

/* Consecutive days answered, counting back from today (or yesterday if today has no answer yet). */
function streakEnding(days, todayKey){
  const set = new Set((days || []).filter(d => DAY_RE.test(d)));
  let cur = dayNumber(todayKey);
  if (!set.has(todayKey)) cur -= 1;
  let n = 0;
  while (set.has(new Date((cur) * 86400000).toISOString().slice(0, 10))){ n++; cur -= 1; }
  return n;
}

function sessionStars(correct, total){
  if (!total) return 0;
  const pct = correct / total * 100;
  return pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
}

root.BalExamPattern = {
  NE_DIGITS, PASS_RATE, TYPE_IDS,
  toNepaliDigits: toNe, fromNepaliDigits: fromNe, parseNumber,
  numberWords, normalizeTyped,
  rngFrom, pluralize, articleFor, validOrders,
  typeInfo, generateItems, buildPaper,
  scoreItem, checkAnswer, markPaper,
  emptyProgress, normalizeProgress, recordAnswer, recordMock, weakSpots, streakEnding, sessionStars
};
})(typeof window !== 'undefined' ? window : globalThis);
