/* Interactive Blender-built GLB viewer and 3D games.
   Python/Blender is used at build time, not in the children's browser.
   No tracking, accounts, uploads or remote progress storage. */
const ITEMS = [
  ['A','Apple','स्याउ','🍎'],['B','Ball','बल','⚽'],['C','Cat','बिरालो','🐈'],
  ['D','Dog','कुकुर','🐕'],['E','Elephant','हात्ती','🐘'],['F','Fish','माछा','🐟'],
  ['G','Grapes','अङ्गुर','🍇'],['H','House','घर','🏠'],['I','Ice Cream','आइसक्रिम','🍦'],
  ['J','Jug','जग','🫗'],['K','Kite','चङ्गा','🪁'],['L','Lion','सिंह','🦁'],
  ['M','Mango','आँप','🥭'],['N','Nest','गुँड','🪺'],['O','Orange','सुन्तला','🍊'],
  ['P','Parrot','सुगा','🦜'],['Q','Queen','रानी','👑'],['R','Rabbit','खरायो','🐇'],
  ['S','Sun','सूर्य','☀️'],['T','Tiger','बाघ','🐅'],['U','Umbrella','छाता','☂️'],
  ['V','Van','भ्यान','🚐'],['W','Watch','घडी','⌚'],['X','Xylophone','जाइलोफोन','🎼'],
  ['Y','Yak','चौँरी गाई','🐂'],['Z','Zebra','जेब्रा','🦓']
];
const MSG = {
  en: {
    eyebrow:'✨ Learn with Blender 3D',title:'3D Learning World',
    subtitle:'Explore original 3D ABCD objects, rotate them, hear the English words and learn their Nepali meanings.',
    ages:'Ages', ageTitle:'Choose age group', letters:'Explore A–Z models', meaning:'Nepali meaning',
    gameTitle:'🎮 3D Games', modes:['Find word','Find letter','Count'],
    next:'Next challenge →', listen:'🔊 Listen', note:'3D models are generated with Blender Python at deployment. 3D viewing requires WebGL and first-time internet access for Three.js; an emoji fallback appears if unavailable. No accounts or personal data are collected.',
    loading:'Loading 3D object…', offline:'3D unavailable. Picture fallback is shown.',
    drag:'Drag to rotate the 3D model.', stars:'stars',
    objectQuestion:'Which English word matches this 3D object?',
    letterQuestion:'Which letter starts the English word for ',
    countQuestion:'How many objects can you see?',
    right:'🌟 Correct! +5 stars', wrong:'Try again. Correct answer: '
  },
  ne: {
    eyebrow:'✨ Blender बाट बनेको 3D सिकाइ',title:'3D सिकाइ संसार',
    subtitle:'3D ABCD वस्तु हेर्नुहोस्, घुमाउनुहोस्, अंग्रेजी उच्चारण सुन्नुहोस् र नेपाली अर्थ सिक्नुहोस्।',
    ages:'उमेर', ageTitle:'उमेर समूह', letters:'A–Z 3D वस्तुहरू', meaning:'नेपाली अर्थ',
    gameTitle:'🎮 3D खेलहरू', modes:['शब्द चिनौँ','अक्षर चिनौँ','गन्न सिकौँ'],
    next:'अर्को खेल →', listen:'🔊 सुनौँ', note:'3D वस्तु Blender Python बाट प्रकाशन गर्दा तयार हुन्छन्। पहिलो पटक 3D खोल्न Internet र WebGL चाहिन्छ। नचल्दा चित्र देखिन्छ। कुनै Account वा व्यक्तिगत जानकारी सङ्कलन गरिँदैन।',
    loading:'3D वस्तु खोलिँदै…', offline:'3D खोल्न सकिएन। चित्र देखाइएको छ।',
    drag:'औँलाले घुमाएर हेर्नुहोस्।',stars:'तारा',
    objectQuestion:'यो 3D वस्तुको अंग्रेजी नाम के हो?',
    letterQuestion:'यसको अंग्रेजी शब्द कुन अक्षरबाट सुरु हुन्छ? ',
    countQuestion:'कति वटा वस्तु छन्?',
    right:'🌟 सही! +५ तारा',wrong:'फेरि प्रयास गरौँ। सही उत्तर: '
  }
};
const el=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,String(value))}catch{}};
let lang=read('bal-sansar-language','en')==='ne'?'ne':'en';
let age=4,active=0,mode='object',question=null,answered=false;
let stars=Math.max(0,Number(read('bal-sansar-3d-stars','0'))||0);
let engine=null,scene=null,viewer=null,camera=null,root=null,controls=null,loader=null;
let currentObject=null,loadNumber=0,count3d=1;
let animation=0,dragStart=null,userSpin=0;
const dynamicURL = i => './models/'+ITEMS[i][0]+'.glb';
const t=key=>MSG[lang][key];
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function say(word){
  if(!('speechSynthesis' in window))return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(word);u.lang='en-US';u.rate=age===4?.77:age===7?.87:1;speechSynthesis.speak(u)}catch{}
}
function stamp(){
  el('score-display').textContent='⭐ '+stars+' '+t('stars');
  el('age-display').textContent=t('ages')+' '+(age===4?'4–6':age===7?'7–9':'10–12');
}
function setModel(i){
  active=i;
  const entry=ITEMS[active];
  el('chosen-letter').textContent=entry[0]+' '+entry[0].toLowerCase();
  el('chosen-word').textContent=entry[1];
  el('chosen-meaning').textContent=t('meaning')+': '+entry[2];
  el('model-fallback').textContent=entry[3];
  el('model-fallback').hidden=false;
  document.querySelectorAll('[data-letter]').forEach(btn=>{
    const yes=btn.dataset.letter===entry[0];
    btn.classList.toggle('active',yes);
    btn.setAttribute('aria-pressed',String(yes));
  });
  const params=new URL(window.location.href);
  params.searchParams.set('letter',entry[0]);
  window.history.replaceState(null,'',params);
  loadModel();
}
function setAge(n){
  age=[4,7,10].includes(n)?n:4;
  document.querySelectorAll('[data-age]').forEach(btn=>{
    const yes=Number(btn.dataset.age)===age;
    btn.classList.toggle('selected-age',yes);
    btn.setAttribute('aria-pressed',String(yes));
  });
  stamp();
  newQuestion();
}
function renderLanguage(){
  document.documentElement.lang=lang;
  el('world-language').value=lang;
  for(const [id,key] of [
    ['eyebrow','eyebrow'],['world-title','title'],['world-subtitle','subtitle'],
    ['age-title','ageTitle'],['letters-title','letters'],['game-title','gameTitle'],
    ['next-question','next'],['say-word','listen'],['model-note','note']
  ])el(id).textContent=t(key);
  document.querySelectorAll('[data-mode]').forEach((b,i)=>b.textContent=t('modes')[i]);
  stamp();
  el('chosen-meaning').textContent=t('meaning')+': '+ITEMS[active][2];
  const status=el('model-status');
  if(status.dataset.unavailable==='true')status.textContent=t('offline');
  else if(currentObject)status.textContent=t('drag');
  else status.textContent=t('loading');
  if(question)renderQuestion();
}
function renderLetters(){
  const host=el('letter-grid');
  for(const [i,item] of ITEMS.entries()){
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.letter=item[0];
    btn.textContent=item[0];
    btn.setAttribute('aria-label',item[0]+': '+item[1]+', '+item[2]);
    btn.addEventListener('click',()=>{setModel(i);newQuestion()});
    host.append(btn);
  }
}
function choices(correct,all,qty){
  return shuffle([correct,...shuffle(all.filter(x=>x!==correct)).slice(0,qty-1)]);
}
function newQuestion(randomize=false){
  answered=false;
  const pool=ITEMS;
  const selected=randomize?pool[Math.floor(Math.random()*pool.length)]:pool[active];
  if(mode==='count'){
    count3d=1+Math.floor(Math.random()*(age===4?4:age===7?6:9));
    question={i:ITEMS.indexOf(selected),answer:String(count3d),
      choices:choices(String(count3d),Array.from({length:10},(_,i)=>String(i+1)),age===4?2:4),
      heading:t('countQuestion')};
  }else if(mode==='letter'){
    question={i:ITEMS.indexOf(selected),answer:selected[0],
      choices:choices(selected[0],ITEMS.map(x=>x[0]),age===4?2:age===7?3:4),
      heading:t('letterQuestion')+selected[1]+' ('+selected[2]+')'};
  }else{
    question={i:ITEMS.indexOf(selected),answer:selected[1],
      choices:choices(selected[1],ITEMS.map(x=>x[1]),age===4?2:age===7?3:4),
      heading:t('objectQuestion')};
  }
  el('game-feedback').textContent='';
  renderQuestion();
  setModel(question.i);
}
function renderQuestion(){
  if(!question)return;
  question.heading=mode==='count'?t('countQuestion'):mode==='letter'?
    t('letterQuestion')+ITEMS[question.i][1]+' ('+ITEMS[question.i][2]+')':t('objectQuestion');
  el('game-question').textContent=question.heading;
  const host=el('game-options');
  host.replaceChildren();
  for(const choice of question.choices){
    const btn=document.createElement('button');
    btn.type='button';
    btn.textContent=choice;
    btn.disabled=answered;
    if(answered&&choice===question.answer)btn.classList.add('good');
    btn.addEventListener('click',()=>selectAnswer(choice));
    host.append(btn);
  }
}
function selectAnswer(choice){
  if(answered||!question)return;
  answered=true;
  const ok=choice===question.answer;
  const feedback=el('game-feedback');
  if(ok){
    stars+=5;write('bal-sansar-3d-stars',stars);stamp();
    feedback.textContent=t('right');
    feedback.className='feedback good';
    say(ITEMS[question.i][1]);
  }else{
    feedback.textContent=t('wrong')+question.answer;
    feedback.className='feedback bad';
  }
  renderQuestion();
}
async function initializeViewer(){
  const status=el('model-status');
  try {
    const [THREE,{GLTFLoader},{OrbitControls}]=await Promise.all([
      import('three'),import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/controls/OrbitControls.js')
    ]);
    const mount=el('model-viewport');
    viewer=THREE;
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(40,1,.1,100);
    camera.position.set(4.8,3.5,6.3);
    engine=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    engine.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
    engine.outputColorSpace=THREE.SRGBColorSpace;
    mount.append(engine.domElement);
    scene.add(new THREE.AmbientLight(0xffffff,2.4));
    const light=new THREE.DirectionalLight(0xffffff,2.8);light.position.set(-3,6,5);scene.add(light);
    root=new THREE.Group();scene.add(root);
    controls=new OrbitControls(camera,engine.domElement);
    controls.enablePan=false;controls.enableDamping=true;
    controls.minDistance=3.2;controls.maxDistance=13;
    controls.target.set(0,.1,0);
    loader=new GLTFLoader();
    const resize=()=>{if(!engine)return;const w=mount.clientWidth||400,h=mount.clientHeight||360;camera.aspect=w/h;camera.updateProjectionMatrix();engine.setSize(w,h)};
    new ResizeObserver(resize).observe(mount);resize();
    const frame=()=>{
      animation=requestAnimationFrame(frame);
      if(document.hidden||!engine)return;
      if(root)root.rotation.y+=.003;
      controls.update();
      engine.render(scene,camera);
    };
    frame();
    loadModel();
  } catch(error){
    status.dataset.unavailable='true';
    status.textContent=t('offline');
    console.warn('3D viewer not available; illustration fallback active.',error?.message);
  }
}
let sourceObject=null;
function disposeRoot(){
  if(root){
    while(root.children.length)root.remove(root.children[0]);
  }
  sourceObject=null;
}
function loadModel(){
  if(!loader||!viewer||!root)return;
  const index=active,token=++loadNumber;
  el('model-status').dataset.unavailable='false';
  el('model-status').textContent=t('loading');
  loader.load(dynamicURL(index), gltf=>{
    if(token!==loadNumber)return;
    disposeRoot();
    sourceObject=gltf.scene;
    const bbox=new viewer.Box3().setFromObject(sourceObject);
    const size=bbox.getSize(new viewer.Vector3());
    const center=bbox.getCenter(new viewer.Vector3());
    const longest=Math.max(size.x,size.y,size.z,0.001);
    sourceObject.position.sub(center);
    sourceObject.scale.setScalar(3.1/longest);
    if(mode==='count'){
      for(let n=0;n<count3d;n++){
        const clone=sourceObject.clone(true);
        const col=n%3,row=Math.floor(n/3);
        clone.scale.multiplyScalar(.43);
        clone.position.set((col-1)*1.65, (row-1)*.96,0);
        root.add(clone);
      }
    }else{
      root.add(sourceObject);
    }
    el('model-fallback').hidden=true;
    el('model-status').textContent=t('drag');
  },undefined,()=>{
    if(token!==loadNumber)return;
    disposeRoot();
    el('model-fallback').hidden=false;
    el('model-status').dataset.unavailable='true';
    el('model-status').textContent=t('offline');
  });
}
renderLetters();
const queryLetter=new URL(location.href).searchParams.get('letter')?.toUpperCase();
const start=Math.max(0,ITEMS.findIndex(x=>x[0]===queryLetter));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
  mode=b.dataset.mode;
  document.querySelectorAll('[data-mode]').forEach(x=>{
    x.classList.toggle('active',x===b);
    x.setAttribute('aria-pressed',String(x===b));
  });
  newQuestion();
}));
document.querySelectorAll('[data-age]').forEach(b=>b.addEventListener('click',()=>setAge(Number(b.dataset.age))));
el('world-language').addEventListener('change',event=>{
  lang=event.target.value==='ne'?'ne':'en';
  write('bal-sansar-language',lang);
  renderLanguage();
});
el('say-word').addEventListener('click',()=>say(ITEMS[active][1]));
el('rotate-left').addEventListener('click',()=>{if(root)root.rotation.y-=Math.PI/5});
el('rotate-right').addEventListener('click',()=>{if(root)root.rotation.y+=Math.PI/5});
el('next-question').addEventListener('click',()=>newQuestion(true));
renderLanguage();
setModel(start);
setAge(4);
initializeViewer();
