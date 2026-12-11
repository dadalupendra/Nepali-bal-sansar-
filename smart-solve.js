/* Smart Scan: question splitting, classification and exact solving (pure logic, no network).
   Exposes window.BalSmartSolve (and module.exports in Node tests).
   Answers are only given when the solver can verify them. Anything else is reported as unresolved. */
(function(root){
'use strict';

const LANGS = ['ne', 'en', 'ja', 'hi', 'ko', 'zh'];
const DEVA_DIGITS = '०१२३४५६७८९';

/* ---------- text normalisation ---------- */
function toAsciiDigits(s){ return String(s).replace(/[०-९]/g, c => String(DEVA_DIGITS.indexOf(c))); }
/* Fix common OCR symbol confusions in arithmetic text. Only between digits or at operator positions. */
function normalizeMath(s){
  let t = toAsciiDigits(s);
  t = t.replace(/[–—−]/g, '-').replace(/[×✕]/g, '*').replace(/÷/g, '/');
  t = t.replace(/([\d)])\s*[xX]{1,2}\s*([\d(])/g, '$1 * $2');
  t = t.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
  return t.replace(/\s+/g, ' ').trim();
}
function hasDevanagari(s){ return /[ऀ-ॿ]/.test(s); }

/* ---------- exact rational arithmetic (BigInt) ---------- */
function gcd(a, b){ a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b){ [a, b] = [b, a % b]; } return a; }
function rat(n, d){
  if (d === 0n) throw new Error('division by zero');
  if (d < 0n){ n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
function ratFromDecimal(text){
  const neg = text.startsWith('-');
  const body = neg ? text.slice(1) : text;
  const [whole, frac = ''] = body.split('.');
  const r = rat(BigInt(whole + frac || '0'), 10n ** BigInt(frac.length));
  return neg ? { n: -r.n, d: r.d } : r;
}
function ratOp(a, op, b){
  switch (op){
    case '+': return rat(a.n * b.d + b.n * a.d, a.d * b.d);
    case '-': return rat(a.n * b.d - b.n * a.d, a.d * b.d);
    case '*': return rat(a.n * b.n, a.d * b.d);
    case '/': if (b.n === 0n) throw new Error('division by zero'); return rat(a.n * b.d, a.d * b.n);
    default: throw new Error('bad operator ' + op);
  }
}
function ratToString(r){
  if (r.d === 1n) return r.n.toString();
  /* terminating decimal? */
  let d = r.d, twos = 0, fives = 0;
  while (d % 2n === 0n){ d /= 2n; twos++; }
  while (d % 5n === 0n){ d /= 5n; fives++; }
  if (d === 1n){
    const k = Math.max(twos, fives);
    const scaled = r.n * (10n ** BigInt(k)) / r.d;
    const s = (scaled < 0n ? -scaled : scaled).toString().padStart(k + 1, '0');
    const out = s.slice(0, s.length - k) + '.' + s.slice(s.length - k);
    return (r.n < 0n ? '-' : '') + out.replace(/\.?0+$/, '');
  }
  return r.n + '/' + r.d;
}
function ratToNumber(r){ return Number(r.n) / Number(r.d); }

/* ---------- arithmetic expressions ---------- */
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2 };

/* Parse "a op b op (c op d)" into tokens. Returns null if the text is not a plain expression.
   Brackets must balance. At least one operator is needed. */
function tokenize(expr){
  /* spaces separate tokens but never join digits: "1. 25" is not "1.25" */
  const s = String(expr);
  const toks = [];
  let pos = 0, expectNum = true, depth = 0;
  while (pos < s.length){
    if (s[pos] === ' '){ pos++; continue; }
    const rest = s.slice(pos);
    if (expectNum){
      const m = /^-?\d+(?:\.\d+)?/.exec(rest);
      if (m){ toks.push({ t: 'n', v: m[0] }); pos += m[0].length; expectNum = false; continue; }
      if (rest[0] === '('){ toks.push({ t: '(' }); depth++; pos++; continue; }
      return null;
    }
    if (rest[0] === ')'){
      if (depth === 0) return null;
      toks.push({ t: ')' }); depth--; pos++; continue;
    }
    const m = /^[+\-*/]/.exec(rest);
    if (!m) return null;
    toks.push({ t: 'o', v: m[0] }); pos += 1; expectNum = true;
  }
  if (expectNum || depth !== 0) return null;
  if (!toks.some(t => t.t === 'o')) return null;
  return toks;
}

/* Reduce a flat sequence (numbers and operators, no brackets) by precedence.
   display(cur) builds the full row shown in the steps, so brackets stay visible. */
function reduceFlat(seq, display, steps){
  let cur = seq.slice();
  const show = arr => display(arr).map(x => (x.op ? x.op : x.p ? x.p : ratToString(x.n))).join(' ');
  while (cur.length > 1){
    /* pick the first highest-precedence operator */
    let best = -1, bestP = -1;
    for (let i = 1; i < cur.length; i += 2){
      const p = PREC[cur[i].op];
      if (p > bestP){ bestP = p; best = i; }
    }
    const val = ratOp(cur[best - 1].n, cur[best].op, cur[best + 1].n);
    cur = cur.slice(0, best - 1).concat([{ n: val }], cur.slice(best + 2));
    steps.push(show(cur));
  }
  return cur[0].n;
}

/* Evaluate with brackets and precedence, recording each step as text. */
function evaluate(expr){
  const toks = tokenize(expr);
  if (!toks) return null;
  const steps = [String(expr).replace(/\s+/g, ' ').trim()];
  let items = toks.map(t => (t.t === 'n' ? { n: ratFromDecimal(t.v) } : t.t === 'o' ? { op: t.v } : { p: t.t }));
  /* innermost bracket first */
  while (items.some(x => x.p === '(')){
    const open = items.map(x => x.p).lastIndexOf('(');
    const close = items.findIndex((x, i) => i > open && x.p === ')');
    const pre = items.slice(0, open), post = items.slice(close + 1);
    const inner = items.slice(open + 1, close);
    const val = reduceFlat(inner, cur => pre.concat([{ p: '(' }], cur, [{ p: ')' }], post), steps);
    items = pre.concat([{ n: val }], post);
  }
  const value = reduceFlat(items, cur => cur, steps);
  const ops = [...new Set(toks.filter(t => t.t === 'o').map(t => t.v))];
  return { value, steps, text: ratToString(value), op: ops.length === 1 ? ops[0] : null };
}

/* Find the longest arithmetic expression in a line (brackets allowed), e.g. "(25 + 38) * 2" as a whole.
   Returns { expr, index, text } or null. */
function findExpression(line){
  const s = normalizeMath(line);
  let best = null;
  const runs = s.match(/[0-9.()+\-*/ ]+/g) || [];
  let offset = 0;
  runs.forEach(run => {
    const base = s.indexOf(run, offset);
    offset = base + run.length;
    const r = run.replace(/^\s+|\s+$/g, '');
    const lead = run.length - run.replace(/^\s+/, '').length;
    for (let a = 0; a < r.length; a++){
      if (!/[\d(\-]/.test(r[a])) continue;
      for (let b = r.length; b > a; b--){
        if (!/[\d)]/.test(r[b - 1])) continue;
        if (best && b - a <= best.expr.length) break;
        const sub = r.slice(a, b);
        if (tokenize(sub)){ best = { expr: sub.replace(/\s+/g, ' ').trim(), index: base + lead + a, text: s }; break; }
      }
    }
  });
  return best;
}

/* ---------- splitting the scanned text into questions ---------- */
const Q_START = /^\s*(?:Q\.?\s*)?([0-9०-९]{1,3})\s*[.)।:]\s*(.*)$/;
/* OCR often reads a question marker as a symbol or letter, e.g. "¥." for "4.". Only at the start of a line, only before a dot-like mark. */
const Q_START_MISREAD = /^\s*([¥¢§€£$%&*|!RrgSOIlBZ])\s*[.)।]\s*(.*)$/;
const OPT_LINE = /^\s*\(?([a-dA-D]|[कखगघकख])\)\s*(.+)$/;
const OPT_INLINE = /\(([a-dA-D]|[कखगघ])\)\s*([^()]+?)(?=\s*\([a-dA-D कखगघ]\)|\s*$)/g;

