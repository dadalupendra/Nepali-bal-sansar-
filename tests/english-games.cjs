'use strict';
/* Gameplay test for the ten English games at all ten levels (100 mounts).
   Each game is mounted with stage = BalGameKit.levelStage(catalogue stage, level), played to a win
   through its real controls (buttons, typed input, Enter key), checked for wrong-action feedback,
   restarted, and checked for difficulty growth from level 1 to level 10. Timers and falling items
   are run manually for determinism. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={};this.dataset={};this.type='';this.focus=undefined}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this})}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
 key(k){(this.events.keydown||[]).forEach(fn=>fn({key:k,preventDefault(){}}))}
}
let timeouts=[],intervals=[];
const document={createElement:tag=>new Elem(tag)};
const win={addEventListener(){},removeEventListener(){}};
const sandbox={window:win,document,setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:fn=>{intervals.push(fn);return intervals.length},clearInterval(){},Date,Math,Number,String,Set,Array};
vm.createContext(sandbox);
for(const file of ['game-kit.js','english-games.js'])vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const K=win.BalGameKit,E=win.BalEnglishGames;
const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const tick=()=>{intervals.forEach(fn=>fn());flush()};
const nodes=h=>h.descendants();
const hasClass=(n,c)=>String(n.className).split(' ').includes(c);
const buttons=h=>nodes(h).filter(n=>n.tagName==='BUTTON');
const byClass=(h,c)=>buttons(h).filter(b=>hasClass(b,c));
const findText=(h,re)=>nodes(h).find(n=>typeof n.textContent==='string'&&re.test(n.textContent));
const press=(h,label)=>{const b=buttons(h).find(n=>n.textContent===label&&!n.disabled);assert(b,'button not found: '+label);b.click()};
const statusText=h=>{const s=nodes(h).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};
const captionOf=h=>{const s=nodes(h).find(n=>n.tagName==='H3');return s?s.textContent:''};
const expectFeedback=(h,re)=>assert(re.test(statusText(h)),'no feedback for wrong action: '+statusText(h));

/* Mount one game at one level. The stage comes from BalGameKit.levelStage, as the catalogue does. */
function mount(mode,level){
 const host=new Elem('section');let result=null;
 const stage=K.levelStage({id:mode,level:1},level);
 let s=0;for(const ch of mode+'|'+level)s=(s*31+ch.charCodeAt(0))>>>0;
 const rand=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x80000000};
 const mixed=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const cleanups=[];let finished=false;
 const finish=(win,score,max)=>{if(finished)return;finished=true;cleanups.splice(0).forEach(f=>f());result={win:Boolean(win),score,max,type:mode}};
 const ctx={stage,host,rand,mixed,finish,cleanups,
  later:fn=>{timeouts.push(fn);return timeouts.length},
  every:fn=>{intervals.push(fn);return intervals.length},
  tr:(ne,en)=>en};
 E.run(mode,ctx);
 return {host,get result(){return result}};
}
/* Generic round loop: solve(host) plays whatever round is on screen; timers flushed between rounds. */
function play(game,solve,limit=160){
 for(let i=0;i<limit&&!game.result;i++){solve(game.host);flush()}
 assert(game.result,'game did not finish');
 return game.result;
}
const report=[];
const SOUND_OF=b=>E.SOUNDS.find(s=>s.e===b.textContent).w;

/* Each solver returns { result, metric }. The metric is the level's difficulty measure (must grow). */

/* 1. ABC Adventure: tap the sequence starting at the caption letter. */
function playABC(L){
 const g=mount('en-abc',L),seqLen=K.ramp(L,4,10);
 const startOf=host=>{const m=captionOf(host).match(/Start with ([A-Z])/);assert(m,'caption: '+captionOf(host));return ALPHA.indexOf(m[1])};
 const first=startOf(g.host);
 buttons(g.host).find(b=>b.textContent!==ALPHA[first]).click();
 expectFeedback(g.host,/Not that one/);
 const metric=buttons(g.host).length;
 const r=play(g,host=>{
  const i=startOf(host);
  for(const letter of ALPHA.slice(i,i+seqLen))press(host,letter);
 });
 return {result:r,metric};
}
report.push('en-abc: tap the ABC sequence; wrong tap gives feedback; length 4→10 letters');

