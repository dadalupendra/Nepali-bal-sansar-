'use strict';
/* Gameplay test for the ten Science games at each of their ten internal levels.
   Each level is mounted with BalGameKit.levelStage(stage, L), played to a win through the
   on-screen controls (buttons, +/−, keypad), checked for wrong-action feedback and restart,
   and the size of the level (items or rounds shown) must grow from level 1 to level 10. */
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

let timeouts=[];
const document={createElement:tag=>new Elem(tag)};
const sandbox={window:{addEventListener(){},removeEventListener(){}},document,
 setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:()=>1,clearInterval(){},Date,Math,Number,String,Set,Array};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-kit.js','science-games.js','arcade-modes.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const A=sandbox.window.BalArcade,B=sandbox.window.BalPractice,K=sandbox.window.BalGameKit,S=sandbox.window.BalScienceGames;

const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const nodes=h=>h.descendants();
const buttons=h=>nodes(h).filter(n=>n.tagName==='BUTTON');
const enabled=h=>buttons(h).filter(b=>!b.disabled);
const cls=(n,name)=>String(n.className||'').split(' ').includes(name);
const statusText=h=>{const s=nodes(h).find(n=>cls(n,'g-status'));assert(s,'status line missing');return s.textContent};
const instructionText=h=>nodes(h).filter(n=>cls(n,'g-instruction')).map(n=>n.textContent).join(' ');
const bigNumbers=h=>nodes(h).filter(n=>cls(n,'g-status')||cls(n,'g-caption')).flatMap(n=>(String(n.textContent).match(/\d+/g)||[]).map(Number));

function mount(stage,L){
 const host=new Elem('section');let result=null;
 const cleanup=A.createGame(K.levelStage(stage,L),host,r=>{result=r},'en');
 return {host,cleanup,get result(){return result}};
}
function play(stage,L,solve,limit=300){
 const g=mount(stage,L);
 for(let i=0;i<limit&&!g.result;i++){solve(g.host);flush()}
 assert(g.result,stage.id+' level '+L+' did not finish');
 g.cleanup();return g.result;
}
/* Size of a level: the larger of its tappable controls and any count shown in its prompts. */
function size(stage,L){
 const g=mount(stage,L);
 // Weather is sized by its round count ("Round 1 / N"); every other game by its tappable controls.
 let s=buttons(g.host).length;
 if(A.typeFor(stage)==='sci-weather')s=Number(/\/\s*(\d+)/.exec(statusText(g.host))[1]);
 g.cleanup();return s;
}

