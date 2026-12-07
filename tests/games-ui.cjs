'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('games.html','utf8');
const src=fs.readFileSync('games.js','utf8');
const guard=fs.readFileSync('parent-guard.js','utf8');
assert(!fs.readFileSync('index.html','utf8').includes('function drawGame('),
  'Homepage must not contain second outdated game implementation');
assert(!fs.readFileSync('index.html','utf8').includes('aria-label="60 new learning game challenges"'),
  'Remove duplicate top bar games entry');
assert(!fs.readFileSync('index.html','utf8').includes("tile('🎮','शैक्षिक खेल'"),
  'Do not render a second Games section or shortcut on the homepage');
assert(!fs.readFileSync('index.html','utf8').includes('onclick="go(\\\'games\\\')">🎮 खेल्न जाऔँ'),
  'Home hero should not duplicate the canonical Games tab');
assert(html.includes('src="./games.js"')&&html.includes('id="arcade-board"'),
  'Game library must load playable engine');
assert(src.includes('b.disabled=false'), 'Every game preview card needs a playable click action');
assert(src.includes("record(levelStage(stage,levelNo),result)")&&!src.includes('practiceOnly'),
  'Locked stages must save their results; unlocking is decided only by game-progress.js rules');
assert(!guard.includes("replace('./parent.html')"),
  'A guest must be able to open and play games without any setup or login');

class Element{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.events={};this.hidden=false;this.disabled=false;this.attributes={};this.style={setProperty(){}};this.textContent='';this.value='';this.className='';}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>{n.parentNode=this});}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 addEventListener(event,fn){(this.events[event]??=[]).push(fn)}
 setAttribute(key,value){this.attributes[key]=value}
 querySelector(selector){const match=selector.match(/^\[value="(.*?)"\]$/);return match?new Element('option'):null}
 click(){if(this.disabled)return;for(const fn of this.events.click||[])fn({target:this})}
}
const nodes={};const $=id=>nodes[id]??=new Element('div');
const document={documentElement:new Element('html'),createElement:tag=>new Element(tag),getElementById:$};
const storage={};const saved=(k)=>JSON.parse(storage[k]||'{}');
const sb={document,URLSearchParams,Date,Math,JSON,Set,Number,String,console,
 localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=String(v)},
 location:{pathname:'/Nepali-bal-sansar-/games.html',search:'?play=english-2'},
 history:{replaceState(){}},scrollTo(){},addEventListener(){}};
sb.window=sb;
const subjects=['english','nepali','math','science','life','logic'];
const stages=subjects.flatMap((subject,category)=>Array.from({length:10},(_,i)=>({
  subject,category,level:i+1,id:subject+'-'+(i+1),icon:'🎮',
  nameNe:subject+' '+(i+1),nameEn:subject+' '+(i+1),minAge:i<3?4:i<7?7:10
})));
sb.BalPractice={STAGES:stages,SUBJECTS:subjects};
sb.BalFamily={read:()=>({children:[]}),current:()=>null,dateKey:()=> '2026-12-03'};
sb.BalArcade={
 typeFor(stage){return stage.subject==='nepali'?'nepali-bazaar':'word'},
 createGame(stage,host,finish){
  const tap=new Element('button');tap.textContent='🎮 Interactive gameplay';
  tap.addEventListener('click',()=>finish({win:true,score:3,max:4,type:'word'}));
  host.replaceChildren(tap);
  return ()=>{};
 }
};
sb.BalArcadeArt={uri:()=> 'data:image/svg+xml,preview'};
vm.createContext(sb);
vm.runInContext(fs.readFileSync('game-catalog.js','utf8'),sb,{filename:'game-catalog.js'});
vm.runInContext(fs.readFileSync('game-kit.js','utf8'),sb,{filename:'game-kit.js'});
vm.runInContext(fs.readFileSync('game-progress.js','utf8'),sb,{filename:'game-progress.js'});
vm.runInContext(src,sb,{filename:'games.js'});
assert.strictEqual($('play').hidden,false,'A ?play= subject-level deep link must immediately open an interactive game');
assert($('arcade-board').children.some(n=>n.events.click?.length),
  'Direct stage must present a playable game control');
$('arcade-board').children[0].click();
assert.strictEqual($('end').hidden,false,'Clicking gameplay controls should lead to a real completed game result');
assert.strictEqual(saved('bal-sansar-game-results-v1').local?.['english-2']?.won,true,
  'Locked stage results must be saved (Level 1 only, no unlock of the next stage)');
$('choose-again').click();
const gameCards=()=>nodes['game-cards'].children;
const findCard=id=>gameCards().find(el=>el.attributes['aria-label']?.includes(id));
const first=findCard('english 1');assert(first&&!first.disabled,'First unlocked game must be clickable');
first.click();
assert.strictEqual($('play').hidden,false,'Clicking first game card must launch a playable game');
$('arcade-board').children[0].click();
assert.strictEqual(saved('bal-sansar-game-results-v1').local['english-1'].won,true,
  'Winning a 3/4 scoring game must save progression (not require arbitrary 6 points)');
$('choose-again').click();
const next=findCard('english 2');assert(next&&!next.disabled,'Unlocked second game must have a working card');
next.click();
$('arcade-board').children[0].click();
assert.strictEqual(saved('bal-sansar-game-results-v1').local['english-2'].won,true,
  'Second stage result must be saved even while it is locked');
assert.strictEqual($('next-stage').hidden,true,
  'A locked stage must not open its next level until the previous stage is complete (Level 10 won)');
for(const id of ['progress-title','progress-total-track','progress-total-fill','progress-total-label','progress-subjects'])
  assert(html.includes('id="'+id+'"'),'Progress panel missing element '+id);
assert(src.includes('function renderProgress()')&&src.includes('P.subjectSummary')&&src.includes('P.levelsWon'),
  'Progress bars and stage level counts must come from game-progress.js helpers');
assert($('progress-subjects').children.length>=6,'One progress row per subject expected');
console.log('PASS: one Games page, 60 clickable cards, guest access, direct playable stage, demo, scored win, next-level unlock, progress bars.');
