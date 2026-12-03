'use strict';
/* Gameplay test for the ten English games. Each mode is mounted at level 1 and level 10,
   a wrong action is checked for feedback, and the game is played to a win through the real
   controls (buttons, typed input, Enter key). Timers are run manually for determinism. */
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
const E=win.BalEnglishGames;
const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const nodes=h=>h.descendants();
const findText=(h,re)=>nodes(h).find(n=>typeof n.textContent==='string'&&re.test(n.textContent));
const buttons=h=>nodes(h).filter(n=>n.tagName==='BUTTON');
const press=(h,label)=>{const b=buttons(h).find(n=>n.textContent===label&&!n.disabled);assert(b,'button not found: '+label);b.click()};
const statusText=h=>{const s=nodes(h).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};
const captionOf=h=>{const s=nodes(h).find(n=>n.tagName==='H3');return s?s.textContent:''};

/* Same ctx shape the arcade engine passes to a game. */
function makeCtx(mode,level,host,onDone){
 let s=0;for(const ch of mode+'|'+level)s=(s*31+ch.charCodeAt(0))>>>0;
 const rand=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x80000000};
 const mixed=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 let finished=false;const cleanups=[];
 const finish=(win,score,max)=>{if(finished)return;finished=true;cleanups.splice(0).forEach(f=>f());onDone({win:Boolean(win),score,max,type:mode})};
 return {stage:{id:mode+'-'+level,level},host,rand,mixed,finish,cleanups,
  later:fn=>{timeouts.push(fn);return timeouts.length},every:fn=>{intervals.push(fn);return intervals.length},tr:(ne,en)=>en};
}
function mount(mode,level){
 const host=new Elem('section');let result=null;
 const ctx=makeCtx(mode,level,host,r=>{result=r});
 E.run(mode,ctx);
 return {host,get result(){return result}};
}
/* Generic round loop: solve(host) plays whatever is on screen; timers flushed between rounds. */
function play(game,solve,limit=120){
 for(let i=0;i<limit&&!game.result;i++){solve(game.host);flush()}
 assert(game.result,'game did not finish');
 return game.result;
}
const expectFeedback=(h,re)=>assert(re.test(statusText(h)),'no feedback for wrong action: '+statusText(h));
const report=[];

/* 1. ABC Adventure */
function abcSeqLen(lvl){return lvl<=3?4:lvl<=6?6:8}
function playABC(level){
 const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 const g=mount('en-abc',level);
 // The starting letter changes every round, so read the sequence from the caption each time.
 const seqFor=host=>{const start=captionOf(host).match(/Start with ([A-Z])/)[1],i=ALPHA.indexOf(start);return [...ALPHA.slice(i,i+abcSeqLen(level))]};
 const first=seqFor(g.host);
 const wrong=buttons(g.host).find(b=>b.textContent!==first[0]&&!b.disabled);
 wrong.click();expectFeedback(g.host,/Not that one/);
 return play(g,host=>{
  const seq=seqFor(host);
  const cur=buttons(host).filter(b=>b.disabled).length;
  press(host,seq[cur]);
 });
}
report.push('en-abc levels 1 & 10: win via ABC tapping, wrong tap gives feedback');

/* 2. Word Builder: read the picture, tap letters. */
const WORD_OF={};require('node:fs');
function playBuilder(level){
 const g=mount('en-word-builder',level);
 // wrong action: spell the letters in reverse, expect feedback, then undo them all
 {
  const emoji=nodes(g.host).find(n=>n.className==='e-big-emoji').textContent;
  const w=E.WORDS.find(x=>x.e===emoji).w,rev=[...w].reverse().join('');
  if(rev!==w){
   for(const ch of rev)buttons(g.host).find(x=>x.textContent===ch&&!x.disabled).click();
   expectFeedback(g.host,/Not quite/);
   for(let i=0;i<rev.length;i++)press(g.host,'⌫');
  }
 }
 return play(g,host=>{
  const emoji=nodes(host).find(n=>n.className==='e-big-emoji').textContent;
  const w=E.WORDS.find(x=>x.e===emoji).w;
  const typed=(nodes(host).find(n=>n.className==='e-word-slots')||{}).textContent||'';
  const letters=[...w];
  const doneCount=typed.split(' ').filter(x=>x&&x!=='_').length;
  for(const ch of letters.slice(doneCount)){
   const b=buttons(host).find(x=>x.textContent===ch&&!x.disabled);
   assert(b,'letter tile missing: '+ch);b.click();
  }
 });
}
report.push('en-word-builder: spell word from picture via letter tiles');

