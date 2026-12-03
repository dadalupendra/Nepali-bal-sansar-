/* Interactive child-friendly 3D life cinema with Nepali subtitles and slow TTS.
   Web Speech voices depend on the device; always preserve readable captions. */
import {createLifeDemo3D} from './life-demo-3d.js';

const FILMS=window.BAL_LIFE_FILMS||[];
const $=id=>document.getElementById(id);
const state={film:0,step:0,playing:false,voiceEnabled:true,rate:.75,model:null,timer:0,watchdog:0,token:0,started:0};
const fallback={
 sugar:['🍬','🍬 🍭','🧫 🦷','🦷 ⚫','🪥 🦷'],
 phone:['📱','😴 📱','👀 🌳','📖','👨‍👩‍👧'],
 hands:['👐 🦠','🧼','🫧 👐','💧 👐','🍚'],
 food:['🍬','🥕 🍌','🥗','💧','🏃 🥗'],
 sleep:['🌙 📱','📴','📚 🪥','🛏️','🌞'],
 road:['🚶','🚸','👀','🚶 🟢','🛑 📱'],
 books:['📚','📖','❓','💡','⭐'],
 kindness:['🧸','😢','🤝','😊','❤️']
};
const label=(id)=>({sugar:'SWEETS & TEETH',phone:'PHONE & EYES',hands:'WASH HANDS',
 food:'HEALTHY FOOD',sleep:'SLEEP',road:'ROAD SAFETY',books:'READING',kindness:'KINDNESS'})[id]||'DAILY LIFE';
