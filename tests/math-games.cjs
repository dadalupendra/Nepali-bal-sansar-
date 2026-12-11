'use strict';
/* Gameplay test for the ten Mathematics games. It mounts each Math level in a DOM shim,
   reads the on-screen question, and plays through the real controls (buttons, keypad,
   arrow keys). Timers are run manually so every round is deterministic. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={};this.classList={add(){},remove(){}}}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this})}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
 key(k){(this.events.keydown||[]).forEach(fn=>fn({key:k,preventDefault(){}}))}
}

let timeouts=[],intervals=[],keyHandlers=[];
const document={
 createElement:tag=>new Elem(tag),
 addEventListener(type,fn){if(type==='keydown')keyHandlers.push(fn)},
 removeEventListener(){}
};
const sandbox={window:{addEventListener(){},removeEventListener(){}},document,
 setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:fn=>{intervals.push(fn);return intervals.length},clearInterval(){},
 Date,Math,Number,String,Set,Array};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-kit.js','math-games.js','three-kit.js','cross-out-3d.js','life-handwash-3d.js','logic-pattern-3d.js','arcade-modes.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const A=sandbox.window.BalArcade,B=sandbox.window.BalPractice;

const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const nodes=host=>host.descendants();
const findText=(host,re)=>nodes(host).find(n=>typeof n.textContent==='string'&&re.test(n.textContent));
const buttons=host=>nodes(host).filter(n=>n.tagName==='BUTTON');
const press=(host,label)=>{
 const b=buttons(host).find(n=>n.textContent===label&&!n.disabled);
 assert(b,'button not found: '+label);b.click();
};
const typeAnswer=(host,value)=>{for(const ch of String(value))press(host,ch);press(host,'✓')};
const byAria=(host,label)=>{const b=nodes(host).find(n=>n.attributes['aria-label']===label);assert(b,'cell not found: '+label);return b};
const statusText=host=>{const s=nodes(host).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};

let CURRENT_LEVEL=1;
function mount(stageId){
 const stage=B.STAGES.find(s=>s.id===stageId);
 const host=new Elem('section');let result=null;
 const cleanup=A.createGame(sandbox.window.BalGameKit.levelStage(stage,CURRENT_LEVEL),host,r=>{result=r},'en');
 return {stage,host,get result(){return result},cleanup,mode:A.typeFor(stage)};
}
function play(game,roundFn,limit=200){
 for(let i=0;i<limit&&!game.result;i++){roundFn(game.host);flush()}
 assert(game.result,game.stage.id+' did not finish within '+limit+' rounds');
 return game.result;
}
const report=[];
/* Each math game is played through its controls at every one of its ten levels (1–10). */
function check(id,name,fn){
 if(id==='difficulty'){fn();report.push(id+' '+name);return}
 for(let L=1;L<=10;L++){
  CURRENT_LEVEL=L;
  try{fn()}catch(e){e.message=id+' level '+L+': '+e.message;throw e}
 }
 CURRENT_LEVEL=1;
 report.push(id+' '+name+' (levels 1–10)');
}

/* 1. Number Adventure */
check('math-1','tap every picture matching the number, wrong picture gives feedback',()=>{
 const probe=mount('math-1');
 const cap=findText(probe.host,/Tap \d+ /).textContent.match(/Tap (\d+) (\S+)/);
 buttons(probe.host).find(b=>b.textContent!==cap[2]).click();
 assert(/Not that one/.test(statusText(probe.host)),'wrong picture feedback missing');
 probe.cleanup();
 const g=mount('math-1');
 const r=play(g,host=>{
  const c=findText(host,/Tap \d+ /).textContent.match(/Tap (\d+) (\S+)/);
  buttons(host).filter(b=>b.textContent===c[2]&&!b.disabled).slice(0,Number(c[1])).forEach(b=>b.click());
 });
 assert.equal(r.win,true);assert.equal(r.score,5);g.cleanup();
});

/* 2. Addition Island */
check('math-2','keypad sums build five planks; three wrong answers lose',()=>{
 const g=mount('math-2');
 const sum=()=>{const m=findText(g.host,/(\d+) \+ (\d+) = \?/).textContent.match(/(\d+) \+ (\d+)/);return Number(m[1])+Number(m[2])};
 typeAnswer(g.host,sum()+1);
 assert(/Chances left: 2/.test(statusText(g.host)),'wrong answer must cost a chance');
 const r=play(g,host=>typeAnswer(host,sum()));
 assert.equal(r.win,true);g.cleanup();
 const lost=mount('math-2');
 for(let i=0;i<3;i++){const m=findText(lost.host,/(\d+) \+ (\d+) = \?/).textContent.match(/(\d+) \+ (\d+)/);typeAnswer(lost.host,Number(m[1])+Number(m[2])+1);flush()}
 assert.equal(lost.result.win,false);lost.cleanup();
});

