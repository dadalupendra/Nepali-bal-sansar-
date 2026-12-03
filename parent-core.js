/* Local-only family controls. Not server authentication or OS parental control. */
(function(root){
'use strict';
const KEY='bal-sansar-family-v1';
const DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const defaultWeek=()=>DAY.map(()=>({start:'08:00',end:'20:00'}));
const blank=()=>({version:1,verifier:null,salt:null,parent:'',children:[],active:null,usage:{}});
function read(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');return x&&x.version===1&&Array.isArray(x.children)?x:blank()}catch{return blank()}}
function save(x){localStorage.setItem(KEY,JSON.stringify(x))}
function minutes(s){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s||''))return NaN;const [h,m]=s.split(':').map(Number);return h*60+m}
function allowed(profile,now=new Date(),used=0){
 if(!profile)return {ok:false,reason:'no-child'};
 const day=(profile.week||defaultWeek())[now.getDay()]||{start:'00:00',end:'00:00'};
 const current=now.getHours()*60+now.getMinutes(),a=minutes(day.start),b=minutes(day.end);
 if(!Number.isFinite(a)||!Number.isFinite(b)||current<a||current>=b)return {ok:false,reason:'outside-hours'};
 if(used>=Number(profile.limit||30)*60)return {ok:false,reason:'daily-limit'};
 return {ok:true,reason:'allowed'};
}
function current(x){return x.children.find(c=>c.id===x.active)||null}
function used(x,child,day=dateKey()){return Math.max(0,Number(x.usage?.[child?.id+'|'+day])||0)}
function addUsage(x,child,seconds,day=dateKey()){const key=child.id+'|'+day;x.usage??={};x.usage[key]=Math.max(0,used(x,child,day)+Math.min(60,Math.max(0,seconds)));save(x)}
async function hash(pin,salt){const encoder=new TextEncoder();const key=await crypto.subtle.importKey('raw',encoder.encode(pin),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),iterations:120000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits)).map(x=>x.toString(16).padStart(2,'0')).join('')}
async function setPin(x,pin){if(!/^\d{6,12}$/.test(pin))throw Error('Use 6–12 digits');const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));x.salt=salt;x.verifier=await hash(pin,salt);save(x)}
async function checkPin(x,pin){if(!x.salt||!x.verifier)return false;const actual=await hash(pin,x.salt);return actual===x.verifier}
function homework(profile,date=dateKey()){
 // Use the expanded original practice bank when loaded; keep offline legacy fallback.
 if(root.BalPractice && typeof root.BalPractice.dayHomework==='function'){
   const count=Number(profile.age)<=6?4:Number(profile.age)<=9?6:8;
   const tasks=root.BalPractice.dayHomework(profile,date,count).map(q=>({
     ...q,title:q.subject+' · '+(q.emoji||'📝'),
     description:q.promptEn+' / '+q.promptNe
   }));
   if(tasks.length)return {date,grade:profile.grade,book:profile.book||'',chapter:profile.chapter||'',tasks};
 }
 const subjects=(profile.subjects||'Nepali,English,Math,Science').split(',').map(s=>s.trim()).filter(Boolean).slice(0,12);
 if(!subjects.length)subjects.push('Nepali','English','Math');
 const d=Number(date.replace(/-/g,''))||1;
 const grade=profile.grade||'1',age=Number(profile.age)||6;
 const count=age<=6?3:age<=9?4:5;
 const templates={
  nepali:[['अक्षर','अ, आ, इ, ई लेखेर पढ्नुहोस्।'],['शब्द','घर, किताब, पानी शब्द लेखेर अर्थ भन्नुहोस्।'],['वाक्य','आफ्नो परिवारबारे ३ वाक्य लेख्नुहोस्।'],['पठन','नेपालीमा एउटा सानो कथा पढ्नुहोस् र २ कुरा भन्नुहोस्।']],
  english:[['Alphabet','Write A–Z and say five words.'],['Words','Write five words about your home and explain them.'],['Reading','Read a short English story and name its characters.'],['Sentences','Write three sentences about your day.']],
  math:[['Addition','Solve: 4 + 3, 7 + 5, 9 + 6.'],['Subtraction','Solve: 12 − 5, 16 − 7, 20 − 8.'],['Counting','Count 20 household objects and group them in fives.'],['Shapes','Draw a circle, triangle, square and rectangle.']],
  science:[['Plants','Observe a plant and draw its leaves.'],['Water','Name three ways your family saves water.'],['Body','Draw and label five body parts.'],['Weather','Observe today’s weather and describe it.']],
  social:[['Community','Name three people who help your community.'],['Safety','Explain two safe road-crossing rules.'],['Kindness','Write two ways to help a friend.']]
 };
 function kind(s){const t=s.toLowerCase();if(/nepal|नेपाली/.test(t))return 'nepali';if(/english|अंग्रेज/.test(t))return 'english';if(/math|गणित/.test(t))return 'math';if(/science|विज्ञान|environment/.test(t))return 'science';return 'social'}
 const result=[];
 for(let i=0;i<count;i++){const subject=subjects[(d+i)%subjects.length],bank=templates[kind(subject)],task=bank[(d+Math.floor(d/7)+i)%bank.length];result.push({subject,title:task[0],description:task[1],id:date+'-'+i})}
 return {date,grade,book:profile.book||'',chapter:profile.chapter||'',tasks:result};
}
root.BalFamily={KEY,DAY,dateKey,defaultWeek,blank,read,save,minutes,allowed,current,used,addUsage,setPin,checkPin,homework};
})(window);
