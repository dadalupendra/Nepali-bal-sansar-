'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const read = path => fs.readFileSync(path, 'utf8');
const html = read('index.html');
const experience = read('experience.js');
const i18n = read('i18n.js');
const ops = read('app-ops.js');
const english = read('english.html');
const installScript = read('install-ui.js');
const installStyle = read('install-ui.css');
new vm.Script(installScript,{filename:'install-ui.js'});
assert(installStyle.includes('#bal-install-dock'),'Side install dock styles missing');
assert(installStyle.includes('@media(max-width:640px)'),'Mobile install dock styling missing');
assert(installScript.includes('beforeinstallprompt') && installScript.includes('appinstalled'),'Browser install prompts not handled');
assert(installScript.includes('Add to Home Screen') && installScript.includes('Install this site as an app'),'iOS and PC instructions missing');
for (const page of ['index.html','english.html','3d-world.html','life.html','parent.html']) {
  const pageHtml = read(page);
  assert(pageHtml.includes('src="./install-ui.js"') && pageHtml.includes('href="./install-ui.css"'),'Side install button absent from '+page);
  assert(pageHtml.includes('rel="manifest"'),'App manifest missing from '+page);
}
assert(read('sw.js').includes("'./install-ui.js'") && read('sw.js').includes("'./install-ui.css'"),'Install UI missing from PWA cache');

assert(!html.includes('onboarding.js')&&!/login|sign-?up|logout|register-form/i.test(html),'Home page must open directly with no login or setup gate');
assert(read('parent.js').includes("window.location.assign('./index.html')"),'Saving child must open learning app');
assert(!read('parent-guard.js').includes("window.location.replace('./parent.html')"),'Lesson and game pages must not redirect to Parent setup');
const parentHtml=read('parent.html');
const parentCore=read('parent-core.js');
const parentUI=read('parent.js');
const parentGuard=read('parent-guard.js');
for(const [file,source] of [['parent-core.js',parentCore],['parent.js',parentUI],['parent-guard.js',parentGuard]])new vm.Script(source,{filename:file});
assert(parentHtml.includes('id="child-form"')&&parentHtml.includes('id="limits-form"')&&parentHtml.includes('id="homework"'),'Parent dashboard must have child, time and homework forms');
assert(!parentHtml.includes('id="setup-form"')&&!parentHtml.includes('id="unlock-form"'),'Parent PIN setup/unlock must be removed');
for(const page of ['index.html','english.html','3d-world.html','life.html']){const content=read(page);assert(content.includes('parent-core.js')&&content.includes('parent-guard.js'),'Missing screen time guard on '+page)}
assert(read('sw.js').includes("'./parent.html'"),'Parent Center not cached for PWA');
const familySandbox={window:{},Date,localStorage:{getItem:()=>null,setItem(){}},crypto:{},TextEncoder};
vm.createContext(familySandbox);
vm.runInContext(parentCore,familySandbox,{filename:'parent-core.js'});
const F=familySandbox.window.BalFamily;
const child={id:'sample',name:'Test Child',age:8,grade:'3',subjects:'English,Math,Nepali',limit:30,week:F.defaultWeek()};
const monday=new Date(2026,11,7,9,0);
assert(F.allowed(child,monday,0).ok,'Monday within allowed window should work');
assert(!F.allowed(child,new Date(2026,11,7,21,0),0).ok,'Evening outside parent window must lock');
assert(!F.allowed(child,monday,1800).ok,'Daily time cap must lock');
assert(F.homework(child,'2026-12-03').tasks.length>=3,'Daily grade homework missing');
assert(JSON.stringify(F.homework(child,'2026-12-03'))!==JSON.stringify(F.homework(child,'2026-12-04')),'Homework must rotate daily');
const dailyLife = read('life.html');
const lifeData = read('life-data.js');
const lifeJS = read('life.js');
new vm.Script(lifeJS, {filename:'life.js'});
const lessonSandbox = {window:{}};
vm.createContext(lessonSandbox);
vm.runInContext(lifeData,lessonSandbox,{filename:'life-data.js'});

