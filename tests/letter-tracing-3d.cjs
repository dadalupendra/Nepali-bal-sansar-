'use strict';
/* Letter Tracing 3D: (1) pure tracing logic and stroke data, (2) a full playthrough of one letter
   through the real game entry point, using the 2D fallback so no WebGL is needed in Node.
   The Three.js path needs a browser; it is checked by scripts/browser-check (see PR notes). */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

/* Fake canvas 2D context: accepts any drawing call. */
const ctx2d=new Proxy({},{get:(t,k)=>k in t?t[k]:(k==='measureText'?()=>({width:0}):(()=>{}))});
class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={};this.width=640;this.height=480}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this})}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 remove(){}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
 fire(t,e){(this.events[t]||[]).forEach(fn=>fn({preventDefault(){},pointerId:1,...e}))}
 getBoundingClientRect(){return{left:0,top:0,width:640,height:480}}
 getContext(){return ctx2d}
}
let timeouts=[],frames=[];
const document={createElement:tag=>new Elem(tag)};
const win={addEventListener(){},removeEventListener(){},devicePixelRatio:1};
const sandbox={window:win,document,setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:fn=>{timeouts.push(fn);return timeouts.length},clearInterval(){},
 requestAnimationFrame:fn=>{frames.push(fn);return frames.length},cancelAnimationFrame(){},
 performance:{now:()=>Date.now()},Date,Math,Number,String,Set,Array,Object,Map,Promise,console};
