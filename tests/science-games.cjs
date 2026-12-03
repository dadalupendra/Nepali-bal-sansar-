'use strict';
/* Gameplay test for the ten Science games. Each game is mounted at several levels in a DOM shim,
   played through its real controls (buttons, keypad, dial, park grid), and must reach a win.
   Each game also gets one wrong action that must produce visible feedback, and a fresh mount
   must start clean. Timers are run manually. */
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
}

let timeouts=[],intervals=[];
const document={createElement:tag=>new Elem(tag),addEventListener(){},removeEventListener(){}};
const sandbox={window:{addEventListener(){},removeEventListener(){}},document,
 setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:fn=>{intervals.push(fn);return intervals.length},clearInterval(){},
 Date,Math,Number,String,Set,Array};
vm.createContext(sandbox);
for(const file of ['game-kit.js','science-games.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const S=sandbox.window.BalScienceGames;
assert(S,'science games not loaded');

const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const nodes=host=>host.descendants();
const buttons=host=>nodes(host).filter(n=>n.tagName==='BUTTON');
const findText=(host,re)=>{const n=nodes(host).find(x=>typeof x.textContent==='string'&&re.test(x.textContent));assert(n,'text not found: '+re);return n};
const statusText=host=>{const s=nodes(host).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};
const press=(host,label)=>{const b=buttons(host).find(n=>n.textContent===label&&!n.disabled);assert(b,'button not found: '+label);b.click()};
const typeAnswer=(host,value)=>{for(const ch of String(value))press(host,ch);press(host,'✓')};

let seedCounter=1;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mount(mode,level){
 timeouts=[];intervals=[];
 const host=new Elem('section');let result=null,finished=false;
 const cleanups=[];
 const rand=mulberry32(seedCounter++*7919+level);
 const mixed=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const ctx={stage:{id:mode+'-'+level,level},host,rand,mixed,tr:(ne,en)=>en,cleanups,mode,
  finish(win,score,max){if(finished)return;finished=true;result={win,score,max};cleanups.forEach(f=>f())},
  later(fn){timeouts.push(fn);return timeouts.length},
  every(fn){intervals.push(fn);return intervals.length}};
 S.run(mode,ctx);
 return {host,mode,level,get result(){return result}};
}
function play(game,roundFn,limit=200){
 for(let i=0;i<limit&&!game.result;i++){roundFn(game.host,game.level);flush()}
 assert(game.result,game.mode+' level '+game.level+' did not finish');
 return game.result;
}

/* Names and mappings the test needs (mirrors the game's content). */
const PLANET_NAMES=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
const ANIMALS=[
 {e:'🐄',en:'Cow',hab:'Land',cls:'Mammal'},{e:'🐟',en:'Fish',hab:'Water',cls:'Fish'},{e:'🐦',en:'Bird',hab:'Air',cls:'Bird'},
 {e:'🐍',en:'Snake',hab:'Land',cls:'Reptile'},{e:'🐬',en:'Dolphin',hab:'Water',cls:'Mammal'},{e:'🦅',en:'Eagle',hab:'Air',cls:'Bird'},
 {e:'🐐',en:'Goat',hab:'Land',cls:'Mammal'},{e:'🦈',en:'Shark',hab:'Water',cls:'Fish'}
];
const BIN_LABEL={Land:'🟫 Land',Water:'💧 Water',Air:'☁️ Air',Mammal:'🍼 Mammal',Bird:'🪶 Bird',Fish:'🐠 Fish',Reptile:'🦎 Reptile'};
const CLUE_ID={'The sky is clear and sunny.':'sunny','The sky is covered with clouds.':'cloudy','Water is falling from the clouds as rain.':'rainy','Strong air movement makes trees sway.':'windy','Water freezes and white flakes fall.':'snowy','Thunder, lightning and heavy rain.':'stormy'};
const WEATHER_ICON={sunny:'☀️',cloudy:'☁️',rainy:'🌧️',windy:'🌬️',snowy:'❄️',stormy:'⛈️'};
const JUNK_FOOD=['Chips','Soda','Donut'];

const SOLVERS={
 'sci-body':(g)=>{
  const chips=buttons(g.host).filter(b=>!b.attributes['aria-label']&&!b.disabled);
  for(const chip of chips){
   chip.click();
   const zones=buttons(g.host).filter(b=>(b.attributes['aria-label']||'').startsWith('Body zone')&&!b.disabled);
   for(const z of zones){z.click();if(/Correct place/.test(statusText(g.host)))break}
  }
 },
 'sci-solar':(g,lvl)=>{
  const tiles=buttons(g.host).filter(b=>!b.disabled);
  const idx=tiles.map(b=>PLANET_NAMES.findIndex(n=>b.textContent.endsWith(n)));
  const far=lvl>=7;
  [...tiles.keys()].sort((a,b)=>far?idx[b]-idx[a]:idx[a]-idx[b]).forEach(k=>tiles[k].click());
 },
 'sci-animals':(g,lvl)=>{
  const key=a=>lvl>=7?a.cls:a.hab;
  const items=buttons(g.host).filter(b=>!b.disabled&&ANIMALS.some(a=>b.textContent===a.e+' '+a.en));
  for(const item of items){
   const a=ANIMALS.find(x=>item.textContent===x.e+' '+x.en);
   if(item.disabled)continue;
   item.click();
   const bin=buttons(g.host).find(b=>!b.disabled&&b.textContent===BIN_LABEL[key(a)]);
   assert(bin,'bin missing for '+a.en);bin.click();
  }
 },
 'sci-plants':(g,lvl)=>{
  const need=['Water','Sunlight','Air','Soil'].slice(0,lvl<=3?2:lvl<=6?3:4);
  for(const name of need){const b=buttons(g.host).find(x=>!x.disabled&&x.textContent.endsWith(' '+name));if(b)b.click()}
 },
 'sci-water':(g)=>{
  for(let guard=0;guard<20&&!g.result;guard++){
   let progressed=false;
   for(const b of buttons(g.host).filter(x=>!x.disabled)){b.click();if(/Right step/.test(statusText(g.host))){progressed=true;break}}
   if(!progressed)break;
  }
 },
 'sci-weather':(g)=>{
  const clue=nodes(g.host).find(n=>CLUE_ID[n.textContent]);assert(clue,'clue missing');
  const want=WEATHER_ICON[CLUE_ID[clue.textContent]];
  const face=nodes(g.host).find(n=>n.className==='g-big-icon');
  const next=buttons(g.host).find(b=>b.attributes['aria-label']==='Next weather');
  for(let i=0;i<6&&face.textContent!==want;i++)next.click();
  assert.equal(face.textContent,want,'dial did not reach the clue weather');
  press(g.host,'✓ Check');
 },
 'sci-food':(g)=>{
  buttons(g.host).filter(b=>!b.disabled&&!JUNK_FOOD.some(j=>b.textContent.endsWith(j))).forEach(b=>{if(!b.disabled)b.click()});
 },
 'sci-living':(g)=>{
  const LIVING=['Tree','Frog','Ladybird','Flower','Fish','Bird','Mushroom'];
  buttons(g.host).filter(b=>!b.disabled&&LIVING.includes(b.attributes['aria-label'])).forEach(b=>b.click());
 },
 'sci-environment':(g)=>{
  const litter=buttons(g.host).filter(b=>!b.disabled&&/🗑️ \d+/.test(b.textContent));
  for(const cell of litter){const n=Number(cell.textContent.match(/🗑️ (\d+)/)[1]);for(let i=0;i<n;i++)cell.click()}
 },
 'sci-experiment':(g,lvl)=>{
  const target=Number(findText(g.host,/Target height: \d+/).textContent.match(/(\d+)$/)[1]);
  let sol=null;
  for(let w=0;w<=3&&!sol;w++)for(let s=0;s<=3;s++){if(2*w+s+1===target&&(lvl>=4||s===1)){sol=[w,s];break}}
  assert(sol,'no solution for target '+target);
  const plus=buttons(g.host).filter(b=>b.textContent==='+');
  for(let i=0;i<sol[0];i++)plus[0].click();
  if(lvl>=4)for(let i=0;i<sol[1];i++)plus[1].click();
  if(lvl>=7)typeAnswer(g.host,target);
  else press(g.host,buttons(g.host).find(b=>/Run experiment/.test(b.textContent))?.textContent||'');
 }
};

/* One wrong action per game; it must give visible feedback and must not finish the game. */
const WRONG={
 'sci-body':(g)=>{buttons(g.host).find(b=>(b.attributes['aria-label']||'').startsWith('Body zone')).click();assert(/Select an organ first/.test(statusText(g.host)))},
 'sci-solar':(g)=>{
  // Pick the planet that must NOT come first in this game's order.
  const t=buttons(g.host).filter(b=>!b.disabled);
  const idx=t.map(b=>PLANET_NAMES.findIndex(n=>b.textContent.endsWith(n)));
  const far=g.level>=7;
  const k=idx.indexOf(far?Math.min(...idx):Math.max(...idx));
  t[k].click();assert(/❌/.test(statusText(g.host)))
 },
 'sci-animals':(g)=>{const bin=buttons(g.host).find(b=>Object.values(BIN_LABEL).includes(b.textContent));bin.click();assert(/Select an animal first/.test(statusText(g.host)))},
 'sci-plants':(g)=>{buttons(g.host).find(b=>/Candy|Toy|Ice cream|Shoe/.test(b.textContent)).click();assert(/does not need/.test(statusText(g.host)))},
 'sci-water':(g)=>{buttons(g.host).filter(b=>!b.disabled)[0].click();const s=statusText(g.host);assert(/Right step|Not the next step/.test(s),'no feedback: '+s)},
 'sci-weather':(g)=>{
  const clue=nodes(g.host).find(n=>CLUE_ID[n.textContent]);
  const want=WEATHER_ICON[CLUE_ID[clue.textContent]];
  const face=nodes(g.host).find(n=>n.className==='g-big-icon');
  if(face.textContent===want)buttons(g.host).find(b=>b.attributes['aria-label']==='Next weather').click();
  press(g.host,'✓ Check');assert(/❌/.test(statusText(g.host)))
 },
 'sci-food':(g)=>{buttons(g.host).find(b=>JUNK_FOOD.some(j=>b.textContent.endsWith(j))).click();assert(/Junk food/.test(statusText(g.host)))},
 'sci-living':(g)=>{const nl=buttons(g.host).find(b=>!b.disabled&&!['Tree','Frog','Ladybird','Flower','Fish','Bird','Mushroom'].includes(b.attributes['aria-label']));nl.click();assert(/❌/.test(statusText(g.host)))},
 'sci-environment':(g)=>{
  const nat=buttons(g.host).find(b=>/🌳|🌸/.test(b.textContent));
  if(nat){nat.click();assert(/❌/.test(statusText(g.host)))}
  else{buttons(g.host).find(b=>!b.disabled).click();assert(statusText(g.host).length>0)}
 },
 'sci-experiment':(g)=>{
  if(g.level>=7){typeAnswer(g.host,0);assert(/does not match/.test(statusText(g.host)),'wrong prediction must be rejected')}
  else{press(g.host,buttons(g.host).find(b=>/Run experiment/.test(b.textContent)).textContent);assert(/Too short|Too tall|Target reached/.test(statusText(g.host)),'no hint')}
 }
};

const report=[];
const LEVELS=[1,4,7,10];
for(const mode of S.MODES){
 for(const level of LEVELS){
  // Wrong action first, on its own fresh mount: it must give feedback and not finish the game.
  if(level===1||level===10){
   const w=mount(mode,level);
   WRONG[mode](w);
   assert.equal(w.result,null,mode+' finished on a wrong action');
  }
  const g=mount(mode,level);
  const r=play(g,(host,lvl)=>SOLVERS[mode](g,lvl),200);
  assert.equal(r.win,true,mode+' level '+level+' should be won by the correct solution: score '+r.score+'/'+r.max);
 }
 report.push(mode);
}

/* Fresh re-mount starts clean (no state leaking from the finished game). */
{
 const a=mount('sci-body',1);play(a,(h,l)=>SOLVERS['sci-body'](a,l));
 const b=mount('sci-body',1);
 assert.equal(b.result,null,'re-mount must start unfinished');
 assert(buttons(b.host).length>0,'re-mount must render controls');
}

/* Timer: plants at level 7 is lost when time runs out. */
{
 const g=mount('sci-plants',7);
 for(let i=0;i<60&&!g.result;i++){intervals.forEach(fn=>fn());flush()}
 assert.equal(g.result&&g.result.win,false,'plant timer must end the game');
}

console.log('PASS: 10 Science games played through their controls at levels '+LEVELS.join(', ')+':\n  '+report.join('\n  ')+
 '\n  wrong-action feedback and fresh re-mount checked; timed plant loss checked.');
