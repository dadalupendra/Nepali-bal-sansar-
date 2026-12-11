'use strict';
/* Gameplay tests for the ten Logic and Coding games.
   Every mode is played to a win at all ten internal levels (two seeds each) through its on-screen
   controls (buttons, keypad, arrow keys). Timers are run by hand. Also checks: board growth across
   levels, distinct boards per level, wrong-action feedback, and that a restarted level is identical. */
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

let timeouts=[],keyHandlers=[];
const document={
 createElement:tag=>new Elem(tag),
 addEventListener(type,fn){if(type==='keydown')keyHandlers.push(fn)},
 removeEventListener(type,fn){keyHandlers=keyHandlers.filter(x=>x!==fn)}
};
const sandbox={window:{addEventListener(){},removeEventListener(){}},document,
 setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:()=>1,clearInterval(){},
 Date,Math,Number,String,Set,Array,Map};
vm.createContext(sandbox);
for(const file of ['game-kit.js','logic-games.js','three-kit.js','logic-pattern-3d.js'])vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const G=sandbox.window.BalLogicGames;
assert.equal(G.MODES.length,10,'ten logic games required');
assert.equal(JSON.stringify(G.MODES),JSON.stringify(['logic-robot','logic-maze','logic-pattern','logic-memory','logic-puzzle','logic-blocks','logic-traffic','logic-building','logic-treasure','logic-problem']));
const DIRS=[[-1,0],[0,1],[1,0],[0,-1]];

/* ---- helpers ---- */
const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const drain=(n=120)=>{for(let k=0;k<n&&timeouts.length;k++)flush()};
const stepUntil=(cond,label)=>{for(let k=0;k<500&&!cond();k++){if(!timeouts.length)break;flush()}assert(cond(),'timed out: '+label)};
const nodes=host=>host.descendants();
const buttons=host=>nodes(host).filter(n=>n.tagName==='BUTTON');
const aria=n=>n.attributes['aria-label']||'';
const press=(host,label)=>{
 const b=buttons(host).find(n=>n.textContent===label&&!n.disabled);
 assert(b,'button not found: '+label);b.click();
};
const typeAnswer=(host,value)=>{for(const ch of String(value))press(host,ch);press(host,'✓')};
const cellAt=(host,r,k)=>{const b=nodes(host).find(n=>aria(n)==='Row '+r+' column '+k);assert(b,'cell '+r+','+k+' missing');return b};
// The session status line is appended after the board, so it is the last g-status node.
const statusText=host=>{const s=nodes(host).filter(n=>n.className==='g-status');return s.length?s[s.length-1].textContent:''};
const allText=host=>nodes(host).map(n=>n.textContent||'').join('\n');
const gridMap=host=>{const map=new Map();nodes(host).forEach(n=>{const x=aria(n).match(/^Row (\d+) column (\d+)$/);if(x)map.set(x[1]+','+x[2],n)});return map};
const gridSize=host=>{let m=0;gridMap(host).forEach((_,key)=>{m=Math.max(m,Number(key.split(',')[0]))});return m};
const gridWidth=host=>{let m=0;gridMap(host).forEach((_,key)=>{m=Math.max(m,Number(key.split(',')[1]))});return m};
const keyPress=k=>keyHandlers.slice().forEach(fn=>fn({key:k,preventDefault(){}}));
const padBtn=(host,i)=>{const p=nodes(host).find(n=>aria(n).startsWith('Pad '+(i+1)+' '));assert(p,'pad '+i+' missing');return p};

/* Breadth-first search over game states; moves(state) returns [[next,label],...]. Returns the label list. */
function bfsPath(start,goal,moves){
 const key=s=>JSON.stringify(s),prev=new Map([[key(start),null]]),q=[start];
 for(let h=0;h<q.length;h++){
  const cur=q[h];
  if(goal(cur)){const out=[];let k=key(cur);while(prev.get(k)){const [p,lab]=prev.get(k);out.unshift(lab);k=key(p)}return out}
  for(const [nx,lab] of moves(cur)){if(prev.has(key(nx)))continue;prev.set(key(nx),[cur,lab]);q.push(nx)}
 }
 return null;
}

