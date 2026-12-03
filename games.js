'use strict';
(() => {
  const B=window.BalPractice,F=window.BalFamily,$=id=>document.getElementById(id);
  const KEY='bal-sansar-game-results-v1';
  const family=F.read(),child=F.current(family);
  const age=Math.max(4,Math.min(12,Number(child?.age)||6));
  let lang='ne',filter='all',stage=null,questions=[],index=0,correct=0,answered=false;
  try{lang=localStorage.getItem('bal-sansar-language')==='en'?'en':'ne'}catch{}
  const tr=(ne,en)=>lang==='en'?en:ne;
  const readProgress=()=>{try{const data=JSON.parse(localStorage.getItem(KEY)||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{}}catch{return{}}};
  const profileKey=child?.id||'local';
  const completed=()=>readProgress()[profileKey]||{};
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
    t('game-desc','English, नेपाली, गणित, विज्ञान, दैनिक जीवन र तर्कका ६० चरण। प्रत्येक चरणमा ८ प्रश्न छन्।','60 challenge stages in English, Nepali, Math, Science, Daily Life and Logic. Each has eight questions.');
    t('game-subhead','६ विषय × १० चरण','6 subjects × 10 stages');
    t('choose-title','खेल छान्नुहोस्','Choose a game');
    t('choose-note','उमेरअनुसार चरणहरू फरक छन्। घरमै अभ्यास गर्न मिल्ने मौलिक प्रश्नहरू हुन्।','Stages are grouped by recommended ages; all questions are original practice.');
    t('game-source','यी विद्यालयका वास्तविक किताबका प्रश्नहरू होइनन्। ६० चरण र अभ्यास प्रश्नका विभिन्न रूपहरू हुन्; ६० फरक Game Engines होइनन्।','These are not verified school textbook questions. The 60 challenges are stages with varied practice, not 60 unrelated game engines.');
    $('child-name').textContent='👦 '+(child?.name||tr('बालबालिका','Learner'))+' · '+age;
    $('stage-count').textContent='🏅 '+Object.keys(completed()).length+' / 60 '+tr('चरण पूरा','stages completed');
    const available=B.SUBJECTS.reduce((count,subject)=>count+B.bank(subject,12).length,0);
    $('bank-count').textContent='📚 '+available.toLocaleString()+' '+tr('बनाउन सकिने अभ्यास प्रश्न','generated practice questions');
    $('back-games').textContent=tr('← सबै खेल','← All games');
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
      if(saved){const star=document.createElement('span');star.className='p-stamp';star.textContent='⭐ '+saved.best+'/8 '+tr('सबैभन्दा राम्रो','personal best');btn.append(star)}
      if(item.minAge>age){const hint=document.createElement('span');hint.textContent=tr('ठूला बालबालिकाका लागि','For older learners');btn.append(hint)}
      btn.addEventListener('click',()=>start(item));host.append(btn);
    }
  }
  function start(item){
    stage=item;questions=B.stageQuestions(item,age,F.dateKey());
    if(!questions.length){$('game-feedback').textContent=tr('यो अभ्यास उपलब्ध छैन।','No questions available.');return}
    index=0;correct=0;answered=false;
    $('stage-chooser').hidden=true;$('end').hidden=true;$('play').hidden=false;
    $('stage-name').textContent=item.icon+' '+tr(item.nameNe,item.nameEn);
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
    for(const option of item.options){
      const b=document.createElement('button');b.type='button';b.textContent=option;
      b.addEventListener('click',()=>choose(b,option));
      host.append(b);
    }
    $('game-next').disabled=true;
  }
  function choose(button,option){
    if(answered)return;
    answered=true;
    const item=questions[index],ok=option===item.answer;
    if(ok)correct++;
    for(const b of $('game-choices').querySelectorAll('button')){
      b.disabled=true;
      if(b.textContent===item.answer)b.classList.add('right');
      else if(b===button)b.classList.add('wrong');
    }
    $('game-feedback').textContent=ok?tr('🌟 सही उत्तर! स्याबास!','🌟 Correct! Well done!'):tr('सही उत्तर: ','Correct answer: ')+item.answer;
    $('game-explanation').hidden=false;$('game-explanation').textContent=tr(item.explanationNe,item.explanationEn);
    $('game-next').disabled=false;
    $('game-next').textContent=index===questions.length-1?tr('नतिजा हेर्नुहोस्','See result'):tr('अर्को प्रश्न →','Next question →');
  }
  function next(){
    if(!answered)return;
    index++;
    if(index<questions.length){renderQuestion();return}
    saveGame();$('play').hidden=true;$('end').hidden=false;
    $('end-title').textContent=tr('🎉 चरण पूरा भयो!','🎉 Stage complete!');
    $('end-score').textContent=tr('सही उत्तर: ','Correct answers: ')+correct+'/'+questions.length+
       (correct===questions.length?tr(' ⭐ उत्कृष्ट!',' ⭐ Perfect!'):tr(' फेरि अभ्यास गरौँ।',' Keep practicing.'));
    $('play-again').textContent=tr('फेरि खेलौँ','Play again');
    $('choose-again').textContent=tr('अर्को खेल','Choose another');
    renderHeader();
  }
  function back(){
    $('play').hidden=true;$('end').hidden=true;$('stage-chooser').hidden=false;renderHeader();renderStageCards();
  }
  $('game-lang').addEventListener('change',e=>{
    lang=e.target.value==='en'?'en':'ne';
    try{localStorage.setItem('bal-sansar-language',lang)}catch{}
    renderHeader();renderFilters();renderStageCards();
    if(!$('play').hidden)renderQuestion();
  });
  $('game-next').addEventListener('click',next);
  $('back-games').addEventListener('click',back);
  $('choose-again').addEventListener('click',back);
  $('play-again').addEventListener('click',()=>start(stage));
  renderHeader();renderFilters();renderStageCards();
})();
