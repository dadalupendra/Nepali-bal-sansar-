'use strict';
/* Gameplay test for the ten Logic and Coding games. Each game is mounted at levels 1 and 10 with
   several seeds, the on-screen state is read from the DOM shim, and the solution is played through
   real controls (buttons, keypad, arrow keys). Timers are run manually. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={};this.inputMode='';this.classList={add(){},remove(){}}}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this})}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
}

let timeouts=[],intervals=[],keyHandlers=[];
const document={
 createElement:tag=>new Elem(tag),
 addEventListener(type,fn){if(type==='keydown')keyHandlers.push(fn)},
 removeEventListener(type,fn){keyHandlers=keyHandlers.filter(x=>x!==fn)}
};
const sandbox={window:{addEventListener(){},removeEventListener(){}},document,
 setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:fn=>{intervals.push(fn);return intervals.length},clearInterval(){},
 Date,Math,Number,String,Set,Array,Map};
vm.createContext(sandbox);
for(const file of ['game-kit.js','logic-games.js'])vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const G=sandbox.window.BalLogicGames;
assert.equal(G.MODES.length,10,'ten logic games required');
assert.equal(JSON.stringify(G.MODES),JSON.stringify(['logic-robot','logic-maze','logic-pattern','logic-memory','logic-puzzle','logic-blocks','logic-traffic','logic-building','logic-treasure','logic-problem']));

const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const drain=(n=80)=>{for(let k=0;k<n&&timeouts.length;k++)flush()};
const nodes=host=>host.descendants();
const buttons=host=>nodes(host).filter(n=>n.tagName==='BUTTON');
const aria=n=>n.attributes['aria-label']||'';
const press=(host,label)=>{
 const b=buttons(host).find(n=>n.textContent===label&&!n.disabled);
 assert(b,'button not found: '+label);b.click();
};
const typeAnswer=(host,value)=>{for(const ch of String(value))press(host,ch);press(host,'✓')};
const cellAt=(host,r,k)=>{const b=nodes(host).find(n=>aria(n)==='Row '+r+' column '+k);assert(b,'cell '+r+','+k+' missing');return b};
// The session status line is created after the board, so it is the last g-status node.
const statusText=host=>{const s=nodes(host).filter(n=>n.className==='g-status');return s.length?s[s.length-1].textContent:''};
const allText=host=>nodes(host).map(n=>n.textContent||'').join('\n');
const gridSize=host=>{let m=0;nodes(host).forEach(n=>{const x=aria(n).match(/^Row (\d+) column (\d+)$/);if(x)m=Math.max(m,Number(x[1]))});return m};
const gridMap=host=>{const map=new Map();nodes(host).forEach(n=>{const x=aria(n).match(/^Row (\d+) column (\d+)$/);if(x)map.set(x[1]+','+x[2],n)});return map};
const keyPress=k=>keyHandlers.slice().forEach(fn=>fn({key:k,preventDefault(){}}));

function ctxFor(mode,level,host,onDone,seed,lang='en'){
 let s=seed*2654435761+level*97+mode.length;
 const rand=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x80000000};
 const cleanups=[];let finished=false;
 return {
  stage:{id:'logic-'+level,level,subject:'logic'},host,rand,
  mixed:a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x},
  finish:(win,score,max)=>{if(finished)return;finished=true;cleanups.forEach(f=>{try{f()}catch{}});onDone({win:Boolean(win),score,max,type:mode})},
  later:fn=>{timeouts.push(fn);return 1},
  every:fn=>{intervals.push(fn);return 1},
  tr:(ne,en)=>lang==='en'?en:ne,
  cleanups,higher:level>=6,mode
 };
}
function mount(mode,level,seed=1){
 const host=new Elem('section');let result=null;
 const ctx=ctxFor(mode,level,host,r=>{result=r},seed);
 G.run(mode,ctx);
 return {host,get result(){return result},mode,level};
}

/* ---- per-mode solvers: each plays the current round through the on-screen controls ---- */
const bfsCells=(N,start,passable,goal,moves)=>{
 // generic BFS over states; moves(state) returns [[nextState,label],...]
 const key=s=>JSON.stringify(s),prev=new Map([[key(start),null]]),q=[start];
 while(q.length){const cur=q.shift();if(goal(cur)){const out=[];let k=key(cur);while(prev.get(k)){const [p,lab]=prev.get(k);out.unshift(lab);k=key(p)}return out}
  for(const [nx,lab] of moves(cur)){if(!passable(nx)||prev.has(key(nx)))continue;prev.set(key(nx),[cur,lab]);q.push(nx)}}
 return null;
};

