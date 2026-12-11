/* Diagram Book: one renderer for every grammar page. Each page is a JSON file in data/diagram-book/.
   Text is only ever set with textContent (never HTML). Quiz results are saved on this device under
   localStorage key 'bal-sansar-diagram-v1' (page id, best first-try score, total). No accounts, no tracking. */
(function(root){
'use strict';
const kit=root.BalGameKit;
const PAGES=['future-continuous','future-perfect','future-perfect-continuous','grade1-noun','grade2-verb','grade3-singular-plural','past-continuous','past-perfect','past-perfect-continuous','present-continuous','present-perfect','present-perfect-continuous','simple-future','simple-past','simple-present','tenses-all'];
const KEY='bal-sansar-diagram-v1';
const LANG_KEY='bal-sansar-language';
const UI={
  en:{home:'← 🏠 Home',switch:'नेपाली',meaning:'Meaning and use',formula:'Formula',diagram:'Diagram',tapHint:'Tap a step to see and hear the sentence.',
    examples:'Examples',sentence:'Sentence',use:'Use',note:'Note',quiz:'Quick quiz',right:'✓ Correct.',wrong:'Not quite. Look at the formula and try again.',
    resultTitle:'Result',result:(n,t)=>`${n} of ${t} right on the first try.`,saved:'Saved on this device.',retry:'Try the quiz again',
    coming:'Not written yet',open:'Open',back:'← Back to all tenses',error:'This page could not load. Check the link and try again.',
    legend:'🔵 Blue and bold = verb. 🔴 Red and underlined = ending.',tagVerb:'verb',tagEnding:'s / es',tagNoun:'noun',tagHelper:'helper verb'},
  ne:{home:'← 🏠 गृहपृष्ठ',switch:'English',meaning:'अर्थ र प्रयोग',formula:'सूत्र',diagram:'चित्र',tapHint:'वाक्य हेर्न र सुन्न चरणमा थिच्नुहोस्।',
    examples:'उदाहरण',sentence:'वाक्य',use:'प्रयोग',note:'टिप्पणी',quiz:'छोटो प्रश्नोत्तर',right:'✓ सही।',wrong:'अलि फरक छ। सूत्र हेरेर फेरि प्रयास गर्नुहोस्।',
    resultTitle:'नतिजा',result:(n,t)=>`${t} मध्ये ${n} वटा पहिलो प्रयासमै सही।`,saved:'यो उपकरणमा सुरक्षित भयो।',retry:'फेरि प्रश्नोत्तर गर्नुहोस्',
    coming:'अझै तयार छैन',open:'खोल्नुहोस्',back:'← सबै कालमा फर्कनुहोस्',error:'यो पृष्ठ खुलेन। लिंक जाँचेर फेरि प्रयास गर्नुहोस्।',
    legend:'🔵 नीलो र मोटो = क्रिया। 🔴 रातो र रेखांकित = अन्त्य।',tagVerb:'क्रिया',tagEnding:'s / es',tagNoun:'नाम शब्द',tagHelper:'सहायक क्रिया'}
};
const $=id=>document.getElementById(id);
const el=kit.el;
const state={lang:readLang(),id:null,page:null,quiz:[],activeStep:-1};
function readLang(){try{return localStorage.getItem(LANG_KEY)==='en'?'en':'ne'}catch{return 'ne'}}
function ui(key){return UI[state.lang][key]}
function tx(o){if(o==null)return '';if(typeof o==='string')return o;return o[state.lang]||o.en||''}
function freshQuiz(page){return page.quiz.map(()=>({done:false,wrong:0,lastWrong:-1}))}

/* ---- progress (first-try score per page; best is kept) ---- */
function saveResult(pageId,first,total){
  try{
    const raw=localStorage.getItem(KEY);
    const data=raw?JSON.parse(raw):{};
    const prev=data[pageId]||{best:0};
    data[pageId]={best:Math.max(Number(prev.best)||0,first),total,done:true,at:Date.now()};
    localStorage.setItem(KEY,JSON.stringify(data));
    return true;
  }catch{return false}
}

/* ---- formatting helpers ---- */
function roleTag(role){
  const custom=state.page&&state.page.roleTags&&state.page.roleTags[role];
  if(custom)return tx(custom);
  return role==='verb'?ui('tagVerb'):role==='ending'?ui('tagEnding'):role==='noun'?ui('tagNoun'):role==='helper'?ui('tagHelper'):'';
}
function partsNode(parts,withTag){
  const wrap=el('span','db-parts');
  for(const p of parts){
    if(!p.role){wrap.append(document.createTextNode(p.t));continue}
    const cls=p.role==='verb'?'db-verb':p.role==='ending'?'db-end':p.role==='helper'?'db-helper':'db-noun';
    wrap.append(el('span',cls,p.t));
    if(withTag)wrap.append(el('span','db-tag','('+roleTag(p.role)+')'));
  }
  return wrap;
}
function heading(tag,text,id){const h=el(tag,'',text);if(id)h.id=id;return h}
function box(cls,labelId){const s=el('section','db-box '+cls);if(labelId)s.setAttribute('aria-labelledby',labelId);return s}
function arrow(){
  const wrap=el('span','db-arrow');
  wrap.setAttribute('aria-hidden','true');
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','24');svg.setAttribute('height','24');
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d','M12 3 L12 19 M6 13 L12 19 L18 13');
  path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2.5');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
  svg.append(path);wrap.append(svg);
  return wrap;
}

/* ---- sections ---- */
function headBlock(p){
  const head=box('db-head','db-title');
  if(p.parent){
    const back=el('button','db-back',ui('back'));back.type='button';
    back.addEventListener('click',()=>open(p.parent,true));
    head.append(back);
  }
  if(p.themeLabel)head.append(el('span','db-chip',tx(p.themeLabel)));
  head.append(heading('h1',tx(p.title),'db-title'),el('p','db-intro',tx(p.intro)));
  return head;
}
function meaningBox(p){
  const b=box('db-half','db-meaning-h');
  b.append(heading('h2',ui('meaning'),'db-meaning-h'));
  const ul=el('ul','db-list');
  for(const m of p.meaning||[])ul.append(el('li','',tx(m)));
  b.append(ul);
  return b;
}
function formulaBox(p){
  const f=p.formula;
  const b=box('db-half db-formula','db-formula-h');
  b.append(heading('h2',ui('formula'),'db-formula-h'));
  if(f&&f.title&&f.title.en)b.append(el('p','db-sub',tx(f.title)));
  for(const line of (f&&f.lines)||[]){
    const row=el('div','db-line');
    if(line.label)row.append(el('div','db-line-label',tx(line.label)));
    row.append(partsNode(line.parts,true));
    b.append(row);
  }
  if(f&&f.note)b.append(el('p','db-sub',tx(f.note)));
  return b;
}
function diagramBox(p){
  const d=p.diagram;
  if(!d)return null;
  const b=box('db-diagram','db-diagram-h');
  b.append(heading('h2',tx(d.title)||ui('diagram'),'db-diagram-h'));
  if(d.kind==='tree'){
    const grid=el('div','db-groups');
    for(const g of d.groups){
      const gb=el('div','db-group db-group-'+(g.theme||'basics'));
      gb.append(el('h3','',tx(g.name)));
      for(const n of g.nodes){
        if(n.page){
          const btn=el('button','db-node');btn.type='button';
          btn.append(el('span','db-node-title',tx(n.label)),el('span','db-node-go',ui('open')+' →'));
          btn.addEventListener('click',()=>open(n.page,true));
          gb.append(btn);
        }else{
          const off=el('div','db-node-soon');
          off.append(el('span','db-node-title',tx(n.label)),el('span','db-node-go',ui('coming')));
          gb.append(off);
        }
      }
      grid.append(gb);
    }
    b.append(grid);
    return b;
  }
  const list=el('div','db-steps');
  d.steps.forEach((s,i)=>{
    if(i>0)list.append(arrow());
    const btn=el('button','db-step');btn.type='button';
    btn.setAttribute('aria-pressed',String(state.activeStep===i));
    if(state.activeStep===i)btn.classList.add('db-active');
    btn.append(el('span','db-step-num',String(i+1)),el('span','db-step-title',tx(s.label)));
    btn.addEventListener('click',()=>showStep(i));
    list.append(btn);
  });
  b.append(list,el('p','db-hint',ui('tapHint')));
  const cap=el('p','db-caption');cap.id='db-caption';cap.setAttribute('aria-live','polite');
  if(state.activeStep>=0)cap.textContent=tx(d.steps[state.activeStep].sentence);
  b.append(cap);
  return b;
}
function showStep(i){
  const s=state.page.diagram.steps[i];
  state.activeStep=i;
  document.querySelectorAll('.db-step').forEach((btn,k)=>{
    btn.classList.toggle('db-active',k===i);
    btn.setAttribute('aria-pressed',String(k===i));
  });
  const cap=$('db-caption');if(cap)cap.textContent=tx(s.sentence);
  kit.speak(tx(s.sentence),state.lang);
}
function examplesBox(p){
  const b=box('db-examples','db-examples-h');
  b.append(heading('h2',ui('examples'),'db-examples-h'));
  const wrap=el('div','db-table-wrap');
  const table=el('table','db-table');
  const head=el('tr');
  head.append(el('th','',ui('sentence')),el('th','',ui('use')));
  const thead=document.createElement('thead');thead.append(head);table.append(thead);
  const body=el('tbody');
  for(const r of p.examples.rows){
    const tr=el('tr');
    const td=el('td');
    td.append(partsNode(r.parts,false));
    if(state.lang==='ne'&&r.ne)td.append(el('div','db-trans',r.ne));
    tr.append(td,el('td','',tx(r.use)));
    body.append(tr);
  }
  table.append(body);
  wrap.append(table);
  b.append(wrap,el('p','db-legend',ui('legend')));
  return b;
}
function noteBox(p){
  const n=el('section','db-note');
  n.setAttribute('aria-label',ui('note'));
  n.append(el('h2','',ui('note')),el('p','',tx(p.note)));
  return n;
}
function quizBox(p){
  const b=box('db-quiz','db-quiz-h');
  b.id='db-quiz';
  b.append(heading('h2',ui('quiz'),'db-quiz-h'));
  p.quiz.forEach((q,i)=>{
    const st=state.quiz[i];
    const qb=el('div','db-q');
    qb.append(el('p','db-q-text',(i+1)+'. '+tx(q.q)));
    const opts=el('div','db-opts');
    q.options.forEach((o,j)=>{
      const btn=el('button','db-opt');btn.type='button';
      let mark='';
      if(st.done&&j===q.answer)mark='✓ ';
      else if(!st.done&&st.lastWrong===j)mark='✗ ';
      btn.append(el('span','db-mark',mark),el('span','',typeof o==='string'?o:tx(o)));
      if(st.done&&j===q.answer)btn.classList.add('db-right');
      if(!st.done&&st.lastWrong===j)btn.classList.add('db-wrong');
      btn.disabled=st.done;
      btn.addEventListener('click',()=>answer(i,j));
      opts.append(btn);
    });
    qb.append(opts);
    let feedback='';
    if(st.done)feedback=ui('right')+' '+tx(q.explain);
    else if(st.lastWrong>=0)feedback=ui('wrong');
    qb.append(el('p','db-feedback',feedback));
    b.append(qb);
  });
  if(state.quiz.length&&state.quiz.every(s=>s.done)){
    const first=state.quiz.filter(s=>s.wrong===0).length;
    const total=state.quiz.length;
    const saved=saveResult(state.id,first,total);
    b.append(el('p','db-result',ui('resultTitle')+': '+ui('result')(first,total)+' '+(saved?ui('saved'):'')));
    const again=el('button','db-button',ui('retry'));again.type='button';
    again.addEventListener('click',()=>{state.quiz=freshQuiz(state.page);render()});
    b.append(again);
  }
  return b;
}
function answer(i,j){
  const st=state.quiz[i];
  const q=state.page.quiz[i];
  if(st.done)return;
  if(j===q.answer){st.done=true;st.lastWrong=-1}
  else{st.wrong++;st.lastWrong=j}
  const old=$('db-quiz');
  if(old)old.replaceWith(quizBox(state.page));
  else render();
}

/* ---- page ---- */
function render(){
  const main=$('db-main');
  const p=state.page;
  if(!p)return;
  document.documentElement.lang=state.lang;
  document.title=tx(p.title)+' | Diagram Book';
  main.className='db-main'+(p.theme?' db-theme-'+p.theme:'');
  const parts=[headBlock(p)];
  if(p.meaning||p.formula){
    const two=document.createElement('div');
    two.className='db-two';
    if(p.meaning)two.append(meaningBox(p));
    if(p.formula)two.append(formulaBox(p));
    parts.push(two);
  }
  const dia=diagramBox(p);if(dia)parts.push(dia);
  if(p.examples)parts.push(examplesBox(p));
  if(p.note)parts.push(noteBox(p));
  parts.push(quizBox(p));
  main.replaceChildren(...parts);
  const hb=$('db-lang');if(hb)hb.textContent=ui('switch');
  const home=$('db-home');if(home)home.textContent=ui('home');
}
async function open(id,push){
  if(!PAGES.includes(id))id='tenses-all';
  const main=$('db-main');
  try{
    const res=await fetch('./data/diagram-book/'+id+'.json');
    if(!res.ok)throw new Error('HTTP '+res.status);
    const page=await res.json();
    if(!page||page.id!==id||!Array.isArray(page.quiz)||!page.quiz.length)throw new Error('bad page');
    state.id=id;state.page=page;state.quiz=freshQuiz(page);state.activeStep=-1;
    if(push)history.pushState({page:id},'','?page='+encodeURIComponent(id));
    render();
  }catch(err){
    state.page=null;
    main.replaceChildren(el('p','db-error',UI[state.lang].error));
  }
}
function setLanguage(next){
  state.lang=next;
  try{localStorage.setItem(LANG_KEY,next)}catch{}
  render();
}

window.addEventListener('popstate',()=>{open(pageFromUrl(),false)});
function pageFromUrl(){return new URL(location.href).searchParams.get('page')||'tenses-all'}
const langBtn=$('db-lang');
if(langBtn)langBtn.addEventListener('click',()=>setLanguage(state.lang==='ne'?'en':'ne'));
document.documentElement.lang=state.lang;
const switchLabel=$('db-lang');if(switchLabel)switchLabel.textContent=ui('switch');
open(pageFromUrl(),false);

root.DiagramBook={PAGES,open,setLanguage,saveResult,KEY};
})(window);