/* 2. Word Builder: look at the picture, tap letters. */
function playBuilder(L){
 const g=mount('en-word-builder',L);
 const wordOn=host=>{const emoji=nodes(host).find(n=>n.className==='e-big-emoji').textContent;const w=E.WORDS.find(x=>x.e===emoji);assert(w,'emoji '+emoji);return w.w};
 const first=wordOn(g.host),rev=[...first].reverse().join('');
 if(rev!==first){
  for(const ch of rev)press(g.host,ch);
  expectFeedback(g.host,/Not quite/);
  for(let i=0;i<rev.length;i++)press(g.host,'⌫');
 }
 let maxLen=0;
 const r=play(g,host=>{
  const w=wordOn(host);
  assert(w.length>=K.ramp(L,3,5)&&w.length<=K.ramp(L,3,9),'word '+w+' outside the level band');
  maxLen=Math.max(maxLen,w.length);
  const typed=nodes(host).find(n=>n.className==='e-word-slots').textContent;
  const done=typed.split(' ').filter(x=>x&&x!=='_').length;
  for(const ch of [...w].slice(done))press(host,ch);
 });
 return {result:r,metric:maxLen};
}
report.push('en-word-builder: spell the picture word; reversed spelling gives feedback; word length grows');

/* 3. Picture Matching: tap a picture, then its word. */
function playPictures(L){
 const g=mount('en-picture-match',L);
 const pics0=byClass(g.host,'e-pic');
 assert.equal(pics0.length,K.ramp(L,2,5),'pairs at level '+L);
 const firstWord=E.WORDS.find(x=>x.e===pics0[0].textContent).w;
 const wrongWord=byClass(g.host,'e-word').find(b=>!b.disabled&&b.textContent!==firstWord);
 pics0[0].click();wrongWord.click();
 expectFeedback(g.host,/Not a match/);
 const r=play(g,host=>{
  for(const p of byClass(host,'e-pic').filter(b=>!b.disabled)){
   const w=E.WORDS.find(x=>x.e===p.textContent).w;
   p.click();
   byClass(host,'e-word').find(b=>b.textContent===w&&!b.disabled).click();
  }
 });
 return {result:r,metric:pics0.length};
}
report.push('en-picture-match: tap picture then word; wrong word gives feedback; pairs 2→5');

/* 4. Spelling Bee: type the word, Enter or Check. Retries allowed at low levels only. */
function playSpelling(L){
 const g=mount('en-spelling-bee',L);
 const inp0=nodes(g.host).find(n=>n.tagName==='INPUT');
 inp0.value='zzz';inp0.key('Enter');
 const tolerant=K.ramp(L,3,1)>1;
 const st=statusText(g.host);
 if(tolerant)assert(/Try again/.test(st),'wrong spelling should allow another try: '+st);
 else assert(/Answer:/.test(st),'last try should reveal the answer: '+st);
 flush();
 const r=play(g,host=>{
  const emoji=nodes(host).find(n=>n.className==='e-big-emoji').textContent;
  const w=E.WORDS.find(x=>x.e===emoji).w;
  const inp=nodes(host).find(n=>n.tagName==='INPUT');
  inp.value=w;
  press(host,'✓ Check');
 });
 return {result:r,metric:tolerant?1:0};
}
report.push('en-spelling-bee: type the spelling with Enter/Check; retries 3→1');

/* 5. Sentence Puzzle: rebuild the sentence from word tiles, in order. */
function playSentence(L){
 const g=mount('en-sentence-puzzle',L);
 const lo=K.ramp(L,2,4),hi=K.ramp(L,4,10);
 const tilesOf=host=>byClass(host,'e-word-tile');
 const tileOf=(host,w)=>tilesOf(host).find(b=>b.textContent===w&&!b.disabled);
 let checked=false,maxWords=0;
 const r=play(g,host=>{
  const all=tilesOf(host).map(t=>t.textContent);
  const sentence=E.SENTENCES.find(s=>{const x=s.split(' ');return x.length===all.length&&[...x].sort().join('|')===[...all].sort().join('|')});
  assert(sentence,'sentence for tiles not found: '+all.join(' '));
  const n=sentence.split(' ').length;
  assert(n>=lo&&n<=hi,'sentence "'+sentence+'" outside level band '+lo+'-'+hi);
  maxWords=Math.max(maxWords,n);
  if(!checked){
   const rev=sentence.split(' ').reverse();
   if(rev.join(' ')!==sentence){
    rev.forEach(w=>tileOf(host,w).click());
    expectFeedback(host,/Wrong order/);
    for(let i=0;i<rev.length;i++)byClass(host,'e-chip')[0].click();
   }
   checked=true;
  }
  sentence.split(' ').forEach(w=>tileOf(host,w).click());
 });
 return {result:r,metric:maxWords};
}
report.push('en-sentence-puzzle: rebuild sentences in order; wrong order gives feedback; length grows');

