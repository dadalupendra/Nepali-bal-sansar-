'use strict';
(() => {
  const B=window.BalPractice,A=window.BalArcade,C=window.BalCatalog,F=window.BalFamily,$=id=>document.getElementById(id);
  const KEY='bal-sansar-game-results-v1';
  const initialQuery=new URLSearchParams(window.location.search);
  const validSubjects=new Set(['all',...B.SUBJECTS]);
  const validGrades=new Set(C.GRADE_LEVELS.map(g=>g.id));
  /* Age filter is remembered on this device; 'all' (off) is the default. */
  const AGE_KEY='bal-sansar-age-filter';
  const validAges=new Set(C.AGE_BANDS.map(a=>a.id));
  function loadAge(){try{const v=localStorage.getItem(AGE_KEY);return validAges.has(v)?v:'all'}catch{return 'all'}}
  function saveAge(v){try{localStorage.setItem(AGE_KEY,v)}catch{}}
  /* Theme filter (dinosaurs, treasure, cooking, space, jungle, Himalaya), remembered like the age filter. */
  const THEME_KEY='bal-sansar-theme-filter';
  const validThemes=new Set(C.THEME_LIST.map(t=>t.id));
  function loadTheme(){try{const v=localStorage.getItem(THEME_KEY);return validThemes.has(v)?v:'all'}catch{return 'all'}}
  function saveTheme(v){try{localStorage.setItem(THEME_KEY,v)}catch{}}
  let profile=F.current(F.read()),lang='ne',
    age=loadAge(),
    theme=loadTheme(),
    subject=validSubjects.has(initialQuery.get('subject'))?initialQuery.get('subject'):'all',
    grade=validGrades.has(initialQuery.get('grade'))?initialQuery.get('grade'):'all',
    sort=['level','az','won'].includes(initialQuery.get('sort'))?initialQuery.get('sort'):'level',
    searchText=(initialQuery.get('q')||'').slice(0,70),
    page=Number.isInteger(Number(initialQuery.get('page')))&&Number(initialQuery.get('page'))>0?Math.min(Number(initialQuery.get('page')),99):1;
  let current=null,cleanGame=null,levelNo=1;
  const {levelStage}=window.BalGameKit,P=window.BalGameProgress;
  const levelWon=(stage,L)=>P.levelWon(scores(),stage.id,L);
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
    'nepali-trace':['अक्षर लेखाइ खेल','Nepali Letter Tracing'],'nepali-matra':['मात्रा मिलाऊ','Nepali Matra Builder'],
    'nepali-sound':['नेपाली वर्ण सुन','Nepali Sound Finder'],'nepali-bazaar':['नेपाली बजार','Nepali Picture Bazaar'],
    'nepali-story':['नेपाली कथा यात्रा','Nepali Story Adventure'],
    runner:['डाइनो दौड','Dino Math Runner'],maze:['तारा Maze','Star Maze'],
    coding:['रोबोट कोडिङ','Robot Coding'],sorting:['दुई टोकरी','Sorting Baskets'],
    'math-count':['अङ्क साहसिक','Number Adventure'],'math-bridge':['जोड टापु पुल','Addition Bridge'],
    'math-crossout':['घटाउ काट्ने','Cross-Out Subtraction'],'math-race':['गुणन गाडी दौड','Multiplication Car Race'],
    'math-deal':['बराबर बाँडने','Equal Sharing'],'math-pizza':['भिन्न पिज्जा','Fraction Pizza'],
    'math-coins':['बजेट पसल','Budget Shopping'],'math-geometry':['आयत पजल','Rectangle Puzzle'],
    'math-path':['सङ्ख्या भूलभुलैया','Number Maze'],'math-treasure':['गणित खजाना','Math Treasure Search']
  };
  const artColors={
    word:'warm',memory:'pink',typing:'sky',sentence:'lavender',catch:'green',
    numberline:'sky',fraction:'orange',shop:'gold',runner:'green',
    maze:'lavender',coding:'teal',sorting:'pink',
    'nepali-trace':'warm','nepali-matra':'pink','nepali-sound':'sky','nepali-bazaar':'gold','nepali-story':'green',
    'math-count':'sky','math-bridge':'green','math-crossout':'orange','math-race':'gold','math-deal':'pink',
    'math-pizza':'orange','math-coins':'gold','math-geometry':'lavender','math-path':'teal','math-treasure':'warm'
  };
  /* Card names, game-type labels and colours come from each subject module's META. */
  window.BalGameKit.modes().forEach(mode=>{const m=window.BalGameKit.meta(mode);if(m){gameNames[mode]=[m.gameNe,m.gameEn];artColors[mode]=m.color}});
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
  /* A stage counts as won when its Level 10 is won; unlock rules live in game-progress.js. */
  function won(stage){return P.stageComplete(scores(),stage)}
  function unlocked(stage){return P.stageUnlocked(scores(),B.STAGES,stage)}
  function record(stage,result){
    try{
      const x=readScores(),child=childKey(),data=x[child]||{},old=data[stage.id]||{};
      data[stage.id]=P.mergeResult(old,result,F.dateKey());
      x[child]=data;localStorage.setItem(KEY,JSON.stringify(x));
    }catch{}
  }
  /* Visual cues: a short flash on the game board for each answer, and a celebration on level win.
     Motion is only added under prefers-reduced-motion: no-preference (see arcade.css); the static outline still shows. */
  const reducedMotion=()=>Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function flashAnswer(ok){
    const board=$('arcade-board');if(!board)return;
    const cls=ok?'fx-hit-ok':'fx-hit-no';
    if(board.fxTimer)clearTimeout(board.fxTimer);
    board.classList.remove('fx-hit-ok','fx-hit-no');
    void board.offsetWidth;
    board.classList.add(cls);
    if(window.setTimeout)board.fxTimer=window.setTimeout(()=>board.classList.remove(cls),700);
  }
  function celebrate(win){
    const badge=$('end-badge'),layer=$('celebrate-layer');
    badge.className='arc-finish-icon';
    void badge.offsetWidth;
    layer.replaceChildren();
    $('end-mascots').className='arc-finish-mascots';
    if(!win)return;
    window.BalGameKit.fanfare();
    badge.className='arc-finish-icon fx-celebrate';
    if(reducedMotion())return;
    $('end-mascots').className='arc-finish-mascots fx-celebrate';
    const pieces=['⭐','🎉','🌟','✨','🏅'];
    for(let i=0;i<18;i++){
      const p=document.createElement('span');p.className='fx-piece';p.textContent=pieces[i%pieces.length];
      p.style.setProperty('--x',Math.round(Math.random()*96)+'%');
      p.style.setProperty('--d',(i*0.06).toFixed(2)+'s');
      p.style.setProperty('--r',(Math.round(Math.random()*360)-180)+'deg');
      layer.append(p);
    }
  }
  window.addEventListener('bal:answer',e=>flashAnswer(Boolean(e.detail&&e.detail.ok)));
  $('sound-toggle').addEventListener('click',()=>{window.BalGameKit.setSound(!window.BalGameKit.soundOn());updateHeader()});
  function stop(){if(cleanGame){cleanGame();cleanGame=null}}
  function syncURL(){
    const query=C.params({grade,subject,q:searchText,sort,page});
    const url=window.location.pathname+(query?'?'+query:'');
    if(window.history?.replaceState)window.history.replaceState(null,'',url);
  }
  function clearAll(){
    subject='all';grade='all';age='all';saveAge('all');theme='all';saveTheme('all');sort='level';searchText='';page=1;
    $('game-sort').value='level';$('search-games').value='';
    syncURL();updateHeader();selectFilters();renderCards();
  }
  /* Progress bars: overall completed chain stages (out of 60) and one bar per subject (out of 10); bonus games are separate. */
  function renderProgress(){
    // Bonus games (standalone) are shown separately and never counted in the 10-level subject chain.
    const s=scores(),chain=B.STAGES.filter(x=>!x.standalone),summary=P.subjectSummary(s,chain,Object.keys(labels));
    const done=P.completedCount(s,chain),total=chain.length;
    const bonus=B.STAGES.filter(x=>x.standalone),bonusDone=P.completedCount(s,bonus);
    const bar=$('progress-total-fill');
    bar.style.width=Math.round(done/total*100)+'%';
    $('progress-total-track').setAttribute('aria-valuenow',String(done));
    $('progress-total-label').textContent=tr('कुल: ','Total: ')+done+' / '+total+' '+tr('खेल जितियो','games won')+
      (bonus.length?' · '+tr('बोनस: ','Bonus: ')+bonusDone+' / '+bonus.length:'');
    const host=$('progress-subjects');host.replaceChildren();
    for(const item of summary){
      const row=document.createElement('div');row.className='arc-progress-row';
      const name=document.createElement('p');name.className='arc-progress-name';
      name.textContent=labels[item.subject][2]+' '+tr(labels[item.subject][0],labels[item.subject][1]);
      const track=document.createElement('div');track.className='arc-bar';
      track.setAttribute('role','progressbar');track.setAttribute('aria-label',tr(labels[item.subject][0],labels[item.subject][1]));
      track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(item.total));track.setAttribute('aria-valuenow',String(item.done));
      const fill=document.createElement('span');fill.className='arc-bar-fill';fill.style.width=Math.round(item.done/item.total*100)+'%';
      track.append(fill);
      const count=document.createElement('p');count.className='arc-progress-count';
      count.textContent=item.done+' / '+item.total+(item.done===item.total?' 🏅 '+tr('पूरा','Complete'):'');
      row.append(name,track,count);host.append(row);
    }
  }
  function updateHeader(){
    document.documentElement.lang=lang;
    renderProgress();
    $('game-lang').value=lang;
    const soundIsOn=window.BalGameKit.soundOn();
    $('sound-toggle').textContent=(soundIsOn?'🔊 ':'🔇 ')+tr(soundIsOn?'आवाज खुला':'आवाज बन्द',soundIsOn?'Sound on':'Sound off');
    $('sound-toggle').setAttribute('aria-pressed',String(soundIsOn));
    $('game-title').textContent=tr('🎮 ६० रमाइला शैक्षिक खेल','🎮 60 Educational Arcade Games');
    $('game-desc').textContent=tr(
      'नेपाली अक्षर लेख्ने, मात्रा मिलाउने, चित्र किन्नेजस्ता आफ्नै नेपाली खेल, साथै अंग्रेजी, गणित, विज्ञान, जीवन र Coding। १७ किसिमका खेल।',
      'Play 17 different learning mechanics: Nepali tracing, matra building, picture shopping, stories, plus English, maths, science and coding games. Win to unlock levels.');
    $('child-name').textContent='👧 '+(profile?.name||tr('बालबालिका','Learner'));
    $('stage-count').textContent='🏆 '+B.STAGES.filter(won).length+' / 60 '+tr('जितियो','won');
    $('game-total').textContent='🎮 60 '+tr('लेभल · १७ खेल शैली','levels · 17 game mechanics');
    $('filter-heading').textContent=tr('विषय','Subjects');
    $('age-title').textContent=tr('उमेर अनुसार','Age group');
    $('theme-title').textContent=tr('थीम अनुसार','Theme');
    $('grade-title').textContent=tr('कक्षा अनुसार','Grade level');
    $('filter-note').textContent=tr('सबै खेल खेल्न र अभ्यास गर्न सकिन्छ। जितेर मात्र अर्को Level को उपलब्धि खुल्छ।',
      'All games can be played in practice mode. Win earlier levels to unlock next-level progress.');
    $('catalog-title').textContent=tr('शैक्षिक खेलहरू','Educational Games');
    $('sort-label').textContent=tr('क्रम अनुसार:','Sort by:');
    $('search-label').textContent=tr('खेल खोज्नुहोस्','Find a game');
    $('clear-filters').textContent=tr('सबै हटाउनुहोस्','Clear all');
    $('resource-title').textContent=tr('सामग्री प्रकार','Resource type');
    $('resource-name').textContent=tr('खेलहरू','Interactive games');
    $('path-tip').textContent=tr('🎮 कुनै पनि कार्ड खोलेर खेल्नुहोस्। Level 1 जितेपछि Level 2 को प्रगति खुल्छ।',
      '🎮 Tap any card to play a real interactive game. Win Level 1 to unlock Level 2 progress.');
    $('catalog-hint').textContent=tr('विषय र कक्षाअनुसार खोज्नुहोस्। कक्षाको वर्गीकरण अनुमानित हो, आधिकारिक पाठ्यक्रम होइन।',
      'Browse by subject and suggested school grade. Grade recommendations are approximate, not official curriculum matches.');
    $('back-games').textContent=tr('← सबै खेल','← All games');
    $('arcade-help').textContent=tr('बटन थिच्ने, अक्षर लेख्ने वा तीरले चलाउने। जितेको प्रगति यही उपकरणमा सुरक्षित हुन्छ।',
      'Tap, type or use arrow controls. Your wins are stored locally on this device.');
    $('game-source').textContent=tr(
      '१७ मौलिक खेल शैलीका ६० विषय/लेभल चुनौती हुन्। अन्य Website का Game वा चित्र प्रतिलिपि गरिएको छैन।',
      '60 themed stages use 17 original mini-game mechanics, including five Nepali-specific games. No games or graphics copied from other websites.');
    $('game-sort').querySelector('[value="level"]').textContent=tr('लेभल अनुसार','By level');
    $('game-sort').querySelector('[value="az"]').textContent=tr('नाम अनुसार A–Z','A–Z');
    $('game-sort').value=sort;
    $('game-sort').querySelector('[value="won"]').textContent=tr('बाँकी पहिले','Unfinished first');
  }
  function selectFilters(){
    const tabs=$('game-tabs');tabs.replaceChildren();
    const all=[{id:'all',ne:'सबै विषय',en:'All subjects',icon:'🌈'},
      ...Object.entries(labels).map(([id,[ne,en,icon]])=>({id,ne,en,icon}))];
    for(const item of all){
      const b=document.createElement('button');b.type='button';
      b.textContent=(subject===item.id?'◉ ':'◯ ')+item.icon+' '+tr(item.ne,item.en);
      b.className='arc-filter-button'+(subject===item.id?' active':'');
      b.setAttribute('aria-pressed',String(subject===item.id));
      b.addEventListener('click',()=>{subject=item.id;page=1;syncURL();selectFilters();renderCards()});
      tabs.append(b);
    }
    const g=$('grade-filters');g.replaceChildren();
    for(const item of C.GRADE_LEVELS){
      const b=document.createElement('button');b.type='button';
      b.className='arc-age-button'+(grade===item.id?' active':'');
      b.textContent=tr(item.ne,item.en);
      b.setAttribute('aria-pressed',String(grade===item.id));
      b.addEventListener('click',()=>{grade=item.id;page=1;syncURL();selectFilters();renderCards()});
      g.append(b);
    }
    const ag=$('age-filters');ag.replaceChildren();
    for(const item of C.AGE_BANDS){
      const b=document.createElement('button');b.type='button';
      b.className='arc-age-button'+(age===item.id?' active':'');
      b.textContent=tr(item.ne,item.en);
      b.setAttribute('aria-pressed',String(age===item.id));
      b.addEventListener('click',()=>{age=item.id;saveAge(age);page=1;syncURL();selectFilters();renderCards()});
      ag.append(b);
    }
    const th=$('theme-filters');th.replaceChildren();
    for(const item of C.THEME_LIST){
      const b=document.createElement('button');b.type='button';
      b.className='arc-age-button'+(theme===item.id?' active':'');
      b.textContent=(item.icon?item.icon+' ':'')+tr(item.ne,item.en);
      b.setAttribute('aria-pressed',String(theme===item.id));
      b.addEventListener('click',()=>{theme=item.id;saveTheme(theme);page=1;syncURL();selectFilters();renderCards()});
      th.append(b);
    }
  }
  function renderActiveFilters(){
    const node=$('active-filters');node.replaceChildren();
    function chip(label,action){
      const b=document.createElement('button');b.type='button';b.className='arc-chip';b.textContent=label+' ×';
      b.addEventListener('click',action);node.append(b);
    }
    const g=C.GRADE_LEVELS.find(x=>x.id===grade);
    if(grade!=='all')chip('🎓 '+tr(g.ne,g.en),()=>{grade='all';page=1;syncURL();selectFilters();renderCards()});
    if(age!=='all'){const ab=C.AGE_BANDS.find(x=>x.id===age);chip('🧒 '+tr(ab.ne,ab.en),()=>{age='all';saveAge('all');page=1;syncURL();selectFilters();renderCards()})}
    if(theme!=='all'){const tt=C.THEME_LIST.find(x=>x.id===theme);chip(tt.icon+' '+tr(tt.ne,tt.en),()=>{theme='all';saveTheme('all');page=1;syncURL();selectFilters();renderCards()})}
    if(subject!=='all')chip(labels[subject][2]+' '+tr(labels[subject][0],labels[subject][1]),()=>{subject='all';page=1;syncURL();selectFilters();renderCards()});
    if(searchText)chip('🔎 '+searchText,()=>{searchText='';$('search-games').value='';page=1;syncURL();renderCards()});
    if(!node.children.length){const span=document.createElement('span');span.className='arc-filter-default';span.textContent=tr('🎮 सबै खेल','🎮 Games');node.append(span)}
    $('clear-filters').hidden=grade==='all'&&age==='all'&&theme==='all'&&subject==='all'&&!searchText&&sort==='level';
  }
  function renderPagination(data){
    const nav=$('game-pagination');nav.replaceChildren();
    if(data.total<=1)return;
    function add(label,target,disabled=false,selected=false){
      const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;
      b.className='arc-page-button'+(selected?' active':'');
      b.setAttribute('aria-label',tr('पृष्ठ ','Page ')+target);
      if(selected)b.setAttribute('aria-current','page');
      b.addEventListener('click',()=>{if(disabled)return;page=target;syncURL();renderCards();$('stage-chooser').scrollIntoView({block:'start',behavior:'instant'})});
      nav.append(b);
    }
    add(tr('← अघिल्लो','← Previous'),data.page-1,data.page===1);
    for(let i=1;i<=data.total;i++)add(String(i),i,false,i===data.page);
    add(tr('अर्को →','Next →'),data.page+1,data.page===data.total);
  }
  function renderCards(){
    const host=$('game-cards');host.replaceChildren();
    const results=C.filter(B.STAGES,{subject,grade,age,theme,q:searchText,sort},won,A.typeFor,labels);
    const data=C.paginate(results,page);page=data.page;
    const gradeInfo=C.GRADE_LEVELS.find(g=>g.id===grade);
    $('catalog-title').textContent=grade==='all'?tr('शैक्षिक खेलहरू','Educational Games'):
      tr(gradeInfo.ne+' का खेलहरू',gradeInfo.en+' Grade Educational Games');
    $('result-count').textContent=data.count+' '+tr('खेल · पृष्ठ '+data.page+' / '+data.total,'games · page '+data.page+' of '+data.total);
    renderActiveFilters();
    // The "Play" button follows the active filters: it only offers games that match them.
    const branch=subject==='all'?'english':subject;
    const journey=results.filter(s=>s.subject===branch&&!s.standalone).sort((a,b)=>a.level-b.level);
    const next=journey.find(s=>!won(s)&&unlocked(s))||journey[journey.length-1];
    const playButton=$('start-first-level');
    if(next){
      playButton.disabled=false;
      playButton.textContent=tr('▶ '+labels[branch][0]+' लेभल '+next.level+' खेल्नुहोस्',
        '▶ Play '+labels[branch][1]+' Level '+next.level);
      playButton.onclick=()=>start(next);
    }else{
      playButton.disabled=true;
      playButton.textContent=tr('यो Filter मा खेल छैन','No games match these filters');
      playButton.onclick=null;
    }
    if(data.count===0){
      const note=document.createElement('div');note.className='arc-no-results';
      note.textContent=tr('यो Filter मा खेल भेटिएन। अर्को विषय वा कक्षा छान्नुहोस्।','No matching games. Try a different subject or grade.');
      host.append(note);
    }
    const stages=data.items;
    stages.forEach((stage,i)=>{
      const mode=A.typeFor(stage),colors=artColors[mode],open=unlocked(stage),win=won(stage);
      const b=document.createElement('button');b.type='button';
      b.className='arc-game-card arc-theme-'+stage.theme;
      const themeInfo=C.THEME_LIST.find(t=>t.id===stage.theme)||{ne:'',en:'',icon:''};
      // Every stage is a playable demo; completed progress still unlocks in sequence.
      b.disabled=false;
      b.setAttribute('aria-label',tr(stage.nameNe,stage.nameEn)+' '+(open?'':'Practice demo'));
      const image=document.createElement('div');
      image.className='arc-art arc-'+colors;
      const preview=document.createElement('img');
      preview.className='arc-preview-img';
      preview.src=window.BalArcadeArt.uri(mode,stage);
      preview.alt=tr(gameNames[mode][0],gameNames[mode][1])+' — original illustrated game preview';
      preview.loading=i<8?'eager':'lazy';
      preview.decoding='async';
      image.append(preview);
      const tint=document.createElement('div');tint.className='arc-theme-tint';tint.setAttribute('aria-hidden','true');
      const icon=document.createElement('span');icon.className='arc-theme-icon';icon.setAttribute('aria-hidden','true');icon.textContent=themeInfo.icon;
      image.append(tint,icon);
      const themeChip=document.createElement('span');themeChip.className='arc-theme-chip';
      themeChip.textContent=themeInfo.icon+' '+tr(themeInfo.ne,themeInfo.en);
      if(win){const stamp=document.createElement('div');stamp.className='arc-art-badge';stamp.textContent='🏆 '+tr('WIN','WON');image.append(stamp)}
      if(!open){const shade=document.createElement('div');shade.className='arc-lock-screen';shade.textContent='🎮';shade.setAttribute('aria-hidden','true');image.append(shade)}
      const info=document.createElement('div');info.className='arc-card-info';
      const level=document.createElement('div');level.className='arc-card-meta';
      level.textContent=stage.standalone?'🎁 '+tr('बोनस खेल','Bonus game'):labels[stage.subject][2]+' '+tr(labels[stage.subject][0],labels[stage.subject][1])+
        ' · Level '+stage.level;
      const title=document.createElement('h3');title.textContent=tr(stage.nameNe,stage.nameEn);
      const method=document.createElement('p');method.textContent=tr(gameNames[mode][0],gameNames[mode][1])+
        ' · '+(stage.minAge===4?'4–6':stage.minAge===7?'7–9':'10–12')+'+';
      const levels=document.createElement('p');levels.className='arc-card-levels';
      levels.textContent='⭐ '+P.levelsWon(scores(),stage)+' / '+P.LEVELS+' '+tr('लेभल','levels');
      const footer=document.createElement('div');footer.className='arc-card-bottom';
      footer.textContent=win?'🏆 '+tr('फेरि खेल्नुहोस्','Replay'):open?'▶ '+tr('खेल सुरु गर्नुहोस्','Play game'):'▶ '+tr('अभ्यास खेल्नुहोस्','Play demo');
      info.append(level,themeChip,title,method,levels,footer);b.append(image,info);
      b.addEventListener('click',()=>start(stage));host.append(b);
    });
    renderPagination(data);
  }
  function start(stage,L=1){
    if(!stage)return;
    stop();current=stage;
    // Internal level 1–10 of this game; a level that is not playable yet falls back to level 1.
    levelNo=P.levelPlayable(scores(),B.STAGES,stage,L)?L:1;
    const play=levelStage(stage,levelNo);
    // A direct link to a stage opens a working game, not just its picture card.
    const direct=new URLSearchParams(window.location.search);
    direct.set('play',stage.id);
    if(levelNo>1)direct.set('level',String(levelNo));else direct.delete('level');
    if(window.history?.replaceState)window.history.replaceState(null,'',window.location.pathname+'?'+direct.toString());
    $('stage-chooser').hidden=true;$('end').hidden=true;$('play').hidden=false;
    $('stage-name').textContent=stage.icon+' '+tr(stage.nameNe,stage.nameEn);
    const mode=A.typeFor(stage);
    $('playing-number').textContent='Level '+levelNo+' / 10';
    renderLevels();
    $('playing-type').textContent=tr(gameNames[mode][0],gameNames[mode][1]);
    $('stage-instruction').textContent=!unlocked(stage)
      ?tr('🔒 यो खेल खेल्न मिल्छ र नतिजा सुरक्षित हुन्छ। अर्को खेल खोल्न अघिल्लो खेलको Level 10 जित्नुहोस् वा ८०% अंक ल्याउनुहोस्।',
        '🔒 You can play this game and its result is saved. To unlock the next game, win Level 10 of the previous game or score 80% on it.')
      :tr('🎮 खेल सुरु! बटन, अक्षर वा दिशा प्रयोग गरी लक्ष्य पूरा गर्नुहोस्।',
        '🎮 Real interactive play — use buttons, typing or movement controls to win.');
    cleanGame=A.createGame(play,$('arcade-board'),result=>end(stage,result),lang);
    window.scrollTo({top:0,behavior:'instant'});
  }
  /* Ten buttons for the internal levels; a level opens when the previous one is won. */
  function renderLevels(){
    const box=$('level-picker');if(!box||!current)return;
    box.replaceChildren();
    for(let L=1;L<=10;L++){
      const open=P.levelPlayable(scores(),B.STAGES,current,L),done=levelWon(current,L),active=L===levelNo;
      const b=document.createElement('button');b.type='button';
      b.className='arc-level-btn'+(done?' is-won':'')+(active?' is-current':'');
      b.disabled=!open;
      b.textContent=(done?'⭐ ':open?'':'🔒 ')+L;
      const grade=window.BalGameKit.LEVEL_GRADES[L-1];
      const sub=document.createElement('small');sub.className='arc-level-grade';sub.textContent=tr(grade.ne,grade.en);
      b.append(sub);
      b.setAttribute('aria-label',tr('लेभल '+L,'Level '+L)+(done?tr(' — जितियो',' — completed'):open?'':tr(' — बन्द',' — locked')));
      b.setAttribute('aria-pressed',active?'true':'false');
      b.addEventListener('click',()=>start(current,L));
      box.append(b);
    }
  }
  function end(stage,result){
    if(current!==stage)return;
    stop();
    record(levelStage(stage,levelNo),result);
    $('play').hidden=true;$('end').hidden=false;
    $('end-badge').textContent=result.win?'🏆':'💪';
    celebrate(Boolean(result.win));
    $('end-title').textContent=result.win?tr('वाह! जित्नुभयो! 🎉','You won! 🎉'):
      tr('राम्रो प्रयास! फेरि खेलौँ।','Good try! Play again.');
    $('end-score').textContent=tr('तपाईंको अंक: ','Your score: ')+result.score+'/'+result.max+
      (result.win?tr(' · नतिजा सुरक्षित भयो।',' · Result saved.'):
       tr(' · फेरि खेल्दा जित्न सक्नुहुन्छ।',' · Replay to win this level.'));
    $('play-again').textContent=tr('↻ फेरि खेलौँ','↻ Retry');
    $('choose-again').textContent=tr('सबै खेल हेर्नुहोस्','View all games');
    const nextGame=B.STAGES.find(s=>s.subject===stage.subject&&s.level===stage.level+1);
    const nextLevel=levelNo<10?levelNo+1:0;
    const b=$('next-stage'),now=scores();
    if(result.win&&nextLevel&&P.levelPlayable(now,B.STAGES,stage,nextLevel)){
      b.hidden=false;b.textContent=tr('अर्को लेभल '+nextLevel+' →','Next Level '+nextLevel+' →');b.onclick=()=>start(stage,nextLevel);
    }else if(result.win&&nextGame&&P.stageUnlocked(now,B.STAGES,nextGame)){
      b.hidden=false;b.textContent=tr('अर्को खेल →','Next game →');b.onclick=()=>start(nextGame,1);
    }else b.hidden=true;
    updateHeader();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function back(){
    stop();current=null;$('play').hidden=true;$('end').hidden=true;$('stage-chooser').hidden=false;
    syncURL();updateHeader();selectFilters();renderCards();
    window.scrollTo({top:0,behavior:'instant'});
  }
  $('game-lang').addEventListener('change',e=>{
    lang=e.target.value==='en'?'en':'ne';
    try{localStorage.setItem('bal-sansar-language',lang)}catch{}
    updateHeader();selectFilters();renderCards();
    if(!$('play').hidden&&current)start(current,levelNo);
  });
  $('game-sort').addEventListener('change',e=>{sort=e.target.value;page=1;syncURL();renderCards()});
  $('search-games').addEventListener('input',e=>{searchText=e.target.value.slice(0,70);page=1;syncURL();renderCards()});
  $('clear-filters').addEventListener('click',clearAll);
  window.addEventListener('popstate',()=>{const p=new URLSearchParams(window.location.search);
    subject=validSubjects.has(p.get('subject'))?p.get('subject'):'all';
    grade=validGrades.has(p.get('grade'))?p.get('grade'):'all';
    sort=['level','az','won'].includes(p.get('sort'))?p.get('sort'):'level';
    searchText=(p.get('q')||'').slice(0,70);page=Math.max(1,Number(p.get('page'))||1);
    $('search-games').value=searchText;updateHeader();selectFilters();renderCards();
  });
  $('back-games').addEventListener('click',back);
  $('choose-again').addEventListener('click',back);
  $('play-again').addEventListener('click',()=>{if(current)start(current,levelNo)});
  window.addEventListener('pagehide',stop);
  $('search-games').value=searchText;
  updateHeader();selectFilters();renderCards();
  const directlyRequested=B.STAGES.find(s=>s.id===initialQuery.get('play'));
  if(directlyRequested)start(directlyRequested,Math.min(10,Math.max(1,Number(initialQuery.get('level'))||1)));
})();