/* ---------- near-duplicate detection ---------- */
const LIKELY_DUP = 0.9;
/* Levenshtein similarity 0..1 (1 = identical). Strings are short (one question), so O(n*m) is fine. */
function textSimilarity(a, b){
  const m = a.length, n = b.length;
  if (!m && !n) return 1;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++){
    const cur = [i];
    for (let j = 1; j <= n; j++){
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}
/* Text used for comparison: Devanagari digits as ASCII, lower case, no spaces or punctuation.
   Chandrabindu and anusvara are treated as the same (OCR often swaps them). */
function compareKey(body){
  return toAsciiDigits(body).replace(/[\u200c\u200d]/g, '').replace(/ँ/g, 'ं').toLowerCase()
    .replace(/[\s.,।:;!?()\[\]{}\-–—'"“”‘’]+/g, '');
}
/* The unknown on the right of "=" is a placeholder on a question paper ("?", a blank, or a misread "7" or quote).
   Duplicate checks ignore it, so "13 + 30 = ?" and "13 + 30 = \"" are the same question. Solving never uses this. */
function dupBody(body){
  return String(body).replace(/=\s*[?"'`_…\s]*7?[?"'`_…\s]*$/, '=');
}
/* Numbers and operators in order. Two questions can only be near-duplicates when these are identical,
   so "25 + 38" and "25 + 83", or "7 + 6" and "7 × 6", are never merged. */
function mathSignature(body){
  const t = toAsciiDigits(body).replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/[–—−]/g, '-');
  return (t.match(/\d+|[+\-*/=]/g) || []).join(' ');
}

/* Options (a) (b) ... either inline on one line or one per line, and the question stem without them. */
function parseOptions(lines){
  const body = lines.join(' ').replace(/\s+/g, ' ').trim();
  const inline = [];
  let mm; const re = new RegExp(OPT_INLINE.source, 'g');
  while ((mm = re.exec(body))) inline.push({ label: mm[1].toLowerCase(), text: mm[2].trim() });
  const lineOpts = [];
  lines.forEach(l => {
    const o = OPT_LINE.exec(l);
    if (o) lineOpts.push({ label: o[1].toLowerCase(), text: o[2].trim() });
  });
  const options = inline.length >= 2 ? inline : lineOpts;
  const stem = options.length ? body.replace(/\s*\([a-dA-D कखगघ]\)\s*[^()]+?(?=\s*\([a-dA-D कखगघ]\)|\s*$)/g, ' ').replace(/\s+/g, ' ').trim() : body;
  return { body, options, stem };
}

/* Split pages of OCR text into questions. pages: [{ page, text }] in paper order.
   Questions may continue onto the next page. Identical questions are kept but marked as duplicates
   and are not numbered or counted. */
function splitPages(pages){
  const blocks = [];
  let cur = null;
  (pages || []).forEach(({ page, text }) => {
    const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean)
      .map(l => ({ text: l.replace(/\s*⚠\s*/g, ' ').trim(), low: l.includes('⚠') })).filter(l => l.text);
    lines.forEach(({ text: line, low }) => {
      const m = Q_START.exec(line);
      if (m && Number.isFinite(Number(toAsciiDigits(m[1])))){
        cur = { no: Number(toAsciiDigits(m[1])), page, lines: [m[2]], raw: [line], low };
        blocks.push(cur);
        return;
      }
      const mm = Q_START_MISREAD.exec(line);
      if (mm && cur !== null){
        cur = { no: null, misread: true, page, lines: [mm[2]], raw: [line], low };
        blocks.push(cur);
        return;
      }
      if (!cur){
        cur = { no: null, page, lines: [line], raw: [line], low };
        blocks.push(cur);
        return;
      }
      cur.lines.push(line); cur.raw.push(line); cur.low = cur.low || low;
    });
  });
  /* duplicates: same question text (ignoring spacing, case, punctuation and digit script) */
  const seen = new Map();
  blocks.forEach(b => {
    const body = b.lines.join(' ');
    b.key = compareKey(dupBody(body));
    const prev = b.key ? seen.get(b.key) : undefined;
    if (prev && (prev.page !== b.page || (b.no !== null && prev.no === b.no))){
      b.duplicate = true;
      b.dupOf = prev;
    } else if (b.key && !prev){
      seen.set(b.key, b);
    }
  });
  numberQuestions(blocks.filter(b => !b.duplicate));
  blocks.forEach(b => { if (b.duplicate){ b.printedNo = b.no; b.header = false; b.no = null; } });
  if (blocks.some(b => b.duplicate)){
    blocks.forEach(b => { if (b.duplicate){ b.dupNo = b.dupOf.no; b.dupPage = b.dupOf.page; } });
  }
  /* likely duplicates: same numbers and operators, very similar words (small OCR errors, other numbering).
     They stay in the list and are solved; the user confirms or rejects them. Nothing is removed here. */
  const uniq = blocks.filter(b => !b.duplicate && !b.header && b.key);
  uniq.forEach((b, i) => {
    const pb = parseOptions(b.lines);
    b.sig = mathSignature(dupBody(b.lines.join(' ')));
    b.stemKey = compareKey(dupBody(pb.stem));
    b.optKeys = pb.options.map(o => compareKey(o.text));
    b.likely = null;
    for (let j = 0; j < i; j++){
      const a = uniq[j];
      if (a.sig !== b.sig || a.stemKey.length < 12 || b.stemKey.length < 12) continue;
      /* a changed option ("pen" -> "bag") makes a different question, so each option must also match */
      if (a.optKeys.length !== b.optKeys.length) continue;
      if (a.optKeys.some((k, n) => textSimilarity(k, b.optKeys[n]) < LIKELY_DUP)) continue;
      const sim = textSimilarity(a.stemKey, b.stemKey);
      if (sim >= LIKELY_DUP && (!b.likely || sim > b.likely.similarity)){
        b.likely = { no: a.no, page: a.page, similarity: Math.round(sim * 100) / 100 };
      }
    }
  });
  return blocks.filter(b => !b.header).map(q => {
    const { body, options, stem } = parseOptions(q.lines);
    return { no: q.no, printedNo: q.printedNo, numberCheck: Boolean(q.numberCheck), page: q.page,
      duplicate: Boolean(q.duplicate), dupNo: q.dupNo, dupPage: q.dupPage,
      likely: q.likely || null, userDup: null,
      text: stem || body, options, raw: q.raw.join('\n'), lowConfidence: Boolean(q.low) };
  });
}
function splitQuestions(text){
  return splitPages([{ page: 1, text }]);
}

/* Question numbers follow the order on the paper. The printed number is kept; a different one is flagged. */
function numberQuestions(list){
  const anyPrinted = list.some(q => q.no !== null);
  let seq = 0;
  list.forEach(q => {
    /* text before the first numbered question (titles, instructions) is not a question */
    if (anyPrinted && q.no === null && !q.misread){ q.header = true; return; }
    seq++;
    q.printedNo = q.no;
    q.no = seq;
    q.numberCheck = q.printedNo !== null && q.printedNo !== undefined && q.printedNo !== seq;
  });
}

/* ---------- classification ---------- */
function classify(q){
  const t = q.text;
  if (q.options.length >= 2) return 'mcq';
  if (/true\s*(?:\/|or)?\s*false|सही\s*वा\s*गलत|सत्य\s*वा\s*असत्य/i.test(t)) return 'truefalse';
  if (/_{2,}|\.{4,}|…/.test(t)) return 'blank';
  if (findExpression(t) || /(\d)\s*[=]/.test(normalizeMath(t))) return 'arithmetic';
  return 'other';
}

/* ---------- messages ---------- */
const MSG = {
  ne: {
    otherLang: 'यो भाषाको उत्तर यो संस्करणमा अफलाइन उपलब्ध छैन। नेपाली वा English छान्नुहोस्।',
    unclear: 'यो प्रश्न स्पष्ट छैन वा यसको उत्तर यो उपकरणमा निश्चित रूपमा निकाल्न सकिएन। कृपया प्रश्न फेरि स्क्यान गर्नुहोस् वा पाठ सच्याउनुहोस्।',
    other: 'यो प्रकारको प्रश्न (जस्तै व्याकरण, विज्ञान वा पढाइ बोध) को उत्तर यो संस्करणमा दिन सकिँदैन। यसका लागि भविष्यमा अफलाइन AI मोडेल थपिनेछ। कुनै पनि उत्तर अनुमानले दिइएको छैन।',
    noMatch: 'गणनाको नतिजा कुनै विकल्पसँग मिलेन। पाठ वा विकल्प जाँच्नुहोस्।',
    step: 'चरण', final: 'अन्तिम उत्तर', concept: 'मुख्य अवधारणा', correct: 'सही विकल्प', why: 'किन',
    divZero: 'शून्यले भाग गर्न मिल्दैन।',
    checkRhs: 'स्क्यानमा "= {x}" देखियो, तर गणनाको नतिजा {y} हो। कृपया प्रश्न जाँच्नुहोस्।',
    digitsWarn: 'यो लाइनमा नेपाली अङ्क छन्। OCR ले अङ्क वा चिह्न गलत पढ्न सक्छ। कृपया पाठ सच्याउनुहोस्।',
    numberCheck: 'स्क्यानमा प्रश्न नम्बर {p} देखियो, तर यो प्रश्नलाई {s} नम्बर दिइएको छ। कृपया जाँच गर्नुहोस्।',
    concepts: {
      '+': 'जोड: दुई वा दुईभन्दा बढी सङ्ख्या मिलाएर कुल सङ्ख्या निकाल्नु।',
      '-': 'घटाउ: ठूलो सङ्ख्याबाट सानो सङ्ख्या हटाएर बाँकी निकाल्नु।',
      '*': 'गुणन: एउटै सङ्ख्या बारम्बार जोड्नुको छोटो तरिका।',
      '/': 'भाग: सङ्ख्यालाई बराबर भागमा बाँड्नु।',
      order: 'गणितको क्रम: पहिले गुणन र भाग, त्यसपछि जोड र घटाउ।'
    },
    truth: 'यो कथन सही हो।', falsity: 'यो कथन गलत हो।', blankWord: 'खाली ठाउँको सङ्ख्या',
    blankSolved: 'खाली ठाउँको मान',
    duplicateLikely: 'यो सम्भवतः {p} पृष्ठको प्रश्न {n} जस्तै हो। कृपया जाँच गर्नुहोस्।',
    duplicate: 'यो {p} पृष्ठको प्रश्न {n} सँग मिल्छ, त्यसैले यसलाई गणना गरिएको छैन र फेरि उत्तर दिइएको छैन।',
    trueLabel: 'सही', falseLabel: 'गलत',
    labels: { solved: '✅ उत्तर', check: '⚠ जाँच गर्नुहोस्', unresolved: '❔ निकाल्न सकिएन', ai: '🤖 AI सुझाव (जाँचिएको छैन)', final: 'अन्तिम उत्तर', steps: 'चरणहरू', concepts: 'मुख्य अवधारणा', original: 'मूल प्रश्न', page: 'पृष्ठ', duplicate: 'दोहोरिएको (गणना गरिएन)' }
  },
  en: {
    otherLang: 'Answers in this language are not available offline in this version. Choose Nepali or English.',
    unclear: 'This question is unclear, or the answer could not be verified on this device. Please rescan it or correct the text.',
    other: 'This kind of question (for example grammar, science or reading comprehension) cannot be answered in this version. An offline AI model is planned for later. No answer is guessed.',
    noMatch: 'The result does not match any option. Please check the text and options.',
    step: 'Step', final: 'Final answer', concept: 'Key idea', correct: 'Correct option', why: 'Why',
    divZero: 'Division by zero is not possible.',
    checkRhs: 'The scan shows "= {x}", but the calculation gives {y}. Please check the question.',
    digitsWarn: 'This line has Nepali digits. OCR can misread digits or signs, so please correct the text.',
    numberCheck: 'The scan shows question number {p}, but this question is numbered {s} here. Please check the order.',
    concepts: {
      '+': 'Addition: combine two or more numbers to get the total.',
      '-': 'Subtraction: take a smaller number away from a bigger one to find what is left.',
      '*': 'Multiplication: a quick way to add the same number many times.',
      '/': 'Division: share a number into equal groups.',
      order: 'Order of operations: do × and ÷ first, then + and −.'
    },
    truth: 'This statement is true.', falsity: 'This statement is false.', blankWord: 'the missing number',
    blankSolved: 'the missing value',
    duplicateLikely: 'Possibly the same as question {n} on page {p}. Please check it.',
    duplicate: 'This repeats question {n} on page {p}, so it is not counted or answered again.',
    trueLabel: 'True', falseLabel: 'False',
    labels: { solved: '✅ Answer', check: '⚠ Please check', unresolved: '❔ Not solved', ai: '🤖 AI suggestion (not checked)', final: 'Final answer', steps: 'Steps', concepts: 'Key idea', original: 'Original question', page: 'Page', duplicate: 'Repeated (not counted)' }
  },
  ja: {
    otherLang: 'この言語の答えは、このバージョンではオフラインで利用できません。',
    unclear: 'この問題は不明確か、この端末では答えを確実に求められませんでした。もう一度スキャンするか、テキストを修正してください。',
    other: 'この種類の問題（例：文法、理科、読解）には、このバージョンでは答えられません。将来、オフラインAIモデルを追加する予定です。推測による答えは出していません。',
    noMatch: '計算結果がどの選択肢とも一致しません。テキストと選択肢を確認してください。',
    step: '手順', final: '最終的な答え', concept: '重要な考え方', correct: '正しい選択肢', why: '理由',
    divZero: '0で割ることはできません。',
    checkRhs: 'スキャンでは「= {x}」と読み取られましたが、計算結果は {y} です。問題を確認してください。',
    digitsWarn: 'この行にはネパール数字が含まれています。OCRが数字や記号を読み間違えることがあるため、テキストを修正してください。',
    numberCheck: 'スキャンでは問題番号 {p} と読み取られましたが、ここでは {s} 番目の問題です。順番を確認してください。',
    concepts: {
      '+': '足し算：二つ以上の数を合わせて合計を求めます。',
      '-': '引き算：大きい数から小さい数を取り除いて残りを求めます。',
      '*': '掛け算：同じ数を何回も足す近道です。',
      '/': '割り算：数を等しい大きさのグループに分けます。',
      order: '計算の順序：先に × と ÷、次に + と − を計算します。'
    },
    truth: 'この文は正しいです。', falsity: 'この文は誤りです。', blankWord: '空欄の数',
    blankSolved: '空欄の値',
    duplicateLikely: '{p} ページの問題 {n} と同じ可能性があります。確認してください。',
    duplicate: '{p} ページの問題 {n} と同じ問題のため、数えず、もう一度解答もしていません。',
    trueLabel: '正しい', falseLabel: '誤り',
    labels: { solved: '✅ 答え', check: '⚠ 確認してください', unresolved: '❔ 解けませんでした', ai: '🤖 AI の提案（未確認）', final: '最終的な答え', steps: '手順', concepts: '重要な考え方', original: '元の問題', page: 'ページ', duplicate: '重複（数えていません）' }
  },
  hi: {
    otherLang: 'इस भाषा में उत्तर इस संस्करण में ऑफ़लाइन उपलब्ध नहीं है।',
    unclear: 'यह प्रश्न स्पष्ट नहीं है, या इस उपकरण पर इसका उत्तर निश्चित रूप से नहीं निकाला जा सका। कृपया प्रश्न फिर से स्कैन करें या पाठ सुधारें।',
    other: 'इस प्रकार के प्रश्न (जैसे व्याकरण, विज्ञान या अपठित गद्यांश) का उत्तर इस संस्करण में नहीं दिया जा सकता। भविष्य में एक ऑफ़लाइन AI मॉडल जोड़ने की योजना है। कोई भी उत्तर अनुमान से नहीं दिया गया है।',
    noMatch: 'परिणाम किसी भी विकल्प से मेल नहीं खाता। कृपया पाठ और विकल्प जाँचें।',
    step: 'चरण', final: 'अंतिम उत्तर', concept: 'मुख्य अवधारणा', correct: 'सही विकल्प', why: 'क्यों',
    divZero: 'शून्य से भाग संभव नहीं है।',
    checkRhs: 'स्कैन में "= {x}" दिखा, लेकिन गणना का परिणाम {y} है। कृपया प्रश्न जाँचें।',
    digitsWarn: 'इस पंक्ति में नेपाली अंक हैं। OCR अंक या चिह्न गलत पढ़ सकता है, कृपया पाठ सुधारें।',
    numberCheck: 'स्कैन में प्रश्न संख्या {p} दिखी, लेकिन यह प्रश्न यहाँ {s} क्रमांक पर है। कृपया क्रम जाँचें।',
    concepts: {
      '+': 'जोड़: दो या अधिक संख्याओं को मिलाकर कुल निकालना।',
      '-': 'घटाव: बड़ी संख्या से छोटी संख्या हटाकर शेष निकालना।',
      '*': 'गुणा: एक ही संख्या को बार-बार जोड़ने का छोटा तरीका।',
      '/': 'भाग: किसी संख्या को बराबर हिस्सों में बाँटना।',
      order: 'क्रियाओं का क्रम: पहले × और ÷, फिर + और −।'
    },
    truth: 'यह कथन सही है।', falsity: 'यह कथन गलत है।', blankWord: 'रिक्त स्थान की संख्या',
    blankSolved: 'रिक्त स्थान का मान',
    duplicateLikely: 'यह संभवतः पेज {p} के प्रश्न {n} जैसा है। कृपया जाँचें।',
    duplicate: 'यह पेज {p} के प्रश्न {n} की प्रति है, इसलिए इसे न गिना गया है और न दोबारा हल किया गया है।',
    trueLabel: 'सही', falseLabel: 'गलत',
    labels: { solved: '✅ उत्तर', check: '⚠ कृपया जाँचें', unresolved: '❔ हल नहीं हुआ', ai: '🤖 AI सुझाव (जाँचा नहीं गया)', final: 'अंतिम उत्तर', steps: 'चरण', concepts: 'मुख्य अवधारणाएँ', original: 'मूल प्रश्न', page: 'पेज', duplicate: 'दोहराव (गिना नहीं गया)' }
  },
  ko: {
    otherLang: '이 언어의 답은 이 버전에서 오프라인으로 제공되지 않습니다.',
    unclear: '이 문제는 불분명하거나, 이 기기에서 답을 확실하게 구할 수 없습니다. 다시 스캔하거나 텍스트를 수정해 주세요.',
    other: '이런 유형의 문제(예: 문법, 과학, 독해)는 이 버전에서 답할 수 없습니다. 나중에 오프라인 AI 모델을 추가할 계획입니다. 추측으로 답을 내지 않았습니다.',
    noMatch: '계산 결과가 어떤 선택지와도 맞지 않습니다. 텍스트와 선택지를 확인해 주세요.',
    step: '단계', final: '최종 답', concept: '핵심 개념', correct: '정답 선택지', why: '이유',
    divZero: '0으로 나눌 수 없습니다.',
    checkRhs: '스캔에는 "= {x}"로 보이지만 계산 결과는 {y}입니다. 문제를 확인해 주세요.',
    digitsWarn: '이 줄에는 네팔 숫자가 있습니다. OCR이 숫자나 기호를 잘못 읽을 수 있으니 텍스트를 수정해 주세요.',
    numberCheck: '스캔에는 문제 번호 {p}로 보이지만, 여기서는 {s}번 문제입니다. 순서를 확인해 주세요.',
    concepts: {
      '+': '덧셈: 두 개 이상의 수를 합쳐 전체를 구합니다.',
      '-': '뺄셈: 큰 수에서 작은 수를 빼서 남은 양을 구합니다.',
      '*': '곱셈: 같은 수를 여러 번 더하는 간단한 방법입니다.',
      '/': '나눗셈: 수를 같은 크기의 묶음으로 나눕니다.',
      order: '연산 순서: 먼저 ×와 ÷, 그다음 +와 −를 계산합니다.'
    },
    truth: '이 문장은 참입니다.', falsity: '이 문장은 거짓입니다.', blankWord: '빈칸의 수',
    blankSolved: '빈칸의 값',
    duplicateLikely: '{p} 페이지의 문제 {n}과 비슷할 수 있습니다. 확인해 주세요.',
    duplicate: '{p} 페이지의 문제 {n}과 같은 문제이므로 세지 않았고 다시 풀지 않았습니다.',
    trueLabel: '참', falseLabel: '거짓',
    labels: { solved: '✅ 답', check: '⚠ 확인 필요', unresolved: '❔ 풀지 못함', ai: '🤖 AI 제안 (확인되지 않음)', final: '최종 답', steps: '단계', concepts: '핵심 개념', original: '원래 문제', page: '페이지', duplicate: '중복 (세지 않음)' }
  },
  zh: {
    otherLang: '此版本暂不支持该语言的离线答案。',
    unclear: '此题不清楚，或无法在本设备上可靠地得出答案。请重新扫描或修改文字。',
    other: '此类题目（例如语法、科学或阅读理解）在本版本中无法作答。以后计划加入离线 AI 模型。本应用不会猜测答案。',
    noMatch: '计算结果与任何选项都不符。请检查文字和选项。',
    step: '步骤', final: '最终答案', concept: '关键概念', correct: '正确选项', why: '原因',
    divZero: '不能除以零。',
    checkRhs: '扫描结果显示为"= {x}"，但计算结果是 {y}。请检查题目。',
    digitsWarn: '此行含有尼泊尔数字。OCR 可能误读数字或符号，请修改文字。',
    numberCheck: '扫描结果显示题号为 {p}，但此题在此处排第 {s} 题。请检查顺序。',
    concepts: {
      '+': '加法：把两个或更多数字合起来求总数。',
      '-': '减法：从较大的数中减去较小的数，求剩余量。',
      '*': '乘法：把同一个数多次相加的简便方法。',
      '/': '除法：把一个数平均分成若干份。',
      order: '运算顺序：先乘除，后加减。'
    },
    truth: '这个陈述是正确的。', falsity: '这个陈述是错误的。', blankWord: '空格中的数',
    blankSolved: '空格中的值',
    duplicateLikely: '可能与第 {p} 页第 {n} 题相同，请检查。',
    duplicate: '与第 {p} 页第 {n} 题相同，因此不计入题数，也不重复作答。',
    trueLabel: '正确', falseLabel: '错误',
    labels: { solved: '✅ 答案', check: '⚠ 请检查', unresolved: '❔ 未能解答', ai: '🤖 AI 建议（未核实）', final: '最终答案', steps: '步骤', concepts: '关键概念', original: '原题', page: '页', duplicate: '重复（未计入）' }
  }
};

function langOk(lang){ return LANGS.indexOf(lang) >= 0; }
function conceptsFor(ops, lang){
  const c = MSG[lang].concepts;
  const list = [];
  ops.forEach(o => { if (c[o] && list.indexOf(c[o]) < 0) list.push(c[o]); });
  if (ops.length > 1) list.push(c.order);
  return list;
}

/* ---------- solving ---------- */
function solveArithmetic(text, lang){
  const found = findExpression(text);
  if (!found) return null;
  let ev;
  try { ev = evaluate(found.expr); } catch (e){ return { error: MSG[lang].divZero }; }
  if (!ev) return null;
  const ops = [...new Set(found.expr.match(/[-+*/]/g) || [])];
  return {
    expression: found.expr, value: ev.value, text: ev.text,
    steps: ev.steps,
    concepts: conceptsFor(ops.map(o => (o === '-' && /^-/.test(found.expr) ? '-' : o)), lang),
    ops
  };
}

/* Solve a single missing value in "a op __ = c" or "__ op a = c". */
function solveBlank(text){
  const s = normalizeMath(text).replace(/_+|\.{4,}|…/, 'X');
  const m2 = /(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*X\s*=\s*(-?\d+(?:\.\d+)?)/.exec(s);
  const m3 = /X\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/.exec(s);
  try {
    if (m2){
      const a = ratFromDecimal(m2[1]), op = m2[2], c = ratFromDecimal(m2[3]);
      const x = inverseLeft(a, op, c); return x && { value: x, op, form: 'left' };
    }
    if (m3){
      const op = m3[1], b = ratFromDecimal(m3[2]), c = ratFromDecimal(m3[3]);
      const x = inverseRight(op, b, c); return x && { value: x, op, form: 'right' };
    }
  } catch (e){ return null; }
  return null;
}
function inverseLeft(a, op, c){ /* a op X = c */
  if (op === '+') return ratOp(c, '-', a);
  if (op === '-') return ratOp(a, '-', c);
  if (op === '*') return ratOp(c, '/', a);
  if (op === '/') return ratOp(a, '/', c);
  return null;
}
function inverseRight(op, b, c){ /* X op b = c */
  if (op === '+') return ratOp(c, '-', b);
  if (op === '-') return ratOp(c, '+', b);
  if (op === '*') return ratOp(c, '/', b);
  if (op === '/') return ratOp(c, '*', b);
  return null;
}

/* Solve one question. Lines with Nepali digits are never shown as confirmed (OCR digit risk). */
function solveQuestion(q, lang){
  lang = langOk(lang) ? lang : 'ne';
  if (q.duplicate || q.userDup === true){
    const M = MSG[lang];
    const of = q.duplicate ? { no: q.dupNo, page: q.dupPage } : (q.likely || { no: '?', page: '?' });
    return { no: null, page: q.page, kind: 'duplicate', original: q.raw || q.text, text: q.text, status: 'duplicate',
      finalAnswer: null, steps: [], concepts: [], explanation: '', note: M.duplicate.replace('{n}', of.no).replace('{p}', of.page) };
  }
  const r = solveRaw(q, lang);
  if (q.page !== undefined) r.page = q.page;
  /* OCR was not sure about this line: a calculated answer is still shown, but only as "check" */
  if (q.lowConfidence){
    if (r.status === 'solved') return Object.assign(r, { status: 'check', note: (r.note ? r.note + ' ' : '') + MSG[lang].unclear });
    return Object.assign(r, { note: MSG[lang].unclear });
  }
  if (q.likely) r.likely = { no: q.likely.no, page: q.likely.page, similarity: q.likely.similarity, note: MSG[lang].duplicateLikely.replace('{n}', q.likely.no).replace('{p}', q.likely.page) };
  if (q.numberCheck && r.status === 'solved'){
    return Object.assign(r, { status: 'check', note: (r.note ? r.note + ' ' : '') + MSG[lang].numberCheck.replace('{p}', q.printedNo).replace('{s}', q.no) });
  }
  if (/[०-९]/.test(q.text) && r.status === 'solved'){
    return Object.assign(r, { status: 'check', note: (r.note ? r.note + ' ' : '') + MSG[lang].digitsWarn });
  }
  return r;
}

function solveRaw(q, lang){
  lang = langOk(lang) ? lang : 'ne';
  const M = MSG[lang];
  const base = { no: q.no, page: q.page, kind: classify(q), original: q.raw || q.text, text: q.text, status: 'unresolved', finalAnswer: null, steps: [], concepts: [], explanation: '' };
  if (base.kind === 'mcq'){
    const r = solveArithmetic(q.text, lang);
    if (!r || r.error){
      return Object.assign(base, { note: r && r.error ? r.error : M.other });
    }
    const hit = q.options.filter(o => {
      const v = parseNumberish(o.text);
      return v !== null && v.equals(r.value);
    });
    if (hit.length !== 1) return Object.assign(base, { status: 'unresolved', steps: r.steps.map(s => s), concepts: r.concepts, note: M.noMatch });
    const correct = hit[0];
    const reasons = q.options.filter(o => o !== correct).map(o => ({ label: o.label, text: o.text, why: o.text + ' ≠ ' + r.text }));
    return Object.assign(base, {
      status: 'solved', finalAnswer: correct.label + ') ' + correct.text, steps: r.steps.slice(), concepts: r.concepts,
      explanation: M.correct + ': ' + correct.label + ') ' + correct.text + ' — ' + r.text + '.',
      wrongOptions: reasons
    });
  }
  if (base.kind === 'truefalse'){
    const eq = /^(.+?)=\s*(-?\d+(?:\.\d+)?)/.exec(normalizeMath(q.text));
    if (eq){
      try {
        const left = evaluate(eq[1].trim());
        if (left){
          const right = ratFromDecimal(eq[2]);
          const truth = left.value.n * right.d === right.n * left.value.d;
          return Object.assign(base, { status: 'solved', finalAnswer: truth ? M.trueLabel : M.falseLabel, steps: left.steps.concat(['= ' + eq[2]]), concepts: conceptsFor(left.op ? [left.op] : [], lang), explanation: truth ? M.truth : M.falsity });
        }
      } catch (e){ return Object.assign(base, { note: M.divZero }); }
    }
    return Object.assign(base, { note: M.other });
  }
  if (base.kind === 'blank'){
    const b = solveBlank(q.text);
    if (b){
      const txt = (b.value.d === 1n ? ratToString(b.value) : ratToString(b.value));
      return Object.assign(base, { status: 'solved', finalAnswer: txt, steps: [M.blankSolved + ' = ' + txt], concepts: conceptsFor([b.op], lang), explanation: M.blankWord + ' = ' + txt });
    }
    return Object.assign(base, { note: M.other });
  }
  if (base.kind === 'arithmetic'){
    const r = solveArithmetic(q.text, lang);
    if (!r) return Object.assign(base, { note: M.unclear });
    if (r.error) return Object.assign(base, { note: r.error });
    /* A scanned "= 7" can be a misread "?" for an unknown answer. Only a clear, different number is a conflict. */
    const rhs = /=\s*(\d+(?:\.\d+)?)\s*(\?)?\s*$/.exec(normalizeMath(q.text));
    const check = Boolean(rhs && !rhs[2] && !(ratFromDecimal(rhs[1]).n * r.value.d === r.value.n * ratFromDecimal(rhs[1]).d));
    const status = check ? 'check' : 'solved';
    return Object.assign(base, { status, finalAnswer: r.text, steps: r.steps.slice(), concepts: r.concepts,
      explanation: r.expression + ' = ' + r.text,
      note: check ? M.checkRhs.replace('{x}', rhs[1]).replace('{y}', r.text) : '' });
  }
  return Object.assign(base, { note: M.other });
}

/* Parse "63", "Rs. 63", "६३" into a rational-like object with equals(). */
function parseNumberish(text){
  const s = normalizeMath(text).replace(/rs\.?|रु\.?|\s/gi, '');
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) return null;
  const r = ratFromDecimal(s);
  return { value: r, equals(other){ return r.n * other.d === other.n * r.d; } };
}

/* Solve all questions in order. */
function solveAll(questions, lang){
  return questions.map(q => solveQuestion(q, lang));
}

const api = {
  LANGS, toAsciiDigits, normalizeMath, hasDevanagari, splitPages, textSimilarity, compareKey, mathSignature, LIKELY_DUP,
  rat, ratFromDecimal, ratOp, ratToString, evaluate, findExpression,
  splitQuestions, classify, solveQuestion, solveAll, solveBlank, parseNumberish, MSG
};
root.BalSmartSolve = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
