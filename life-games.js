/* Daily Life mini-games: ten different mechanics, one per level 1–10 of the Daily Life subject.
   Each game has ten levels: numbers, counts and time limits step through ramp(level, lo, hi).
   Levels 1–2 Pre-K, 3 KG, 4–5 Grades 1–2, 6–7 Grades 3–5, 8–10 Grades 6–8 (design ladder, not official alignment).
   Requires game-kit.js (window.BalGameKit) to be loaded first. No external assets or tracking. */
(function(root){
'use strict';
const K=root.BalGameKit;
const MODES=['life-teeth','life-eating','life-handwash','life-road','life-school','life-routine','life-habits','life-phone','life-home','life-shopping'];
const META={
 'life-teeth':{nameEn:'Brush Your Teeth',nameNe:'दाँत माझौँ',gameEn:'Teeth Sweep',gameNe:'दाँत सफा खेल',color:'sky',scene:['BRUSH YOUR TEETH','🦷 🪥',['#cfeefe','#f2fbff']]},
 'life-eating':{nameEn:'Healthy Eating',nameNe:'स्वस्थ खानपान',gameEn:'Healthy Plate',gameNe:'स्वस्थ प्लेट',color:'green',scene:['HEALTHY EATING','🥦 🍎 🥛',['#d4f5dc','#f3fff6']]},
 'life-handwash':{nameEn:'Hand Washing',nameNe:'हात धुने',gameEn:'Clean Hands Steps',gameNe:'हात धुने क्रम',color:'teal',scene:['HAND WASHING','🧼 💧',['#c9f3ef','#effffc']]},
 'life-road':{nameEn:'Road Crossing',nameNe:'बाटो पार',gameEn:'Safe Crossing',gameNe:'सुरक्षित बाटो',color:'orange',scene:['ROAD CROSSING','🚦 🚗 🧒',['#ffe2b8','#fff6ea']]},
 'life-school':{nameEn:'School Preparation',nameNe:'विद्यालय तयारी',gameEn:'Pack My Bag',gameNe:'झोला तयार',color:'gold',scene:['SCHOOL PREPARATION','🎒 📘',['#fff0b3','#fffbe6']]},
 'life-routine':{nameEn:'Daily Routine',nameNe:'दैनिक दिनचर्या',gameEn:'Time Match',gameNe:'समय मिलाउ',color:'lavender',scene:['DAILY ROUTINE','⏰ 🌙',['#e3dcfa','#f4f1ff']]},
 'life-habits':{nameEn:'Good Habits',nameNe:'राम्रा बानी',gameEn:'Habit Stars',gameNe:'बानी ताराहरू',color:'pink',scene:['GOOD HABITS','⭐ 📚 🥛',['#f7d3ea','#fdeef7']]},
 'life-phone':{nameEn:'Mobile Phone Safety',nameNe:'मोबाइल सुरक्षा',gameEn:'Keep It Private',gameNe:'निजी राख्नुहोस्',color:'sky',scene:['PHONE SAFETY','📱 🔒',['#cfe6ff','#eef6ff']]},
 'life-home':{nameEn:'Home Safety',nameNe:'घर सुरक्षा',gameEn:'Hazard Hunt',gameNe:'खतरा खोज',color:'warm',scene:['HOME SAFETY','🏠 ⚠️',['#ffd9c4','#fff1e8']]},
 'life-shopping':{nameEn:'Shopping Adventure',nameNe:'किनमेल साहसिक',gameEn:'Change Please',gameNe:'फिर्ता दिनुहोस्',color:'gold',scene:['SHOPPING ADVENTURE','🛒 🪙',['#fff0b3','#fffbe6']]}
};

const ramp=K.ramp;
const shuffle=(c,a)=>c.mixed(a);
const pick=(c,a,n)=>shuffle(c,a).slice(0,n);

/* 1. Brush Your Teeth — sweep each tooth zone the required number of times before time runs out. */
function teeth(c){
 const {host,tr,stage,finish,every}=c,L=stage.level;
 const zones=ramp(L,4,10),need=ramp(L,1,3);let secs=ramp(L,70,25);
 const total=zones*need;let cleaned=0,done=false;
 K.instruct(c,'हरेक दाँतमा ब्रस गर्नुहोस् (🟫 = अझै मैलो)। समय सकिनु अघि सबै दाँत सफा गर्नुहोस्।','Sweep each tooth (🟫 = still dirty). Clean every tooth before time runs out.');
 const st=K.status(c),area=K.board(c),timer=K.el('p','g-caption','');
 const grid=K.el('div','life-zone-grid');
 const left=new Array(zones).fill(need),zoneBtns=[];
 const paint=()=>zoneBtns.forEach((b,i)=>{b.textContent=left[i]?'🦷 '+'🟫'.repeat(left[i]):'🦷 ✨'});
 const finishNow=(win)=>{if(done)return;done=true;finish(win,cleaned,total)};
 for(let i=0;i<zones;i++){
  const b=K.btn('',()=>{
   if(done)return;
   if(left[i]===0){secs=Math.max(0,secs-2);K.sfx(false);st.textContent=tr('यो दाँत पहिल्यै सफा छ। ❌ २ सेकेन्ड गयो।','This tooth is already clean. ❌ 2 seconds lost.');return}
   left[i]--;cleaned++;K.sfx(true);
   st.textContent=left[i]?tr('🪥 राम्रो! अझै माझ्नुहोस्।','🪥 Good! Keep brushing.'):tr('✨ यो दाँत चम्क्यो!','✨ This tooth sparkles!');
   paint();
   if(cleaned===total){st.textContent=tr('🎉 सबै दाँत सफा!','🎉 All teeth clean!');finishNow(true)}
  },'g-button life-zone','Tooth '+(i+1));
  zoneBtns.push(b);grid.append(b);
 }
 const tick=()=>{
  if(done)return;
  timer.textContent='⏱ '+secs+' '+tr('सेकेन्ड','s');
  if(secs<=0){st.textContent=tr('⏰ समय सकियो।','⏰ Time is up.');finishNow(false);return}
  secs--;
 };
 area.append(timer,grid);paint();tick();every(tick,1000);
}

/* 2. Healthy Eating — put healthy foods on the plate; sugary foods are strikes. */
const HEALTHY=[['🥦','ब्रोकाउली','Broccoli'],['🥕','गाजर','Carrot'],['🍎','स्याउ','Apple'],['🥚','अण्डा','Egg'],['🍚','भात','Rice'],['🥛','दूध','Milk'],['🍌','केरा','Banana'],['🫘','दाल','Lentils']];
const SUGARY=[['🍩','डोनट','Donut'],['🍬','क्यान्डी','Candy'],['🥤','सोडा','Soda'],['🍫','चकलेट','Chocolate'],['🍟','चिप्स','Chips'],['🍭','लोलिपप','Lollipop'],['🍰','केक','Cake'],['🧁','कपकेक','Cupcake'],['🍪','बिस्कुट','Cookie'],['🍦','आइसक्रिम','Ice cream']];
function eating(c){
 const {host,tr,stage,finish}=c,L=stage.level;
 const target=ramp(L,2,6),size=ramp(L,6,15),max=3;
 const healthy=pick(c,HEALTHY,target+1),sugary=pick(c,SUGARY,size-(target+1));
 const items=shuffle(c,[...healthy.map(x=>({x,ok:true})),...sugary.map(x=>({x,ok:false}))]);
 let plate=0,strikes=0,done=false;
 K.instruct(c,'स्वस्थ खाना 🍽️ मा राख्नुहोस्। चिनी भएको खाना नराख्नुहोस्। ३ पटक गलत भए खेल सकिन्छ।','Put healthy foods on the plate. Do not pick sugary foods. Three mistakes end the game.');
 const st=K.status(c),area=K.board(c),plateEl=K.el('p','g-caption','');
 const tray=K.el('div','life-tray');
 const refresh=()=>{plateEl.textContent='🍽️ '+plate+' / '+target};
 items.forEach(({x,ok})=>{
  const b=K.btn(x[0]+' '+tr(x[1],x[2]),()=>{
   if(done||b.disabled)return;
   if(ok){b.disabled=true;b.className='g-button life-food life-picked';plate++;K.sfx(true);refresh();
    st.textContent=tr('✅ स्वस्थ! ','✅ Healthy! ')+x[1];
    if(plate>=target){done=true;st.textContent=tr('🎉 प्लेट तयार!','🎉 Plate ready!');finish(true,plate,target)}
   }else{
    strikes++;K.sfx(false);
    st.textContent=tr('❌ यो चिनी भएको खाना हो। बाँकी मौका: ','❌ That is sugary. Chances left: ')+(max-strikes);
    if(strikes>=max){done=true;st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');finish(false,plate,target)}
   }
  },'g-button life-food');
  tray.append(b);
 });
 area.append(plateEl,tray);refresh();
 st.textContent=tr('स्वस्थ खाना छान्नुहोस्।','Pick the healthy foods.');
}

/* 3. Hand Washing — tap the steps in order; scrubbing needs several taps. */
const STEPS={
 wet:['💧','हात भिजाउनुहोस्','Wet your hands'],
 soap:['🧼','साबुन लगाउनुहोस्','Add soap'],
 scrub:['🙌','२० सेकेन्ड रगड्नुहोस्','Scrub for 20 seconds'],
 rinse:['🚰','राम्ररी पानीले धुनुहोस्','Rinse well'],
 dry:['🧻','सफा कपडाले पुछ्नुहोस्','Dry with a clean towel']
};
function handwash(c){
 const {host,tr,stage,finish}=c,L=stage.level;
 const n=ramp(L,3,5);
 const order=n===3?['wet','soap','rinse']:n===4?['wet','soap','scrub','rinse']:['wet','soap','scrub','rinse','dry'];
 const reps=ramp(L,2,8),rounds=ramp(L,1,2),max=ramp(L,11,2); /* wrong-order chances: 11 at level 1, 2 at level 10 */
 let round=0,pos=0,strikes=0,score=0,scrubs=0,done=false;
 const total=order.length*rounds;
 K.instruct(c,'हात धुने क्रम मिलाउनुहोस्: पहिले धेरै चरण, त्यसपछि अर्को। क्रम बिग्रिएमा ❌।','Tap the hand-washing steps in the correct order. A wrong order gives a ❌.');
 const st=K.status(c),area=K.board(c),list=K.el('div','life-steps');
 area.append(list);
 const finishNow=(win)=>{if(done)return;done=true;finish(win,score,total)};
 function draw(){
  list.replaceChildren();
  const expect=order[pos];
  // Remaining steps are shown in shuffled order; only the expected one is correct.
  shuffle(c,order.slice(pos)).forEach(k=>{
   const b=K.btn(STEPS[k][0]+' '+tr(STEPS[k][1],STEPS[k][2]),()=>{
    if(done)return;
    if(k!==expect){strikes++;K.sfx(false);st.textContent=tr('❌ अहिले यो चरण होइन। बाँकी मौका: ','❌ Not this step yet. Chances left: ')+(max-strikes);
     if(strikes>=max){st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');finishNow(false)}return}
    if(k==='scrub'){
     scrubs++;b.textContent=STEPS.scrub[0]+' '+tr('रगड्नुहोस्','Scrub')+' '+scrubs+'/'+reps;
     if(scrubs<reps){K.sfx(true);st.textContent=tr('🙌 राम्रो! अझै रगड्नुहोस्।','🙌 Good! Keep scrubbing.');return}
    }
    K.sfx(true);score++;pos++;
    st.textContent=tr('✅ सही क्रम!','✅ Correct order!');
    if(pos===order.length){
     round++;pos=0;scrubs=0;
     if(round===rounds){st.textContent=tr('🎉 हात सफा भयो!','🎉 Hands are clean!');finishNow(strikes<=1);return}
     st.textContent=tr('🎉 अर्को पटक हात धुनुहोस्।','🎉 Wash again for the next round.');
    }
    draw();
   },'g-button life-step');
   list.append(b);
  });
 }
 draw();
}

/* 4. Road Crossing — cross lanes only on green, when the car is not in the danger zone. */
function road(c){
 const {host,tr,stage,finish,every}=c,L=stage.level;
 const lanes=ramp(L,2,6),max=5,speedBoost=ramp(L,10,25)/10,greenTicks=ramp(L,10,6),redTicks=ramp(L,5,3);
 let pos=0,strikes=0,done=false,phase=0,green=true,ticks=0;
 const cars=[];for(let i=0;i<lanes;i++)cars.push({x:c.rand(),v:(0.02+c.rand()*0.03)*speedBoost});
 K.instruct(c,'🟢 हरियो बत्ती र गाडी टाढा हुँदा मात्र कदम हाल्नुहोस्। सबै बाटो पार गर्नुहोस्।','Step forward only on green and when no car is near. Cross all lanes.');
 const st=K.status(c),area=K.board(c),light=K.el('p','g-caption',''),lanesBox=K.el('div','life-road');
 const carEls=[];
 for(let i=0;i<lanes;i++){
  const row=K.el('div','life-lane');
  const car=K.el('span','life-car','🚗');carEls.push(car);row.append(car);lanesBox.append(row);
 }
 const kid=K.el('p','g-caption','');
 const stepBtn=K.btn(tr('👣 कदम हाल्नुहोस्','👣 Step forward'),()=>{
  if(done)return;
  if(!green){strikes++;K.sfx(false);st.textContent=tr('🔴 रातो बत्ती! पर्खनुहोस्। बाँकी मौका: ','🔴 Red light! Wait. Chances left: ')+(max-strikes);}
  else if(cars[pos].x>0.35&&cars[pos].x<0.65){strikes++;K.sfx(false);st.textContent=tr('🚗 गाडी आउँदैछ! पर्खनुहोस्। बाँकी मौका: ','🚗 A car is coming! Wait. Chances left: ')+(max-strikes);}
  else{pos++;K.sfx(true);st.textContent=tr('✅ राम्रो! ','✅ Safe step! ')+pos+' / '+lanes;
   if(pos===lanes){done=true;st.textContent=tr('🎉 बाटो पार भयो!','🎉 You crossed the road!');finish(true,pos,lanes);return}}
  if(strikes>=max&&!done){done=true;st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');finish(false,pos,lanes)}
  render();
 },'g-button life-step');
 const render=()=>{
  light.textContent=green?tr('🟢 हरियो — अहिले पार गर्न सकिन्छ','🟢 Green — you may cross'):tr('🔴 रातो — पर्खनुहोस्','🔴 Red — wait');
  kid.textContent='🧒 '+tr('बाटो: ','Road: ')+pos+' / '+lanes;
  cars.forEach((cr,i)=>{carEls[i].style.left=Math.round(cr.x*100)+'%'});
 };
 const tick=()=>{
  if(done)return;
  cars.forEach(cr=>{cr.x=(cr.x+cr.v)%1});
  ticks++;
  const limit=green?greenTicks:redTicks;
  if(ticks>=limit){ticks=0;green=!green}
  render();
 };
 area.append(light,lanesBox,kid,stepBtn);
 render();every(tick,400);
}

/* 5. School Preparation — pack only what today's timetable needs. */
const BOOKS=[['📘','गणित','Math'],['📗','नेपाली','Nepali'],['📙','अंग्रेजी','English'],['🔬','विज्ञान','Science'],['🎨','कला','Art'],['⚽','खेलकुद','PE']];
const JUNK=[['🧸','खेलौना','Toy'],['🎮','गेम','Game console'],['📺','रिमोट','TV remote'],['🍭','क्यान्डी','Candy'],['🦖','डाइनोसर','Dinosaur'],['🛏️','तकिया','Pillow'],['🪀','योयो','Yoyo'],['🚂','खेलौना रेल','Toy train'],['🧩','पजल','Puzzle'],['🪁','चङ्गा','Kite'],['🎈','बेलुन','Balloon']];
function school(c){
 const {host,tr,stage,finish}=c,L=stage.level;
 const n=ramp(L,2,5),spare=ramp(L,2,11),max=3;
 const books=pick(c,BOOKS,n);
 const needed=[...books.map(b=>({x:b,ok:true})),{x:['💧','पानीको बोतल','Water bottle'],ok:true}];
 const junk=pick(c,JUNK,spare).map(x=>({x,ok:false}));
 const items=shuffle(c,[...needed,...junk]);
 let left=needed.length,strikes=0,done=false;
 K.instruct(c,'आजको समय तालिकाका किताब र पानीको बोतल मात्र झोलामा राख्नुहोस्।','Pack only today\'s books and the water bottle. Leave the toys and games out.');
 const st=K.status(c),area=K.board(c);
 area.append(K.el('p','g-caption',tr('🗓️ आज: ','🗓️ Today: ')+books.map(b=>b[0]+' '+b[1]).join(' · ')+' · 💧'));
 const bag=K.el('p','g-caption',tr('🎒 झोलामा: ','🎒 In bag: ')+'0');
 const grid=K.el('div','life-tray');
 let inBag=0;
 items.forEach(({x,ok})=>{
  const b=K.btn(x[0]+' '+tr(x[1],x[2]),()=>{
   if(done||b.disabled)return;
   if(ok){b.disabled=true;left--;inBag++;K.sfx(true);bag.textContent=tr('🎒 झोलामा: ','🎒 In bag: ')+inBag;
    st.textContent=tr('✅ ठीक छ! ','✅ Good! ')+x[1];
    if(left===0){done=true;st.textContent=tr('🎉 झोला तयार!','🎉 Bag is ready!');finish(true,inBag,needed.length)}
   }else{strikes++;K.sfx(false);st.textContent=tr('❌ आज चाहिँदैन। बाँकी मौका: ','❌ Not needed today. Chances left: ')+(max-strikes);
    if(strikes>=max){done=true;st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');finish(false,inBag,needed.length)}}
  },'g-button life-food');
  grid.append(b);
 });
 area.append(bag,grid);
}

/* 6. Daily Routine — match each activity card to its time slot (two taps per match). */
const TASKS=[['⏰','उठ्ने','Wake up','6:00'],['🪥','दाँत माझ्ने','Brush teeth','6:10'],['🍳','नास्ता','Breakfast','6:30'],['🎒','झोला तयार','Pack bag','7:00'],['🚌','विद्यालय जाने','Go to school','7:15'],['📚','गृहकार्य','Homework','16:00'],['🍲','बेलुकाको खाना','Dinner','19:00'],['🌙','सुत्ने','Go to bed','20:30'],['🍱','दिउँसोको खाना','Lunch','12:30'],['⚽','बाहिर खेल्ने','Play outside','17:00'],['🛁','नुहाउने','Take a bath','18:00']];
function routine(c){
 const {host,tr,stage,finish}=c,L=stage.level;
 const n=ramp(L,2,11),max=4;
 const picked=pick(c,TASKS,n);
 const times=shuffle(c,picked.map(p=>p[3]));
 let selected=null,matched=0,strikes=0,done=false;
 K.instruct(c,'पहिले काम छान्नुहोस्, त्यसपछि त्यो काम हुने समय छान्नुहोस्।','First tap an activity, then tap the time it happens.');
 const st=K.status(c),area=K.board(c);
 const taskRow=K.el('div','life-tray'),timeRow=K.el('div','life-tray');
 const taskBtns=[];
 picked.forEach(p=>{
  const b=K.btn(p[0]+' '+tr(p[1],p[2]),()=>{
   if(done||b.disabled)return;
   taskBtns.forEach(x=>x.classList.remove('life-sel'));
   selected={p,b};b.classList.add('life-sel');
   st.textContent=tr('अब यो कामको समय छान्नुहोस्।','Now tap the time for this activity.');
  },'g-button life-food');
  taskBtns.push(b);taskRow.append(b);
 });
 times.forEach(tm=>{
  const b=K.btn('⏰ '+tm,()=>{
   if(done||b.disabled)return;
   if(!selected){st.textContent=tr('पहिले काम छान्नुहोस्।','Pick an activity first.');return}
   if(selected.p[3]===tm){
    selected.b.disabled=true;selected.b.className='g-button life-food life-picked';b.disabled=true;
    matched++;K.sfx(true);selected=null;st.textContent=tr('✅ मिल्यो! ','✅ Matched! ')+matched+' / '+n;
    if(matched===n){done=true;st.textContent=tr('🎉 दिनचर्या तयार!','🎉 Routine complete!');finish(true,matched,n)}
   }else{
    strikes++;K.sfx(false);st.textContent=tr('❌ यो समय मिल्दैन। बाँकी मौका: ','❌ That time does not match. Chances left: ')+(max-strikes);
    selected.b.classList.remove('life-sel');selected=null;
    if(strikes>=max){done=true;st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');finish(false,matched,n)}
   }
  },'g-button life-food');
  timeRow.append(b);
 });
 area.append(taskRow,timeRow);
}

/* 7. Good Habits — tap good habits as they pop up in 3×3 tiles; tap bad ones and lose a star. */
const GOOD=[['🥛','पानी पिउनु','Drink water'],['📚','पढ्नु','Read'],['🧹','घरको काम','Help at home'],['🙏','धन्यवाद भन्नु','Say thank you'],['🛏️','समयमै सुत्नु','Sleep on time']];
const BAD=[['📺','धेरै टिभी','Too much TV'],['🍭','धेरै मीठो','Too many sweets'],['🎮','लामो गेम','Long gaming']];
function habits(c){
 const {host,tr,stage,finish,every}=c,L=stage.level;
 const target=ramp(L,5,14),spawnEvery=ramp(L,3,2),ttl=ramp(L,5,3);
 let secs=ramp(L,40,30),ticks=0,stars=0,done=false;
 const cells=new Array(9).fill(null);
 K.instruct(c,'🥛📚🧹 राम्रा बानी छिटोछिटो थिच्नुहोस्। 📺🍭🎮 खराब बानी नथिच्नुहोस्।','Tap good habits when they pop up. Avoid bad habits. Reach the star goal in time.');
 const st=K.status(c),area=K.board(c),timer=K.el('p','g-caption',''),score=K.el('p','g-caption','');
 const grid=K.el('div','life-habit-grid'),tiles=[];
 const refresh=()=>{score.textContent='⭐ '+stars+' / '+target};
 for(let i=0;i<9;i++){
  const b=K.btn('·',()=>{
   if(done)return;
   const cell=cells[i];
   if(!cell)return;
   cells[i]=null;b.textContent='·';
   if(cell.good){stars++;K.sfx(true);st.textContent=tr('⭐ राम्रो बानी! ','⭐ Good habit! ')+cell.label;
    if(stars>=target){done=true;st.textContent=tr('🎉 लक्ष्य पुग्यो!','🎉 Goal reached!');finish(true,stars,target)}}
   else{stars=Math.max(0,stars-1);K.sfx(false);st.textContent=tr('❌ खराब बानी! ⭐ घट्यो।','❌ Bad habit! A star was lost.')}
   refresh();
  },'g-button life-tile','Tile '+(i+1));
  tiles.push(b);grid.append(b);
 }
 const spawn=()=>{
  const empty=cells.map((v,i)=>v?-1:i).filter(i=>i>=0);
  if(!empty.length)return;
  const i=empty[Math.floor(c.rand()*empty.length)];
  const good=c.rand()<0.7;
  const item=good?pick(c,GOOD,1)[0]:pick(c,BAD,1)[0];
  cells[i]={good,ttl,label:tr(item[1],item[2])};
  tiles[i].textContent=item[0];
 };
 const tick=()=>{
  if(done)return;
  ticks++;
  if(ticks%2===0){
   if(secs<=0){done=true;st.textContent=tr('⏰ समय सकियो।','⏰ Time is up.');finish(false,stars,target);return}
   secs--;timer.textContent='⏱ '+secs+' '+tr('सेकेन्ड','s');
  }
  cells.forEach((cell,i)=>{if(cell){cell.ttl--;if(cell.ttl<=0){cells[i]=null;tiles[i].textContent='·'}}});
  if(ticks%spawnEvery===0)spawn();
 };
 area.append(timer,score,grid);
 refresh();timer.textContent='⏱ '+secs+' '+tr('सेकेन्ड','s');
 every(tick,500);
}

/* 8. Mobile Phone Safety — select the private details (never shared online), then send. */
const INFO=[['🏠','घरको ठेगाना','Home address',1],['📞','फोन नम्बर','Phone number',1],['🏫','स्कुलको नाम','School name',1],['🎂','जन्म मिति','Birth date',1],['📸','ठाउँ देखिने फोटो','Photo showing place',1],['🎨','मनपर्ने रंग','Favorite color',0],['🐶','पाल्तु जनावरको नाम','Pet name',0],['🍕','मनपर्ने खाना','Favorite food',0],['⚽','मनपर्ने खेल','Favorite sport',0],['🦸','मनपर्ने सुपरहिरो','Favorite hero',0],['📺','मनपर्ने कार्टुन','Favorite cartoon',0],['🎵','मनपर्ने गीत','Favorite song',0],['🐘','मनपर्ने जनावर','Favorite animal',0],['🍎','मनपर्ने फल','Favorite fruit',0],['🌸','मनपर्ने फूल','Favorite flower',0],['📖','मनपर्ने कथा','Favorite story',0]];
function phone(c){
 const {host,tr,stage,finish}=c,L=stage.level;
 const privateN=ramp(L,2,5),safeN=ramp(L,2,11),max=2;
 const privates=pick(c,INFO.filter(x=>x[3]===1),privateN);
 const publics=pick(c,INFO.filter(x=>x[3]===0),safeN);
 const items=shuffle(c,[...privates.map(x=>({x,p:true})),...publics.map(x=>({x,p:false}))]);
 const chosen=new Set();let strikes=0,done=false;
 K.instruct(c,'🔒 निजी जानकारी (ठेगाना, फोन, स्कुल, जन्म मिति, ठाउँ देखिने फोटो) मात्र छान्नुहोस्, त्यसपछि 📤 थिच्नुहोस्। सबै निजी छान्नुपर्छ।','Tap only the private details (address, phone, school, birth date, photos that show where you are), then press Send.');
 const st=K.status(c),area=K.board(c),msg=K.el('p','g-caption','');
 const grid=K.el('div','life-tray');const btns=[];
 const refresh=()=>{const names=items.filter(it=>chosen.has(it)).map(it=>it.x[1]);msg.textContent=tr('📱 सन्देश: ','📱 Message: ')+(names.length?names.join(', '):'—')};
 items.forEach(it=>{
  const b=K.btn(it.x[0]+' '+tr(it.x[1],it.x[2]),()=>{
   if(done)return;
   if(chosen.has(it)){chosen.delete(it);b.className='g-button life-food';b.setAttribute('aria-pressed','false')}
   else{chosen.add(it);b.className='g-button life-food life-sel';b.setAttribute('aria-pressed','true')}
   K.sfx(true);refresh();
  },'g-button life-food');
  btns.push(b);grid.append(b);
 });
 const send=K.btn(tr('📤 पठाउनुहोस्','📤 Send'),()=>{
  if(done)return;
  const ok=items.every(it=>chosen.has(it)===it.p);
  if(ok){done=true;K.sfx(true);st.textContent=tr('🎉 सुरक्षित! निजी जानकारी रोकियो।','🎉 Safe! Private details were kept back.');finish(true,privateN,privateN);return}
  strikes++;K.sfx(false);
  const shared=items.some(it=>chosen.has(it)&&!it.p);
  st.textContent=shared?tr('❌ सार्वजनिक जानकारी छान्नु भएन। बाँकी मौका: ','❌ You picked something that is fine to share. Chances left: '):tr('❌ अझै निजी जानकारी बाँकी छ। बाँकी मौका: ','❌ Some private details are missing. Chances left: ');
  st.textContent+=(max-strikes);
  if(strikes>=max){done=true;st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');finish(false,0,privateN)}
 },'g-button life-send','Send');
 area.append(msg,grid,send);refresh();
}

/* 9. Home Safety — find the hazards in the room before time runs out. */
const HAZARDS=[['🔌','खुला सकेट','Open socket'],['🔪','चक्कु','Knife'],['💊','औषधि','Medicine'],['🕯️','खुला आगो','Open flame'],['🧴','सफाइको लिक्विड','Cleaning liquid']];
const SAFE=[['🧸','खेलौना','Toy'],['📚','किताब','Book'],['🪴','बिरुवा','Plant'],['🛏️','ओछ्यान','Bed'],['🧦','मोजा','Socks'],['🥛','दूध','Milk'],['🧺','कपडाको टोकरी','Laundry basket'],['🪑','कुर्सी','Chair']];
function home(c){
 const {host,tr,stage,finish,every}=c,L=stage.level;
 const h=ramp(L,2,5),size=ramp(L,8,13),max=3;let secs=ramp(L,70,25),found=0,strikes=0,done=false;
 K.instruct(c,'घरमा खतरा भएका वस्तु थिच्नुहोस्। सुरक्षित वस्तु थिचे ❌ हुन्छ।','Tap the dangerous things in this room. Tapping a safe item gives a ❌.');
 const st=K.status(c),area=K.board(c),timer=K.el('p','g-caption',''),score=K.el('p','g-caption','');
 const items=shuffle(c,[...pick(c,HAZARDS,h).map(x=>({x,hz:true})),...pick(c,SAFE,size-h).map(x=>({x,hz:false}))]);
 const grid=K.el('div','life-room-grid');
 const refresh=()=>{score.textContent='⚠️ '+found+' / '+h};
 const finishNow=(win)=>{if(done)return;done=true;finish(win,found,h)};
 items.forEach(it=>{
  const b=K.btn(it.x[0],()=>{
   if(done||b.disabled)return;
   if(it.hz){b.disabled=true;b.textContent='✅';b.className='g-button life-tile life-picked';found++;K.sfx(true);
    st.textContent=tr('⚠️ खतरा भेटियो: ','⚠️ Hazard found: ')+tr(it.x[1],it.x[2]);refresh();
    if(found===h){st.textContent=tr('🎉 घर सुरक्षित बनाउनुभयो!','🎉 You made the room safe!');finishNow(true)}
   }else{
    strikes++;secs=Math.max(0,secs-3);K.sfx(false);
    st.textContent=tr('❌ यो सुरक्षित छ। ३ सेकेन्ड गयो। बाँकी मौका: ','❌ That is safe. 3 seconds lost. Chances left: ')+(max-strikes);
    if(strikes>=max){st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');finishNow(false)}
   }
  },'g-button life-tile','Household item');
  b.dataset.kind=it.hz?'hazard':'safe';
  grid.append(b);
 });
 const tick=()=>{
  if(done)return;
  if(secs<=0){st.textContent=tr('⏰ समय सकियो।','⏰ Time is up.');finishNow(false);return}
  timer.textContent='⏱ '+secs+' '+tr('सेकेन्ड','s');
  secs--;
 };
 area.append(timer,score,grid);refresh();tick();every(tick,1000);
}

/* 10. Shopping Adventure — give the exact change using coins after each purchase. */
function shopping(c){
 const {host,tr,stage,finish}=c,L=stage.level;
 const note=ramp(L,20,100),lo=ramp(L,3,40),hi=Math.min(ramp(L,12,95),note-1),rounds=ramp(L,4,6);
 const COINS=[50,20,10,5,2,1];
 let round=0,score=0,strikes=0,done=false;
 K.instruct(c,'सामानको मूल्य घटाएर फिर्ता रकम सिक्का थिचेर पुर्‍याउनुहोस्। बढी भयो भने सिक्का फिर्ता हुन्छ।','Pay with the note, then tap coins to make the exact change. Too much is undone.');
 const st=K.status(c),area=K.board(c);
 function draw(){
  area.replaceChildren();
  const price=K.rint(c,lo,hi),change=note-price;
  let got=0;
  const info=K.el('p','g-caption',tr('🛒 सामानको मूल्य: रु '+price+' · तपाईंले दिएको: रु '+note,'🛒 Item price: Rs '+price+' · You paid: Rs '+note));
  const due=K.el('p','g-caption',tr('फिर्ता चाहिने: रु '+change,'Change due: Rs '+change));
  const have=K.el('p','g-cart-total',tr('तपाईंको फिर्ता: रु 0','Your change: Rs 0'));
  const coinRow=K.el('div','life-coins');
  COINS.forEach(v=>{
   coinRow.append(K.btn('🪙 '+v,()=>{
    if(done)return;
    if(got+v>change){strikes++;K.sfx(false);st.textContent=tr('❌ अलि धेरै! सिक्का फिर्ता भयो।','❌ Too much! The coin was returned.');return}
    got+=v;K.sfx(true);have.textContent=tr('तपाईंको फिर्ता: रु ','Your change: Rs ')+got;
    if(got===change){
     score++;round++;st.textContent=tr('✅ ठीक फिर्ता! ','✅ Exact change! ')+round+' / '+rounds;
     if(round===rounds){done=true;st.textContent=tr('🎉 किनमेल सकियो!','🎉 Shopping done!');finish(score>=rounds-1,score,rounds);return}
     c.later(draw,700);
    }
   },'g-button life-coin'));
  });
  const clear=K.btn(tr('↺ मेटाउनुहोस्','↺ Clear'),()=>{if(done)return;got=0;have.textContent=tr('तपाईंको फिर्ता: रु 0','Your change: Rs 0')},'g-button life-undo');
  area.append(info,due,have,coinRow,clear);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+rounds;
 }
 draw();
}

const FNS={'life-teeth':teeth,'life-eating':eating,'life-handwash':handwash,'life-road':road,'life-school':school,'life-routine':routine,'life-habits':habits,'life-phone':phone,'life-home':home,'life-shopping':shopping};
root.BalLifeGames={MODES,META,STEPS,run:(mode,ctx)=>{const fn=FNS[mode];if(!fn)throw Error('Unknown daily-life game: '+mode);fn(ctx)}};
})(window);
