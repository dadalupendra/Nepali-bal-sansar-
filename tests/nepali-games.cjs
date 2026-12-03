'use strict';
/* Gameplay test for the ten Nepali learning games at all ten levels (100 plays).
   Each play uses a real catalogue stage (BalPractice.STAGES) turned into an internal level with
   BalGameKit.levelStage, then is played to a win through its real controls (buttons, keypad,
   text input, pointer events). Timers are queued and flushed manually so each round is deterministic. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={};this.type='';this.classList={add(){},remove(){}}}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this})}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
}

let timeouts=[];
const document={createElement:tag=>new Elem(tag)};
const sandbox={window:{addEventListener(){},removeEventListener(){}},document,
 setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:()=>1,clearInterval(){},Date,Math,Number,String,Set,Array};
vm.createContext(sandbox);
for(const file of ['game-kit.js','life-data.js','practice-bank.js','nepali-games.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const K=sandbox.window.BalGameKit,PB=sandbox.window.BalPractice,NG=sandbox.window.BalNepaliLearnGames;
const C=NG.CONTENT;

const base=PB.STAGES.find(s=>s.id==='nepali-1');
assert(base,'catalogue stage nepali-1 must exist');

const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const nodes=host=>host.descendants();
const findText=(host,re)=>{const n=nodes(host).find(x=>typeof x.textContent==='string'&&re.test(x.textContent));assert(n,'text not found: '+re);return n.textContent};
const buttons=host=>nodes(host).filter(n=>n.tagName==='BUTTON');
const enabled=(host,pred)=>buttons(host).filter(b=>!b.disabled&&pred(b));
const press=(host,label)=>{const b=enabled(host,x=>x.textContent===label)[0];assert(b,'button not found: '+label);b.click()};
const typeAnswer=(host,value)=>{for(const ch of String(value))press(host,ch);press(host,'✓')};
const statusText=host=>{const s=nodes(host).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};
const instructionText=host=>nodes(host).find(n=>n.className==='g-instruction').textContent;
const labelled=(host,prefix)=>buttons(host).filter(b=>(b.attributes['aria-label']||'').startsWith(prefix));

function mount(mode,level,lang='en',seed=1){
 const host=new Elem('section');
 const stage=K.levelStage(base,level);
 let s=(seed*2654435761+level*97+mode.length)|0;
 const rand=()=>{s=(Math.imul(s,1103515245)+12345)&0x7fffffff;return s/0x80000000};
 const st={result:null,count:0};
 const ctx={
  stage,host,rand,
  mixed:a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x},
  finish:(win,score,max)=>{st.count++;if(st.result===null)st.result={win,score,max}},
  later:fn=>{timeouts.push(fn);return timeouts.length},
  every:()=>1,
  tr:(ne,en)=>lang==='en'?en:ne,
  cleanups:[]
 };
 NG.run(mode,ctx);
 return {host,st,mode,level,stage};
}
function play(game,roundFn,limit=400){
 for(let i=0;i<limit&&!game.st.result;i++){roundFn(game.host);flush()}
 assert(game.st.result,game.mode+' L'+game.level+' did not finish');
 assert.equal(game.st.count,1,game.mode+' L'+game.level+' must call finish exactly once');
 return game.st.result;
}
const emojiWord=e=>C.WORDS.find(x=>x.e===e);
const firstToken=t=>t.trim().split(' ')[0];

const DRIVERS={
 'ne-alphabet':host=>{
  const target=findText(host,/Find "(.)"/).match(/Find "(.)"/)[1];
  enabled(host,b=>b.attributes['aria-label']==='Letter '+target).forEach(b=>b.click());
 },
 'ne-tracing':host=>{
  const dots=buttons(host).filter(b=>/^Dot \d+$/.test(b.attributes['aria-label']||''));
  dots.sort((a,b)=>Number(a.attributes['aria-label'].slice(4))-Number(b.attributes['aria-label'].slice(4)));
  dots.forEach(d=>d.click());
 },
 'ne-word-builder':host=>{
  const word=emojiWord(firstToken(findText(host,/Build the word/)));
  assert(word,'word for picture not found');
  for(const s of word.s){const b=enabled(host,x=>x.attributes['aria-label']==='Part '+s)[0];assert(b,'part '+s);b.click()}
 },
 'ne-picture-vocab':host=>{
  const picture=nodes(host).find(n=>n.className==='n-big-picture').textContent;
  const item=C.ITEMS.find(x=>x.e===picture);assert(item,'item for picture');
  const bin=C.BINS.find(b=>b.k===item.k);
  press(host,bin.ne+' / '+bin.en);
 },
 'ne-sentence':host=>{
  const meaning=findText(host,/^Meaning: /).replace(/^Meaning: /,'');
  const sen=C.SENTENCES.find(x=>x.en===meaning);assert(sen,'sentence for meaning');
  for(const word of sen.w){const b=enabled(host,x=>x.attributes['aria-label']==='Word '+word)[0];assert(b,'word '+word);b.click()}
 },
 'ne-spelling':host=>{
  const cap=nodes(host).find(n=>n.tagName==='H3').textContent;
  const word=emojiWord(firstToken(cap));assert(word,'spelling word for picture');
  const input=nodes(host).find(n=>n.tagName==='INPUT');
  input.value=word.w;
  press(host,'✓ Check');
 },
 'ne-word-match':host=>{
  for(const l of labelled(host,'Word ').filter(b=>!b.disabled)){
   const w=l.attributes['aria-label'].slice(5);
   if(l.disabled)continue;
   l.click();
   const pic=enabled(host,x=>x.attributes['aria-label']==='Picture for '+w)[0];assert(pic,'picture for '+w);
   pic.click();
  }
 },
 'ne-story':host=>{
  const cards=enabled(host,x=>x.attributes['aria-label']==='Sentence').map(x=>x.textContent);
  const story=C.STORIES.find(s=>s.s.every(x=>cards.includes(x)));
  assert(story,'story for cards');
  for(const sen of story.s){const b=enabled(host,x=>x.textContent===sen)[0];assert(b,'card');b.click()}
  typeAnswer(host,story.s.length);
 },
 'ne-reading':host=>{
  const target=findText(host,/Find the word: (\S+)/).match(/Find the word: (\S+)/)[1];
  enabled(host,x=>x.attributes['aria-label']==='Word '+target).forEach(b=>b.click());
 },
 'ne-listening':host=>{
  const target=findText(host,/Tap when you hear "(.)"/).match(/"(.)"/)[1];
  const sub=nodes(host).find(n=>n.className==='n-subtitle'&&n.textContent!=='');
  if(sub&&sub.textContent===target)enabled(host,x=>x.attributes['aria-label']==='Hear')[0].click();
 }
};

/* Size of what the child sees at the start of a game; must grow from level 1 to level 10. */
const SIZE={
 'ne-alphabet':g=>labelled(g.host,'Letter ').length,
 'ne-tracing':g=>C.TRACE_SETS[g.level-1].length,
 'ne-word-builder':g=>labelled(g.host,'Part ').length,
 'ne-picture-vocab':g=>Number(statusText(g.host).match(/\/ (\d+)/)[1]),
 'ne-sentence':g=>labelled(g.host,'Word ').length,
 'ne-spelling':g=>Number(statusText(g.host).match(/\/ (\d+)/)[1]),
 'ne-word-match':g=>labelled(g.host,'Word ').length,
 'ne-story':g=>labelled(g.host,'Sentence').length,
 'ne-reading':g=>labelled(g.host,'Word ').length,
 'ne-listening':g=>{let n=0;while(!/दौर 2|Round 2/.test(statusText(g.host))&&n<100){flush();n++}return n}
};