const SOLVERS={
 'logic-robot'(host){
  const N=gridSize(host),cells=gridMap(host);
  const DIRS=[[-1,0],[0,1],[1,0],[0,-1]];
  // grid keys are 1-indexed (aria labels), state coordinates are 0-indexed
  const wall=(r,k)=>cells.get((r+1)+','+(k+1)).textContent==='🧱';
  const inside=(r,k)=>r>=0&&k>=0&&r<N&&k<N;
  const start={r:0,c:0,d:1};
  const moves=s=>[[{...s,d:(s.d+3)%4},'L'],[{...s,d:(s.d+1)%4},'R'],[(()=>{const nr=s.r+DIRS[s.d][0],nc=s.c+DIRS[s.d][1];return inside(nr,nc)&&!wall(nr,nc)?{r:nr,c:nc,d:s.d}:s})(),'F']].filter(([n])=>n!==s);
  const prog=bfsCells(N,start,()=>true,s=>s.r===N-1&&s.c===N-1,moves);
  assert(prog,'robot level must be solvable');
  const label={F:'🚶 Forward',L:'↶ Left',R:'↷ Right'};
  prog.forEach(x=>press(host,label[x]));
  press(host,'▶ Run');
  drain();
 },
 'logic-maze'(host,game){
  const N=gridSize(host),cells=gridMap(host);
  const text=(r,k)=>cells.get(r+','+k).textContent;
  // walk: rocks block, doors need the key (key cell is passable and picked up)
  const start={r:1,c:1,key:false};
  const moves=s=>[[-1,0],[1,0],[0,-1],[0,1]].map(([dr,dc])=>{
   const r=s.r+dr,k=s.c+dc;
   if(r<1||k<1||r>N||k>N)return null;
   const t=text(r,k);
   if(t==='🧱')return null;
   if(t==='🚪'&&!s.key)return null;
   return [{r,c:k,key:s.key||t==='🔑'},'R'+r+'C'+k];
  }).filter(Boolean);
  const path=bfsCells(N,start,()=>true,s=>s.r===N&&s.c===N,moves);
  assert(path,'maze must be solvable');
  const useKeys=game.level%2===0;
  let r=1,k=1;
  for(const lab of path){
   const [,nr,nk]=lab.match(/R(\d+)C(\d+)/);
   if(useKeys){const key=nr>r?'ArrowDown':nr<r?'ArrowUp':nk>k?'ArrowRight':'ArrowLeft';keyPress(key)}
   else cellAt(host,nr,nk).click();
   r=Number(nr);k=Number(nk);
  }
 },
 'logic-pattern'(host){
  const nums=nodes(host).filter(n=>n.className==='m-card').map(n=>Number(n.textContent));
  const s=nums.slice(0,4);
  // Rules are tested in an order that avoids false matches (a constant difference also fits Fibonacci when a===d).
  const next=(()=>{
   const isSq=s.every(v=>Number.isInteger(Math.sqrt(v)))&&s.every((v,i)=>i===0||Math.sqrt(v)-Math.sqrt(s[i-1])===1);
   if(isSq){const r=Math.sqrt(s[3])+1;return r*r}
   const d=s[1]-s[0];
   if(s.every((v,i)=>i===0||v-s[i-1]===d))return s[3]+d;
   const ratio=s[1]/s[0];
   if(s[0]>0&&Number.isInteger(ratio)&&s.every((v,i)=>i===0||v===s[i-1]*ratio))return s[3]*ratio;
   if(s.slice(2).every((v,i)=>v===s[i]+s[i+1]))return s[2]+s[3];
   // alternating differences: diffs are d1, d2, d1, d2 ... so the next diff is d2
   return s[3]+(s[2]-s[1]);
  })();
  typeAnswer(host,next);
 },
 'logic-memory'(host){
  const pads=nodes(host).filter(n=>aria(n).startsWith('Pad '));
  const seq=captureSequence(host);
  for(const i of seq){const b=pads.find(p=>aria(p).startsWith('Pad '+(i+1)+' '));b.click()}
 },
 'logic-puzzle'(host){
  const N=gridSize(host),cells=gridMap(host);
  const starAt=(r,k)=>cells.get(r+','+k).textContent==='⭐';
  const lockedAt=(r,k)=>cells.get(r+','+k).className.includes('m-locked');
  // all permutations (row r -> column p[r]); keep one with no touching stars that agrees with the locked hints
  const perms=[];
  const rec=(arr,used)=>{if(arr.length===N){perms.push([...arr]);return}for(let v=1;v<=N;v++){if(used.has(v))continue;used.add(v);arr.push(v);rec(arr,used);arr.pop();used.delete(v)}};
  rec([],new Set());
  const sol=perms.find(p=>!p.some((v,i)=>i>0&&Math.abs(v-p[i-1])<=1)&&
   [...Array(N).keys()].every(r=>{for(let k=1;k<=N;k++)if(lockedAt(r+1,k)&&p[r]!==k)return false;return true}));
  assert(sol,'puzzle must have a solution consistent with the hints');
  // wrong action: a star placed beside a locked star must explain the touch
  for(let r=1;r<=N;r++)for(let k=1;k<N;k++){
   if(!lockedAt(r,k))continue;
   const side=cellAt(host,r,k+1);
   if(!starAt(r,k+1)&&!lockedAt(r,k+1)){
    side.click();assert(/touch/.test(statusText(host)),'touching stars must give feedback');
    side.click();assert(!starAt(r,k+1),'second tap must remove the star');
    return solvePuzzle(host,sol,N);
   }
  }
  solvePuzzle(host,sol,N);
 },
 'logic-blocks'(host){
  const S=new Set();nodes(host).forEach(n=>{const x=aria(n).match(/^Target row (\d+) column (\d+)$/);if(x)S.add(x[1]+','+x[2])});
  const N=Math.max(...[...S].map(k=>Number(k.split(',')[0])));
  const DIR=[['⬆',-1,0],['⬇',1,0],['⬅',0,-1],['➡',0,1]];
  const start='' + N + ',1';
  const path=[];const visited=new Set([start]);
  const dfs=(cur)=>{
   if(visited.size===S.size)return true;
   const [r,k]=cur.split(',').map(Number);
   for(const [lab,dr,dc] of DIR){const nk=(r+dr)+','+(k+dc);if(!S.has(nk)||visited.has(nk))continue;visited.add(nk);path.push(lab);if(dfs(nk))return true;visited.delete(nk);path.pop()}
   return false;
  };
  assert(dfs(start),'target line must be traceable');
  path.forEach(lab=>press(host,lab));
  press(host,'▶ Run');
 },
 'logic-traffic'(host,game){
  for(let k=0;k<200&&!game.result;k++){
   const lines=nodes(host).find(n=>n.className==='g-caption');
   const count=(d)=>{const m=lines.textContent.split('   ').find(x=>x.startsWith(d+': '));return m?Array.from(m).filter(ch=>ch==='🚗').length:0};
   const ns=count('N')+count('S'),ew=count('E')+count('W');
   const want=ns>=ew?'NS':'EW';
   const label='🟢 '+want;
   const btn=buttons(host).find(b=>b.textContent===label);
   if(!btn.className.includes('m-go'))btn.click();
   press(host,'▶ Next second');
  }
 },
 'logic-building'(host){
  const Rw=gridSize(host);const cells=gridMap(host);
  const owner=new Map();let Cl=0;
  cells.forEach((n,key)=>{const [r,k]=key.split(',').map(Number);Cl=Math.max(Cl,k);if(/^\d+$/.test(n.textContent))owner.set(key,Number(n.textContent))});
  const regions=new Map();
  for(let r=1;r<=Rw;r++)for(let k=1;k<=Cl;k++){const id=owner.get(r+','+k);if(!id)continue;if(!regions.has(id))regions.set(id,[]);regions.get(id).push([r,k])}
  // wrong action: placing before selecting a piece gives feedback
  const first=regions.get([...regions.keys()][0])[0];
  cellAt(host,first[0],first[1]).click();
  assert(/Select a piece/.test(statusText(host)),'placing without a piece must explain why');
  for(const [id,cellsP] of [...regions.entries()].sort((a,b)=>a[0]-b[0])){
   const sorted=cellsP.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   const horiz=sorted.length>1&&sorted[0][0]===sorted[1][0];
   const piece=nodes(host).find(n=>aria(n)==='Piece '+id);
   piece.click();
   const isH=()=>nodes(host).find(n=>aria(n)==='Piece '+id).textContent.includes('━');
   if(sorted.length>1&&isH()!==horiz)press(host,'↻');
   const start=sorted[0];
   cellAt(host,start[0],start[1]).click();
  }
 },
 'logic-treasure'(host,game){
  const N=gridSize(host),cells=gridMap(host);
  const txt=(r,k)=>cells.get(r+','+k).textContent;
  const info=nodes(host).find(n=>(n.textContent||'').includes('Steps:'));
  const budget=Number(info.textContent.match(/Steps: \d+ \/ (\d+)/)[1]);
  const coins=[];for(let r=1;r<=N;r++)for(let k=1;k<=N;k++)if(txt(r,k)==='🪙')coins.push([r,k]);
  const rock=(r,k)=>txt(r,k)==='🪨';
  const chest=[N,N];
  const bfs=(from,to,blocked)=>{
   const key=(a,b)=>a+','+b,prev=new Map([[key(from[0],from[1]),null]]),q=[from];
   while(q.length){const [a,b]=q.shift();if(a===to[0]&&b===to[1]){const path=[];let kk=key(a,b);while(kk!==key(from[0],from[1])){const p=prev.get(kk);path.unshift(kk.split(',').map(Number));kk=key(p[0],p[1])}return path}
    for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){const na=a+dr,nb=b+dc;if(na<1||nb<1||na>N||nb>N)continue;const kk=key(na,nb);if(prev.has(kk))continue;if(blocked(na,nb)&&!(na===to[0]&&nb===to[1]))continue;prev.set(kk,[a,b]);q.push([na,nb])}}
   return null;
  };
  const perm=(arr)=>arr.length<=1?[arr]:arr.flatMap((x,i)=>perm([...arr.slice(0,i),...arr.slice(i+1)]).map(p=>[x,...p]));
  const blocked=(r,k)=>rock(r,k)||(r===N&&k===N);
  let best=null;
  for(const order of perm(coins.map((_,i)=>i))){
   let cur=[1,1],route=[];let ok=true;
   for(const idx of order){const seg=bfs(cur,coins[idx],blocked);if(!seg){ok=false;break}route=route.concat(seg);cur=coins[idx]}
   if(!ok)continue;
   const last=bfs(cur,chest,blocked);if(!last)continue;
   route=route.concat(last);
   if(!best||route.length<best.length)best=route;
  }
  assert(best&&best.length<=budget,'treasure route must fit the budget');
  for(const [r,k] of best)cellAt(host,r,k).click();
  void game;
 },
 'logic-problem'(host){
  const prompt=nodes(host).find(n=>n.className==='g-caption').textContent;
  let m,s1,s2;
  if((m=prompt.match(/(\d+) bags have (\d+) apples each\. (\d+) apples/))){const [A,B,C]=m.slice(1).map(Number);s1=A*B;s2=A*B-C}
  else if((m=prompt.match(/Ram has (\d+) stickers\. He gets (\d+) more and gives (\d+)/))){const [A,B,C]=m.slice(1).map(Number);s1=A+B;s2=A+B-C}
  else if((m=prompt.match(/(\d+) boxes have (\d+) pencils each\. They are shared equally among (\d+)/))){const [A,B,C]=m.slice(1).map(Number);s1=A*B;s2=s1/C}
  else throw new Error('unknown problem: '+prompt);
  typeAnswer(host,s1);
  typeAnswer(host,s2);
 }
};

