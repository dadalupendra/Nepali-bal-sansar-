'use strict';
/* Subtraction Mountain in 3D: plays the game through its pointer handlers and keypad.
   (a) WebGL + stand-in THREE: four rounds won; a wrong answer gives feedback; undo works; stars reported.
   (b) WebGL present but Three.js fails to load: the 2D game runs and is playable.
   (c) No WebGL: the 2D game runs and the module is never loaded. */
const assert=require('node:assert/strict');
const {env,win,Elem,THREE,flush,loadFiles,setWebGL,stats}=require('./support/fake-browser.cjs');
loadFiles(['game-kit.js','math-games.js','three-kit.js','cross-out-3d.js']);
const K=win.BalGameKit,X=win.BalCrossOut3D;

const nodes=host=>host.descendants();
const canvasOf=host=>nodes(host).find(n=>n.tagName==='CANVAS');
const inputOf=host=>nodes(host).find(n=>n.tagName==='INPUT');
const statusOf=host=>nodes(host).find(n=>n.className==='g-status');
const eqOf=host=>nodes(host).find(n=>n.tagName==='H3'&&/=/.test(n.textContent));
const twoDItems=host=>nodes(host).filter(n=>/m-item/.test(n.className));
/* Screen position of a world point on the crossing board (visible half-size 2.04 x 1.53 at plane z=0). */
const toPx=(x,y)=>({clientX:640*((x/2.04)+1)/2,clientY:480*(1-(y/1.53))/2});

function mount(){
 const host=new Elem('section');
 let result=null;
 const stage=K.levelStage({id:'math-3',mode:'math-crossout-3d',subject:'math',level:1},1);
 const cleanups=[];
 /* A seeded generator so each round gets different numbers. Each scheduled round change counts as an advance. */
 let seed=7;const rand=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x80000000};
 const ctx={stage,host,rand,mixed:a=>[...a],
  finish:(w,score,max,extra)=>{result={win:w,score,max,...extra}},
  later:fn=>{env.timeouts.push(()=>{advances++;fn()});return env.timeouts.length},cleanups,tr:(ne,en)=>en};
 X.run('math-crossout-3d',ctx);
 return{host,cleanups,get result(){return result}};
}
let advances=0;
async function waitFor(pred,limit=60){for(let i=0;i<limit&&!pred();i++)await flush();return pred()}
function parseEq(host){
 const e=eqOf(host);assert(e,'equation line missing');
 const m=e.textContent.match(/(\d+) − (\d+)/);assert(m,'equation not found in: '+e.textContent);
 return{a:+m[1],b:+m[2]};
}
/* Press the first n items of the current round at the spots a child would tap. */
function pressItems(host,n,indexes){
 const canvas=canvasOf(host);const {a}=parseEq(host);const spots=X.layout(a);
 for(const i of (indexes||[...Array(n).keys()])){const s=spots[i];canvas.fire('pointerdown',toPx(s.x,s.y))}
}
function answer(host,value){
 const input=inputOf(host);assert(input,'keypad missing');
 input.value=String(value);input.fire('keydown',{key:'Enter'});
}

(async()=>{
 const report=[];

 /* (a) 3D backend with a stand-in THREE. */
 let loads=0;
 win.BalThreeKit.loadThree=async()=>{loads++;return THREE};
 const g=mount();
 assert(await waitFor(()=>canvasOf(g.host)),'3D canvas should appear once Three.js is loaded');
 assert.equal(loads,1,'Three.js loads once, when the game opens');
 const rendersBefore=stats.renders;
 await flush();
 assert(stats.renders>rendersBefore,'3D: frames render through the WebGL renderer');

 for(let round=0;round<4;round++){
  const {a,b}=parseEq(g.host);
  assert(a>=2&&b>=1&&b<a,'numbers in range: '+a+' '+b);
  const before=advances;
  if(round===0){
   // Crossing exactly b items shows the keypad.
   pressItems(g.host,b);
   await flush();
   assert(inputOf(g.host),'keypad should appear once exactly b items are crossed');
   // A wrong answer gives feedback and keeps the round going.
   answer(g.host,a-b+1);
   await flush();
   assert(/Count again/.test(statusOf(g.host).textContent),'wrong answer should give feedback: '+statusOf(g.host).textContent);
   // Undo a cross-out (tap the same item again) and cross it back: the keypad hides, then returns.
   pressItems(g.host,1,[0]);
   await flush();
   assert(!inputOf(g.host)||!inputOf(g.host).parentNode,'undo should hide the keypad');
   pressItems(g.host,1,[0]);
   await flush();
   assert(inputOf(g.host),'re-crossing should bring the keypad back');
  }else{
   pressItems(g.host,b);
   await flush();
   assert(inputOf(g.host),'keypad needed in round '+(round+1));
  }
  answer(g.host,a-b);
  assert(await waitFor(()=>advances>before||g.result),'round '+(round+1)+' should advance after the right answer');
  // Regression: the solved round's keypad must be removed, so the next answer box starts empty.
  assert(!inputOf(g.host)||!inputOf(g.host).parentNode,'solved round must hide its keypad (no stale digits)');
 }
 assert(await waitFor(()=>g.result),'the 3D game should finish after four rounds');
 assert(g.result.win,'winning needs three right first tries: '+JSON.stringify(g.result));
 assert.equal(g.result.max,4);
 assert.equal(g.result.gameId,'math-3','gameId reported');
 assert(g.result.stars>=1&&g.result.stars<=3,'stars between 1 and 3');
 assert(typeof g.result.timeMs==='number','timeMs reported');
 report.push('3D (stand-in THREE): 4 rounds through pointer and keypad, wrong-answer feedback, undo, stars '+g.result.stars+', score '+g.result.score+'/4.');
 for(const f of g.cleanups)f();

 /* (b) WebGL present, Three.js fails to load -> 2D game, playable. */
 win.BalThreeKit.loadThree=async()=>{throw new Error('network down')};
 const f=mount();
 assert(await waitFor(()=>twoDItems(f.host).length>=2),'after a load failure the 2D items should appear');
 report.push('Load failure: fell back to the 2D game with '+twoDItems(f.host).length+' items.');
 for(const c of f.cleanups)c();

 /* (c) No WebGL: 2D game, module not loaded. */
 setWebGL(false);
 let cLoads=0;win.BalThreeKit.loadThree=async()=>{cLoads++;return THREE};
 const h=mount();
 setWebGL(true);
 await flush();
 assert(twoDItems(h.host).length>=2,'no WebGL: 2D items shown');
 assert.equal(cLoads,0,'no WebGL: Three.js must not be loaded');
 report.push('No WebGL: 2D game shown with '+twoDItems(h.host).length+' items, Three.js not loaded.');
 for(const c of h.cleanups)c();

 console.log('PASS: Subtraction Mountain 3D: 3D play, feedback, undo, and both fallbacks.\n'+report.join('\n'));
})().catch(err=>{console.error('FAIL:',err.message);process.exit(1)});
