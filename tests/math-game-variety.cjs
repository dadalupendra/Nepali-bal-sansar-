'use strict';
/* Math game variety: the 10 Math levels use 3–4 game types (matching, quiz, drag-drop, typing).
   Each type is taken from a Math mechanic that already exists in math-games.js; no new game logic.
   Other subjects are not changed yet and keep gameType null. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-kit.js','math-games.js','arcade-modes.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const B=sandbox.window.BalPractice,A=sandbox.window.BalArcade;

const ALLOWED=['matching','quiz','drag-drop','typing'];
// What the child does in each existing Math mechanic (checked against the instructions in math-games.js).
const TYPE_OF_MODE={
 'math-count':'quiz',        // tap the pictures that match the number
 'math-bridge':'typing',     // type the sum
 'math-crossout':'typing',   // cross out, then type the remainder
 'math-race':'typing',       // type each product
 'math-deal':'drag-drop',    // place stars into baskets, one at a time
 'math-pizza':'quiz',        // tap slices to shade the fraction shown
 'math-coins':'matching',    // choose items so the total matches the budget
 'math-geometry':'matching', // tap two corners to match the target area
 'math-path':'drag-drop',    // move along the path that follows the rule
 'math-treasure':'quiz'      // use the hints to choose the treasure spot
};

const math=B.STAGES.filter(s=>s.subject==='math').sort((a,b)=>a.level-b.level);
assert.equal(math.length,10,'Math must have 10 levels');
for(const s of math){
  assert(ALLOWED.includes(s.gameType),'Math level '+s.level+' needs an allowed gameType, got '+s.gameType);
  assert(s.theme,'theme must stay set on Math levels too');
  const mode=A.typeFor(s);
  assert.equal(TYPE_OF_MODE[mode],s.gameType,'level '+s.level+' ('+mode+') must have type '+TYPE_OF_MODE[mode]);
}
const used=new Set(math.map(s=>s.gameType));
assert(used.size>=3&&used.size<=4,'Math must use 3–4 game types, uses '+used.size);
for(const t of ALLOWED)assert(used.has(t),'Math should include type '+t);

for(const s of B.STAGES.filter(s=>s.subject!=='math'))
  assert.equal(s.gameType,null,'non-Math stage '+s.id+' keeps gameType null until its subject is done');

console.log('PASS: 10 Math levels use 4 existing game types (quiz 3, typing 3, drag-drop 2, matching 2); other subjects unchanged.');
