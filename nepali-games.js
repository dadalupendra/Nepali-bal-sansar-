/* Nepali learning mini-games: ten different mechanics, levels 1–10 (Pre-K/KG → Grades 1–8).
   Uses window.BalGameKit helpers. Nepali letters, matras and words stay in Nepali.
   No external assets, network calls or tracking. */
(function(root){
'use strict';
const K=root.BalGameKit;
const MODES=['ne-alphabet','ne-tracing','ne-word-builder','ne-picture-vocab','ne-sentence','ne-spelling','ne-word-match','ne-story','ne-reading','ne-listening'];
const META={
 'ne-alphabet':{nameEn:'Alphabet Adventure',nameNe:'वर्ण साहसिक',gameEn:'Alphabet Adventure',gameNe:'वर्ण साहसिक',color:'warm',scene:['ALPHABET ADVENTURE','अ आ इ',['#ffe6b8','#fff7e6']]},
 'ne-tracing':{nameEn:'Letter Tracing',nameNe:'अक्षर लेखाइ',gameEn:'Letter Tracing',gameNe:'अक्षर लेखाइ',color:'pink',scene:['LETTER TRACING','✍️',['#ffd4e8','#fdeef7']]},
 'ne-word-builder':{nameEn:'Word Builder',nameNe:'शब्द बनाऔँ',gameEn:'Word Builder',gameNe:'शब्द बनाऔँ',color:'green',scene:['WORD BUILDER','घ र',['#d4f5dd','#eefcf3']]},
 'ne-picture-vocab':{nameEn:'Picture Vocabulary',nameNe:'चित्र शब्दकोश',gameEn:'Picture Vocabulary',gameNe:'चित्र शब्दकोश',color:'sky',scene:['PICTURE WORDS','🐄 🍎 🏠',['#cfeefe','#f2fbff']]},
 'ne-sentence':{nameEn:'Sentence Builder',nameNe:'वाक्य बनाऔँ',gameEn:'Sentence Builder',gameNe:'वाक्य बनाऔँ',color:'lavender',scene:['SENTENCE BUILDER','📜',['#e3dcfa','#f4f1ff']]},
 'ne-spelling':{nameEn:'Spelling Challenge',nameNe:'हिज्जे चुनौती',gameEn:'Spelling Challenge',gameNe:'हिज्जे चुनौती',color:'orange',scene:['SPELLING','✏️',['#ffd7b3','#fff0e0']]},
 'ne-word-match':{nameEn:'Word Matching',nameNe:'शब्द मिलान',gameEn:'Word Matching',gameNe:'शब्द मिलान',color:'teal',scene:['WORD MATCH','🔗',['#c7f3ec','#effdfa']]},
 'ne-story':{nameEn:'Story Adventure',nameNe:'कथा साहसिक',gameEn:'Story Adventure',gameNe:'कथा साहसिक',color:'gold',scene:['STORY ADVENTURE','📖',['#fff0b3','#fffbe6']]},
 'ne-reading':{nameEn:'Reading Game',nameNe:'पठन खेल',gameEn:'Reading Game',gameNe:'पठन खेल',color:'warm',scene:['READING GAME','📚',['#ffe6d6','#fff5ee']]},
 'ne-listening':{nameEn:'Listening Challenge',nameNe:'सुन्ने चुनौती',gameEn:'Listening Challenge',gameNe:'सुन्ने चुनौती',color:'sky',scene:['LISTENING','🎧',['#d6ecff','#f0f8ff']]}
};

/* Content (exported for review and tests). */
const VOWELS=['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ'];
const CONSONANTS=['क','ख','ग','घ','च','छ','ज','ट','ड','त','द','न','प','ब','म','य','र','ल','व','स','ह'];
const WORDS=[
 {id:'aama',w:'आमा',s:['आ','मा'],e:'👩',t:0},
 {id:'baba',w:'बाबा',s:['बा','बा'],e:'👨',t:0},
 {id:'ghar',w:'घर',s:['घ','र'],e:'🏠',t:0},
 {id:'phool',w:'फूल',s:['फू','ल'],e:'🌸',t:0},
 {id:'gai',w:'गाई',s:['गा','ई'],e:'🐄',t:0},
 {id:'nadi',w:'नदी',s:['न','दी'],e:'🏞️',t:1},
 {id:'pani',w:'पानी',s:['पा','नी'],e:'💧',t:1},
 {id:'kitab',w:'किताब',s:['कि','ता','ब'],e:'📚',t:1},
 {id:'kalam',w:'कलम',s:['क','ल','म'],e:'🖊️',t:1},
 {id:'bidyalaya',w:'विद्यालय',s:['वि','द्या','ल','य'],e:'🏫',t:2},
 {id:'himal',w:'हिमाल',s:['हि','मा','ल'],e:'🏔️',t:2},
 {id:'surya',w:'सूर्य',s:['सू','र्य'],e:'☀️',t:2}
];
const BINS=[{k:'animal',ne:'जनावर',en:'Animals'},{k:'food',ne:'खाना',en:'Food'},{k:'home',ne:'घर',en:'Home'},{k:'nature',ne:'प्रकृति',en:'Nature'}];
const ITEMS=[
 {e:'🐄',w:'गाई',k:'animal',t:0},{e:'🐟',w:'माछा',k:'animal',t:0},{e:'🐘',w:'हात्ती',k:'animal',t:1},
 {e:'🍚',w:'भात',k:'food',t:0},{e:'🍎',w:'स्याउ',k:'food',t:0},{e:'🥭',w:'आँप',k:'food',t:1},
 {e:'🏠',w:'घर',k:'home',t:0},{e:'🚪',w:'ढोका',k:'home',t:1},{e:'🪟',w:'झ्याल',k:'home',t:2},
 {e:'🌳',w:'रूख',k:'nature',t:1},{e:'🌸',w:'फूल',k:'nature',t:0},{e:'⛰️',w:'डाँडा',k:'nature',t:2}
];
const SENTENCES=[
 {t:0,w:['म','विद्यार्थी','हुँ'],en:'I am a student.'},
 {t:0,w:['यो','फूल','हो'],en:'This is a flower.'},
 {t:0,w:['म','खेल्छु'],en:'I play.'},
 {t:1,w:['म','विद्यालय','जान्छु'],en:'I go to school.'},
 {t:1,w:['आमा','भात','पकाउनुहुन्छ'],en:'Mother cooks rice.'},
 {t:1,w:['बालकहरू','पार्कमा','खेल्छन्'],en:'Children play in the park.'},
 {t:2,w:['हाम्रो','विद्यालय','बिहान','नौ','बजे','खुल्छ'],en:'Our school opens at nine in the morning.'},
 {t:2,w:['किसानले','खेतमा','धान','रोप्छन्'],en:'The farmer plants rice in the field.'},
 {t:2,w:['सूर्य','पूर्वमा','उदाउँछ'],en:'The sun rises in the east.'}
];
const STORIES=[
 {t:0,s:['सूर्य उदायो।','राम उठेर तयार भयो।','राम विद्यालय गयो।']},
 {t:0,s:['बिउ माटोमा रोपियो।','पानी दियो।','बिरुवा उम्रियो।']},
 {t:1,s:['बादल आयो।','वर्षा भयो।','नदी भरियो।','खेतमा पानी पुग्यो।']},
 {t:1,s:['रीता बजारमा गइन्।','उनले स्याउ किनिन्।','घर फर्किएर स्याउ खाइन्।','उनी खुसी भइन्।']},
 {t:2,s:['गाउँमा ठूलो मेला लाग्यो।','मानिसहरू नाच्न थाले।','बालबालिकाले रङ खेले।','साँझ मेला सकियो।','सबै घर फर्के।']}
];
const VOCAB=['आमा','बाबा','घर','नदी','फूल','पानी','स्कूल','किताब','गाई','रूख','सूर्य','बिहान'];
const SYLLABLES=['क','म','ब','स','न','त'];
const TRACE_STROKES={
 '।':[[[.5,.15],[.5,.85]]],
 'ट':[[[.15,.2],[.85,.2]],[[.5,.2],[.5,.85]]],
 'ल':[[[.2,.2],[.8,.2]],[[.5,.2],[.5,.7]],[[.5,.7],[.72,.86]]],
 'क':[[[.2,.2],[.8,.2]],[[.35,.2],[.35,.8]],[[.35,.5],[.75,.5]]],
 'न':[[[.2,.25],[.8,.25]],[[.25,.25],[.25,.8]],[[.75,.25],[.75,.8]]],
 'भ':[[[.2,.2],[.8,.2]],[[.3,.2],[.3,.8]],[[.7,.2],[.7,.8]],[[.3,.6],[.7,.6]]],
 'ध':[[[.2,.2],[.8,.2]],[[.4,.2],[.4,.8]],[[.6,.2],[.6,.6]]],
 'ख':[[[.2,.2],[.8,.2]],[[.5,.2],[.5,.8]],[[.5,.5],[.8,.8]]]
};
const TRACE_SETS=[['।','ट'],['ल','क','न'],['भ','ध','ख']];
const TRACE_RADIUS=[0.08,0.06,0.05];

const tier=lv=>lv<=3?0:lv<=6?1:2;
const pick=(c,arr)=>arr[Math.floor(c.rand()*arr.length)];
const hasVoice=()=>typeof root.speechSynthesis!=='undefined'&&typeof root.SpeechSynthesisUtterance!=='undefined';
const nfc=s=>String(s).normalize('NFC').trim();
const celebrate=(c,st,ok,msgNe,msgEn)=>{K.sfx(ok);st.textContent=c.tr(msgNe,msgEn)};

/* 1. Alphabet Adventure — hear a letter (subtitle if no voice), tap every copy in a grid. */
function gameAlphabet(c){
 const {tr,stage,finish}=c,t=tier(stage.level);
 const pool=t===0?VOWELS.slice(0,6):t===1?CONSONANTS.slice(0,10):CONSONANTS;
 const grid=[8,12,16][t],rounds=5;
 K.instruct(c,'सुनेको वर्ण खोज्नुहोस् र उही वर्णका सबै चित्र थिच्नुहोस्। अर्को वर्ण नथिच्नुहोस्।','Find and tap every copy of the letter you hear. Do not tap other letters.');
 const st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=4,score,rounds);return}
  area.replaceChildren();
  const target=pick(c,pool),copies=K.rint(c,2,4),others=pool.filter(x=>x!==target);
  const tiles=c.mixed([...Array(copies).fill(target),...Array.from({length:grid-copies},()=>pick(c,others))]);
  let found=0,wrong=0,done=false;
  area.append(K.el('h3','g-caption',tr('🔈 "'+target+'" खोज्नुहोस्','🔈 Find "'+target+'"')));
  if(!hasVoice())area.append(K.el('p','n-subtitle',tr('उच्चारण: '+target,'Letter: '+target)));
  const row=K.el('div','n-letter-grid');
  tiles.forEach(ch=>{
   const b=K.btn(ch,()=>{
    if(done||b.disabled)return;
    if(ch===target){
     b.disabled=true;b.className='g-button n-tile n-found';found++;
     celebrate(c,st,true,'✅ सही!','✅ Correct!');
     if(found===copies){done=true;if(!wrong)score++;c.later(draw,700)}
    }else{wrong++;celebrate(c,st,false,'❌ त्यो वर्ण होइन।','❌ That is not the letter.')}
   },'g-button n-tile','Letter '+ch);
   row.append(b);
  });
  area.append(row);
  K.speak(target,'ne');
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+rounds;
  round++;
 }
 draw();
}