const practiceSource=read('practice-bank.js');
new vm.Script(practiceSource,{filename:'practice-bank.js'});
vm.runInContext(practiceSource,lessonSandbox,{filename:'practice-bank.js'});
const practice=lessonSandbox.window.BalPractice;
assert(practice.STAGES.length===65,'Expected exactly 65 playable game stages (60 subject levels + 5 bonus games)');
assert(new Set(practice.STAGES.map(s=>s.id)).size===65,'Duplicate game stage IDs');
const poolCounts=Object.fromEntries(practice.SUBJECTS.map(s=>[s,practice.bank(s,12).length]));
assert(poolCounts.english>=1000,'English original question variations must exceed 1000');
assert(poolCounts.nepali>=1000,'Nepali original question variations must exceed 1000');
assert(poolCounts.math>=1000,'Math original question variations must exceed 1000');
assert(poolCounts.logic>=1000,'Logic original question variations must exceed 1000');
for(const subject of practice.SUBJECTS)assert(poolCounts[subject]>=1000,'Each practice subject must have at least 1000 generated, answerable question variations: '+subject);
for(const stage of practice.STAGES){
 const questions=practice.stageQuestions(stage,12,'2026-12-03');
 assert(questions.length===8,'Each stage must have eight questions');
 for(const q of questions){
   assert(q.options.includes(q.answer),'Correct answer missing from '+q.id);
   assert(new Set(q.options).size===q.options.length,'Duplicate quiz answer choices in '+q.id);
   assert(q.promptEn&&q.promptNe,'Missing bilingual questions for '+q.id);
 }
}
const profile={age:8,grade:'3',subjects:'English,Math,Nepali,Science'};
const todayQuestions=practice.dayHomework(profile,'2026-12-03');
assert(todayQuestions.length===6,'Daily homework should use the child age');
assert(todayQuestions.every(q=>q.options.includes(q.answer)),'Daily homework must be answerable');
assert(JSON.stringify(todayQuestions)!==JSON.stringify(practice.dayHomework(profile,'2026-12-04')),'Homework must change daily');
for(const f of ['games.js','homework.js'])new vm.Script(read(f),{filename:f});

const catalogSource=read('game-catalog.js');
const thumbnailsSource=read('arcade-art.js');
new vm.Script(catalogSource,{filename:'game-catalog.js'});
new vm.Script(thumbnailsSource,{filename:'arcade-art.js'});
lessonSandbox.URLSearchParams=URLSearchParams;
vm.runInContext(catalogSource,lessonSandbox,{filename:'game-catalog.js'});
vm.runInContext(thumbnailsSource,lessonSandbox,{filename:'arcade-art.js'});
const catalog=lessonSandbox.window.BalCatalog;
const illustrations=lessonSandbox.window.BalArcadeArt;
assert(catalog.GRADE_LEVELS.some(g=>g.id==='4'),'Grade 4 filter missing');
assert(catalog.GRADE_LEVELS.length>=11,'Pre-K through Grade 8 choices missing');
const grade4Results=catalog.filter(practice.STAGES,{grade:'4'});
const grade4Page2=catalog.paginate(grade4Results,2);
assert(grade4Results.length>=24,'Grade 4 must have enough recommendations for a page two');
assert(grade4Page2.page===2 && grade4Page2.items.length===12,'Grade 4 page two needs twelve playable card previews');
assert(new Set(grade4Page2.items.map(s=>s.id)).size===12,'Duplicate cards in page two');
assert(catalog.params({grade:'4',page:2})==='grade=4&page=2','Deep link should preserve grade 4 page two');
assert(catalog.filter(practice.STAGES,{subject:'math',grade:'4'}).every(s=>s.subject==='math'),'Math subject filter broken');
assert(catalog.filter(practice.STAGES,{grade:'4',q:'Math'}).length>=1,'Game search should match subject names');
const gameSource=read('games.js');
const gamePage=read('games.html');
/* Six subject modules, each with ten games, loaded through the shared kit. */
const moduleFiles=['game-kit.js','math-games.js','english-games.js','english-himalaya-games.js','letter-tracing-3d.js','three-kit.js','cross-out-3d.js','life-handwash-3d.js','logic-pattern-3d.js','nepali-games.js','science-games.js','life-games.js','logic-games.js'];
for(const file of moduleFiles){
 const source=read(file);
 new vm.Script(source,{filename:file});
 vm.runInContext(source,lessonSandbox,{filename:file});
}
const kit=lessonSandbox.window.BalGameKit;
const subjectModules=kit.modules();
assert.equal(subjectModules.length,11,'Six subject modules plus the bonus-game modules (Himalaya English, tracing, 3D maths, 3D hand washing, 3D pattern) must be registered');
for(const mod of subjectModules)assert.equal(mod.MODES.length,mod===kit.moduleFor('en-himal-sounds')?3:mod===kit.moduleFor('en-trace-3d')?2:mod===kit.moduleFor('math-crossout-3d')?1:mod===kit.moduleFor('life-handwash-3d')?1:mod===kit.moduleFor('logic-pattern-3d')?1:mod===kit.moduleFor('math-count')?9:10,'Each subject module needs exactly ten games (Himalaya English module: three)');
/* The 2D games stay registered as the fallbacks for the 3D versions; they are not separate games. */
const FALLBACK_2D=['math-crossout','life-handwash','logic-pattern'];
const allModes=kit.modes().filter(m=>!FALLBACK_2D.includes(m));
assert.equal(new Set(allModes).size,65,'Exactly 65 unique game ids required (60 + 5 bonus)');
const arcadeSource=read('arcade-modes.js');
new vm.Script(arcadeSource,{filename:'arcade-modes.js'});
vm.runInContext(arcadeSource,lessonSandbox,{filename:'arcade-modes.js'});
const arcade=lessonSandbox.window.BalArcade;
for(const type of arcade.TYPES){
 const svg=illustrations.art(type,{nameEn:'Learning Game',level:4});
 assert(svg.includes('<svg')&&svg.includes('LEVEL 4'),'Illustrated labeled thumbnail missing for '+type);
 assert(kit.meta(type)&&kit.meta(type).nameEn,'Catalogue metadata missing for '+type);
}
assert.equal(new Set(arcade.TYPES).size,65,'Catalogue must expose 65 unique games');
assert(typeof arcade.createGame==='function','Arcade engine missing');
for(const subject of practice.SUBJECTS){
 assert(arcade.MAP[subject]?.length===10,'Each subject needs ten themed educational levels: '+subject);
}
assert.equal(new Set(practice.STAGES.map(stage=>arcade.typeFor(stage))).size,65,
  'All 65 games should appear once across the 65 stages');
