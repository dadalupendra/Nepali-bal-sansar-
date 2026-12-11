'use strict';
/* Hand Washing in 3D: plays the game through its buttons and the 3D tap targets, on a controlled clock.
   (a) WebGL + stand-in THREE, level 10: five steps, two rounds, a timed 20 s scrub, a gentle wrong step, a 3D tap.
   (b) WebGL present but Three.js fails to load: the 2D game runs and is playable.
   (c) No WebGL: the 2D game runs and the module is never loaded. */
const assert=require('node:assert/strict');
const {env,sandbox,win,Elem,THREE,flush,loadFiles,setWebGL}=require('./support/fake-browser.cjs');
loadFiles(['game-kit.js','life-games.js','three-kit.js','life-handwash-3d.js']);
const K=win.BalGameKit,X=win.BalHandWash3D;

const nodes=host=>host.descendants();
const canvasOf=host=>nodes(host).find(n=>n.tagName==='CANVAS');
const stepButtons=host=>nodes(host).filter(n=>n.tagName==='BUTTON'&&/life-step/.test(n.className));
const stepNamed=(host,text)=>{const b=stepButtons(host).find(n=>n.textContent.includes(text));assert(b,'step button missing: '+text+' in '+stepButtons(host).map(n=>n.textContent).join(' | '));return b};
const statusOf=host=>nodes(host).find(n=>n.className==='g-status');
const timerOf=host=>nodes(host).find(n=>n.tagName==='P'&&/Time left/.test(n.textContent));
const allText=host=>nodes(host).map(n=>n.textContent).join(' ');
/* Screen position of a plane point (visible half-size 2.04 x 1.53 at z = 0) on the 640 x 480 canvas. */
const toPx=(x,y)=>({clientX:640*((x/2.04)+1)/2,clientY:480*(1-(y/1.53))/2});

let clock=1000;
sandbox.performance.now=()=>clock;
win.performance=sandbox.performance;

function mount(level){
 const host=new Elem('section');
 let result=null;
 const stage=K.levelStage({id:'life-handwash-3d',mode:'life-handwash-3d',subject:'life',level},level);
 const cleanups=[];
 let seed=11;const rand=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x80000000};
 const ctx={stage,host,rand,mixed:a=>[...a],
  finish:(w,score,max,extra)=>{result={win:w,score,max,...extra}},
  later:fn=>{env.timeouts.push(fn);return env.timeouts.length},cleanups,tr:(ne,en)=>en};
 X.run('life-handwash-3d',ctx);
 return{host,cleanups,get result(){return result}};
}
async function waitFor(pred,limit=60){for(let i=0;i<limit&&!pred();i++)await flush();return pred()}
/* Advance the clock in 0.1 s steps (the loop caps each step at 0.1 s) and let frames run. */
async function passSeconds(s){for(let i=0;i<Math.round(s*10);i++){clock+=100;await flush()}}