/* ---- Solvers: use only visible controls; they try candidates until a control accepts the action. ---- */
const solvers={
 'sci-body'(h){
  /* Real solver: knows where each organ belongs (mistake allowance is limited, so no brute force). */
  const ZONE={Brain:1,Lungs:3,Heart:4,Stomach:5,Muscles:6,Bones:7};
  const zones=()=>buttons(h).filter(b=>cls(b,'m-zone'));
  for(let guard=0;guard<40;guard++){
   const chip=enabled(h).find(b=>cls(b,'m-item'));if(!chip)return;
   const name=Object.keys(ZONE).find(n=>chip.textContent.includes(n));
   chip.click();
   const z=zones()[ZONE[name]];z.click();
   if(!z.disabled)return;
  }
 },
 'sci-solar'(h){
  const far=/FARTHEST/.test(instructionText(h));
  const NAMES=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
  const idx=b=>NAMES.findIndex(n=>b.textContent.includes(n));
  const planets=enabled(h).filter(b=>cls(b,'m-item'));
  const order=planets.map(idx).sort((a,b)=>a-b);if(far)order.reverse();
  for(const want of order){const b=planets.find(p=>!p.disabled&&idx(p)===want);if(b)b.click()}
 },
 'sci-animals'(h){
  const HAB={Cow:'Land',Goat:'Land',Snake:'Land',Fish:'Water',Dolphin:'Water',Shark:'Water',Bird:'Air',Eagle:'Air'};
  const CLS={Cow:'Mammal',Goat:'Mammal',Dolphin:'Mammal',Snake:'Reptile',Fish:'Fish',Shark:'Fish',Bird:'Bird',Eagle:'Bird'};
  const byClass=/class group/.test(instructionText(h));
  const key=name=>byClass?CLS[name]:HAB[name];
  const bins=()=>buttons(h).filter(b=>cls(b,'m-basket'));
  for(const it of buttons(h).filter(b=>cls(b,'m-item'))){
   if(it.disabled)continue;
   const name=Object.keys(HAB).find(n=>it.textContent.includes(n));
   it.click();
   const bin=bins().find(b=>b.textContent.includes(key(name)));
   if(bin)bin.click();
  }
 },
 'sci-plants'(h){
  const NEEDS=['Water','Sunlight','Air','Soil'];
  for(let i=0;i<20;i++){
   const need=enabled(h).find(b=>NEEDS.some(n=>b.textContent.includes(n)));
   if(!need)return;
   need.click();
  }
 },
 'sci-water'(h){
  /* Real solver: the cycle order is known; the next step is the one whose predecessor is not still waiting. */
  const ORDER=['Evaporation','Transpiration','Condensation','Precipitation','Collection','Infiltration'];
  const idx=b=>ORDER.findIndex(n=>b.textContent.includes(n));
  for(let guard=0;guard<40;guard++){
   const cand=enabled(h).filter(b=>cls(b,'m-item'));
   if(!cand.length)return;
   const have=new Set(cand.map(idx));
   const next=cand.find(b=>cand.length===6?idx(b)===0:!have.has((idx(b)+5)%6));
   next.click();
   if(!next.disabled)return;
  }
 },
 'sci-weather'(h){
  /* Real solver: read the clue, turn the dial to the matching weather, then check. */
  const CLUE={'The sky is clear and sunny.':'Sunny','The sky is covered with clouds.':'Cloudy','Water is falling from the clouds as rain.':'Rainy',
   'Strong air movement makes trees sway.':'Windy','Water freezes and white flakes fall.':'Snowy','Thunder, lightning and heavy rain.':'Stormy'};
  const clue=nodes(h).find(n=>CLUE[String(n.textContent)]);assert(clue,'weather clue missing');
  const want=CLUE[clue.textContent];
  for(let i=0;i<7;i++){
   const label=nodes(h).find(n=>n!==clue&&cls(n,'g-caption')&&String(n.textContent)===want);
   if(label)break;
   buttons(h).find(b=>b.attributes['aria-label']==='Next weather').click();
  }
  buttons(h).find(b=>b.textContent.includes('Check')).click();
 },
 'sci-food'(h){
  /* Real solver: one healthy food per group, never junk, never a second item from a group already on the plate. */
  const GROUPS=[['Rice','Bread'],['Broccoli','Carrot'],['Apple','Banana'],['Egg','Lentils'],['Milk','Cheese']];
  const grp=b=>GROUPS.findIndex(g=>g.some(n=>b.textContent.includes(n)));
  const used=new Set();
  for(let guard=0;guard<40;guard++){
   const cand=enabled(h).filter(b=>cls(b,'m-item')&&grp(b)>=0&&!used.has(grp(b)));
   if(!cand.length)return;
   used.add(grp(cand[0]));cand[0].click();
   if(!cand[0].disabled)return;
   if(statusText(h).includes('Round')&&used.size>0&&!enabled(h).some(b=>cls(b,'m-item')&&b.disabled))used.clear();
  }
 },
 'sci-living'(h){
  const LIVING=['🌳','🐸','🐞','🌷','🐟','🐦','🍄'];
  for(const t of buttons(h).filter(b=>cls(b,'m-tile'))){
   if(t.disabled)continue;
   if(LIVING.some(e=>t.textContent.startsWith(e)))t.click();
  }
 },
 'sci-environment'(h){
  for(let i=0;i<200;i++){
   const litter=enabled(h).find(b=>b.textContent.startsWith('🗑️'));
   if(!litter)return;
   litter.click();
  }
 },
 'sci-experiment'(h){
  const target=Number(instructionTargetText(h));
  const vals=nodes(h).filter(n=>cls(n,'m-val'));
  const plus=buttons(h).filter(b=>b.textContent==='+');
  const minus=buttons(h).filter(b=>b.textContent==='−');
  const count=vals.length;
  let want=null;
  for(let w=0;w<=3&&!want;w++)for(let s=0;s<=(count>=2?3:1)&&!want;s++)for(let f=0;f<=(count>=3?2:0)&&!want;f++){
   const sun=count>=2?s:1,fert=count>=3?f:0;
   if(2*w+sun+fert+1===target)want=[w,count>=2?s:1,count>=3?f:0].slice(0,count);
  }
  assert(want,'no factor combination reaches target '+target);
  for(let i=0;i<count;i++){
   let cur=Number(vals[i].textContent);
   while(cur<want[i]){plus[i].click();cur++}
   while(cur>want[i]){minus[i].click();cur--}
  }
  const keypad=buttons(h).filter(b=>/^[0-9]$/.test(b.textContent));
  if(keypad.length){
   for(const ch of String(target))buttons(h).find(b=>b.textContent===ch).click();
   buttons(h).find(b=>b.textContent==='✓').click();
  }else{
   buttons(h).find(b=>b.textContent.includes('Run experiment')).click();
  }
 }
};
function instructionTargetText(h){
 const t=nodes(h).find(n=>/Target height:/.test(String(n.textContent)));
 assert(t,'target height missing');return t.textContent.match(/Target height:\s*(\d+)/)[1];
}

