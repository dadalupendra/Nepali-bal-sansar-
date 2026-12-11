'use strict';
/* Gameplay test for the three Himalaya English games (ages 4–6) at levels 1 and 10.
   Each game is mounted through BalGameKit.levelStage, played to a win through its real balloon buttons
   (the test reads the prompt on screen, as a child would), checked for wrong-tap feedback, and checked
   to finish. Timers are flushed manually for determinism. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={}}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this})}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
}
let timeouts=[],intervals=[];
const document={createElement:tag=>new Elem(tag)};
const win={addEventListener(){},removeEventListener(){}};
const sandbox={window:win,document,setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:fn=>{intervals.push(fn);return intervals.length},clearInterval(){},Date,Math,Number,String,Set,Array,Object};
vm.createContext(sandbox);
for(const file of ['game-kit.js','english-himalaya-games.js'])vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const K=win.BalGameKit,H=win.BalEnglishHimalayaGames;
const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const nodes=h=>h.descendants();
const buttons=h=>nodes(h).filter(n=>n.tagName==='BUTTON');
const statusText=h=>{const s=nodes(h).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};
const subtitle=h=>{const s=nodes(h).find(n=>typeof n.textContent==='string'&&/(Find this word|Rhymes with|Starts with):/.test(n.textContent));assert(s,'prompt missing');return s.textContent};
const balloons=h=>buttons(h).filter(b=>!b.disabled&&/^🎈 |^🐃|^[^ ]+ \S+$/.test(b.textContent)&&b.className.includes('e-pic-sound'));

/* Mount one game at one internal level, as the catalogue does. */
function mount(mode,level){
 const host=new Elem('section');let result=null;
 const stage=K.levelStage({id:mode,level:1},level);
 let s=0;for(const ch of mode+'|'+level)s=(s*31+ch.charCodeAt(0))>>>0;
 const rand=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x80000000};
 const mixed=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const cleanups=[];let finished=false;
 const finish=(win,score,max)=>{if(finished)return;finished=true;result={win:Boolean(win),score,max,type:mode}};
 const ctx={stage,host,rand,mixed,finish,cleanups,later:fn=>{timeouts.push(fn);return timeouts.length},every:fn=>{intervals.push(fn);return intervals.length},tr:(ne,en)=>en};
 H.run(mode,ctx);
 return {host,get result(){return result}};
}
function play(game,solve,limit=200){
 for(let i=0;i<limit&&!game.result;i++){solve(game.host);flush()}
 assert(game.result,'game did not finish');
 return game.result;
}
/* Pick the one balloon whose word is the answer; the word is the second token of the label ("🐃 yak", "🎈 cat"). */
const wordOf=b=>b.textContent.replace('🎈 ','').split(' ').pop();
const pressWord=(h,w)=>{const b=balloons(h).find(x=>wordOf(x)===w);assert(b,'no balloon for '+w);b.click()};

/* 1. Yeti Sound Safari: the status line names the letter; tap the animal that starts with it. */
function solveSounds(h){
 const L=subtitle(h).match(/Starts with: (\w)/);assert(L,'letter missing: '+subtitle(h));
 const target=H.ANIMALS.find(a=>a.w[0]===L[1]);
 const correct=balloons(h).find(b=>wordOf(b)[0]===L[1]);
 assert(correct,'no animal starts with '+L[1]);
 correct.click();
}
/* 2. Rhyming Balloons: tap every balloon that rhymes with the clue word. */
function solveRhyme(h){
 const target=subtitle(h).replace('Rhymes with: ','').trim();
 const family=H.RHYMES.find(f=>f.words.includes(target));
 assert(family,'no rhyme family for '+target);
 const hit=balloons(h).find(b=>family.words.includes(wordOf(b))&&wordOf(b)!==target);
 assert(hit,'no rhyme left for '+target);
 hit.click();
}
/* 3. Sight Word Pop: the prompt names the word; pop the balloon with that word. */
function solveSight(h){
 const target=subtitle(h).replace('Find this word: ','').trim();
 pressWord(h,target);
}

const solvers={'en-himal-sounds':solveSounds,'en-himal-rhyme':solveRhyme,'en-himal-sight':solveSight};
const report=[];
for(const mode of H.MODES){
 for(const level of [1,10]){
  const game=mount(mode,level);
  const solve=solvers[mode];
  // A wrong balloon must give feedback and not finish the game (sight/rhyme: a non-matching balloon; sounds: a non-matching animal).
  const wrong=balloons(game.host).find(b=>{
   if(mode==='en-himal-sounds'){const L=subtitle(game.host).match(/Starts with: (\w)/)[1];return wordOf(b)[0]!==L}
   if(mode==='en-himal-rhyme'){const t=subtitle(game.host).replace('Rhymes with: ','').trim();const f=H.RHYMES.find(x=>x.words.includes(t));return !f.words.includes(wordOf(b))}
   const t=subtitle(game.host).replace('Find this word: ','').trim();return wordOf(b)!==t;
  });
  assert(wrong,'no wrong balloon to test '+mode);
  wrong.click();
  assert(/Try again/.test(statusText(game.host)),mode+' L'+level+': no wrong-tap feedback');
  const r=play(game,solve);
  assert(r.win,mode+' L'+level+' did not win: '+JSON.stringify(r));
  assert.equal(r.max,3,'three rounds expected');
  report.push(mode+' L'+level+': win '+r.score+'/'+r.max);
 }
}
// Every Himalaya game must be in the catalogue as a standalone stage with its own mechanic.
for(const mode of H.MODES)assert(H.META[mode]&&H.META[mode].nameEn,'missing META for '+mode);
console.log('PASS: three Himalaya English games win at levels 1 and 10; wrong taps give feedback.\n'+report.join('\n'));