/* 3. Subtraction Mountain */
check('math-3','cross out the taken-away items, then type the remainder',()=>{
 const r=play(mount('math-3'),host=>{
  const m=findText(host,/(\d+) − (\d+) = \?/).textContent.match(/(\d+) − (\d+)/);
  const a=Number(m[1]),b=Number(m[2]);
  buttons(host).filter(x=>x.textContent==='🍎'&&!x.disabled).slice(0,b).forEach(x=>x.click());
  typeAnswer(host,a-b);
 });
 assert.equal(r.win,true);
});

/* 4. Multiplication Race (answers and the timer) */
check('math-4','right products move the car; time running out loses',()=>{
 const r=play(mount('math-4'),host=>{
  const m=findText(host,/(\d+) × (\d+) = \?/).textContent.match(/(\d+) × (\d+)/);
  typeAnswer(host,Number(m[1])*Number(m[2]));
 });
 assert.equal(r.win,true);assert.equal(r.score,10);
 const late=mount('math-4');
 for(let i=0;i<200&&!late.result;i++){intervals.forEach(fn=>fn());flush()}
 assert.equal(late.result.win,false,'timer must end the race');
});

/* 5. Division Challenge — deal in turn, then answer */
check('math-5','deal stars in turn, then divide',()=>{
 const r=play(mount('math-5'),host=>{
  const m=findText(host,/Stars left: (\d+) \/ (\d+)/).textContent.match(/Stars left: (\d+) \/ (\d+)/);
  const pile=Number(m[1]),total=Number(m[2]);
  const baskets=buttons(host).filter(b=>b.textContent.startsWith('🧺'));
  const used=total-pile;
  for(let i=0;i<pile;i++)baskets[(used+i)%baskets.length].click();
  typeAnswer(host,total/baskets.length);
 });
 assert.equal(r.win,true);
});

/* 6. Fraction Pizza */
check('math-6','shade exactly n of d slices',()=>{
 const r=play(mount('math-6'),host=>{
  const m=findText(host,/Shade (\d+)\/(\d+)/).textContent.match(/Shade (\d+)\/(\d+)/);
  const n=Number(m[1]);
  nodes(host).filter(x=>(x.attributes['aria-label']||'').startsWith('Slice ')).slice(0,n).forEach(x=>x.click());
 });
 assert.equal(r.win,true);
});

/* 7. Shopping Money Game — exact budget with a subset of items */
check('math-7','fill the cart to exactly the budget',()=>{
 const r=play(mount('math-7'),host=>{
  const budget=Number(findText(host,/Budget: Rs (\d+)/).textContent.match(/Budget: Rs (\d+)/)[1]);
  const items=buttons(host).filter(b=>/— Rs \d+$/.test(b.textContent));
  const prices=items.map(b=>Number(b.textContent.match(/Rs (\d+)$/)[1]));
  let chosen=null;
  for(let mask=1;mask<(1<<prices.length)&&!chosen;mask++){
   const idx=prices.map((_,i)=>i).filter(i=>mask&(1<<i));
   if(idx.reduce((s,i)=>s+prices[i],0)===budget)chosen=idx;
  }
  assert(chosen,'no subset matches budget '+budget);
  chosen.forEach(i=>items[i].click());
 });
 assert.equal(r.win,true);
});

/* 8. Geometry Puzzle — rectangle with the target area */
check('math-8','rectangle drawn from two corners must match the area',()=>{
 const g=mount('math-8');
 byAria(g.host,'Row 1 column 1').click();byAria(g.host,'Row 2 column 2').click();
 assert(/❌/.test(statusText(g.host)),'a 2×2 rectangle is wrong for a target ≥ 6');
 const r=play(g,host=>{
  const area=Number(findText(host,/area (\d+) squares/).textContent.match(/area (\d+)/)[1]);
  let w=0,h=0;
  for(let x=1;x<=6;x++)if(area%x===0&&area/x<=6){w=x;h=area/x;break}
  byAria(host,'Row 1 column 1').click();byAria(host,'Row '+h+' column '+w).click();
 });
 assert.equal(r.win,true);g.cleanup();
});