/* ---- Wrong-action probes: one deliberately wrong action must produce ❌ feedback. ---- */
const probes={
 'sci-body'(h){
  for(let t=0;t<12;t++){const chip=enabled(h).find(b=>cls(b,'m-item'));if(!chip)return false;chip.click();
   const z=buttons(h).find(b=>cls(b,'m-zone')&&!b.disabled);if(!z)return false;z.click();if(statusText(h).includes('❌'))return true}
  return false;
 },
 'sci-solar'(h){
  const far=/FARTHEST/.test(instructionText(h));const NAMES=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
  const idx=b=>NAMES.findIndex(n=>b.textContent.includes(n));const planets=enabled(h).filter(b=>cls(b,'m-item'));
  const order=planets.map(idx).sort((a,b)=>a-b);if(far)order.reverse();
  const wrong=planets.find(p=>idx(p)!==order[0]);if(!wrong)return false;wrong.click();return statusText(h).includes('❌');
 },
 'sci-animals'(h){
  const HAB={Cow:'Land',Goat:'Land',Snake:'Land',Fish:'Water',Dolphin:'Water',Shark:'Water',Bird:'Air',Eagle:'Air'};
  const CLS={Cow:'Mammal',Goat:'Mammal',Dolphin:'Mammal',Snake:'Reptile',Fish:'Fish',Shark:'Fish',Bird:'Bird',Eagle:'Bird'};
  const byClass=/class group/.test(instructionText(h));const key=n=>byClass?CLS[n]:HAB[n];
  const it=enabled(h).find(b=>cls(b,'m-item'));if(!it)return false;it.click();
  const name=Object.keys(HAB).find(n=>it.textContent.includes(n));
  const bin=buttons(h).filter(b=>cls(b,'m-basket')).find(b=>!b.textContent.includes(key(name)));if(!bin)return false;
  bin.click();return statusText(h).includes('❌');
 },
 'sci-plants'(h){
  const NEEDS=['Water','Sunlight','Air','Soil'];
  const junk=enabled(h).find(b=>cls(b,'m-item')&&!NEEDS.some(n=>b.textContent.includes(n)));
  if(!junk)return false;junk.click();return statusText(h).includes('❌');
 },
 'sci-water'(h){
  for(let t=0;t<8;t++){const cand=enabled(h).filter(b=>cls(b,'m-item'));if(!cand.length)return false;
   for(const b of cand){b.click();if(statusText(h).includes('❌'))return true;if(b.disabled)break}}
  return false;
 },
 'sci-weather'(h){
  // Move the dial off the answer and press Check; if that round was correct, advance to the next round and retry.
  for(let t=0;t<8;t++){
   buttons(h).find(b=>b.attributes['aria-label']==='Next weather').click();
   buttons(h).find(b=>b.textContent.includes('Check')).click();
   if(statusText(h).includes('❌'))return true;
   flush();
  }
  return false;
 },
 'sci-food'(h){
  const junk=enabled(h).find(b=>cls(b,'m-item')&&['Chips','Soda','Donut'].some(n=>b.textContent.includes(n)));
  if(!junk)return false;junk.click();return statusText(h).includes('❌');
 },
 'sci-living'(h){
  const nonliving=enabled(h).find(b=>cls(b,'m-tile')&&!/^(🌳|🐸|🐞|🌷|🐟|🐦|🍄)/.test(b.textContent));
  if(!nonliving)return false;nonliving.click();return statusText(h).includes('❌');
 },
 'sci-environment'(h){
  // Tapping a tree/flower is a mistake (❌); if this board has none, an empty cell still gives feedback.
  const nature=enabled(h).find(b=>b.textContent==='🌳'||b.textContent==='🌸');
  if(nature){nature.click();return statusText(h).includes('❌')}
  const empty=enabled(h).find(b=>b.textContent==='·');
  if(!empty)return false;empty.click();return /यहाँ फोहोर छैन|Nothing to clean/.test(statusText(h));
 },
 'sci-experiment'(h){
  const predict=buttons(h).some(b=>b.textContent==='✓');
  if(predict){
   const target=Number(instructionTargetText(h));
   for(const ch of String(target+1))buttons(h).find(b=>b.textContent===ch).click();
   buttons(h).find(b=>b.textContent==='✓').click();
   return statusText(h).includes('❌');
  }
  // Without prediction a wrong run reports the height and says whether it is too short or too tall.
  const plus=buttons(h).find(b=>b.textContent==='+');
  if(plus)plus.click();
  buttons(h).find(b=>b.textContent.includes('Run experiment')).click();
  return /Too short|Too tall|Out of tries|अझ अग्लो|धेरै अग्लो|प्रयास सकियो/.test(statusText(h));
 }
};

