'use strict';
(() => {
  const F=window.BalFamily,$=id=>document.getElementById(id);
  let lang='ne';
  try{lang=localStorage.getItem('bal-sansar-language')==='en'?'en':'ne'}catch{}
  const tr=(ne,en)=>lang==='en'?en:ne;
  function state(){const family=F.read();return {family,child:F.current(family)}}
  function updateAnswer(question,option){
    const {family,child}=state();if(!child)return;
    const date=F.dateKey(),id=question.id;
    child.homeworkAnswers??={};child.homeworkAnswers[date]??={};
    if(child.homeworkAnswers[date][id])return;
    const correct=option===question.answer;
    child.homeworkAnswers[date][id]={chosen:String(option),correct,at:new Date().toISOString()};
    if(correct){child.completed??={};child.completed[date]??=[];if(!child.completed[date].includes(id))child.completed[date].push(id)}
    F.save(family);
    render();
  }
  function render(){
    const {child}=state();
    document.documentElement.lang=lang;$('hw-lang').value=lang;
    $('hw-title').textContent=tr('📚 आजको गृहकार्य','📚 Today’s Homework');
    $('hw-desc').textContent=tr('अभिभावकले छानेको कक्षा, उमेर र विषयअनुसार दिनहुँ नयाँ अभ्यास प्रश्नहरू।',
      'Fresh daily practice based on the age, grade and subjects selected by a parent.');
    $('hw-subtitle').textContent=tr('अभ्यास प्रश्न','Practice Questions');
    $('hw-note').textContent=tr('यी मौलिक अभ्यास प्रश्न हुन्। कुनै विद्यालयको आधिकारिक वा वास्तविक किताबबाट प्रतिलिपि गरिएका होइनन्। उत्तर यही Browser मा सुरक्षित हुन्छन्।',
      'These are original exercises, not copied from any official school textbook. Answers stay in this browser.');
    $('reset-hw').textContent=tr('आजको उत्तर फेरि गर्ने','Restart today’s homework');
    $('hw-date').textContent='📅 '+F.dateKey();
    $('hw-questions').replaceChildren();
    if(!child){$('hw-name').textContent=tr('पहिले Parent Center मा बच्चा थप्नुहोस्','Add a child in Parent Center first');return}
    $('hw-name').textContent='👧 '+child.name+' · '+tr('कक्षा ','Grade ')+child.grade;
    const hw=F.homework(child),answers=child.homeworkAnswers?.[hw.date]||{};
    const correct=hw.tasks.filter(x=>answers[x.id]?.correct).length;
    const attempted=hw.tasks.filter(x=>Boolean(answers[x.id])).length;
    $('hw-status').textContent='✅ '+correct+'/'+hw.tasks.length+' · '+attempted+' '+tr('प्रयास','attempted');
    $('hw-book').textContent=hw.book?tr('अभिभावकले राखेको किताब: ','Book provided by parent: ')+hw.book+(hw.chapter?' · '+hw.chapter:''):'';
    const host=$('hw-questions');
    hw.tasks.forEach((task,i)=>{
      const card=document.createElement('article');card.className='hw-card';
      const title=document.createElement('strong');title.textContent=(i+1)+'. '+task.subject;
      const question=document.createElement('p');question.className='hw-prompt';question.textContent=(task.emoji||'📝')+' '+(lang==='en'?task.promptEn||task.description:task.promptNe||task.description);
      card.append(title,question);
      const existing=answers[task.id];
      if(Array.isArray(task.options)&&task.options.length){
        const opts=document.createElement('div');opts.className='hw-options';
        task.options.forEach(option=>{
          const btn=document.createElement('button');btn.type='button';btn.textContent=option;
          if(existing){
            btn.disabled=true;
            if(option===task.answer)btn.classList.add('right');
            else if(option===existing.chosen)btn.classList.add('wrong');
          }
          btn.addEventListener('click',()=>updateAnswer(task,option));
          opts.append(btn);
        });card.append(opts);
        const feedback=document.createElement('p');feedback.className='answer-feedback';feedback.setAttribute('role','status');
        if(existing){
          feedback.textContent=existing.correct?tr('🌟 राम्रो! सही उत्तर।','🌟 Correct, well done!'):
            tr('अभ्यास गरौँ। सही उत्तर: ','Practice again. Correct answer: ')+task.answer;
          const note=document.createElement('p');note.className='muted';
          note.textContent=lang==='en'?task.explanationEn:task.explanationNe;card.append(note);
        }
        card.append(feedback);
      }else{
        // Fallback for older saved homework tasks; parent can mark them done.
        const text=document.createElement('p');text.textContent=task.description||'';card.append(text);
      }
      host.append(card);
    });
    const finished=document.createElement('div');finished.className='hw-summary';
    finished.textContent=correct===hw.tasks.length?
       tr('🎉 सबै गृहकार्य सही भयो! स्याबास!','🎉 All homework answered correctly!'):
       tr('आजको प्रगति: ','Today’s progress: ')+correct+'/'+hw.tasks.length;
    host.append(finished);
  }
  $('hw-lang').addEventListener('change',e=>{
    lang=e.target.value==='en'?'en':'ne';
    try{localStorage.setItem('bal-sansar-language',lang)}catch{}
    render();
  });
  $('reset-hw').addEventListener('click',()=>{
    if(!confirm(tr('आजको अभ्यासको उत्तर हटाएर फेरि गर्ने?','Clear today’s answers and retry?')))return;
    const {family,child}=state();
    if(child){
      if(child.homeworkAnswers)delete child.homeworkAnswers[F.dateKey()];
      if(child.completed)delete child.completed[F.dateKey()];
      F.save(family);
    }
    render();
  });
  render();
})();