/* 2. Letter Tracing — follow the guide dots in order by dragging over them, or tap them. */
function dotsFor(letter){
 const pts=[];
 TRACE_STROKES[letter].forEach(([[x1,y1],[x2,y2]])=>{
  for(let i=0;i<=3;i++)pts.push([x1+(x2-x1)*i/3,y1+(y2-y1)*i/3]);
 });
 return pts;
}
function gameTracing(c){
 const {tr,stage,finish}=c,t=tier(stage.level),letters=TRACE_SETS[t],radius=TRACE_RADIUS[t];
 K.instruct(c,'बिन्दुहरू क्रमसँग छुनुहोस् वा एउटा–एउटा थिच्नुहोस्। सही बिन्दुमा रङ लाग्छ।','Trace the dots in order by dragging over them, or tap them one at a time.');
 const st=K.status(c),area=K.board(c);let li=0,score=0,wrong=0;
 function draw(){
  if(li===letters.length){finish(wrong<=3,score,letters.length);return}
  area.replaceChildren();
  const pts=dotsFor(letters[li]);let next=0;
  const field=K.el('div','n-trace');
  const dots=pts.map(([x,y],i)=>{
   const d=K.btn(String(i+1),()=>{
    if(i<next)return;
    if(i===next)advance();
    else{wrong++;celebrate(c,st,false,'❌ अघिल्लो बिन्दु पहिले छुनुहोस्।','❌ Touch the earlier dot first.')}
   },'g-button n-dot','Dot '+(i+1));
   d.style.left=(x*100)+'%';d.style.top=(y*100)+'%';
   field.append(d);return d;
  });
  function advance(){
   dots[next].className='g-button n-dot n-done';next++;K.sfx(true);
   st.textContent='⭐ '+next+' / '+pts.length;
   if(next===pts.length){score++;li++;st.textContent=tr('✅ '+letters[li-1]+' पूरा भयो!','✅ '+letters[li-1]+' done!');c.later(draw,700)}
  }
  const pos=e=>{
   const r=field.getBoundingClientRect?field.getBoundingClientRect():null;
   if(r&&r.width)return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
   return [e.nx||0,e.ny||0];
  };
  const move=e=>{
   if(li>=letters.length)return;
   const p=pos(e);
   while(next<pts.length&&Math.hypot(p[0]-pts[next][0],p[1]-pts[next][1])<=radius)advance();
  };
  field.addEventListener('pointerdown',move);
  field.addEventListener('pointermove',move);
  area.append(K.el('h3','g-caption',tr('✍️ '+letters[li]+' लेख्नुहोस्','✍️ Trace '+letters[li])),field);
  st.textContent=tr('⭐ ','⭐ ')+'0 / '+pts.length;
 }
 draw();
}

