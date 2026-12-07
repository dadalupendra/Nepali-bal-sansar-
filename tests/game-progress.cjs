'use strict';
/* Progress rules for game stages (game-progress.js):
   - a stage is complete only when its Level 10 is won;
   - the next stage of the same subject unlocks only after that;
   - a locked stage allows Level 1 only; levels never unlock across stages or subjects. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ['game-kit.js','game-progress.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const P=sandbox.window.BalGameProgress,kit=sandbox.window.BalGameKit;

const stages=[];
for(const subject of ['english','math'])for(let i=1;i<=10;i++)stages.push({id:subject+'-'+i,subject,level:i});
const [e1,e2,e3]=[stages[0],stages[1],stages[2]];
const m1=stages[10];
const winLevel=(scores,id,L)=>({...scores,[kit.levelKey(id,L)]:{won:true,best:1,plays:1}});

// 1. Nothing won: only the first stage of each subject is unlocked; locked stages allow Level 1 only.
let saved={};
assert.equal(P.stageUnlocked(saved,stages,e1),true);
assert.equal(P.stageUnlocked(saved,stages,e2),false);
assert.equal(P.levelPlayable(saved,stages,e2,1),true,'locked stage Level 1 must stay playable');
assert.equal(P.levelPlayable(saved,stages,e2,2),false,'locked stage Level 2 must stay closed');

// 2. Winning Levels 1–9 does not complete the stage, so the next stage stays locked.
for(let L=1;L<=9;L++)saved=winLevel(saved,e1.id,L);
assert.equal(P.stageComplete(saved,e1),false);
assert.equal(P.stageUnlocked(saved,stages,e2),false,'stage 2 needs stage 1 Level 10');
assert.equal(P.completedCount(saved,stages),0,'counter must not count partly finished stages');

// 3. Winning Level 10 completes the stage and unlocks the next one.
saved=winLevel(saved,e1.id,10);
assert.equal(P.stageComplete(saved,e1),true);
assert.equal(P.stageUnlocked(saved,stages,e2),true,'stage 2 unlocks after stage 1 Level 10');
assert.equal(P.completedCount(saved,stages),1);
assert.equal(P.stageUnlocked(saved,stages,e3),false,'stage 3 still needs stage 2');

// 4. Inside an unlocked stage, a level opens only after the previous level is won.
assert.equal(P.levelPlayable(saved,stages,e2,2),false,'stage 2 Level 2 needs stage 2 Level 1 first');
saved=winLevel(saved,e2.id,1);
assert.equal(P.levelPlayable(saved,stages,e2,2),true,'stage 2 Level 2 opens after its Level 1 is won');
assert.equal(P.levelPlayable(saved,stages,e2,3),false,'stage 2 Level 3 needs Level 2');

// 5. Progress is per subject: math progress does not unlock English stages, and vice versa.
assert.equal(P.stageUnlocked(saved,stages,m1),true,'first math stage is always open');
assert.equal(P.stageUnlocked(saved,stages,stages[11]),false,'math stage 2 needs math stage 1');

// 6. Level 1 wins from the old catalogue do not complete a stage.
const legacy={[e1.id]:{won:true,best:3,plays:1}};
assert.equal(P.stageComplete(legacy,e1),false,'Level 1 alone is not a completed stage');
assert.equal(P.stageUnlocked(legacy,stages,e2),false);

// 7. Score path: 80% on Level 10 unlocks the next stage without a win, but does not count as a completed stage.
let byScore={};
byScore[kit.levelKey(e1.id,10)]={won:false,bestPct:80,best:8,plays:1};
assert.equal(P.stagePassed(byScore,e1),true,'80% on Level 10 passes the stage');
assert.equal(P.stageUnlocked(byScore,stages,e2),true,'80% on Level 10 unlocks the next stage');
assert.equal(P.stageComplete(byScore,e1),false,'score alone must not increase the win counter');
assert.equal(P.completedCount(byScore,stages),0);

// 8. Just under the threshold does not pass.
byScore[kit.levelKey(e1.id,10)]={won:false,bestPct:79,best:7,plays:1};
assert.equal(P.stageUnlocked(byScore,stages,e2),false,'79% must not unlock');

// 9. 80% on a lower level does not pass the stage: only Level 10 counts for unlock.
byScore={[kit.levelKey(e1.id,9)]:{won:false,bestPct:100,best:10,plays:1}};
assert.equal(P.stageUnlocked(byScore,stages,e2),false,'Level 9 score must not unlock the next stage');

// 10. Score never skips levels inside a stage: 100% on Level 1 does not open Level 2.
byScore={[kit.levelKey(e2.id,1)]:{won:false,bestPct:100,best:10,plays:1}};
assert.equal(P.levelPlayable(byScore,stages,e2,2),false,'score alone must not open Level 2');
assert.equal(P.levelPlayable(byScore,stages,e2,1),true);

// 11. mergeResult keeps the best percentage and computes it from score/max.
let entry=P.mergeResult(undefined,{score:6,max:10,win:false,type:'word'},'2026-12-07');
assert.equal(entry.bestPct,60);
entry=P.mergeResult(entry,{score:4,max:5,win:false,type:'word'},'2026-12-08');
assert.equal(entry.bestPct,80,'best percentage keeps the higher attempt');
assert.equal(entry.best,6,'raw best score keeps the higher attempt');
assert.equal(entry.won,false);
assert.equal(entry.plays,2);
assert.equal(entry.lastPlayed,'2026-12-08');
entry=P.mergeResult(entry,{score:0,max:0,win:true,type:'word'},'2026-12-09');
assert.equal(entry.won,true,'a win is kept');
assert.equal(entry.bestPct,80,'zero max does not reduce the best percentage');

console.log('PASS: Level 10 win or 80%+ score unlocks the next stage; counter counts only Level 10 wins; levels inside a stage still need wins.');

// 12. Progress visualization helpers: levels won per stage and completed stages per subject.
const progress={};
for(let L of [1,2,3,10])progress[kit.levelKey(e1.id,L)]={won:true,best:1,plays:1};
assert.equal(P.levelsWon(progress,e1),4,'stage 1 has 4 won levels');
assert.equal(P.levelsWon(progress,e2),0);
assert.equal(P.levelsWon(progress,null),0);
const summary=P.subjectSummary(progress,stages,['english','math']);
assert.deepEqual(JSON.parse(JSON.stringify(summary)),[{subject:'english',done:1,total:10},{subject:'math',done:0,total:10}]);
assert.equal(summary[0].done,1,'Level 10 win counts a completed stage in its subject');
console.log('PASS: progress helpers count levels per stage and completed stages per subject.');
