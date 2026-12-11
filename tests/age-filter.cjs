'use strict';
/* Age filter: 4–6 / 7–9 / 10–12 use the stage minAge values; "all" turns it off (default);
   the choice is saved in localStorage under bal-sansar-age-filter; buttons expose aria-pressed in a role="group". */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const sandbox={window:{},console};
vm.createContext(sandbox);
for(const file of ['life-data.js','practice-bank.js','game-catalog.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const B=sandbox.window.BalPractice,C=sandbox.window.BalCatalog;
const count=age=>C.filter(B.STAGES,{age}).length;

assert.equal(count('all'),65,'default (all ages) shows all 65 games');
assert.equal(count(undefined),65,'missing age means no filter');
assert.equal(count('4-6'),23,'ages 4–6: 3 stages per subject × 6 subjects, plus 3 English Himalaya games and 2 tracing games');
assert.equal(count('7-9'),24,'ages 7–9: 4 stages per subject × 6 subjects');
assert.equal(count('10-12'),18,'ages 10–12: 3 stages per subject × 6 subjects');
assert.equal(count('nonsense'),65,'an unknown age value must not hide games');
assert(C.filter(B.STAGES,{age:'7-9'}).every(s=>s.minAge===7),'7–9 must only return minAge 7 stages');
assert.equal(C.filter(B.STAGES,{age:'4-6',grade:'1'}).length,count('4-6')-
  B.STAGES.filter(s=>!C.hasGrade(s.level,'1')&&s.minAge===4).length,'age and grade filters must combine');

const html=fs.readFileSync('games.html','utf8'),src=fs.readFileSync('games.js','utf8');
assert(html.includes('id="age-filters" role="group" aria-labelledby="age-title"'),'age buttons must sit in a role="group"');
assert(src.includes("aria-pressed',String(age===item.id)"),'age buttons must expose aria-pressed');
assert(src.includes("const AGE_KEY='bal-sansar-age-filter'")&&src.includes("validAges.has(v)?v:'all'"),
  'age choice must be saved under bal-sansar-age-filter and validated on load');
assert(src.includes("age=loadAge(),"),'page must start from the saved age choice');
assert(!/animation|transition/.test(src.slice(src.indexOf('AGE_KEY'),src.indexOf('AGE_KEY')+1500)),
  'age filter adds no motion, so reduced-motion needs no extra handling');
console.log('PASS: age filter 4–6 / 7–9 / 10–12 (23/24/18 games), default all, saved locally, group with aria-pressed.');