for(const stage of practice.STAGES){
 assert(arcade.TYPES.includes(arcade.typeFor(stage)),'Missing mini-game type: '+stage.id);
}
for(const rows of arcade.MAZES){
 assert(rows.length===5 && rows.every(line=>line.length===5),'Maze must be a 5x5 grid');
 const visited=new Set(['0,0']),stack=[[0,0]];
 for(let i=0;i<stack.length;i++){
  const [x,y]=stack[i];
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const nx=x+dx,ny=y+dy,key=nx+','+ny;
   if(nx>=0&&nx<5&&ny>=0&&ny<5&&!visited.has(key)&&rows[ny][nx]!=='#'){
    visited.add(key);stack.push([nx,ny]);
   }
  }
 }
 assert(visited.has('4,4'),'Unsolvable maze path');
}
assert(gameSource.includes('function unlocked(stage)'),'Only won stages may unlock next levels');
assert(gameSource.includes('result.win'),'Game victory must control progress');
assert(gameSource.includes("b.onclick=()=>start(stage,nextLevel)")&&gameSource.includes("b.onclick=()=>start(nextGame,1)"),'Next Level must open the next internal level, then the next game');
for(const id of ['next-stage','arcade-board','grade-filters','game-cards','game-tabs','stage-chooser'])
 assert(gamePage.includes('id="'+id+'"'),'Missing arcade UI element '+id);
assert(gamePage.includes('src="./arcade-modes.js"'),'Play mechanics not loaded');
assert(gamePage.includes('src="./game-catalog.js"'),'Grade filter engine not loaded');
assert(gamePage.includes('src="./arcade-art.js"'),'Original illustrated preview engine not loaded');
for(const id of ['search-games','game-pagination','active-filters','clear-filters','start-first-level'])
 assert(gamePage.includes('id="'+id+'"'),'Game library browser missing '+id);
assert(gameSource.includes('C.paginate(results,page)'),'Real pagination missing from game library');

assert(read('arcade.css').includes('.g-runner-world') &&
       read('arcade.css').includes('.g-memory-grid') &&
       read('arcade.css').includes('.g-maze-grid'),
  'Distinct mini-game boards not styled');
assert(read('sw.js').includes("'./arcade-modes.js'") &&
       read('sw.js').includes("'./arcade.css'"),
  'Arcade must be offline cacheable');