function resetTimers(){
 clearTimeout(state.timer);clearTimeout(state.watchdog);
 state.timer=0;state.watchdog=0;
 state.token++;
 if('speechSynthesis' in window)try{speechSynthesis.cancel()}catch{}
}
function timeLabel(seconds){
 const n=Math.max(0,Math.floor(seconds));
 return String(Math.floor(n/60))+':'+String(n%60).padStart(2,'0');
}
function current(){return FILMS[state.film]}
function renderPlaylist(){
 const host=$('cinema-list');host.replaceChildren();
 FILMS.forEach((film,index)=>{
  const card=document.createElement('button');card.type='button';card.className='cinema-card';
  card.style.setProperty('--cinema-accent',film.accent);
  card.classList.toggle('active',state.film===index);
  card.setAttribute('aria-pressed',String(state.film===index));
  const art=document.createElement('span');art.className='cinema-card-art';
  const kid=document.createElement('span');kid.className='cinema-card-person';kid.textContent='🧒';
  const icon=document.createElement('span');icon.className='cinema-card-icon';icon.textContent=film.icon;
  const play=document.createElement('span');play.className='cinema-card-play';play.textContent='▶';
  art.append(kid,icon,play);
  const text=document.createElement('span');text.className='cinema-card-text';
  const title=document.createElement('strong');title.textContent=film.ne;
  const sub=document.createElement('small');sub.textContent=film.teaserNe;
  const meta=document.createElement('span');meta.className='cinema-card-meta';
  meta.textContent='🎞️ '+film.steps.length+' '+(film.steps.length===1?'scene':'scenes')+' · 3D';
  text.append(title,sub,meta);card.append(art,text);
  card.addEventListener('click',()=>{
    state.playing=false;resetTimers();state.film=index;state.step=0;
    renderPlaylist();showFrame();playMovie();
  });
  host.append(card);
 });
}
function renderDots(){
 const host=$('cinema-dots');host.replaceChildren();
 current().steps.forEach((_,i)=>{
   const span=document.createElement('span');
   if(i===state.step)span.className='active';else if(i<state.step)span.className='passed';
   span.title='Scene '+(i+1);
   host.append(span);
 });
}
function showFrame(){
 const f=current();if(!f)return;
 const [ne,en]=f.steps[state.step];
 $('cinema-title').textContent=f.icon+' '+f.ne;
 $('cinema-screen-label').textContent='🎬 '+String(state.film+1).padStart(2,'0')+' / '+String(FILMS.length).padStart(2,'0')+' · '+label(f.id);
 $('cinema-step-count').textContent='दृश्य '+(state.step+1)+' / '+f.steps.length;
 $('cinema-sub-ne').textContent=ne;
 $('cinema-sub-en').textContent=en;
 $('cinema-guide-story').textContent=ne;
 $('cinema-time-label').textContent=timeLabel(state.step*9)+' / ~'+timeLabel(f.steps.length*9);
 $('cinema-backup-object').textContent=fallback[f.id]?.[state.step]||f.icon;
 $('cinema-backup-child').textContent=(f.id==='kindness'&&state.step>=2)?'🧒 🤝 🧒':'🧒';
 $('cinema-prev').disabled=state.step===0;
 $('cinema-next').disabled=state.step===f.steps.length-1;
 $('cinema-play').textContent=state.playing?'⏸ रोक्नुहोस्':
   state.step===f.steps.length-1?'↺ फेरि हेर्नुहोस्':'▶ चलाउनुहोस्';
 $('cinema-speak').textContent='🔊 फेरि सुन्नुहोस्';
 $('cinema-3d-state').textContent=state.model?'🧊 3D ANIMATION':'🖼️ दृश्य तयार हुँदैछ';
 renderDots();
 if(state.model)state.model.set(f.id,state.step);
}
function finish(){
 state.playing=false;resetTimers();
 $('cinema-play').textContent='↺ फेरि हेर्नुहोस्';
 $('cinema-guide-story').textContent=current().steps.at(-1)[0]+' 🌟';
}
function nextFrame(){
 resetTimers();
 if(state.step>=current().steps.length-1){finish();return}
 state.step++;showFrame();
 if(state.playing)startStep();
}
function previousFrame(){
 const continuing=state.playing;
 resetTimers();state.step=Math.max(0,state.step-1);state.playing=continuing;
 showFrame();if(continuing)startStep();
}
function beginSpeech(text,onEnded){
 if(!state.voiceEnabled||!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return false;
 try{
  const voices=speechSynthesis.getVoices();
  const nepali=voices.find(v=>/^ne([-_]|$)/i.test(v.lang)||/nepal/i.test(v.name));
  const u=new SpeechSynthesisUtterance(text);
  u.lang='ne-NP';u.rate=state.rate;u.pitch=1;u.volume=1;
  if(nepali)u.voice=nepali;
  u.onend=onEnded;u.onerror=onEnded;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
 }catch{return false}
}
function updateVoiceNote(){
 const voices=('speechSynthesis' in window)?speechSynthesis.getVoices():[];
 const nepali=voices.find(v=>/^ne([-_]|$)/i.test(v.lang)||/nepal/i.test(v.name));
 $('cinema-voice-note').textContent=nepali?
  '🔊 नेपाली आवाज भेटियो। उच्चारण बिस्तारै सुनिन्छ। नेपाली Subtitles पनि देखिन्छन्।':
  '🎙️ यो Browser मा छुट्टै नेपाली Voice भेटिएन। नेपालीमा TTS प्रयास गरिन्छ तर उच्चारण फरक हुन सक्छ। तल नेपाली Subtitles सधैँ देखिन्छन्।';
}
function startStep(){
 resetTimers();const local=state.token;
 if(!state.playing)return;
 const ne=current().steps[state.step][0];
 const beganAt=Date.now();
 const goNext=()=>{
   if(!state.playing||local!==state.token)return;
   clearTimeout(state.watchdog);
   // An unavailable Nepali voice may fail immediately. Always hold captions long enough to read.
   const captionHoldMs=Math.max(1200,8500-(Date.now()-beganAt));
   state.timer=setTimeout(()=>{
     if(local===state.token&&state.playing)nextFrame();
   },captionHoldMs);
 };
 const speaking=beginSpeech(ne,goNext);
 if(!speaking){
   state.timer=setTimeout(()=>{if(local===state.token&&state.playing)nextFrame()},8500);
 }else{
   // Missing onend in some browsers: preserve readable captions, then continue the story.
   state.watchdog=setTimeout(()=>{
     if(local!==state.token||!state.playing)return;
     try{speechSynthesis.cancel()}catch{}
     nextFrame();
   },24000);
 }
}
function playMovie(){
 if(state.playing)return;
 if(state.step===current().steps.length-1)state.step=0;
 state.playing=true;showFrame();startStep();
}
function pauseMovie(){
 state.playing=false;resetTimers();showFrame();
}
$('cinema-play').addEventListener('click',()=>state.playing?pauseMovie():playMovie());
$('cinema-next').addEventListener('click',()=>{if(state.playing)nextFrame();else{
 resetTimers();state.step=Math.min(current().steps.length-1,state.step+1);showFrame()
}});
$('cinema-prev').addEventListener('click',previousFrame);
$('cinema-speak').addEventListener('click',()=>{
 if(state.playing)startStep();
 else {
   resetTimers();
   const ne=current().steps[state.step][0];
   beginSpeech(ne,()=>{});
 }
});
$('cinema-rate').addEventListener('change',e=>{
 state.rate=Math.max(.60,Math.min(1,Number(e.target.value)||.75));
 if(state.playing)startStep();
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&state.playing)pauseMovie();
});
window.addEventListener('pagehide',()=>{pauseMovie();state.model?.dispose()});
if('speechSynthesis' in window){
 speechSynthesis.addEventListener?.('voiceschanged',updateVoiceNote);
}
if(FILMS.length){
 renderPlaylist();showFrame();updateVoiceNote();
 const target=$('cinema-stage');
 createLifeDemo3D(target).then(model=>{
  state.model=model;
  $('cinema-backup').hidden=true;
  showFrame();
 }).catch(()=>{
  $('cinema-3d-state').textContent='🎨 3D-style pictures';
  $('cinema-voice-note').textContent+=' 3D उपलब्ध नभए पनि चल्ने चित्र र नेपाली कथा हेर्न सकिन्छ।';
 });
}
