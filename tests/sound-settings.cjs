'use strict';
/* Sound: on by default, the setting is stored locally, and "off" stops every tone
   (answer sfx and level-complete fanfare) while the visual cue event still fires. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

const made={oscillators:0,events:0};
class FakeContext{
 constructor(){this.currentTime=0;this.destination={}}
 createOscillator(){made.oscillators++;return {type:'',frequency:{value:0},connect(){},start(){},stop(){}}}
 createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
}
const storage={};
const sb={console,localStorage:{getItem:k=>(k in storage?storage[k]:null),setItem:(k,v)=>{storage[k]=String(v)}},
 CustomEvent:class{constructor(type,init){this.type=type;this.detail=init&&init.detail}},AudioContext:FakeContext};
sb.window=sb;
sb.dispatchEvent=()=>{made.events++;return true};
vm.createContext(sb);
vm.runInContext(fs.readFileSync('game-kit.js','utf8'),sb,{filename:'game-kit.js'});
const K=sb.window.BalGameKit;

// Default: sound on.
assert.equal(K.soundOn(),true,'sound must be on by default');
K.fanfare();
assert.equal(made.oscillators,4,'level-up fanfare plays four notes when sound is on');
K.sfx(true);
assert.equal(made.oscillators,5,'answer sfx plays when sound is on');

// Turn off: stored in localStorage, no tones, but the visual answer event still fires.
K.setSound(false);
assert.equal(storage['bal-sansar-sound'],'off','the sound setting must be saved in localStorage');
assert.equal(K.soundOn(),false);
const before=made.oscillators,eventsBefore=made.events;
K.fanfare();K.sfx(false);
assert.equal(made.oscillators,before,'no tones may play when sound is off');
assert.equal(made.events,eventsBefore+1,'the answer cue must still fire when sound is off');

// Turn back on.
K.setSound(true);
assert.equal(storage['bal-sansar-sound'],'on');
K.sfx(false);
assert.equal(made.oscillators,before+1,'tones return when sound is turned on again');

// Wiring: games page has the toggle and the fanfare on a level win.
const html=fs.readFileSync('games.html','utf8'),games=fs.readFileSync('games.js','utf8');
assert(html.includes('id="sound-toggle"'),'games page needs the sound toggle');
assert(games.includes('window.BalGameKit.fanfare()')&&games.includes('setSound(!window.BalGameKit.soundOn())'),
  'games page must play the fanfare on win and toggle the setting');
console.log('PASS: sound on by default; off stops tones and is saved locally; visual cues keep working; level-up fanfare wired.');
