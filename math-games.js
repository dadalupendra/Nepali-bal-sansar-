/* Mathematics mini-games: ten different play mechanics, one per level 1–10 of the Math subject.
   Each game is fully playable with mouse, touch and keyboard, shows Nepali + English instructions,
   gives correct/incorrect feedback with a short sound effect, and reports win/score through ctx.finish.
   No external assets, network calls or tracking. */
(function(root){
'use strict';
const K=root.BalGameKit,ramp=K.ramp;
const MODES=['math-count','math-bridge','math-crossout','math-race','math-deal','math-pizza','math-coins','math-geometry','math-path','math-treasure'];

const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n};
const btn=(label,fn,cls='g-button',aria)=>{const b=el('button',cls,label);b.type='button';if(aria)b.setAttribute('aria-label',aria);b.addEventListener('click',fn);return b};
const rint=(c,lo,hi)=>lo+Math.floor(c.rand()*(hi-lo+1));
const board=c=>{const b=el('div','g-play-board');c.host.append(b);return b};
const status=c=>{const p=el('p','g-status','');p.setAttribute('role','status');p.setAttribute('aria-live','polite');c.host.append(p);return p};
const instruct=(c,ne,en)=>c.host.append(el('p','g-instruction',c.tr(ne,en)));

/* Short Web Audio tone; silently skipped where audio is unavailable or blocked. */
function sfx(ok){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  const ctx=sfx.ctx||(sfx.ctx=new AC());
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type='sine';osc.frequency.value=ok?660:170;
  gain.gain.setValueAtTime(0.15,ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.25);
  osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+0.26);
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

/* 1. Number Adventure — tap every picture that matches the number asked. */
function gameCount(c){
 const {host,tr,stage,finish}=c, max=ramp(stage.level,4,12);
 const sets=[['🍎','🍌'],['⭐','🌙'],['🐟','🐠'],['🌸','🍄']];
 instruct(c,'लेखिएको सङ्ख्या बराबर सही चित्र थिच्नुहोस्। गलत चित्र नथिच्नुहोस्।','Tap exactly the number of pictures shown. Avoid the wrong pictures.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===5){finish(score>=4,score,5);return}
  area.replaceChildren();
  const [target,other]=sets[round%sets.length],n=rint(c,1,max),extra=rint(c,1,Math.min(4,max));
  const tiles=c.mixed([...Array(n).fill(target),...Array(extra).fill(other)]);
  let found=0,wrong=0,done=false;
  const title=el('h3','g-caption',tr('🔢 '+n+' वटा '+target+' थिच्नुहोस्','🔢 Tap '+n+' '+target));
  const grid=el('div','m-count-grid');
  tiles.forEach(item=>{
   const b=btn(item,()=>{
    if(done||b.disabled)return;
    if(item===target){b.disabled=true;b.classList.add('m-done');found++;sfx(true);
     if(found===n){done=true;if(!wrong)score++;st.textContent=tr('✅ सही! अर्को चरण...','✅ Correct! Next round...');c.later(draw,700)}
    }else{wrong++;sfx(false);st.textContent=tr('❌ त्यो चित्र होइन। '+target+' छान्नुहोस्।','❌ Not that one. Pick '+target+'.')}
   },'m-tile');
   grid.append(b);
  });
  area.append(title,grid);
  st.textContent='⭐ '+score+' / 5 · '+tr('दौर ','Round ')+(round+1);
  round++;
 }
 draw();
}

/* 2. Addition Island — solve additions on the keypad; each correct answer builds a bridge plank. */
function gameBridge(c){
 const {host,tr,stage,finish}=c, max=ramp(stage.level,4,30);
 instruct(c,'जोड्नुहोस् र सही उत्तर लेख्नुहोस्। ५ वटा पुल-पाटा बनाउनुहोस्। ३ पटक गलत भए खेल सकिन्छ।','Add the numbers and type the answer. Build 5 bridge planks. Three wrong answers end the game.');
 const st=status(c),area=board(c);let planks=0,wrongs=0;
 function draw(){
  if(planks>=5){finish(true,planks,5);return}
  if(wrongs>=3){finish(false,planks,5);return}
  area.replaceChildren();
  const a=rint(c,1,max),b=rint(c,1,max);
  const row=el('div','m-bridge');
  for(let i=0;i<5;i++)row.append(el('span',i<planks?'m-plank m-built':'m-plank',i<planks?'🪵':'⬜'));
  const kp=keypad(c,v=>{
   if(v===a+b){planks++;sfx(true);st.textContent=tr('🌉 पुल बन्यो!','🌉 Plank built!');draw()}
   else{wrongs++;sfx(false);st.textContent=tr('❌ फेरि प्रयास गर्नुहोस्। बाँकी मौका: ','❌ Try again. Chances left: ')+(3-wrongs);kp.clear();if(wrongs>=3)draw()}
  });
  area.append(el('h3','g-caption','🏝️ '+a+' + '+b+' = ?'),row,kp.node);
  st.textContent='🌉 '+planks+' / 5';
  kp.focus();
 }
 draw();
}

/* 3. Subtraction Mountain — cross out the taken-away items, then say how many are left. */
function gameCrossout(c){
 const {host,tr,stage,finish}=c, max=ramp(stage.level,4,20);
 instruct(c,'दिइएको सङ्ख्या बराबर चित्र काट्नुहोस्। काटिएको चित्र फेरि थिचेर फिर्ता लिन सकिन्छ। त्यसपछि बाँकी कति छन् लेख्नुहोस्।','Cross out the number shown. Tap a crossed item to undo. Then type how many are left.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===4){finish(score>=3,score,4);return}
  area.replaceChildren();
  const a=rint(c,2,max),b=rint(c,1,a-1),state=new Array(a).fill(false);
  let crossed=0,firstTry=true,kp=null;
  const grid=el('div','m-items');
  const sync=()=>{
   if(crossed===b&&!kp){
    kp=keypad(c,v=>{
     if(v===a-b){if(firstTry)score++;sfx(true);round++;st.textContent=tr('✅ सही! ','✅ Correct! ')+a+' − '+b+' = '+(a-b);draw()}
     else{firstTry=false;sfx(false);st.textContent=tr('❌ फेरि गनौँ: ','❌ Count again: ')+a+' − '+b+' = ?'}
    });
    area.append(el('p','g-caption',tr('बाँकी कति छन्?','How many are left?')),kp.node);
   }else if(crossed!==b&&kp){kp.node.remove();kp=null}
  };
  for(let i=0;i<a;i++){
   const t=btn('🍎',()=>{
    if(state[i]){state[i]=false;crossed--;t.className='g-button m-item';st.textContent=''}
    else if(crossed<b){state[i]=true;crossed++;t.className='g-button m-item m-crossed';st.textContent=''}
    else{st.textContent=tr('सङ्ख्या बराबर मात्र काट्नुहोस्। काटिएको एउटा थिचेर फिर्ता लिनुहोस्।','Cross out exactly the number shown. Tap a crossed item to undo it.');return}
    sync();
   },'g-button m-item');
   grid.append(t);
  }
  area.append(el('h3','g-caption','🏔️ '+a+' − '+b+' = ?'),grid);
  st.textContent=tr('काटिएको: ','Crossed: ')+'0 / '+b;
 }
 draw();
}

/* 4. Multiplication Race — type the product before the timer ends; each right answer drives the car. */
function gameRace(c){
 const {host,tr,stage,finish,every}=c, max=ramp(stage.level,3,12), goal=10;
 let secs=ramp(stage.level,75,35),correct=0,done=false;
 instruct(c,'गुणनफल लेख्नुहोस्। सही उत्तरले गाडी अगाडि बढ्छ। समय सकिनु अघि १० सही उत्तर दिनुहोस्।','Type each product. Right answers move your car. Reach 10 correct answers before time runs out.');
 const st=status(c),area=board(c);
 const timer=el('p','g-status','');
 const track=el('div','m-track'),car=el('span','m-car','🏎️');track.append(car);
 const q=el('h3','g-caption','');
 let a=0,b=0;
 const kp=keypad(c,v=>{
  if(done)return;
  if(v===a*b){correct++;sfx(true);st.textContent=tr('🏁 सही! ','🏁 Correct! ')+correct+' / '+goal}
  else{secs=Math.max(0,secs-3);sfx(false);st.textContent=tr('❌ गलत! समयबाट ३ सेकेन्ड गयो।','❌ Wrong! You lost 3 seconds.')}
  car.style.left=(correct*100/goal)+'%';
  if(correct>=goal){done=true;finish(true,correct,goal);return}
  ask();
 });
 function ask(){a=rint(c,2,max);b=rint(c,2,max);q.textContent='🏎️ '+a+' × '+b+' = ?';kp.clear();kp.focus()}
 area.append(timer,track,q,kp.node);
 const tick=()=>{if(done)return;timer.textContent='⏱ '+secs+' '+tr('सेकेन्ड','s');if(secs<=0){done=true;finish(false,correct,goal);return}secs--};
 tick();every(tick,1000);
 ask();
}

/* 5. Division Challenge — deal stars into baskets one by one, in turn, then say how many per basket. */
function gameDeal(c){
 const {host,tr,stage,finish}=c, maxQ=ramp(stage.level,3,12);
 instruct(c,'ताराहरू टोकरीमा बराबर बाँड्नुहोस्। एक–एक गरी पालैपालो टोकरीमा हाल्नुहोस्। सबै बाँडेपछि हरेक टोकरीमा कति छन्?','Deal the stars one at a time, taking turns between baskets so each gets the same. Then say how many are in each basket.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===4){finish(score>=3,score,4);return}
  area.replaceChildren();
  const baskets=rint(c,2,4),q=rint(c,1,maxQ),total=baskets*q,counts=new Array(baskets).fill(0);
  let pile=total;
  const pileEl=el('p','g-caption','');
  const row=el('div','m-baskets');
  const kpWrap=el('div');
  const basketBtns=[];
  const refresh=()=>{
   pileEl.textContent='⭐ '+tr('बाँकी तारा: ','Stars left: ')+pile+' / '+total;
   basketBtns.forEach((b,i)=>{b.textContent='🧺 '+counts[i]});
  };
  for(let i=0;i<baskets;i++){
   const b=btn('🧺 0',()=>{
    if(pile===0)return;
    const next=(total-pile)%baskets;
    if(i!==next){sfx(false);st.textContent=tr('अहिले अर्को टोकरीमा हाल्नुहोस्: 🧺 '+(next+1),'Put the next star in basket 🧺 '+(next+1));return}
    counts[i]++;pile--;sfx(true);refresh();
    if(pile===0){
     st.textContent=tr('सबै तारा बाँडियो! हरेक टोकरीमा कति?','All stars dealt! How many in each basket?');
     const kp=keypad(c,v=>{
      if(v===q){score++;sfx(true);round++;st.textContent=tr('✅ सही! ','✅ Correct! ')+total+' ÷ '+baskets+' = '+q;c.later(draw,800)}
      else{sfx(false);st.textContent=tr('❌ फेरि सोच्नुहोस्: ','❌ Think again: ')+total+' ÷ '+baskets+' = ?';kp.clear()}
     });
     kpWrap.append(el('h3','g-caption',total+' ÷ '+baskets+' = ?'),kp.node);
    }
   },'g-button m-basket');
   basketBtns.push(b);row.append(b);
  }
  area.append(pileEl,row,kpWrap);
  refresh();
  st.textContent=tr('दौर ','Round ')+(round+1)+' / 4';
 }
 draw();
}

/* 6. Fraction Pizza — shade exactly the fraction shown by tapping pizza slices. */
function gamePizza(c){
 const {host,tr,stage,finish}=c, dens=[2,3,4,5,6,8,10,12], maxD=ramp(stage.level,4,12);
 instruct(c,'दिएको भिन्न बराबर पिज्जाका टुक्रा थिच्नुहोस्। जस्तै ३/४ भए ४ मा ३ रङ लगाउनुहोस्।','Tap slices to shade the fraction shown. For 3/4, shade 3 of 4 slices.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===5){finish(score>=4,score,5);return}
  area.replaceChildren();
  const choices=dens.filter(x=>x<=maxD),d=choices[rint(c,0,choices.length-1)],n=rint(c,1,d-1),on=new Array(d).fill(false);
  let count=0,over=false;
  const title=el('h3','g-caption',tr('🍕 '+n+'/'+d+' रङ लगाउनुहोस्','🍕 Shade '+n+'/'+d+' of the pizza'));
  const pizza=el('div','m-pizza');
  for(let i=0;i<d;i++){
   const s=btn(String(i+1),()=>{
    if(on[i]){on[i]=false;count--;s.className='g-button m-slice';over=false;st.textContent=''}
    else{
     on[i]=true;count++;s.className='g-button m-slice m-on';
     if(count>n){over=true;sfx(false);st.textContent=tr('❌ अलि धेरै! एउटा टुक्रा फिर्ता लिनुहोस्।','❌ Too many! Tap a shaded slice to undo.')}
     else if(count===n){
      sfx(true);
      if(!over)score++;
      round++;
      st.textContent=tr('✅ सही! ','✅ Correct! ')+n+'/'+d;
      c.later(draw,800);
     }
    }
   },'g-button m-slice','Slice '+(i+1));
   pizza.append(s);
  }
  area.append(title,pizza);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / 5';
 }
 draw();
}

/* 7. Shopping Money Game — put items in the basket so the total is exactly the budget. */
function gameCoins(c){
 const {host,tr,stage,finish}=c, cur=tr('रु','Rs');
 const names=[['🍎','स्याउ','Apple'],['📕','किताब','Book'],['✏️','पेन्सिल','Pencil'],['🍌','केरा','Banana'],['⚽','बल','Ball'],['🧃','जुस','Juice']];
 const lo=ramp(stage.level,2,10), hi=ramp(stage.level,9,60), itemsInBudget=ramp(stage.level,2,4);
 instruct(c,'बजेटमा ठ्याक्कै पुग्ने गरी सामान छान्नुहोस्। बजेट नाघ्ने सामान थप्न सकिँदैन।','Pick items so the total is exactly the budget. You cannot add an item that goes over budget.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===4){finish(score>=3,score,4);return}
  area.replaceChildren();
  const pool=c.mixed(names).slice(0,4),prices=pool.map(()=>rint(c,lo,hi));
  const pick=c.mixed([0,1,2,3]).slice(0,itemsInBudget);
  const budget=pick.reduce((s,i)=>s+prices[i],0);
  const cart=[];let total=0;
  const budgetEl=el('p','g-caption',tr('💰 बजेट: ','💰 Budget: ')+cur+' '+budget);
  const totalEl=el('p','g-cart-total',tr('🧾 जम्मा: ','🧾 Total: ')+cur+' 0');
  const shelf=el('div','m-shelf');
  pool.forEach((p,i)=>{
   shelf.append(btn(p[0]+' '+tr(p[1],p[2])+' — '+cur+' '+prices[i],()=>{
    if(total+prices[i]>budget){sfx(false);st.textContent=tr('❌ बजेट नाघ्छ! अर्को सामान छान्नुहोस्।','❌ Over budget! Pick something cheaper.');return}
    cart.push(i);total+=prices[i];sfx(true);st.textContent='';update();
    if(total===budget){score++;round++;sfx(true);st.textContent=tr('✅ ठ्याक्कै! ','✅ Exact! ');c.later(draw,800)}
   },'g-button m-item'));
  });
  const basket=el('div','m-basket-list');
  const update=()=>{totalEl.textContent=tr('🧾 जम्मा: ','🧾 Total: ')+cur+' '+total;basket.textContent=cart.map(i=>pool[i][0]).join(' ')};
  const undo=btn(tr('↺ सबै हटाउनुहोस्','↺ Clear cart'),()=>{cart.length=0;total=0;update();st.textContent=''},'g-button m-undo');
  area.append(budgetEl,shelf,basket,totalEl,undo);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / 4';
 }
 draw();
}

/* 8. Geometry Puzzle — draw rectangles on a grid; the rectangle's area must match the target. */
function gameGeometry(c){
 const {host,tr,stage,finish}=c, N=6;
 const allAreas=[6,8,9,12,16,18,24,25,30,36],areas=allAreas.filter(a=>a<=ramp(stage.level,9,36));
 instruct(c,'दिइएको क्षेत्रफल भएको आयत बनाउनुहोस्। पहिलो कुना थिच्नुहोस्, त्यसपछि विपरीत कुना थिच्नुहोस्।','Make a rectangle with the target area. Tap one corner, then the opposite corner.');
 const st=status(c),area=board(c);let round=0,score=0,start=null,target=0,cells=[];
 const rectFrom=(a,b)=>({r1:Math.min(a.r,b.r),r2:Math.max(a.r,b.r),c1:Math.min(a.col,b.col),c2:Math.max(a.col,b.col)});
 function draw(){
  if(round===4){finish(score>=3,score,4);return}
  area.replaceChildren();start=null;
  target=areas[rint(c,0,areas.length-1)];
  const title=el('h3','g-caption',tr('📐 क्षेत्रफल = '+target+' खाना','📐 Make a rectangle with area '+target+' squares'));
  const grid=el('div','m-geo-grid');
  cells=[];
  const resetPaint=()=>cells.forEach(x=>{x.b.className='g-button m-geo'});
  for(let r=0;r<N;r++)for(let col=0;col<N;col++){
   const cell={r,col,b:null};
   cell.b=btn('·',()=>{
    if(!start){start={r,col};cell.b.className='g-button m-geo m-start';st.textContent=tr('अब विपरीत कुना थिच्नुहोस्।','Now tap the opposite corner.');return}
    const rc=rectFrom(start,{r,col}),w=rc.c2-rc.c1+1,h=rc.r2-rc.r1+1;
    if(w*h===target){
     cells.forEach(x=>{if(x.r>=rc.r1&&x.r<=rc.r2&&x.col>=rc.c1&&x.col<=rc.c2)x.b.className='g-button m-geo m-ok'});
     score++;round++;sfx(true);st.textContent=tr('✅ सही! '+w+' × '+h+' = '+target,'✅ Correct! '+w+' × '+h+' = '+target);
     start=null;c.later(draw,800);
    }else{
     sfx(false);st.textContent=tr('❌ '+w+' × '+h+' = '+(w*h)+'। '+target+' खानाको आयत बनाउनुहोस्।','❌ '+w+' × '+h+' = '+(w*h)+'. Make '+target+' squares.');
     start=null;resetPaint();
    }
   },'g-button m-geo','Row '+(r+1)+' column '+(col+1));
   cells.push(cell);
   grid.append(cell.b);
  }
  area.append(title,grid);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / 4';
 }
 draw();
}

/* 9. Math Maze — step only onto cells that follow the rule (even numbers or multiples of 3). */
function gameMaze(c){
 const {host,tr,stage,finish}=c, N=ramp(stage.level,4,6);
 const rule=stage.level>=5?'three':'even';
 const ok=n=>rule==='even'?n%2===0:n%3===0;
 instruct(c,rule==='even'?'🐭 से 🧀 सम्म जानुहोस्। सम सङ्ख्याको खानामा मात्र जान मिल्छ। तीर किज पनि चल्छ।':'🐭 से 🧀 सम्म जानुहोस्। ३ ले भाग लाग्ने सङ्ख्यामा मात्र जान मिल्छ। तीर किज पनि चल्छ।',
   rule==='even'?'Walk from 🐭 to 🧀. Step only onto EVEN numbers. Arrow keys also work.':'Walk from 🐭 to 🧀. Step only onto multiples of 3. Arrow keys also work.');
 const st=status(c),area=board(c);
 // Build a solvable grid: a random monotone path of valid cells, everything else invalid.
 const onPath=new Set();let r=0,col=0;onPath.add('0,0');
 while(r<N-1||col<N-1){if(r<N-1&&(col===N-1||c.rand()<0.5))r++;else col++;onPath.add(r+','+col)}
 const value=[];
 for(let i=0;i<N;i++){value[i]=[];for(let j=0;j<N;j++){
  const want=onPath.has(i+','+j);
  let v;
  const vmax=ramp(stage.level,9,50);
  if(rule==='even')v=want?2*rint(c,1,Math.floor(vmax/2)):2*rint(c,1,Math.floor(vmax/2))+1;
  else v=want?3*rint(c,1,Math.floor(vmax/3)):3*rint(c,1,Math.floor(vmax/3))+rint(c,1,2);
  value[i][j]=v;
 }}
 let pos={r:0,c:0},wrong=0,finished=false;
 const cellEls=[];
 const grid=el('div','m-maze');grid.style.gridTemplateColumns='repeat('+N+',minmax(40px,1fr))';
 const redraw=()=>{cellEls.forEach(x=>{
   const here=x.r===pos.r&&x.c===pos.c;
   x.b.textContent=here?'🐭':(x.r===N-1&&x.c===N-1?'🧀':String(value[x.r][x.c]));
   x.b.className='g-button m-maze-cell'+(here?' m-here':'');
 })};
 function step(nr,nc){
  if(finished)return;
  const dist=Math.abs(nr-pos.r)+Math.abs(nc-pos.c);
  if(nr<0||nc<0||nr>=N||nc>=N||dist!==1)return;
  if(!ok(value[nr][nc])){
   wrong++;sfx(false);
   if(wrong>=5){finished=true;st.textContent=tr('⛔ खेल सकियो। फेरि खेलौँ।','⛔ Game over. Try again.');finish(false,0,5);return}
   st.textContent=tr('❌ त्यो नियम मिलेन: ','❌ That number breaks the rule: ')+(rule==='even'?tr('सम संख्या चाहिन्छ','needs an even number'):tr('३ को गुणन चाहिन्छ','needs a multiple of 3'));return}
  pos={r:nr,c:nc};sfx(true);redraw();
  if(nr===N-1&&nc===N-1){finished=true;st.textContent=tr('🧀 जित्नुभयो!','🧀 You found the cheese!');finish(wrong<=2,Math.max(0,5-wrong),5);return}
  st.textContent=tr('✅ राम्रो! ','✅ Good step! ')+tr('गल्ती: ','Mistakes: ')+wrong;
 }
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const b=btn('',()=>step(i,j),'g-button m-maze-cell','Row '+(i+1)+' column '+(j+1));
  cellEls.push({r:i,c:j,b});grid.append(b);
 }
 area.append(grid);
 const onKey=e=>{
  const map={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
  if(map){if(e.preventDefault)e.preventDefault();step(pos.r+map[0],pos.c+map[1])}
 };
 if(typeof document.addEventListener==='function'){document.addEventListener('keydown',onKey);c.cleanups.push(()=>document.removeEventListener('keydown',onKey))}
 redraw();
}

/* 10. Math Treasure Hunt — the treasure's column and row come from sums; dig and follow hot/cold hints. */
function gameTreasure(c){
 const {host,tr,stage,finish}=c, N=ramp(stage.level,5,7), rounds=3, digLimit=ramp(stage.level,8,4);
 instruct(c,'खजानाको खानाको स्तम्भ र पङ्क्ति गणितले दिन्छ। खन्नुहोस् र 🔥 / 🌡️ / ❄️ संकेत हेर्दै खोज्नुहोस्।','Math gives the treasure column and row. Dig and follow the 🔥 / 🌡️ / ❄️ hints to find it.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=2,score,rounds);return}
  area.replaceChildren();
  const tx=rint(c,1,N),ty=rint(c,1,N);
  const a=rint(c,0,tx),b=tx-a;
  const e=rint(c,0,N-ty),d=ty+e;
  const clue=el('h3','g-caption',tr('🗺️ स्तम्भ = '+a+' + '+b+'   पङ्क्ति = '+d+' − '+e,'🗺️ Column = '+a+' + '+b+'   Row = '+d+' − '+e));
  let digs=0,done=false;
  const grid=el('div','m-treasure-grid');grid.style.gridTemplateColumns='repeat('+N+',minmax(40px,1fr))';
  const hint=el('p','g-status','');hint.setAttribute('role','status');hint.setAttribute('aria-live','polite');
  for(let y=1;y<=N;y++)for(let x=1;x<=N;x++){
   const cell=btn('❔',()=>{
    if(done||cell.disabled)return;
    digs++;cell.disabled=true;
    if(x===tx&&y===ty){
     done=true;cell.textContent='💎';cell.className='g-button m-found';score++;sfx(true);
     hint.textContent=tr('💎 खजाना भेटियो!','💎 Treasure found!');round++;c.later(draw,900);return;
    }
    const dist=Math.max(Math.abs(x-tx),Math.abs(y-ty));
    cell.textContent='·';cell.className='g-button m-dug';sfx(false);
    hint.textContent=dist===1?tr('🔥 धेरै नजिक!','🔥 Very hot!'):dist===2?tr('🌡️ नजिक छ','🌡️ Warm'):tr('❄️ टाढा छ','❄️ Cold');
    if(digs>=digLimit){done=true;hint.textContent=tr('⛏️ खन्ने मौका सकियो। अर्को दौर।','⛏️ Out of digs. Next round.');c.later(()=>{round++;draw()},900)}
   },'g-button m-dig','Column '+x+' row '+y);
   grid.append(cell);
  }
  area.append(clue,grid,hint);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+rounds+' · '+tr('⛏️ खन्ने: ','Digs: ')+digLimit+' max';
 }
 draw();
}

/* Catalogue metadata: stage names, game-type labels, card colour and thumbnail scene. */
const META={
 'math-count':{nameEn:'Number Adventure',nameNe:'नम्बर एडभेन्चर',gameEn:'Count the Pictures',gameNe:'चित्र गन्ने',color:'sky',scene:['COUNT THE PICTURES','🍎🍎🍎🍌',['#cfeefe','#f2fbff']]},
 'math-bridge':{nameEn:'Addition Island',nameNe:'जोड टापु',gameEn:'Addition Bridge',gameNe:'जोड पुल',color:'green',scene:['ADD TO BUILD A BRIDGE','3 + 4 = ?',['#c9f2d9','#eefcf3']]},
 'math-crossout':{nameEn:'Subtraction Mountain',nameNe:'घटाउ डाँडा',gameEn:'Cross-Out Subtraction',gameNe:'घटाउ काट्ने',color:'orange',scene:['CROSS OUT AND COUNT','🍎🍎🍎🍎🍎',['#ffe6c7','#fff6ea']]},
 'math-race':{nameEn:'Multiplication Race',nameNe:'गुणन दौड',gameEn:'Multiplication Car Race',gameNe:'गुणन गाडी दौड',color:'gold',scene:['MULTIPLY THE RACE','6 × 7 = ?',['#ffeab0','#fff9e4']]},
 'math-deal':{nameEn:'Division Challenge',nameNe:'भाग चुनौती',gameEn:'Equal Sharing',gameNe:'बराबर बाँडने',color:'pink',scene:['SHARE EQUALLY','⭐⭐⭐⭐⭐⭐',['#f7d3ea','#fdeef7']]},
 'math-pizza':{nameEn:'Fraction Pizza',nameNe:'भिन्न पिज्जा',gameEn:'Fraction Pizza',gameNe:'भिन्न पिज्जा',color:'orange',scene:['SHADE THE FRACTION','🍕',['#ffd7b3','#fff0e0']]},
 'math-coins':{nameEn:'Shopping Money Game',nameNe:'किनमेल पैसा खेल',gameEn:'Budget Shopping',gameNe:'बजेट पसल',color:'gold',scene:['BUY WITH BUDGET','🛒 💰',['#fff0b3','#fffbe6']]},
 'math-geometry':{nameEn:'Geometry Puzzle',nameNe:'ज्यामिति पजल',gameEn:'Rectangle Puzzle',gameNe:'आयत पजल',color:'lavender',scene:['RECTANGLE AREA','▦ 3 × 4',['#e3dcfa','#f4f1ff']]},
 'math-path':{nameEn:'Math Maze',nameNe:'गणित भूलभुलैया',gameEn:'Number Maze',gameNe:'सङ्ख्या भूलभुलैया',color:'teal',scene:['STEP ON THE RULE','🐭 → 🧀',['#c7f3ec','#effdfa']]},
 'math-treasure':{nameEn:'Math Treasure Hunt',nameNe:'गणित खजाना खोज',gameEn:'Math Treasure Search',gameNe:'गणित खजाना',color:'warm',scene:['FIND THE TREASURE','💎 ?',['#ffd9c4','#fff1e8']]}
};

const GAMES={
 'math-count':gameCount,'math-bridge':gameBridge,'math-crossout':gameCrossout,'math-race':gameRace,
 'math-deal':gameDeal,'math-pizza':gamePizza,'math-coins':gameCoins,'math-geometry':gameGeometry,
 'math-path':gameMaze,'math-treasure':gameTreasure
};
root.BalMathGames={MODES,META,run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown math mini-game: '+mode);fn(ctx)}};
})(window);
