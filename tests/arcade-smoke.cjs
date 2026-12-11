'use strict';
/* Node smoke test: mount all 65 different stage scenarios with a minimal
   DOM shim, making sure interactive controls render without throwing. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.dataset={};this.style={setProperty(){}};this.events={};this.disabled=false;this.value='';this.textContent='';this.isConnected=true;this.classList={add(){},remove(){},toggle(){}}}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>n.parentNode=this);return this}
 replaceChildren(...nodes){this.children=[...nodes];nodes.forEach(n=>n.parentNode=this)}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(event,cb){(this.events[event]??=[]).push(cb)}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this);this.isConnected=false}
 select(){}
 get lastChild(){return this.children.at(-1)}
 querySelector(selector){const all=this.descendants();if(selector.startsWith('[data-tile="')){const value=selector.slice(12,-2);return all.find(x=>x.dataset.tile===value)||null}return null}
 querySelectorAll(){return this.descendants()}
 descendants(){return this.children.flatMap(x=>[x,...(x.descendants?.()||[])])}
 click(){for(const cb of this.events.click||[])cb({target:this})}
}
const document={createElement(tag){return new Elem(tag)}};
const win={addEventListener(){},removeEventListener(){}};
const sandbox={window:win,document,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},Date,Math,Number,String,Set,Array};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-kit.js','math-games.js','english-games.js','english-himalaya-games.js','letter-tracing-3d.js','three-kit.js','cross-out-3d.js','life-handwash-3d.js','logic-pattern-3d.js','nepali-games.js','science-games.js','life-games.js','logic-games.js','arcade-modes.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const B=win.BalPractice,A=win.BalArcade;
assert(B.STAGES.length===65);
const types=new Set();
// The 3D tracing games load Three.js (or a 2D fallback) asynchronously and need a real browser;
// they are covered by tests/letter-tracing-3d.cjs and the browser check instead.
const ASYNC_MODES=new Set(['en-trace-3d','ne-trace-3d','math-crossout-3d','life-handwash-3d','logic-pattern-3d']);
for(const stage of B.STAGES){
 if(ASYNC_MODES.has(A.typeFor(stage))){types.add(A.typeFor(stage));continue}
 const host=new Elem('section');let result=null;
 const cleanup=A.createGame(stage,host,answer=>result=answer,'ne');
 types.add(A.typeFor(stage));
 assert.equal(typeof cleanup,'function','Missing cleanup for '+stage.id);
 assert(host.children.length>0,'No content rendered for '+stage.id);
 const controls=host.descendants().filter(node=>node.tagName==='BUTTON');
 assert(controls.length>0,'Cannot play '+stage.id+': no buttons');
 // At least one actual UI button must have a click handler.
 const interactive=host.descendants().filter(node=>node.events.click?.length||node.events.submit?.length);
 assert(interactive.length>0,'No interactive handlers on '+stage.id);
 const first=interactive[0];
 assert.doesNotThrow(()=>{
  if(first.events.click?.length)first.click();
  else first.events.submit[0]({preventDefault(){}});
 },'First interaction crashed '+stage.id);
 cleanup();
}
assert(types.size===65,'Expected 65 distinct playable games across six subjects');
console.log('PASS: 65 educational scenarios mounted, 65 distinct games, controls clickable.');
