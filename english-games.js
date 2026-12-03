/* English mini-games: ten different modes, 10 levels each (Pre-K/KG → Grade 8).
   Uses the shared helpers in game-kit.js (window.BalGameKit). No external assets or tracking.
   Mode order = stage order: index i is level i+1. */
(function(root){
'use strict';
const K=root.BalGameKit;
const {el,btn,rint,board,status,instruct,sfx,speak}=K;
const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MODES=['en-abc','en-word-builder','en-picture-match','en-spelling-bee','en-sentence-puzzle',
 'en-listening','en-alphabet-tracing','en-vocab-memory','en-reading','en-word-catch'];

const WORDS=[
 {w:'cat',e:'🐱'},{w:'dog',e:'🐶'},{w:'sun',e:'☀️'},{w:'hat',e:'🎩'},{w:'cup',e:'🥤'},{w:'bed',e:'🛏️'},
 {w:'fish',e:'🐟'},{w:'apple',e:'🍎'},{w:'banana',e:'🍌'},{w:'rabbit',e:'🐰'},{w:'school',e:'🏫'},{w:'flower',e:'🌸'},
 {w:'butterfly',e:'🦋'},{w:'elephant',e:'🐘'},{w:'umbrella',e:'☂️'},{w:'computer',e:'💻'},{w:'mountain',e:'⛰️'},{w:'library',e:'📚'}
];
const SOUNDS=[
 {w:'cat',e:'🐱'},{w:'cup',e:'🥤'},{w:'dog',e:'🐶'},{w:'sun',e:'☀️'},{w:'hat',e:'🎩'},{w:'bed',e:'🛏️'},
 {w:'ball',e:'⚽'},{w:'banana',e:'🍌'},{w:'fish',e:'🐟'},{w:'frog',e:'🐸'},{w:'mouse',e:'🐭'},{w:'pen',e:'🖊️'},
 {w:'tiger',e:'🐯'},{w:'rabbit',e:'🐰'},{w:'apple',e:'🍎'}
];
const SENTENCES=[
 'I like cats.','The sun is hot.','We go to school.','She has a red bag.','My dog can run fast.',
 'The bird sings in the tree.','Birds can fly high in the sky.','We read books at the library.',
 'He drinks milk every morning.','Our teacher helps us learn new words.'
];
const PASSAGES=[
 {text:'The cat sat on the mat. A dog ran to the red barn.',tags:{cat:'animal',dog:'animal',sat:'action',ran:'action',red:'colour'}},
 {text:'A blue bird flew over the green tree.',tags:{bird:'animal',flew:'action',blue:'colour',green:'colour'}},
 {text:'The fish swam in the blue sea and the frog jumped.',tags:{fish:'animal',frog:'animal',swam:'action',jumped:'action',blue:'colour'}},
 {text:'My yellow duck can swim and hop.',tags:{duck:'animal',yellow:'colour',swim:'action',hop:'action'}},
 {text:'The brown horse runs and the white rabbit hops.',tags:{horse:'animal',rabbit:'animal',brown:'colour',white:'colour',runs:'action',hops:'action'}},
 {text:'The tiger ate meat and the lion slept.',tags:{tiger:'animal',lion:'animal',ate:'action',slept:'action'}}
];
/* 7×5 pixel letters for tracing: '#' = stroke cell, '.' = empty. Each has 5 rows of 5. */
const LETTERS={
 I:['.###.','..#..','..#..','..#..','.###.'], L:['#....','#....','#....','#....','#####'],
 T:['#####','..#..','..#..','..#..','..#..'], O:['.###.','#...#','#...#','#...#','.###.'],
 X:['#...#','.#.#.','..#..','.#.#.','#...#'], A:['.###.','#...#','#####','#...#','#...#'],
 H:['#...#','#...#','#####','#...#','#...#'], E:['#####','#....','####.','#....','#####'],
 F:['#####','#....','####.','#....','#....'], K:['#...#','#..#.','###..','#..#.','#...#'],
 M:['#...#','##.##','#.#.#','#...#','#...#'], N:['#...#','##..#','#.#.#','#..##','#...#'],
 W:['#...#','#...#','#.#.#','##.##','#...#'], Z:['#####','...#.','..#..','.#...','#####'],
 V:['#...#','#...#','#...#','.#.#.','..#..']
};
const LETTER_GROUPS=[['I','L','T','O','X'],['A','H','E','F','K'],['M','N','W','Z','V']];

const lenRange=lvl=>lvl<=3?[2,3]:lvl<=6?[3,6]:[5,9];
const wordsFor=lvl=>{const [lo,hi]=lenRange(lvl);return WORDS.filter(x=>x.w.length>=lo&&x.w.length<=hi)};
const pick=(c,arr,n)=>c.mixed(arr).slice(0,n);
const grp=lvl=>lvl<=3?0:lvl<=6?1:2;
const CATS=['animal','colour','action'];
const CAT_NE={animal:'जनावर',colour:'रङ',action:'काम गर्ने शब्द'};
const clean=t=>String(t).toLowerCase().replace(/[^a-z]/g,'');
const tagOf=(p,t)=>p.tags[clean(t)];
const setClass=(b,base,state)=>{b.className=state?base+' '+state:base};

/* 1. ABC Adventure — tap letters in alphabetical order from a starting letter. */
function gameABC(c){
 const {host,tr,stage,finish}=c,lvl=stage.level;
 const seqLen=lvl<=3?4:lvl<=6?6:8, distract=lvl<=3?0:lvl<=6?2:4;
 instruct(c,'अक्षरहरू वर्णमाला क्रममा थिच्नुहोस् (A, B, C…)।','Tap the letters in ABC order (A, B, C…).');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===3){finish(score>=2,score,3);return}
  area.replaceChildren();
  const start=lvl<=3?0:lvl<=6?rint(c,0,6):rint(c,0,26-seqLen);
  const seq=ALPHA.slice(start,start+seqLen).split('');
  const others=c.mixed(ALPHA.split('').filter(x=>!seq.includes(x))).slice(0,distract);
  const tiles=c.mixed(seq.concat(others));
  let next=0,wrong=0;
  area.append(el('h3','g-caption',tr('🔤 '+seq[0]+' बाट सुरु गर्नुहोस्','🔤 Start with '+seq[0])));
  const grid=el('div','e-tile-grid');
  tiles.forEach(letter=>{
   const t=btn(letter,()=>{
    if(t.disabled)return;
    if(letter===seq[next]){
     next++;t.disabled=true;setClass(t,'g-button e-tile','e-done');sfx(true);
     st.textContent=tr('✅ राम्रो! ','✅ Good! ')+next+' / '+seq.length;
     if(next===seq.length){score+=wrong?0:1;round++;c.later(draw,700)}
    }else{
     wrong++;sfx(false);
     st.textContent=tr('❌ त्यो होइन। वर्णमाला क्रममा अर्को अक्षर खोज्नुहोस्।','❌ Not that one. Find the next letter in ABC order.');
    }
   },'g-button e-tile','Letter '+letter);
   grid.append(t);
  });
  area.append(grid);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / 3';
 }
 draw();
}