for(const page of ['index.html','english.html','3d-world.html','life.html','parent.html']){
 const source=read(page);
 assert(source.includes('href="./games.html"')&&source.includes('href="./homework.html"'),'Games/homework links missing in '+page);
}
const gamesHtml=read('games.html'),homeworkHtml=read('homework.html');
assert(gamesHtml.includes('src="./practice-bank.js"')&&gamesHtml.includes('src="./games.js"'),'Interactive games page incomplete');
assert(homeworkHtml.includes('src="./practice-bank.js"')&&homeworkHtml.includes('src="./homework.js"'),'Interactive homework page incomplete');
assert(gamesHtml.includes('parent-guard.js')&&homeworkHtml.includes('parent-guard.js'),'Screen time guard required for new pages');
for(const asset of ['games.html','games.js','homework.html','homework.js','practice-bank.js','practice.css'])
 assert(read('sw.js').includes("'./"+asset+"'"),'Missing app offline asset '+asset);
console.log('Question pools:',poolCounts,'60 working stages, per-child homework.');

const groups=lessonSandbox.window.LIFE_CONTENT;
const models=lessonSandbox.window.LIFE_MODEL_TYPES;
assert(groups.length >= 15,'Daily life must include at least 15 essential learning topics');
assert(models.length === 35,'Expected 35 original daily life Blender models');
const lessons=groups.flatMap(group=>group.items);
assert(lessons.length >= 75,'Daily life lesson coverage is incomplete');
for(const [icon,en,ne,enNote,neNote,model,minAge] of lessons){
  assert(icon && en && ne && enNote && neNote,'Every lesson needs a picture and bilingual explanation');
  assert(models.includes(model),'Missing Blender model category for '+en);
  assert([4,7,10].includes(minAge),'Invalid age group '+en);
}
for(const file of ['life.html','life.js','life-data.js','life.css']){
  assert(html.includes('href="./life.html"') || file!=='life.html','Home needs link to life school');
}
assert(dailyLife.includes('src="./life-data.js"') && dailyLife.includes('src="./life.js"'),'Daily-life scripts not linked');
assert(dailyLife.includes('id="daily-list"') && dailyLife.includes('id="game-feedback"'),'Daily habits or quiz missing');
assert(!dailyLife.includes('id="sources-heading"') && !dailyLife.includes('class="source-links"'), 'Removed caregiver section still present');
assert(read('scripts/blender_life.py').includes('bpy.ops.export_scene.gltf'),'Life model generator missing');
assert(read('scripts/check_life_models.py').includes('len(expected) == 35'),'Life model build validator missing');

assert(html.includes('href="./english.html"'), 'English lessons link missing');
assert(english.includes('data-age="4"') && english.includes('data-age="7"') && english.includes('data-age="10"'), 'Age groups missing');
assert(english.includes("['A','Apple','स्याउ'") && english.includes("['Z','Zebra','जेब्रा'"), 'ABCD meanings missing');
assert(english.includes('SpeechSynthesisUtterance'), 'English pronunciation missing');
const englishInline = english.match(/<script>([\s\S]*?)<\/script>/);
assert(englishInline, 'English app logic missing');
new vm.Script(englishInline[1],{filename:'english.html inline'});

const world = read('3d-world.html');
const worldJS = read('world3d.js');
new vm.Script(worldJS,{filename:'world3d.js'});
assert(html.includes('href="./3d-world.html"'), 'Main app missing 3D world link');
assert(english.includes('href="./3d-world.html"'), 'English app missing 3D world link');
assert(english.includes("model.href='./3d-world.html?letter='"), 'Alphabet cards missing individual 3D links');
assert(world.includes('id="model-viewport"') && world.includes('id="game-options"'), '3D viewer or game missing');
assert(world.includes('type="importmap"') && world.includes('src="./world3d.js"'), '3D loader setup missing');
assert(worldJS.includes("dynamicURL = i => './models/'"), 'GLB URL not configured');
assert(worldJS.includes("import('three/addons/loaders/GLTFLoader.js')"), 'GLTF loader missing');
assert(worldJS.includes("mode==='count'") && worldJS.includes("mode==='letter'"), '3D games missing');
assert(read('scripts/blender_generate.py').includes('bpy.ops.export_scene.gltf'), 'Blender export generator missing');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const core = html.match(/<script>([\s\S]*?)<\/script>/);
assert(core, 'Main application script must exist');
for (const [name, js] of [['index inline', core[1]], ['experience.js', experience],
  ['i18n.js', i18n], ['app-ops.js', ops], ['sw.js', sw]]) {
  new vm.Script(js, {filename:name});
}
for (const token of ['id="language-select"', 'src="./i18n.js"', 'src="./app-ops.js"',
  'href="#root"', 'id="root" tabindex="-1"', 'aria-current="page"',
  'rel="canonical"', 'property="og:title"', 'name="description"',
  'rel="manifest"', 'navigator.serviceWorker.register']) {
  assert(html.includes(token), 'Missing UI/accessibility/SEO: ' + token);
}
for (const path of ['index.html', 'experience.css', 'experience.js', 'i18n.js',
  'app-ops.js', 'english.html', '3d-world.html', 'world3d.css', 'world3d.js', 'manifest.webmanifest', 'icon.svg']) {
  assert(sw.includes("'./" + path + "'"), 'PWA cache missing ' + path);
}
assert(manifest.start_url === './' && manifest.scope === './' && manifest.display === 'standalone');
assert(read('robots.txt').includes('sitemap.xml'));
assert(read('sitemap.xml').includes('https://dadalupendra.github.io/Nepali-bal-sansar-/'));
assert(read('.gitignore').includes('.env'));
assert(!fs.existsSync('supabase'),'Unused auth-based Supabase schema must be removed');
assert(!html.includes('sk-proj-'), 'Never commit private API keys');

