/* Nepali learning mini-games: ten different mechanics, levels 1–10 (Pre-K/KG → Grades 1–8).
   Uses window.BalGameKit helpers. Nepali letters, matras and words stay in Nepali.
   No external assets, network calls or tracking. */
(function(root){
'use strict';
const K=root.BalGameKit,ramp=K.ramp;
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

/* Content (exported for review and tests). Every item has lv = the internal level (1–10) it first appears in.
   Levels 1–2 Pre-K: vowels and short two-part words. 3 KG: simple words. 4–5 Grades 1–2: matra words.
   6–7 Grades 3–5: conjuncts and sentences. 8–10 Grades 6–8: longer words, passages and comprehension.
   This ladder is a design assumption and is NOT verified against an official curriculum. */
const LETTERS=[
 {ch:'अ',lv:1},{ch:'आ',lv:1},{ch:'इ',lv:2},{ch:'ई',lv:2},{ch:'उ',lv:3},{ch:'ऊ',lv:3},{ch:'ए',lv:4},{ch:'ऐ',lv:4},{ch:'ओ',lv:5},{ch:'औ',lv:5},
 {ch:'क',lv:6},{ch:'ख',lv:6},{ch:'ग',lv:7},{ch:'घ',lv:7},{ch:'च',lv:8},{ch:'छ',lv:8},{ch:'ज',lv:9},{ch:'ट',lv:9},{ch:'ड',lv:10},{ch:'त',lv:10}
];
const WORDS=[
 {id:'aama',w:'आमा',s:['आ','मा'],e:'👩',lv:1},{id:'baba',w:'बाबा',s:['बा','बा'],e:'👨',lv:1},
 {id:'gai',w:'गाई',s:['गा','ई'],e:'🐄',lv:1},{id:'mama',w:'मामा',s:['मा','मा'],e:'🧑',lv:1},
 {id:'ghar',w:'घर',s:['घ','र'],e:'🏠',lv:2},{id:'phool',w:'फूल',s:['फू','ल'],e:'🌸',lv:2},
 {id:'nadi',w:'नदी',s:['न','दी'],e:'🏞️',lv:2},{id:'pani',w:'पानी',s:['पा','नी'],e:'💧',lv:2},
 {id:'kalam',w:'कलम',s:['क','ल','म'],e:'🖊️',lv:3},{id:'suraj',w:'सूरज',s:['सू','र','ज'],e:'🌞',lv:3},
 {id:'chhata',w:'छाता',s:['छा','ता'],e:'☂️',lv:3},{id:'kera',w:'केरा',s:['के','रा'],e:'🍌',lv:3},
 {id:'kitab',w:'किताब',s:['कि','ता','ब'],e:'📚',lv:4},{id:'biralo',w:'बिरालो',s:['बि','रा','लो'],e:'🐈',lv:4},
 {id:'rukh',w:'रूख',s:['रू','ख'],e:'🌳',lv:4},{id:'gamala',w:'गमला',s:['ग','म','ला'],e:'🪴',lv:4},
 {id:'akash',w:'आकाश',s:['आ','का','श'],e:'🌌',lv:5},{id:'maidan',w:'मैदान',s:['मै','दा','न'],e:'🌾',lv:5},
 {id:'khelauna',w:'खेलौना',s:['खे','लौ','ना'],e:'🧸',lv:5},{id:'pustak',w:'पुस्तक',s:['पु','स्त','क'],e:'📖',lv:5},
 {id:'vidyalaya',w:'विद्यालय',s:['वि','द्या','ल','य'],e:'🏫',lv:6},{id:'school',w:'स्कूल',s:['स्कू','ल'],e:'🎒',lv:6},
 {id:'patra',w:'पत्र',s:['प','त्र'],e:'✉️',lv:6},{id:'saptaha',w:'सप्ताह',s:['स','प्ता','ह'],e:'📅',lv:6},
 {id:'surya',w:'सूर्य',s:['सू','र्य'],e:'☀️',lv:7},{id:'prakriti',w:'प्रकृति',s:['प्र','कृ','ति'],e:'🌿',lv:7},
 {id:'himal',w:'हिमाल',s:['हि','मा','ल'],e:'🏔️',lv:7},{id:'shikshak',w:'शिक्षक',s:['शि','क्ष','क'],e:'🧑‍🏫',lv:7},
 {id:'pathashala',w:'पाठशाला',s:['पा','ठ','शा','ला'],e:'🎓',lv:8},{id:'karmachari',w:'कर्मचारी',s:['कर्म','चा','री'],e:'👷',lv:8},
 {id:'nepal',w:'नेपाल',s:['ने','पा','ल'],e:'🇳🇵',lv:8},{id:'janawar',w:'जनावर',s:['ज','ना','व','र'],e:'🦁',lv:8},
 {id:'swatantrata',w:'स्वतन्त्रता',s:['स्व','त','न्त्र','ता'],e:'🕊️',lv:9},{id:'vigyan',w:'विज्ञान',s:['वि','ज्ञा','न'],e:'🔬',lv:9},
 {id:'batabaran',w:'वातावरण',s:['वा','ता','व','र','ण'],e:'🌍',lv:9},{id:'sansar',w:'संसार',s:['सं','सा','र'],e:'🌎',lv:9},
 {id:'parivartan',w:'परिवर्तन',s:['प','रि','वर्त','न'],e:'🔄',lv:10},{id:'ganatantra',w:'गणतन्त्र',s:['ग','ण','त','न्त्र'],e:'🗳️',lv:10},
 {id:'sampadan',w:'सम्पादन',s:['सम्पा','द','न'],e:'📰',lv:10},{id:'nagarik',w:'नागरिक',s:['ना','ग','रि','क'],e:'🙋',lv:10}
];
const BINS=[{k:'animal',ne:'जनावर',en:'Animals'},{k:'food',ne:'खाना',en:'Food'},{k:'home',ne:'घर',en:'Home'},{k:'nature',ne:'प्रकृति',en:'Nature'}];
const ITEMS=[
 {e:'🐄',w:'गाई',k:'animal',lv:1},{e:'🍚',w:'भात',k:'food',lv:1},
 {e:'🐟',w:'माछा',k:'animal',lv:2},{e:'🍎',w:'स्याउ',k:'food',lv:2},
 {e:'🏠',w:'घर',k:'home',lv:3},{e:'🐘',w:'हात्ती',k:'animal',lv:3},
 {e:'🥭',w:'आँप',k:'food',lv:4},{e:'🚪',w:'ढोका',k:'home',lv:4},
 {e:'🌸',w:'फूल',k:'nature',lv:5},{e:'🐕',w:'कुकुर',k:'animal',lv:5},
 {e:'🌳',w:'रूख',k:'nature',lv:6},{e:'🪟',w:'झ्याल',k:'home',lv:6},
 {e:'⛰️',w:'डाँडा',k:'nature',lv:7},{e:'🥛',w:'दूध',k:'food',lv:7},
 {e:'🦒',w:'जिराफ',k:'animal',lv:8},{e:'🦋',w:'पुतली',k:'nature',lv:8},
 {e:'🛏️',w:'ओछ्यान',k:'home',lv:9},{e:'🐑',w:'भेडा',k:'animal',lv:9},
 {e:'🌾',w:'धान',k:'nature',lv:10},{e:'🍲',w:'दाल',k:'food',lv:10}
];
const SENTENCES=[
 {lv:1,w:['म','हुँ'],en:'I am.'},{lv:1,w:['म','खान्छु'],en:'I eat.'},
 {lv:2,w:['यो','फूल','हो'],en:'This is a flower.'},{lv:2,w:['म','खेल्छु'],en:'I play.'},
 {lv:3,w:['म','विद्यालय','जान्छु'],en:'I go to school.'},{lv:3,w:['आमा','भात','पकाउनुहुन्छ'],en:'Mother cooks rice.'},
 {lv:4,w:['सूर्य','पूर्वमा','उदाउँछ'],en:'The sun rises in the east.'},{lv:4,w:['किसानले','खेतमा','धान','रोप्छन्'],en:'The farmer plants rice in the field.'},
 {lv:5,w:['हामी','नदीमा','माछा','हेर्छौं'],en:'We watch fish in the river.'},{lv:5,w:['दिदीले','नयाँ','किताब','पढिन्'],en:'My sister reads a new book.'},
 {lv:6,w:['बालबालिकाले','पुस्तकालयमा','शान्त','भएर','पढ्छन्'],en:'Children read quietly in the library.'},{lv:6,w:['गाउँमा','ठूलो','मेला','लाग्छ'],en:'A big fair is held in the village.'},
 {lv:7,w:['हाम्रो','विद्यालय','बिहान','नौ','बजे','खुल्छ'],en:'Our school opens at nine in the morning.'},{lv:7,w:['शिक्षकले','कक्षामा','गणित','सिकाउनुहुन्छ'],en:'The teacher teaches maths in class.'},
 {lv:8,w:['नेपालका','धेरै','जिल्लामा','पहाडहरू','छन्'],en:'Many districts of Nepal have hills.'},{lv:8,w:['वर्षाको','मौसममा','नदीहरू','धेरै','भरिन्छन्'],en:'Rivers fill up a lot in the monsoon.'},
 {lv:9,w:['स्वतन्त्रताको','लागि','धेरै','मानिसहरूले','बलिदान','दिए'],en:'Many people sacrificed for freedom.'},{lv:9,w:['विज्ञानले','हाम्रो','जीवन','सजिलो','बनाएको','छ'],en:'Science has made our life easier.'},
 {lv:10,w:['वातावरण','सफा','राख्नु','हाम्रो','सामूहिक','जिम्मेवारी','हो'],en:'Keeping the environment clean is our shared responsibility.'},{lv:10,w:['शिक्षाले','मानिसलाई','आत्मनिर्भर','बनाउँछ','र','समाजलाई','अगाडि','बढाउँछ'],en:'Education makes people self-reliant and moves society forward.'}
];
/* One story per level; story length grows from 3 sentences (level 1) to 7 (levels 9–10). */
const STORIES=[
 {lv:1,s:['सूर्य उदायो।','आमा उठिन्।','घाम लाग्यो।']},
 {lv:2,s:['बिउ माटोमा रोपियो।','पानी दियो।','बिरुवा उम्रियो।']},
 {lv:3,s:['राम विद्यालय गयो।','साथीहरू पनि आए।','सबैले मिलेर खेले।','घर फर्किए।']},
 {lv:4,s:['बादल आयो।','वर्षा भयो।','नदी भरियो।','खेतमा पानी पुग्यो।']},
 {lv:5,s:['रीता बजारमा गइन्।','उनले स्याउ किनिन्।','घर फर्किएर स्याउ खाइन्।','उनी खुसी भइन्।','साँझ उनले डायरी लेखिन्।']},
 {lv:6,s:['गाउँमा ठूलो मेला लाग्यो।','मानिसहरू नाच्न थाले।','बालबालिकाले रङ खेले।','साँझ मेला सकियो।','सबै घर फर्के।']},
 {lv:7,s:['किसानले बिहान खेत जोते।','बीउ छरे।','पानी दिए।','हरियो बाली उम्र्यो।','फसल पाक्यो।','गाउँमा उत्सव भयो।']},
 {lv:8,s:['नदीको किनारमा एउटा सानो गाउँ थियो।','त्यहाँका मानिस मेहनती थिए।','उनीहरूले माछा मारे।','बालबालिका नदीमा नुहाए।','एक दिन ठूलो बाढी आयो।','सबैले मिलेर बाँध बनाए।']},
 {lv:9,s:['गुरुजीले कक्षामा नयाँ प्रश्न सोधे।','विद्यार्थीहरू सोच्न थाले।','एक जना केटीले उत्तर दिइन्।','गुरुजी खुसी हुनुभयो।','अरूले पनि प्रयास गरे।','कक्षा रमाइलो भयो।','सबैले नयाँ कुरा सिके।']},
 {lv:10,s:['पुस्तकालयमा शान्त वातावरण थियो।','केही विद्यार्थी किताब पढिरहेका थिए।','एउटा केटाले विज्ञानको पुस्तक खोले।','त्यसमा पृथ्वीको बारेमा लेखिएको थियो।','उसले नोटबुकमा मुख्य कुरा टिपे।','शिक्षकले उसको प्रशंसा गर्नुभयो।','अन्तमा सबै घर फर्के।']}
];
const VOCAB=[
 {w:'आमा',lv:1},{w:'बाबा',lv:1},{w:'घर',lv:2},{w:'फूल',lv:2},{w:'पानी',lv:3},{w:'नदी',lv:3},
 {w:'किताब',lv:4},{w:'कलम',lv:4},{w:'आकाश',lv:5},{w:'मैदान',lv:5},{w:'बिहान',lv:6},{w:'स्कूल',lv:6},
 {w:'हिमाल',lv:7},{w:'प्रकृति',lv:7},{w:'पाठशाला',lv:8},{w:'नेपाल',lv:8},{w:'स्वतन्त्रता',lv:9},{w:'विज्ञान',lv:9},
 {w:'वातावरण',lv:10},{w:'परिवर्तन',lv:10}
];
const SYLLABLES=[
 {s:'अ',lv:1},{s:'इ',lv:1},{s:'क',lv:2},{s:'म',lv:2},{s:'ब',lv:3},{s:'स',lv:3},{s:'न',lv:4},{s:'त',lv:4},
 {s:'ट',lv:5},{s:'ल',lv:5},{s:'र',lv:6},{s:'व',lv:6},{s:'ख',lv:7},{s:'ग',lv:7},{s:'भ',lv:8},{s:'ध',lv:8},
 {s:'ज',lv:9},{s:'ड',lv:9},{s:'ह',lv:10},{s:'य',lv:10}
];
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
/* Tracing letters per level: one letter at level 1, growing to five letters at level 10. */
const TRACE_LEVELS=[['।'],['।','ट'],['ट','ल'],['ल','क'],['क','न'],['न','भ'],['भ','ध'],['ध','ख'],['ख','ट','क'],['।','ल','भ','ध','ख']];

const pick=(c,arr)=>arr[Math.floor(c.rand()*arr.length)];
const hasVoice=()=>typeof root.speechSynthesis!=='undefined'&&typeof root.SpeechSynthesisUtterance!=='undefined';
const nfc=s=>String(s).normalize('NFC').trim();
const celebrate=(c,st,ok,msgNe,msgEn)=>{K.sfx(ok);st.textContent=c.tr(msgNe,msgEn)};
/* Items for level L: items introduced at L first (shuffled), then older ones. Later levels are never used. */
const pool=(c,arr,L)=>[...c.mixed(arr.filter(x=>x.lv===L)),...c.mixed(arr.filter(x=>x.lv<L))];

/* 1. Alphabet Adventure — hear a letter (subtitle if no voice), tap every copy in a grid. */
function gameAlphabet(c){
 const {tr,stage,finish}=c,L=stage.level;
 const letters=pool(c,LETTERS,L).map(x=>x.ch);
 const grid=ramp(L,6,16),copies=ramp(L,2,4),rounds=5;
 K.instruct(c,'सुनेको वर्ण खोज्नुहोस् र उही वर्णका सबै चित्र थिच्नुहोस्। अर्को वर्ण नथिच्नुहोस्।','Find and tap every copy of the letter you hear. Do not tap other letters.');
 const st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=4,score,rounds);return}
  area.replaceChildren();
  const target=pick(c,letters),others=letters.filter(x=>x!==target);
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
 const {tr,stage,finish}=c,L=stage.level,letters=TRACE_LEVELS[L-1],radius=ramp(L,90,45)/1000;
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

/* 3. Word Builder — look at the picture, tap the syllables in order. More rounds and more distractor parts each level. */
function gameWordBuilder(c){
 const {tr,stage,finish}=c,L=stage.level,rounds=Math.min(ramp(L,3,6),WORDS.length);
 K.instruct(c,'चित्र हेर्नुहोस् र शब्दका अंश क्रमसँग थिच्नुहोस्।','Look at the picture, then tap the parts of the word in order.');
 const order=pool(c,WORDS,L).slice(0,rounds),st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=Math.ceil(rounds*0.6),score,rounds);return}
  area.replaceChildren();
  const word=order[round];let idx=0,wrong=0;
  const extras=c.mixed(WORDS.filter(x=>x!==word).flatMap(x=>x.s).filter(x=>!word.s.includes(x))).slice(0,ramp(L,1,7));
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

