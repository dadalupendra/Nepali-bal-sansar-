'use strict';
/* Progression rules for the ten internal levels of each game:
   - saved progress from the earlier catalogue (stage ids such as "math-1") still counts as level 1;
   - level N+1 opens only after level N is won; levels never change which game is played;
   - all 65 games × 10 levels map to unique progress keys. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-kit.js','math-games.js','english-games.js','english-himalaya-games.js','letter-tracing-3d.js','three-kit.js','cross-out-3d.js','life-handwash-3d.js','logic-pattern-3d.js','nepali-games.js','science-games.js','life-games.js','logic-games.js','arcade-modes.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const kit=sandbox.window.BalGameKit,A=sandbox.window.BalArcade,B=sandbox.window.BalPractice;

// 1. Compatibility: level 1 keeps the stage id, so existing saved wins are kept.
assert.equal(kit.levelKey('math-1',1),'math-1');
assert.equal(kit.levelKey('math-1',2),'math-1.L2');

// 2. Unlock rule against a saved-progress set.
const saved=new Set(['math-1']);             // player already won math-1 (level 1) earlier
const isWon=id=>saved.has(id);
assert.equal(kit.levelOpen(isWon,'math-1',1),true,'level 1 always open');
assert.equal(kit.levelOpen(isWon,'math-1',2),true,'old win unlocks level 2');
assert.equal(kit.levelOpen(isWon,'math-1',3),false,'level 3 needs level 2');
saved.add('math-1.L2');
assert.equal(kit.levelOpen(isWon,'math-1',3),true,'winning level 2 unlocks level 3');

// 3. For every catalogue game: same game at all levels, unique keys, levels 1–10 only.
const stages=B.STAGES;
assert.equal(stages.length,65);
const keys=new Set();
for(const stage of stages){
 const base=A.typeFor(stage);
 for(let L=1;L<=10;L++){
  const play=kit.levelStage(stage,L);
  assert.equal(A.typeFor(play),base,'level '+L+' must not change the game of '+stage.id);
  assert.equal(play.level,L,'difficulty level must equal internal level');
  assert.equal(play.levelNo,L);
  keys.add(play.id);
 }
}
assert.equal(keys.size,650,'650 unique internal-level keys expected (65 games × 10 levels)');

console.log('PASS: 600 internal level keys unique; saved progress kept as level 1; unlock order enforced; game identity stable across levels.');