/* 3. Word Builder — look at the picture, tap the syllables in order. */
function gameWordBuilder(c){
 const {tr,stage,finish}=c,t=tier(stage.level),pool=WORDS.filter(x=>x.t<=t),rounds=Math.min(4,pool.length);
 K.instruct(c,'चित्र हेर्नुहोस् र शब्दका अंश क्रमसँग थिच्नुहोस्।','Look at the picture, then tap the parts of the word in order.');
 const order=c.mixed(pool).slice(0,rounds),st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=Math.ceil(rounds*0.6),score,rounds);return}
  area.replaceChildren();
  const word=order[round];let idx=0,wrong=0;
  const extras=c.mixed(WORDS.filter(x=>x!==word).flatMap(x=>x.s).filter(x=>!word.s.includes(x))).slice(0,t===0?2:3);
  const tiles=c.mixed([...word.s,...extras]);
  const built=K.el('p','n-built','');
  area.append(K.el('h3','g-caption',word.e+' '+tr('शब्द बनाउनुहोस्','Build the word')));
  const row=K.el('div','n-tiles');
  tiles.forEach(s=>{
   const b=K.btn(s,()=>{
    if(b.disabled)return;
    if(s===word.s[idx]){
     b.disabled=true;b.className='g-button n-tile n-found';idx++;built.textContent=built.textContent+s;K.sfx(true);
     if(idx===word.s.length){
      if(!wrong)score++;
      st.textContent=tr('✅ सही! '+word.w,'✅ Correct! '+word.w);round++;c.later(draw,800);
     }
    }else{wrong++;celebrate(c,st,false,'❌ अर्को अंश छान्नुहोस्।','❌ Pick the next part.')}
   },'g-button n-tile','Part '+s);
   row.append(b);
  });
  area.append(row,built);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+rounds;
 }
 draw();
}

