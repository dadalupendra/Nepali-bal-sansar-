'use strict';
(() => {
  const B=window.BalPractice,A=window.BalArcade,F=window.BalFamily,$=id=>document.getElementById(id);
  const KEY='bal-sansar-game-results-v1';
  let profile=F.current(F.read()),lang='ne',subject='all',grade='all',sort='level';
  let current=null,cleanGame=null;
  try{lang=localStorage.getItem('bal-sansar-language')==='en'?'en':'ne'}catch{}
  const tr=(ne,en)=>lang==='en'?en:ne;
  const labels={
    english:['अंग्रेजी','English','🔤'],nepali:['नेपाली','Nepali','🇳🇵'],
    math:['गणित','Math','🔢'],science:['विज्ञान','Science','🔬'],
    life:['जीवन सीप','Daily Life','🌿'],logic:['तर्क र कोडिङ','Logic & Coding','🤖']
  };
  const gameNames={
    word:['शब्द बनाऔँ','Word Builder'],memory:['जोडी मिलाऊ','Memory Match'],
    typing:['टाइपिङ दौड','Typing Sprint'],sentence:['वाक्य मिलाऊ','Sentence Builder'],
    catch:['सही वस्तु समात','Catch the Word'],numberline:['भ्यागुता उफार','Frog Jump'],
    fraction:['पिज्जा Fraction','Pizza Fractions'],shop:['सिक्का पसल','Coin Shop'],
    runner:['डाइनो दौड','Dino Math Runner'],maze:['तारा Maze','Star Maze'],
    coding:['रोबोट कोडिङ','Robot Coding'],sorting:['दुई टोकरी','Sorting Baskets']
  };
  const artColors={
    word:'warm',memory:'pink',typing:'sky',sentence:'lavender',catch:'green',
    numberline:'sky',fraction:'orange',shop:'gold',runner:'green',
    maze:'lavender',coding:'teal',sorting:'pink'
  };
  const icons={
    word:['🔤','🍎','🔠','🍌'],memory:['🃏','🐻','🎴','🦋'],
    typing:['⌨️','🦄','📝','🚀'],sentence:['📜','💬','🏯','✍️'],
    catch:['🐿️','🎯','🍇','🌟'],numberline:['🐸','🪨','🌊','🍄'],
    fraction:['🥞','🍕','🍰','🍊'],shop:['🍬','🛒','🍎','🪙'],
    runner:['🦖','🏃','🦕','🪙'],maze:['🐭','🏰','🔑','⭐'],
    coding:['🤖','🛸','🗺️','🍏'],sorting:['🧺','🦁','🌳','🎒']
  };
  function readScores(){
    try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return{}}
  }
  const childKey=()=>profile?.id||'local';
  const scores=()=>readScores()[childKey()]||{};
  function won(stage){const d=scores()[stage.id];return Boolean(d&&(d.won||Number(d.best||0)>=6))}
  function unlocked(stage){return stage.level===1||won(B.STAGES.find(x=>x.subject===stage.subject&&x.level===stage.level-1))}
  function record(stage,result){
    try{
      const x=readScores(),child=childKey(),data=x[child]||{},old=data[stage.id]||{};
      data[stage.id]={
        best:Math.max(old.best||0,result.score),
        won:Boolean(old.won||result.win||Number(old.best||0)>=6),
        plays:(old.plays||old.played||0)+1,
        lastPlayed:F.dateKey(),mode:result.type
      };
      x[child]=data;localStorage.setItem(KEY,JSON.stringify(x));
    }catch{}
  }
  function stop(){if(cleanGame){cleanGame();cleanGame=null}}
  function updateHeader(){
    document.documentElement.lang=lang;
    $('game-lang').value=lang;
    $('game-title').textContent=tr('🎮 ६० रमाइला शैक्षिक खेल','🎮 60 Educational Arcade Games');
    $('game-desc').textContent=tr(
      'कोडिङ, शब्द मिलाउने, टाइपिङ, डाइनो रेस, Fraction, सिक्का पसल, Maze लगायत १२ किसिमका वास्तविक खेल। हरेक विषयमा जितेर अगाडि बढ्नुहोस्।',
      'Play 12 different educational game mechanics including coding, word building, typing, Dino Runner, fractions, coin shop and maze. Win to unlock each new level.');
    $('child-name').textContent='👧 '+(profile?.name||tr('बालबालिका','Learner'));
    $('stage-count').textContent='🏆 '+B.STAGES.filter(won).length+' / 60 '+tr('जितियो','won');
    $('game-total').textContent='🎮 60 '+tr('लेभल · १२ खेल शैली','levels · 12 game mechanics');
    $('filter-heading').textContent=tr('विषय','Subjects');
    $('grade-title').textContent=tr('उमेर अनुसार','Grade level / age');
    $('filter-note').textContent=tr('हरेक विषयको Level 1 सुरुमा खुला छ। खेल जितेपछि मात्र अर्को लेभल खुल्छ।',
      'Level 1 of each subject is open. Win a level to unlock the next one.');
    $('catalog-title').textContent=tr('खेलहरू छान्नुहोस्','Educational Games');
    $('back-games').textContent=tr('← सबै खेल','← All games');
    $('arcade-help').textContent=tr('बटन थिच्ने, अक्षर लेख्ने वा तीरले चलाउने। जितेको प्रगति यही उपकरणमा सुरक्षित हुन्छ।',
      'Tap, type or use arrow controls. Your wins are stored locally on this device.');
    $('game-source').textContent=tr(
      '१२ मौलिक खेल शैलीका ६० अलग विषय/लेभलका चुनौती हुन्। अन्य Website का Game वा चित्र प्रतिलिपि गरिएको छैन।',
      '60 themed stages use 12 original mini-game mechanics. No games or graphics copied from other websites.');
    $('game-sort').querySelector('[value="level"]').textContent=tr('लेभल अनुसार','By level');
    $('game-sort').querySelector('[value="won"]').textContent=tr('बाँकी पहिले','Unfinished first');
  }
  function selectFilters(){
    const tabs=$('game-tabs');tabs.replaceChildren();
    const all=[{id:'all',ne:'सबै विषय',en:'All subjects',icon:'🌈'},
      ...Object.entries(labels).map(([id,[ne,en,icon]])=>({id,ne,en,icon}))];
    for(const item of all){
      const b=document.createElement('button');b.type='button';
      b.textContent=item.icon+' '+tr(item.ne,item.en);
      b.className='arc-filter-button'+(subject===item.id?' active':'');
      b.setAttribute('aria-pressed',String(subject===item.id));
      b.addEventListener('click',()=>{subject=item.id;selectFilters();renderCards()});
      tabs.append(b);
    }
    const ages=[
      {id:'all',ne:'सबै उमेर',en:'All ages'},
      {id:'4',ne:'४–६ वर्ष',en:'4–6 years'},
      {id:'7',ne:'७–९ वर्ष',en:'7–9 years'},
      {id:'10',ne:'१०–१२ वर्ष',en:'10–12 years'}
    ];
    const ageButtons=$('grade-filters');ageButtons.replaceChildren();
    for(const item of ages){
      const b=document.createElement('button');b.type='button';
      b.className='arc-age-button'+(grade===item.id?' active':'');
      b.textContent=tr(item.ne,item.en);b.setAttribute('aria-pressed',String(grade===item.id));
      b.addEventListener('click',()=>{grade=item.id;selectFilters();renderCards()});ageButtons.append(b);
    }
  }
  function renderCards(){
    const host=$('game-cards');host.replaceChildren();
    let stages=B.STAGES.filter(s=>(subject==='all'||s.subject===subject)&&(grade==='all'||String(s.minAge)===grade));
    if(sort==='won')stages=stages.sort((a,b)=>Number(won(a))-Number(won(b))||a.level-b.level);
    $('result-count').textContent=stages.length+' '+tr('खेल भेटिए','games found');
    stages.forEach((stage,i)=>{
      const mode=A.typeFor(stage),colors=artColors[mode],open=unlocked(stage),win=won(stage);
      const b=document.createElement('button');b.type='button';
      b.className='arc-game-card';
      b.disabled=!open;
      b.setAttribute('aria-label',tr(stage.nameNe,stage.nameEn)+' '+(open?'':'Locked'));
      const image=document.createElement('div');
      image.className='arc-art arc-'+colors;
      const artSet=icons[mode];const artIndex=(stage.level-1)%artSet.length;
      const clouds=document.createElement('div');clouds.className='arc-clouds';clouds.textContent='☁️　☁️';
      const scene=document.createElement('span');scene.className='arc-scene-icon';scene.textContent=artSet[artIndex];
      const mini=document.createElement('span');mini.className='arc-scene-mini';
      mini.textContent=mode==='coding'?'↑ → → ↓':mode==='runner'?'3 + 5 = ?':mode==='fraction'?'½ ¼ ¾':
        mode==='word'?'A B C':mode==='typing'?'F J D K':mode==='maze'?'⭐ 🗝️ 🏁':
        mode==='numberline'?'2 → 4 → 6':mode==='shop'?'रु 5 · 10':mode==='sorting'?'🌳 / 🚲':'★ ☆ ★';
      image.append(clouds,scene,mini);
      if(win){const stamp=document.createElement('div');stamp.className='arc-art-badge';stamp.textContent='🏆 '+tr('WIN','WON');image.append(stamp)}
      if(!open){const shade=document.createElement('div');shade.className='arc-lock-screen';shade.textContent='🔒';image.append(shade)}
      const info=document.createElement('div');info.className='arc-card-info';
      const level=document.createElement('div');level.className='arc-card-meta';
      level.textContent=labels[stage.subject][2]+' '+tr(labels[stage.subject][0],labels[stage.subject][1])+
        ' · Level '+stage.level;
      const title=document.createElement('h3');title.textContent=tr(stage.nameNe,stage.nameEn);
      const method=document.createElement('p');method.textContent=tr(gameNames[mode][0],gameNames[mode][1])+
        ' · '+(stage.minAge===4?'4–6':stage.minAge===7?'7–9':'10–12')+'+';
      const footer=document.createElement('div');footer.className='arc-card-bottom';
      footer.textContent=win?'✅ '+tr('जितियो','Won'):open?'🎮 '+tr('खेल्नुहोस्','Play now'):'🔒 '+tr('अघिल्लो जित्नुपर्छ','Win previous');
      info.append(level,title,method,footer);b.append(image,info);
      b.addEventListener('click',()=>start(stage));host.append(b);
    });
  }
  function start(stage){
    if(!unlocked(stage))return;
    stop();current=stage;
    $('stage-chooser').hidden=true;$('end').hidden=true;$('play').hidden=false;
    $('stage-name').textContent=stage.icon+' '+tr(stage.nameNe,stage.nameEn);
    const mode=A.typeFor(stage);
    $('playing-number').textContent='Level '+stage.level+' / 10';
    $('playing-type').textContent=tr(gameNames[mode][0],gameNames[mode][1]);
    $('stage-instruction').textContent=tr('खेल जितेर अर्को चरण खोल्नुहोस्।','Win the mini-game to unlock the next level.');
    cleanGame=A.createGame(stage,$('arcade-board'),result=>end(stage,result),lang);
    window.scrollTo({top:0,behavior:'instant'});
  }
  function end(stage,result){
    if(current!==stage)return;
    stop();
    record(stage,result);
    $('play').hidden=true;$('end').hidden=false;
    $('end-badge').textContent=result.win?'🏆':'💪';
    $('end-title').textContent=result.win?tr('वाह! जित्नुभयो! 🎉','You won! 🎉'):
      tr('राम्रो प्रयास! फेरि खेलौँ।','Good try! Play again.');
    $('end-score').textContent=tr('तपाईंको अंक: ','Your score: ')+result.score+'/'+result.max+
      (result.win?tr(' · अर्को चरण अब खुला छ।',' · The next stage is now unlocked.'):
       tr(' · फेरि खेल्दा जित्न सक्नुहुन्छ।',' · Replay to win this level.'));
    $('play-again').textContent=tr('↻ फेरि खेलौँ','↻ Retry');
    $('choose-again').textContent=tr('सबै खेल हेर्नुहोस्','View all games');
    const next=B.STAGES.find(s=>s.subject===stage.subject&&s.level===stage.level+1);
    const b=$('next-stage');
    b.hidden=!result.win||!next;
    if(result.win&&next){b.textContent=tr('अर्को लेभल '+next.level+' →','Next Level '+next.level+' →');b.onclick=()=>start(next)}
    updateHeader();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function back(){
    stop();current=null;$('play').hidden=true;$('end').hidden=true;$('stage-chooser').hidden=false;
    updateHeader();selectFilters();renderCards();
    window.scrollTo({top:0,behavior:'instant'});
  }
  $('game-lang').addEventListener('change',e=>{
    lang=e.target.value==='en'?'en':'ne';
    try{localStorage.setItem('bal-sansar-language',lang)}catch{}
    updateHeader();selectFilters();renderCards();
    if(!$('play').hidden&&current)start(current);
  });
  $('game-sort').addEventListener('change',e=>{sort=e.target.value;renderCards()});
  $('back-games').addEventListener('click',back);
  $('choose-again').addEventListener('click',back);
  $('play-again').addEventListener('click',()=>{if(current)start(current)});
  window.addEventListener('pagehide',stop);
  updateHeader();selectFilters();renderCards();
})();
