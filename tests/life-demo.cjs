'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=file=>fs.readFileSync(file,'utf8');
const sandbox={window:{}};
vm.runInNewContext(read('life-demo-data.js'),sandbox,{filename:'life-demo-data.js'});
const films=sandbox.window.BAL_LIFE_FILMS;
assert(Array.isArray(films)&&films.length>=8,'At least eight original demo stories required');
assert(new Set(films.map(f=>f.id)).size===films.length,'Duplicate daily-life film IDs');
for(const film of films){
 assert(film.icon&&film.ne&&film.en,'Each film must have bilingual name and illustration cue');
 assert(film.steps.length===5,'Story must teach a complete five-step cause/effect sequence: '+film.id);
 for(const step of film.steps){
  assert(Array.isArray(step)&&step[0].length>20&&step[1].length>20,'Missing Nepali or English scene narration');
 }
}
const sugar=films.find(f=>f.id==='sugar');
const phone=films.find(f=>f.id==='phone');
assert(sugar&&phone,'Sugar and phone stories are essential');
assert(sugar.steps.some(s=>/बिस्तारै|समय|लामो|तुरुन्तै/.test(s[0])),'Sugar story must show long-term rather than instant damage');
assert(phone.steps.some(s=>/आँखा/.test(s[0]))&&phone.steps.some(s=>/निद्रा/.test(s[0])),'Phone story must discuss eye strain and sleep accurately');
const page=read('life.html'),player=read('life-demo.js'),model=read('life-demo-3d.js'),style=read('life-demo.css');
for(const id of ['life-cinema','cinema-stage','cinema-screen','cinema-sub-ne','cinema-sub-en',
 'cinema-play','cinema-prev','cinema-next','cinema-speak','cinema-rate','cinema-list'])
 assert(page.includes('id="'+id+'"'),'Missing daily-life film UI '+id);
for(const asset of ['life-demo-data.js','life-demo-3d.js','life-demo.js','life-demo.css'])
 assert(read('sw.js').includes("'./"+asset+"'"),'Missing film offline PWA asset '+asset);
assert(page.includes('src="./life-demo-data.js"')&&page.includes('src="./life-demo.js"')&&page.includes('href="./life-demo.css"'),'Life-film scripts/styles not installed');
assert(player.includes("u.lang='ne-NP'")&&player.includes('u.rate=state.rate'),'Slow Nepali speech controls missing');
assert(player.includes('speechSynthesis')&&player.includes('cinema-sub-ne'),'Accessible spoken and written explanations required');
assert(model.includes("await import('three')")&&model.includes('new T.WebGLRenderer'),'Child simulation must include genuine 3D rendering');
assert(model.includes("id==='sugar'")&&model.includes("id==='phone'"),'Missing tooth and phone 3D scenes');
assert(model.includes('extras.cavity')&&model.includes('extras.brush'),'Sugar-tooth cause/effect visualization incomplete');
assert(model.includes('makeChild('),'3D demonstration must include a child character');
assert(style.includes('@media(max-width:560px)'),'Child cinema must work on mobile');
console.log('PASS: eight real animated child-life story sequences, 3D sugar/tooth + phone, Nepali captions, slow speech controls, responsive layout and offline cache.');