/* Mount a mode at a level with a seed. The context mirrors what games.js provides. */
function mount(mode,level,seed=1,lang='en'){
 const host=new Elem('section');let result=null;
 let s=seed*2654435761+level*97+mode.length;
 const rand=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x80000000};
 const cleanups=[];let finished=false;
 const ctx={
  stage:{id:'logic-'+level,level,subject:'logic'},host,rand,
  mixed:a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x},
  finish:(win,score,max)=>{if(finished)return;finished=true;cleanups.forEach(f=>{try{f()}catch{}});result={win:Boolean(win),score,max,type:mode}},
  later:fn=>{timeouts.push(fn);return 1},
  tr:(ne,en)=>lang==='en'?en:ne,
  cleanups,mode
 };
 G.run(mode,ctx);
 return {host,get result(){return result},mode,level,seed};
}

/* ---- per-mode solvers: play the current round through the controls. Each returns after acting. ---- */
const SOLVE={
 'logic-robot'(host){
  const N=gridSize(host),cells=gridMap(host);
  const limit=Number(allText(host).match(/Max (\d+) commands/)[1]);
  const wallAt=(r,k)=>cells.get((r+1)+','+(k+1)).textContent==='🧱';
  const start={r:0,c:0,d:1};
  const moves=s=>{
   const out=[[{r:s.r,c:s.c,d:(s.d+3)%4},'L'],[{r:s.r,c:s.c,d:(s.d+1)%4},'R']];
   const nr=s.r+DIRS[s.d][0],nc=s.c+DIRS[s.d][1];
   if(nr>=0&&nc>=0&&nr<N&&nc<N&&!wallAt(nr,nc))out.push([{r:nr,c:nc,d:s.d},'F']);
   return out;
  };
  const prog=bfsPath(start,s=>s.r===N-1&&s.c===N-1,moves);
  assert(prog,'robot level must be solvable');
  assert(prog.length<=limit,'robot program '+prog.length+' exceeds limit '+limit);
  const label={F:'🚶 Forward',L:'↶ Left',R:'↷ Right'};
  prog.forEach(x=>press(host,label[x]));
  press(host,'▶ Run');
 },
 'logic-maze'(host,g){
  const N=gridSize(host),cells=gridMap(host);
  const text=(r,k)=>cells.get(r+','+k).textContent;
  const moves=s=>[[-1,0],[1,0],[0,-1],[0,1]].flatMap(([dr,dc])=>{
   const r=s.r+dr,k=s.c+dc;
   if(r<1||k<1||r>N||k>N)return [];
   const t=text(r,k);
   if(t==='🧱')return [];
   if(t==='🚪'&&!s.key)return [];
   return [[{r,c:k,key:s.key||t==='🔑'},'R'+r+'C'+k]];
  });
  const path=bfsPath({r:1,c:1,key:false},s=>s.r===N&&s.c===N,moves);
  assert(path,'maze must be solvable');
  // Odd levels walk with the mouse/tap; even levels use arrow keys, so both controls are covered.
  const useKeys=g.level%2===0;
  let r=1,k=1;
  for(const lab of path){
   const [R2,K2]=lab.match(/R(\d+)C(\d+)/).slice(1).map(Number);
   if(useKeys){keyPress(R2>r?'ArrowDown':R2<r?'ArrowUp':K2>k?'ArrowRight':'ArrowLeft')}
   else cellAt(host,R2,K2).click();
   r=R2;k=K2;
  }
 },
 'logic-pattern'(host){
  const s=nodes(host).filter(n=>n.className==='m-card').map(n=>Number(n.textContent)).slice(0,4);
  const next=(()=>{
   // square numbers
   const isSq=s.every(v=>Number.isInteger(Math.sqrt(v)))&&s.every((v,i)=>i===0||Math.sqrt(v)-Math.sqrt(s[i-1])===1);
   if(isSq){const r=Math.sqrt(s[3])+1;return r*r}
   // constant difference
   const d=s[1]-s[0];
   if(s.every((v,i)=>i===0||v-s[i-1]===d))return s[3]+d;
   // constant ratio
   const ratio=s[1]/s[0];
   if(s[0]>0&&Number.isInteger(ratio)&&s.every((v,i)=>i===0||v===s[i-1]*ratio))return s[3]*ratio;
   // each term is the sum of the two before it (Fibonacci-style)
   if(s.slice(2).every((v,i)=>v===s[i]+s[i+1]))return s[2]+s[3];
   // alternating differences: the next difference repeats the one two steps back
   return s[3]+(s[2]-s[1]);
  })();
  typeAnswer(host,next);
 },
 'logic-memory'(host,g){
  for(let round=0;round<4&&!g.result;round++){
   const seq=captureSequence(host);
   assert(seq.length>0,'a light sequence must be shown');
   for(const i of seq)padBtn(host,i).click();
   stepUntil(()=>g.result||/Watch/.test(statusText(host)),'next memory round');
  }
 },
 'logic-puzzle'(host){
  const N=gridSize(host),cells=gridMap(host);
  const lockedAt=(r,k)=>cells.get(r+','+k).className.includes('m-locked');
  const starAt=(r,k)=>cells.get(r+','+k).textContent==='⭐';
  // Backtracking over one-star-per-row permutations without touching stars, consistent with the hints.
  let sol=null;
  const rec=(row,arr,used)=>{
   if(sol)return;
   if(row===N){sol=[...arr];return}
   for(let v=1;v<=N&&!sol;v++){
    if(used.has(v))continue;
    if(row>0&&Math.abs(v-arr[row-1])<=1)continue;
    // a locked star in this row must be this column
    const lockedCol=[...Array(N).keys()].map(i=>i+1).find(k=>lockedAt(row+1,k));
    if(lockedCol!==undefined&&lockedCol!==v)continue;
    used.add(v);arr.push(v);rec(row+1,arr,used);arr.pop();used.delete(v);
   }
  };
  rec(0,[],new Set());
  assert(sol,'puzzle must have a solution consistent with the hints');
  sol.forEach((k,r)=>{if(!starAt(r+1,k))cellAt(host,r+1,k).click()});
 },
 'logic-blocks'(host){
  const S=new Set();nodes(host).forEach(n=>{const x=aria(n).match(/^Target row (\d+) column (\d+)$/);if(x)S.add(x[1]+','+x[2])});
  const N=Math.max(...[...S].map(k=>Number(k.split(',')[0])));
  const DIR=[['⬆',-1,0],['⬇',1,0],['⬅',0,-1],['➡',0,1]];
  const start=N+',1';
  const path=[];const visited=new Set([start]);
  const dfs=cur=>{
   if(visited.size===S.size)return true;
   const [r,k]=cur.split(',').map(Number);
   for(const [lab,dr,dc] of DIR){const nk=(r+dr)+','+(k+dc);if(!S.has(nk)||visited.has(nk))continue;visited.add(nk);path.push(lab);if(dfs(nk))return true;visited.delete(nk);path.pop()}
   return false;
  };
  assert(dfs(start),'target line must be traceable');
  path.forEach(lab=>press(host,lab));
  press(host,'▶ Run');
 },
 'logic-traffic'(host,g){
  const count=(lines,d)=>{const m=lines.split('   ').find(x=>x.startsWith(d+': '));return m?Array.from(m).filter(ch=>ch==='🚗').length:0};
  for(let k=0;k<200&&!g.result;k++){
   const lines=nodes(host).find(n=>n.className==='g-caption').textContent;
   const ns=count(lines,'N')+count(lines,'S'),ew=count(lines,'E')+count(lines,'W');
   const btn=buttons(host).find(b=>b.textContent==='🟢 '+(ns>=ew?'NS':'EW'));
   if(!btn.className.includes('m-go'))btn.click();
   press(host,'▶ Next second');
  }
 },
 'logic-building'(host){
  const Rw=gridSize(host),cells=gridMap(host);
  const Cl=gridWidth(host);
  const regions=new Map();
  for(let r=1;r<=Rw;r++)for(let k=1;k<=Cl;k++){
   const id=Number(cells.get(r+','+k).textContent);
   if(!id)continue;
   if(!regions.has(id))regions.set(id,[]);
   regions.get(id).push([r,k]);
  }
  for(const [id,cellsP] of [...regions.entries()].sort((a,b)=>a[0]-b[0])){
   const sorted=cellsP.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   const horiz=sorted.length>1&&sorted[0][0]===sorted[1][0];
   nodes(host).find(n=>aria(n)==='Piece '+id).click();
   const isH=()=>nodes(host).find(n=>aria(n)==='Piece '+id).textContent.includes('━');
   if(sorted.length>1&&isH()!==horiz)press(host,'↻');
   cellAt(host,sorted[0][0],sorted[0][1]).click();
  }
 },
 'logic-treasure'(host){
  const N=gridSize(host),cells=gridMap(host);
  const txt=(r,k)=>cells.get(r+','+k).textContent;
  const info=nodes(host).find(n=>(n.textContent||'').includes('Steps:'));
  const budget=Number(info.textContent.match(/Steps: \d+ \/ (\d+)/)[1]);
  const coins=[];for(let r=1;r<=N;r++)for(let k=1;k<=N;k++)if(txt(r,k)==='🪙')coins.push([r,k]);
  const blocked=(r,k)=>txt(r,k)==='🪨'||(r===N&&k===N);
  const segment=(from,to)=>{
   const labels=bfsPath({r:from[0],c:from[1]},s=>s.r===to[0]&&s.c===to[1],s=>[[-1,0],[1,0],[0,-1],[0,1]].flatMap(([dr,dc])=>{
    const r=s.r+dr,k=s.c+dc;
    if(r<1||k<1||r>N||k>N)return [];
    if(blocked(r,k)&&!(r===to[0]&&k===to[1]))return [];
    return [[{r,c:k},'R'+r+'C'+k]];
   }));
   return labels?labels.map(l=>l.match(/R(\d+)C(\d+)/).slice(1).map(Number)):null;
  };
  const perm=arr=>arr.length<=1?[arr]:arr.flatMap((x,i)=>perm([...arr.slice(0,i),...arr.slice(i+1)]).map(p=>[x,...p]));
  let best=null;
  for(const order of perm(coins.map((_,i)=>i))){
   let cur=[1,1],route=[],ok=true;
   for(const idx of order){const seg=segment(cur,coins[idx]);if(!seg){ok=false;break}route=route.concat(seg);cur=coins[idx]}
   if(!ok)continue;
   const last=segment(cur,[N,N]);
   if(!last)continue;
   route=route.concat(last);
   if(!best||route.length<best.length)best=route;
  }
  assert(best&&best.length<=budget,'treasure route must fit the budget');
  for(const [r,k] of best)cellAt(host,r,k).click();
 },
 'logic-problem'(host){
  for(let i=0;i<4;i++){
   press(host,'💡 Hint');
   const hint=allText(host).match(/Calculate: (\d+) ([×÷+−-]) (\d+)/);
   assert(hint,'hint must show the calculation');
   const a=Number(hint[1]),b=Number(hint[3]),op=hint[2];
   const v=op==='×'?a*b:op==='÷'?a/b:op==='+'?a+b:a-b;
   typeAnswer(host,v);
   if(/solved/.test(statusText(host)))return;
  }
 }
};

