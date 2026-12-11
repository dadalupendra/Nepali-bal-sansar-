'use strict';
/* Nepali game variety: the 10 Nepali levels each use one existing game type (matching, quiz, drag-drop, typing or adjust).
   Each type is taken from a Nepali mechanic that already exists; no new game logic.
   "drag-drop" here means placing, ordering or moving items by tapping (no separate drag gesture). */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ["life-data.js","practice-bank.js","game-kit.js","nepali-games.js","arcade-modes.js"])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const B=sandbox.window.BalPractice,A=sandbox.window.BalArcade;

const ALLOWED=['matching','quiz','drag-drop','typing','adjust'];
// What the child does in each existing Nepali mechanic (checked against the instructions in the game file).
const TYPE_OF_MODE={
 "ne-alphabet": "quiz",
 "ne-tracing": "drag-drop",
 "ne-word-builder": "drag-drop",
 "ne-picture-vocab": "quiz",
 "ne-sentence": "drag-drop",
 "ne-spelling": "typing",
 "ne-word-match": "matching",
 "ne-story": "drag-drop",
 "ne-reading": "quiz",
 "ne-listening": "quiz"
};

const levels=B.STAGES.filter(s=>s.subject==='nepali'&&!s.standalone).sort((a,b)=>a.level-b.level);
assert.equal(levels.length,10,'Nepali must have 10 levels');
for(const s of levels){
  assert(ALLOWED.includes(s.gameType),'Nepali level '+s.level+' needs an allowed gameType, got '+s.gameType);
  assert(s.theme,'theme must stay set on Nepali levels too');
  const mode=A.typeFor(s);
  assert.equal(TYPE_OF_MODE[mode],s.gameType,'level '+s.level+' ('+mode+') must have type '+TYPE_OF_MODE[mode]);
}
const used=new Set(levels.map(s=>s.gameType));
assert(used.size>=3&&used.size<=4,'Nepali must use 3–4 game types, uses '+used.size);
console.log('PASS: Nepali 10 levels use '+used.size+' existing game types ('+[...used].join(', ')+'); every level matches its mechanic.');
