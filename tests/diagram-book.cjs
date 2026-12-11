'use strict';
/* Diagram Book: every page JSON is complete and bilingual, every quiz is answerable, tree links point
   at real pages, the engine uses no HTML injection and no remote resources, and the service worker
   precaches the engine, styles and every page. Browser rendering is checked separately. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const DIR='data/diagram-book';
const files=fs.readdirSync(path.join(root,DIR)).filter(f=>f.endsWith('.json')).sort();
const ids=files.map(f=>f.replace(/\.json$/,''));
const pages={};
for(const f of files)pages[f.replace(/\.json$/,'')]=JSON.parse(read(path.join(DIR,f)));
const ROLES=new Set(['verb','ending','noun','helper']);

/* Every object that has an `en` key must also have a non-empty `ne` key (text is always bilingual). */
function checkBilingual(node,where){
  if(Array.isArray(node))return node.forEach((x,i)=>checkBilingual(x,where+'['+i+']'));
  if(node&&typeof node==='object'){
    if('en' in node){
      assert.equal(typeof node.en,'string',where+'.en must be text');
      assert.ok(node.en.trim(),where+'.en is empty');
      assert.ok(typeof node.ne==='string'&&node.ne.trim(),where+' has English text but no Nepali text');
    }
    for(const [k,v] of Object.entries(node))if(k!=='en'&&k!=='ne')checkBilingual(v,where+'.'+k);
  }
}

for(const id of ids){
  const p=pages[id];
  const where=id;
  assert.equal(p.id,id,where+': id must match the file name');
  checkBilingual(p,where);
  assert.ok(p.title&&p.title.en&&p.title.ne,where+': title needed');
  if(p.parent)assert.ok(ids.includes(p.parent),where+': parent "'+p.parent+'" is not a page');
  for(const [role,tag] of Object.entries(p.roleTags||{})){
    assert.ok(ROLES.has(role),where+': unknown role tag '+role);
    checkBilingual(tag,where+'.roleTags.'+role);
  }
  if(p.meaning)assert.ok(p.meaning.length>=1,where+': meaning list is empty');
  if(p.formula){
    assert.ok(p.formula.lines.length>=1,where+': formula has no lines');
    for(const line of p.formula.lines)for(const part of line.parts){
      assert.ok(typeof part.t==='string'&&part.t.length>0,where+': formula part has no text');
      if(part.role)assert.ok(ROLES.has(part.role),where+': unknown role '+part.role);
    }
  }
  if(p.diagram&&p.diagram.kind!=='tree'){
    assert.ok(p.diagram.steps.length>=2,where+': a diagram needs at least two steps');
    for(const s of p.diagram.steps){
      assert.ok(s.label&&s.sentence,where+': every step needs a label and a sentence');
    }
  }
  if(p.diagram&&p.diagram.kind==='tree'){
    for(const g of p.diagram.groups){
      assert.ok(g.nodes.length>0,where+': empty tree group');
      for(const n of g.nodes){
        if(n.page!==null)assert.ok(ids.includes(n.page),where+': tree node links to missing page "'+n.page+'"');
      }
    }
  }
  if(p.examples){
    assert.ok(p.examples.rows.length>=2,where+': examples need at least two rows');
    for(const r of p.examples.rows){
      assert.ok(r.parts.length>=1&&typeof r.ne==='string'&&r.ne.trim(),where+': example row needs parts and a Nepali translation');
      for(const part of r.parts)if(part.role)assert.ok(ROLES.has(part.role),where+': unknown role '+part.role);
    }
  }
  if(p.note)assert.ok(p.note.en&&p.note.ne,where+': note needs both languages');
  /* Quiz: at least two questions, each with unique options and one valid answer. */
  assert.ok(Array.isArray(p.quiz)&&p.quiz.length>=2&&p.quiz.length<=3,where+': quiz needs 2 or 3 questions');
  p.quiz.forEach((q,i)=>{
    const w=where+' quiz '+(i+1);
    assert.ok(q.q&&q.q.en&&q.q.ne,w+': question needs both languages');
    assert.ok(q.options.length>=2,w+': needs at least two options');
    assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,w+': answer index is out of range');
    const labels=q.options.map(o=>typeof o==='string'?o:o.en);
    assert.equal(new Set(labels).size,labels.length,w+': options must be different');
    const correct=labels[q.answer];
    assert.ok(correct,w+': correct option is empty');
    assert.ok(q.explain&&q.explain.en&&q.explain.ne,w+': explanation needs both languages');
  });
}
console.log('PASS: diagram-book content: '+ids.length+' pages, all bilingual, every quiz answerable, every tree link valid.');

/* Tree coverage: the first page of the all-tenses hub is the simple present, and all five pages are reachable. */
const hub=pages['tenses-all'];
const linked=new Set(hub.diagram.groups.flatMap(g=>g.nodes.map(n=>n.page)).filter(Boolean));
for(const id of ids)if(id!=='tenses-all')assert.ok(linked.has(id),id+' is not linked from the hub');
assert.ok(linked.has('simple-present'),'the hub must link to simple-present');
assert.ok(linked.has('grade1-noun')&&linked.has('grade2-verb')&&linked.has('grade3-singular-plural'),'hub must link to grades 1–3');
console.log('PASS: diagram-book navigation: hub links to simple present and grades 1–3; every tense is linked from the hub.');


/* Tense pages: each has a theme (present blue, past orange, future green) shown with a label, a formula,
   a 3-step diagram, at least 4 examples, a note, and 2–3 quiz questions. */