/* Memory: capture the lit pad order by stepping timers one generation at a time, until input is open. */
function captureSequence(host){
 const seq=[];
 for(let k=0;k<400&&!/Your turn/.test(statusText(host));k++){
  if(!timeouts.length)break;
  flush();
  const lit=nodes(host).find(n=>n.className.includes('m-lit'));
  if(lit)seq.push(Number(aria(lit).match(/^Pad (\d+)/)[1])-1);
 }
 assert(/Your turn/.test(statusText(host)),'light sequence did not finish: '+statusText(host));
 return seq;
}

/* Play a whole level: solve each round in turn until the session reports a result. */
function playLevel(mode,level,seed){
 const g=mount(mode,level,seed);
 for(let i=0;i<6&&!g.result;i++){SOLVE[mode](g.host,g);if(mode!=='logic-memory')drain()}
 assert(g.result,`${mode} L${level} seed ${seed}: not finished, status "${statusText(g.host)}"`);
 assert.equal(g.result.win,true,`${mode} L${level} seed ${seed}: lost, status "${statusText(g.host)}"`);
 return g;
}

/* ---- 1. every mode wins at levels 1–10 (two seeds each) through its controls ---- */
let passed=0;
for(const mode of G.MODES){
 for(let level=1;level<=10;level++){
  for(const seed of [1,2]){playLevel(mode,level,seed);passed++}
 }
 console.log('ok  win path  '+mode+' (levels 1–10, seeds 1–2)');
}
console.log('    '+passed+' level plays won');