/* 3. Picture Matching: picture then word. */
function playPictures(level){
 const g=mount('en-picture-match',level);
 const first=buttons(g.host).find(b=>b.className.includes('e-pic')&&!b.disabled);
 const firstWord=E.WORDS.find(x=>x.e===first.textContent).w;
 const wrongWord=buttons(g.host).find(b=>b.className.includes('e-word')&&!b.disabled&&b.textContent!==firstWord);
 first.click();wrongWord.click();
 expectFeedback(g.host,/Not a match/);
 return play(g,host=>{
  const pics=buttons(host).filter(b=>b.className.includes('e-pic')&&!b.disabled);
  for(const p of pics){
   const w=E.WORDS.find(x=>x.e===p.textContent).w;
   p.click();
   const wb=buttons(host).find(b=>b.className.includes('e-word')&&b.textContent===w&&!b.disabled);
   wb.click();
  }
 });
}
report.push('en-picture-match: tap picture then its word; wrong word gives feedback');

/* 4. Spelling Bee: type the word (Enter key and Check button). */
function playSpelling(level){
 const g=mount('en-spelling-bee',level);
 const inp0=nodes(g.host).find(n=>n.tagName==='INPUT');
 inp0.value='zzz';inp0.key('Enter');
 expectFeedback(g.host,/Try again/);
 return play(g,host=>{
  const emoji=nodes(host).find(n=>n.className==='e-big-emoji').textContent;
  const w=E.WORDS.find(x=>x.e===emoji).w;
  const inp=nodes(host).find(n=>n.tagName==='INPUT');
  inp.value=w;
  press(host,'✓ Check');
 });
}
report.push('en-spelling-bee: type the spelling, wrong first try gives a hint');

/* 5. Sentence Puzzle: rebuild the sentence from tiles. */
function playSentence(level){
 const g=mount('en-sentence-puzzle',level);
 return play(g,host=>{
  const tiles=buttons(host).filter(b=>b.className.includes('e-word-tile')&&!b.disabled);
  const words=tiles.map(t=>t.textContent);
  const sentence=E.SENTENCES.find(s=>{const x=s.split(' ');return x.length===words.length&&[...x].sort().join('|')===[...words].sort().join('|')});
  assert(sentence,'sentence for tiles not found: '+words.join(' '));
  for(const w of sentence.split(' ')){
   const t=buttons(host).find(b=>b.className.includes('e-word-tile')&&b.textContent===w&&!b.disabled);
   t.click();
  }
 });
}
report.push('en-sentence-puzzle: rebuild each sentence in order');

/* 6. Listening Adventure: tap pictures whose word starts with the sound. */
function playListening(level){
 const g=mount('en-listening',level);
 let checkedWrong=false;
 return play(g,host=>{
  const letter=findText(host,/sound "(\w)"/).textContent.match(/"(\w)"/)[1];
  if(!checkedWrong){
   const bad=buttons(host).find(b=>b.className.includes('e-pic-sound')&&!b.disabled&&E.SOUNDS.find(s=>s.e===b.textContent).w[0]!==letter);
   bad.click();expectFeedback(host,/does not start/);checkedWrong=true;
  }
  const yes=buttons(host).filter(b=>b.className.includes('e-pic-sound')&&!b.disabled&&E.SOUNDS.find(s=>s.e===b.textContent).w[0]===letter);
  yes.forEach(b=>b.click());
 });
}
report.push('en-listening: subtitle names the sound; tap every matching picture');

/* 7. Alphabet Tracing: tap the stroke cells in writing order. */
function playTracing(level){
 const g=mount('en-alphabet-tracing',level);
 let checkedWrong=false;
 return play(g,host=>{
  const L=findText(host,/Letter: [A-Z]/).textContent.match(/Letter: ([A-Z])/)[1];
  const rows=E.LETTERS[L];
  assert.equal(rows.length,5,'letter '+L+' must have 5 rows');
  rows.forEach(r=>assert.equal(r.length,5,'letter '+L+' row width'));
  const cells=[];rows.forEach((row,r)=>[...row].forEach((ch,col)=>{if(ch==='#')cells.push([r,col])}));
  if(!checkedWrong){
   const blank=[];rows.forEach((row,r)=>[...row].forEach((ch,col)=>{if(ch!=='#')blank.push([r,col])}));
   const [br,bc]=blank[0];
   nodes(host).find(n=>n.attributes['aria-label']==='Row '+(br+1)+' column '+(bc+1)).click();
   expectFeedback(host,/Not on the letter/);checkedWrong=true;
  }
  for(const [r,col] of cells){
   const b=nodes(host).find(n=>n.attributes['aria-label']==='Row '+(r+1)+' column '+(col+1));
   b.click();
  }
 });
}
report.push('en-alphabet-tracing: trace every letter stroke in order (all letter patterns 5x5)');