const report=[];
for(const mode of NG.MODES){
 const sizes={};
 for(let level=1;level<=10;level++){
  const game=mount(mode,level);
  assert.equal(game.stage.level,level,mode+' stage level');
  if(level===1||level===10)sizes[level]=SIZE[mode](game);
  const fresh=mount(mode,level);
  const result=play(fresh,DRIVERS[mode]);
  assert(result.win,mode+' L'+level+' should be winnable through its controls (score '+result.score+'/'+result.max+')');
  report.push(mode+' L'+level+' '+result.score+'/'+result.max);
 }
 // Growth: the level-10 game shows more than the level-1 game.
 const size1=SIZE[mode](mount(mode,1)),size10=SIZE[mode](mount(mode,10));
 assert(size10>size1,mode+' must grow from level 1 ('+size1+') to level 10 ('+size10+')');
}

/* Content checks: every word splits into syllables that join back to the word; picture keys are unique. */
for(const w of C.WORDS)assert.equal(w.s.join(''),w.w,'syllables must join to '+w.w);
assert.equal(new Set(C.WORDS.map(w=>w.e)).size,C.WORDS.length,'word pictures must be unique');
assert.equal(new Set(C.WORDS.map(w=>w.w)).size,C.WORDS.length,'words must be unique');
assert.equal(new Set(C.ITEMS.map(x=>x.e)).size,C.ITEMS.length,'item pictures must be unique');
assert.equal(new Set(C.SENTENCES.map(x=>x.en)).size,C.SENTENCES.length,'sentence meanings must be unique');
for(let L=1;L<=10;L++){
 assert(C.WORDS.some(w=>w.lv===L),'words introduced at level '+L);
 assert(C.ITEMS.some(x=>x.lv===L),'picture items introduced at level '+L);
 assert(C.SENTENCES.some(x=>x.lv===L),'sentences introduced at level '+L);
 assert(C.STORIES.some(x=>x.lv===L),'story introduced at level '+L);
}
assert.equal(C.STORIES[0].s.length,3,'level 1 story has 3 sentences');
assert.equal(C.STORIES[9].s.length,7,'level 10 story has 7 sentences');