/* ---- 2. boards are distinct per level, and a restarted level is identical ---- */
// Memory hides its sequence until it is played, so its visible signature is pad count + sequence length.
// Those change at 8 of 10 levels; the rest differ only in light speed (not checked here).
const signature=(mode,level)=>{
 const m=mount(mode,level,1);
 if(mode==='logic-memory')return nodes(m.host).filter(n=>aria(n).startsWith('Pad ')).length+'|'+captureSequence(m.host).length;
 return allText(m.host);
};
for(const mode of G.MODES){
 const texts=[];
 for(let level=1;level<=10;level++)texts.push(signature(mode,level));
 const distinct=new Set(texts).size;
 // Known limit: puzzle levels 1 and 2 share a 4×4 board with the same revealed stars (only the solution differs).
 const minDistinct={'logic-memory':8,'logic-puzzle':9}[mode]||10;
 assert(distinct>=minDistinct,mode+': at least '+minDistinct+' distinct levels, got '+distinct);
 const again=allText(mount(mode,6,3).host);
 assert.equal(allText(mount(mode,6,3).host),again,mode+': restarting the same level must give the same board');
 console.log('ok  distinct levels, same restart  '+mode);
}

/* ---- 3. difficulty grows with level ---- */
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const countNums=(text)=>text.split(/\s+/).map(Number).filter(Number.isFinite);
const boardMetric={
 'logic-robot':h=>gridSize(h)**2,
 'logic-maze':h=>gridSize(h)**2,
 'logic-puzzle':h=>gridSize(h)**2,
 'logic-blocks':h=>nodes(h).filter(n=>/^(Target|Cell) row /.test(aria(n))).length,
 'logic-treasure':h=>gridSize(h)**2,
 'logic-building':h=>gridSize(h)*gridWidth(h),
 'logic-memory':h=>captureSequence(h).length,
 'logic-traffic':h=>Number(allText(h).match(/✅ 0 \/ (\d+)/)[1])
};
const noisyMetric={
 'logic-pattern':h=>Math.max(...nodes(h).filter(n=>n.className==='m-card').map(n=>Number(n.textContent)).filter(Number.isFinite)),
 'logic-problem':h=>Math.max(...countNums(nodes(h).find(n=>n.className==='g-caption').textContent.replace(/[^\d\s]/g,' ')))
};
for(const mode of G.MODES){
 if(boardMetric[mode]){
  const series=[];for(let level=1;level<=10;level++)series.push(boardMetric[mode](mount(mode,level,1).host));
  series.forEach((v,i)=>{if(i)assert(v>=series[i-1],mode+': size must not shrink, got '+series.join(',')) });
  assert(series[9]>series[0],mode+': level 10 must be larger than level 1, got '+series.join(','));
  console.log('ok  growth  '+mode+': '+series.join(' → '));
 }else{
  const series=[];
  for(let level=1;level<=10;level++){const vals=[];for(let seed=1;seed<=20;seed++)vals.push(noisyMetric[mode](mount(mode,level,seed).host));series.push(avg(vals))}
  assert(avg(series.slice(5))>avg(series.slice(0,5)),mode+': later levels must be harder on average, got '+series.map(v=>v.toFixed(1)).join(','));
  console.log('ok  growth  '+mode+': avg '+series.map(v=>v.toFixed(1)).join(' → '));
 }
}