const TENSES=['simple-present','present-continuous','present-perfect','present-perfect-continuous','simple-past','past-continuous','past-perfect','past-perfect-continuous','simple-future','future-continuous','future-perfect','future-perfect-continuous'];
const THEME_OF={'simple-present':'present','present-continuous':'present','present-perfect':'present','present-perfect-continuous':'present','simple-past':'past','past-continuous':'past','past-perfect':'past','past-perfect-continuous':'past','simple-future':'future','future-continuous':'future','future-perfect':'future','future-perfect-continuous':'future'};
for(const id of TENSES){
  const p=pages[id];
  assert.ok(p,'missing tense page '+id);
  assert.equal(p.theme,THEME_OF[id],id+': theme must be '+THEME_OF[id]);
  assert.ok(p.themeLabel&&p.themeLabel.en&&p.themeLabel.ne,id+': theme needs a visible text label');
  assert.ok(p.formula&&p.formula.lines.length>=1,id+': formula missing');
  assert.ok(p.diagram&&p.diagram.steps.length===3,id+': needs exactly 3 diagram steps');
  assert.ok(p.examples.rows.length>=4,id+': needs at least 4 examples');
  assert.ok(p.note&&p.note.en&&p.note.ne,id+': note missing');
  assert.ok(p.quiz.length>=2&&p.quiz.length<=3,id+': quiz needs 2–3 questions');
  assert.ok(p.parent==='tenses-all',id+': parent must be the all-tenses hub');
}
const hubTense=pages['tenses-all'].diagram.groups.slice(0,3).flatMap(g=>g.nodes);
assert.equal(hubTense.length,12,'the hub must list all 12 tenses');
for(const n of hubTense)assert.ok(n.page&&TENSES.includes(n.page),'hub tense node has no page: '+n.label.en);
console.log('PASS: diagram-book tenses: all 12 pages have a labelled theme, formula, 3 steps, 4 examples, a note and a quiz; the hub links all 12.');

/* Entry points: Home and Games each have a card to the Diagram Book, 64px+ tall, labelled in EN and NE. */
for(const f of ['index.html','games.html']){
  const html=read(f);
  const m=html.match(/<a[^>]*href="\.\/diagram-book\.html"[^>]*>[\s\S]*?<\/a>/);
  assert.ok(m,f+' has no link to the Diagram Book');
  assert.ok(/min-height:\s*64px/.test(m[0]),f+': the Diagram Book card must be at least 64px tall');
  assert.ok(/Diagram Book/.test(m[0])&&/डायग्राम बुक/.test(m[0]),f+': card needs both the English and Nepali label');
}
console.log('PASS: diagram-book entry points: Home and Games each have a 64px+ card with EN and NE labels.');

/* The engine's allow-list must match the JSON pages exactly; otherwise a new page silently opens the hub. */
{
  const m=read('diagram-book.js').match(/const PAGES=\[([^\]]*)\];/);
  assert.ok(m,'the engine must declare PAGES');
  const listed=m[1].split(',').map(x=>x.trim().replace(/^'|'$/g,'')).sort();
  assert.deepEqual(listed,[...ids].sort(),'diagram-book.js PAGES must list exactly the JSON pages');
  console.log('PASS: diagram-book allow-list: the engine opens all '+ids.length+' JSON pages (no page falls back to the hub).');
}

/* Engine and page: no HTML injection, no remote resources, same-origin data only. */
const engineFiles=['diagram-book.js','diagram-book.html','diagram-book.css'];
const allText=[...engineFiles,...files.map(f=>path.join(DIR,f))].map(f=>[f,read(f)]);
for(const [f,src] of allText){
  // The SVG namespace identifier is not a network request, so it is ignored.
  const net=src.split('http://www.w3.org/2000/svg').join('');
  assert.ok(!/https?:\/\//i.test(net),f+' contains a remote URL');
  assert.ok(!/(src|href)\s*=\s*["']\/\//i.test(net),f+' contains a scheme-relative remote link');
  assert.ok(!/@import\s+url\(\s*['"]?\s*https?:/i.test(net),f+' imports remote CSS');
}
const engine=read('diagram-book.js');
for(const bad of ['innerHTML','outerHTML','insertAdjacentHTML','document.write','eval(','new Function','setTimeout("'])
  assert.ok(!engine.includes(bad),'diagram-book.js must not use '+bad);
assert.ok(engine.includes("fetch('./data/diagram-book/'"),'the engine must load pages from the same origin');
assert.ok(engine.includes('BalGameKit')&&engine.includes('kit.speak('),'the engine must reuse speak() from BalGameKit');
assert.ok(engine.includes("'bal-sansar-diagram-v1'"),'progress key is missing');
console.log('PASS: diagram-book engine: no HTML injection, no remote resources, reuses speak(), same-origin data only.');

/* Service worker: the engine, styles, game-kit and every page are precached. */
const sw=read('sw.js');
for(const f of ['./diagram-book.html','./diagram-book.js','./diagram-book.css','./game-kit.js','./practice.css',...files.map(f=>'./'+DIR+'/'+f)])
  assert.ok(sw.includes("'"+f+"'"),'service worker does not precache '+f);
assert.ok(/VERSION='nepali-bal-sansar-v\d+'/.test(sw),'cache version is missing');
console.log('PASS: diagram-book offline: engine, styles, game-kit and all '+files.length+' pages are in the service worker precache list.');