/* 4. Picture Vocabulary — say what the picture is, then drop it in the right group. */
function gamePictureVocab(c){
 const {tr,stage,finish}=c,t=tier(stage.level),bins=BINS.slice(0,[2,3,4][t]);
 const queue=c.mixed(ITEMS.filter(x=>x.t<=t&&bins.some(b=>b.k===x.k))).slice(0,[6,8,10][t]);
 K.instruct(c,'चित्र र शब्द हेर्नुहोस्। शब्द कुन समूहको हो, त्यही समूह थिच्नुहोस्।','Look at the picture and word. Tap the group it belongs to.');
 const st=K.status(c),area=K.board(c);let idx=0,score=0,tries=0;
 function draw(){
  if(idx===queue.length){finish(score>=Math.ceil(queue.length*0.7),score,queue.length);return}
  area.replaceChildren();tries=0;
  const item=queue[idx];
  area.append(K.el('div','n-big-picture',item.e),K.el('h3','g-caption',item.w));
  const row=K.el('div','n-bins');
  bins.forEach(b=>row.append(K.btn(b.ne+' / '+b.en,()=>{
   if(b.k===item.k){score+=tries===0?1:0;idx++;celebrate(c,st,true,'✅ सही समूह!','✅ Right group!');c.later(draw,600)}
   else{tries++;celebrate(c,st,false,'❌ अर्को समूह छान्नुहोस्।','❌ Try another group.')}
  },'g-button n-bin')));
  area.append(row);
  st.textContent=tr('⭐ ','⭐ ')+score+' / '+queue.length;
 }
 draw();
}