/* ---- 4. wrong actions give feedback and do not break the level ---- */
const checks={
 'logic-robot'(){const m=mount('logic-robot',1,1);press(m.host,'▶ Run');assert(/Add commands first/.test(statusText(m.host)),'empty run must explain')},
 'logic-maze'(){
  // Level 1 may start beside a rock; try seeds until one does (deterministic).
  let hit=false;
  for(let seed=1;seed<=10&&!hit;seed++){
   const m=mount('logic-maze',1,seed);const cells=gridMap(m.host);
   for(const [r,k] of [[1,2],[2,1]]){if(cells.get(r+','+k).textContent==='🧱'){cellAt(m.host,r,k).click();assert(/Rock in the way/.test(statusText(m.host)),'rock must give feedback');hit=true;break}}
  }
  assert(hit,'at least one of seeds 1–10 should start beside a rock');
 },
 'logic-pattern'(){const m=mount('logic-pattern',1,1);typeAnswer(m.host,0);assert(/Think again/.test(statusText(m.host)),'wrong answer must say so');assert(/Hint:/.test(allText(m.host)),'wrong answer shows a hint')},
 'logic-memory'(){
  const m=mount('logic-memory',1,1);
  const seq=captureSequence(m.host);
  const wrong=(seq[0]+1)%nodes(m.host).filter(n=>aria(n).startsWith('Pad ')).length;
  padBtn(m.host,wrong).click();
  assert(/Wrong/.test(statusText(m.host)),'wrong pad must give feedback');
 },
 'logic-puzzle'(){
  const m=mount('logic-puzzle',1,1),N=gridSize(m.host),cells=gridMap(m.host);
  let done=false;
  for(let r=1;r<=N&&!done;r++)for(let k=1;k<N&&!done;k++){
   const c=cells.get(r+','+k);
   if(!c.className.includes('m-locked'))continue;
   const side=cells.get(r+','+(k+1));
   if(side.textContent==='⭐'||side.className.includes('m-locked'))continue;
   side.click();assert(/touch/.test(statusText(m.host)),'touching stars must give feedback');
   side.click();assert(side.textContent!=='⭐','second tap must remove the star');
   done=true;
  }
  assert(done,'level 1 should have a locked star with a free neighbour');
 },
 'logic-blocks'(){const m=mount('logic-blocks',1,1);press(m.host,'▶ Run');assert(/Add blocks first/.test(statusText(m.host)),'empty run must explain')},
 'logic-traffic'(){
  const m=mount('logic-traffic',1,1);
  let saw=false;
  for(let k=0;k<30&&!saw;k++){press(m.host,'▶ Next second');saw=/Choose a green/.test(statusText(m.host))}
  assert(saw,'advancing with waiting cars and no green road must explain');
 },
 'logic-building'(){const m=mount('logic-building',1,1);const cell=cellAt(m.host,1,1);cell.click();assert(/Select a piece/.test(statusText(m.host)),'placing with no piece must explain')},
 'logic-treasure'(){
  let hit=false;
  for(let seed=1;seed<=10&&!hit;seed++){
   const m=mount('logic-treasure',1,seed),cells=gridMap(m.host);
   for(const [r,k] of [[1,2],[2,1]]){if(cells.get(r+','+k).textContent==='🪨'){cellAt(m.host,r,k).click();assert(/rock blocks/.test(statusText(m.host)),'rock must give feedback');hit=true;break}}
  }
  assert(hit,'at least one of seeds 1–10 should start beside a rock');
 },
 'logic-problem'(){const m=mount('logic-problem',1,1);typeAnswer(m.host,0);assert(/Recalculate/.test(statusText(m.host)),'wrong answer must say so')}
};
for(const mode of G.MODES){checks[mode]();console.log('ok  wrong action  '+mode)}

/* ---- 5. Nepali text is shown on the Nepali path ---- */
for(const mode of G.MODES){
 const m=mount(mode,1,1,'ne');
 assert(/[ऀ-ॿ]/.test(allText(m.host)),mode+': Nepali path must show Devanagari text');
}
console.log('ok  Nepali labels on every logic game');
console.log('PASS logic-games: all ten modes, levels 1–10, '+passed+' plays won');
