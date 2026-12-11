'use strict';
/* Daily Life games: every mode is played to a win at every internal level 1–10 through its real
   controls (buttons, keypad-free taps, timed ticks), with one wrong action per game checked for
   feedback, a restart (fresh mount) check, and a growth check on a size number for each level. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.value='';this.parentNode=null;this.style={};this.dataset={};this.classList={add(){},remove(){}}}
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
 Date,Math,Number,String,Set,Array,Object,Error};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-kit.js','life-games.js','three-kit.js','life-handwash-3d.js','arcade-modes.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const K=sandbox.window.BalGameKit,B=sandbox.window.BalPractice,LG=sandbox.window.BalLifeGames;
assert.equal(LG.MODES.length,10,'ten Daily Life games');

const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const tick=()=>{intervals.forEach(fn=>fn())};
const nodes=host=>host.descendants();
const buttons=host=>nodes(host).filter(n=>n.tagName==='BUTTON');
const byText=(host,pred)=>buttons(host).filter(b=>!b.disabled&&pred(b.textContent));
const statusText=host=>{const s=nodes(host).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};
const anyText=(host,re)=>nodes(host).some(n=>re.test(String(n.textContent||'')));
const click=b=>{assert(b,'button not found');b.click()};

function mount(mode,L){
 const idx=LG.MODES.indexOf(mode);
 const stage=B.STAGES.find(s=>s.subject==='life'&&s.id==='life-'+(idx+1));
 assert(stage,'stage for '+mode);
 const host=new Elem('section');let result=null;
 const cleanup=sandbox.window.BalArcade.createGame(K.levelStage(stage,L),host,r=>{result=r},'en');
 return {host,get result(){return result},cleanup};
}
function play(game,round,limit=400){
 for(let i=0;i<limit&&!game.result;i++){round(game.host);flush();tick()}
 assert(game.result,'did not finish within '+limit+' steps');
 return game.result;
}

// Emoji sets used by the games' own content (test-side classification).
const HEALTHY=['🥦','🥕','🍎','🥚','🍚','🥛','🍌','🫘'];
const SUGARY=['🍩','🍬','🥤','🍫','🍟','🍭'];
const PRIVATE=['🏠','📞','🏫','🎂','📸'];
const CAR_ROUTINE_TIMES={'Wake up':'6:00','Brush teeth':'6:10','Breakfast':'6:30','Pack bag':'7:00','Go to school':'7:15','Homework':'16:00','Dinner':'19:00','Go to bed':'20:30','Lunch':'12:30','Play outside':'17:00','Take a bath':'18:00'};
const STEP_ORDER=['💧','🧼','🙌','🚰','🧻'];
const HAZARDS=['🔌','🔪','💊','🕯️','🧴'];
const NEEDED=['📘','📗','📙','🔬','🎨','⚽','💧'];
const GOOD_HABIT=['🥛','📚','🧹','🙏','🛏️'];
const SHARE_JUNK=['🧸','🎮','📺','🍭','🦖','🛏️','🪀','🚂','🧩','🪁','🎈'];
const COINS=[50,20,10,5,2,1];

/* Each solver plays one round of the given game and performs one wrong action first on level 1 or 10. */
const solvers={
 'life-teeth'(host,first){
  const zones=byText(host,t=>t.startsWith('🦷'));
  if(first){ // wrong action: tapping a tooth after it is clean
   const z=zones[0];for(let i=0;i<50&&/🟫/.test(z.textContent);i++)z.click();
   z.click();assert(/already clean|पहिल्यै सफा/.test(statusText(host)),'clean-tooth tap must give feedback');
  }
  for(const z of byText(host,t=>/🟫/.test(t)))while(/🟫/.test(z.textContent))z.click();
 },
 'life-eating'(host,first){
  const healthy=byText(host,t=>HEALTHY.some(e=>t.startsWith(e)));
  const sugary=byText(host,t=>SUGARY.some(e=>t.startsWith(e)));
  if(first&&sugary.length){sugary[0].click();assert(/sugary|चिनी/.test(statusText(host)),'sugary pick must give feedback');return}
  for(const b of byText(host,t=>HEALTHY.some(e=>t.startsWith(e))))b.click();
 },
 'life-handwash'(host,first){
  const pick=()=>{const bs=byText(host,()=>true);return bs.sort((a,b)=>STEP_ORDER.findIndex(e=>a.textContent.startsWith(e))-STEP_ORDER.findIndex(e=>b.textContent.startsWith(e)))};
  const list=pick();
  if(first&&list.length>1){
   list[list.length-1].click();assert(/Not this step yet/.test(statusText(host)),'wrong step must give feedback');
   return;
  }
  const next=pick()[0];if(next)next.click();
 },
 'life-road'(host,first){
  const step=byText(host,t=>t.startsWith('👣'))[0];assert(step,'step button');
  const cars=nodes(host).filter(n=>n.className==='life-car');
  const pos=Number((String(nodes(host).find(n=>/🧒/.test(String(n.textContent||'')))?.textContent||'').match(/Road: (\d+)/)||[])[1]||0);
  const green=anyText(host,/🟢/);
  const lane=cars[pos];const x=lane?parseFloat(lane.style.left)||0:0;
  const danger=x>35&&x<65;
  if(first&&!green){step.click();assert(/Red light|लाल|🔴/.test(statusText(host)),'red-light step must give feedback');return}
  if(!green||danger)return; // wait for the next tick instead of stepping into danger
  step.click();
 },
 'life-school'(host){
  const items=byText(host,t=>NEEDED.some(e=>t.startsWith(e))||SHARE_JUNK.some(e=>t.startsWith(e)));
  const junk=byText(host,t=>SHARE_JUNK.some(e=>t.startsWith(e)));
  if(junk.length)junk[0].click(),assert(/Not needed today/.test(statusText(host)),'junk item must give feedback');
  for(const b of byText(host,t=>NEEDED.some(e=>t.startsWith(e))))b.click();
  void items;
 },
 'life-routine'(host,first){
  const tasks=byText(host,t=>Object.keys(CAR_ROUTINE_TIMES).some(k=>t.includes(k)));
  const times=byText(host,t=>/^⏰ \d+:\d+$/.test(t));
  const task=tasks[0];assert(task,'a task button');
  const right=CAR_ROUTINE_TIMES[Object.keys(CAR_ROUTINE_TIMES).find(k=>task.textContent.includes(k))];
  const wrong=times.find(t=>t.textContent!=='⏰ '+right);
  if(first&&wrong){task.click();wrong.click();assert(/does not match/.test(statusText(host)),'wrong time must give feedback');return}
  task.click();click(byText(host,t=>t==='⏰ '+right)[0]);
 },
 'life-habits'(host,first){
  for(const b of nodes(host).filter(n=>n.tagName==='BUTTON'&&n.attributes['aria-label']&&n.attributes['aria-label'].startsWith('Tile ')&&n.textContent!=='·'&&!n.disabled)){
   if(['📺','🍭','🎮'].some(e=>b.textContent.startsWith(e))){if(first){b.click();assert(/Bad habit/.test(statusText(host)),'bad habit must give feedback')}continue}
   if(GOOD_HABIT.some(e=>b.textContent.startsWith(e)))b.click();
  }
 },
 'life-phone'(host,first){
  const items=byText(host,t=>t.length>0&&!t.includes('📤'))
   .filter(b=>b.className.includes('life-food'));
  if(first){const pub=items.find(b=>!PRIVATE.some(e=>b.textContent.startsWith(e)));pub.click();click(byText(host,()=>true).find(b=>b.attributes['aria-label']==='Send'));assert(/fine to share|सार्वजनिक/.test(statusText(host)),'sharing public info must give feedback');pub.click()}
  for(const b of items)if(PRIVATE.some(e=>b.textContent.startsWith(e))&&b.className.indexOf('life-sel')<0)b.click();
  click(buttons(host).find(b=>b.attributes['aria-label']==='Send'));
 },
 'life-home'(host,first){
  const items=nodes(host).filter(n=>n.tagName==='BUTTON'&&n.attributes['aria-label']==='Household item'&&!n.disabled);
  if(first){const safe=items.find(b=>!HAZARDS.some(e=>b.textContent.startsWith(e)));safe.click();assert(/safe|सुरक्षित/.test(statusText(host)),'safe item must give feedback')}
  for(const b of nodes(host).filter(n=>n.tagName==='BUTTON'&&n.attributes['aria-label']==='Household item'&&!n.disabled))
   if(HAZARDS.some(e=>b.textContent.startsWith(e)))b.click();
 },
 'life-shopping'(host,first){
  const change=Number(String(nodes(host).find(n=>/Change due: Rs/.test(String(n.textContent||'')))?.textContent).match(/Rs (\d+)/)[1]);
  if(first){const big=byText(host,t=>t.startsWith('🪙 '));const over=big.map(b=>Number(b.textContent.slice(3))).find(v=>v>change);if(over!==undefined)click(byText(host,t=>t==='🪙 '+over)[0]),assert(/Too much/.test(statusText(host)),'too much must give feedback')}
  let got=0;
  for(const v of COINS){while(got+v<=change){click(byText(host,t=>t==='🪙 '+v)[0]);got+=v;if(got===change)break}}
  flush();
 }
};

