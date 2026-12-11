'use strict';
/* Daily-Life game variety: the 10 Daily-Life levels each use one existing game type (matching, quiz, drag-drop, typing or adjust).
   Each type is taken from a Daily-Life mechanic that already exists; no new game logic.
   "drag-drop" here means placing, ordering or moving items by tapping (no separate drag gesture). */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ["life-data.js","practice-bank.js","game-kit.js","life-games.js","three-kit.js","life-handwash-3d.js","arcade-modes.js"])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const B=sandbox.window.BalPractice,A=sandbox.window.BalArcade;

const ALLOWED=['matching','quiz','drag-drop','typing','adjust'];
// What the child does in each existing Daily-Life mechanic (checked against the instructions in the game file).
const TYPE_OF_MODE={
 "life-teeth": "drag-drop",
 "life-eating": "drag-drop",
 "life-handwash": "drag-drop",
 "life-handwash-3d": "drag-drop",
 "life-road": "drag-drop",
 "life-school": "drag-drop",
 "life-routine": "matching",
 "life-habits": "quiz",
 "life-phone": "quiz",
 "life-home": "quiz",
 "life-shopping": "matching"
};

const levels=B.STAGES.filter(s=>s.subject==='life'&&!s.standalone).sort((a,b)=>a.level-b.level);
assert.equal(levels.length,10,'Daily-Life must have 10 levels');
for(const s of levels){
  assert(ALLOWED.includes(s.gameType),'Daily-Life level '+s.level+' needs an allowed gameType, got '+s.gameType);
  assert(s.theme,'theme must stay set on Daily-Life levels too');
  const mode=A.typeFor(s);
  assert.equal(TYPE_OF_MODE[mode],s.gameType,'level '+s.level+' ('+mode+') must have type '+TYPE_OF_MODE[mode]);
}
const used=new Set(levels.map(s=>s.gameType));
assert(used.size>=3&&used.size<=4,'Daily-Life must use 3–4 game types, uses '+used.size);
console.log('PASS: Daily-Life 10 levels use '+used.size+' existing game types ('+[...used].join(', ')+'); every level matches its mechanic.');