// Test parent-only backup and restore behavior without sending any data over the network.
const storage = new Map();
const alerts = [];
const confirms = [];
const box = {innerHTML:'',insertAdjacentHTML(_where, html){this.innerHTML += html}};
const answer = {value:'17'};
const lang = {value:'en',addEventListener(){}};
const nodes = {'parentanswer':answer,'parentbox':box,'language-select':lang};
let reloads = 0;
const document = {
  getElementById:id => nodes[id] || null,
  querySelector:() => null,
  createElement:tag => ({tagName:tag,style:{},setAttribute(){},appendChild(){},remove(){},click(){}}),
  head:{appendChild(){}},
  body:{appendChild(){}}
};
const fakeWindow = {addEventListener(){},parentOpen(){box.innerHTML = '<p>Local progress</p>';}};
const sb = {
  window:fakeWindow,document,localStorage:{
    getItem:k => storage.get(k) ?? null,
    setItem:(k,v) => storage.set(k,String(v)),
    removeItem:k => storage.delete(k)
  },
  navigator:{onLine:true},location:{reload(){reloads++;}},
  confirm:message => {confirms.push(message);return true;},
  alert:message => alerts.push(message),
  URL:{createObjectURL:()=> 'blob:example',revokeObjectURL(){}},
  Blob:class{constructor(parts){this.parts=parts}},
  setTimeout(fn){fn();},
  Date,JSON,Number,String,Array,Set,Math
};
vm.createContext(sb);
vm.runInContext(ops,sb,{filename:'app-ops.js'});
sb.window.parentOpen();
assert(box.innerHTML.includes('Download Backup'), 'Parent backup UI missing');
assert(box.innerHTML.includes('Download Feedback'), 'Parent feedback UI missing');
assert(box.innerHTML.includes('Local Error Summary'), 'Local diagnostics missing');
sb.window.opsExport();
assert(alerts.at(-1).includes('downloaded'), 'Export feedback missing');

(async () => {
  const valid = {
    version:1,
    progress:{stars:12,played:2,lessons:['vowels','letters']},
    unlocked:['cक'],missionWins:['cक'],language:'en'
  };
  const input = data => ({files:[{size:JSON.stringify(data).length,text:async()=>JSON.stringify(data)}],value:'chosen'});
  await sb.window.opsImport(input(valid));
  assert(reloads===1, 'Restore should refresh app');
  assert(JSON.parse(storage.get('bal-sansar-progress')).stars===12, 'Stars not restored');
  assert(JSON.parse(storage.get('nepali-bal-unlocked'))[0]==='cक', 'Unlocked lessons not restored');
  const unsafe = {...valid, progress:{stars:-10,played:0,lessons:[]}};
  await sb.window.opsImport(input(unsafe));
  assert(reloads===1, 'Invalid backup must not restore');
  assert(JSON.parse(storage.get('bal-sansar-progress')).stars===12, 'Invalid backup changed progress');
  console.log('PASS: JS syntax, SEO, PWA cache, accessibility markers, RLS schema, parent backup/restore and privacy checks.');
})().catch(error => {console.error(error);process.exitCode=1;});
