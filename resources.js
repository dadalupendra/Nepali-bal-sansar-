/* Learning resources: lesson plans, printable worksheets and home activities.
   Everything is generated on this device from practice-bank.js and the short lists below.
   No network requests, no child answers are stored or sent. Visible text is Nepali + English. */
(function(){
'use strict';
const P=window.BalPractice;
const $=id=>document.getElementById(id);

const AGE={KG:5,'1':6,'2':7,'3':8,'4':9,'5':10,'6':11,'7':12,'8':13};
const SUBJECTS={
 nepali:{ne:'नेपाली',en:'Nepali',topic:'अक्षर, मात्रा र शब्द · Letters, matras and words'},
 english:{ne:'English',en:'English',topic:'Words, meaning and reading · शब्द र अर्थ'},
 math:{ne:'गणित',en:'Math',topic:'Counting, addition and subtraction · गन्ती, जोड र घटाउ'},
 science:{ne:'विज्ञान',en:'Science',topic:'Observing plants, water and weather · निरीक्षण'},
 life:{ne:'दैनिक जीवन',en:'Daily Life',topic:'Healthy daily habits · स्वस्थ दैनिक बानी'},
 logic:{ne:'तर्क र कोडिङ',en:'Logic & Coding',topic:'Patterns and step-by-step instructions · ढाँचा र क्रम'}
};
const KINDS={
 lesson:{icon:'📘',ne:'पाठ योजना',en:'Lesson Plan'},
 worksheet:{icon:'📝',ne:'अभ्यासपत्र',en:'Worksheet'},
 activity:{icon:'✂️',ne:'घरेलु गतिविधि',en:'Home Activity'}
};
/* Activities use household items. Anything that needs cutting, fire, water near electricity or
   climbing says "adult supervision" in both languages. */
const ACTIVITIES={
 nepali:[
  {ne:'घरका लेबल खोज्ने',en:'Find the letters at home',materials:'घरका बोतल, डब्बा वा किताबका शीर्षक',steps:['चिनेका अक्षर खोज्नुहोस् र ठूलो स्वरमा भन्नुहोस्।','हरेक अक्षरबाट सुरु हुने एउटा शब्द भन्नुहोस्।'],safety:''},
  {ne:'मात्रा रेल',en:'Matra train',materials:'कार्ड वा कागजका सानो टुक्रा, पेन्सिल',steps:['व्यञ्जनको कार्ड राख्नुहोस्।','मात्राको कार्ड जोडेर शब्द बनाउनुहोस् (जस्तै: क + ा = का)।','बनेको शब्द पढ्नुहोस्।'],safety:''}
 ],
 english:[
  {ne:'चित्र शब्द खोज',en:'Picture word hunt',materials:'घरका ५ वस्तु',steps:['पाँच वस्तु खोज्नुहोस्।','हरेकको अंग्रेजी नाम भन्नुहोस्। जस्तै: cup, book, spoon।','सबै शब्द एउटा कागजमा लेख्नुहोस्।'],safety:''},
  {ne:'ताली र शब्दांश',en:'Clap the syllables',materials:'कुनै पनि शब्दको सूची',steps:['शब्द भनेर हरेक शब्दांशमा ताली बजाउनुहोस्।','ताली कति पटक भयो, त्यो गन्नुहोस्।'],safety:''}
 ],
 math:[
  {ne:'सिमी गन्ती जार',en:'Counting beans into jars',materials:'२० वटा सिमी वा सानो वस्तु, २ वटा कचौरा',steps:['२० वटा सिमी गन्नुहोस्।','५-५ का समूह बनाएर राख्नुहोस्।','कति समूह बन्यो? जम्मा कति छ?'],safety:'सानो वस्तु बच्चाले मुखमा नहालून्।'},
  {ne:'पसल खेल',en:'Pretend shop',materials:'सानो सिक्का वा कागजका नोट',steps:['एउटा सामानको मूल्य तोक्नुहोस्।','ठ्याक्कै पुग्ने गरी पैसा मिलाउनुहोस्।','बाँकी पैसा कति? भन्नुहोस्।'],safety:''}
 ],
 science:[
  {ne:'पातको निरीक्षण',en:'Leaf observation',materials:'झरेको पात, कागज, रङ',steps:['झरेको पात हेर्नुहोस् (रूख नच्यातौँ)।','रङ, आकार र किनारा चित्र बनाउनुहोस्।','यसको रङ र आकार कस्तो छ? भन्नुहोस्।'],safety:''},
  {ne:'पानीमा डुब्ने वा तैरने',en:'Float or sink?',materials:'पानी भएको बाल्टिन, साना वस्तु',steps:['अनुमान गर्नुहोस्: डुब्छ कि तैरिन्छ?','वस्तु पानीमा राखेर हेर्नुहोस्।','अनुमान ठिक थियो कि थिएन, भन्नुहोस्।'],safety:'अभिभावकको उपस्थितिमा मात्र गर्नुहोस्।'}
 ],
 life:[
  {ne:'२० सेकेन्ड हात धुने',en:'Handwashing for 20 seconds',materials:'साबुन, पानी, घडी वा गन्ने तरिका',steps:['साबुनले हात मिचेर धुनुहोस्।','२० सेकेन्ड गन्नुहोस् वा गीत गाउनुहोस्।','पानीले राम्ररी पखाल्नुहोस्।'],safety:''},
  {ne:'कपडा क्रमबद्ध गर्ने',en:'Sort the clothes',materials:'सफा कपडा',steps:['रङअनुसार छुट्टाछुट्टै थुप्रो लगाउनुहोस्।','हरेक थुप्रोमा कति छन्, गन्नुहोस्।','आफ्नो कपडा आफैँ मिलाउनुहोस्।'],safety:''}
 ],
 logic:[
  {ne:'ताली र खुट्टा ढाँचा',en:'Clap and stomp pattern',materials:'कुनै खाली ठाउँ',steps:['ताली, ताली, खुट्टा; ताली, ताली, खुट्टा दोहोर्याउनुहोस्।','ढाँचा ठिक छ कि छैन, जाँच्नुहोस्।','आफैँले नयाँ ढाँचा बनाउनुहोस्।'],safety:''},
  {ne:'रोबोट बाटो',en:'Robot path',materials:'कोठामा सजिलै खोज्न मिल्ने वस्तु',steps:['रोबोट (खेलौना वा आफू) लाई ४ चरणको निर्देशन दिनुहोस्: अगाडि १, दायाँ मोड, अगाडि २।','रोबोट कहाँ पुग्यो, भन्नुहोस्।','निर्देशन फेर्नुहोस्, फेरि परीक्षा गर्नुहोस्।'],safety:''}
 ]
};

let kind='lesson';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n};
const pick=(list,n)=>{const copy=[...list],out=[];while(copy.length&&out.length<n){out.push(copy.splice(Math.floor(Math.random()*copy.length),1)[0])}return out};
function context(){
 const grade=$('res-grade').value,subject=$('res-subject').value;
 return {grade,subject,age:AGE[grade]||6,info:SUBJECTS[subject]||SUBJECTS.life};
}
function questionBlock(q,i){
 const box=el('div','res-q');
 box.append(el('p','res-q-text',(i+1)+'. '+q.promptEn+' / '+q.promptNe));
 const list=el('ol','res-options');
 (q.options||[]).forEach(o=>list.append(el('li','',o)));
 box.append(list);
 return box;
}
function answerKey(items){
 const d=el('details','res-key'),s=el('summary','',"उत्तर कुञ्जी / Answer key");
 const ol=el('ol');
 items.forEach(q=>{const li=el('li','',q.answer);ol.append(li)});
 d.append(s,ol);
 return d;
}
function renderLesson(c,host){
 host.append(el('h3','',c.info.ne+' · '+c.info.en+' · Grade '+c.grade+' ('+c.info.topic+')'));
 host.append(el('p','','उद्देश्य: यो पाठपछि बालबालिकाले '+c.info.topic+' मा आधारित प्रश्न आफैँ भन्न सक्नेछन्।'));
 host.append(el('p','','Objective: after this lesson, the child can explain and answer questions on '+c.info.topic+'.'));
 const steps=[
  ['५ मिनेट','तातो-तयारी (Warm-up): एउटा परिचित उदाहरण भन्नुहोस्।'],
  ['१० मिनेट','सिकाइ (Teach): एउटा मात्र नयाँ कुरा देखाउनुहोस्, धेरै नमिलाउनुहोस्।'],
  ['१० मिनेट','अभ्यास (Practice): तलका प्रश्न मौखिक रूपमा सोध्नुहोस्।'],
  ['५ मिनेट','जाँच (Check): २ प्रश्न सोधेर बच्चाको उत्तर हेर्नुहोस्।'],
  ['२ मिनेट','समीक्षा (Reflect): आज के सिक्यो, बच्चालाई भन्न लगाउनुहोस्।']
];
 const ol=el('ol','res-steps');
 steps.forEach(([t,txt])=>ol.append(el('li','',t+' — '+txt)));
 host.append(ol);
 const items=pick(P.bank(c.subject,c.age),3);
 host.append(el('h4','','अभ्यास प्रश्न / Practice questions'));
 items.forEach((q,i)=>host.append(questionBlock(q,i)));
 host.append(answerKey(items));
}
function renderWorksheet(c,host){
 host.append(el('h3','',c.info.ne+' · '+c.info.en+' · Grade '+c.grade+' · '+c.info.topic));
 host.append(el('p','','नाम: ____________ मिति: ____________ · Name: ____________ Date: ____________'));
 const items=pick(P.bank(c.subject,c.age),10);
 items.forEach((q,i)=>host.append(questionBlock(q,i)));
 host.append(answerKey(items));
}
function renderActivity(c,host){
 host.append(el('h3','',c.info.ne+' · '+c.info.en+' · घरेलु गतिविधि / Home activity'));
 const list=ACTIVITIES[c.subject]||ACTIVITIES.life;
 pick(list,2).forEach(a=>{
  const card=el('div','res-card');
  card.append(el('h4','',a.ne+' · '+a.en));
  card.append(el('p','','सामग्री / Materials: '+a.materials));
  const ol=el('ol');a.steps.forEach(s=>ol.append(el('li','',s)));
  card.append(ol);
  if(a.safety)card.append(el('p','res-safety','⚠️ '+a.safety));
  host.append(card);
 });
}
function generate(){
 const c=context(),host=$('res-result');
 host.replaceChildren();
 const k=KINDS[kind];
 $('resource-heading').textContent=k.icon+' '+k.en+' · '+k.ne;
 if(kind==='lesson')renderLesson(c,host);
 else if(kind==='worksheet')renderWorksheet(c,host);
 else renderActivity(c,host);
}
document.querySelectorAll('[data-kind]').forEach(btn=>{
 btn.addEventListener('click',()=>{
  kind=btn.getAttribute('data-kind');
  generate();
  $('resource-tool').scrollIntoView({behavior:'smooth',block:'start'});
 });
});
$('res-generate').addEventListener('click',generate);
$('res-grade').addEventListener('change',generate);
$('res-subject').addEventListener('change',generate);
$('res-print').addEventListener('click',()=>window.print());
generate();
})();
