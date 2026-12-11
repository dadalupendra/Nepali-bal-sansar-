/* Himalaya English games for ages 4–6: three original standalone games (always open, not part of the
   English 10-level chain). Built on the shared helpers in game-kit.js (window.BalGameKit); no assets, no tracking.
   Each game has 10 internal levels; difficulty comes from stage.level (1–10) through ramp(). */
(function(root){
'use strict';
const K=root.BalGameKit;
const {el,btn,board,status,instruct,sfx,speak,ramp}=K;
const MODES=['en-himal-sounds','en-himal-rhyme','en-himal-sight'];

const setClass=(b,base,state)=>{b.className=state?base+' '+state:base};

/* Himalayan animals with the first sound of their English name. */
const ANIMALS=[
 {w:'yak',e:'🐃'},{w:'goat',e:'🐐'},{w:'eagle',e:'🦅'},{w:'tiger',e:'🐯'},{w:'monkey',e:'🐒'},
 {w:'bear',e:'🐻'},{w:'horse',e:'🐴'},{w:'owl',e:'🦉'},{w:'snake',e:'🐍'},{w:'sheep',e:'🐑'},
 {w:'mouse',e:'🐭'},{w:'leopard',e:'🐆'},{w:'panda',e:'🐼'}
];

/* Rhyme families: the first word is the picture clue; the rest rhyme with it. */
const RHYMES=[
 {clue:'🐱',words:['cat','hat','mat','bat','sat','fat']},
 {clue:'☀️',words:['sun','bun','fun','run','ton']},
 {clue:'🐝',words:['bee','tree','key','see','knee']},
 {clue:'🧢',words:['cap','map','nap','tap','lap']},
 {clue:'🐸',words:['frog','log','dog','fog']}
];

/* Sight words for early readers, with look-alike pairs that appear at higher levels. */
const SIGHT=['the','and','is','see','big','up','we','can','go','it','to','a'];
const LOOKALIKE={the:'they',see:'sea',big:'bag',up:'us',can:'cat',is:'in',it:'at',go:'so'};

/* Shared round: show tappable balloons; the round is finished when every correct one is popped. */
function pickRound(c,area,st,items,isRight,need,onDone){
 const {tr}=c;let found=0,wrong=0;
 const grid=el('div','e-tile-grid');
 c.mixed(items).forEach(it=>{
  const b=btn(it.label,()=>{
   if(b.disabled)return;
   if(isRight(it)){
    found++;b.disabled=true;setClass(b,'g-button e-pic-sound','e-done');sfx(true);
    st.textContent=tr('✅ राम्रो! ','✅ Good! ')+found+' / '+need;
    if(found===need)onDone(wrong===0);
   }else{
    wrong++;sfx(false);st.textContent=tr('❌ फेरि प्रयास गर्नुहोस्।','❌ Try again.');
   }
  },'g-button e-pic-sound','Balloon '+it.label);
  grid.append(b);
 });
 area.append(grid);
}

/* 1. Sound Safari — hear a letter sound, tap the animal whose name starts with it. */
function gameSounds(c){
 const {tr,stage,finish,later}=c,lvl=stage.level,ROUNDS=3;
 const total=ramp(lvl,3,6);
 instruct(c,'आवाज सुन्नुहोस्, त्यही अक्षरबाट सुरु हुने जनावरमा थिच्नुहोस्।','Listen to the sound, then tap the animal whose name STARTS with it.');
 const st=status(c),area=board(c);let round=0,score=0;
 const letters=[...new Set(ANIMALS.map(a=>a.w[0]))];
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const L=c.mixed(letters)[0];
  const yes=c.mixed(ANIMALS.filter(a=>a.w[0]===L)).slice(0,1);
  const no=c.mixed(ANIMALS.filter(a=>a.w[0]!==L)).slice(0,total-1);
  const say=()=>speak('Which animal starts with the sound '+L+'?','en');
  area.append(btn('🔊 '+tr('फेरि सुन्नुहोस्','Listen again'),say,'g-button e-listen'),
   el('p','e-subtitle',tr('यो अक्षर: ','Starts with: ')+L));
  const items=yes.concat(no).map(a=>({label:a.e+' '+a.w,word:a.w}));
  pickRound(c,area,st,items,it=>it.word[0]===L,1,clean=>{score+=clean?1:0;round++;later(draw,900)});
  say();
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 2. Rhyming Balloons — the picture clue is shown; tap every balloon that rhymes with it. */
function gameRhyme(c){
 const {tr,stage,finish,later}=c,lvl=stage.level,ROUNDS=3;
 instruct(c,'चित्र हेर्नुहोस्, त्यससँग तुक मिल्ने सबै बेलुन थिच्नुहोस्।','Look at the picture, then pop every balloon that RHYMES with it.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const family=c.mixed(RHYMES)[0];
  const [target,...rhymes]=c.mixed(family.words);
  const need=Math.min(rhymes.length,ramp(lvl,1,3));
  const rhymeChoices=c.mixed(rhymes).slice(0,need);
  const others=RHYMES.filter(f=>f!==family).flatMap(f=>f.words);
  const distractors=c.mixed(others).slice(0,ramp(lvl,3,6)-need);
  const items=rhymeChoices.concat(distractors).map(w=>({label:'🎈 '+w,word:w}));
  const clue=el('p','g-big-icon',family.clue);clue.setAttribute('aria-hidden','true');
  const word=el('p','e-subtitle',tr('यो शब्दसँग मिल्ने: ','Rhymes with: ')+target);
  area.append(clue,word);
  const rhymeSet=new Set(rhymeChoices);
  pickRound(c,area,st,items,it=>rhymeSet.has(it.word),need,clean=>{score+=clean?1:0;round++;later(draw,900)});
  speak('Find the words that rhyme with '+target,'en');
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 3. Sight Word Pop — a sight word is shown; pop the balloon with the same word (look-alikes from level 5). */
function gameSight(c){
 const {tr,stage,finish,later}=c,lvl=stage.level,ROUNDS=3;
 instruct(c,'दिइएको शब्द ध्यानले हेर्नुहोस्, उही शब्दको बेलुन थिच्नुहोस्।','Look carefully at the word, then pop the balloon with the SAME word.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const target=c.mixed(SIGHT)[0];
  const count=ramp(lvl,3,6);
  const similar=lvl>=5&&LOOKALIKE[target]?[LOOKALIKE[target]]:[];
  const pool=SIGHT.filter(w=>w!==target&&!similar.includes(w));
  const items=[target,...similar,...c.mixed(pool).slice(0,count-1-similar.length)]
    .map(w=>({label:'🎈 '+w,word:w}));
  const big=el('p','e-subtitle',tr('यो शब्द खोज्नुहोस्: ','Find this word: ')+target);
  big.setAttribute('lang','en');
  area.append(big);
  pickRound(c,area,st,items,it=>it.word===target,1,clean=>{score+=clean?1:0;round++;later(draw,900)});
  speak(target,'en');
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

const GAMES={'en-himal-sounds':gameSounds,'en-himal-rhyme':gameRhyme,'en-himal-sight':gameSight};

const META={
 'en-himal-sounds':{nameEn:'Yeti Sound Safari',nameNe:'हिमाली ध्वनि यात्रा',gameEn:'Animal Starts With…',gameNe:'जनावर कुन अक्षरबाट?',color:'green',scene:['SOUND SAFARI','🐃 🐯',['#c9f2d9','#eefcf3']]},
 'en-himal-rhyme':{nameEn:'Rhyming Balloons',nameNe:'तुक मिल्ने बेलुन',gameEn:'Pop the Rhymes',gameNe:'तुक मिल्ने बेलुन',color:'teal',scene:['RHYMING BALLOONS','🐱 🎈',['#c7f3ec','#effdfa']]},
 'en-himal-sight':{nameEn:'Sight Word Pop',nameNe:'शब्द पप',gameEn:'Pop the Same Word',gameNe:'उही शब्द थिच्ने',color:'gold',scene:['SIGHT WORD POP','the 🎈',['#ffeab0','#fff9e4']]}
};

root.BalEnglishHimalayaGames={MODES,META,ANIMALS,RHYMES,SIGHT,run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown Himalaya English game: '+mode);fn(ctx)}};
})(window);
