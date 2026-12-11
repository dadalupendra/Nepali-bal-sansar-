'use strict';
/* Logic game variety: the 10 Logic levels each use one existing game type (matching, quiz, drag-drop, typing or adjust).
   Each type is taken from a Logic mechanic that already exists; no new game logic.
   "drag-drop" here means placing, ordering or moving items by tapping (no separate drag gesture). */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ["life-data.js","practice-bank.js","game-kit.js","logic-games.js","three-kit.js","logic-pattern-3d.js","arcade-modes.js"])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const B=sandbox.window.BalPractice,A=sandbox.window.BalArcade;

const ALLOWED=['matching','quiz','drag-drop','typing','adjust'];
// What the child does in each existing Logic mechanic (checked against the instructions in the game file).
const TYPE_OF_MODE={
 "logic-robot": "drag-drop",
 "logic-maze": "drag-drop",
 "logic-pattern": "typing",
 "logic-pattern-3d": "quiz",
 "logic-memory": "quiz",
 "logic-puzzle": "drag-drop",
 "logic-blocks": "drag-drop",
 "logic-traffic": "adjust",
 "logic-building": "drag-drop",
 "logic-treasure": "drag-drop",
 "logic-problem": "typing"
};

const levels=B.STAGES.filter(s=>s.subject==='logic'&&!s.standalone).sort((a,b)=>a.level-b.level);
assert.equal(levels.length,10,'Logic must have 10 levels');
for(const s of levels){
  assert(ALLOWED.includes(s.gameType),'Logic level '+s.level+' needs an allowed gameType, got '+s.gameType);
  assert(s.theme,'theme must stay set on Logic levels too');
  const mode=A.typeFor(s);
  assert.equal(TYPE_OF_MODE[mode],s.gameType,'level '+s.level+' ('+mode+') must have type '+TYPE_OF_MODE[mode]);
}
const used=new Set(levels.map(s=>s.gameType));
assert(used.size>=3&&used.size<=4,'Logic must use 3–4 game types, uses '+used.size);
console.log('PASS: Logic 10 levels use '+used.size+' existing game types ('+[...used].join(', ')+'); every level matches its mechanic.');