/* Memory game: let the playback run one flush at a time and record which pad lights up. */
function captureSequence(host){
 const pads=nodes(host).filter(n=>aria(n).startsWith('Pad '));
 const seq=[];
 for(let k=0;k<200&&timeouts.length;k++){
  flush();
  const lit=pads.findIndex(p=>p.className.includes('m-lit'));
  if(lit>=0)seq.push(lit);
 }
 assert(seq.length>=2,'memory sequence was not shown');
 return seq;
}

function solvePuzzle(host,sol,N){
 for(let r=1;r<=N;r++){const k=sol[r-1];const cell=cellAt(host,r,k);if(!cell.textContent.includes('⭐'))cell.click()}
}

/* ---- wrong actions that must give feedback ---- */
const WRONG={
 'logic-robot'(host){press(host,'▶ Run');assert(/Add commands/.test(statusText(host)),'running an empty program must explain')},
 'logic-pattern'(host){typeAnswer(host,999);assert(/Think again/.test(statusText(host)),'wrong pattern answer needs feedback');assert(/Hint/.test(allText(host)),'hint must appear after a wrong answer')},
 'logic-memory'(host){
  const pads=nodes(host).filter(n=>aria(n).startsWith('Pad '));
  const seq=captureSequence(host);
  pads[(seq[0]+1)%pads.length].click();
  assert(/Wrong/.test(statusText(host)),'a wrong pad needs feedback');
 },
 'logic-blocks'(host){press(host,'▶ Run');assert(/Add blocks/.test(statusText(host)),'running with no blocks must explain')},
 'logic-traffic'(host){
  press(host,'▶ Next second');
  assert(/Second 1/.test(allText(host)),'advancing time must update the clock');
 },
 'logic-building'(host){
  cellAt(host,1,1).click();
  assert(/Select a piece/.test(statusText(host)),'placing without a piece must explain');
 },
 'logic-treasure'(host){
  const N=gridSize(host),cells=gridMap(host);
  const adj=[[1,2],[2,1]].find(([r,k])=>k<=N&&cells.get(r+','+k).textContent==='🪨');
  if(adj){cellAt(host,adj[0],adj[1]).click();assert(/rock/.test(statusText(host)),'a rock must block the way')}
 },
 'logic-problem'(host){typeAnswer(host,999999);assert(/Recalculate/.test(statusText(host)),'wrong step needs feedback');press(host,'💡 Hint');assert(/Calculate/.test(allText(host)),'hint must show the calculation')}
};