/* 5. Sentence Builder — read the English meaning, tap the Nepali words in order. */
function gameSentence(c){
 const {tr,stage,finish}=c,t=tier(stage.level),pool=SENTENCES.filter(x=>x.t<=t),rounds=Math.min(4,pool.length);
 K.instruct(c,'अंग्रेजी अर्थ पढ्नुहोस्, त्यसपछि नेपाली शब्द सही क्रममा थिच्नुहोस्।','Read the English meaning, then tap the Nepali words in the right order.');
 const order=c.mixed(pool).slice(0,rounds),st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=Math.ceil(rounds*0.6),score,rounds);return}
  area.replaceChildren();
  const sen=order[round];let idx=0,wrong=0;
  const built=K.el('p','n-built','');
  area.append(K.el('p','g-caption',tr('अर्थ: '+sen.en,'Meaning: '+sen.en)));
  const row=K.el('div','n-tiles');
  c.mixed(sen.w).forEach(word=>{
   const b=K.btn(word,()=>{
    if(b.disabled)return;
    if(word===sen.w[idx]){
     b.disabled=true;b.className='g-button n-tile n-found';idx++;built.textContent=(built.textContent+' '+word).trim();K.sfx(true);
     if(idx===sen.w.length){
      built.textContent=built.textContent+'।';
      if(!wrong)score++;
      st.textContent=tr('✅ वाक्य पूरा भयो!','✅ Sentence complete!');round++;c.later(draw,900);
     }
    }else{wrong++;celebrate(c,st,false,'❌ अर्को शब्द छान्नुहोस्।','❌ Pick the next word.')}
   },'g-button n-tile','Word '+word);
   row.append(b);
  });
  area.append(row,built);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+rounds;
 }
 draw();
}