(async()=>{
 const report=[];

 /* (a) 3D backend with a stand-in THREE, level 10: wet, soap, scrub (20 s), rinse, dry; two rounds. */
 let loads=0;
 win.BalThreeKit.loadThree=async()=>{loads++;return THREE};
 const g=mount(10);
 assert(await waitFor(()=>canvasOf(g.host)),'3D canvas should appear once Three.js is loaded');
 assert.equal(loads,1,'Three.js loads once, when the game opens');
 await flush();
 assert.equal(stepButtons(g.host).length,5,'level 10 shows all five steps');

 // A wrong step (rinse before wet) is gentle: a chance is used and the game goes on.
 stepNamed(g.host,'Rinse well').click();await flush();
 assert(/Chances left/.test(statusOf(g.host).textContent),'wrong step should say so: '+statusOf(g.host).textContent);
 assert(!g.result,'a wrong step must not end the game');

 for(let round=0;round<2;round++){
  stepNamed(g.host,'Wet your hands').click();await flush();
  stepNamed(g.host,'Add soap').click();await flush();
  stepNamed(g.host,'Scrub for 20 seconds').click();await flush();
  assert(stepButtons(g.host).every(b=>b.disabled||/Scrub/.test(b.textContent)),'other steps are locked while scrubbing');
  await passSeconds(10);
  assert(timerOf(g.host),'timer should count down during the scrub');
  assert(/Time left/.test(timerOf(g.host).textContent),'timer text: '+timerOf(g.host).textContent);
  await passSeconds(10.5);
  assert(!timerOf(g.host),'the timer should clear when the scrub ends');
  assert(/Correct order/.test(statusOf(g.host).textContent),'scrub completes as a correct step: '+statusOf(g.host).textContent);
  stepNamed(g.host,'Rinse well').click();await flush();
  stepNamed(g.host,'Dry with a clean towel').click();await flush();
  if(round===0)assert(/Wash again/.test(statusOf(g.host).textContent),'round 1 ends with a prompt to wash again');
 }
 assert(await waitFor(()=>g.result),'the game should finish after two rounds');
 assert.equal(g.result.max,10,'five steps times two rounds');
 assert.equal(g.result.score,10,'every correct step is scored');
 assert(g.result.win,'one wrong step still wins: '+JSON.stringify(g.result));
 assert.equal(g.result.stars,2,'one chance used gives two stars');
 assert(typeof g.result.gameId==='string'&&g.result.gameId.length>0,'gameId reported');
 assert(typeof g.result.timeMs==='number','timeMs reported');
 report.push('3D (stand-in THREE), level 10: five steps × two rounds, timed 20 s scrub, gentle wrong step, stars '+g.result.stars+', score '+g.result.score+'/'+g.result.max+'.');
 for(const f of g.cleanups)f();

 /* 3D tap targets: the faucet counts as wet when wet is due; soap is wrong at that point. */
 const t=mount(10);
 assert(await waitFor(()=>canvasOf(t.host)),'3D canvas for tap test');
 await flush();
 const cv=canvasOf(t.host);
 cv.fire('pointerdown',toPx(-0.7,-0.6));await flush();
 assert(/Chances left/.test(statusOf(t.host).textContent),'tapping soap before wet is a wrong step: '+statusOf(t.host).textContent);
 cv.fire('pointerdown',toPx(0.36,0.05));await flush();
 assert(/Correct order/.test(statusOf(t.host).textContent),'tapping the faucet does wet: '+statusOf(t.host).textContent);
 report.push('3D tap: faucet = wet when due; soap before wet gives a gentle wrong step.');
 for(const f of t.cleanups)f();

 /* (b) WebGL present, Three.js fails to load -> 2D game, playable. */
 win.BalThreeKit.loadThree=async()=>{throw new Error('network down')};
 const f=mount(10);
 assert(await waitFor(()=>stepButtons(f.host).length>=2),'after a load failure the 2D steps should appear');
 stepButtons(f.host)[0].click();await flush();
 report.push('Load failure: fell back to the 2D game with '+stepButtons(f.host).length+' step buttons.');
 for(const c of f.cleanups)c();

 /* (c) No WebGL: 2D game, module not loaded. */
 setWebGL(false);
 let cLoads=0;win.BalThreeKit.loadThree=async()=>{cLoads++;return THREE};
 const h=mount(10);
 setWebGL(true);
 await flush();
 assert(stepButtons(h.host).length>=2,'no WebGL: 2D steps shown');
 assert.equal(cLoads,0,'no WebGL: Three.js must not be loaded');
 report.push('No WebGL: 2D game shown with '+stepButtons(h.host).length+' step buttons, Three.js not loaded.');
 for(const c of h.cleanups)c();

 console.log('PASS: Hand Washing 3D: timed scrub, gentle steps, 3D taps, and both fallbacks.\n'+report.join('\n'));
})().catch(err=>{console.error('FAIL:',err.message);process.exit(1)});
