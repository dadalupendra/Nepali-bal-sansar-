'use strict';
/* Mascots Ram and Sita: both symbols exist, are used in the games hero and on the finish screen,
   and are decorative (aria-hidden) because the page text already names the game. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('games.html','utf8'),css=fs.readFileSync('arcade.css','utf8'),src=fs.readFileSync('games.js','utf8');
for(const name of ['ram','sita']){
  assert(html.includes('<symbol id="mascot-'+name+'"'),'missing mascot symbol '+name);
  assert(html.includes('<use href="#mascot-'+name+'"/>'),'mascot '+name+' not used on the page');
}
const heroAt=html.indexOf('class="arc-hero-art"'),endAt=html.indexOf('id="end-mascots"');
assert(heroAt>0&&html.indexOf('#mascot-ram',heroAt)>heroAt,'Ram must appear in the games hero');
assert(endAt>0&&html.indexOf('#mascot-sita',endAt)>endAt,'Sita must appear on the finish screen');
assert(html.includes('aria-hidden="true"><svg class="arc-mascot"'),'hero mascots must be decorative');
assert(src.includes("$('end-mascots').className='arc-finish-mascots fx-celebrate'")&&src.includes("$('end-mascots').className='arc-finish-mascots';"),
  'finish-screen mascots must reset on each finish and bounce only on a win');
assert(css.includes('.arc-mascot{')&&css.includes('.arc-finish-mascots{'),'mascot styles missing');
console.log('PASS: Ram and Sita mascots appear in the games hero and on the finish screen; decorative and reset per finish.');