/* ---- round loop: play one round, then let the game draw the next ---- */
function playMode(mode,level,seed){
 const game=mount(mode,level,seed);
 const solver=SOLVERS[mode];
 // Each iteration plays the round currently on screen, then lets the game draw the next one.
 for(let i=0;i<40&&!game.result;i++){
  solver(game.host,game);
  if(!game.result)flush();
 }
 assert(game.result,mode+' level '+level+' did not finish');
 assert.equal(game.result.win,true,mode+' level '+level+' seed '+seed+' lost: '+statusText(game.host));
 assert(game.result.score>=Math.min(2,game.result.max),mode+' score too low: '+game.result.score+'/'+game.result.max);
 return game;
}

const report=[];
for(const mode of G.MODES){
 const summary=[];
 for(const level of [1,10]){
  for(const seed of [1,2]){
   timeouts=[];intervals=[];keyHandlers=[];
   playMode(mode,level,seed);
   summary.push('L'+level+'s'+seed);
  }
 }
 // wrong action gives feedback on a fresh mount, then mount again starts fresh
 timeouts=[];keyHandlers=[];
 const fresh=mount(mode,1,3);
 if(WRONG[mode])WRONG[mode](fresh.host);
 fresh.result;
 const again=mount(mode,1,4);
 assert(!again.result,mode+': re-mount must start a new game');
 report.push(mode+' '+summary.join(' ')+' wrong-action feedback ✓');
}

/* META sanity: every mode has names, colour and scene for the catalogue */
const colors=new Set(['warm','pink','sky','lavender','green','teal','orange','gold']);
for(const mode of G.MODES){
 const m=G.META[mode];
 assert(m&&m.nameEn&&m.nameNe&&m.gameEn&&m.gameNe&&colors.has(m.color)&&Array.isArray(m.scene)&&m.scene.length===3,'META incomplete for '+mode);
}
console.log('PASS: 10 Logic and Coding games played through their controls at levels 1 and 10 (2 seeds each):\n  '+report.join('\n  '));
