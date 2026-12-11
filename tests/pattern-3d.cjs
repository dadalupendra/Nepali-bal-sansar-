'use strict';
/* Pattern Recognition in 3D: plays the game through its buttons and the 3D choices, on a controlled clock.
   (a) WebGL + stand-in THREE: level 1 (AB) and level 9 (ABBC, four choices); a wrong tap is gentle, the hint comes
       after the second wrong try, a 3D tap picks the answer; stars reported.
   (b) WebGL present but Three.js fails to load: the 2D game runs and is playable.
   (c) No WebGL: the 2D game runs and the module is never loaded. */
const assert=require('node:assert/strict');
const {env,sandbox,win,Elem,THREE,flush,loadFiles,setWebGL}=require('./support/fake-browser.cjs');
loadFiles(['game-kit.js','logic-games.js','three-kit.js','logic-pattern-3d.js']);
const K=win.BalGameKit,X=win.BalPattern3D;

const nodes=host=>host.descendants();
const canvasOf=host=>nodes(host).find(n=>n.tagName==='CANVAS');
const choiceButtons=host=>nodes(host).filter(n=>n.tagName==='BUTTON'&&/m-choice/.test(n.className));
const statusOf=host=>nodes(host).find(n=>n.className==='g-status');
const rowText=host=>nodes(host).find(n=>n.tagName==='P'&&/Row:/.test(n.textContent));
const hintOf=host=>nodes(host).find(n=>n.className==='g-caption m-hint');
const allText=host=>nodes(host).map(n=>n.textContent).join(' ');
/* Screen position of a plane point (visible half-size 2.04 x 1.53 at z = 0) on the 640 x 480 canvas. */
const toPx=(x,y)=>({clientX:640*((x/2.04)+1)/2,clientY:480*(1-(y/1.53))/2});
/* Choice spacing as in the module: 0.6 for three choices, 0.45 for four. */
const choiceX=(i,n)=>(i-(n-1)/2)*(n===3?0.6:0.45);

/* Period of each level's pattern family (AB 2, AAB 3, ABC 3, ABBC 4). */
const PERIOD=L=>L<=2?2:L<=4?3:L<=7?3:4;

function mount(level){
 const host=new Elem('section');
 let result=null;
 const stage=K.levelStage({id:'logic-pattern-3d',mode:'logic-pattern-3d',subject:'logic',level},level);
 const cleanups=[];
 let seed=5;const rand=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x80000000};
 const ctx={stage,host,rand,mixed:a=>[...a],
  finish:(w,score,max,extra)=>{result={win:w,score,max,...extra}},
  later:fn=>{env.timeouts.push(fn);return env.timeouts.length},cleanups,tr:(ne,en)=>en};
 X.run('logic-pattern-3d',ctx);
 return{host,cleanups,get result(){return result}};
}
async function waitFor(pred,limit=60){for(let i=0;i<limit&&!pred();i++)await flush();return pred()}

/* Read the row from the caption ("Row: Cube, Ball, Cube, Ball, ?") and work out the answer from the period. */
function rowAnswer(host,level){
 const m=rowText(host).textContent.match(/Row: (.+), \?$/);
 assert(m,'row caption missing: '+(rowText(host)||{}).textContent);
 const shown=m[1].split(', ');
 assert.equal(shown.length,4,'four shapes shown');
 return shown[4-PERIOD(level)];
}
function pickName(host,name){
 const b=choiceButtons(host).find(n=>n.textContent===name);
 assert(b,'choice missing: '+name+' in '+choiceButtons(host).map(n=>n.textContent).join(' | '));
 b.click();
}

