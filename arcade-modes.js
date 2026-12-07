/* Original interactive educational mini-games.
   Twelve different play mechanics used across sixty subject/level scenarios.
   No external game assets, logins, payments or tracking. */
(function(root){
'use strict';
const W=root.BalPractice.WORDS, L=root.BalPractice.LIFE;
/* Sixty games: ten per subject, one per stage level 1–10. Each subject module owns its game ids. */
const TYPES=root.BalGameKit.modes();
const MAP={
 english:['en-abc','en-word-builder','en-picture-match','en-spelling-bee','en-sentence-puzzle','en-listening','en-alphabet-tracing','en-vocab-memory','en-reading','en-word-catch'],
 nepali:['ne-alphabet','ne-tracing','ne-word-builder','ne-picture-vocab','ne-sentence','ne-spelling','ne-word-match','ne-story','ne-reading','ne-listening'],
 math:['math-count','math-bridge','math-crossout','math-race','math-deal','math-pizza','math-coins','math-geometry','math-path','math-treasure'],
 science:['sci-body','sci-solar','sci-animals','sci-plants','sci-water','sci-weather','sci-food','sci-living','sci-environment','sci-experiment'],
 life:['life-teeth','life-eating','life-handwash','life-road','life-school','life-routine','life-habits','life-phone','life-home','life-shopping'],
 logic:['logic-robot','logic-maze','logic-pattern','logic-memory','logic-puzzle','logic-blocks','logic-traffic','logic-building','logic-treasure','logic-problem']
};
const topics={
 word:['🔤','🔡','🧩','📝'],memory:['🧠','🃏','🍎','🦋'],typing:['⌨️','🚀','📖','📝'],
 sentence:['📜','💬','📚','✍️'],catch:['🎯','🪂','🌈','🍓'],numberline:['🐸','🪨','🔢','🌊'],
 fraction:['🥞','🍕','🍊','🎂'],shop:['🛒','🍌','🪙','🍎'],runner:['🦖','🏁','🏞️','⭐'],
 maze:['🐭','🧩','🏰','🔑'],coding:['🤖','🛰️','🍏','🗺️'],sorting:['🧺','🌿','🦁','🎒']
};
/* The game is chosen by catalogue position (gameIndex); stage.level is the internal difficulty level. */
function typeFor(stage){return (MAP[stage.subject]||MAP.logic)[((stage.gameIndex||stage.level)-1)%10]}
function seed32(s){let n=2166136261;for(const c of s){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
function rnd(seed){let x=seed>>>0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}}
function mixed(array,random){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function elem(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=String(txt);return x}
function button(txt,fn,cls='g-button'){const b=elem('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function show(parent,...nodes){parent.append(...nodes);return parent}
function clear(node){node.replaceChildren()}
function badge(parent,text){const p=elem('p','g-instruction',text);parent.append(p);return p}
function cue(ok){try{window.dispatchEvent(new CustomEvent('bal:answer',{detail:{ok:Boolean(ok)}}))}catch{}}
function feedback(parent,lang){const p=elem('p','g-status','');p.setAttribute('role','status');p.setAttribute('aria-live','polite');parent.append(p);return p}
function language(ne,en,lang){return lang==='en'?en:ne}
function createGame(stage,host,done,lang='ne'){
 clear(host);const rand=rnd(seed32(stage.id+'|'+Math.random().toString()));
 const mode=typeFor(stage),higher=stage.level>=6;
 let finished=false;const cleanups=[];
 const finish=(win,score,max)=>{
  if(finished)return;finished=true;
  while(cleanups.length){try{cleanups.pop()()}catch{}}
  done({win:Boolean(win),score:Number(score),max:Number(max),type:mode});
 };
 const later=(fn,ms)=>{const id=setTimeout(fn,ms);cleanups.push(()=>clearTimeout(id));return id};
 const every=(fn,ms)=>{const id=setInterval(fn,ms);cleanups.push(()=>clearInterval(id));return id};
 const tr=(ne,en)=>language(ne,en,lang);
 const ctx={stage,host,rand,mixed:a=>mixed(a,rand),higher,finish,later,every,tr,cleanups,mode};
 const owner=root.BalGameKit.moduleFor(mode);
 if(!owner)throw Error('Unknown game mechanic: '+mode);
 owner.run(mode,ctx);
 return ()=>{finished=true;while(cleanups.length){try{cleanups.pop()()}catch{}};};
}
function gameWord(c){
 const {host,tr,rand,stage,finish}=c;
 const graphemes=str=>typeof Intl.Segmenter==='function'
  ?[...new Intl.Segmenter('ne',{granularity:'grapheme'}).segment(str)].map(x=>x.segment):Array.from(str);
 const words=c.mixed(W.filter(x=>stage.subject==='nepali'
  ?x[1].split(' ').length===1&&graphemes(x[1]).length>=2&&graphemes(x[1]).length<=(stage.level<=4?5:8)
  :x[0].length>=3&&x[0].length<=(stage.level<=4?5:8)&&/^[a-z]+$/i.test(x[0]))).slice(0,4);
 let round=0,score=0,typed=[];
 badge(host,stage.subject==='nepali'
  ?tr('चित्र हेरेर नेपाली अक्षर मिलाई सही शब्द बनाउनुहोस्।','Use Nepali letter tiles to spell the word shown in English.')
  :tr('चित्र र अर्थ हेरेर अंग्रेजी शब्द बनाउनुहोस्।','Tap letters to build the pictured English word.'));
 const status=feedback(host);const board=elem('div','g-play-board g-word');host.append(board);
 function next(){
  if(round>=words.length){finish(score>=3,score,words.length);return}
  clear(board);typed=[];const [word,ne,icon]=words[round];
  const art=elem('div','g-big-icon',icon);
  const target=stage.subject==='nepali'?ne:word.toUpperCase();
  const letters=stage.subject==='nepali'?graphemes(target):[...target];
  const hint=elem('h3','g-caption',stage.subject==='nepali'?tr('नेपाली शब्द: '+word,'Nepali word for: '+word):tr('शब्द बनाऔँ: '+ne,'Build the word: '+ne));
  const line=elem('div','g-word-line','_ '.repeat(letters.length));line.setAttribute('aria-live','polite');
  const tiles=elem('div','g-letter-tiles');
  c.mixed(letters.map((letter,i)=>({letter,id:i}))).forEach(item=>{
   tiles.append(button(item.letter,()=>{typed.push(item.letter);const b=tiles.querySelector('[data-tile="'+item.id+'"]');if(b)b.disabled=true;line.textContent=typed.join(' ');},'g-letter'));
   tiles.lastChild.dataset.tile=item.id;
  });
  const controls=elem('div','g-tools');
  controls.append(button(tr('↩ एक अक्षर फिर्ता','↩ Undo'),()=>{
   if(!typed.length)return;typed.pop();line.textContent=typed.join(' ');for(const b of tiles.children)b.disabled=false;
   // After undo, rebuild selection visually. This keeps repeated letters selectable.
   const pending=[...typed];for(const letter of pending){const b=[...tiles.children].find(x=>!x.disabled&&x.textContent===letter);if(b)b.disabled=true}
  }),button(tr('✓ जाँच','✓ Check'),()=>{
   if(typed.join('')===target){cue(true);score++;status.textContent=tr('🌟 सही शब्द!','🌟 Correct word!');round++;next()}
   else {cue(false);status.textContent=tr('फेरि प्रयास गरौँ। अक्षरहरू फेरि मिलाउनुहोस्।','Try again. Reorder the letters.');typed=[];line.textContent='_ '.repeat(letters.length);[...tiles.children].forEach(b=>b.disabled=false)}
  }));
  board.append(art,hint,line,tiles,controls);status.textContent=(round+1)+' / '+words.length;
 }
 next();
}
function gameMemory(c){
 const {host,tr,finish,later,stage}=c;
 const size=stage.level<=4?4:6;
 const set=c.mixed(topicWords(stage.subject).filter(x=>x[0].length<10)).slice(0,size);
 let cards=c.mixed(set.flatMap((word,i)=>[{id:i,label:word[0]},{id:i,label:word[1]}]));
 let first=null,busy=false,found=0,mistakes=0;
 badge(host,tr('अंग्रेजी शब्द र त्यसको नेपाली अर्थ भएको कार्ड खोल्दै जोडी मिलाउनुहोस्।','Flip two cards to match each English word with its Nepali meaning.'));
 const stats=feedback(host);const board=elem('div','g-memory-grid');host.append(board);
 function update(){stats.textContent='⭐ '+found+'/'+size+' · '+tr('गल्ती: ','Mistakes: ')+mistakes}
 cards.forEach((card,i)=>{
  const b=button('❔',()=>flip(i),'g-memory-card');b.setAttribute('aria-label','Memory card '+(i+1));board.append(b);
 });
 function flip(i){
  if(busy)return;const b=board.children[i],card=cards[i];
  if(b.disabled||b.dataset.open==='yes')return;
  b.textContent=card.label;b.dataset.open='yes';b.classList.add('g-flipped');
  if(first===null){first=i;return}
  const j=first;first=null;
  if(cards[j].id===card.id){
   cue(true);found++;board.children[i].disabled=true;board.children[j].disabled=true;
   board.children[i].classList.add('g-matched');board.children[j].classList.add('g-matched');update();
   if(found===size)finish(mistakes<=size+3,Math.max(0,size+3-mistakes),size+3);
  }else{cue(false);mistakes++;busy=true;update();
   later(()=>{for(const k of [i,j]){const node=board.children[k];if(node){node.textContent='❔';node.dataset.open='';node.classList.remove('g-flipped')}}busy=false;},600);
  }
 }
 update();
}
function gameTyping(c){
 const {host,tr,finish,stage}=c;
 const words=c.mixed(W.filter(x=>/^[a-z]+$/i.test(x[0])&&x[0].length<=(stage.level<4?5:9))).slice(0,5);
 let pos=0,score=0,miss=0;
 badge(host,stage.subject==='nepali'?
  tr('अंग्रेजी चित्र हेरेर त्यसको नेपाली शब्द टाइप गर्नुहोस्।','Type the Nepali word for each English picture clue.'):
  tr('नेपाली अर्थ हेरेर अंग्रेजी शब्द टाइप गर्नुहोस्।','Type English from Nepali meaning and pictures.'));
 const status=feedback(host),board=elem('div','g-play-board g-typing');host.append(board);
 function next(){
  if(pos>=words.length){finish(score>=4,score,words.length);return}
  clear(board);const [word,ne,icon]=words[pos];
  const iconNode=elem('div','g-big-icon',icon);
  const answer=stage.subject==='nepali'?ne:word;
  const question=elem('h3','g-caption',stage.subject==='nepali'?tr('नेपालीमा लेख्नुहोस्: '+word,'Type in Nepali: '+word):tr('अंग्रेजीमा लेख्नुहोस्: '+ne,'Type in English: '+ne));
  const form=elem('form','g-type-form');
  const label=elem('label','',stage.subject==='nepali'?tr('नेपाली शब्द','Nepali word'):tr('अंग्रेजी शब्द','English word'));
  const input=elem('input','g-text-input');input.type='text';input.maxLength=25;input.autocomplete='off';input.spellcheck=false;
  label.append(input);const send=elem('button','g-button',tr('जाँच्नुहोस् →','Check →'));send.type='submit';
  form.append(label,send);form.addEventListener('submit',e=>{e.preventDefault();
   if(input.value.trim().toLocaleLowerCase()===answer.toLocaleLowerCase()){
    cue(true);score++;pos++;status.textContent=tr('🌟 ठीक छ!','🌟 Great!');next();
   }else{cue(false);miss++;status.textContent=tr('गलत अक्षर। संकेत: ','Check spelling. Hint: ')+Array.from(answer)[0]+'...';
    input.select();if(miss>=8)finish(false,score,words.length)}
  });
  board.append(iconNode,question,form);status.textContent=(pos+1)+' / '+words.length+' · ⭐ '+score;
 }
 next();
}
/* Curated topic-specific word sets keep Science and Life games relevant. */
const SCIENCE_WORDS=new Set(['Cat','Dog','Fish','Elephant','Lion','Tiger','Rabbit','Zebra','Sun','Moon','Star','Sky','Earth','Rain','Tree','Flower','Bird','Cow','Goat','Horse','Sheep','Hen','Duck','Bee','Butterfly','River','Cloud','Snow','Water','Nature','Weather','Healthy','Garden','Mountain','Egg','Milk','Carrot','Banana']);
const LIFE_WORDS=new Set(['Clean','Safe','Help','Love','Friend','Family','Book','School','Teacher','Healthy','Careful','Water','Food','Doctor','Nurse','Respect','Together','Important','Honest','Phone','Computer','Road','Bridge','Bicycle','Hand','Eye','Ear','Tooth','Pencil','Pen','Bag','Notebook']);
function topicWords(subject){
 if(subject==='science')return W.filter(row=>SCIENCE_WORDS.has(row[0]));
 if(subject==='life')return W.filter(row=>LIFE_WORDS.has(row[0]));
 return W;
}
const LINES=[
 ['I wash my hands','म हात धुन्छु'],['We read books daily','हामी दैनिक किताब पढ्छौँ'],
 ['The sun gives light','सूर्यले उज्यालो दिन्छ'],['I drink clean water','म सफा पानी पिउँछु'],
 ['Birds fly in the sky','चराहरू आकाशमा उड्छन्'],['We help our friends','हामी साथीलाई मद्दत गर्छौँ'],
 ['Trees give us oxygen','रुखले हामीलाई अक्सिजन दिन्छ'],['The moon shines at night','राति चन्द्रमा चम्किन्छ'],
 ['We learn through practice','हामी अभ्यासबाट सिक्छौँ'],['Please keep the room clean','कृपया कोठा सफा राख्नुहोस्'],
 ['I love my family','म मेरो परिवारलाई माया गर्छु'],['Healthy food helps us grow','पोषिलो खानाले हामीलाई बढ्न मद्दत गर्छ']
];
function gameSentence(c){
 const {host,tr,stage,finish}=c;
 const sentences=c.mixed(LINES.slice(0,stage.level<=3?6:stage.level<=7?10:LINES.length)).slice(0,4);
 let round=0,score=0;
 badge(host,stage.subject==='nepali'
  ?tr('नेपाली शब्दहरूलाई सही क्रममा राखेर वाक्य बनाउनुहोस्।','Arrange Nepali word tiles into a meaningful sentence.')
  :tr('शब्दहरू सही क्रममा राखेर अंग्रेजी वाक्य बनाउनुहोस्।','Build an English sentence by arranging word tiles.'));
 const status=feedback(host),board=elem('div','g-play-board');host.append(board);
 function draw(){
  if(round===sentences.length){finish(score>=3,score,4);return}
  clear(board);const [english,nepali]=sentences[round],line=stage.subject==='nepali'?nepali:english,translation=stage.subject==='nepali'?english:nepali,tokens=line.split(' ');
  const selected=[],pool=c.mixed(tokens.map((word,i)=>({word,i})));
  const target=elem('div','g-sentence-line','_ '.repeat(tokens.length));
  const source=elem('div','g-letter-tiles');
  const update=()=>{target.textContent=selected.map(x=>x.word).join(' ')||tr('यहाँ वाक्य बन्छ','Your sentence appears here')};
  pool.forEach(item=>{
   const b=button(item.word,()=>{selected.push(item);b.disabled=true;update()},'g-word-tile');
   b.dataset.token=item.i;source.append(b);
  });
  const controls=elem('div','g-tools');
  controls.append(button('↩ '+tr('फिर्ता','Undo'),()=>{
   selected.pop();for(const b of source.children)b.disabled=false;
   for(const t of selected){const b=source.querySelector('[data-token="'+t.i+'"]');if(b)b.disabled=true}update();
  }),button(tr('✓ जाँच','✓ Check'),()=>{
   if(selected.map(x=>x.word).join(' ')===line){cue(true);score++;round++;draw()}
   else {cue(false);status.textContent=tr('शब्दको क्रम मिलेन। फेरि प्रयास गर्नुहोस्।','Not in the right order. Try again.');selected.length=0;for(const b of source.children)b.disabled=false;update()}
  }));
  board.append(elem('div','g-big-icon','💬'),elem('h3','g-caption',translation),target,source,controls);
  status.textContent=(round+1)+' / '+sentences.length;
 }
 draw();
}
function gameCatch(c){
 const {host,tr,stage,finish,every,later}=c;
 const pool=topicWords(stage.subject).filter(x=>x[0].length<9);
 let score=0,miss=0,falling=0;
 const target=pool[Math.floor(c.rand()*pool.length)];
 const nepali=stage.subject==='nepali';
 badge(host,nepali?tr('तल झर्दै गरेको "'+target[0]+'" को नेपाली शब्द समात्नुहोस्।',
  'Catch the Nepali word for "'+target[0]+'".'):
  tr('तल झर्ने "'+target[1]+'" को अंग्रेजी कार्ड समात्नुहोस्।',
  'Catch the falling English card for "'+target[1]+'".'));
 const status=feedback(host);const board=elem('div','g-catch-board');
 const horizon=elem('div','g-catch-horizon','🌥️　☁️　🪂　☁️');
 const ground=elem('div','g-catch-ground','🌿 🌱 🌼 🐿️ 🌿 🌳');show(board,horizon,ground);host.append(board);
 function spawn(){
  if(score>=5||miss>=7||falling>7)return;
  const good=c.rand()>.55;
  const item=good?target:pool[Math.floor(c.rand()*pool.length)];
  const isTarget=item[0]===target[0];
  const drop=button(item[2]+'\n'+(nepali?item[1]:item[0]),()=>{
   if(drop.disabled)return;drop.disabled=true;drop.remove();falling--;
   if(isTarget){cue(true);score++;status.textContent=tr('🌟 राम्रो! ','🌟 Nice! ')+score+'/5';if(score>=5)finish(true,score,5)}
   else {cue(false);miss++;status.textContent=tr('यो मिलेन।','Not the target.');if(miss>=7)finish(false,score,5)}
  },'g-falling');
  drop.style.left=(5+Math.floor(c.rand()*78))+'%';
  drop.style.animationDuration=(3+Math.floor(c.rand()*2))+'s';
  board.append(drop);falling++;
  later(()=>{if(drop.isConnected){drop.remove();falling--;if(isTarget){miss++;if(miss>=7)finish(false,score,5)}}},5200);
 }
 status.textContent=tr('सही कार्ड ५ वटा समात्नुहोस्।','Catch 5 correct cards.');
 every(spawn,700);spawn();
}
function gameNumberline(c){
 const {host,tr,stage,finish}=c;
 let round=0,score=0,frog=0;
 badge(host,tr('भ्यागुतोलाई सही अङ्कको ढुङ्गामा उफार्नुहोस्।','Help the frog jump to the correct number on the stepping stones.'));
 const status=feedback(host),board=elem('div','g-play-board');host.append(board);
 function draw(){
  if(round>=5){finish(score>=4,score,5);return}
  clear(board);
  const max=stage.level<4?12:stage.level<8?20:40;
  const start=1+Math.floor(c.rand()*(max/2)),step=1+Math.floor(c.rand()*(max/3));
  const goal=start+step;
  const title=elem('h3','g-caption',tr('🐸 '+start+' बाट '+step+' उफ्रिँदा कहाँ पुग्छ?','🐸 Start at '+start+' and jump '+step+' ahead.'));
  const path=elem('div','g-number-stones');
  const candidates=c.mixed([goal,goal+1,Math.max(0,goal-1),goal+2]);
  candidates.forEach(n=>path.append(button('🪨\n'+n,()=>{
   if(n===goal){cue(true);score++;status.textContent=tr('🐸 सही ढुङ्गा!','🐸 Great jump!');round++;draw()}
   else{cue(false);status.textContent=tr('यो ढुङ्गा होइन। फेरि रोज्नुहोस्।','Try another stone.')}
  },'g-stone')));
  board.append(elem('div','g-big-icon','🐸'),title,path);
  status.textContent='⭐ '+score+' / 5';
 }
 draw();
}
function gameFraction(c){
 const {host,tr,stage,finish}=c;
 let round=0,score=0;
 badge(host,tr('चित्रमा देखिएको भागसँग मिल्ने Fraction Pizza रोज्नुहोस्।','Find the pizza showing the correct fraction.'));
 const status=feedback(host),board=elem('div','g-play-board');host.append(board);
 function draw(){
  if(round===5){finish(score>=4,score,5);return}
  clear(board);
  const denominator=[2,3,4,5,6,8][Math.floor(c.rand()*(stage.level<5?4:6))];
  const numerator=1+Math.floor(c.rand()*(denominator-1));
  const answer=numerator+'/'+denominator;
  const title=elem('h3','g-caption',tr('रङ लागेको टुक्रा '+answer+' भएको Pizza छान्नुहोस्','Choose the pizza with '+answer+' colored slices'));
  const opts=elem('div','g-fraction-options');
  const nums=c.mixed([...new Set([numerator,Math.max(0,numerator-1),Math.min(denominator,numerator+1),0,denominator])]).slice(0,4);
  if(!nums.includes(numerator))nums[0]=numerator;
  nums.forEach(k=>{
   const opt=button('',()=>{if(k===numerator){cue(true);score++;round++;draw()}else{cue(false);status.textContent=tr('फेरि खोजौँ।','Not quite. Try again.')}},'g-fraction-card');
   const art=elem('div','g-pizza','🍕');
   art.style.background='conic-gradient(#f59b42 0 '+(k/denominator*100)+'%,#f6e8c7 '+(k/denominator*100)+'% 100%)';
   const label=elem('span','',k+'/'+denominator);
   opt.append(art,label);opts.append(opt);
  });
  board.append(title,opts);status.textContent='⭐ '+score+' / 5';
 }
 draw();
}
function gameShop(c){
 const {host,tr,stage,finish}=c;
 const currency='रु',coins=stage.level<4?[1,2,5]:stage.level<8?[1,2,5,10]:[2,5,10,20];
 const products=[['🍎','स्याउ','Apple'],['📕','किताब','Book'],['✏️','पेन्सिल','Pencil'],['🍌','केरा','Banana'],['⚽','बल','Ball']];
 let round=0,score=0,total=0;
 badge(host,tr('सही सिक्काहरू छानेर सामानको मूल्य तिर्नुहोस्।','Count coins and pay the exact price for each item.'));
 const status=feedback(host),board=elem('div','g-play-board');host.append(board);
 function draw(){
  if(round===4){finish(score>=3,score,4);return}
  clear(board);total=0;
  const product=products[round%products.length],price=stage.level<4?5+round*2:stage.level<8?10+round*5:20+round*10;
  const title=elem('h3','g-caption',product[0]+' '+tr(product[1],product[2])+' — '+currency+' '+price);
  const amount=elem('p','g-cart-total',tr('तपाईंले तिरेको: ','You paid: ')+currency+' 0');
  const wallet=elem('div','g-coin-wallet');
  coins.forEach(coin=>wallet.append(button('🪙 '+coin,()=>{total+=coin;amount.textContent=tr('तपाईंले तिरेको: ','You paid: ')+currency+' '+total},'g-coin')));
  const controls=elem('div','g-tools');
  controls.append(button(tr('↺ फेरि','↺ Reset'),()=>{total=0;amount.textContent=tr('तपाईंले तिरेको: ','You paid: ')+currency+' 0'}),
  button(tr('🛒 किन्ने','🛒 Buy'),()=>{
   if(total===price){cue(true);score++;round++;draw()}
   else{cue(false);status.textContent=total>price?tr('अलि धेरै पैसा भयो।','You paid too much.'):tr('अझै पैसा पुगेन।','Not enough coins yet.')}
  }));
  board.append(elem('div','g-big-icon','🏪'),title,amount,wallet,controls);
  status.textContent=tr('ठ्याक्कै रकम पुर्‍याउनुहोस्।','Make the exact amount.');
 }
 draw();
}
function gameRunner(c){
 const {host,tr,stage,finish,every}=c;
 let lane=1,waves=0,score=0,elapsed=0,round=null;
 badge(host,tr('बायाँ/दायाँ बटनले डाइनोसोरलाई सही उत्तरको बाटोमा लैजानुहोस्।','Move the dinosaur to the lane containing the correct answer before it reaches you.'));
 const status=feedback(host);
 const board=elem('div','g-runner-world');const sky=elem('div','g-runner-sky','☁️　🌞　🌳　☁️');const road=elem('div','g-runner-road');
 const lanes=Array.from({length:3},()=>elem('div','g-runner-lane'));
 lanes.forEach(x=>road.append(x));
 const avatar=elem('div','g-runner-avatar','🦖');
 const question=elem('h3','g-runner-question');board.append(sky,question,road,avatar);host.append(board);
 const controls=elem('div','g-runner-controls');
 const left=button('⬅️',()=>move(-1)),right=button('➡️',()=>move(1));
 controls.append(left,right);host.append(controls);
 const key=e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'){e.preventDefault();move(1)}};
 window.addEventListener('keydown',key);c.cleanups.push(()=>window.removeEventListener('keydown',key));
 function move(n){lane=Math.max(0,Math.min(2,lane+n));avatar.style.left=(lane*33.333+16.667)+'%'}
 lanes.forEach((tile,i)=>tile.addEventListener('click',()=>move(i-lane)));
 function newWave(){
  let answer,choices;
  if(stage.subject==='life'){
    const safe=['🧼 Wash hands','🚸 Cross safely','🤝 Help friends','📚 Read books','🦺 Wear helmet'];
    const unsafe=['🔥 Play with fire','⚡ Touch live wires','🏃 Run into traffic','🔓 Share passwords'];
    answer=safe[Math.floor(c.rand()*safe.length)];
    choices=c.mixed([answer,...c.mixed(unsafe).slice(0,2)]);
    question.textContent=tr('🛡️ सुरक्षित बानी भएको बाटो छान्नुहोस्','🛡️ Choose the safe action lane');
  }else{
    const limit=stage.level<=3?12:stage.level<=7?30:60;
    const a=2+Math.floor(c.rand()*limit),b=1+Math.floor(c.rand()*Math.max(5,limit/2));
    const op=stage.level>=8?'×':stage.level>=5?'−':'+';
    answer=op==='×'?a*b:op==='−'?Math.max(a,b)-Math.min(a,b):a+b;
    const off=Math.max(1,Math.floor(b/2));
    choices=c.mixed([answer,answer+off,Math.max(0,answer-off)]);
    question.textContent='🧮 '+(op==='−'?Math.max(a,b):a)+' '+op+' '+(op==='−'?Math.min(a,b):b)+' = ?';
  }
  round={answer,choices};elapsed=0;
  lanes.forEach((tile,i)=>{tile.textContent=(stage.subject==='life'?'':'🪙 ')+choices[i];tile.style.setProperty('--runner-progress','0%')});
 }
 function hit(){
  if(!round)return;
  if(round.choices[lane]===round.answer){cue(true);score++;status.textContent='⭐ '+score+'/5'}
  else{cue(false);status.textContent=tr('गलत बाटो! सही उत्तर: ','Wrong lane! Answer: ')+round.answer;}
  waves++;
  if(waves===5){finish(score>=4,score,5);return}
  newWave();
 }
 newWave();
 every(()=>{
  elapsed+=100;const progress=Math.min(100,elapsed/45);
  lanes.forEach(tile=>tile.style.setProperty('--runner-progress',progress+'%'));
  if(elapsed>=4500)hit();
 },100);
}
const MAZES=[
 ['S...#','.#...','..#..','...#.','..*.G'],
 ['S.#..','..#..','.....','.#.#.','.*..G'],
 ['S....','##.#.','.....','.#.##','..*.G'],
 ['S.#..','..#..','..*..','.##..','....G']
];
function gameMaze(c){
 const {host,tr,stage,finish}=c;
 let boardMap=MAZES[(stage.level-1)%MAZES.length].map(s=>s.split(''));
 let x=0,y=0,moves=0;
 const wall=(cx,cy)=>cy<0||cy>=5||cx<0||cx>=5||boardMap[cy][cx]==='#';
 const coins=[[0,2],[2,2],[4,2]].filter(([a,b])=>!wall(a,b)),collected=new Set();
 badge(host,tr('तीरबाट पात्रलाई सार्नुहोस्। तारा बटुल्दै 🏁 सम्म पुग्नुहोस्।','Move with arrows or tap controls. Collect stars and reach the finish.'));
 const status=feedback(host),grid=elem('div','g-maze-grid');host.append(grid);
 // Static item location deliberately avoids walls. The finish is reachable in each map.
 function draw(){
  clear(grid);for(let row=0;row<5;row++)for(let col=0;col<5;col++){
   const v=boardMap[row][col],key=col+','+row;
   const txt=col===x&&row===y?'🐭':v==='#'?'🧱':v==='G'?'🏁':coins.some(([a,b])=>a===col&&b===row)&&!collected.has(key)?'⭐':'';
   const cell=elem('div','g-maze-cell '+(v==='#'?'g-wall':''),txt);grid.append(cell);
  }
  status.textContent=tr('चाल: ','Moves: ')+moves+' · ⭐ '+collected.size+'/'+coins.length;
 }
 function move(dx,dy){
  const nx=x+dx,ny=y+dy;if(wall(nx,ny))return;
  x=nx;y=ny;moves++;const key=x+','+y;
  if(coins.some(([a,b])=>a===x&&b===y))collected.add(key);
  draw();
  if(boardMap[y][x]==='G'){
   if(collected.size===coins.length)finish(true,Math.max(1,45-moves),45);
   else{status.textContent=tr('पहिले सबै तारा बटुल्नुहोस्।','Collect all stars first.')}
  }else if(moves>=Math.max(35,80-stage.level*3))finish(false,collected.size,coins.length);
 }
 const controls=elem('div','g-dpad');
 const north=button('⬆️',()=>move(0,-1)),west=button('⬅️',()=>move(-1,0)),south=button('⬇️',()=>move(0,1)),east=button('➡️',()=>move(1,0));
 controls.append(north,west,south,east);host.append(controls);
 const key=e=>{const moves={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(moves[e.key]){e.preventDefault();move(...moves[e.key])}};
 window.addEventListener('keydown',key);c.cleanups.push(()=>window.removeEventListener('keydown',key));draw();
}
function gameCoding(c){
 const {host,tr,stage,finish,later}=c;
 const map=MAZES[(stage.level+1)%MAZES.length].map(s=>s.split(''));
 const instructions=[['⬆️',0,-1],['⬇️',0,1],['⬅️',-1,0],['➡️',1,0]];
 let x=0,y=0,attempts=0,queue=[],running=false;
 badge(host,tr('रोबोटलाई 🏁 सम्म लैजाने दिशाहरू लेखेर ▶ Run थिच्नुहोस्।','Program the robot with arrow commands, then press ▶ Run to reach the goal.'));
 const status=feedback(host),grid=elem('div','g-maze-grid'),commands=elem('div','g-code-list');
 const controls=elem('div','g-tools');host.append(grid,commands,controls);
 function draw(){clear(grid);for(let row=0;row<5;row++)for(let col=0;col<5;col++){
  const v=map[row][col];grid.append(elem('div','g-maze-cell '+(v==='#'?'g-wall':''),x===col&&y===row?'🤖':v==='#'?'🧱':v==='G'?'🏁':''));
 }}
 function add(code){if(running||queue.length>=Math.max(12,24-stage.level))return;queue.push(code);commands.textContent=queue.map(c=>c[0]).join(' ')}
 for(const ins of instructions)controls.append(button(ins[0],()=>add(ins)));
 controls.append(button(tr('⌫ हटाऊ','⌫ Undo'),()=>{queue.pop();commands.textContent=queue.map(c=>c[0]).join(' ')}));
 controls.append(button('▶ Run',()=>{
  if(running||!queue.length)return;
  running=true;const list=[...queue];let i=0;
  function step(){
   if(i===list.length){running=false;attempts++;if(map[y][x]==='G')finish(true,Math.max(1,20-attempts),20);
    else{cue(false);status.textContent=tr('अझै पुगेन। मार्ग सुधार्नुहोस्।','Not there yet. Change your program.');x=0;y=0;draw()}
    return}
   const ins=list[i++],nx=x+ins[1],ny=y+ins[2];
   if(nx>=0&&ny>=0&&nx<5&&ny<5&&map[ny][nx]!=='#'){x=nx;y=ny}
   draw();later(step,140);
  }step();
 }));
 draw();status.textContent=tr('आफ्नो पहिलो Program बनाऔँ।','Build your first program.');
}
function gameSorting(c){
 const {host,tr,stage,finish}=c;
 const life=stage.subject==='life',advanced=stage.level>=8,medium=stage.level>=5;
 let cats,items;
 if(life&&advanced){
  cats=[['Private info','निजी सूचना'],['Public topic','सार्वजनिक विषय']];
  items=[
   ['🔑 Password',0],['🏡 Home address',0],['📱 Family phone number',0],['🏫 Child school ID',0],
   ['🌦️ Weather',1],['🐈 Animal facts',1],['🌍 Continents',1],['🌳 Plant science',1]
  ];
 }else if(life&&medium){
  cats=[['Good habit','राम्रो बानी'],['Risky habit','जोखिमपूर्ण बानी']];
  items=[
   ['🛌 Sleep on time',0],['💧 Drink clean water',0],['📖 Read every day',0],['🧼 Wash hands',0],
   ['🔥 Play with matches',1],['🚸 Ignore road signals',1],['📱 Use phone all night',1],['🔓 Share passwords',1]
  ];
 }else if(life){
  cats=[['Safe habit','सुरक्षित बानी'],['Unsafe habit','असुरक्षित बानी']];
  items=[
   ['🧼 Wash hands',0],['🚸 Cross at crossing',0],['🪥 Brush teeth',0],['📚 Read books',0],
   ['🙅 Share passwords',1],['⚡ Touch live wires',1],['🏃 Run onto roads',1],['🔥 Play with fire',1]
  ];
 }else if(advanced){
  cats=[['Renewable energy','नवीकरणीय ऊर्जा'],['Fossil fuel','जीवाश्म इन्धन']];
  items=[
   ['☀️ Solar power',0],['🌬️ Wind power',0],['🌊 Flowing water energy',0],['🌋 Geothermal energy',0],
   ['🪨 Coal',1],['🛢️ Petroleum',1],['⛽ Natural gas',1],['🚗 Gasoline',1]
  ];
 }else if(medium){
  cats=[['Plant','वनस्पति'],['Animal','जनावर']];
  items=[
   ['🌳 Tree',0],['🌹 Rose',0],['🌱 Seedling',0],['🍀 Clover',0],
   ['🐘 Elephant',1],['🐈 Cat',1],['🦜 Parrot',1],['🐟 Fish',1]
  ];
 }else{
  cats=[['Living','जीवित'],['Nonliving','निर्जीव']];
  items=[
   ['🌳 Tree',0],['🐶 Dog',0],['🐟 Fish',0],['🌼 Flower',0],
   ['📘 Book',1],['🪑 Chair',1],['🚲 Bicycle',1],['💻 Computer',1]
  ];
 }
 const cards=c.mixed(items);let index=0,score=0;
 badge(host,tr('कार्ड हेर्नुहोस् र सही टोकरी छान्नुहोस्।','Read each card and put it in the correct learning basket.'));
 const status=feedback(host),board=elem('div','g-play-board'),card=elem('div','g-sort-card');
 const bins=elem('div','g-baskets');host.append(board);board.append(card,bins);
 function draw(){
  if(index===cards.length){finish(score>=6,score,cards.length);return}
  const item=cards[index];card.textContent=item[0];clear(bins);
  cats.forEach(([en,ne],choice)=>bins.append(button('🧺 '+tr(ne,en),()=>{
    if(choice===item[1]){cue(true);score++;status.textContent=tr('✅ सही टोकरी!','✅ Correct basket!')}
    else{cue(false);status.textContent=tr('सही वर्ग: ','Correct category: ')+tr(cats[item[1]][1],cats[item[1]][0]);}
    index++;draw();
  },'g-basket')));
 }
 draw();
}
root.BalArcade={TYPES,MAP,topics,typeFor,createGame,MAZES,LINES};
})(window);