/* 6. Listening Adventure: tap every picture whose word starts with the sound. */
function playListening(L){
 const g=mount('en-listening',L);
 let total=null,checked=false;
 const r=play(g,host=>{
  const letter=findText(host,/sound "(\w)"/).textContent.match(/"(\w)"/)[1];
  const pics=byClass(host,'e-pic-sound');
  if(total===null){total=pics.length;assert.equal(total,K.ramp(L,4,13),'pictures at level '+L)}
  if(!checked){
   pics.find(b=>!b.disabled&&SOUND_OF(b)[0]!==letter).click();
   expectFeedback(host,/does not start/);
   checked=true;
  }
  pics.filter(b=>!b.disabled&&SOUND_OF(b)[0]===letter).forEach(b=>b.click());
 });
 return {result:r,metric:total};
}
report.push('en-listening: tap every picture for the sound; wrong picture gives feedback; pictures 4→13');

/* 7. Alphabet Tracing: tap stroke cells in writing order (top→bottom, left→right). */
function playTracing(L){
 const g=mount('en-alphabet-tracing',L);
 let checked=false,perRound=null;
 const r=play(g,host=>{
  const letters=captionOf(host).match(/Letters: ([A-Z ]+)/)[1].trim().split(' ');
  if(perRound===null){perRound=letters.length;assert.equal(perRound,K.ramp(L,1,3),'letters per round at level '+L)}
  const grids=nodes(host).filter(n=>n.className==='e-trace-grid');
  assert.equal(grids.length,letters.length);
  if(!checked){
   grids[0].children.find(c=>c.dataset.ink==='.').click();
   expectFeedback(host,/Not on the letter/);
   grids[0].children.filter(c=>c.dataset.ink==='#')[1].click();
   expectFeedback(host,/Wrong order/);
   checked=true;
  }
  grids.forEach((grid,i)=>{
   assert(E.LETTERS[letters[i]],'no pattern for '+letters[i]);
   grid.children.filter(c=>c.dataset.ink==='#').forEach(c=>c.click());
  });
 });
 return {result:r,metric:perRound};
}
report.push('en-alphabet-tracing: trace stroke cells in order; off-stroke/wrong order give feedback; letters 1→3');

/* 8. Vocabulary Memory: flip two cards at a time; match each word with its picture. */
function playMemory(L){
 const g=mount('en-vocab-memory',L);
 const metric=buttons(g.host).length/2;
 assert.equal(metric,K.ramp(L,3,6),'pairs at level '+L);
 const partner=f=>{const w=E.WORDS.find(x=>x.w===f);return w?w.e:E.WORDS.find(x=>x.e===f).w};
 const hidden=()=>buttons(g.host).filter(b=>!b.disabled&&b.textContent==='❔');
 let checked=false;
 for(let guard=0;guard<600&&!g.result;guard++){
  flush();
  const hid=hidden();if(!hid.length)continue;
  const a=hid[0];
  for(const b of hid.slice(1)){
   a.click();const face=a.textContent;b.click();
   if(b.textContent===partner(face))break;
   if(!checked){expectFeedback(g.host,/No match/);checked=true}
   flush();
  }
 }
 assert(g.result,'memory did not finish');
 assert.equal(g.result.win,true);
 return {result:g.result,metric};
}
report.push('en-vocab-memory: flip cards and match every word with its picture; pairs 3→6');