(async()=>{
 const report=[];

 /* (a) 3D backend with a stand-in THREE. Level 1: AB, three choices. */
 let loads=0;
 win.BalThreeKit.loadThree=async()=>{loads++;return THREE};
 const g=mount(1);
 assert(await waitFor(()=>canvasOf(g.host)),'3D canvas should appear once Three.js is loaded');
 assert.equal(loads,1,'Three.js loads once, when the game opens');
 await flush();
 assert.equal(choiceButtons(g.host).length,3,'level 1 shows three choices');
 const row0=rowText(g.host).textContent;
 assert(/Row: /.test(row0),'the row is written as text: '+row0);

 // Round 1: a wrong tap says "think again"; the hint comes after the second wrong try.
 let answer=rowAnswer(g.host,1);
 const wrong=choiceButtons(g.host).map(b=>b.textContent).find(n=>n!==answer);
 pickName(g.host,wrong);await flush();
 assert(/Think again/.test(statusOf(g.host).textContent),'wrong tap says so: '+statusOf(g.host).textContent);
 assert(!/Hint/.test(hintOf(g.host).textContent||''),'no hint after one wrong try');
 pickName(g.host,wrong);await flush();
 assert(/Hint:/.test(hintOf(g.host).textContent),'second wrong try shows the hint: '+hintOf(g.host).textContent);
 pickName(g.host,answer);
 assert(/Correct/.test(statusOf(g.host).textContent),'right answer is confirmed: '+statusOf(g.host).textContent);
 env.timeouts.splice(0).forEach(fn=>fn());await flush();

 // Rounds 2–4: right first tries; the 3D tap on the answer's spot also works.
 for(let r=2;r<=4;r++){
  answer=rowAnswer(g.host,1);
  if(r===2){
   const names=choiceButtons(g.host).map(b=>b.textContent);
   const idx=names.indexOf(answer);
   g.host.descendants().find(n=>n.tagName==='CANVAS').fire('pointerdown',toPx(choiceX(idx,names.length),-0.6));
   assert(/Correct/.test(statusOf(g.host).textContent),'tapping the answer in 3D is correct: '+statusOf(g.host).textContent);
  }else{
   pickName(g.host,answer);
  }
  env.timeouts.splice(0).forEach(fn=>fn());await flush();
 }
 assert(await waitFor(()=>g.result),'the game should finish after four rounds');
 assert(g.result.win,'winning needs three right first tries: '+JSON.stringify(g.result));
 assert.equal(g.result.max,4);
 assert(g.result.stars>=2,'at least one wrong try means two stars at most, and 3 right first tries means at least 2');
 assert(typeof g.result.timeMs==='number','timeMs reported');
 assert(typeof g.result.gameId==='string'&&g.result.gameId.length>0,'gameId reported');
 report.push('3D (stand-in THREE), level 1: wrong taps are gentle, hint after two, 3D tap works, stars '+g.result.stars+', score '+g.result.score+'/4.');
 for(const f of g.cleanups)f();

 /* Level 9: ABBC pattern, four choices. */
 const h9=mount(9);
 assert(await waitFor(()=>choiceButtons(h9.host).length>=1),'level 9 shows choices');
 assert.equal(choiceButtons(h9.host).length,4,'level 9 shows four choices');
 assert(/Row: /.test(rowText(h9.host).textContent),'level 9 row is written as text');
 report.push('Level 9: four choices and the ABBC row.');
 for(const f of h9.cleanups)f();

 /* (b) WebGL present, Three.js fails to load -> 2D game, playable. */
 win.BalThreeKit.loadThree=async()=>{throw new Error('network down')};
 const f=mount(1);
 assert(await waitFor(()=>nodes(f.host).some(n=>/m-card/.test(n.className))),'after a load failure the 2D pattern should appear');
 report.push('Load failure: fell back to the 2D game (number pattern shown).');
 for(const c of f.cleanups)c();

 /* (c) No WebGL: 2D game, module not loaded. */
 setWebGL(false);
 let cLoads=0;win.BalThreeKit.loadThree=async()=>{cLoads++;return THREE};
 const h=mount(1);
 setWebGL(true);
 await flush();
 assert(nodes(h.host).some(n=>/m-card/.test(n.className)),'no WebGL: 2D pattern shown');
 assert.equal(cLoads,0,'no WebGL: Three.js must not be loaded');
 report.push('No WebGL: 2D game shown, Three.js not loaded.');
 for(const c of h.cleanups)c();

 console.log('PASS: Pattern Recognition 3D: row and choices, gentle hints, 3D taps, and both fallbacks.\n'+report.join('\n'));
})().catch(err=>{console.error('FAIL:',err.message);process.exit(1)});
