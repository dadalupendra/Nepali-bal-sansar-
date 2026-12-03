'use strict';
const F=window.BalFamily,$=id=>document.getElementById(id);
let family=F.read(),unlocked=false,installPrompt=null;
function message(s,error=false){$('notice').textContent=s;$('notice').classList.toggle('error',error)}
function screen(){family=F.read();$('setup').hidden=!!family.verifier;$('unlock').hidden=!family.verifier||unlocked;$('dashboard').hidden=!unlocked;$('welcome').hidden=unlocked;if(unlocked)render()}
function selected(){return F.current(family)}
function childLabel(c){return c.name+' ('+c.grade+', '+c.age+')'}
function render(){
 $('child-tabs').replaceChildren();
 family.children.forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=childLabel(c);b.classList.toggle('active',c.id===family.active);b.addEventListener('click',()=>{family.active=c.id;F.save(family);render()});$('child-tabs').append(b)});
 const child=selected(),form=$('child-form');
 form.elements.id.value=child?.id||'';form.elements.name.value=child?.name||'';form.elements.age.value=child?.age||'';form.elements.grade.value=child?.grade||'';form.elements.school.value=child?.school||'';form.elements.subjects.value=child?.subjects||'Nepali, English, Math, Science';
 $('delete-child').disabled=!child;
 $('limits-form').hidden=!child;
 $('reset-today').disabled=!child;
 $('book-title').value=child?.book||'';$('book-chapter').value=child?.chapter||'';
 $('save-book').disabled=!child;$('new-homework').disabled=!child;
 if(child){
  $('limits-form').elements.minutes.value=child.limit||30;
  renderWeek(child);
  $('usage').textContent='Today: '+Math.floor(F.used(family,child)/60)+' / '+(child.limit||30)+' minutes';
 }else{$('week').replaceChildren();$('usage').textContent='Add a child profile to set time rules.'}
 renderHomework();
}
function renderWeek(child){
 $('week').replaceChildren();
 const week=child.week||F.defaultWeek();
 F.DAY.forEach((day,i)=>{
  const box=document.createElement('div');box.className='day';
  const title=document.createElement('strong');title.textContent=day;
  const row=document.createElement('div');row.className='times';
  for(const type of ['start','end']){
   const label=document.createElement('label');label.textContent=type==='start'?'From':'Until';
   const input=document.createElement('input');input.type='time';input.name=day+'-'+type;input.value=week[i]?.[type]||'08:00';input.required=true;
   label.append(input);row.append(label);
  }
  box.append(title,row);$('week').append(box);
 });
}
function renderHomework(){
 const host=$('homework');host.replaceChildren();const child=selected();if(!child){host.textContent='Add a child to see homework.';return}
 const hw=F.homework(child),head=document.createElement('h3');head.textContent='📅 '+hw.date+' · '+child.name+' · Grade '+child.grade;host.append(head);
 if(hw.book){const p=document.createElement('p');p.textContent='📖 Book: '+hw.book+(hw.chapter?' · '+hw.chapter:'')+' (parent-provided reference)';host.append(p)}
 const completed=child.completed?.[hw.date]||[];
 hw.tasks.forEach((task,i)=>{
  const box=document.createElement('div');box.className='homework-card';
  const label=document.createElement('label'),check=document.createElement('input'),strong=document.createElement('strong'),detail=document.createElement('p');
  check.type='checkbox';check.checked=completed.includes(task.id);
  strong.textContent=(i+1)+'. '+task.subject+' — '+task.title;detail.textContent=task.description;
  check.addEventListener('change',()=>{const set=new Set(child.completed?.[hw.date]||[]);if(check.checked)set.add(task.id);else set.delete(task.id);child.completed??={};child.completed[hw.date]=[...set];F.save(family);message('Homework progress saved on this device.')});
  label.append(check,strong);box.append(label,detail);
  // Child's actual quiz result is separate from manual homework completion.
  const submitted=child.homeworkAnswers?.[hw.date]?.[task.id];
  if(submitted){
    const result=document.createElement('p');result.className='muted';
    result.textContent=submitted.correct?'✅ Child answered correctly':'🟠 Child tried this question; encourage another attempt.';
    box.append(result);
  }
  if(task.answer!==undefined){
    const reveal=document.createElement('details'),heading=document.createElement('summary'),answer=document.createElement('p');
    heading.textContent='👀 Parent answer key';
    answer.textContent='Answer: '+task.answer+(task.explanationEn?' · '+task.explanationEn:'');
    reveal.append(heading,answer);box.append(reveal);
  }
  host.append(box);
 });
 const note=document.createElement('p');note.textContent='Practice tasks are original examples, not verified chapters from a school textbook.';host.append(note);
}
$('setup-form').addEventListener('submit',async e=>{
 e.preventDefault();const data=new FormData(e.currentTarget),pin=String(data.get('pin')),confirm=String(data.get('confirm'));
 if(pin!==confirm){message('PINs do not match.',true);return}
 try{family=F.blank();family.parent=String(data.get('parent')||'').trim();await F.setPin(family,pin);unlocked=true;message('Parent profile created locally. Add your first child.');screen()}catch(err){message(err.message||'Unable to create profile',true)}
});
$('unlock-form').addEventListener('submit',async e=>{e.preventDefault();const pin=String(new FormData(e.currentTarget).get('pin'));if(await F.checkPin(family,pin)){unlocked=true;e.currentTarget.reset();message('Parent settings unlocked.');screen()}else message('Incorrect PIN.',true)});
$('child-form').addEventListener('submit',e=>{
 e.preventDefault();const data=new FormData(e.currentTarget),name=String(data.get('name')||'').trim(),age=Number(data.get('age')),grade=String(data.get('grade'));
 if(!name||age<4||age>12||!grade){message('Name, age 4–12 and grade required.',true);return}
 let c=selected();if(!c||String(data.get('id'))!==c.id){c={id:crypto.randomUUID(),week:F.defaultWeek(),limit:30,completed:{}};family.children.push(c)}
 Object.assign(c,{name,age,grade,school:String(data.get('school')||'').trim(),subjects:String(data.get('subjects')||'').trim()||'Nepali, English, Math, Science'});
 family.active=c.id;F.save(family);message('Child profile saved. Opening the learning app…');window.location.assign('./index.html');
});
$('new-child').addEventListener('click',()=>{family.active=null;F.save(family);render();$('child-form').elements.name.focus()});
$('delete-child').addEventListener('click',()=>{const c=selected();if(!c||!confirm('Delete '+c.name+' and their saved homework?'))return;family.children=family.children.filter(x=>x.id!==c.id);family.active=family.children[0]?.id||null;for(const k of Object.keys(family.usage||{}))if(k.startsWith(c.id+'|'))delete family.usage[k];F.save(family);render();message('Child profile deleted.')});
$('limits-form').addEventListener('submit',e=>{
 e.preventDefault();const c=selected();if(!c)return;const data=new FormData(e.currentTarget),limit=Number(data.get('minutes'));
 if(!Number.isInteger(limit)||limit<1||limit>240){message('Daily minutes must be 1–240.',true);return}
 const week=F.DAY.map(day=>({start:String(data.get(day+'-start')),end:String(data.get(day+'-end'))}));
 if(week.some(d=>!Number.isFinite(F.minutes(d.start))||!Number.isFinite(F.minutes(d.end)))){message('Invalid weekday times.',true);return}
 c.limit=limit;c.week=week;F.save(family);message('Time rules saved.');render();
});
$('reset-today').addEventListener('click',()=>{const c=selected();if(!c)return;delete family.usage[c.id+'|'+F.dateKey()];F.save(family);render();message('Today’s usage reset.')});
$('save-book').addEventListener('click',()=>{const c=selected();if(!c)return;c.book=$('book-title').value.trim();c.chapter=$('book-chapter').value.trim();F.save(family);renderHomework();message('Book reference saved.')});
$('new-homework').addEventListener('click',()=>{renderHomework();message('Today’s homework ready. New tasks rotate by calendar date.')});
$('lock').addEventListener('click',()=>{unlocked=false;message('Parent Center locked.');screen()});
$('clear-all').addEventListener('click',()=>{if(!confirm('Permanently delete ALL locally saved family profiles and homework on this browser?'))return;localStorage.removeItem(F.KEY);unlocked=false;family=F.blank();screen();message('Local family data deleted.')});
$('language').addEventListener('click',()=>message('Parent settings currently show bilingual labels. Learning pages support Nepali and English.'));
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});
$('install').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('install').hidden=true});
$('install-note').textContent=/iPhone|iPad|iPod/i.test(navigator.userAgent)?'iOS: Safari → Share → Add to Home Screen.':'Android/PC: Browser menu → Install app (if offered).';
screen();

if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
