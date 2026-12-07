'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const core=html.match(/<script>([\s\S]*?)<\/script>/);
assert(core,'main script missing');
const experience=fs.readFileSync('experience.js','utf8');
const bilingual=fs.readFileSync('i18n.js','utf8');
new vm.Script(bilingual,{filename:'i18n.js'});
assert(html.includes('id="language-select"'),'language selector missing');
assert(html.includes('src="./i18n.js"'),'bilingual script missing');
assert(bilingual.includes('bal-sansar-language'),'language preference not persisted');
const fakeCtx={
  clearRect(){},fillRect(){},beginPath(){},arc(){},fill(){},stroke(){},moveTo(){},
  lineTo(){},setLineDash(){},fillText(){},strokeRect(){},
  measureText(txt){return {width:Math.max(80,txt.length*85)}},
  getImageData(){return {data:new Uint8ClampedArray(640*310*4)}}
};
const canvas={
  width:640,height:310,
  getContext(){return fakeCtx},
  addEventListener(){},removeEventListener(){},
  setPointerCapture(){},
  getBoundingClientRect(){return {left:0,top:0,width:640,height:310}}
};
const elements={};
function fakeElement(id){
  if(id==='exp-writing')return canvas;
  if(!elements[id])elements[id]={
    innerHTML:'',textContent:'',classList:{add(){},remove(){}},
    querySelector(sel){
      if(id==='root' && (sel==='.stats'||sel==='.exp-actions')){
        return {querySelector(){return null},insertAdjacentHTML(position,txt){elements.root.innerHTML+=txt}};
      }
      return null;
    },
    insertAdjacentHTML(position,text){this.innerHTML+=text},
    scrollIntoView(){},
    addEventListener(){},removeEventListener(){}
  };
  return elements[id];
}
const mem={};
const navigations=[];
const sb={
  console,Math,Date,JSON,Uint8ClampedArray,
  document:{getElementById:fakeElement,createElement:(tag)=>tag==='canvas'?canvas:fakeElement('other'),querySelector(){return null}},
  localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)}},
  navigator:{},location:{href:'https://example.com/',assign(url){navigations.push(url)}} ,
  scrollTo(){},alert(){},confirm(){return true},
  performance:{now:()=>1234},
  SpeechSynthesisUtterance:class{constructor(t){this.text=t}},
  speechSynthesis:{cancel(){},speak(){}},
  setTimeout(){return 1},clearTimeout(){},
  requestAnimationFrame(){return 1},cancelAnimationFrame(){},
  ResizeObserver:class{observe(){} disconnect(){}},
};
sb.window=sb;
vm.createContext(sb);
vm.runInContext(core[1],sb,{filename:'index inline.js'});
vm.runInContext(experience,sb,{filename:'experience.js'});
assert(fakeElement('root').innerHTML.includes('exp-home-callout'),'new home screen not rendered');
sb.go('study');
assert(fakeElement('root').innerHTML.includes('exp-card'),'lesson cards not rendered');
sb.expOpen('consonant',0);
assert(fakeElement('root').innerHTML.includes('exp-big-letter'),'big-letter preview not rendered');
sb.expStage('trace');
assert(fakeElement('root').innerHTML.includes('exp-writing'),'tracing board not rendered');
sb.expCheck();
assert(fakeElement('root').innerHTML.includes('exp-feedback'),'writing feedback missing');
sb.expStage('write');
assert(fakeElement('root').innerHTML.includes('exp-writing'),'free-writing board not rendered');
sb.expStage('mission');
assert(fakeElement('root').innerHTML.includes('exp-choice'),'letter mission not rendered');
sb.go('games');
assert(navigations.at(-1)==='./math-adventure-3d.html','Game button must open the one 3D game suite');
assert(fakeElement('nav').innerHTML.includes('href="./math-adventure-3d.html"'),'Main Games tab must link to the 3D game suite');
assert(!html.includes('aria-label="60 new learning game challenges"'),'Duplicate top 60 Games link should be removed');
assert(!html.includes('function drawGame(')&&!html.includes('const kinds='),'Obsolete duplicate home games engine should be removed');
sb.go('stories');
assert(fakeElement('root').innerHTML.includes('चित्रकथा'),'existing stories screen broken');
console.log('PASS: home, lessons, tap-to-learn, trace, write, feedback, missions, unified 60-game library navigation and stories.');
