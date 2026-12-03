/* Five ORIGINAL Nepali-first learning games.
   Language choice changes instructions, NOT Nepali learning targets.
   Handwriting tracing scores practice effort, never claims OCR/accuracy.
   Audio requires browser voice availability; transliteration fallback stays playable. */
(function(root){
'use strict';
const MODES=['nepali-trace','nepali-matra','nepali-sound','nepali-bazaar','nepali-story'];
const ALPHABET=[['अ','a'],['आ','aa'],['इ','i'],['ई','ii'],['उ','u'],['ऊ','uu'],['ए','e'],['ऐ','ai'],['ओ','o'],['औ','au'],['क','ka'],['ख','kha'],['ग','ga'],['घ','gha'],['च','cha'],['छ','chha'],['ज','ja'],['झ','jha'],['ट','ta'],['ठ','tha'],['ड','da'],['त','ta'],['थ','tha'],['द','da'],['न','na'],['प','pa'],['फ','pha'],['ब','ba'],['भ','bha'],['म','ma'],['य','ya'],['र','ra'],['ल','la'],['व','wa'],['स','sa'],['ह','ha']];
const MATRA=[
 ['क','ा','का','kaa'],['क','ि','कि','ki'],['ग','ी','गी','gii'],['क','ु','कु','ku'],['म','ू','मू','muu'],
 ['क','े','के','ke'],['क','ै','कै','kai'],['क','ो','को','ko'],['ग','ौ','गौ','gau'],['प','ा','पा','paa'],
 ['द','ि','दि','di'],['ब','ु','बु','bu'],['ल','े','ले','le'],['ह','ो','हो','ho'],['म','ै','मै','mai'],
 ['न','ी','नी','nii'],['स','ा','सा','saa'],['ज','ू','जू','juu']
];
const OBJECTS=[
 ['🍎','स्याउ','Apple'],['🍌','केरा','Banana'],['🥭','आँप','Mango'],['🍇','अङ्गुर','Grapes'],
 ['🏠','घर','House'],['📚','किताब','Books'],['🌳','रुख','Tree'],['🌸','फूल','Flower'],
 ['🐶','कुकुर','Dog'],['🐱','बिरालो','Cat'],['☀️','सूर्य','Sun'],['🌙','चन्द्रमा','Moon'],
 ['🐐','बाख्रा','Goat'],['🐘','हात्ती','Elephant'],['🐟','माछा','Fish'],['🐦','चरा','Bird'],
 ['🚲','साइकल','Bicycle'],['🎒','झोला','Bag'],['💧','पानी','Water'],['🥛','दूध','Milk']
];
const STORIES=[
 ['बच्चा सडक पार गर्न चाहन्छ। उसले के गर्नुपर्छ?','A child wants to cross a road. What should they do?',
  ['दायाँबायाँ हेरेर जेब्रा क्रसिङबाट जाने','नहेरी दौडने','सडकमै खेल्ने'],0,'🚸'],
 ['खाना खानुअघि के गर्ने?','What should you do before eating?',
  ['साबुनपानीले हात धुने','माटो खाने','हात नधुने'],0,'🧼'],
 ['मित्र दुःखी छ। हामी के गर्छौँ?','A friend is sad. What do we do?',
  ['सोधेर सहयोग गर्ने','जिस्काउने','एक्लै छोडेर हाँस्ने'],0,'🤝'],
 ['किताब पढ्दा नयाँ शब्द भेटियो। के गर्ने?','You find a new word in a book. What next?',
  ['अर्थ खोजेर सिक्ने','किताब फाल्ने','पढ्न छोड्ने'],0,'📖'],
 ['कसैले अनलाइन पासवर्ड माग्यो। के गर्ने?','Someone online asks for your password. What now?',
  ['पासवर्ड नदिने र अभिभावकलाई बताउने','पासवर्ड पठाउने','सबैलाई बाँड्ने'],0,'🔒'],
 ['घरमा फोहोर देखियो। के गर्ने?','You notice rubbish at home. What next?',
  ['छुट्याएर सही फोहोरदानीमा राख्ने','जताततै फाल्ने','खाने ठाउँमा राख्ने'],0,'🧹'],
 ['बिरुवाको माटो सुक्खा छ। के गर्ने?','A plant has dry soil. What can help?',
  ['आवश्यक मात्रामा पानी हाल्ने','बिरुवा फाल्ने','माटोमा प्लास्टिक हाल्ने'],0,'🌱'],
 ['साथीले किताब माग्यो। के गर्ने?','A friend asks to borrow a book. What now?',
  ['मिलेर बाँडेर प्रयोग गर्ने','किताब च्यात्ने','लुकाउने'],0,'📚'],
 ['साँझ धेरै मोबाइल चलाउन मन लाग्यो। के गर्ने?','It is evening and you want more screen time. What next?',
  ['अभिभावकको समय नियम पालना गर्ने','रातभरि चलाउने','लुकेर चलाउने'],0,'🌙'],
 ['वर्षा भइरहेको छ। बाहिर जाँदा के लैजाने?','It is raining. What should you take outside?',
  ['छाता वा रेनकोट','घामको चस्मा मात्र','खाली हात'],0,'☔']
];
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n}
function btn(label,callback,cls='np-action'){const b=el('button',cls,label);b.type='button';b.addEventListener('click',callback);return b}
function say(c,ne,en){return c.tr(ne,en)}
function info(c,msg){c.host.append(el('p','np-instruction',msg))}
function status(c){const n=el('p','np-feedback','');n.setAttribute('role','status');n.setAttribute('aria-live','polite');c.host.append(n);return n}
function choose(array,c){return c.mixed(array)}
function gameTrace(c){
 info(c,say(c,'आफ्नो औँला वा Mouse ले नेपाली अक्षरमाथि लेख्नुहोस्। यो अभ्यास हो; अक्षरको आकार स्वतः जाँचिँदैन।','Trace Nepali letters with your finger or mouse. This checks practice movement, not handwriting accuracy.'));
 const progress=status(c),board=el('div','np-scene np-trace-scene');c.host.append(board);
 const source=choose(ALPHABET.slice(c.stage.level>=6?8:0,c.stage.level>=6?36:18),c).slice(0,4);
 let i=0,score=0;
 function draw(){
  if(i>=source.length){c.finish(score===4,score,4);return}
  board.replaceChildren();
  const [letter,roman]=source[i];
  board.append(el('h3','np-heading','✍️ '+letter+' · '+roman));
  const canvas=el('canvas','np-trace-canvas');canvas.width=340;canvas.height=280;canvas.setAttribute('aria-label','Trace Nepali letter '+letter);
  const ctx=canvas.getContext?.('2d');let drawing=false,length=0,last=null;
  if(ctx){
   ctx.fillStyle='#f6f2ff';ctx.fillRect(0,0,340,280);
   ctx.font='bold 192px "Noto Sans Devanagari",sans-serif';ctx.fillStyle='#dfd6fc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(letter,170,154);
   ctx.strokeStyle='#4a3fb5';ctx.lineWidth=12;ctx.lineCap='round';ctx.lineJoin='round';
  }
  function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
  canvas.addEventListener('pointerdown',e=>{
   drawing=true;last=point(e);canvas.setPointerCapture?.(e.pointerId);if(ctx){ctx.beginPath();ctx.moveTo(...last)}
  });
  canvas.addEventListener('pointermove',e=>{
   if(!drawing)return;const p=point(e);
   if(last)length+=Math.hypot(p[0]-last[0],p[1]-last[1]);
   if(ctx){ctx.lineTo(...p);ctx.stroke()}last=p;
  });
  for(const type of ['pointerup','pointercancel','pointerleave'])canvas.addEventListener(type,()=>{drawing=false;last=null});
  board.append(canvas);
  const buttons=el('div','np-buttons');
  buttons.append(btn(say(c,'↺ सफा गर्नुहोस्','↺ Clear'),()=>{length=0;draw()}),
    btn(say(c,'✓ अर्को अक्षर','✓ Next Letter'),()=>{
      if(length<65){progress.textContent=say(c,'पहिले अक्षरमाथि लेख्ने अभ्यास गर्नुहोस्।','Trace along the letter before continuing.');return}
      score++;i++;draw();
    },'np-primary'));
  board.append(buttons);progress.textContent=(i+1)+'/4 · '+say(c,'अक्षर लेखौँ','Trace the letter');
 }
 draw();
}
function gameMatra(c){
 info(c,say(c,'मात्रा जोडेर सही नेपाली अक्षर छान्नुहोस्।','Build Nepali syllables by choosing the correct vowel-mark combination.'));
 const feedback=status(c),board=el('div','np-scene np-matra-scene');c.host.append(board);
 const pool=choose(MATRA,c).slice(0,8);let pos=0,correct=0;
 function next(){
  if(pos>=pool.length){c.finish(correct>=6,correct,8);return}
  board.replaceChildren();const [base,mark,word,roman]=pool[pos];
  board.append(el('h3','np-matra-equation',base+' + '+mark+' = ?'),el('p','np-roman',roman));
  const opts=el('div','np-options');
  const distractors=choose(MATRA.filter(x=>x[2]!==word),c).slice(0,3).map(x=>x[2]);
  choose([word,...distractors],c).forEach(option=>opts.append(btn(option,()=>{
    const ok=option===word;if(ok)correct++;
    feedback.textContent=(ok?'✅ ':'✖ ')+say(c,'सही उत्तर: ','Correct: ')+word;
    pos++;next();
  },'np-matra-tile')));
  board.append(opts);feedback.textContent=(pos+1)+'/8 · ⭐ '+correct;
 }
 next();
}
function gameSound(c){
 info(c,say(c,'शब्द सुनेर वा Roman अक्षरको संकेत हेरेर सही नेपाली वर्ण छान्नुहोस्। आवाज Browser को उपलब्ध Voice मा निर्भर हुन्छ।','Listen to the letter (when your device has speech support), or use the romanization clue to choose its Nepali letter.'));
 const feedback=status(c),board=el('div','np-scene np-audio-scene');c.host.append(board);
 const pool=choose(ALPHABET.filter(x=>!['ta','da'].includes(x[1])),c).slice(0,7);
 let round=0,correct=0;
 function speak(letter){
  if(!('speechSynthesis' in root)||!root.SpeechSynthesisUtterance)return;
  try{root.speechSynthesis.cancel();const u=new root.SpeechSynthesisUtterance(letter);u.lang='ne-NP';u.rate=.75;root.speechSynthesis.speak(u)}catch{}
 }
 function next(){
  if(round>=pool.length){c.finish(correct>=5,correct,pool.length);return}
  board.replaceChildren();const [letter,roman]=pool[round];
  board.append(el('h3','np-heading',say(c,'यो कुन नेपाली अक्षर हो?','Which Nepali letter is this?')));
  const sound=btn('🔊 '+say(c,'आवाज सुनौँ','Hear the sound'),()=>speak(letter),'np-sound-button');
  const cue=el('p','np-roman','🔡 '+roman);board.append(sound,cue);
  const options=el('div','np-options');
  const distractors=choose(ALPHABET.filter(x=>x[0]!==letter),c).slice(0,3).map(x=>x[0]);
  choose([letter,...distractors],c).forEach(choice=>options.append(btn(choice,()=>{
    if(choice===letter)correct++;
    round++;next();
  },'np-matra-tile')));
  board.append(options);feedback.textContent=(round+1)+'/'+pool.length+' · ⭐ '+correct;
 }
 next();
}
function gameBazaar(c){
 info(c,say(c,'पसलमा देखिएको नेपाली शब्दसँग मिल्ने वस्तु छानेर झोलामा हाल्नुहोस्।','Shop in Nepali: choose the picture matching the Nepali word and put it into your basket.'));
 const feedback=status(c),board=el('div','np-scene np-shop-scene');c.host.append(board);
 const pool=choose(OBJECTS,c).slice(0,7);
 let index=0,score=0;
 function next(){
  if(index>=pool.length){c.finish(score>=5,score,pool.length);return}
  board.replaceChildren();const target=pool[index];
  board.append(el('div','np-shop-header','🛍️ '+target[1]));
  const options=el('div','np-shop-shelves');
  const candidates=choose([target,...choose(OBJECTS.filter(x=>x[1]!==target[1]),c).slice(0,5)],c);
  candidates.forEach(item=>options.append(btn(item[0]+'\n'+item[2],()=>{
    const ok=item[1]===target[1];if(ok)score++;
    index++;next();
  },'np-product')));
  board.append(options,el('div','np-basket','🛒 '+say(c,'किनिएको सामान: ','Items collected: ')+score));
  feedback.textContent=(index+1)+'/'+pool.length+' · ⭐ '+score;
 }
 next();
}
function gameStory(c){
 info(c,say(c,'छोटो नेपाली कथा पढेर सही व्यवहार वा उत्तर छान्नुहोस्।','Read a short Nepali situation and choose the right action.'));
 const feedback=status(c),board=el('div','np-scene np-story-scene');c.host.append(board);
 const episodes=choose(STORIES,c).slice(0,7);
 let round=0,score=0;
 function draw(){
  if(round>=episodes.length){c.finish(score>=5,score,episodes.length);return}
  board.replaceChildren();
  const [ne,en,answers,correct,icon]=episodes[round];
  board.append(el('div','np-story-icon',icon),el('h3','np-story-title',say(c,ne,en)));
  const opts=el('div','np-story-options');
  choose(answers.map((value,i)=>({value,i})),c).forEach(option=>opts.append(btn(option.value,()=>{
    if(option.i===correct)score++;
    round++;draw();
  },'np-story-choice')));
  board.append(opts);feedback.textContent=(round+1)+'/'+episodes.length+' · ⭐ '+score;
 }
 draw();
}
const GAMES={
 'nepali-trace':gameTrace,'nepali-matra':gameMatra,'nepali-sound':gameSound,
 'nepali-bazaar':gameBazaar,'nepali-story':gameStory
};
root.BalNepaliGames={MODES,ALPHABET,MATRA,OBJECTS,STORIES,run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown Nepali mini-game: '+mode);fn(ctx)}};
})(window);