/* 6. Spelling Challenge — hear the word and type its spelling in Nepali. Two tries per word. */
function gameSpelling(c){
 const {tr,stage,finish}=c,t=tier(stage.level),pool=WORDS.filter(x=>x.t<=t),rounds=Math.min(5,pool.length);
 K.instruct(c,'शब्द सुन्नुहोस् र नेपालीमा हिज्जे लेख्नुहोस्। दुई पटकसम्म प्रयास गर्न सक्नुहुन्छ।','Listen to the word and type its Nepali spelling. You have two tries.');
 const list=c.mixed(pool).slice(0,rounds),st=K.status(c),area=K.board(c);let round=0,score=0,tries=0,locked=false;
 function next(){round++;c.later(draw,1200)}
 function draw(){
  if(round===rounds){finish(score>=Math.ceil(rounds*0.6),score,rounds);return}
  area.replaceChildren();tries=0;locked=false;
  const w=list[round];
  area.append(K.el('h3','g-caption',w.e+' '+tr('🔈 सुन्नुहोस् र लेख्नुहोस्','🔈 Listen and type')));
  if(!hasVoice())area.append(K.el('p','n-subtitle',tr('सबटाइटल: '+w.w,'Subtitle: '+w.w)));
  const input=K.el('input','n-text-input');
  input.type='text';input.maxLength=12;input.autocomplete='off';input.value='';
  input.setAttribute('aria-label',tr('हिज्जे लेख्नुहोस्','Type the spelling'));
  const check=()=>{
   if(locked)return;
   const v=nfc(input.value);if(v==='')return;
   tries++;
   if(v===nfc(w.w)){locked=true;score++;celebrate(c,st,true,'✅ सही हिज्जे!','✅ Correct spelling!');next()}
   else if(tries>=2){locked=true;st.textContent=tr('जवाफ: '+w.w,'Answer: '+w.w);next()}
   else celebrate(c,st,false,'❌ फेरि प्रयास गर्नुहोस्।','❌ Try again.');
  };
  input.addEventListener('keydown',e=>{if(e.key==='Enter')check()});
  area.append(input,K.btn(tr('🔈 फेरि सुन्नुहोस्','🔈 Hear again'),()=>K.speak(w.w,'ne'),'g-button n-check'),K.btn(tr('✓ जाँच गर्नुहोस्','✓ Check'),check,'g-button n-check'));
  K.speak(w.w,'ne');
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+rounds;
 }
 draw();
}

/* 7. Word Matching — tap a word, then tap its picture. */
function gameWordMatch(c){
 const {tr,stage,finish}=c,t=tier(stage.level),pairs=c.mixed(WORDS.filter(x=>x.t<=t)).slice(0,[3,4,5][t]);
 K.instruct(c,'शब्द थिच्नुहोस्, त्यसपछि त्यसको चित्र थिच्नुहोस्।','Tap a word, then tap its picture.');
 const st=K.status(c),area=K.board(c),left=K.el('div','n-col'),right=K.el('div','n-col');
 let sel=null,matched=0,wrong=0,locked=false;
 const wordBtns=c.mixed(pairs).map(p=>{
  const b=K.btn(p.w,()=>{if(locked||b.disabled)return;wordBtns.forEach(x=>x.className='g-button n-tile');sel=p;b.className='g-button n-tile n-sel';st.textContent=tr('अब चित्र थिच्नुहोस्।','Now tap the picture.')},'g-button n-tile','Word '+p.w);
  return b;
 });
 const pictureBtns=c.mixed(pairs).map(p=>{
  const b=K.btn(p.e,()=>{
   if(locked||b.disabled)return;
   if(!sel){celebrate(c,st,false,'पहिले शब्द थिच्नुहोस्।','Tap a word first.');return}
   if(sel.id===p.id){
    matched++;b.disabled=true;b.className='g-button n-tile n-found';
    wordBtns.forEach(x=>{if(x.textContent===sel.w){x.disabled=true;x.className='g-button n-tile n-found'}});
    celebrate(c,st,true,'✅ मिल्यो!','✅ Matched!');sel=null;
    if(matched===pairs.length){locked=true;finish(wrong<=pairs.length,matched,pairs.length)}
   }else{wrong++;sel=null;wordBtns.forEach(x=>{if(!x.disabled)x.className='g-button n-tile'});celebrate(c,st,false,'❌ मिलेन, फेरि प्रयास गर्नुहोस्।','❌ Not a match. Try again.')}
  },'g-button n-picture','Picture for '+p.w);
  return b;
 });
 wordBtns.forEach(b=>left.append(b));pictureBtns.forEach(b=>right.append(b));
 area.append(left,right);
 st.textContent=tr('⭐ ','⭐ ')+'0 / '+pairs.length;
}