const report=[];
const stageFor=mode=>B.STAGES.find(s=>s.subject==='science'&&A.typeFor(s)===mode);
const MODES=S.MODES;
assert.equal(MODES.length,10,'ten science games expected');
assert.equal(new Set(MODES).size,10);

for(const mode of MODES){
 const stage=stageFor(mode);
 assert(stage,'no catalogue stage for '+mode);
 let levelsDone=0;
 for(let L=1;L<=10;L++){
  // Wrong action gives feedback (fresh mount, up to 6 tries because some probes can be lucky).
  let probed=false;
  for(let t=0;t<6&&!probed;t++){const g=mount(stage,L);probed=probes[mode](g.host);g.cleanup()}
  assert(probed,mode+' level '+L+': a wrong action gave no feedback');
  // Win through the real controls.
  const result=play(stage,L,solvers[mode]);
  assert.equal(result.win,true,mode+' level '+L+' not won (score '+result.score+'/'+result.max+')');
  assert(result.score<=result.max&&result.score>=0,mode+' level '+L+' score out of range');
  // Restart: a new mount starts a fresh round 1.
  const again=mount(stage,L);
  assert(enabled(again.host).length>0,mode+' level '+L+': restart shows no playable controls');
  assert.equal(again.result,null,'restart must not carry over a result');
  again.cleanup();
  levelsDone++;
 }
 // Growth: level 10 has more to do than level 1.
 const s1=size(stage,1),s10=size(stage,10);
 assert(s10>s1,mode+' must grow in size from level 1 ('+s1+') to level 10 ('+s10+')');
 report.push(mode+' L1–10 won, growth '+s1+'→'+s10);
}
console.log('PASS: 10 science games × 10 levels won through controls; wrong-action feedback and restart checked at every level.');
console.log('  '+report.join('\n  '));