// Size number visible at the start of a level, used for the growth check.
function sizeAt(mode,host){
 const count=pred=>nodes(host).filter(n=>n.tagName==='BUTTON'&&pred(n)).length;
 switch(mode){
  case 'life-teeth':return count(n=>/Tooth /.test(n.attributes['aria-label']||''));
  case 'life-eating':return count(n=>n.className.includes('life-food'));
  case 'life-handwash':return count(n=>n.className.includes('life-step'));
  case 'life-road':return nodes(host).filter(n=>n.className==='life-lane').length;
  case 'life-school':return count(n=>n.className.includes('life-food'));
  case 'life-routine':return count(n=>n.className.includes('life-food'));
  case 'life-habits':return Number(String(nodes(host).find(n=>/⭐ 0 \//.test(String(n.textContent||'')))?.textContent).match(/\/ (\d+)/)[1]);
  case 'life-phone':return count(n=>n.className.includes('life-food'));
  case 'life-home':return count(n=>n.attributes['aria-label']==='Household item');
  case 'life-shopping':return Number(String(nodes(host).find(n=>/You paid: Rs/.test(String(n.textContent||'')))?.textContent).match(/Rs (\d+)/)[1]);
 }
}

const report=[];
for(const mode of LG.MODES){
 const levels=[];
 for(let L=1;L<=10;L++){
  const g=mount(mode,L);
  const size=sizeAt(mode,g.host);
  g.cleanup();
  // Win through the real controls; first round also gets one wrong action.
  const game=mount(mode,L);
  const result=play(game,(host)=>{
   const first=!game.__done;game.__done=true;
   solvers[mode](host,first);
  });
  assert.equal(result.win,true,mode+' level '+L+' must be won through its controls (score '+result.score+'/'+result.max+')');
  game.cleanup();
  // Restart: a fresh mount of the same level starts a new game with no result yet.
  const again=mount(mode,L);assert.equal(again.result,null,mode+' restart must start fresh');again.cleanup();
  levels.push({L,size,score:result.score,max:result.max});
 }
 assert(levels[9].size>levels[0].size,mode+' must grow: level 1 size '+levels[0].size+' vs level 10 size '+levels[9].size);
 assert(new Set(levels.map(x=>x.size)).size>=3,mode+' needs at least three distinct sizes across ten levels');
 report.push(mode+' L1–10 won, size '+levels[0].size+'→'+levels[9].size);
}
console.log('PASS: 10 Daily Life games × 10 levels played to a win through controls:\n  '+report.join('\n  '));