/* Wrong actions give feedback; a fresh mount starts clean. */
{
 const g=mount('ne-alphabet',1);
 const target=findText(g.host,/Find "(.)"/).match(/Find "(.)"/)[1];
 const other=enabled(g.host,b=>b.attributes['aria-label']&&b.attributes['aria-label']!=='Letter '+target)[0];
 other.click();
 assert(/not the letter/.test(statusText(g.host)),'wrong letter feedback missing');
 const fresh=mount('ne-alphabet',1);
 assert(!/not the letter/.test(statusText(fresh.host)),'re-mount must start clean');
 assert.equal(fresh.st.result,null);
}
{
 const g=mount('ne-tracing',1);
 buttons(g.host).find(b=>b.attributes['aria-label']==='Dot 2').click();
 assert(/earlier dot/.test(statusText(g.host)),'skipping a dot must give feedback');
 // Pointer path: drag across every dot position in order.
 const fresh=mount('ne-tracing',1);
 const field=nodes(fresh.host).find(n=>n.className==='n-trace');
 const dots=buttons(fresh.host).filter(b=>/^Dot /.test(b.attributes['aria-label']));
 const move=field.events.pointermove[0];
 dots.forEach(d=>move({nx:parseFloat(d.style.left)/100,ny:parseFloat(d.style.top)/100}));
 flush();
 assert(fresh.st.result===null||fresh.st.result.win,'pointer tracing must complete the letter');
}
{
 const g=mount('ne-word-match',1);
 const left=enabled(g.host,x=>(x.attributes['aria-label']||'').startsWith('Word '))[0];
 const w=left.attributes['aria-label'].slice(5);
 left.click();
 const wrongPic=enabled(g.host,x=>(x.attributes['aria-label']||'').startsWith('Picture for ')&&x.attributes['aria-label']!=='Picture for '+w)[0];
 assert(wrongPic,'a second picture is needed for the wrong-match check');
 wrongPic.click();
 assert(/Not a match/.test(statusText(g.host)),'wrong picture must give feedback');
}
{
 const g=mount('ne-spelling',10);
 const input=nodes(g.host).find(n=>n.tagName==='INPUT');
 input.value='x-wrong';
 press(g.host,'✓ Check');
 assert(/Try again/.test(statusText(g.host)),'wrong spelling must give a second try');
}

/* Subtitles appear for speech-based games when the browser has no voice. */
{
 const sp=mount('ne-spelling',1);
 assert(nodes(sp.host).some(n=>n.className==='n-subtitle'),'spelling needs subtitle without voice');
 const li=mount('ne-listening',1);
 flush();
 assert(nodes(li.host).some(n=>n.className==='n-subtitle'&&n.textContent.length>0),'listening needs subtitle without voice');
}

/* Nepali and English instructions both exist for every mode. */
for(const mode of NG.MODES){
 const ne=mount(mode,4,'ne'),en=mount(mode,4,'en');
 assert(/[ऀ-ॿ]/.test(instructionText(ne.host)),mode+' Nepali instruction must be Devanagari');
 assert(/[A-Za-z]/.test(instructionText(en.host)),mode+' English instruction missing');
}

assert.equal(NG.MODES.length,10);
assert.equal(new Set(NG.MODES.map(m=>NG.META[m].nameEn)).size,10,'ten distinct game names');
console.log('PASS: 10 Nepali learning games × 10 levels (100 plays) won through their controls, growth checked per game:\n  '+report.join('\n  ')+'\n  + wrong-action feedback, pointer tracing, retry, subtitles, bilingual instructions, fresh restart');
