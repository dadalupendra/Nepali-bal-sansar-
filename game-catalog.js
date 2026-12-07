/* Local catalogue utilities; grades are suggested levels, not official curriculum alignment. */
(function(root){
'use strict';
const GRADE_LEVELS=[
{id:'all',ne:'सबै कक्षा',en:'All grades',min:1,max:10},
{id:'pre-k',ne:'पूर्व-KG',en:'Pre-K',min:1,max:2},
{id:'kg',ne:'KG',en:'K',min:1,max:3},
{id:'1',ne:'कक्षा १',en:'1st',min:1,max:4},
{id:'2',ne:'कक्षा २',en:'2nd',min:1,max:5},
{id:'3',ne:'कक्षा ३',en:'3rd',min:1,max:6},
{id:'4',ne:'कक्षा ४',en:'4th',min:1,max:8},
{id:'5',ne:'कक्षा ५',en:'5th',min:2,max:9},
{id:'6',ne:'कक्षा ६',en:'6th',min:3,max:10},
{id:'7',ne:'कक्षा ७',en:'7th',min:4,max:10},
{id:'8',ne:'कक्षा ८',en:'8th',min:5,max:10}
];
const PAGE_SIZE=12;
const hasGrade=(level,grade)=>{const g=GRADE_LEVELS.find(x=>x.id===grade)||GRADE_LEVELS[0];return level>=g.min&&level<=g.max};
/* Age bands match the stage minAge values (4, 7, 10); 'all' turns the age filter off. */
const AGE_BANDS=[
 {id:'all',ne:'सबै उमेर',en:'All ages',min:0},
 {id:'4-6',ne:'४–६ वर्ष',en:'Ages 4–6',min:4},
 {id:'7-9',ne:'७–९ वर्ष',en:'Ages 7–9',min:7},
 {id:'10-12',ne:'१०–१२ वर्ष',en:'Ages 10–12',min:10}
];
const ageMatches=(stage,age)=>{const band=AGE_BANDS.find(b=>b.id===age);return !band||band.id==='all'||Number(stage.minAge)===band.min};
/* Theme tags (stage.theme is set in practice-bank.js). 'all' turns the theme filter off. */
const THEME_LIST=[
 {id:'all',ne:'सबै थीम',en:'All themes',icon:''},
 {id:'dino',ne:'डायनासोर',en:'Dinosaurs',icon:'🦖'},
 {id:'treasure',ne:'खजाना',en:'Treasure',icon:'💎'},
 {id:'food',ne:'खाना',en:'Cooking',icon:'🍳'},
 {id:'space',ne:'अन्तरिक्ष',en:'Space',icon:'🚀'},
 {id:'jungle',ne:'जङ्गल',en:'Jungle',icon:'🌳'},
 {id:'himal',ne:'हिमाल',en:'Himalaya',icon:'🏔️'}
];
const themeMatches=(stage,theme)=>{const known=THEME_LIST.some(t=>t.id!=='all'&&t.id===theme);return !known||stage.theme===theme};
function filter(stages,{subject='all',grade='all',age='all',theme='all',q='',sort='level'}={},won=()=>false,mode=()=>'',labels={}){
 const query=String(q).toLocaleLowerCase().trim();
 let out=stages.filter(s=>{
   if(subject!=='all'&&s.subject!==subject)return false;
   if(!hasGrade(s.level,grade))return false;
   if(!ageMatches(s,age))return false;
   if(!themeMatches(s,theme))return false;
   if(!query)return true;
   const name=(labels[s.subject]||[]).join(' ');
   return [s.nameEn,s.nameNe,s.id,s.subject,name,mode(s)].join(' ').toLocaleLowerCase().includes(query);
 });
 if(sort==='won')out.sort((a,b)=>Number(won(a))-Number(won(b))||a.level-b.level);
 else if(sort==='az')out.sort((a,b)=>a.nameEn.localeCompare(b.nameEn));
 else out.sort((a,b)=>a.level-b.level||a.category-b.category);
 return out;
}
function paginate(items,requested=1,size=PAGE_SIZE){
 const total=Math.max(1,Math.ceil(items.length/size)),requestedPage=Number(requested);
 const page=Number.isInteger(requestedPage)?Math.min(total,Math.max(1,requestedPage)):1;
 return {items:items.slice((page-1)*size,page*size),page,total,count:items.length};
}
function params({grade='all',subject='all',q='',sort='level',page=1}={}){
 const p=new URLSearchParams();
 if(grade!=='all')p.set('grade',grade);
 if(subject!=='all')p.set('subject',subject);
 if(q)p.set('q',q);
 if(sort!=='level')p.set('sort',sort);
 if(Number(page)>1)p.set('page',String(page));
 return p.toString();
}
root.BalCatalog={GRADE_LEVELS,AGE_BANDS,ageMatches,THEME_LIST,themeMatches,PAGE_SIZE,hasGrade,filter,paginate,params};
})(window);
