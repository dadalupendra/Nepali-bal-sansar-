/* Shared helpers for the educational mini-games (no external assets, no tracking).
   Used by math-games.js and the subject game files. Exposed as window.BalGameKit. */
(function(root){
'use strict';
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n};
const btn=(label,fn,cls='g-button',aria)=>{const b=el('button',cls,label);b.type='button';if(aria)b.setAttribute('aria-label',aria);b.addEventListener('click',fn);return b};
const rint=(c,lo,hi)=>lo+Math.floor(c.rand()*(hi-lo+1));
const board=c=>{const b=el('div','g-play-board');c.host.append(b);return b};
const status=c=>{const p=el('p','g-status','');p.setAttribute('role','status');p.setAttribute('aria-live','polite');c.host.append(p);return p};
const instruct=(c,ne,en)=>c.host.append(el('p','g-instruction',c.tr(ne,en)));

/* Sound setting: on by default; the child or parent can turn it off. Stored locally only. */
const SOUND_KEY='bal-sansar-sound';
function soundOn(){try{return localStorage.getItem(SOUND_KEY)!=='off'}catch{return true}}
function setSound(on){try{localStorage.setItem(SOUND_KEY,on?'on':'off')}catch{}}
function audioContext(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return null;
 return sfx.ctx||(sfx.ctx=new AC());
}
function tone(ctx,freq,start,dur,peak){
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type='sine';osc.frequency.value=freq;
 gain.gain.setValueAtTime(peak,ctx.currentTime+start);
 gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+start+dur);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+start);osc.stop(ctx.currentTime+start+dur+0.02);
}

/* Short Web Audio tone; silently skipped where audio is unavailable, blocked, or turned off.
   Every call also announces the answer as a "bal:answer" event so the page can show a visual cue. */
function sfx(ok){
 try{window.dispatchEvent(new CustomEvent('bal:answer',{detail:{ok:Boolean(ok)}}))}catch{}
 try{
  if(!soundOn())return;
  const ctx=audioContext();
  if(!ctx)return;
  tone(ctx,ok?660:170,0,0.25,0.15);
 }catch{}
}

/* Level-complete fanfare: a short rising arpeggio. Same on/off setting as sfx(). */
function fanfare(){
 try{
  if(!soundOn())return;
  const ctx=audioContext();
  if(!ctx)return;
  [523,659,784,1047].forEach((f,i)=>tone(ctx,f,i*0.12,0.3,0.14));
 }catch{}
}

/* Optional spoken prompt (Nepali or English voice if the browser has one). Silent fallback. */
function speak(text,lang){
 try{
  const synth=window.speechSynthesis,Utter=window.SpeechSynthesisUtterance;
  if(!synth||!Utter)return;
  synth.cancel();const u=new Utter(String(text));u.lang=lang==='en'?'en-US':'ne-NP';u.rate=0.85;synth.speak(u);
 }catch{}
}

/* Number keypad with a real text input (keyboard typing and Enter also work). */
function keypad(c,onSubmit){
 const wrap=el('div','m-keypad');
 const input=el('input','m-answer');
 input.type='text';input.inputMode='numeric';input.maxLength=4;input.autocomplete='off';
 input.setAttribute('aria-label',c.tr('तपाईंको उत्तर','Your answer'));
 input.value='';
 const submit=()=>{const v=String(input.value).trim();if(v!=='')onSubmit(Number(v))};
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){if(e.preventDefault)e.preventDefault();submit()}});
 const add=d=>{if(String(input.value).length<4)input.value=String(input.value)+d};
 const pad=el('div','m-pad');
 ['1','2','3','4','5','6','7','8','9'].forEach(d=>pad.append(btn(d,()=>add(d),'m-key',d)));
 pad.append(btn('⌫',()=>{input.value=String(input.value).slice(0,-1)},'m-key',c.tr('मेटाउनुहोस्','Delete')));
 pad.append(btn('0',()=>add('0'),'m-key','0'));
 pad.append(btn('✓',submit,'m-key m-ok',c.tr('जाँच गर्नुहोस्','Check')));
 wrap.append(input,pad);
 return {node:wrap,input,clear(){input.value=''},focus(){if(input.focus)input.focus()}};
}

/* Registry of the six subject modules. Each module exposes MODES (game ids), META (labels, colour, thumbnail) and run(mode, ctx). */
const MODULE_NAMES=['BalMathGames','BalEnglishGames','BalEnglishHimalayaGames','BalNepaliLearnGames','BalLetterTracing3D','BalCrossOut3D','BalScienceGames','BalLifeGames','BalLogicGames','BalHandWash3D','BalPattern3D'];
const modules=()=>MODULE_NAMES.map(k=>root[k]).filter(Boolean);
const modes=()=>modules().flatMap(m=>m.MODES);
const meta=mode=>{for(const m of modules()){if(m.META&&m.META[mode])return m.META[mode]}return null};
const moduleFor=mode=>modules().find(m=>m.MODES.includes(mode))||null;

/* Ten internal levels per game. Level 1 keeps the original stage id, so saved progress stays valid;
   levels 2–10 are stored under "<id>.L<n>". */
const levelKey=(id,L)=>L===1?id:id+'.L'+L;
const levelStage=(stage,L)=>({...stage,id:levelKey(stage.id,L),gameIndex:stage.gameIndex||stage.level,level:L,levelNo:L});
const levelOpen=(isWon,id,L)=>L===1||Boolean(isWon(levelKey(id,L-1)));

/* Ten difficulty steps. ramp(level, lo, hi) moves in equal integer steps from lo (level 1) to hi (level 10),
   so every level gets a different value when hi-lo ≥ 9. Levels are NOT official curriculum grades. */
const ramp=(level,lo,hi)=>{const L=Math.min(10,Math.max(1,Math.round(Number(level))||1));return Math.round(lo+(hi-lo)*(L-1)/9)};
/* Level-to-grade ladder used for labels and content bands. Assumption for design only, not verified against any official curriculum. */
const LEVEL_GRADES=[
 {ne:'पूर्व-KG',en:'Pre-K'},{ne:'पूर्व-KG',en:'Pre-K'},{ne:'KG',en:'Kindergarten'},
 {ne:'कक्षा १',en:'Grade 1'},{ne:'कक्षा २',en:'Grade 2'},{ne:'कक्षा ३',en:'Grade 3'},
 {ne:'कक्षा ४',en:'Grade 4'},{ne:'कक्षा ५',en:'Grade 5'},{ne:'कक्षा ६–७',en:'Grades 6–7'},{ne:'कक्षा ८',en:'Grade 8'}
];

root.BalGameKit={el,btn,rint,board,status,instruct,sfx,fanfare,soundOn,setSound,speak,keypad,modules,modes,meta,moduleFor,levelKey,levelStage,levelOpen,ramp,LEVEL_GRADES};
})(window);
