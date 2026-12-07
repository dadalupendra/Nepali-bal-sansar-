'use strict';
/* Runs math-adventure-3d.html in a Node VM with a stubbed DOM and canvas.
   Checks: 60 games (6 subjects x 10 levels), age bands, bilingual text for every
   game type, every stage opens and runs, unlock rules, saved progress, and the
   win/lose paths of the mechanics that can be driven without a pointer. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const file = 'math-adventure-3d.html';
const page = fs.readFileSync(file, 'utf8');
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.equal(scripts.length, 1, 'One inline game script expected');

/* ---- minimal DOM / canvas / audio stubs ---- */
const makeEl = tag => ({
  tagName: tag, children: [], style: {}, dataset: {}, className: '', textContent: '', innerHTML: '', value: '',
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
  appendChild(c) { this.children.push(c); return c; },
  querySelector() { return makeEl('div'); }, querySelectorAll() { return []; },
  addEventListener() {}, setPointerCapture() {},
  getBoundingClientRect() { return { left: 0, top: 0, width: 600, height: 400 }; },
  getContext() { return ctx; }, closest() { return null; }, focus() {}, remove() {},
});
const ctx = new Proxy({}, {
  get: (t, k) => {
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
    return typeof k === 'string' ? () => {} : undefined;
  },
  set: () => true,
});
const ids = {};
const store = {};
const sandbox = {
  document: {
    documentElement: {}, title: '', hidden: false,
    createElement: t => makeEl(t),
    getElementById: id => ids[id] || (ids[id] = makeEl(id)),
    querySelectorAll: () => [], addEventListener() {},
  },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  AudioContext: function () {
    return {
      createGain() { return { gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; },
      createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: {} }; },
      destination: {}, state: 'running', resume() {}, currentTime: 0,
    };
  },
  SpeechSynthesisUtterance: function () {},
  requestAnimationFrame: () => 0, cancelAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  performance: { now: () => 1000 }, navigator: {}, devicePixelRatio: 1, console, Math, Intl,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
const run = code => vm.runInContext(code, sandbox);
vm.runInContext(scripts[0], sandbox, { filename: file });
run('$("speed").value="1";$("diff").value="1";');

/* ---- hub: 60 cards, subjects, age bands ---- */
assert.equal(run('STAGES.length'), 60, 'Exactly 60 games');
assert.equal(run('SUBJECTS.length'), 6, 'Six subjects');
assert.equal(run('new Set(STAGES.map(s=>s.id)).size'), 60, 'Unique game ids');
assert.equal(run('$("grid").children.length'), 60, 'All 60 cards render on the hub');
const ageRule = [[1, '4–6'], [3, '4–6'], [4, '7–9'], [6, '7–9'], [7, '10–12'], [10, '10–12']];
for (const [level, age] of ageRule) {
  assert.equal(run(`ageOf(${level})`), age, `Level ${level} must be for ages ${age}`);
}
assert.equal(run('filtered().length'), 60, 'No filter shows all games');
run('fAge="7–9";renderGrid()');
assert.equal(run('filtered().length'), 18, 'Ages 7–9 filter: 6 subjects x 3 levels');
run('fAge="all";fSubject="math";renderGrid()');
assert.equal(run('filtered().length'), 10, 'Math subject filter: 10 levels');
run('fSubject="all";renderGrid()');

/* ---- every game type has Nepali and English text ---- */
for (const mech of ['catch', 'pop', 'match', 'type', 'sort', 'path', 'count', 'odd']) {
  for (const lang of ['en', 'ne']) {
    assert(run(`STR["${lang}"]["obj_${mech}"]`), `Objective missing: ${lang} ${mech}`);
    assert(run(`STR["${lang}"]["rule_${mech}"]`), `Win/lose rule missing: ${lang} ${mech}`);
    assert(run(`MECH_NAME["${mech}"]["${lang}"]`), `Game name missing: ${lang} ${mech}`);
  }
}

/* ---- language switch changes visible titles ---- */
run('setLang("en")');
assert.equal(run('T("docTitle")'), '3D Learning Games · Nepali Bal Sansar');
assert(run('stageTitle(STAGES[0])').startsWith('English'), 'English title after switching to English');
run('setLang("ne")');
assert(run('stageTitle(STAGES[0])').startsWith('अंग्रेजी'), 'Nepali title after switching to Nepali');

/* ---- every stage opens and runs frames without throwing ---- */
const opened = run(`(()=>{const out=[];for(const s of STAGES){openGame(s);for(let i=0;i<120&&!finished;i++)tick(i*16);out.push(s.id);closeGame();}return out;})()`);
assert.equal(opened.length, 60, 'Every stage must open and run');

/* ---- unlock rule and saved progress ---- */
run('PROG={};saveProg()');
assert.equal(run('isUnlocked(stageById("english-1"))'), true, 'Level 1 always open');
assert.equal(run('isUnlocked(stageById("english-2"))'), false, 'Level 2 locked until Level 1 is won');
run('PROG["english-1"]=3;saveProg()');
assert.equal(run('isUnlocked(stageById("english-2"))'), true, 'Level 2 opens after a win');
assert.equal(run('isUnlocked(stageById("math-2"))'), false, 'Other subjects stay locked');
assert.equal(JSON.parse(store['bal-sansar-3d-suite-v1'])['english-1'], 3, 'Stars saved on this device');

/* ---- win path: typing a word saves stars ---- */
run('PROG={};saveProg();openGame(stageById("english-1"))');
run('(()=>{while(game&&!game.over&&game.wi<game.words.length)game.keyChar(game.gs[game.pos]);})()');
assert.equal(run('finished'), true, 'Typing every word must finish the level');
assert.equal(run('PROG["english-1"]'), 3, 'Winning with full lives gives 3 stars');
run('closeGame()');

/* ---- lose path and path-mechanic walls ---- */
run('openGame(stageById("math-1"));finish(false)');
assert(run('$("ovTitle").textContent').length > 0, 'Lose screen shows a title');
assert.equal(run('PROG["math-1"]'), undefined, 'A loss does not save stars');
run('closeGame()');
run('openGame(stageById("logic-1"));game.queue=["U"];game.start()');
const before = run('game.lives');
for (let i = 0; i < 20; i++) run(`tick(${2000 + i * 100})`);
assert.equal(run('game.lives'), before - 1, 'Walking into the wall costs one life');
assert.equal(run('game.rx+","+game.ry'), '0,0', 'Robot returns to start after a wall');
run('closeGame()');

console.log('PASS: 60 games in 6 subjects, age bands 4–6 / 7–9 / 10–12, bilingual rules, all stages run, unlock and save rules, win/lose paths.');