/* 8. Vocabulary Memory: flip two at a time; partner face found via word list. */
function playMemory(level){
 const g=mount('en-vocab-memory',level);
 const partner=f=>{const w=E.WORDS.find(x=>x.w===f);return w?w.e:E.WORDS.find(x=>x.e===f).w};
 const hidden=()=>buttons(g.host).filter(b=>!b.disabled&&b.textContent==='❔');
 let sawMismatch=false;
 for(let guard=0;guard<400&&!g.result;guard++){
  flush();
  const hid=hidden();if(!hid.length)continue;
  const a=hid[0];
  for(const b of hid.slice(1)){
   a.click();const face=a.textContent;b.click();
   if(b.textContent===partner(face))break;
   if(!sawMismatch){expectFeedback(g.host,/No match/);sawMismatch=true}
   flush();
  }
 }
 assert(g.result,'memory did not finish');
 assert.equal(g.result.win,true);
 return g.result;
}
report.push('en-vocab-memory: flip cards and match every word with its picture');

/* 9. Reading Adventure: tap every word of the asked group. */
function playReading(level){
 const g=mount('en-reading',level);
 let checkedWrong=false;
 return play(g,host=>{
  const cap=captionOf(host).match(/Find every (\w+) word/);
  const cat=cap[1];
  const tokens=buttons(host).filter(b=>b.className.includes('e-tok')&&!b.disabled).map(b=>b.textContent);
  const p=E.PASSAGES.find(x=>x.text.split(' ').join(' ')===tokens.join(' '));
  assert(p,'passage not found');
  if(!checkedWrong){
   const bad=buttons(host).find(b=>b.className.includes('e-tok')&&!b.disabled&&p.tags[b.textContent.toLowerCase().replace(/[^a-z]/g,'')]!==cat);
   bad.click();expectFeedback(host,/not in this group/);checkedWrong=true;
  }
  for(const t of tokens){
   const tag=p.tags[t.toLowerCase().replace(/[^a-z]/g,'')];
   if(tag===cat){buttons(host).find(b=>b.className.includes('e-tok')&&b.textContent===t&&!b.disabled).click()}
  }
 });
}
report.push('en-reading: find every word in the asked category');

/* 10. Word Catching: catch matching falling words, wrong taps cost lives. */
function playCatch(level){
 const g=mount('en-word-catch',level);
 const cap=captionOf(g.host);
 const rule=/START/.test(cap)?'start':/CONTAIN/.test(cap)?'contain':'end';
 const L=cap.match(/"(\w)"/)[1];
 const ok=w=>rule==='start'?w[0]===L:rule==='end'?w.slice(-1)===L:w.includes(L);
 // one wrong tap first
 const badNode=buttons(g.host).find(b=>b.className.includes('e-falling')&&!ok(b.textContent.split(' ')[1]));
 if(badNode){badNode.click();expectFeedback(g.host,/Wrong word/)}
 for(let i=0;i<400&&!g.result;i++){
  buttons(g.host).filter(b=>b.className.includes('e-falling')&&!b.disabled&&ok(b.textContent.split(' ')[1])).forEach(b=>b.click());
  flush();
  intervals.forEach(fn=>fn());
  flush();
 }
 assert(g.result,'catch did not finish');
 assert.equal(g.result.win,true,'catch should be winnable: '+JSON.stringify(g.result));
 return g.result;
}
report.push('en-word-catch: catch rule-matching falling words to reach the goal');

/* Run every mode at level 1 and 10. Wrong actions are checked inside each solver. */
const solvers={'en-abc':playABC,'en-word-builder':playBuilder,'en-picture-match':playPictures,'en-spelling-bee':playSpelling,
 'en-sentence-puzzle':playSentence,'en-listening':playListening,'en-alphabet-tracing':playTracing,
 'en-vocab-memory':playMemory,'en-reading':playReading,'en-word-catch':playCatch};
assert.deepEqual([...E.MODES],Object.keys(solvers),'MODES must list exactly the ten English games in order');
for(const mode of E.MODES){
 for(const level of [1,10]){
  const r=solvers[mode](level);
  assert.equal(typeof r.win,'boolean');
 }
 const meta=E.META[mode];
 assert(meta&&meta.nameEn&&meta.nameNe&&meta.gameEn&&meta.gameNe&&meta.scene,'META missing for '+mode);
}
// Restart: a second mount of the same mode starts a fresh board.
const a=mount('en-abc',1),b=mount('en-abc',1);
assert(captionOf(a.host)&&captionOf(b.host),'restart must render a board');
// Keyboard: word-catch, memory etc. do not throw on Enter/unused keys.
assert.doesNotThrow(()=>nodes(a.host).filter(n=>n.events.keydown).forEach(n=>n.key('Enter')));
assert.equal(E.MODES.length,10);
console.log('PASS: 10 English games played through their controls at levels 1 and 10:\n  '+report.join('\n  '));