vm.createContext(sandbox);
for(const file of ['game-kit.js','nepali-games.js','nepali-strokes.js','three-kit.js','arcade-modes.js','letter-tracing-3d.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const K=win.BalGameKit,T=win.BalLetterTracing3D;

/* ---- 1. Stroke data and tracking logic ---- */
const letters=Object.keys(T.LATIN);
assert.equal(letters.length,26,'all 26 English letters need stroke data');
for(const ch of letters){
 assert(T.LATIN[ch].length>=1,ch+' has no strokes');
 for(const s of T.LATIN[ch])for(const [u,v] of s)assert(u>=0&&u<=1&&v>=0&&v<=1,ch+' point outside the box');
}
assert.deepEqual([...T.LATIN_ORDER].sort(),[...letters].sort(),'LATIN_ORDER must list each letter once');

const nep=T.nepaliStrokes();
assert(Object.keys(nep).length>=7,'Nepali letters with stroke data come from the 2D tracing game');
assert(!('।' in nep),'the danda is not a tracing letter');

/* Walking exactly along the dots (in stroke order) must complete the letter with 3 stars. */
function walkPath(tr,jitter=0){
 for(const st of tr.strokes){
  let px=st.pts[0][0],py=st.pts[0][1];
  for(const d of st.dots){const u=d.u+jitter,v=d.v;tr.move(px,py,u,v);px=u;py=v}
 }
}
{
 const tr=new T.Tracker(T.LATIN.L,0.08);
 walkPath(tr);
 assert(tr.complete(),'walking the path should complete L');
 assert.equal(tr.stars(),3,'a clean trace earns 3 stars');
}
/* A detour far from the letter lowers the stars but never blocks completion. */
{
 const tr=new T.Tracker(T.LATIN.L,0.08);
 for(let i=0;i<40;i++)tr.move(0.95,0.05,0.96,0.06);
 walkPath(tr);
 assert(tr.complete(),'a detour must not stop completion (gentle, never fails)');
 assert(tr.stars()<3,'a long detour should lower the star rating');
}
/* Dots only count in stroke order: skipping straight to the end of a stroke does nothing. */
{
 const tr=new T.Tracker([[[0.2,0.2],[0.8,0.2]]],0.05);
 const last=tr.strokes[0].dots[tr.strokes[0].dots.length-1];
 tr.move(last.u,last.v,last.u,last.v);
 assert.equal(tr.done,0,'a later dot must not count before the earlier ones');
}
/* Level plan: pools and tolerance grow with the level, and the tolerance gets tighter. */
{
 const p1=T.levelPlan(1,T.LATIN_ORDER),p10=T.levelPlan(10,T.LATIN_ORDER);
 assert.equal(p1.count,1);assert.equal(p10.count,3);
 assert(p1.pool.length<p10.pool.length,'more letters at higher levels');
 assert(p10.tol<p1.tol,'tolerance tightens with the level');
}

/* Every barnamala letter (अ–ज्ञ) has stroke data and can be completed at the hardest tolerance (level 10). */
{
 const N=win.BalNepaliStrokes;
 assert(N&&N.ORDER.length===49,'the full barnamala (13 vowels + 36 consonants + 2 conjuncts) must be listed');
 const plan10=T.levelPlan(10,N.ORDER);
 assert.equal(plan10.pool.length,N.ORDER.length,'level 10 must reach every Nepali letter');
 for(const ch of N.ORDER){
  const strokes=N.STROKES[ch];
  assert(strokes&&strokes.length>=1,ch+' has no strokes');
  const tr=new T.Tracker(strokes,plan10.tol);
  assert(tr.total>=5&&tr.total<=400,ch+' has an unreasonable number of guide dots: '+tr.total);
  walkPath(tr);
  assert(tr.complete(),ch+' cannot be completed by tracing its strokes');
  assert.equal(tr.stars(),3,ch+' should earn 3 stars for a clean trace');
 }
}

/* ---- 2. Registration and a full playthrough through the game entry point ---- */
assert(K.modes().includes('en-trace-3d')&&K.modes().includes('ne-trace-3d'),'tracing modes registered with the kit');
assert(K.meta('en-trace-3d').nameEn&&K.meta('ne-trace-3d').nameEn,'tracing metadata present');

/* Run the game for English level 1 with the 2D backend. No Three.js in Node, so the import is skipped. */
let result=null;
const host=new Elem('section');
const stage=K.levelStage({id:'english-trace-3d',mode:'en-trace-3d',subject:'english',level:1,standalone:true},1);
const rand=()=>0.37;
const cleanups=[];
const ctx={stage,host,rand,mixed:a=>[...a],finish:(win,score,max,extra)=>{result={win,score,max,...extra}},later:fn=>{timeouts.push(fn);return timeouts.length},
 cleanups,tr:(ne,en)=>en};
// Use the real arcade dispatcher so the stage's own mode is used.
const cleanup=sandbox.BalArcade?null:null;
T.run('en-trace-3d',ctx);
// Each step: let promises settle, run timers, and run one animation frame (the loop checks completion).
const flush=async()=>{for(let i=0;i<6;i++){await new Promise(r=>setImmediate(r));const run=timeouts;timeouts=[];run.forEach(fn=>fn());const fr=frames;frames=[];fr.forEach(fn=>fn(0))}};
(async()=>{
 await flush();
 const canvas=host.descendants().find(n=>n.tagName==='CANVAS');
 assert(canvas,'2D fallback canvas should be created when WebGL is not used');
 const letter=(()=>{const st=host.descendants().find(n=>n.tagName==='P'&&/Letter|अक्षर/.test(n.textContent));return st})();
 // Pick the first letter the level chose from the status line.
 const status=host.descendants().find(n=>n.className==='g-status');
 const m=String(status.textContent).match(/: (\S)$/);
 assert(m,'status should name the letter: '+status.textContent);
 const ch=m[1],strokes=T.LATIN[ch];
 canvas.fire('pointerdown',{clientX:0,clientY:0});
 // Walk every stroke along its guide dots (canvas is 640x480, the box is 80% of it at 10%..90%).
 const toPx=(u,v)=>({clientX:640*(0.1+0.8*u),clientY:480*(0.1+0.8*v)});
 for(const pts of strokes){
  const tr=new T.Tracker([pts],0.1);
  const seq=tr.strokes[0].dots;
  for(const d of seq)canvas.fire('pointermove',toPx(d.u,d.v));
  canvas.fire('pointermove',toPx(pts[pts.length-1][0],pts[pts.length-1][1]));
 }
 // Tracing only counts the next dot in stroke order; with a single dot per step all strokes complete.
 await flush();
 for(let i=0;i<200&&!result;i++)await flush();
 assert(result&&result.win,'the letter should be completed and the level won: '+JSON.stringify(result));
 assert(result.stars>=1&&result.stars<=3,'stars between 1 and 3');
 assert(typeof result.timeMs==='number','timeMs reported');
 assert.equal(result.gameId,'english-trace-3d','gameId reported');
 console.log('PASS: Letter Tracing 3D: A–Z stroke data, tolerance logic, stroke order, gentle detours, level plans, 2D playthrough reports stars/timeMs/gameId.');
})().catch(err=>{console.error(err);process.exit(1)});