/* 2. Word Builder — look at the picture and tap letter tiles to spell the word. */
function gameBuilder(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3;
 const extra=lvl<=3?1:lvl<=6?2:3;
 instruct(c,'चित्र हेरेर अक्षर थिचेर शब्द बनाउनुहोस्। ⌫ ले अन्तिम अक्षर हटाउँछ।','Look at the picture and tap letters to spell the word. ⌫ removes the last letter.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const item=pick(c,wordsFor(lvl),1)[0],w=item.w;
  const decoys=c.mixed(ALPHA.toLowerCase().split('').filter(x=>!w.includes(x))).slice(0,extra);
  const tiles=c.mixed(w.split('').concat(decoys));
  const used=[];let typed='';
  const big=el('div','e-big-emoji',item.e);
  const slots=el('p','e-word-slots','');
  const render=()=>{slots.textContent=typed.padEnd(w.length,'_').split('').join(' ')};
  const grid=el('div','e-tile-grid');
  const tileBtns=tiles.map(ch=>{
   const b=btn(ch,()=>{
    if(b.disabled||typed.length>=w.length)return;
    used.push(b);typed+=ch;b.disabled=true;setClass(b,'g-button e-tile','e-done');render();
    if(typed.length===w.length){
     if(typed===w){score++;round++;sfx(true);st.textContent=tr('🎉 सही! ','🎉 Correct! ')+w;c.later(draw,800)}
     else{
      sfx(false);st.textContent=tr('❌ फेरि प्रयास गर्नुहोस्। ⌫ थिच्नुहोस्।','❌ Not quite. Tap ⌫ and try again.');
     }
    }
   },'g-button e-tile','Letter '+ch);
   grid.append(b);return b;
  });
  const undo=btn('⌫',()=>{
   const b=used.pop();if(!b)return;
   b.disabled=false;setClass(b,'g-button e-tile','');typed=typed.slice(0,-1);render();st.textContent='';
  },'g-button e-undo',tr('मेटाउनुहोस्','Undo'));
  area.append(big,slots,grid,undo);
  render();
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 3. Picture Matching — tap a picture, then tap its word. */
function gamePictures(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3;
 const pairs=lvl<=3?2:lvl<=6?3:4;
 instruct(c,'पहिले चित्र थिच्नुहोस्, त्यसपछि त्यसको शब्द थिच्नुहोस्।','Tap a picture first, then tap its word.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const items=pick(c,wordsFor(lvl),pairs);
  let sel=null,matched=0,wrong=0;
  const pics=el('div','e-pair-col'),words=el('div','e-pair-col');
  c.mixed(items).forEach(it=>{
   const b=btn(it.e,()=>{
    if(b.disabled)return;
    if(sel&&sel.b!==b)setClass(sel.b,'g-button e-card e-pic','');
    sel={it,b};setClass(b,'g-button e-card e-pic','e-picked');
    st.textContent=tr('अब यसको शब्द थिच्नुहोस्।','Now tap its word.');
   },'g-button e-card e-pic','Picture');
   pics.append(b);
  });
  c.mixed(items).forEach(it=>{
   const b=btn(it.w,()=>{
    if(b.disabled)return;
    if(!sel){st.textContent=tr('पहिले चित्र थिच्नुहोस्।','Tap a picture first.');return}
    if(sel.it.w===it.w){
     matched++;sfx(true);
     sel.b.disabled=true;setClass(sel.b,'g-button e-card e-pic','e-done');
     b.disabled=true;setClass(b,'g-button e-card e-word','e-done');
     st.textContent=tr('✅ मिल्यो! ','✅ Matched! ')+matched+' / '+pairs;
     sel=null;
     if(matched===pairs){score+=wrong?0:1;round++;c.later(draw,800)}
    }else{
     wrong++;sfx(false);setClass(sel.b,'g-button e-card e-pic','');sel=null;
     st.textContent=tr('❌ मिलेन। फेरि प्रयास गर्नुहोस्।','❌ Not a match. Try again.');
    }
   },'g-button e-card e-word','Word');
   words.append(b);
  });
  const grid=el('div','e-pair-grid');grid.append(pics,words);
  area.append(el('h3','g-caption',tr('🖼️ चित्र र शब्द मिलाउनुहोस्','🖼️ Match each picture to its word')),grid);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 4. Spelling Bee — hear the word (or see the picture) and type the spelling. */
function gameSpelling(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=4;
 instruct(c,'🔊 सुन्नुहोस् वा चित्र हेर्नुहोस्, त्यसपछि अंग्रेजीमा हिज्जे लेख्नुहोस्। Enter थिच्नुहोस्।','Listen or look at the picture, then type the English spelling. Press Enter.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=3,score,ROUNDS);return}
  area.replaceChildren();
  const item=pick(c,wordsFor(lvl),1)[0];let attempts=0,closed=false;
  const inp=el('input','e-spell-input');
  inp.type='text';inp.autocomplete='off';inp.maxLength=14;
  inp.setAttribute('aria-label',tr('हिज्जे लेख्नुहोस्','Type the spelling'));
  inp.value='';
  const close=(ok)=>{closed=true;round++;if(ok)score++;c.later(draw,ok?900:1600)};
  const submit=()=>{
   if(closed)return;
   const v=String(inp.value).trim().toLowerCase();
   if(!v)return;
   if(v===item.w){sfx(true);st.textContent=tr('🎉 सही! ','🎉 Correct! ')+item.w;close(true);return}
   attempts++;sfx(false);
   if(attempts>=2){st.textContent=tr('उत्तर: ','Answer: ')+item.w;close(false);return}
   st.textContent=tr('❌ फेरि प्रयास गर्नुहोस्। सुरु: "','❌ Try again. It starts with "')+item.w[0]+'"';
   inp.value='';
  };
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){if(e.preventDefault)e.preventDefault();submit()}});
  area.append(el('div','e-big-emoji',item.e),
   btn('🔊 '+tr('सुन्नुहोस्','Listen'),()=>speak(item.w,'en'),'g-button e-listen'),
   el('p','e-subtitle',tr('🔊 शब्द सुन्नुहोस् वा चित्र हेर्नुहोस्।','🔊 Listen or look at the picture.')),
   inp,btn('✓ '+tr('जाँच','Check'),submit,'g-button e-check'));
  inp.focus&&inp.focus();
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 5. Sentence Puzzle — rebuild the sentence by tapping word tiles in order. */
function gameSentence(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3;
 const [lo,hi]=lvl<=3?[3,4]:lvl<=6?[4,6]:[6,9];
 const pool=SENTENCES.filter(s=>{const n=s.split(' ').length;return n>=lo&&n<=hi});
 instruct(c,'शब्दहरू सही क्रममा थिचेर वाक्य बनाउनुहोस्। माथिको शब्द थिचेर हटाउन सकिन्छ।','Tap the words in the right order to build the sentence. Tap a word above to remove it.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const sentence=pick(c,pool,1)[0],words=sentence.split(' ');
  let order=c.mixed(words);
  if(order.join(' ')===sentence)order=order.slice().reverse();
  const used=[];const answer=el('div','e-answer','');
  const tiles=order.map(w=>{
   const b=btn(w,()=>{
    if(b.disabled)return;
    const chip=btn(w,()=>{
     const i=used.findIndex(u=>u.b===b);if(i<0)return;
     used.splice(i,1);b.disabled=false;setClass(b,'g-button e-word-tile','');
     answer.replaceChildren(...used.map(u=>u.chip));st.textContent='';
    },'g-button e-chip');
    used.push({b,w,chip});b.disabled=true;setClass(b,'g-button e-word-tile','e-done');
    answer.replaceChildren(...used.map(u=>u.chip));
    if(used.length===words.length){
     const built=used.map(u=>u.w).join(' ');
     if(built===sentence){score++;round++;sfx(true);st.textContent=tr('🎉 सही वाक्य! ','🎉 Correct sentence! ')+sentence;c.later(draw,900)}
     else{sfx(false);st.textContent=tr('❌ क्रम मिलेन। फेरि प्रयास गर्नुहोस्।','❌ Wrong order. Tap a word above to remove it.')}
    }
   },'g-button e-word-tile','Word '+w);
   return b;
  });
  const grid=el('div','e-tile-grid');tiles.forEach(t=>grid.append(t));
  area.append(answer,grid);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 6. Listening Adventure — hear the letter sound and tap every picture that starts with it. */
function gameListening(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3;
 const total=lvl<=3?4:lvl<=6?6:8, need=lvl<=3?2:lvl<=6?2:3;
 instruct(c,'आवाज सुनेर सही सुरुको चित्र सबै थिच्नुहोस्। आवाज नआए पनि पाठ देखिन्छ।','Listen, then tap every picture whose word starts with the sound. The text shows even without sound.');
 const st=status(c),area=board(c);let round=0,score=0;
 const counts={};SOUNDS.forEach(s=>{counts[s.w[0]]=(counts[s.w[0]]||0)+1});
 const letters=Object.keys(counts).filter(l=>counts[l]>=need);
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const L=pick(c,letters,1)[0];
  const yes=c.mixed(SOUNDS.filter(s=>s.w[0]===L)).slice(0,need);
  const no=c.mixed(SOUNDS.filter(s=>s.w[0]!==L)).slice(0,total-need);
  let found=0,wrong=0;
  const say=()=>speak('Tap every picture that starts with the sound '+L.toLowerCase(),'en');
  const subtitle=el('p','e-subtitle',tr('🔊 "'+L.toLowerCase()+'" ध्वनिबाट सुरु हुने सबै चित्र थिच्नुहोस्','🔊 Tap every picture that STARTS with the sound "'+L.toLowerCase()+'"'));
  const grid=el('div','e-tile-grid');
  c.mixed(yes.concat(no)).forEach(s=>{
   const b=btn(s.e,()=>{
    if(b.disabled)return;
    if(s.w[0]===L){found++;b.disabled=true;setClass(b,'g-button e-pic-sound','e-done');sfx(true);
     st.textContent=tr('✅ राम्रो! ','✅ Good! ')+found+' / '+need;
     if(found===need){score+=wrong?0:1;round++;c.later(draw,800)}
    }else{wrong++;sfx(false);st.textContent=tr('❌ त्यो चित्र यो ध्वनिबाट सुरु हुँदैन।','❌ That picture does not start with this sound.')}
   },'g-button e-pic-sound','Picture of '+s.w);
   grid.append(b);
  });
  area.append(btn('🔊 '+tr('फेरि सुन्नुहोस्','Listen again'),say,'g-button e-listen'),subtitle,grid);
  say();
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 7. Alphabet Tracing — tap the stroke cells of the letter in writing order (top→bottom, left→right). */
function gameTracing(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3;
 const group=LETTER_GROUPS[grp(lvl)];
 instruct(c,'अक्षरको रेखा (●) मा क्रमसँग थिच्नुहोस्: माथिबाट तल, बायाँबाट दायाँ।','Trace the letter: tap the dots in order, top to bottom and left to right.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const L=group[(round+rint(c,0,group.length-1))%group.length],rows=LETTERS[L];
  const order=[];
  rows.forEach((row,r)=>row.split('').forEach((ch,col)=>{if(ch==='#')order.push({r,col})}));
  let next=0,wrong=0;
  area.append(el('h3','g-caption',tr('✏️ अक्षर: '+L,'✏️ Letter: '+L)));
  const grid=el('div','e-trace-grid');
  rows.forEach((row,r)=>row.split('').forEach((ch,col)=>{
   const cell=btn(ch==='#'?'●':'',()=>{
    if(cell.disabled)return;
    if(ch!=='#'){wrong++;sfx(false);st.textContent=tr('❌ यो रेखामा छैन। ● थिच्नुहोस्।','❌ Not on the letter. Tap a ● dot.');return}
    const want=order[next];
    if(want.r!==r||want.col!==col){wrong++;sfx(false);st.textContent=tr('❌ क्रम मिलेन। माथिबाट सुरु गर्नुहोस्।','❌ Wrong order. Start from the top.');return}
    next++;cell.disabled=true;setClass(cell,'g-button e-trace','e-done');sfx(true);
    st.textContent=tr('✅ राम्रो! ','✅ Good! ')+next+' / '+order.length;
    if(next===order.length){score+=wrong?0:1;round++;c.later(draw,800)}
   },'g-button e-trace','Row '+(r+1)+' column '+(col+1));
   cell.dataset.ink=ch;
   grid.append(cell);
  }));
  area.append(grid);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 8. Vocabulary Memory — flip cards to find each word's picture. */
function gameMemory(c){
 const {host,tr,stage,finish}=c,lvl=stage.level;
 const n=lvl<=3?3:lvl<=6?4:6;
 instruct(c,'कार्ड पल्टाउनुहोस्। शब्द र त्यसको चित्र मिलाउनुहोस्।','Flip two cards. Match each word with its picture.');
 const st=status(c),area=board(c);
 const items=pick(c,wordsFor(lvl),n);
 const cards=c.mixed(items.flatMap(it=>[{face:it.w,pid:it.w},{face:it.e,pid:it.w}]));
 let open=[],matched=0,moves=0,locked=false;
 const grid=el('div','e-memory-grid');
 const buttons=cards.map((card,i)=>{
  const b=btn('❔',()=>{
   if(locked||b.disabled||open.includes(card)||card.done)return;
   b.textContent=card.face;setClass(b,'g-button e-mem','e-open');open.push(card);
   if(open.length<2)return;
   moves++;locked=true;
   const [a,bb]=open;
   if(a.pid===bb.pid){
    a.done=bb.done=true;matched++;sfx(true);
    buttons[cards.indexOf(a)].disabled=true;buttons[cards.indexOf(bb)].disabled=true;
    buttons[cards.indexOf(a)].className='g-button e-mem e-done';buttons[cards.indexOf(bb)].className='g-button e-mem e-done';
    open=[];locked=false;
    st.textContent=tr('✅ जोडी मिल्यो! ','✅ Pair found! ')+matched+' / '+n;
    if(matched===n)finish(true,matched,n);
   }else{
    sfx(false);st.textContent=tr('❌ मिलेन। फेरि प्रयास गर्नुहोस्।','❌ No match. Try again.');
    c.later(()=>{
     buttons[cards.indexOf(a)].textContent='❔';buttons[cards.indexOf(bb)].textContent='❔';
     setClass(buttons[cards.indexOf(a)],'g-button e-mem','');setClass(buttons[cards.indexOf(bb)],'g-button e-mem','');
     open=[];locked=false;
    },900);
   }
  },'g-button e-mem','Card '+(i+1));
  grid.append(b);return b;
 });
 area.append(grid);
 st.textContent=tr('जोडी: ','Pairs: ')+'0 / '+n+' · '+tr('चाल: ','Moves: ')+moves;
}

/* 9. Reading Adventure — read a passage and tap every word in the asked group. */
function gameReading(c){
 const {host,tr,stage,finish}=c,lvl=stage.level,ROUNDS=3;
 const cat=CATS[grp(lvl)];
 const pool=PASSAGES.filter(p=>Object.values(p.tags).includes(cat));
 instruct(c,'कथा पढ्नुहोस्। सोधिएको समूहका सबै शब्द थिच्नुहोस्।','Read the passage. Tap every word from the group you are asked for.');
 const st=status(c),area=board(c);let round=0,score=0;
 function draw(){
  if(round===ROUNDS){finish(score>=2,score,ROUNDS);return}
  area.replaceChildren();
  const p=pick(c,pool,1)[0],tokens=p.text.split(' ');
  const total=tokens.filter(t=>tagOf(p,t)===cat).length;
  let found=0,wrong=0;
  const para=el('div','e-passage');
  tokens.forEach(t=>{
   const b=btn(t,()=>{
    if(b.disabled)return;
    if(tagOf(p,t)===cat){found++;b.disabled=true;setClass(b,'g-button e-tok','e-done');sfx(true);
     st.textContent=tr('✅ ','✅ ')+found+' / '+total;
     if(found===total){score+=wrong?0:1;round++;c.later(draw,800)}
    }else{wrong++;sfx(false);st.textContent=tr('❌ यो शब्द यस समूहमा छैन।','❌ That word is not in this group.')}
   },'g-button e-tok','Word '+t);
   para.append(b);
  });
  area.append(el('h3','g-caption',tr('🔎 '+CAT_NE[cat]+' खोज्नुहोस्','🔎 Find every '+cat+' word')),
   btn('🔊 '+tr('कथा सुन्नुहोस्','Read aloud'),()=>speak(p.text,'en'),'g-button e-listen'),para);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+ROUNDS;
 }
 draw();
}

/* 10. Word Catching — catch falling words that match the rule; three misses/wrong taps end the game. */
function gameCatch(c){
 const {host,tr,stage,finish,every}=c,lvl=stage.level;
 const rule=lvl<=3?'start':lvl<=6?'contain':'end';
 const goal=lvl<=3?5:lvl<=6?7:9, LIVES=3;
 const target=pick(c,WORDS,1)[0].w;
 const L=rule==='start'?target[0]:rule==='end'?target.slice(-1):target[rint(c,1,target.length-2)]||target[1];
 const matches=w=>rule==='start'?w[0]===L:rule==='end'?w.slice(-1)===L:w.includes(L);
 const desc={start:['सुरु हुने','START with'],contain:['बीचमा भएको','CONTAIN'],end:['अन्त्य हुने','END with']}[rule];
 instruct(c,'गिर्ने शब्दहरूमध्ये नियम मिल्ने शब्द थिच्नुहोस्। गलत थिचे वा छुटे जीवन घट्छ।','Tap the falling words that match the rule. Wrong taps or missed matches cost a life.');
 const st=status(c),area=board(c);
 area.append(el('h3','g-caption',tr('🎯 "'+L+'" '+desc[0]+' शब्द समात्नुहोस्','🎯 Catch words that '+desc[1]+' "'+L+'"')));
 const field=el('div','e-field');area.append(field);
 let items=[],caught=0,lives=LIVES,finished=false;
 const counter=el('p','e-subtitle','');area.append(counter);
 const show=()=>{counter.textContent=tr('⭐ '+caught+' / '+goal+' · ❤️ जीवन: '+lives,'⭐ '+caught+' / '+goal+' · ❤️ Lives: '+lives)};
 const end=(win)=>{if(finished)return;finished=true;finish(win,caught,goal)};
 const remove=it=>{items=items.filter(x=>x!==it);it.node.remove()};
 const spawn=()=>{
  const pool=c.rand()<0.5?WORDS.filter(x=>matches(x.w)):WORDS.filter(x=>!matches(x.w));
  const it=pick(c,pool.length?pool:WORDS,1)[0];
  const item={it,node:null,row:0,hit:matches(it.w)};
  item.node=btn(it.e+' '+it.w,()=>{
   if(finished)return;
   if(item.hit){caught++;sfx(true);st.textContent=tr('✅ राम्रो! ','✅ Caught! ')}
   else{lives--;sfx(false);st.textContent=tr('❌ नियम मिलेन! ','❌ Wrong word! ')}
   remove(item);show();
   if(caught>=goal)end(true);else if(lives<=0)end(false);
  },'g-button e-falling','Word '+it.w);
  item.node.style.left=(rint(c,0,78))+'%';item.node.style.top='0%';
  items.push(item);field.append(item.node);
 };
 const tick=()=>{
  if(finished)return;
  spawn();
  items.slice().forEach(x=>{
   x.row++;x.node.style.top=(x.row*16)+'%';
   if(x.row>=5){
    if(x.hit){lives--;st.textContent=tr('⚠️ छुट्यो! ','⚠️ Missed! ');}
    remove(x);show();
    if(lives<=0)end(false);
   }
  });
 };
 show();
 every(tick,Math.max(500,1100-lvl*50));
 tick();
}

const GAMES={
 'en-abc':gameABC,'en-word-builder':gameBuilder,'en-picture-match':gamePictures,'en-spelling-bee':gameSpelling,
 'en-sentence-puzzle':gameSentence,'en-listening':gameListening,'en-alphabet-tracing':gameTracing,
 'en-vocab-memory':gameMemory,'en-reading':gameReading,'en-word-catch':gameCatch
};

const META={
 'en-abc':{nameEn:'ABC Adventure',nameNe:'ABC साहसिक',gameEn:'ABC Order',gameNe:'वर्णमाला क्रम',color:'warm',scene:['ABC ORDER','A B C ?',['#ffe0c2','#fff4e8']]},
 'en-word-builder':{nameEn:'Word Builder',nameNe:'शब्द निर्माता',gameEn:'Spell the Picture',gameNe:'चित्र हिज्जे',color:'sky',scene:['BUILD THE WORD','🍎',['#cfeefe','#f2fbff']]},
 'en-picture-match':{nameEn:'Picture Matching',nameNe:'चित्र मिलाउने',gameEn:'Pair Picture & Word',gameNe:'चित्र र शब्द जोड्ने',color:'green',scene:['MATCH PICTURES','🐱 ↔ cat',['#c9f2d9','#eefcf3']]},
 'en-spelling-bee':{nameEn:'Spelling Bee',nameNe:'स्पेलिङ बी',gameEn:'Listen & Spell',gameNe:'सुनेर हिज्जे',color:'gold',scene:['SPELLING BEE','🐝 🐶',['#ffeab0','#fff9e4']]},
 'en-sentence-puzzle':{nameEn:'Sentence Puzzle',nameNe:'वाक्य पजल',gameEn:'Build the Sentence',gameNe:'वाक्य बनाउने',color:'lavender',scene:['SENTENCE PUZZLE','Words in order',['#e3dcfa','#f4f1ff']]},
 'en-listening':{nameEn:'Listening Adventure',nameNe:'सुन्ने साहसिक',gameEn:'Listen for the Sound',gameNe:'आवाज सुन्ने',color:'teal',scene:['LISTEN & TAP','🔊 b',['#c7f3ec','#effdfa']]},
 'en-alphabet-tracing':{nameEn:'Alphabet Tracing',nameNe:'अक्षर अभ्यास',gameEn:'Trace the Letter',gameNe:'अक्षर ट्रेस',color:'orange',scene:['TRACE THE LETTER','A',['#ffd7b3','#fff0e0']]},
 'en-vocab-memory':{nameEn:'Vocabulary Memory',nameNe:'शब्द सम्झना',gameEn:'Flip & Match',gameNe:'कार्ड मिलाउने',color:'pink',scene:['WORD MEMORY','🐱 · cat',['#ffd4d8','#ffd5e8']]},
 'en-reading':{nameEn:'Reading Adventure',nameNe:'पढाइ साहसिक',gameEn:'Find the Words',gameNe:'शब्द खोज्ने',color:'sky',scene:['READ & FIND','red · cat',['#d6f4fa','#effff6']]},
 'en-word-catch':{nameEn:'Word Catching',nameNe:'शब्द समात',gameEn:'Catch the Words',gameNe:'शब्द समात्ने',color:'pink',scene:['CATCH THE WORDS','🍎 apple',['#ffd9c4','#fff1e8']]}
};

root.BalEnglishGames={MODES,META,WORDS,SOUNDS,SENTENCES,PASSAGES,LETTERS,
 run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown English mini-game: '+mode);fn(ctx)}};
})(window);