/* 4. Picture Vocabulary — say what the picture is, then drop it in the right group. Groups grow 2 → 4. */
function gamePictureVocab(c){
 const {tr,stage,finish}=c,L=stage.level,bins=BINS.slice(0,ramp(L,2,4));
 const queue=pool(c,ITEMS.filter(x=>bins.some(b=>b.k===x.k)),L).slice(0,ramp(L,2,11));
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

/* 5. Sentence Builder — read the English meaning, tap the Nepali words in order. Sentences grow 2 → 8 words. */
function gameSentence(c){
 const {tr,stage,finish}=c,L=stage.level,rounds=Math.min(ramp(L,2,6),SENTENCES.length),decoys=ramp(L,0,5);
 K.instruct(c,'अंग्रेजी अर्थ पढ्नुहोस्, त्यसपछि नेपाली शब्द सही क्रममा थिच्नुहोस्।','Read the English meaning, then tap the Nepali words in the right order.');
 const order=pool(c,SENTENCES,L).slice(0,rounds),st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=Math.ceil(rounds*0.6),score,rounds);return}
  area.replaceChildren();
  const sen=order[round];let idx=0,wrong=0;
  const built=K.el('p','n-built','');
  area.append(K.el('p','g-caption',tr('अर्थ: '+sen.en,'Meaning: '+sen.en)));
  const row=K.el('div','n-tiles');
  const decoyWords=c.mixed([...new Set(SENTENCES.filter(x=>x!==sen).flatMap(x=>x.w).filter(w=>!sen.w.includes(w)))]).slice(0,decoys);
  c.mixed([...sen.w,...decoyWords]).forEach(word=>{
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
 const {tr,stage,finish}=c,L=stage.level,rounds=Math.min(ramp(L,3,6),WORDS.length),hintParts=ramp(L,6,0);
 K.instruct(c,'शब्द सुन्नुहोस् र नेपालीमा हिज्जे लेख्नुहोस्। दुई पटकसम्म प्रयास गर्न सक्नुहुन्छ।','Listen to the word and type its Nepali spelling. You have two tries.');
 const list=pool(c,WORDS,L).slice(0,rounds),st=K.status(c),area=K.board(c);let round=0,score=0,tries=0,locked=false;
 function next(){round++;c.later(draw,1200)}
 function draw(){
  if(round===rounds){finish(score>=Math.ceil(rounds*0.6),score,rounds);return}
  area.replaceChildren();tries=0;locked=false;
  const w=list[round];
  area.append(K.el('h3','g-caption',w.e+' '+tr('🔈 सुन्नुहोस् र लेख्नुहोस्','🔈 Listen and type')));
  if(!hasVoice())area.append(K.el('p','n-subtitle',tr('सबटाइटल: '+w.w,'Subtitle: '+w.w)));
  if(hintParts>0)area.append(K.el('p','n-subtitle',tr('संकेत: ','Hint: ')+w.s.map((x,i)=>i<hintParts?x:'_').join(' ')));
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

/* 7. Word Matching — tap a word, then tap its picture. Pairs grow 3 → 6 and extra pictures with no word grow 0 → 6. */
function gameWordMatch(c){
 const {tr,stage,finish}=c,L=stage.level,pairs=pool(c,WORDS,L).slice(0,ramp(L,3,6));
 const spare=c.mixed(WORDS.filter(x=>!pairs.includes(x)&&!pairs.some(p=>p.e===x.e))).slice(0,ramp(L,0,6));
 K.instruct(c,'शब्द थिच्नुहोस्, त्यसपछि त्यसको चित्र थिच्नुहोस्।','Tap a word, then tap its picture.');
 const st=K.status(c),area=K.board(c),left=K.el('div','n-col'),right=K.el('div','n-col');
 let sel=null,matched=0,wrong=0,locked=false;
 const wordBtns=c.mixed(pairs).map(p=>{
  const b=K.btn(p.w,()=>{if(locked||b.disabled)return;wordBtns.forEach(x=>x.className='g-button n-tile');sel=p;b.className='g-button n-tile n-sel';st.textContent=tr('अब चित्र थिच्नुहोस्।','Now tap the picture.')},'g-button n-tile','Word '+p.w);
  return b;
 });
 const pictureBtns=c.mixed([...pairs,...spare]).map(p=>{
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

/* 8. Story Adventure — put the story cards in order, then count the sentences. Stories grow 3 → 7 sentences. */
function gameStory(c){
 const {tr,stage,finish}=c,L=stage.level,pool2=pool(c,STORIES,L),storyCount=Math.min(ramp(L,1,4),pool2.length),decoys=ramp(L,0,6);
 K.instruct(c,'कथाका वाक्य सही क्रममा थिच्नुहोस् (अर्को कथाका कार्ड छोड्नुहोस्)। त्यसपछि कथामा कति वाक्य थिए, लेख्नुहोस्।','Tap the story sentences in the right order (ignore cards from other stories), then type how many sentences the story had.');
 const stories=pool2.slice(0,storyCount),st=K.status(c),area=K.board(c);
 let si=0,score=0,total=0;
 function draw(){
  if(si===stories.length){finish(score>=Math.ceil(total*0.6),score,total);return}
  area.replaceChildren();
  const story=stories[si];total+=2;let idx=0,wrong=0;
  const decoyCards=c.mixed(STORIES.filter(x=>x!==story).map(x=>c.mixed(x.s)[0]).filter(x=>!story.s.includes(x))).slice(0,decoys); /* one card per other story, so no other story is ever complete */
  area.append(K.el('h3','g-caption',tr('📖 कथा '+(si+1),'📖 Story '+(si+1))));
  const row=K.el('div','n-tiles');
  c.mixed([...story.s,...decoyCards]).forEach(sen=>{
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

/* 9. Reading Game — read the passage and tap every copy of the target word. Passages grow 6 → 18 words. */
function gameReading(c){
 const {tr,stage,finish}=c,L=stage.level,len=ramp(L,6,18),rep=ramp(L,3,6),rounds=3;
 K.instruct(c,'वाक्यमा दिइएको शब्द सबै ठाउँमा थिच्नुहोस्। अर्को शब्द थिच्दा गल्ती हुन्छ।','Tap every copy of the target word in the passage. Tapping any other word is a mistake.');
 const st=K.status(c),area=K.board(c);let round=0,score=0;
 function draw(){
  if(round===rounds){finish(score>=2,score,rounds);return}
  area.replaceChildren();
  const target=pick(c,pool(c,VOCAB,L).slice(0,2)).w;
  const others=VOCAB.filter(x=>x.lv<=L&&x.w!==target).map(x=>x.w);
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

/* 10. Listening Challenge — syllables are spoken one by one; press when the target sound comes.
   Sequences grow 6 → 14 sounds, with more targets and faster pacing each level. */
function gameListening(c){
 const {tr,stage,finish,later}=c,L=stage.level,seqLen=ramp(L,6,14),k=ramp(L,2,4),delay=ramp(L,1400,700),rounds=2;
 K.instruct(c,'अक्षर एउटा–एउटा सुनिनेछ। तपाईंले खोजेको अक्षर आएमा ✋ थिच्नुहोस्। गलत थिचेमा अंक घट्छ।','Syllables are spoken one at a time. Press ✋ when your target sound comes. Wrong presses cost points.');
 const st=K.status(c),area=K.board(c);
 let r=0,hits=0,falses=0,total=0;
 function playRound(){
  if(r===rounds){finish(hits>=Math.ceil(total*0.7)&&falses<=2,hits,total);return}
  area.replaceChildren();
  const syl=pool(c,SYLLABLES,L).map(x=>x.s);
  const target=pick(c,syl.slice(0,2));
  const others=syl.filter(x=>x!==target);
  const seq=c.mixed([...Array(k).fill(target),...Array.from({length:seqLen-k},()=>pick(c,others))]);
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
   later(step,delay);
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
const CONTENT={LETTERS,WORDS,ITEMS,BINS,SENTENCES,STORIES,VOCAB,SYLLABLES,TRACE_SETS:TRACE_LEVELS,TRACE_STROKES};
root.BalNepaliLearnGames={MODES,META,CONTENT,TRACE_STROKES,run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown Nepali learning game: '+mode);fn(ctx)}};
})(window);