/* 9. Reading Adventure: find every word of the asked group in the passage. */
function playReading(L){
 const g=mount('en-reading',L);
 const groups=['animal','colour','action'];
 const want=groups[(L-1)%groups.length];
 let checked=false,maxTokens=0;
 const r=play(g,host=>{
  const cat=captionOf(host).match(/Find every (\w+) word/)[1];
  assert.equal(cat,want,'group at level '+L);
  const all=byClass(host,'e-tok');
  const p=E.PASSAGES.find(x=>x.text.split(' ').join(' ')===all.map(b=>b.textContent).join(' '));
  assert(p,'passage not found');
  maxTokens=Math.max(maxTokens,all.length);
  const tagOf=t=>p.tags[t.toLowerCase().replace(/[^a-z]/g,'')];
  if(!checked){
   all.find(b=>!b.disabled&&tagOf(b.textContent)!==cat).click();
   expectFeedback(host,/not in this group/);
   checked=true;
  }
  all.filter(b=>!b.disabled&&tagOf(b.textContent)===cat).forEach(b=>b.click());
 });
 return {result:r,metric:maxTokens};
}
report.push('en-reading: tap every word of the asked group; wrong word gives feedback; passages grow');

/* 10. Word Catching: catch the words that match the rule before lives run out. */
function playCatch(L){
 const g=mount('en-word-catch',L);
 const cap=captionOf(g.host);
 const rule=/START/.test(cap)?'start':/CONTAIN/.test(cap)?'contain':'end';
 assert.equal(rule,L<=3?'start':L<=6?'contain':'end','rule at level '+L);
 const letter=cap.match(/"(\w)"/)[1];
 const ok=w=>rule==='start'?w[0]===letter:rule==='end'?w.slice(-1)===letter:w.includes(letter);
 const wordOf=b=>b.textContent.split(' ')[1];
 const goal=K.ramp(L,4,12);
 const counter=findText(g.host,/⭐ \d+ \/ \d+/).textContent;
 assert.equal(Number(counter.match(/\/ (\d+)/)[1]),goal,'goal at level '+L);
 const falling=()=>byClass(g.host,'e-falling').filter(b=>!b.disabled);
 const catchGood=()=>falling().filter(b=>ok(wordOf(b))).forEach(b=>b.click());
 let bad=null;
 for(let i=0;i<80&&!bad&&!g.result;i++){
  bad=falling().find(b=>!ok(wordOf(b)))||null;
  if(!bad){catchGood();tick()}
 }
 assert(bad,'no wrong word appeared');
 bad.click();
 expectFeedback(g.host,/Wrong word/);
 for(let i=0;i<500&&!g.result;i++){catchGood();tick()}
 assert(g.result,'catch did not finish');
 assert.equal(g.result.win,true,'catch should be winnable: '+JSON.stringify(g.result));
 return {result:g.result,metric:goal};
}
report.push('en-word-catch: catch rule-matching words to reach the goal; wrong word costs a life; goal 4→12');

const solvers={'en-abc':playABC,'en-word-builder':playBuilder,'en-picture-match':playPictures,'en-spelling-bee':playSpelling,
 'en-sentence-puzzle':playSentence,'en-listening':playListening,'en-alphabet-tracing':playTracing,
 'en-vocab-memory':playMemory,'en-reading':playReading,'en-word-catch':playCatch};
assert.deepEqual([...E.MODES],Object.keys(solvers),'MODES must list exactly the ten English games in order');

let plays=0;
for(const mode of E.MODES){
 const metrics={};
 for(let level=1;level<=10;level++){
  const {result,metric}=solvers[mode](level);
  assert.equal(result.win,true,mode+' level '+level+' should be won');
  assert.equal(result.type,mode);
  metrics[level]=metric;
  plays++;
 }
 // Difficulty must grow from level 1 to level 10 (spelling uses retries: tolerant at 1, strict at 10).
 if(mode==='en-spelling-bee')assert(metrics[1]>metrics[10],'spelling retries must shrink');
 else assert(metrics[10]>metrics[1],mode+' must get harder: level 1='+metrics[1]+', level 10='+metrics[10]);
 // Restart: mounting the same game again starts a fresh board with no result carried over.
 const again=mount(mode,1);
 assert.equal(again.result,null,mode+' restart must not carry a result');
 assert(again.host.descendants().length>0,mode+' restart must render a board');
 const meta=E.META[mode];
 assert(meta&&meta.nameEn&&meta.nameNe&&meta.gameEn&&meta.gameNe&&meta.scene,'META missing for '+mode);
}
// Keyboard: Enter on every bound element must not throw.
const spell=mount('en-spelling-bee',1);
assert.doesNotThrow(()=>nodes(spell.host).filter(n=>n.events.keydown).forEach(n=>n.key('Enter')));
assert.equal(E.MODES.length,10);
console.log('PASS: 10 English games × levels 1–10 ('+plays+' wins) through their controls:\n  '+report.join('\n  '));
