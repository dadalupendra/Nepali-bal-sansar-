/* Progress rules for the 60 game stages. Pure functions: no DOM, no storage.
   Each function takes one child's saved map ({ "<stageId>" | "<stageId>.L<n>": { won, best, ... } }).
   - A stage has 10 internal levels; level N+1 opens only after level N is won.
   - A stage is complete when its Level 10 is won. The "won" counter counts complete stages.
   - A stage unlocks only after the previous stage is "passed": its Level 10 was won,
     or its Level 10 best score reached PASS_PCT (80%) or more.
   - Inside a stage, a level opens only after the previous level is won (score does not skip levels).
   - A locked stage can still be played (Level 1 only) and its result is saved. */
(function(root){
'use strict';
const LEVELS=10;
const PASS_PCT=80;
const levelKey=(id,L)=>root.BalGameKit.levelKey(id,L);
function levelWon(scores,stageId,L){const d=scores&&scores[levelKey(stageId,L)];return Boolean(d&&d.won===true)}
function levelPassed(scores,stageId,L){
 const d=scores&&scores[levelKey(stageId,L)];
 return Boolean(d&&(d.won===true||Number(d.bestPct)>=PASS_PCT));
}
/* Counter: a stage is complete (counted as "won") only when its Level 10 is won. */
function stageComplete(scores,stage){return Boolean(stage)&&levelWon(scores,stage.id,LEVELS)}
/* Unlock: the previous stage is passed by winning Level 10 or by scoring PASS_PCT% on it. */
function stagePassed(scores,stage){return Boolean(stage)&&levelPassed(scores,stage.id,LEVELS)}
function previousStage(stages,stage){return stages.find(s=>s.subject===stage.subject&&s.level===stage.level-1)||null}
function stageUnlocked(scores,stages,stage){
 if(!stage)return false;
 if(stage.level===1)return true;
 const prev=previousStage(stages,stage);
 return Boolean(prev&&stagePassed(scores,prev));
}
function levelPlayable(scores,stages,stage,L){
 if(L===1)return true;
 if(!stageUnlocked(scores,stages,stage))return false;
 return levelWon(scores,stage.id,L-1);
}
function completedCount(scores,stages){return stages.filter(s=>stageComplete(scores,s)).length}
/* How many of a stage's 10 internal levels are won (for the stage card and progress bars). */
function levelsWon(scores,stage){
 if(!stage)return 0;
 let n=0;
 for(let L=1;L<=LEVELS;L++)if(levelWon(scores,stage.id,L))n++;
 return n;
}
/* Per-subject completed-stage counts, in the order given: [{subject,done,total}]. */
function subjectSummary(scores,stages,subjects){
 return subjects.map(subject=>{
  const list=stages.filter(s=>s.subject===subject);
  return {subject,done:completedCount(scores,list),total:list.length};
 });
}
/* Merge one finished game into the saved entry for that level. Pure: returns a new object. */
function mergeResult(old,result,date){
 const o=old||{},max=Number(result.max)||0,score=Number(result.score)||0;
 const pct=max>0?Math.min(100,Math.round(score/max*100)):0;
 return {
  best:Math.max(o.best||0,score),
  bestPct:Math.max(Number(o.bestPct)||0,pct),
  won:Boolean(o.won||result.win),
  plays:(o.plays||o.played||0)+1,
  lastPlayed:date,
  mode:result.type,
  // Optional 3D-game fields: best star rating and fastest completion.
  stars:Math.max(Number(o.stars)||0,Number(result.stars)||0),
  bestTimeMs:result.win&&result.timeMs?Math.min(Number(o.bestTimeMs)||Infinity,Number(result.timeMs)):o.bestTimeMs
 };
}
root.BalGameProgress={LEVELS,PASS_PCT,levelWon,levelPassed,stageComplete,stagePassed,stageUnlocked,levelPlayable,completedCount,levelsWon,subjectSummary,mergeResult};
})(window);
