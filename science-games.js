/* Science mini-games: ten different mechanics, one per level 1–10 of the Science subject.
   Facts used: Earth orbits the Sun; plants need water, sunlight, air and soil; water cycle =
   evaporation, condensation, precipitation, collection; animals are grouped by habitat or class.
   Uses game-kit.js (window.BalGameKit). No external assets, network or tracking. */
(function(root){
'use strict';
const K=root.BalGameKit;
const {el,btn,rint,board,status,instruct,sfx,ramp}=K;

const MODES=['sci-body','sci-solar','sci-animals','sci-plants','sci-water','sci-weather','sci-food','sci-living','sci-environment','sci-experiment'];

const META={
 'sci-body':{nameEn:'Human Body Explorer',nameNe:'मानव शरीर अन्वेषक',gameEn:'Organ Placement',gameNe:'अंग राख्ने खेल',color:'pink',scene:['HUMAN BODY','🧠 ❤️ 🫁',['#ffd6e6','#ffeef5']]},
 'sci-solar':{nameEn:'Solar System Adventure',nameNe:'सौर मण्डल यात्रा',gameEn:'Planet Order',gameNe:'ग्रह क्रम',color:'sky',scene:['SOLAR SYSTEM','☀️ 🌍 🪐',['#1f2a5a','#3d4f9a']]},
 'sci-animals':{nameEn:'Animal Classification',nameNe:'जनावर वर्गीकरण',gameEn:'Animal Groups',gameNe:'जनावर समूह',color:'green',scene:['ANIMAL GROUPS','🐄 🐟 🦅',['#d6f5c9','#eefbe6']]},
 'sci-plants':{nameEn:'Plant Growing',nameNe:'बिरुवा हुर्काउने',gameEn:'Grow the Plant',gameNe:'बिरुवा हुर्काउ',color:'green',scene:['PLANT GROWING','🌰 🌱 🌸',['#c9efd0','#f1fff3']]},
 'sci-water':{nameEn:'Water Cycle',nameNe:'पानीको चक्र',gameEn:'Water Cycle Steps',gameNe:'पानी चक्रका चरण',color:'sky',scene:['WATER CYCLE','☀️ ☁️ 🌧️',['#bfe6fb','#e8f7ff']]},
 'sci-weather':{nameEn:'Weather Explorer',nameNe:'मौसम अन्वेषक',gameEn:'Weather Dial',gameNe:'मौसम डायल',color:'lavender',scene:['WEATHER','🌬️ ⛈️ ❄️',['#e3dcfa','#f4f1ff']]},
 'sci-food':{nameEn:'Healthy Food',nameNe:'स्वस्थ खाना',gameEn:'Healthy Plate',gameNe:'स्वस्थ थाली',color:'orange',scene:['HEALTHY PLATE','🍎 🥦 🥛',['#ffe2c2','#fff5e8']]},
 'sci-living':{nameEn:'Living and Nonliving',nameNe:'जीवित र निर्जीव',gameEn:'Living Scan',gameNe:'जीवित खोज',color:'teal',scene:['LIVING?','🌳 🪨 🐞',['#c7f3ec','#effdfa']]},
 'sci-environment':{nameEn:'Environment Cleaning',nameNe:'वातावरण सफा',gameEn:'Clean the Park',gameNe:'पार्क सफा',color:'green',scene:['CLEAN PARK','🗑️ 🌳 🌸',['#d4f0c9','#f2fbea']]},
 'sci-experiment':{nameEn:'Science Experiment',nameNe:'विज्ञान प्रयोग',gameEn:'Predict and Test',gameNe:'अनुमान र परीक्षा',color:'gold',scene:['EXPERIMENT','🧪 ⚗️ 🔬',['#fff0b3','#fffbe6']]}
};

/* Shared layout helper: one round counter line and a play board. */
function frame(c,ne,en){instruct(c,ne,en);return {st:status(c),area:board(c)}}

/* Mistake allowance: a second difficulty knob. Level 1 forgives 11 wrong taps, level 10 only 2.
   miss() appends the remaining chances to the status line, or ends the game when they run out. */
function allowance(c,st,lvl,score,max){
 const tr=c.tr,allow=ramp(lvl,11,2);let n=0;
 const g={over:false,miss(){
  n++;
  if(n>allow){g.over=true;st.textContent=tr('⛔ गल्ती धेरै भए। खेल सकियो।','⛔ Too many mistakes. Game over.');c.finish(false,score(),max);return true}
  st.textContent+=' · ❤️ '+(allow-n);return false}};
 return g;
}

/* 1. Human Body Explorer — select an organ, then tap where it belongs on the body outline. */
const ORGANS=[
 {ne:'दिमाग',en:'Brain',e:'🧠',zone:1},
 {ne:'फोक्सो',en:'Lungs',e:'🫁',zone:3},
 {ne:'मुटु',en:'Heart',e:'❤️',zone:4},
 {ne:'पेट',en:'Stomach',e:'🍽️',zone:5},
 {ne:'मांसपेशी',en:'Muscles',e:'💪',zone:6},
 {ne:'हाड',en:'Bones',e:'🦴',zone:7}
];
function gameBody(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3,k=ramp(lvl,2,6),max=ROUNDS*k;
 const {st,area}=frame(c,'पहिले अंग छान्नुहोस्, त्यसपछि शरीरको सही भागमा थिच्नुहोस्।','Select an organ first, then tap the correct part of the body.');
 let round=0,score=0;
 const g=allowance(c,st,lvl,()=>score,max);
 function draw(){
  if(round===ROUNDS){finish(score>=Math.ceil(max*0.7),score,max);return}
  area.replaceChildren();
  const chosen=c.mixed(ORGANS).slice(0,k);
  let sel=null,left=k;const chips=[],zones=[];
  const row=el('div','m-items');
  chosen.forEach(o=>{
   const b=btn(o.e+' '+tr(o.ne,o.en),()=>{
    if(b.disabled)return;
    sel=o;chips.forEach(x=>{if(!x.disabled)x.className='g-button m-item'});
    b.className='g-button m-item m-sel';
    st.textContent=tr(o.ne+' शरीरको कुन भागमा हुन्छ?','Where does the '+o.en+' belong?');
   },'g-button m-item');
   b.organ=o;chips.push(b);row.append(b);
  });
  const body=el('div','m-body-grid');
  for(let z=0;z<9;z++){
   const zb=btn('·',()=>{
    if(zb.disabled||g.over)return;
    if(!sel){sfx(false);st.textContent=tr('पहिले अंग छान्नुहोस्।','Select an organ first.');return}
    if(sel.zone===z){
     score++;left--;sfx(true);zb.textContent=sel.e;zb.disabled=true;zb.className='g-button m-zone m-ok';
     chips.forEach(x=>{if(x.organ===sel){x.disabled=true;x.className='g-button m-item m-done'}});
     st.textContent=tr('✅ सही ठाउँ! ','✅ Correct place! ')+tr(sel.ne,sel.en);sel=null;
     if(left===0){round++;c.later(draw,900)}
    }else{sfx(false);st.textContent=tr('❌ त्यो ठाउँ मिलेन। अर्को भाग प्रयास गर्नुहोस्।','❌ Not that place. Try another part.');g.miss()}
   },'g-button m-zone','Body zone '+(z+1));
   zones.push(zb);body.append(zb);
  }
  area.append(row,body);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 2. Solar System Adventure — tap planets in distance order (closest first, farthest first at 7+). */
const PLANETS=[
 {ne:'बुध',en:'Mercury',e:'⚫'},{ne:'शुक्र',en:'Venus',e:'🟡'},{ne:'पृथ्वी',en:'Earth',e:'🌍'},{ne:'मंगल',en:'Mars',e:'🔴'},
 {ne:'बृहस्पति',en:'Jupiter',e:'🟤'},{ne:'शनि',en:'Saturn',e:'🪐'},{ne:'युरेनस',en:'Uranus',e:'🩵'},{ne:'नेप्च्युन',en:'Neptune',e:'🔷'}
];
function gameSolar(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3,n=ramp(lvl,3,8),far=lvl>=7,max=ROUNDS*n;
 const {st,area}=frame(c,far?'सूर्यबाट सबैभन्दा टाढाको ग्रहदेखि सुरु गरी ट्याप गर्नुहोस्।':'सूर्यको सबैभन्दा नजिकको ग्रहदेखि सुरु गरी ट्याप गर्नुहोस्।',
  far?'Tap the planets from FARTHEST to closest to the Sun.':'Tap the planets from CLOSEST to the Sun outward.');
 let round=0,score=0;
 const g=allowance(c,st,lvl,()=>score,max);
 function draw(){
  if(round===ROUNDS){finish(score>=Math.ceil(max*0.7),score,max);return}
  area.replaceChildren();
  const idx=c.mixed([0,1,2,3,4,5,6,7]).slice(0,n).sort((a,b)=>a-b);
  const order=far?idx.slice().reverse():idx;
  let next=0;
  const row=el('div','m-items');
  c.mixed(idx).forEach(i=>{
   const p=PLANETS[i];
   const b=btn(p.e+' '+tr(p.ne,p.en),()=>{
    if(b.disabled||g.over)return;
    if(i===order[next]){
     next++;score++;sfx(true);b.disabled=true;b.className='g-button m-done';b.textContent=next+'. '+p.e+' '+tr(p.ne,p.en);
     st.textContent=tr('✅ सही क्रम!','✅ Right order!');
     if(next===n){round++;c.later(draw,900)}
    }else{sfx(false);st.textContent=tr('❌ अर्को ग्रह होइन। सूर्यबाट दूरी सम्झनुहोस्।','❌ Not the next planet. Think about distance from the Sun.');g.miss()}
   },'g-button m-item');
   row.append(b);
  });
  area.append(el('p','g-big-icon','☀️'),row);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 3. Animal Classification — select an animal, then sort it into a habitat (levels 1–6) or class (7–10). */
const ANIMALS=[
 {ne:'गाई',en:'Cow',e:'🐄',hab:'Land',cls:'Mammal'},
 {ne:'माछा',en:'Fish',e:'🐟',hab:'Water',cls:'Fish'},
 {ne:'चरा',en:'Bird',e:'🐦',hab:'Air',cls:'Bird'},
 {ne:'सर्प',en:'Snake',e:'🐍',hab:'Land',cls:'Reptile'},
 {ne:'डल्फिन',en:'Dolphin',e:'🐬',hab:'Water',cls:'Mammal'},
 {ne:'चील',en:'Eagle',e:'🦅',hab:'Air',cls:'Bird'},
 {ne:'बाख्रा',en:'Goat',e:'🐐',hab:'Land',cls:'Mammal'},
 {ne:'शार्क',en:'Shark',e:'🦈',hab:'Water',cls:'Fish'}
];
const HABITAT_BINS={Land:['जमिन','Land','🟫'],Water:['पानी','Water','💧'],Air:['आकाश','Air','☁️']};
const CLASS_BINS={Mammal:['स्तनधारी','Mammal','🍼'],Bird:['चरा','Bird','🪶'],Fish:['माछा वर्ग','Fish','🐠'],Reptile:['सरीसृप','Reptile','🦎']};
function gameAnimals(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3,n=ramp(lvl,3,6),max=ROUNDS*n;
 const mode=lvl<=2?'hab2':lvl<=5?'hab':'cls';
 const key=a=>mode==='cls'?a.cls:a.hab;
 const bins=mode==='cls'?Object.keys(CLASS_BINS):mode==='hab2'?['Land','Water']:Object.keys(HABITAT_BINS);
 const pool=ANIMALS.filter(a=>bins.includes(key(a)));
 const {st,area}=frame(c,mode==='cls'?'पहिले जनावर छान्नुहोस्, त्यसपछि उसको वर्ग (स्तनधारी, चरा, माछा, सरीसृप) छान्नुहोस्।':'पहिले जनावर छान्नुहोस्, त्यसपछि उसको बासस्थान (जमिन, पानी, आकाश) छान्नुहोस्।',
  mode==='cls'?'Select an animal, then tap its class group (Mammal, Bird, Fish, Reptile).':'Select an animal, then tap the habitat where it lives (Land, Water, Air).');
 let round=0,score=0;
 const g=allowance(c,st,lvl,()=>score,max);
 function draw(){
  if(round===ROUNDS){finish(score>=Math.ceil(max*0.7),score,max);return}
  area.replaceChildren();
  const items=c.mixed(pool).slice(0,n);
  let sel=null,left=n;
  const row=el('div','m-items'),basket=el('div','m-baskets');
  const itemBtns=items.map(a=>{
   const b=btn(a.e+' '+tr(a.ne,a.en),()=>{
    if(b.disabled)return;
    sel=a;itemBtns.forEach(x=>{if(!x.disabled)x.className='g-button m-item'});
    b.className='g-button m-item m-sel';st.textContent=tr(a.ne+' कुन समूहमा?','Which group is the '+a.en+' in?');
   },'g-button m-item');
   b.animal=a;row.append(b);return b;
  });
  bins.forEach(name=>{
   const meta=mode==='cls'?CLASS_BINS[name]:HABITAT_BINS[name];
   const b=btn(meta[2]+' '+tr(meta[0],meta[1]),()=>{
    if(g.over)return;
    if(!sel){sfx(false);st.textContent=tr('पहिले जनावर छान्नुहोस्।','Select an animal first.');return}
    if(key(sel)===name){
     score++;left--;sfx(true);
     itemBtns.forEach(x=>{if(x.animal===sel){x.disabled=true;x.className='g-button m-item m-done';x.textContent=sel.e+' ✓'}});
     st.textContent=tr('✅ सही! ','✅ Correct! ')+tr(sel.ne,sel.en);sel=null;
     if(left===0){round++;c.later(draw,900)}
    }else{sfx(false);st.textContent=tr('❌ गलत समूह। फेरि सोच्नुहोस्।','❌ Wrong group. Think again.');g.miss()}
   },'g-button m-basket');
   basket.append(b);
  });
  area.append(row,basket);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 4. Plant Growing — tap what the seed needs (water, sunlight, air, soil) before time runs out. */
function gamePlants(c){
 const {host,tr,stage,finish,every}=c,lvl=stage.level;
 const NEEDS=[{e:'💧',ne:'पानी',en:'Water'},{e:'☀️',ne:'घाम',en:'Sunlight'},{e:'🌬️',ne:'हावा',en:'Air'},{e:'🟫',ne:'माटो',en:'Soil'}];
 const JUNK=[{e:'🍬',ne:'क्यान्डी',en:'Candy'},{e:'🧸',ne:'खेलौना',en:'Toy'},{e:'🍦',ne:'आइसक्रिम',en:'Ice cream'},{e:'👟',ne:'जुत्ता',en:'Shoe'}];
 const need=NEEDS.slice(0,ramp(lvl,2,4)),junkN=ramp(lvl,2,4);
 const GROW=['🌰 बीउ · Seed','🌱 दुसा · Sprout','🪴 बिरुवा · Sapling','🌸 फूल · Flower'];
 const {st,area}=frame(c,'बिरुवा हुर्काउन उसलाई चाहिने चीज थिच्नुहोस्। गलत चीजले जीवन घटाउँछ।','Tap what the plant needs to grow. Wrong items cost a life.');
 let remaining=need.slice(),lives=ramp(lvl,4,2),secs=ramp(lvl,90,30),done=false;
 const info=el('p','g-caption','');area.append(info);
 const tray=el('div','m-items');area.append(tray);
 const finishOnce=(win)=>{if(done)return;done=true;finish(win,need.length-remaining.length,need.length)};
 function redraw(){
  const progress=need.length-remaining.length;
  info.textContent=GROW[Math.min(3,Math.floor(progress*4/need.length))]+' · ❤️ '+lives+(secs?' · ⏱ '+secs:'');
  tray.replaceChildren();
  c.mixed([...remaining,...c.mixed(JUNK).slice(0,junkN)]).forEach(item=>{
   const isNeed=need.includes(item);
   tray.append(btn(item.e+' '+tr(item.ne,item.en),()=>{
    if(done)return;
    if(isNeed&&remaining.includes(item)){
     remaining=remaining.filter(x=>x!==item);sfx(true);
     st.textContent=tr('✅ '+item.ne+' दियो!','✅ Gave '+item.en+'!');
     if(remaining.length===0){st.textContent=tr('🌸 फूल फूल्यो!','🌸 The plant flowers!');finishOnce(true);return}
    }else{lives--;sfx(false);st.textContent=tr('❌ बिरुवालाई यो चाहिँदैन।','❌ The plant does not need this.');if(lives<=0){st.textContent=tr('🥀 बिरुवा ओइलायो।','🥀 The plant wilted.');finishOnce(false);return}}
    redraw();
   },'g-button m-item'));
  });
 }
 redraw();
 every(()=>{if(done)return;secs--;if(secs<=0){secs=0;redraw();st.textContent=tr('⏱ समय सकियो।','⏱ Time is up.');finishOnce(false);return}redraw()},1000);
}

/* 5. Water Cycle — tap the four steps in cycle order (starting point changes at levels 7–10). */
const WATER=[
 {ne:'वाष्पीकरण',en:'Evaporation',e:'☀️',info:['सूर्यको तापले पानी वाफ बन्छ।','The sun heats water and it turns into vapour.']},
 {ne:'संघनन',en:'Condensation',e:'☁️',info:['वाफ चिसिएर बादल बन्छ।','Vapour cools and forms clouds.']},
 {ne:'वर्षा',en:'Precipitation',e:'🌧️',info:['बादलबाट पानी वा हिउँ झर्छ।','Water or snow falls from clouds.']},
 {ne:'संकलन',en:'Collection',e:'🌊',info:['पानी नदी, ताल र समुद्रमा जम्मा हुन्छ।','Water collects in rivers, lakes and the sea.']},
 {ne:'वाष्पोत्सर्जन',en:'Transpiration',e:'🌿',info:['बिरुवाका पातबाट पानी वाफ बनेर निस्कन्छ।','Plants release water vapour from their leaves.']},
 {ne:'भूमिगत प्रवेश',en:'Infiltration',e:'🕳️',info:['पानी माटोभित्र छिर्दै गहिरो जान्छ।','Water seeps into the soil and underground.']}
];
/* Teaching order of the cycle (simplified): evaporation → transpiration → condensation → precipitation → collection → infiltration → back. */
const CYCLE=[0,4,1,2,3,5];
function gameWater(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3,n=ramp(lvl,3,6),max=ROUNDS*n;
 const {st,area}=frame(c,'पानीको चक्रका चरणहरू सही क्रममा थिच्नुहोस्।','Tap the water cycle steps in the correct order.');
 let round=0,score=0;
 const g=allowance(c,st,lvl,()=>score,max);
 function draw(){
  if(round===ROUNDS){finish(score>=Math.ceil(max*0.7),score,max);return}
  area.replaceChildren();
  const start=lvl>=5&&n<6?rint(c,0,5):0; /* a full six-step cycle always starts at evaporation (no hidden start) */
  const seq=Array.from({length:n},(_,k)=>CYCLE[(start+k)%6]);
  let next=0;
  const info=el('p','g-caption','');
  const row=el('div','m-items');
  c.mixed(seq).forEach(i=>{
   const s=WATER[i];
   const b=btn(s.e+' '+tr(s.ne,s.en),()=>{
    if(b.disabled||g.over)return;
    if(i===seq[next]){
     next++;score++;sfx(true);b.disabled=true;b.className='g-button m-done';b.textContent=next+'. '+s.e+' '+tr(s.ne,s.en);
     info.textContent=tr(s.info[0],s.info[1]);st.textContent=tr('✅ सही चरण!','✅ Right step!');
     if(next===n){round++;c.later(draw,1000)}
    }else{sfx(false);st.textContent=tr('❌ अर्को चरण होइन। चक्रको क्रम सम्झनुहोस्।','❌ Not the next step. Remember the cycle order.');g.miss()}
   },'g-button m-item');
   row.append(b);
  });
  area.append(info,row);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 6. Weather Explorer — turn the dial to the weather that matches the clue, then check. */
const WEATHER=[
 {id:'sunny',e:'☀️',ne:'घाम',en:'Sunny',clue:['आकाश खुला छ र घाम लागेको छ।','The sky is clear and sunny.']},
 {id:'cloudy',e:'☁️',ne:'बादल',en:'Cloudy',clue:['आकाश बादलले ढाकिएको छ।','The sky is covered with clouds.']},
 {id:'rainy',e:'🌧️',ne:'वर्षा',en:'Rainy',clue:['बादलबाट पानी झरिरहेको छ।','Water is falling from the clouds as rain.']},
 {id:'windy',e:'🌬️',ne:'हावा',en:'Windy',clue:['हावा तीव्र चलिरहेको छ, रुख हल्लिएका छन्।','Strong air movement makes trees sway.']},
 {id:'snowy',e:'❄️',ne:'हिउँ',en:'Snowy',clue:['पानी जमेर सेता टुक्रा झरिरहेका छन्।','Water freezes and white flakes fall.']},
 {id:'stormy',e:'⛈️',ne:'आँधी',en:'Stormy',clue:['गडगडाहट र चट्याङसहित ठूलो वर्षा हुन्छ।','Thunder, lightning and heavy rain.']}
];
function gameWeather(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=ramp(lvl,3,6),states=WEATHER.slice(0,ramp(lvl,3,6));
 const {st,area}=frame(c,'सुराग पढ्नुहोस् र डायल घुमाएर सही मौसम छान्नुहोस्, त्यसपछि ✓ थिच्नुहोस्।','Read the clue, turn the dial to the matching weather, then press ✓.');
 let round=0,score=0;
 const g=allowance(c,st,lvl,()=>score,ROUNDS);
 function draw(){
  if(round===ROUNDS){finish(score>=Math.ceil(ROUNDS*0.75),score,ROUNDS);return}
  area.replaceChildren();
  const target=c.mixed(states)[0];
  let p=0;
  const clue=el('p','g-caption',tr(target.clue[0],target.clue[1]));
  const face=el('div','g-big-icon',states[0].e),label=el('p','g-caption',tr(states[0].ne,states[0].en));
  const show=()=>{face.textContent=states[p].e;label.textContent=tr(states[p].ne,states[p].en)};
  const dial=el('div','m-tools');
  dial.append(btn('◀',()=>{p=(p-1+states.length)%states.length;show()},'g-button m-key','Previous weather'),face,btn('▶',()=>{p=(p+1)%states.length;show()},'g-button m-key','Next weather'));
  area.append(clue,dial,label,btn(tr('✓ जाँच गर्नुहोस्','✓ Check'),()=>{
   if(g.over)return;
   if(states[p].id===target.id){score++;sfx(true);st.textContent=tr('✅ सही मौसम!','✅ Correct weather!');round++;c.later(draw,900)}
   else{sfx(false);st.textContent=tr('❌ फेरि सुराग पढ्नुहोस्।','❌ Read the clue again.');g.miss()}
  },'g-button m-ok'));
  show();
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 7. Healthy Food — build a plate with one food from each group; junk food ruins the score. */
const FOOD_GROUPS=[
 {ne:'अन्न',en:'Grains',items:[{e:'🍚',ne:'भात',en:'Rice'},{e:'🍞',ne:'रोटी',en:'Bread'}]},
 {ne:'तरकारी',en:'Vegetables',items:[{e:'🥦',ne:'ब्रोकाउली',en:'Broccoli'},{e:'🥕',ne:'गाजर',en:'Carrot'}]},
 {ne:'फलफूल',en:'Fruits',items:[{e:'🍎',ne:'स्याउ',en:'Apple'},{e:'🍌',ne:'केरा',en:'Banana'}]},
 {ne:'प्रोटिन',en:'Protein',items:[{e:'🥚',ne:'अण्डा',en:'Egg'},{e:'🫘',ne:'दाल',en:'Lentils'}]},
 {ne:'दूध',en:'Dairy',items:[{e:'🥛',ne:'दूध',en:'Milk'},{e:'🧀',ne:'चिज',en:'Cheese'}]}
];
const JUNK_FOOD=[{e:'🍟',ne:'चिप्स',en:'Chips'},{e:'🥤',ne:'सफ्ट ड्रिंक',en:'Soda'},{e:'🍩',ne:'डोनट',en:'Donut'}];
function gameFood(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=ramp(lvl,2,4),g=ramp(lvl,3,5),junkN=ramp(lvl,1,3),max=ROUNDS*g;
 const {st,area}=frame(c,'हरेक समूहबाट एउटा स्वस्थ खाना थालमा राख्नुहोस्। जंक फुड नराख्नुहोस्।','Put one healthy food from each group on the plate. Do not add junk food.');
 let round=0,score=0,junkTaken=0;
 const lim=allowance(c,st,lvl,()=>Math.max(0,score-junkTaken),max);
 function draw(){
  if(round===ROUNDS){finish(score-junkTaken>=Math.ceil(max*0.7),Math.max(0,score-junkTaken),max);return}
  area.replaceChildren();
  const groups=c.mixed(FOOD_GROUPS).slice(0,g);
  const filled=new Set();
  const plate=el('p','g-caption','');
  const tray=el('div','m-items');
  const update=()=>{plate.textContent=tr('🍽️ थाली: ','🍽️ Plate: ')+(filled.size?[...filled].map(i=>tr(groups[i].ne,groups[i].en)).join(', '):tr('खाली','empty'))+' · '+filled.size+' / '+g};
  const items=[];
  groups.forEach((grp,i)=>grp.items.forEach(f=>items.push({f,i,junk:false})));
  c.mixed(JUNK_FOOD).slice(0,junkN).forEach(j=>items.push({f:j,i:-1,junk:true}));
  c.mixed(items).forEach(it=>{
   const b=btn(it.f.e+' '+tr(it.f.ne,it.f.en),()=>{
    if(b.disabled||lim.over)return;
    if(it.junk){junkTaken++;sfx(false);st.textContent=tr('❌ जंक फुड! थालमा राखिएन।','❌ Junk food! Not on the healthy plate.');lim.miss();return}
    if(filled.has(it.i)){sfx(false);st.textContent=tr('यो समूह थालमा छ। अर्को समूह छान्नुहोस्।','That group is already on the plate.');lim.miss();return}
    filled.add(it.i);score++;sfx(true);b.disabled=true;b.className='g-button m-done';
    st.textContent=tr('✅ राम्रो छनोट!','✅ Healthy choice!');update();
    if(filled.size===g){round++;c.later(draw,900)}
   },'g-button m-item');
   tray.append(b);
  });
  area.append(plate,tray);update();
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 8. Living and Nonliving — tap every living thing in the scene; three wrong taps end the round. */
const LIVING=[['🌳','रूख','Tree'],['🐸','भ्यागुता','Frog'],['🐞','लाढे','Ladybird'],['🌷','फूल','Flower'],['🐟','माछा','Fish'],['🐦','चरा','Bird'],['🍄','च्याउ','Mushroom']];
const NONLIVING=[['🪨','ढुङ्गा','Stone'],['💧','पानीको थोपा','Water drop'],['🪑','कुर्सी','Chair'],['🚗','गाडी','Car'],['🔥','आगो','Fire'],['☁️','बादल','Cloud'],['🧱','इँट','Brick']];
function gameLiving(c){
 const {host,tr,stage,finish,every}=c,lvl=stage.level,ROUNDS=3,L=ramp(lvl,3,5),total=ramp(lvl,8,12),wrongLimit=ramp(lvl,3,2),max=ROUNDS*L;
 const {st,area}=frame(c,'जीवित चीजहरू (बढ्ने, खाना खाने, सास फेर्ने) मात्र थिच्नुहोस्। '+wrongLimit+' पटक गलत भए दौर सकिन्छ।','Tap only LIVING things (they grow, eat and breathe). '+wrongLimit+' wrong taps end the round.');
 let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=Math.ceil(max*0.7),score,max);return}
  area.replaceChildren();
  const living=c.mixed(LIVING).slice(0,L),other=c.mixed(NONLIVING).slice(0,total-L);
  const cells=c.mixed([...living.map(x=>({x,live:true})),...other.map(x=>({x,live:false}))]);
  let found=0,wrong=0,done=false,secs=ramp(lvl,60,30);
  const grid=el('div','m-count-grid');
  const timer=el('p','g-caption','');
  const endRound=(ok)=>{if(done)return;done=true;if(ok){round++;score+=found;c.later(draw,900)}else{round++;c.later(draw,900)}};
  cells.forEach(cell=>{
   const b=btn(cell.x[0],()=>{
    if(done||b.disabled)return;
    if(cell.live){b.disabled=true;b.className='g-button m-done';found++;sfx(true);st.textContent=tr('✅ जीवित! ','✅ Living! ')+tr(cell.x[1],cell.x[2]);
     if(found===L){st.textContent=tr('✅ सबै जीवित चीजहरू भेटियो!','✅ All living things found!');endRound(true)}
    }else{wrong++;sfx(false);st.textContent=tr('❌ यो निर्जीव हो। ','❌ That is nonliving. ')+tr(cell.x[1],cell.x[2]);
     if(wrong>=wrongLimit){st.textContent=tr('⛔ गलत धेरै भयो। दौर सकियो।','⛔ Too many wrong taps. Round over.');endRound(false)}}
   },'g-button m-tile',tr(cell.x[1],cell.x[2]));
   grid.append(b);
  });
  area.append(timer,grid);
  if(secs){const tick=()=>{if(done)return;secs--;timer.textContent='⏱ '+secs;if(secs<=0){st.textContent=tr('⏱ समय सकियो।','⏱ Time is up.');endRound(false)}};tick();every(tick,1000)}
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 9. Environment Cleaning — sweep litter from the park grid within a limited number of sweeps. */
function gameEnvironment(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,BOARDS=ramp(lvl,2,3),natureP=ramp(lvl,10,30)/100,extraSweeps=ramp(lvl,4,0);
 const {st,area}=frame(c,'कुहिएको फोहोर (🗑️) सङ्कलन गर्नुहोस्। रूख र फूल (🌳 🌸) नछुनुहोस्। सीमित पटक मात्र सफा गर्न सकिन्छ।','Clear the litter (🗑️). Do not touch trees or flowers. You have a limited number of sweeps.');
 let boardNo=0,cleaned=0,mistakes=0;
 function draw(){
  if(boardNo===BOARDS){finish(mistakes<=2,cleaned,cleaned+mistakes);return}
  area.replaceChildren();
  const N=ramp(lvl,3,5);
  const cells=[];
  for(let i=0;i<N*N;i++){
   const r=c.rand();
   const nature=r<natureP?(c.rand()<0.5?'🌳':'🌸'):null;
   const litter=!nature&&r<0.6?rint(c,1,ramp(lvl,1,3)):0;
   cells.push({litter,nature});
  }
  let litterLeft=cells.reduce((s,x)=>s+x.litter,0);
  const sweepsMax=litterLeft+extraSweeps;
  let sweeps=0,over=false;
  const info=el('p','g-caption','');
  const grid=el('div','m-geo-grid');
  grid.className='m-park-grid';
  const paint=()=>{info.textContent=tr('🗑️ बाँकी: ','🗑️ Left: ')+litterLeft+' · '+tr('झाडु: ','Sweeps: ')+(sweepsMax-sweeps)};
  cells.forEach(cell=>{
   const b=btn(cell.nature||(cell.litter?'🗑️ '+cell.litter:'·'),()=>{
    if(over||b.disabled)return;
    sweeps++;
    if(cell.nature){mistakes++;sfx(false);st.textContent=tr('❌ रूख/फूल नछुनुहोस्!','❌ Do not touch trees or flowers!')}
    else if(cell.litter){cell.litter--;litterLeft--;cleaned++;sfx(true);st.textContent=tr('✅ सफा भयो!','✅ Cleaned!');b.textContent=cell.litter?'🗑️ '+cell.litter:'✨';}
    else{st.textContent=tr('यहाँ फोहोर छैन।','Nothing to clean here.')}
    if(litterLeft===0){over=true;boardNo++;st.textContent=tr('🌿 पार्क सफा भयो!','🌿 The park is clean!');c.later(draw,1000);paint();return}
    if(sweeps>=sweepsMax){over=true;mistakes+=3;st.textContent=tr('⛔ झाडु सकियो। फेरि प्रयास गर्नुहोस्।','⛔ Out of sweeps. Try again.');boardNo++;c.later(draw,1000);return}
    paint();
   },'g-button m-geo','Park cell '+(cells.indexOf(cell)+1));
   grid.append(b);
  });
  area.append(info,grid);paint();
  st.textContent=tr('पार्क ','Park ')+(boardNo+1)+' / '+BOARDS;
 }
 draw();
}

/* 10. Science Experiment — set water and sunlight, predict the plant height, then run the experiment.
   Simple model used by the game: height = 2 × water + sun + 1 (a teaching rule, not a biology model). */
function gameExperiment(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3,vars=ramp(lvl,1,3),two=vars>=2,three=vars>=3,predict=lvl>=7;
 const {st,area}=frame(c,'पानी, घाम र मल मिलाएर लक्ष्य उचाइ बनाउनुहोस्। नियम: उचाइ = २×पानी + घाम + मल + १ (नप्रयोग गरिएको घाम १ र मल ० मानिन्छ)','Set the factors to reach the target height. Rule: height = 2×water + sun + fertilizer + 1 (unused sun counts as 1, unused fertilizer as 0)');
 let round=0,won=0;
 const tries=ramp(lvl,11,2); /* second difficulty knob: experiment runs allowed per round */
 function draw(){
  if(round===ROUNDS){finish(won>=2,won,ROUNDS);return}
  area.replaceChildren();
  const tw=rint(c,0,3),ts=two?rint(c,0,3):1,tf=three?rint(c,0,2):0,target=2*tw+ts+tf+1;
  const v={w:0,s:two?0:1,f:0};let runs=0;
  const val={w:el('span','m-val',String(v.w)),s:el('span','m-val',String(v.s)),f:el('span','m-val',String(v.f))};
  const ctrl=(name,key)=>{
   const row=el('div','m-tools');
   row.append(el('span','',name),btn('−',()=>{if(v[key]>0){v[key]--;val[key].textContent=String(v[key])}},'g-button m-key','−'),val[key],
    btn('+',()=>{if(v[key]<3){v[key]++;val[key].textContent=String(v[key])}},'g-button m-key','+'));
   return row;
  };
  const height=()=>2*v.w+v.s+v.f+1;
  const runExperiment=()=>{
   runs++;const h=height();
   if(h===target){won++;sfx(true);st.textContent=tr('🌱 लक्ष्य पुग्यो! उचाइ ','🌱 Target reached! Height ')+h;round++;c.later(draw,1000);return}
   sfx(false);
   st.textContent=tr('उचाइ '+h+'। ','Height '+h+'. ')+(h<target?tr('अझ अग्लो चाहिन्छ — पानी वा घाम बढाउनुहोस्।','Too short — add water or sun.'):tr('धेरै अग्लो भयो — घटाउनुहोस्।','Too tall — reduce water or sun.'));
   if(runs>=tries){round++;st.textContent+=tr(' प्रयास सकियो।',' Out of tries.');c.later(draw,1000)}
  };
  const controls=el('div','m-panel');
  controls.append(ctrl('💧 '+tr('पानी','Water'),'w'));
  if(two)controls.append(ctrl('☀️ '+tr('घाम','Sun'),'s'));
  if(three)controls.append(ctrl('🌾 '+tr('मल','Fertilizer'),'f'));
  area.append(el('p','g-caption',tr('🎯 लक्ष्य उचाइ: ','🎯 Target height: ')+target),controls);
  if(predict){
   const kp=K.keypad(c,n=>{
    if(n!==height()){sfx(false);st.textContent=tr('❌ अनुमान मिलेन। फेरि सोच्नुहोस्।','❌ Prediction does not match the rule. Think again.');kp.clear();return}
    st.textContent=tr('✅ अनुमान सही! प्रयोग चलाउँदै…','✅ Good prediction! Running…');runExperiment();
   });
   area.append(el('p','g-instruction',tr('पहिले उचाइको अनुमान लेख्नुहोस्, त्यसपछि ✓।','First type your predicted height, then ✓.')),kp.node);
  }else{
   area.append(btn(tr('▶ प्रयोग चलाउनुहोस्','▶ Run experiment'),runExperiment,'g-button m-ok'));
  }
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

const GAMES={
 'sci-body':gameBody,'sci-solar':gameSolar,'sci-animals':gameAnimals,'sci-plants':gamePlants,'sci-water':gameWater,
 'sci-weather':gameWeather,'sci-food':gameFood,'sci-living':gameLiving,'sci-environment':gameEnvironment,'sci-experiment':gameExperiment
};
root.BalScienceGames={MODES,META,run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown science mini-game: '+mode);fn(ctx)}};
})(window);
