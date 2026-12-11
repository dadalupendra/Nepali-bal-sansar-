/* Original practice questions for ages 4–12. Not copied from school textbooks.
 * Questions are generated deterministically from vocabulary and daily-life learning content.
 * "1000+" refers to question variations, NOT 1000 verified school-book chapters.
 */
(function (root) {
  'use strict';
  const WORDS = [
    ['Apple','स्याउ','🍎'],['Ball','बल','⚽'],['Cat','बिरालो','🐱'],['Dog','कुकुर','🐶'],
    ['Elephant','हात्ती','🐘'],['Fish','माछा','🐟'],['Grapes','अङ्गुर','🍇'],['House','घर','🏠'],
    ['Ice cream','आइसक्रिम','🍦'],['Jug','जग','🫗'],['Kite','चङ्गा','🪁'],['Lion','सिंह','🦁'],
    ['Mango','आँप','🥭'],['Nest','गुँड','🪺'],['Orange','सुन्तला','🍊'],['Parrot','सुगा','🦜'],
    ['Queen','रानी','👑'],['Rabbit','खरायो','🐇'],['Sun','सूर्य','☀️'],['Tiger','बाघ','🐅'],
    ['Umbrella','छाता','☂️'],['Van','भ्यान','🚐'],['Watch','घडी','⌚'],['Xylophone','जाइलोफोन','🎼'],
    ['Yak','चौँरी गाई','🐂'],['Zebra','जेब्रा','🦓'],['Book','किताब','📘'],['School','विद्यालय','🏫'],
    ['Teacher','शिक्षक','👩‍🏫'],['Water','पानी','💧'],['Family','परिवार','👨‍👩‍👧'],['Friend','साथी','🤝'],
    ['Garden','बगैँचा','🌷'],['Mountain','पहाड','⛰️'],['Beautiful','सुन्दर','🌸'],
    ['Brave','साहसी','🦁'],['Careful','सावधान','👀'],['Different','फरक','🔷'],
    ['Explore','अन्वेषण गर्नु','🧭'],['Healthy','स्वस्थ','💪'],['Honest','इमानदार','🤝'],
    ['Important','महत्त्वपूर्ण','⭐'],['Journey','यात्रा','🧳'],['Knowledge','ज्ञान','📚'],
    ['Nature','प्रकृति','🌿'],['Respect','सम्मान','🙏'],['Solution','समाधान','💡'],
    ['Together','सँगै','🫂'],['Useful','उपयोगी','🛠️'],['Weather','मौसम','🌤️'],
    ['Rice','भात','🍚'],['Bread','रोटी','🫓'],['Milk','दूध','🥛'],['Egg','अण्डा','🥚'],
    ['Carrot','गाजर','🥕'],['Potato','आलु','🥔'],['Banana','केरा','🍌'],['Guava','अम्बा','🍈'],
    ['Coconut','नरिवल','🥥'],['Tree','रुख','🌳'],['Flower','फूल','🌼'],['Bird','चरा','🐦'],
    ['Cow','गाई','🐄'],['Goat','बाख्रा','🐐'],['Horse','घोडा','🐎'],['Sheep','भेडा','🐑'],
    ['Hen','कुखुरा','🐔'],['Duck','हाँस','🦆'],['Bee','मौरी','🐝'],['Butterfly','पुतली','🦋'],
    ['River','नदी','🌊'],['Cloud','बादल','☁️'],['Rain','पानी पर्ने','🌧️'],['Snow','हिउँ','❄️'],
    ['Star','तारा','⭐'],['Moon','चन्द्रमा','🌙'],['Sky','आकाश','🌌'],['Earth','पृथ्वी','🌍'],
    ['Hand','हात','✋'],['Eye','आँखा','👁️'],['Ear','कान','👂'],['Nose','नाक','👃'],
    ['Mouth','मुख','👄'],['Tooth','दाँत','🦷'],['Foot','खुट्टा','🦶'],['Head','टाउको','🙂'],
    ['Chair','कुर्सी','🪑'],['Table','टेबल','🪵'],['Door','ढोका','🚪'],['Window','झ्याल','🪟'],
    ['Clock','घडी','⏰'],['Pencil','पेन्सिल','✏️'],['Pen','कलम','🖊️'],['Bag','झोला','🎒'],
    ['Notebook','कापी','📓'],['Paper','कागज','📄'],['Computer','कम्प्युटर','💻'],
    ['Phone','मोबाइल','📱'],['Road','सडक','🛣️'],['Bridge','पुल','🌉'],['Bus','बस','🚌'],
    ['Train','रेल','🚆'],['Bicycle','साइकल','🚲'],['Doctor','डाक्टर','🩺'],
    ['Nurse','नर्स','👩‍⚕️'],['Farmer','किसान','🧑‍🌾'],['Police','प्रहरी','👮'],
    ['Happy','खुसी','😊'],['Sad','दुःखी','😢'],['Angry','रिसाएको','😠'],
    ['Clean','सफा','🧼'],['Safe','सुरक्षित','🛡️'],['Help','मद्दत','🤲'],['Love','माया','❤️']
  ];
  const LIFE = (root.LIFE_CONTENT || []).flatMap(group =>
    group.items.map((item, index) => ({
      id: group.id+'-'+index, group:group.id,
      en:item[1], ne:item[2], emoji:item[0], detailEn:item[3], detailNe:item[4], minAge:item[6]
    })));
  const SUBJECTS = ['english','nepali','math','science','life','logic'];
  const uniq = a => [...new Set(a.map(String))];
  const hash = s => { let n = 2166136261; for(const c of String(s)){ n ^= c.charCodeAt(0); n = Math.imul(n,16777619) } return n >>> 0; };
  function pickOptions(correct, pool, salt) {
    const distinct=uniq([String(correct),...pool]).filter(Boolean);
    const wrong=distinct.filter(x=>x!==String(correct));
    const off=wrong.length ? hash(salt)%wrong.length : 0;
    const chosen=[String(correct),...Array.from({length:Math.min(3,wrong.length)},(_,i)=>wrong[(off+i*7)%wrong.length])];
    const options=uniq(chosen);
    // Numeric or alphabet fallback: avoid fewer than four buttons.
    for(let i=1;options.length<4;i++)if(!options.includes(String(i)))options.push(String(i));
    const start=hash(salt+'|rotate')%options.length;
    return [...options.slice(start),...options.slice(0,start)];
  }
  function numeric(correct,salt,min=0) {
    const n=Number(correct),candidates=[n,n+1,n+2,n+3,n-1,n-2,n+5,n-3].filter(x=>Number.isFinite(x)&&x>=min);
    return pickOptions(n,candidates,salt);
  }
  function entryQuestion(entry,i,mode,subject) {
    const name=entry[0],meaning=entry[1],emoji=entry[2],letters=Array.from(name.toUpperCase().replace(/[^A-Z]/g,''));
    const nep=Array.from(meaning);
    const label=subject==='nepali'?'Nepali':'English';
    const all=WORDS;
    const englishPool=all.map(w=>w[0]),nepaliPool=all.map(w=>w[1]);
    let q,en,ne,answer,options;
    if(mode===0) {en='What is the Nepali meaning of "'+name+'"?';ne='"'+name+'" को नेपाली अर्थ कुन हो?';answer=meaning;options=pickOptions(answer,nepaliPool,subject+'|0|'+i)}
    else if(mode===1){en='Which English word means "'+meaning+'"?';ne='"'+meaning+'" को अंग्रेजी शब्द कुन हो?';answer=name;options=pickOptions(answer,englishPool,subject+'|1|'+i)}
    else if(mode===2){en='Which letter does "'+name+'" start with?';ne='"'+name+'" कुन अक्षरबाट सुरु हुन्छ?';answer=letters[0];options=pickOptions(answer,'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),subject+'|2|'+i)}
    else if(mode===3){en='How many English letters are in "'+name+'" (ignore spaces)?';ne='"'+name+'" मा खाली ठाउँबाहेक कति अंग्रेजी अक्षर छन्?';answer=String(letters.length);options=numeric(answer,subject+'|3|'+i)}
    else if(mode===4){en='How many English vowels (A E I O U) appear in "'+name+'"?';ne='"'+name+'" मा A E I O U कति पटक छन्?';answer=String(letters.filter(c=>'AEIOU'.includes(c)).length);options=numeric(answer,subject+'|4|'+i)}
    else if(mode===5){en='Complete the English word: _'+name.slice(1);ne='खाली ठाउँ भर्नुहोस्: _'+name.slice(1);answer=letters[0];options=pickOptions(answer,'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),subject+'|5|'+i)}
    else if(mode===6){en='Which letter is at the end of "'+name+'"?';ne='"'+name+'" को अन्तिम अंग्रेजी अक्षर कुन हो?';answer=letters.at(-1);options=pickOptions(answer,'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),subject+'|6|'+i)}
    else if(mode===7){en='Which picture best represents "'+name+'"?';ne='"'+name+'" लाई कुन चित्रले जनाउँछ?';answer=emoji;
      const emojis=uniq(all.map(w=>w[2])).filter(x=>x!==emoji);options=pickOptions(answer,emojis,subject+'|7|'+i)}
    else if(mode===8){en='Which Nepali word matches this picture '+emoji+'?';ne='यो चित्र '+emoji+' को नेपाली शब्द कुन हो?';answer=meaning;options=pickOptions(answer,nepaliPool,subject+'|8|'+i)}
    else {en='Which English word matches this picture '+emoji+'?';ne='यो चित्र '+emoji+' को अंग्रेजी शब्द कुन हो?';answer=name;options=pickOptions(answer,englishPool,subject+'|9|'+i)}
    return {id:subject+'-w'+i+'-'+mode,subject,type:mode,promptEn:en,promptNe:ne,answer:String(answer),options,
      explanationEn:name+' = '+meaning,explanationNe:name+' = '+meaning,emoji,age:mode>=3?7:4};
  }
  function languageBank(subject,age){
    const count=age<=6?Math.min(50,WORDS.length):age<=9?Math.min(90,WORDS.length):WORDS.length;
    const result=[];
    for(let i=0;i<count;i++)for(let m=0;m<10;m++){
      if(age<=6 && [3,4,6].includes(m))continue;
      result.push(entryQuestion(WORDS[i],i,m,subject));
    }
    // Nepali script identification questions; use real words rather than fabricated translations.
    if(subject==='nepali' && age>=7){
      const nepaliWords=WORDS.slice(0,count).filter(x=>Array.from(x[1]).length>=2);
      nepaliWords.forEach((w,i)=>{
        const correct=Array.from(w[1])[0];
        const pool=uniq(nepaliWords.map(x=>Array.from(x[1])[0]));
        result.push({id:'nepali-initial-'+i,subject,type:10,
          promptEn:'Which first character starts the Nepali word "'+w[1]+'"?',
          promptNe:'"'+w[1]+'" शब्दको पहिलो वर्ण कुन हो?',
          answer:correct,options:pickOptions(correct,pool,'np-initial-'+i),
          explanationEn:w[1]+' starts with '+correct,explanationNe:w[1]+' को पहिलो वर्ण '+correct+' हो।',emoji:w[2],age:7});
      });
    }
    return result;
  }
  function mathBank(age){
    const max=age<=6?16:age<=9?42:65;
    const maxB=age<=6?12:age<=9?25:40;
    const out=[];
    for(let a=1;a<=max;a++)for(let b=1;b<=maxB;b++){
      const mode=(a*11+b*7)%5;
      const x=mode===0?a+b:mode===1?Math.max(a,b)-Math.min(a,b):mode===2?a*b:mode===3?a*b:a+b;
      let en,ne,ans;
      if(mode===0){en=a+' + '+b+' = ?';ne=en;ans=a+b}
      else if(mode===1){en=Math.max(a,b)+' − '+Math.min(a,b)+' = ?';ne=en;ans=Math.abs(a-b)}
      else if(mode===2){en=a+' × '+b+' = ?';ne=en;ans=a*b}
      else if(mode===3){en=(a*b)+' ÷ '+b+' = ?';ne=en;ans=a}
      else{en='Which number is larger: '+a+' or '+b+'?';ne=a+' र '+b+' मध्ये ठूलो अङ्क कुन हो?';ans=Math.max(a,b)}
      if(mode===4&&a===b)continue;
      if(age<=6&&[2,3].includes(mode))continue;
      const id='math-'+a+'-'+b+'-'+mode;
      out.push({id,subject:'math',type:mode,promptEn:en,promptNe:ne,answer:String(ans),
       options:numeric(ans,id),explanationEn:'Correct answer: '+ans,explanationNe:'सही उत्तर: '+ans,
       emoji:'🔢',age:mode>=2?7:4});
    }
    return out;
  }
  function lifeQuestion(item,i,mode,subject){
    const titleEn=item.en,titleNe=item.ne;
    const same=LIFE.filter(x=>x.id!==item.id),group=LIFE.filter(x=>x.group!==item.group);
    let promptEn,promptNe,answer,pool;
    if(mode===0){
      promptEn='Which habit matches this explanation? '+item.detailEn;
      promptNe='यो विवरणसँग कुन बानी मिल्छ? '+item.detailNe;
      answer=titleEn;pool=same.map(x=>x.en);
    }else if(mode===1){
      promptEn='What is the Nepali title for "'+titleEn+'"?';
      promptNe='"'+titleEn+'" को नेपाली अर्थ कुन हो?';
      answer=titleNe;pool=same.map(x=>x.ne);
    }else if(mode===2){
      promptEn='Which English title matches "'+titleNe+'"?';
      promptNe='"'+titleNe+'" को अंग्रेजी शीर्षक कुन हो?';
      answer=titleEn;pool=same.map(x=>x.en);
    }else if(mode===3){
      promptEn='Which explanation matches "'+titleEn+'"?';
      promptNe='"'+titleEn+'" को व्याख्या कुन हो?';
      answer=item.detailEn;pool=same.map(x=>x.detailEn);
    }else if(mode===4){
      promptEn='Which Nepali explanation matches "'+titleEn+'"?';
      promptNe='"'+titleEn+'" को नेपाली व्याख्या कुन हो?';
      answer=item.detailNe;pool=same.map(x=>x.detailNe);
    }else{
      promptEn='Find the activity described: '+item.detailEn;
      promptNe='विवरणअनुसार गतिविधि छान्नुहोस्: '+item.detailNe;
      answer=titleEn;pool=group.map(x=>x.en);
    }
    const id=subject+'-'+item.id+'-'+mode;
    return {id,subject,type:mode,promptEn,promptNe,answer,options:pickOptions(answer,pool,id),
      explanationEn:item.detailEn,explanationNe:item.detailNe,emoji:item.emoji,age:item.minAge};
  }
  function lifeBank(subject,age){
    const scientific=['food','clean','sleep','move','earth','safe','online','screen','school'];
    const items=LIFE.filter(x=>x.minAge<=age&&(subject!=='science'||scientific.includes(x.group)));
    const out=[];
    for(let i=0;i<items.length;i++){
      const item=items[i];
      for(let m=0;m<6;m++)out.push(lifeQuestion(item,i,m,subject));
      // Concrete category comparisons: each prompt uses a different counterexample.
      // This makes distinct answerable questions, not claims of 1000 different facts.
      const cat=(root.LIFE_CONTENT||[]).find(g=>g.id===item.group);
      const outside=LIFE.filter(x=>x.group!==item.group&&x.minAge<=age);
      for(let j=0;j<Math.min(24,outside.length);j++){
        const other=outside[(i*13+j)%outside.length];
        const id=subject+'-compare-'+item.id+'-'+other.id;
        const correct=item.en;
        const options=hash(id)%2?[correct,other.en]:[other.en,correct];
        out.push({id,subject,type:6,
          promptEn:'In the topic "'+(cat?.en||'Daily life')+'", which one fits better: "'+item.en+'" or "'+other.en+'"?',
          promptNe:'"'+(cat?.ne||'दैनिक जीवन')+'" विषयमा कुन राम्रो मिल्छ: "'+item.ne+'" वा "'+other.ne+'"?',
          answer:correct,options,
          explanationEn:item.en+': '+item.detailEn,
          explanationNe:item.ne+': '+item.detailNe,
          emoji:item.emoji,age:item.minAge
        });
      }
    }
    return out;
  }
  function logicBank(age){
    const limit=age<=6?14:age<=9?40:65,out=[];
    for(let a=1;a<=limit;a++)for(let step=1;step<=30;step++){
      const id='logic-'+a+'-'+step;
      const ans=a+step*3;
      out.push({id,subject:'logic',type:0,promptEn:'Continue the pattern: '+a+', '+(a+step)+', '+(a+2*step)+', ?',
        promptNe:'क्रम पूरा गर्नुहोस्: '+a+', '+(a+step)+', '+(a+2*step)+', ?',
        answer:String(ans),options:numeric(ans,id),explanationEn:'Add '+step+' each time.',
        explanationNe:'हरेक पटक '+step+' जोडिन्छ।',emoji:'🧩',age:step<=5?4:7});
    }
    return out.filter(x=>x.age<=age);
  }
  const caches={};
  function bank(subject,age=10){
    subject=SUBJECTS.includes(subject)?subject:'life';
    const level=age<=6?6:age<=9?9:12;
    const cacheKey=subject+'|'+level;
    if(caches[cacheKey])return caches[cacheKey];
    let list;
    if(subject==='english'||subject==='nepali')list=languageBank(subject,level);
    else if(subject==='math')list=mathBank(level);
    else if(subject==='logic')list=logicBank(level);
    else list=lifeBank(subject,level);
    return caches[cacheKey]=list;
  }
  function classify(s){
    const x=String(s||'').toLowerCase();
    if(/math|गणित|arithmetic|algebra/.test(x))return 'math';
    if(/english|अंग्रेज/.test(x))return 'english';
    if(/nepal|नेपाली|भाषा/.test(x))return 'nepali';
    if(/science|विज्ञान|environment|स्वास्थ्य|health/.test(x))return 'science';
    if(/logic|reason|brain/.test(x))return 'logic';
    return 'life';
  }
  function dayHomework(profile,date,count){
    const age=Number(profile.age)||6;
    // Use both age and school grade so a younger grade never receives advanced drills.
    const grade=Number(profile.grade);
    const gradeLevel=profile.grade==='KG'||grade<=1?6:grade<=4?9:12;
    const practiceAge=Math.min(age,gradeLevel);
    const inputs=String(profile.subjects||'Nepali, English, Math, Science').split(',').map(x=>x.trim()).filter(Boolean).slice(0,12);
    const subjects=inputs.length?inputs:['Nepali','English','Math','Science'];
    const num=count|| (age<=6?4:age<=9?6:8), seed=hash(date+'|'+profile.grade+'|'+age);
    const out=[];
    for(let i=0;i<num;i++){
      const name=subjects[(seed+i)%subjects.length],subject=classify(name),pool=bank(subject,practiceAge);
      if(!pool.length)continue;
      let at=(seed+Math.floor(seed/11)+i*97+Number(date.slice(-2))*101) % pool.length;
      const q=pool[at];out.push({...q,id:date+'-'+i,sourceId:q.id,subject:name});
    }
    return out;
  }
  /* Theme tag for each of the 10 levels of a subject (ids used by the theme filter in game-catalog.js). */
  const THEMES={
    english:['jungle','treasure','food','dino','space','himal','jungle','food','treasure','dino'],
    nepali:['jungle','himal','food','dino','space','himal','food','jungle','treasure','dino'],
    math:['jungle','treasure','himal','dino','space','food','treasure','space','jungle','treasure'],
    science:['space','space','jungle','jungle','himal','himal','food','dino','jungle','space'],
    life:['dino','food','himal','jungle','treasure','space','himal','space','food','treasure'],
    logic:['space','jungle','himal','dino','treasure','space','jungle','dino','treasure','himal']
  };
  /* Game type per level (same order as MAP.<subject> in arcade-modes.js). Types reuse the existing mechanics. */
  const GAME_TYPE={
    logic:['drag-drop','drag-drop','typing','quiz','drag-drop','drag-drop','adjust','drag-drop','drag-drop','typing'],
    life:['drag-drop','drag-drop','drag-drop','drag-drop','drag-drop','matching','quiz','quiz','quiz','matching'],
    science:['matching','drag-drop','matching','quiz','drag-drop','adjust','drag-drop','quiz','quiz','adjust'],
    nepali:['quiz','drag-drop','drag-drop','quiz','drag-drop','typing','matching','drag-drop','quiz','quiz'],
    math:['quiz','typing','typing','typing','drag-drop','quiz','matching','matching','drag-drop','quiz'],
    english:['drag-drop','drag-drop','matching','typing','drag-drop','quiz','drag-drop','matching','quiz','quiz']
  };
  const STAGES=['english','nepali','math','science','life','logic'].flatMap((subject,index)=>
    Array.from({length:10},(_,i)=>({
      id:subject+'-'+(i+1),subject,level:i+1,category:index,
      icon:['🔤','🇳🇵','🔢','🌱','💛','🧩'][index],
      nameEn:[
        ['ABC Adventure','Word Builder','Picture Matching','Spelling Bee','Sentence Puzzle','Listening Adventure','Alphabet Tracing','Vocabulary Memory','Reading Adventure','Word Catching'],
        ['Alphabet Adventure','Letter Tracing','Word Builder','Picture Vocabulary','Sentence Builder','Spelling Challenge','Word Matching','Story Adventure','Reading Game','Listening Challenge'],
        ['Number Adventure','Addition Island','Subtraction Mountain','Multiplication Race','Division Challenge','Fraction Pizza','Shopping Money Game','Geometry Puzzle','Math Maze','Math Treasure Hunt'],
        ['Human Body Explorer','Solar System Adventure','Animal Classification','Plant Growing','Water Cycle','Weather Explorer','Healthy Food','Living and Nonliving','Environment Cleaning','Science Experiment'],
        ['Brush Your Teeth','Healthy Eating','Hand Washing','Road Crossing','School Preparation','Daily Routine','Good Habits','Mobile Phone Safety','Home Safety','Shopping Adventure'],
        ['Robot Coding','Maze Escape','Pattern Recognition','Memory Challenge','Logic Puzzle','Block Programming','Traffic Control','Puzzle Building','Treasure Adventure','Problem Solving Quest']
      ][index][i],
      nameNe:[
        ['ABC साहसिक','शब्द निर्माता','चित्र मिलाउने','स्पेलिङ बी','वाक्य पजल','सुन्ने साहसिक','अक्षर अभ्यास','शब्द सम्झना','पढाइ साहसिक','शब्द समात'],
        ['वर्ण साहसिक','अक्षर लेखाइ','शब्द बनाऔँ','चित्र शब्दकोश','वाक्य बनाऔँ','हिज्जे चुनौती','शब्द मिलान','कथा साहसिक','पठन खेल','सुन्ने चुनौती'],
        ['नम्बर एडभेन्चर','जोड टापु','घटाउ डाँडा','गुणन दौड','भाग चुनौती','भिन्न पिज्जा','किनमेल पैसा खेल','ज्यामिति पजल','गणित भूलभुलैया','गणित खजाना खोज'],
        ['मानव शरीर अन्वेषक','सौर मण्डल यात्रा','जनावर वर्गीकरण','बिरुवा हुर्काउने','पानीको चक्र','मौसम अन्वेषक','स्वस्थ खाना','जीवित र निर्जीव','वातावरण सफा','विज्ञान प्रयोग'],
        ['दाँत माझौँ','स्वस्थ खानपान','हात धुने','बाटो पार','विद्यालय तयारी','दैनिक दिनचर्या','राम्रा बानी','मोबाइल सुरक्षा','घर सुरक्षा','किनमेल साहसिक'],
        ['रोबोट कोडिङ','भूलभुलैयाबाट भाग','ढाँचा पहिचान','स्मृति चुनौती','तर्क पजल','ब्लक प्रोग्रामिङ','ट्राफिक नियन्त्रण','पजल निर्माण','खजाना यात्रा','समस्या समाधान यात्रा']
      ][index][i],
      minAge:i<3?4:i<7?7:10,
      theme:THEMES[subject][i],
      gameType:GAME_TYPE[subject]?GAME_TYPE[subject][i]:null
    }))
  );
  /* Standalone English games for Himalaya, ages 4–6: always open (level 1), outside the 10-level chain. */
  const HIMAL_STAGES=[
    {id:'english-himal-sounds',subject:'english',level:1,standalone:true,category:0,icon:'🏔️',nameEn:'Yeti Sound Safari',nameNe:'हिमाली ध्वनि यात्रा',minAge:4,theme:'himal',gameType:'matching',mode:'en-himal-sounds'},
    {id:'english-himal-rhyme',subject:'english',level:1,standalone:true,category:0,icon:'🏔️',nameEn:'Rhyming Balloons',nameNe:'तुक मिल्ने बेलुन',minAge:4,theme:'himal',gameType:'matching',mode:'en-himal-rhyme'},
    {id:'english-trace-3d',subject:'english',level:1,standalone:true,category:0,icon:'✏️',nameEn:'3D Letter Tracing (English)',nameNe:'3D अक्षर लेखाइ (English)',minAge:4,theme:'space',gameType:'matching',mode:'en-trace-3d'},
    {id:'nepali-trace-3d',subject:'nepali',level:1,standalone:true,category:1,icon:'✏️',nameEn:'3D Letter Tracing (Nepali)',nameNe:'3D अक्षर लेखाइ (नेपाली)',minAge:4,theme:'himal',gameType:'matching',mode:'ne-trace-3d'},
    {id:'english-himal-sight',subject:'english',level:1,standalone:true,category:0,icon:'🏔️',nameEn:'Sight Word Pop',nameNe:'शब्द पप',minAge:4,theme:'himal',gameType:'matching',mode:'en-himal-sight'}
  ];
  function stageQuestions(stage,age,day=''){
    const pool=bank(stage.subject,age);
    if(!pool.length)return [];
    const seed=hash(stage.id+'|'+day);
    const picked=[];
    const seen=new Set();
    // 8 different questions per game stage; deterministic for same day.
    for(let n=0;n<8&&seen.size<pool.length;n++){
      let i=(seed+n*131+stage.level*17)%pool.length;
      while(seen.has(i))i=(i+1)%pool.length;
      seen.add(i);picked.push(pool[i]);
    }
    return picked;
  }
  root.BalPractice={WORDS,LIFE,SUBJECTS,STAGES:STAGES.concat(HIMAL_STAGES),bank,classify,dayHomework,stageQuestions,hash};
})(window);
