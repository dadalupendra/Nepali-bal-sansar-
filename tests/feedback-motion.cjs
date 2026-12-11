'use strict';
/* Visual feedback wiring and reduced-motion rules:
   - every shared sfx() call announces bal:answer; games.js flashes the board from it;
   - a level win runs the celebration; motion is only in prefers-reduced-motion: no-preference;
   - a static outline (no movement) is always present for answer feedback. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const kit=fs.readFileSync('game-kit.js','utf8'),games=fs.readFileSync('games.js','utf8');
const html=fs.readFileSync('games.html','utf8'),css=fs.readFileSync('arcade.css','utf8');

assert(kit.includes("dispatchEvent(new CustomEvent('bal:answer'"),'sfx() must announce each answer');
assert(games.includes("addEventListener('bal:answer'")&&games.includes('function flashAnswer(ok)'),
  'games.js must flash the board on each answer');
// arcade-modes.js only dispatches to the subject modules; the games that really run announce answers via sfx().
const arcade=fs.readFileSync('arcade-modes.js','utf8');
assert(!arcade.includes('cue(')&&arcade.includes('owner.run(mode,ctx)'),'arcade-modes.js must only dispatch to the subject modules');
for(const f of ['math-games.js','english-games.js','english-himalaya-games.js','letter-tracing-3d.js','cross-out-3d.js','life-handwash-3d.js','logic-pattern-3d.js','nepali-games.js','science-games.js','life-games.js','logic-games.js']){
  assert((fs.readFileSync(f,'utf8').match(/sfx\(/g)||[]).length>0,f+' must announce answers through sfx()');
}
assert(games.includes('celebrate(Boolean(result.win))')&&games.includes('function celebrate(win)'),
  'a level win must run the celebration');
assert(games.includes("prefers-reduced-motion: reduce")&&games.includes('if(reducedMotion())return;'),
  'celebration pieces must be skipped under reduced motion');
assert(html.includes('id="celebrate-layer"'),'games.html needs the celebration layer');

const gate='@media (prefers-reduced-motion:no-preference)';
const gateAt=css.indexOf(gate);
assert(gateAt>0,'arcade.css must gate feedback motion behind prefers-reduced-motion: no-preference');
const beforeGate=css.slice(0,gateAt),inGate=css.slice(gateAt);
assert(!/animation:\s*fx-/.test(beforeGate),'no fx animation may run outside the no-preference gate');
for(const name of ['fx-pulse-ok','fx-shake','fx-bounce','fx-fall'])
  assert(css.includes('@keyframes '+name),'missing keyframes '+name);
assert(/animation:fx-pulse-ok/.test(inGate)&&/animation:fx-shake/.test(inGate)&&/animation:fx-bounce/.test(inGate)&&/animation:fx-fall/.test(inGate),
  'all fx animations must sit inside the gate');
assert(beforeGate.includes('.arc-game-host.fx-hit-ok{outline:')&&beforeGate.includes('.arc-game-host.fx-hit-no{outline:'),
  'static outlines for correct/wrong must exist outside the motion gate');
console.log('PASS: answers flash the board via bal:answer; level win celebrates; all motion gated by prefers-reduced-motion; static outline remains.');
