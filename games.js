'use strict';
(() => {
  const B=window.BalPractice,F=window.BalFamily,$=id=>document.getElementById(id);
  const KEY='bal-sansar-game-results-v1';
  const family=F.read(),child=F.current(family);
  const age=Math.max(4,Math.min(12,Number(child?.age)||6));
  let lang='ne',filter='all',stage=null,questions=[],index=0,correct=0,answered=false,mode='choice',timeLeft=0,clock=null;
  try{lang=localStorage.getItem('bal-sansar-language')==='en'?'en':'ne'}catch{}
  const tr=(ne,en)=>lang==='en'?en:ne;
  const readProgress=()=>{try{const data=JSON.parse(localStorage.getItem(KEY)||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{}}catch{return{}}};
  const profileKey=child?.id||'local';
  const completed=()=>readProgress()[profileKey]||{};
  const WIN_SCORE=6;
  function isWon(item){return Number(completed()[item.id]?.best||0)>=WIN_SCORE}
  function unlocked(item){return item.level===1||isWon(B.STAGES.find(s=>s.subject===item.subject&&s.level===item.level-1))}
  function stopClock(){if(clock!==null){clearInterval(clock);clock=null}}
  function modeFor(item){return item.level%3===0?'timed':item.level%3===2?'typing':'choice'}
  function updateModeLabel(){
    $('game-mode').textContent=mode==='timed'?tr('⏱️ समयसँगै खेल','⏱️ Speed challenge'):mode==='typing'?tr('⌨️ उत्तर लेख्ने खेल','⌨️ Type the answer'):tr('🎯 सही उत्तर छान्ने खेल','🎯 Pick the answer');
    $('game-timer').hidden=mode!=='timed';
  }
  const saveGame=()=>{
    try{
      const data=readProgress(),progress=data[profileKey]||{};
      const old=progress[stage.id]||{};
      progress[stage.id]={best:Math.max(correct,old.best||0),played:(old.played||0)+1,date:F.dateKey()};
      data[profileKey]=progress;localStorage.setItem(KEY,JSON.stringify(data));
    }catch{}
  };
  function t(id,ne,en){$(id).textContent=tr(ne,en)}
  function renderHeader(){
    document.documentElement.lang=lang;$('game-lang').value=lang;
    t('game-title','🎮 ६० सिकाइ खेल','🎮 60 Learning Games');
    t('game-desc','६ विषयका ६० शैक्षिक चरण। ८ मध्ये कम्तीमा ६ सही उत्तर दिएपछि अर्को चरण खुल्छ।','60 educational stages across six subjects. Get 6 of 8 correct to unlock the next level.');
    t('game-subhead','६ विषय × १० चरण','6 subjects × 10 stages');
    t('choose-title','खेल छान्नुहोस्','Choose a game');
    t('choose-note','हरेक विषयको पहिलो चरण खुला छ। जितेपछि अर्को चरण खुल्छ। छान्ने, लेख्ने र समयसँग खेल्ने तरिका छन्।','First stage in each subject is open. Win to unlock the next. Tap, type or race the clock.');
    t('game-source','यी विद्यालयका वास्तविक किताबका प्रश्नहरू होइनन्। ६० चरण र अभ्यास प्रश्नका विभिन्न रूपहरू हुन्; ६० फरक Game Engines होइनन्।','These are not verified school textbook questions. The 60 challenges are stages with varied practice, not 60 unrelated game engines.');
    $('child-name').textContent='👦 '+(child?.name||tr('बालबालिका','Learner'))+' · '+age;
    $('stage-count').textContent='🏅 '+B.STAGES.filter(isWon).length+' / 60 '+tr('चरण जितियो','stages won');
    const available=B.SUBJECTS.reduce((count,subject)=>count+B.bank(subject,12).length,0);
    $('bank-count').textContent='📚 '+available.toLocaleString()+' '+tr('बनाउन सकिने अभ्यास प्रश्न','generated practice questions');
    $('back-games').textContent=tr('← सबै खेल','← All games');
    $('win-rule').textContent=tr('६/८ सही उत्तर = जित','6/8 correct answers = win');
    $('game-next').textContent=tr('अर्को प्रश्न →','Next question →');
  }
  function renderFilters(){
    const area=$('game-tabs');area.replaceChildren();
    const categories=[
      {id:'all',ne:'सबै ६०',en:'All 60',icon:'🌈'},
      {id:'english',ne:'अंग्रेजी',en:'English',icon:'🔤'},
      {id:'nepali',ne:'नेपाली',en:'Nepali',icon:'🇳🇵'},
      {id:'math',ne:'गणित',en:'Math',icon:'🔢'},
      {id:'science',ne:'विज्ञान',en:'Science',icon:'🌱'},
      {id:'life',ne:'जीवन सीप',en:'Daily Life',icon:'💛'},
      {id:'logic',ne:'तर्क',en:'Logic',icon:'🧩'}
    ];
    categories.forEach(cat=>{
      const btn=document.createElement('button');btn.type='button';btn.textContent=cat.icon+' '+tr(cat.ne,cat.en);
      btn.classList.toggle('active',cat.id===filter);btn.setAttribute('aria-pressed',String(cat.id===filter));
      btn.addEventListener('click',()=>{filter=cat.id;renderFilters();renderStageCards()});
      area.append(btn);
    });
  }
  function renderStageCards(){
    const host=$('game-cards');host.replaceChildren();
    for(const item of B.STAGES.filter(s=>filter==='all'||s.subject===filter)){
      const btn=document.createElement('button');btn.type='button';btn.className='p-game';
      const icon=document.createElement('span');icon.className='p-game-icon';icon.textContent=item.icon;
      const title=document.createElement('strong');title.textContent=item.level+'. '+tr(item.nameNe,item.nameEn);
      const detail=document.createElement('span');
      detail.textContent=tr('८ प्रश्न · सिफारिस उमेर ','8 questions · Recommended age ')+(item.minAge===4?'4–6':item.minAge===7?'7–9':'10–12');
      const saved=completed()[item.id];
      btn.append(icon,title,detail);
      const open=unlocked(item);btn.disabled=!open;
      if(!open){const lock=document.createElement('span');lock.className='p-stamp';lock.textContent=tr('🔒 अघिल्लो चरण जित्नुहोस्','🔒 Win previous stage');btn.append(lock)}
      if(saved){const star=document.createElement('span');star.className='p-stamp';star.textContent='⭐ '+saved.best+'/8 '+(isWon(item)?tr('🏆 जितियो','🏆 Won'):tr('फेरि प्रयास','Try again'));btn.append(star)}
      if(item.minAge>age){const hint=document.createElement('span');hint.textContent=tr('ठूला बालबालिकाका लागि','For older learners');btn.append(hint)}
      btn.addEventListener('click',()=>start(item));host.append(btn);
    }
  }
  function start(item){
    if(!unlocked(item))return;
    stopClock();stage=item;mode=modeFor(item);questions=B.stageQuestions(item,age,F.dateKey());
    if(!questions.length){$('game-feedback').textContent=tr('यो अभ्यास उपलब्ध छैन।','No questions available.');return}
    index=0;correct=0;answered=false;
    $('stage-chooser').hidden=true;$('end').hidden=true;$('play').hidden=false;
    $('stage-name').textContent=item.icon+' '+tr(item.nameNe,item.nameEn);
    updateModeLabel();
    if(mode==='timed'){
      timeLeft=100;$('game-timer').textContent='⏱️ '+timeLeft+'s';
      clock=setInterval(()=>{if($('play').hidden)return;timeLeft--;$('game-timer').textContent='⏱️ '+timeLeft+'s';if(timeLeft<=0){stopClock();finish()}},1000);
    }
    renderQuestion();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function renderQuestion(){
    const item=questions[index];answered=false;
    $('game-counter').textContent=(index+1)+' / '+questions.length;
    $('game-progress').style.width=Math.round(index/questions.length*100)+'%';
    $('game-question').textContent=item.emoji+' '+tr(item.promptNe,item.promptEn);
    $('game-feedback').textContent='';$('game-explanation').hidden=true;$('game-explanation').textContent='';
    const host=$('game-choices');host.replaceChildren();
    if(mode==='typing' && (['math','logic'].includes(item.subject)||/^[A-Za-z ]{1,20}$/.test(item.answer))){
      const form=document.createElement('form');form.className='p-type-form';
      const label=document.createElement('label');label.textContent=tr('उत्तर यहाँ लेख्नुहोस्','Type your answer');
      const input=document.createElement('input');input.required=true;input.autocomplete='off';
      input.setAttribute('aria-label',tr('तपाईंको उत्तर','Your answer'));
      input.type=['math','logic'].includes(item.subject)?'number':'text';
      input.inputMode=['math','logic'].includes(item.subject)?'numeric':'text';
      const submit=document.createElement('button');submit.type='submit';submit.className='p-primary';
      submit.textContent=tr('उत्तर जाँच्नुहोस्','Check answer');
      label.append(input);form.append(label,submit);
      form.addEventListener('submit',event=>{
        event.preventDefault();if(answered)return;
        const attempt=input.value.trim();if(!attempt)return;
        const ok=attempt.toLocaleLowerCase()===item.answer.toLocaleLowerCase();
        recordAnswer(ok);input.disabled=true;submit.disabled=true;
      });
      host.append(form);
    }else{
      for(const option of item.options){
        const b=document.createElement('button');b.type='button';b.textContent=option;
        b.addEventListener('click',()=>choose(b,option));host.append(b);
      }
    }
    $('game-next').disabled=true;
  }
  function recordAnswer(ok){
    if(answered)return;
    answered=true;const item=questions[index];
    if(ok)correct++;
    $('game-feedback').textContent=ok?tr('🌟 सही! +१ अंक','🌟 Correct! +1 point'):tr('सही उत्तर: ','Correct answer: ')+item.answer;
    $('game-explanation').hidden=false;$('game-explanation').textContent=tr(item.explanationNe,item.explanationEn);
    $('game-next').disabled=false;
    $('game-next').textContent=index===questions.length-1?tr('नतिजा हेर्नुहोस्','See result'):tr('अर्को प्रश्न →','Next question →');
  }
  function choose(button,option){
    if(answered)return;
    const item=questions[index],ok=option===item.answer;
    for(const b of $('game-choices').querySelectorAll('button')){
      b.disabled=true;
      if(b.textContent===item.answer)b.classList.add('right');
      else if(b===button)b.classList.add('wrong');
    }
    recordAnswer(ok);
  }
  function finish(){
    stopClock();saveGame();$('play').hidden=true;$('end').hidden=false;
    const won=correct>=WIN_SCORE;
    $('end-title').textContent=won?tr('🏆 जित्नुभयो! अर्को चरण खुल्यो!','🏆 You won! Next stage unlocked!'):tr('💪 फेरि खेलौँ, जित्न सकिन्छ!','💪 Try again to win!');
    $('end-score').textContent=tr('सही उत्तर: ','Correct answers: ')+correct+'/'+questions.length+' · '+tr('जित्न ६ सही चाहिन्छ।','6 correct answers needed to win.');
    $('play-again').textContent=tr('फेरि खेलौँ','Play again');$('choose-again').textContent=tr('सबै खेल','All games');
    const nextStage=B.STAGES.find(s=>s.subject===stage.subject&&s.level===stage.level+1);
    const nextButton=$('next-stage');nextButton.hidden=!(won&&nextStage);
    if(won&&nextStage){nextButton.textContent=tr('अर्को चरण '+nextStage.level+' →','Next level '+nextStage.level+' →');nextButton.onclick=()=>start(nextStage)}
    renderHeader();
  }
  function next(){
    if(!answered)return;index++;
    if(index<questions.length){renderQuestion();return}
    finish();
  }
  function back(){
    stopClock();
    $('play').hidden=true;$('end').hidden=true;$('stage-chooser').hidden=false;renderHeader();renderStageCards();
  }
  $('game-lang').addEventListener('change',e=>{
    lang=e.target.value==='en'?'en':'ne';
    try{localStorage.setItem('bal-sansar-language',lang)}catch{}
    renderHeader();renderFilters();renderStageCards();
    if(!$('play').hidden){updateModeLabel();if(!answered)renderQuestion();}
  });
  $('game-next').addEventListener('click',next);
  $('back-games').addEventListener('click',back);
  $('choose-again').addEventListener('click',back);
  $('play-again').addEventListener('click',()=>start(stage));
  renderHeader();renderFilters();renderStageCards();
})();
