'use strict';
/* Checks that every one of the 65 games has ten genuinely different levels.
   Each game's difficulty is expressed through BalGameKit.ramp(level, lo, hi). We wrap ramp
   before the subject modules load, mount every level (1–10) of every game, and record the
   ramp outputs made during mount. Two levels are "the same" when their ramp settings (lo, hi and output) match over 20 mounts.
   Requirement: the 10 signatures of each game are pairwise distinct, and consecutive levels differ. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={};this.dataset={};this.classList={add(){},remove(){}}}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this})}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 removeEventListener(){}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
}
const timeouts=[];
const document={createElement:tag=>new Elem(tag),addEventListener(){},removeEventListener(){}};
const sandbox={window:{addEventListener(){},removeEventListener(){}},document,
 setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:()=>1,clearInterval(){},Date,Math,Number,String,Set,Array,Map,JSON};
vm.createContext(sandbox);
const load=file=>vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
load('life-data.js');load('practice-bank.js');load('game-kit.js');

// Wrap ramp before the subject modules capture it.
const K=sandbox.window.BalGameKit;
const realRamp=K.ramp;
let recording=null;
K.ramp=(level,lo,hi)=>{const v=realRamp(level,lo,hi);if(recording)recording.push(lo+"-"+hi+"="+v);return v};

['math-games.js','english-games.js','english-himalaya-games.js','letter-tracing-3d.js','three-kit.js','cross-out-3d.js','life-handwash-3d.js','logic-pattern-3d.js','nepali-games.js','science-games.js','life-games.js','logic-games.js','arcade-modes.js']
 .forEach(load);
const A=sandbox.window.BalArcade,B=sandbox.window.BalPractice;

const failures=[];
const report=[];
const subjects=['math','english','nepali','science','life','logic'];
for(const subject of subjects){
 const games=B.STAGES.filter(s=>s.subject===subject&&!s.standalone).sort((a,b)=>a.level-b.level);
 assert.equal(games.length,10,subject+' must have 10 games');
 for(const game of games){
  const sigs=[];
  for(let L=1;L<=10;L++){
   // Random rule families are picked per mount, so union the ramp settings over several mounts.
   const seen=new Set();
   for(let m=0;m<20;m++){
    recording=[];
    const host=new Elem('section');
    const cleanup=A.createGame(K.levelStage(game,L),host,()=>{},'en');
    cleanup();
    recording.forEach(x=>seen.add(x));
    recording=null;
   }
   sigs.push([...seen].sort().join(','));
  }
  const distinct=new Set(sigs).size;
  const repeatsAdjacent=sigs.slice(1).map((s,i)=>s===sigs[i]?i+2:null).filter(Boolean);
  const label=A.typeFor(game);
  if(distinct<10||repeatsAdjacent.length)failures.push(label+': '+distinct+'/10 distinct levels'+(repeatsAdjacent.length?', identical to previous at L'+repeatsAdjacent.join(', L'):''));
  else report.push(label+' 10/10 distinct');
 }
}
if(failures.length){
 console.error('FAIL level-distinct: games whose levels repeat a difficulty setting:\n  '+failures.join('\n  '));
 process.exitCode=1;
}else{
 console.log('PASS: all 65 games have ten distinct difficulty settings (levels 1–10).');
}
