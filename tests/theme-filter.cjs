'use strict';
/* Theme filter: every one of the 63 stages has one of six themes; "all" is the default;
   the theme combines with the age filter; the choice is saved under bal-sansar-theme-filter. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-catalog.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const B=sandbox.window.BalPractice,C=sandbox.window.BalCatalog;
const themes=C.THEME_LIST.map(t=>t.id).filter(id=>id!=='all');
assert.equal(themes.length,6,'six themes: dinosaurs, treasure, cooking, space, jungle, Himalaya');
for(const s of B.STAGES)assert(themes.includes(s.theme),'stage '+s.id+' needs a theme tag');
assert.equal(themes.reduce((n,t)=>n+C.filter(B.STAGES,{theme:t}).length,0),63,'each stage belongs to exactly one theme');
for(const t of themes)assert(C.filter(B.STAGES,{theme:t}).length>0,'theme '+t+' must have games');

assert.equal(C.filter(B.STAGES,{}).length,63,'default: all themes shown');
assert.equal(C.filter(B.STAGES,{theme:'all'}).length,63);
assert.equal(C.filter(B.STAGES,{theme:'nonsense'}).length,63,'an unknown theme must not hide games');
const dino=C.filter(B.STAGES,{theme:'dino'});
assert(dino.every(s=>s.theme==='dino'),'dino filter must only return dino stages');

// Combines with the age filter: dino AND 4–6 must be the intersection of both.
const both=C.filter(B.STAGES,{theme:'dino',age:'4-6'});
assert.equal(both.length,dino.filter(s=>s.minAge===4).length,'theme and age must combine');
assert(both.every(s=>s.theme==='dino'&&s.minAge===4));

// Subject filter also still works with the theme.
assert(C.filter(B.STAGES,{theme:'space',subject:'math'}).every(s=>s.subject==='math'&&s.theme==='space'));

const html=fs.readFileSync('games.html','utf8'),src=fs.readFileSync('games.js','utf8');
assert(html.includes('id="theme-filters" role="group" aria-labelledby="theme-title"'),'theme buttons must sit in a role="group"');
assert(src.includes("aria-pressed',String(theme===item.id)"),'theme buttons must expose aria-pressed');
assert(src.includes("const THEME_KEY='bal-sansar-theme-filter'")&&src.includes("validThemes.has(v)?v:'all'"),
  'theme choice must be saved under bal-sansar-theme-filter and validated on load');
assert(src.includes("theme=loadTheme(),"),'page must start from the saved theme');
console.log('PASS: 63 stages tagged with six themes; theme filter default all, combines with age and subject, saved locally, group with aria-pressed.');
