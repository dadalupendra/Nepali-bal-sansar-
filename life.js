/* Daily life learning, ages 4-12. Offline-first text/pictures; Blender GLB when available.
   Never upload progress, request child details or ask for account registration. */
'use strict';
const CATEGORIES=window.LIFE_CONTENT || [];
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return localStorage.getItem(k)??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};
const tr=(ne,en)=>lang==='ne'?ne:en;
let lang=read('bal-sansar-language','ne')==='en'?'en':'ne';
let age=4,category='all',search='',selected=null,question=null,answered=false;
let wins=Math.max(0,Math.min(100000,Number(read('bal-sansar-life-score','0'))||0));
const rand=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
let THREE,glTFLoader,renderer,scene,camera,orbit,modelGroup,currentModel=null,animation=0,loadToken=0;
const say=text=>{if(!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang==='ne'?'ne-NP':'en-US';u.rate=age===4?.82:1;speechSynthesis.speak(u)}catch{}};
const allCards=()=>CATEGORIES.flatMap(cat=>cat.items.filter(item=>item[6]<=age).map((item,index)=>({id:cat.id+'-'+index,cat,item})));
function filteredCards(){
  return allCards().filter(({cat,item})=>(category==='all'||cat.id===category) &&
    (!search || [cat.ne,cat.en,item[1],item[2],item[3],item[4]].join(' ').toLowerCase().includes(search)));
}
function updateTexts(){
  document.documentElement.lang=lang;
  $('life-lang').value=lang;
  const pairs=[
  ['eyebrow','४–१२ वर्ष · चित्र + 3D + खेल','Ages 4–12 · Pictures + 3D + games'],
  ['main-title','🌈 बाल जीवन संसार','🌈 Kids Daily Life World'],
  ['intro','के खाने, कहिले खाने, मोबाइल कसरी चलाउने, किताब किन पढ्ने, कति सुत्ने र सुरक्षित कसरी बस्ने? चित्र, 3D वस्तु, आवाज र खेलबाट बुझौँ।','What should I eat and when? How do screens, books, sleep and safety affect daily life? Explore with pictures, 3D objects, voice and games.'],
  ['ages-heading','उमेर छान्नुहोस्','Choose age group'],
  ['sections-heading','के सिक्ने?','What shall we learn?'],
  ['search-label','विषय खोज्नुहोस्','Search topics'],
  ['cards-heading','चित्रसहित सिकौँ','Learn with pictures'],
  ['daily-heading','✅ आजका साना बानी','✅ Little habits for today'],
  ['daily-intro','ठूलासँग मिलेर मन परेका काम पूरा भएको चिन्ह लगाऔँ। समय र गतिविधि परिवारअनुसार मिलाउन सकिन्छ।','Check off activities you complete with an adult. Adapt activities and timings to your family.'],
  ['game-heading','🎮 जीवन सीप खेल','🎮 Daily Life Quiz'],
  ['game-intro','चित्रको अर्थ पढ्नुहोस् र सही बानी छान्नुहोस्। सही उत्तरमा तारा कमाउनुहोस्।','Read the clue and choose the right habit. Earn stars for correct answers.'],
  ['next','अर्को प्रश्न →','Next question →'],
  ['schedule-heading','🕒 दैनिक समयको एउटा उदाहरण','🕒 Example Daily Schedule'],
  ['schedule-note','यो केवल नमुना हो, अनिवार्य नियम होइन। विद्यालय, परिवार, भोक र निद्राअनुसार मिलाउनुहोस्।','This is an example, not a fixed rule. Adapt to school, your family, hunger and sleep needs.'],
  ['sources-heading','👨‍👩‍👧 अभिभावकका लागि महत्त्वपूर्ण कुरा','👨‍👩‍👧 Important Notes for Caregivers'],
  ['health-note','बच्चाको खानाको मात्रा वा घडी सबैका लागि एउटै हुँदैन। एलर्जी, स्वास्थ्य अवस्था वा विशेष आवश्यकतामा चिकित्सकसँग सल्लाह लिनुहोस्। किताबले निश्चित भविष्य बताउँदैन; पढ्ने बानीले सिकाइलाई सहयोग गर्न सक्छ।','Food portions and meal times vary by child. Consult a healthcare professional about allergies, health conditions and special needs. Books cannot predict a child’s future; reading may support learning.'],
  ['sleep-note','निद्रा: ४–५ वर्षमा झप्कीसहित १०–१३ घण्टा; ६–१२ वर्षमा ९–१२ घण्टा (CDC)।','Sleep: ages 4–5 generally need 10–13 hours including naps; ages 6–12 need 9–12 hours (CDC).'],
  ['screen-note','स्क्रिन: सबै बालबालिकालाई लागू हुने एउटै समय सीमा छैन। परिवारसँग समय, सामग्रीको गुणस्तर, निद्रा, गतिविधि र २०–२०–२० आँखाको आरामबारे विचार गर्नुहोस्।','Screens: no single time limit works for every child. Make a family plan considering content quality, sleep, movement and 20–20–20 eye breaks.'],
  ['technical-note','3D नमूना Blender/Python बाट बनेका सरल low-poly विषयगत वस्तु हुन्। हरेक अवधारणाको पूर्ण यथार्थ दृश्य होइन। Internet/WebGL नभए चित्र देखिन्छ।','3D assets are simple Blender/Python-made low-poly topic objects, not realistic depictions of every concept. Pictures remain if Internet or WebGL is unavailable.']
  ];
  for(const [id,ne,en] of pairs)$(id).textContent=tr(ne,en);
  $('find-card').placeholder=tr('खाना, किताब, मोबाइल, sleep, water...','food, books, phone, sleep, water...');
  $('age-buttons').querySelectorAll('button').forEach(b=>{const x=Number(b.dataset.age)===age;b.classList.toggle('active',x);b.setAttribute('aria-pressed',String(x))});
  $('stats').textContent='⭐ '+wins+' '+tr('सही उत्तर','correct answers');
  $('count').textContent='📚 '+allCards().length+' '+tr('सिकाइ कार्ड','learning cards');
}
function renderTopics(){
  $('topics').replaceChildren();
  for(const cat of [{id:'all',ne:'सबै विषय',en:'All topics',icon:'🌈'},...CATEGORIES]){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=cat.icon+' '+tr(cat.ne,cat.en);
    button.classList.toggle('active',cat.id===category);
    button.setAttribute('aria-pressed',String(cat.id===category));
    button.addEventListener('click',()=>{category=cat.id;renderTopics();renderCards()});
    $('topics').appendChild(button);
  }
}
function renderCards(){
  const list=filteredCards(),host=$('cards');
  const cat=CATEGORIES.find(c=>c.id===category);
  $('topic-intro').textContent=cat?tr(cat.introNe,cat.introEn):tr('सुरक्षित दैनिक बानी, ज्ञान र खेल एकै ठाउँमा।','Explore habits, safety and practical skills.');
  $('visible-count').textContent=list.length+' '+tr('कार्ड','cards');
  host.replaceChildren();
  if(!list.length){const p=document.createElement('p');p.textContent=tr('खोजअनुसार कार्ड भेटिएन। अर्को शब्द प्रयोग गर्नुहोस्।','No matching cards. Try another search.');host.append(p)}
  for(const entry of list){
    const [icon,en,ne,detailEn,detailNe]=entry.item;
    const button=document.createElement('button');
    button.type='button';
    button.className='life-card';
    button.classList.toggle('active',selected?.id===entry.id);
    button.setAttribute('aria-pressed',String(selected?.id===entry.id));
    const pic=document.createElement('span');pic.className='picture';pic.textContent=icon;
    const title=document.createElement('strong');title.textContent=tr(ne,en);
    const translation=document.createElement('span');translation.className='subtitle';translation.textContent=lang==='ne'?en:ne;
    const sub=document.createElement('span');sub.className='blurb';sub.textContent=tr(detailNe,detailEn);
    button.append(pic,title,translation,sub);
    button.addEventListener('click',()=>selectEntry(entry,true));
    host.append(button);
  }
  if(list.length && !list.some(x=>x.id===selected?.id))selectEntry(list[0],false);
}
function selectEntry(entry,readAloud){
  selected=entry;
  $('view-emoji').textContent=entry.item[0];
  $('fallback-picture').textContent=entry.item[0];
  $('view-name').textContent=tr(entry.item[2],entry.item[1]);
  $('listen').textContent=tr('🔊 सुन्नुहोस्','🔊 Listen');
  $('view-details').textContent=tr(entry.item[4],entry.item[3]);
  $('view-action').textContent=tr('💡 आज प्रयास: ','💡 Try today: ')+tr(entry.cat.introNe,entry.cat.introEn);
  document.querySelectorAll('.life-card').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false')});
  const active=Array.from(document.querySelectorAll('.life-card'))[filteredCards().findIndex(x=>x.id===entry.id)];
  if(active){active.classList.add('active');active.setAttribute('aria-pressed','true')}
  loadModel(entry.item[5]);
  if(readAloud)say(tr(entry.item[2]+'। '+entry.item[4],entry.item[1]+'. '+entry.item[3]));
}
function dayKey(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
const tasks=[
['🥣','पोषिलो खाना खाएँ','Ate nourishing food'],
['🧼','साबुनले हात धोएँ','Washed hands with soap'],
['💧','पानी पिएँ','Drank water'],
['📚','किताब पढेँ वा कथा सुनेँ','Read or listened to a story'],
['🏃','सक्रिय भएर खेलेँ','Played and moved'],
['💛','कसैसँग राम्रो व्यवहार गरेँ','Was kind to someone'],
['🌙','सुत्ने तयारी गरेँ','Prepared for bedtime']
];
function renderDaily(){
  const store=JSON.parse(read('bal-sansar-life-daily','{}')||'{}');
  const checked=store.date===dayKey()&&Array.isArray(store.done)?store.done:[];
  $('daily-list').replaceChildren();
  tasks.forEach(([icon,ne,en],i)=>{
    const label=document.createElement('label'),input=document.createElement('input'),name=document.createElement('span');
    input.type='checkbox';input.checked=checked.includes(i);name.textContent=icon+' '+tr(ne,en);
    input.addEventListener('change',()=>{const done=new Set(checked);if(input.checked)done.add(i);else done.delete(i);const arr=[...done];write('bal-sansar-life-daily',JSON.stringify({date:dayKey(),done:arr}));renderDaily()});
    label.append(input,name);$('daily-list').append(label);
  });
  $('daily-status').textContent=tr('आजको प्रगति: ','Today: ')+checked.length+'/'+tasks.length;
}
function renderSchedule(){
  const sleep=age===4?'20:00–07:00':age===7?'21:00–07:00':'21:30–07:00';
  const entries=[
    ['🌅','07:00',tr('उठ्ने, हात-मुख धुने','Wake, wash')],
    ['🍳','07:30',tr('परिवारसँग बिहानको खाना','Breakfast with family')],
    ['📚','08:00–12:00',tr('विद्यालय वा सिकाइ र खेल','School / learning & play')],
    ['🍱','12:30',tr('दिउँसो खाना (समय मिलाएर)','Lunch (flexible time)')],
    ['🏃','15:30',tr('खेल र आवश्यक परे खाजा','Play and snack if hungry')],
    ['🍛','18:30',tr('परिवारसँग बेलुकाको खाना','Family dinner')],
    ['📖','19:00–20:00',tr('किताब, परिवारको समय र आराम','Books, family time & calm')],
    ['🛏️',sleep,tr('आवश्यक निद्रा मिलाउने एउटा उदाहरण','Illustrative bedtime / wake time')]
  ];
  $('schedule-list').replaceChildren();
  for(const [icon,time,msg] of entries){
    const div=document.createElement('div');const strong=document.createElement('strong'),p=document.createElement('span');
    strong.textContent=icon+' '+time;p.textContent=msg;div.append(strong,p);$('schedule-list').append(div);
  }
}
function newQuestion(){
  answered=false;
  const pool=allCards().filter(x=>x.item[6]<=age);
  if(pool.length<4)return;
  const target=pool[Math.floor(Math.random()*pool.length)];
  const others=rand(pool.filter(x=>x.item[1]!==target.item[1])).slice(0,3);
  question={target,options:rand([target,...others])};
  $('question').textContent=tr('यो विवरण कुन राम्रो बानीसँग मिल्छ? ','Which habit fits this clue? ')+tr(target.item[4],target.item[3]);
  $('answers').replaceChildren();
  $('game-feedback').textContent='';
  for(const option of question.options){
    const b=document.createElement('button');b.type='button';
    b.textContent=option.item[0]+' '+tr(option.item[2],option.item[1]);
    b.addEventListener('click',()=>answerQuestion(option,b));
    $('answers').append(b);
  }
}
function answerQuestion(choice,button){
  if(answered)return;
  answered=true;
  const ok=choice.id===question.target.id;
  if(ok){wins++;write('bal-sansar-life-score',wins);$('game-feedback').textContent=tr('🌟 सही उत्तर! स्याबास!','🌟 Correct! Great job!')}
  else {$('game-feedback').textContent=tr('फेरि सिकौँ। सही उत्तर: ','Learn and try again. Answer: ')+tr(question.target.item[2],question.target.item[1])}
  $('answers').querySelectorAll('button').forEach((b,i)=>{b.disabled=true;if(question.options[i].id===question.target.id)b.classList.add('good');else if(b===button)b.classList.add('wrong')});
  $('stats').textContent='⭐ '+wins+' '+tr('सही उत्तर','correct answers');
}
let modelState='loading';
async function initialize3d(){
  try{
    const [three,{GLTFLoader},{OrbitControls}]=await Promise.all([
      import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js')]);
    THREE=three;
    const mount=$('model-space');
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    mount.append(renderer.domElement);
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(43,1,.1,100);
    camera.position.set(3.9,3.1,6);
    orbit=new OrbitControls(camera,renderer.domElement);
    orbit.enablePan=false;orbit.enableDamping=true;orbit.minDistance=3;orbit.maxDistance=13;
    orbit.target.set(0,0,0);
    modelGroup=new THREE.Group();scene.add(modelGroup);
    scene.add(new THREE.HemisphereLight(0xffffff,0xaaa1df,2.5));
    const lamp=new THREE.DirectionalLight(0xffffff,2.6);lamp.position.set(4,8,5);scene.add(lamp);
    glTFLoader=new GLTFLoader();
    function resize(){const w=mount.clientWidth||340,h=mount.clientHeight||300;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
    new ResizeObserver(resize).observe(mount);resize();
    function animate(){animation=requestAnimationFrame(animate);if(document.hidden)return;modelGroup.rotation.y+=.003;orbit.update();renderer.render(scene,camera)}
    animate();if(selected)loadModel(selected.item[5]);
  }catch(e){modelState='fallback';$('model-status').textContent=tr('चित्र मोड — 3D उपलब्ध छैन।','Picture mode — 3D unavailable.')}
}
function loadModel(model){
  const token=++loadToken;
  $('fallback-picture').hidden=false;
  $('model-status').textContent=tr('3D वस्तु लोड हुँदैछ…','Loading 3D object…');
  if(!glTFLoader||!THREE||!modelGroup){if(modelState==='fallback')$('model-status').textContent=tr('चित्र मोड','Picture mode');return}
  glTFLoader.load('./models/life/'+model+'.glb',glb=>{
    if(token!==loadToken)return;
    modelGroup.clear();
    currentModel=glb.scene;
    const bbox=new THREE.Box3().setFromObject(currentModel);
    const size=bbox.getSize(new THREE.Vector3()),center=bbox.getCenter(new THREE.Vector3());
    const scale=3.5/Math.max(.01,size.x,size.y,size.z);
    currentModel.position.sub(center);
    currentModel.scale.setScalar(scale);
    modelGroup.add(currentModel);
    $('fallback-picture').hidden=true;
    $('model-status').textContent=tr('औँलाले घुमाएर हेर्नुहोस्।','Drag to rotate.');
  },undefined,()=>{
    if(token!==loadToken)return;
    modelGroup.clear();currentModel=null;$('fallback-picture').hidden=false;
    $('model-status').textContent=tr('3D नखुले चित्र हेर्नुहोस्।','3D unavailable — picture shown.');
  });
}
$('life-lang').addEventListener('change',event=>{
  lang=event.target.value==='en'?'en':'ne';write('bal-sansar-language',lang);
  updateTexts();renderTopics();renderCards();if(selected)selectEntry(selected,false);
  renderDaily();renderSchedule();newQuestion();
});
$('age-buttons').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
  age=Number(b.dataset.age);category='all';updateTexts();renderTopics();renderCards();renderSchedule();newQuestion();
}));
$('find-card').addEventListener('input',e=>{search=e.target.value.trim().toLowerCase();renderCards()});
$('listen').addEventListener('click',()=>{if(selected)say(tr(selected.item[2]+'। '+selected.item[4],selected.item[1]+'. '+selected.item[3]))});
$('next').addEventListener('click',newQuestion);
$('rotate-left').addEventListener('click',()=>{if(modelGroup)modelGroup.rotation.y-=Math.PI/4});
$('rotate-right').addEventListener('click',()=>{if(modelGroup)modelGroup.rotation.y+=Math.PI/4});
updateTexts();renderTopics();renderCards();renderDaily();renderSchedule();newQuestion();initialize3d();