/* 8. Story Adventure — put the story cards in order, then count the sentences. */
function gameStory(c){
 const {tr,stage,finish}=c,t=tier(stage.level),pool=STORIES.filter(x=>x.t<=t);
 K.instruct(c,'कथाका वाक्य सही क्रममा थिच्नुहोस्। त्यसपछि कथामा कति वाक्य थिए, लेख्नुहोस्।','Tap the story sentences in the right order, then type how many sentences the story had.');
 const stories=c.mixed(pool).slice(0,2),st=K.status(c),area=K.board(c);
 let si=0,score=0,total=0;
 function draw(){
  if(si===stories.length){finish(score>=Math.ceil(total*0.6),score,total);return}
  area.replaceChildren();
  const story=stories[si];total+=2;let idx=0,wrong=0;
  area.append(K.el('h3','g-caption',tr('📖 कथा '+(si+1),'📖 Story '+(si+1))));
  const row=K.el('div','n-tiles');
  c.mixed(story.s).forEach(sen=>{
   const b=K.btn(sen,()=>{
    if(b.disabled)return;
    if(sen===story.s[idx]){
     b.disabled=true;b.className='g-button n-tile n-found';idx++;K.sfx(true);
     if(idx===story.s.length){
      score++;st.textContent=tr('✅ क्रम मिल्यो! अब गन्नुहोस्।','✅ Order correct! Now count.');
      area.append(K.el('p','g-caption',tr('कथामा कति वटा वाक्य थिए?','How many sentences were in the story?')));
      const kp=K.keypad(c,v=>{
       if(v===story.s.length){score++;K.sfx(true);st.textContent=tr('✅ सही! ','✅ Correct! ');si++;c.later(draw,900)}
       else{K.sfx(false);st.textContent=tr('❌ फेरि गन्नुहोस्।','❌ Count again.');kp.clear()}
      });
      area.append(kp.node);
     }
    }else{wrong++;celebrate(c,st,false,'❌ अर्को वाक्य छान्नुहोस्।','❌ Pick the next sentence.')}
   },'g-button n-tile','Sentence');
   row.append(b);
  });
  area.append(row);
 }
 draw();
}

