'use strict';
/* Gameplay test for the ten Daily Life games. Each mode is mounted at level 1 and level 10
   and played to a win through its real controls (buttons, coin taps, step/send actions).
   Timers are run manually: pending timeouts via flush(), intervals via tickAll(). */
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
 Date,Math,Number,String,Set,Array,Object};
vm.createContext(sandbox);
for(const file of ['game-kit.js','life-games.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const L=sandbox.window.BalLifeGames;

const flush=()=>{const run=timeouts;timeouts=[];run.forEach(fn=>fn())};
const tickAll=()=>intervals.forEach(fn=>fn());
const nodes=host=>host.descendants();
const buttons=host=>nodes(host).filter(n=>n.tagName==='BUTTON');
const statusText=host=>{const s=nodes(host).find(n=>n.className==='g-status');assert(s,'status line missing');return s.textContent};
const findBtn=(host,pred,what)=>{const b=buttons(host).find(pred);assert(b,'button not found: '+what);return b};

let seedCounter=0;
function mount(mode,level){
 intervals=[];timeouts=[];
 const host=new Elem('section');
 const state={calls:0,result:null};
 let seed=(7919*level+104729*(++seedCounter))|0||1;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
 const mixed=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const ctx={stage:{id:'life-'+level,level,subject:'life'},host,rand,mixed,tr:(ne,en)=>en,cleanups:[],mode,
  finish(win,score,max){state.calls++;state.result={win:Boolean(win),score,max}},
  later(fn){timeouts.push(fn)},every(fn){intervals.push(fn)}};
 L.run(mode,ctx);
 return {host,state,mode,level,get result(){return state.result}};
}
function play(game,roundFn,limit=300){
 for(let i=0;i<limit&&!game.result;i++){roundFn(game.host);flush()}
 assert(game.result,game.mode+' L'+game.level+' did not finish');
 assert.equal(game.state.calls,1,game.mode+' must finish exactly once');
 return game.result;
}

/* Per-mode solvers: each call performs one action (or one pass) through the real controls. */
const SOLVERS={
 'life-teeth':host=>{
  nodes(host).filter(n=>/^Tooth /.test(n.attributes['aria-label']||'')&&n.textContent.includes('🟫')).forEach(n=>n.click());
  tickAll();
 },
 'life-eating':host=>{
  const HEALTHY=['🥦','🥕','🍎','🥚','🍚','🥛','🍌','🫘'];
  findBtn(host,b=>!b.disabled&&HEALTHY.some(e=>b.textContent.startsWith(e)),'healthy food').click();
 },
 'life-handwash':host=>{
  // Expected emoji sequence derived from the step order used by the game.
  const EMO={wet:'💧',soap:'🧼',scrub:'🙌',rinse:'🚰',dry:'🧻'};
  const lvl=host.__level;
  const order=lvl<=3?['wet','soap','rinse']:['wet','soap','scrub','rinse','dry'];
  const reps=lvl>=7?8:lvl>=4?4:0,rounds=lvl>=7?2:1;
  const seq=[];for(let r=0;r<rounds;r++)for(const k of order){if(k==='scrub')for(let i=0;i<reps;i++)seq.push(k);else seq.push(k)}
  const idx=host.__idx||0;
  assert(idx<seq.length,'handwash sequence exhausted');
  findBtn(host,b=>b.textContent.startsWith(EMO[seq[idx]]),seq[idx]).click();
  host.__idx=idx+1;
 },
 'life-road':host=>{
  const posText=nodes(host).find(n=>/Road: \d+/.test(n.textContent||'')).textContent;
  const pos=Number(posText.match(/Road: (\d+)/)[1]);
  const cars=nodes(host).filter(n=>n.className==='life-car');
  const x=parseInt(cars[pos].style.left,10);
  const light=nodes(host).find(n=>/🟢|🔴/.test(n.textContent||'')).textContent;
  if(light.includes('🟢')&&!(x>35&&x<65))findBtn(host,b=>b.textContent.includes('👣'),'step').click();
  else tickAll();
 },
 'life-school':host=>{
  const sched=nodes(host).find(n=>(n.textContent||'').startsWith('🗓')).textContent;
  const BOOKS=['📘','📗','📙','🔬','🎨','⚽'];
  const need=BOOKS.filter(e=>sched.includes(e)).concat(['💧']);
  buttons(host).filter(b=>!b.disabled&&need.some(e=>b.textContent.startsWith(e))).forEach(b=>b.click());
 },
 'life-routine':host=>{
  const TASK_TIME={'⏰':'6:00','🪥':'6:10','🍳':'6:30','🎒':'7:00','🚌':'7:15','📚':'16:00','🍲':'19:00','🌙':'20:30'};
  const task=buttons(host).find(b=>!b.disabled&&!/\d:\d\d$/.test(b.textContent));
  task.click();
  const want=TASK_TIME[task.textContent.split(' ')[0]];
  findBtn(host,b=>!b.disabled&&b.textContent==='⏰ '+want,'time '+want).click();
 },
 'life-habits':host=>{
  const GOOD=['🥛','📚','🧹','🙏','🛏️'];
  const good=buttons(host).find(b=>GOOD.includes(b.textContent)&&!b.disabled);
  if(good)good.click();else tickAll();
 },
 'life-phone':host=>{
  const PRIV=['🏠','📞','🏫','🎂','📸'];
  buttons(host).filter(b=>PRIV.some(e=>b.textContent.startsWith(e))&&!b.className.includes('life-sel')).forEach(b=>b.click());
  findBtn(host,b=>b.textContent.includes('📤'),'send').click();
 },
 'life-home':host=>{
  buttons(host).filter(b=>b.dataset.kind==='hazard'&&!b.disabled).forEach(b=>b.click());
  tickAll();
 },
 'life-shopping':host=>{
  const dueText=nodes(host).find(n=>/Change due: Rs \d+/.test(n.textContent||'')).textContent;
  const haveText=nodes(host).find(n=>/Your change: Rs \d+/.test(n.textContent||'')).textContent;
  const due=Number(dueText.match(/Rs (\d+)/)[1]),have=Number(haveText.match(/Rs (\d+)/)[1]);
  const v=[50,20,10,5,2,1].find(x=>x<=due-have);
  findBtn(host,b=>b.textContent==='🪙 '+v,'coin '+v).click();
 }
};

const report=[];
const modes=L.MODES;
assert.equal(modes.length,10,'Ten Daily Life games required');
for(const m of modes){
 const meta=L.META[m];
 assert(meta&&meta.nameEn&&meta.nameNe&&meta.gameEn&&meta.gameNe&&meta.color&&Array.isArray(meta.scene),'META incomplete for '+m);
}
for(const m of modes){
 for(const level of [1,10]){
  const g=mount(m,level);
  // Track level for the handwash solver (it needs the sequence length).
  g.host.__level=level;
  const solve=SOLVERS[m];
  const r=play(g,host=>{host.__level=level;solve(host)});
  assert.equal(r.win,true,m+' L'+level+' should be won by playing correctly (score '+r.score+'/'+r.max+')');
  assert(r.score>0&&r.score<=r.max,m+' score must be within bounds');
  report.push(m+' L'+level+' won '+r.score+'/'+r.max);
 }
}

/* Wrong actions must give visible feedback (no silent failure). */
const WRONG={
 'life-teeth':h=>{const z=nodes(h).find(n=>/^Tooth /.test(n.attributes['aria-label']||''));for(let i=0;i<4&&!z.textContent.includes('✨');i++){z.click();tickAll()}z.click();return /❌|already clean/},
 'life-eating':h=>{findBtn(h,b=>['🍩','🍬','🥤','🍫','🍟','🍭'].some(e=>b.textContent.startsWith(e)),'sugary').click();return /❌/},
 'life-handwash':h=>{findBtn(h,b=>b.textContent.startsWith('🧼'),'soap').click();return /❌/},
 'life-road':h=>{findBtn(h,b=>b.textContent.includes('👣'),'step').click();return /❌|✅|🔴|🚗/},
 'life-school':h=>{findBtn(h,b=>['🧸','🎮','📺','🍭','🦖','🛏️','🪀'].some(e=>b.textContent.startsWith(e)),'junk').click();return /❌/},
 'life-routine':h=>{findBtn(h,b=>!b.disabled&&/\d:\d\d$/.test(b.textContent),'time chip').click();return /Pick an activity/},
 'life-habits':h=>{for(let i=0;i<60;i++){const bad=buttons(h).find(b=>['📺','🍭','🎮'].includes(b.textContent));if(bad){bad.click();return /❌/}tickAll()}throw Error('no bad habit appeared')},
 'life-phone':h=>{findBtn(h,b=>b.textContent.startsWith('🎨')||b.textContent.startsWith('🐶'),'public').click();findBtn(h,b=>b.textContent.includes('📤'),'send').click();return /❌/},
 'life-home':h=>{findBtn(h,b=>b.dataset.kind==='safe'&&!b.disabled,'safe item').click();return /❌/},
 'life-shopping':h=>{const due=Number(nodes(h).find(n=>/Change due: Rs \d+/.test(n.textContent||'')).textContent.match(/Rs (\d+)/)[1]);const have=Number(nodes(h).find(n=>/Your change: Rs \d+/.test(n.textContent||'')).textContent.match(/Rs (\d+)/)[1]);const rem=due-have;const big=[50,20,10,5].find(x=>x>rem);if(!big)return null;findBtn(h,b=>b.textContent==='🪙 '+big,'big coin').click();return /❌/}
};
for(const m of modes){
 const g=mount(m,1);
 const expect=WRONG[m](g.host);
 if(expect===null){report.push(m+' wrong-action feedback skipped (no oversized coin at this state)');continue}
 assert(expect.test(statusText(g.host)),m+' wrong action gave no feedback');
 // Restart: a fresh mount has no result carried over and is playable.
 const again=mount(m,1);
 assert.equal(again.result,null,m+' restart must start fresh');
 assert(again.host.children.length>0,m+' restart must render');
 report.push(m+' wrong action + restart OK');
}

console.log('PASS: 10 Daily Life games played through their controls at level 1 and 10:\n  '+report.join('\n  '));