/* 9. Math Maze — solved with arrow keys; the rule decides which numbers are walkable */
check('math-9','walk to the cheese using arrow keys on rule-following numbers',()=>{
 const g=mount('math-9');
 const instruction=findText(g.host,/Walk from/).textContent;
 const even=/EVEN/.test(instruction);
 const ok=n=>even?n%2===0:n%3===0;
 const cells=buttons(g.host).filter(b=>b.attributes['aria-label']&&b.attributes['aria-label'].startsWith('Row '));
 const at=(r,c)=>cells.find(b=>b.attributes['aria-label']==='Row '+(r+1)+' column '+(c+1));
 const val=(r,c)=>{const t=at(r,c).textContent;return t==='🐭'||t==='🧀'?null:Number(t)};
 const N=Math.round(Math.sqrt(cells.length)),G=N-1;const start=[0,0];let mouse=start;
 // Find mouse position from the DOM (🐭 marker), then BFS to the goal over walkable cells.
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(at(r,c).textContent==='🐭')mouse=[r,c];
 const walk=([r,c])=>{const v=val(r,c);return (r===G&&c===G)||[r,c]===mouse||(v!==null&&ok(v))};
 const prev=new Map([[mouse.join(),null]]),queue=[mouse];
 while(queue.length){const cur=queue.shift();
  for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=[cur[0]+dr,cur[1]+dc];
   if(nx[0]<0||nx[1]<0||nx[0]>G||nx[1]>G||prev.has(nx.join())||!walk(nx))continue;
   prev.set(nx.join(),cur);queue.push(nx);
  }
 }
 assert(prev.has(G+','+G),'generated maze must be solvable');
 const path=[];for(let p=G+','+G;p;){const cur=p.split(',').map(Number);path.unshift(cur);const pr=prev.get(p);p=pr?pr.join(','):null}
 const keyFor=(from,to)=>to[0]>from[0]?'ArrowDown':to[0]<from[0]?'ArrowUp':to[1]>from[1]?'ArrowRight':'ArrowLeft';
 for(let i=1;i<path.length;i++){const k=keyFor(path[i-1],path[i]);keyHandlers.forEach(fn=>fn({key:k,preventDefault(){}}))}
 assert.equal(g.result.win,true);
 assert(/cheese/.test(statusText(g.host)),'reaching the cheese must announce the win');
 g.cleanup();
});

/* 10. Math Treasure Hunt — clue sums give the column and row */
check('math-10','column/row from sums, then dig with hot/cold hints',()=>{
 const g=mount('math-10');
 const first=findText(g.host,/Column = /).textContent.match(/Column = (\d+) \+ (\d+)\s+Row = (\d+) − (\d+)/);
 const tx=Number(first[1])+Number(first[2]),ty=Number(first[3])-Number(first[4]);
 // Dig a cell that is certainly not the treasure to check the hint.
 byAria(g.host,tx===1&&ty===1?'Column 2 row 2':'Column 1 row 1').click();
 assert(nodes(g.host).some(n=>/Very hot|Warm|Cold/.test(n.textContent||'')),'a miss must give a hot/cold hint');
 const r=play(g,host=>{
  const m=findText(host,/Column = (\d+) \+ (\d+)\s+Row = (\d+) − (\d+)/).textContent.match(/Column = (\d+) \+ (\d+)\s+Row = (\d+) − (\d+)/);
  const x=Number(m[1])+Number(m[2]),y=Number(m[3])-Number(m[4]);
  byAria(host,'Column '+x+' row '+y).click();
 });
 assert.equal(r.win,true);
});

/* Difficulty must grow across the ten internal levels (numbers in prompts and cards get larger). */
function mountLevel(stageId,L){
 const stage=B.STAGES.find(s=>s.id===stageId);
 const host=new Elem('section');
 const cleanup=A.createGame(sandbox.window.BalGameKit.levelStage(stage,L),host,()=>{},'en');
 return {host,cleanup};
}
function promptMax(host){
 let m=0;
 nodes(host).forEach(n=>{
  const isPrompt=n.tagName==='H3'||/g-caption|m-maze-cell/.test(n.className||'');
  if(!isPrompt)return;
  (String(n.textContent).match(/\d+/g)||[]).forEach(x=>{m=Math.max(m,Number(x))});
 });
 return m;
}
check('difficulty','prompt numbers grow from level 1 to level 10 in every math game',()=>{
 for(const stage of B.STAGES.filter(s=>s.subject==='math'&&!s.standalone)){
  const avg=L=>{let t=0;for(let i=0;i<12;i++){const g=mountLevel(stage.id,L);t+=promptMax(g.host);g.cleanup()}return t/12};
  const low=avg(1),high=avg(10);
  assert(high>low,A.typeFor(stage)+' numbers must grow: level 1 avg '+low+', level 10 avg '+high);
 }
});
assert.equal(B.STAGES.filter(s=>s.subject==='math'&&!s.standalone).length,10,'math must have 10 levels');
assert.equal(A.typeFor(B.STAGES.find(s=>s.id==='math-1')),'math-count');
console.log('PASS: 10 Mathematics games played through their controls:\n  '+report.join('\n  '));