/* 9. Reading Game — read the passage and tap every copy of the target word. */
function gameReading(c){
 const {tr,stage,finish}=c,t=tier(stage.level),len=[6,10,14][t],rep=[3,4,5][t],rounds=3;
 K.instruct(c,'वाक्यमा दिइएको शब्द सबै ठाउँमा थिच्नुहोस्। अर्को शब्द थिच्दा गल्ती हुन्छ।','Tap every copy of the target word in the passage. Tapping any other word is a mistake.');
 const st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=2,score,rounds);return}
  area.replaceChildren();
  const target=pick(c,VOCAB),others=VOCAB.filter(x=>x!==target);
  const tokens=c.mixed([...Array(rep).fill(target),...Array.from({length:len-rep},()=>pick(c,others))]);
  let found=0,wrong=0,done=false;
  area.append(K.el('h3','g-caption',tr('🔎 शब्द खोज्नुहोस्: '+target,'🔎 Find the word: '+target)));
  const passage=K.el('div','n-passage');
  tokens.forEach(word=>{
   const b=K.btn(word,()=>{
    if(done||b.disabled)return;
    if(word===target){b.disabled=true;b.className='g-button n-tile n-found';found++;K.sfx(true);
     if(found===rep){done=true;if(!wrong)score++;st.textContent=tr('✅ सबै भेटियो!','✅ Found them all!');c.later(draw,800)}
    }else{wrong++;celebrate(c,st,false,'❌ त्यो शब्द होइन।','❌ That is not the word.')}
   },'g-button n-tile','Word '+word);
   passage.append(b);
  });
  area.append(passage);
  st.textContent=tr('दौर ','Round ')+(round+1)+' / '+rounds;
  round++;
 }
 draw();
}

/* 10. Listening Challenge — syllables are spoken one by one; hit the button when the target sound comes. */
function gameListening(c){
 const {tr,stage,finish,later}=c,t=tier(stage.level),seqLen=[8,10,12][t],k=[2,3,3][t],rounds=2;
 K.instruct(c,'अक्षर एउटा–एउटा सुनिनेछ। तपाईंले खोजेको अक्षर आएमा ✋ थिच्नुहोस्। गलत थिचेमा अंक घट्छ।','Syllables are spoken one at a time. Press ✋ when your target sound comes. Wrong presses cost points.');
 const st=K.status(c),area=K.board(c);
 let r=0,hits=0,falses=0,total=0;
 function playRound(){
  if(r===rounds){finish(hits>=Math.ceil(total*0.7)&&falses<=2,hits,total);return}
  area.replaceChildren();
  const target=pick(c,SYLLABLES);
  const seq=c.mixed([...Array(k).fill(target),...Array.from({length:seqLen-k},()=>pick(c,SYLLABLES.filter(x=>x!==target)))]);
  total+=k;
  let i=-1,tapped=false;
  const now=K.el('p','n-subtitle','');
  const hear=K.btn(tr('✋ सुनें! थिच्नुहोस्','✋ Heard it! Tap'),()=>{
   if(i<0||tapped)return;
   tapped=true;
   if(seq[i]===target){hits++;celebrate(c,st,true,'✅ सही समयमा!','✅ Good catch!')}
   else{falses++;celebrate(c,st,false,'❌ यो लक्षित अक्षर होइन।','❌ Not the target sound.')}
  },'g-button n-hit','Hear');
  area.append(K.el('h3','g-caption',tr('🎧 "'+target+'" आए थिच्नुहोस्','🎧 Tap when you hear "'+target+'"')),now,hear);
  const step=()=>{
   i++;
   if(i>=seq.length){r++;later(playRound,900);return}
   tapped=false;
   now.textContent=hasVoice()?'🔊':seq[i];
   K.speak(seq[i],'ne');
   later(step,1200);
  };
  st.textContent=tr('दौर ','Round ')+(r+1)+' / '+rounds;
  step();
 }
 playRound();
}

const GAMES={
 'ne-alphabet':gameAlphabet,'ne-tracing':gameTracing,'ne-word-builder':gameWordBuilder,'ne-picture-vocab':gamePictureVocab,
 'ne-sentence':gameSentence,'ne-spelling':gameSpelling,'ne-word-match':gameWordMatch,'ne-story':gameStory,
 'ne-reading':gameReading,'ne-listening':gameListening
};
const CONTENT={WORDS,ITEMS,BINS,SENTENCES,STORIES,VOCAB,SYLLABLES,TRACE_SETS,TRACE_STROKES};
root.BalNepaliLearnGames={MODES,META,CONTENT,run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown Nepali learning game: '+mode);fn(ctx)}};
})(window);
