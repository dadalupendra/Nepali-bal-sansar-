'use strict';
/* Card design: each theme has its own colours; chip text meets WCAG AA (4.5:1);
   hover lift is only in prefers-reduced-motion: no-preference; mobile keeps a 2-column grid. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const css=fs.readFileSync('arcade.css','utf8'),src=fs.readFileSync('games.js','utf8');

const themes=['dino','treasure','food','space','jungle','himal'];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4);
const lum=h=>{const [r,g,b]=hex(h);return 0.2126*r+0.7152*g+0.0722*b};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};

for(const t of themes){
  const m=css.match(new RegExp('\\.arc-game-card\\.arc-theme-'+t+'\\{([^}]*)\\}'));
  assert(m,'missing colour block for theme '+t);
  const vars=Object.fromEntries([...m[1].matchAll(/--([\w-]+):(#[0-9a-fA-F]{6})/g)].map(x=>[x[1],x[2]]));
  for(const k of ['t1','t2','t-chip-bg','t-chip-fg'])assert(vars[k],'theme '+t+' must set --'+k);
  const r=ratio(vars['t-chip-fg'],vars['t-chip-bg']);
  assert(r>=4.5,'theme '+t+' chip contrast '+r.toFixed(2)+' is below 4.5:1');
}

assert(src.includes("'arc-game-card arc-theme-'+stage.theme"),'each card must carry its theme class');
assert(src.includes("icon.className='arc-theme-icon';icon.setAttribute('aria-hidden','true')"),
  'theme emoji icon must be decorative (aria-hidden)');
assert(src.includes("themeChip.className='arc-theme-chip'"),'each card must show a theme chip with its label');

const gate=css.indexOf('@media (prefers-reduced-motion:no-preference){\n .arc-game-card{transition');
assert(gate>0,'card motion must sit inside the no-preference gate');
const liftAt=css.indexOf('.arc-game-card:hover:not(:disabled){transform:translateY(-4px)}');
assert(liftAt>gate,'hover lift must be inside the motion gate');
assert(css.includes('@media (prefers-reduced-motion:reduce){.arc-game-card:hover:not(:disabled){transform:none}}'),
  'reduced motion must cancel the hover lift');
assert(css.includes('.arc-game-card:focus-visible{outline:3px solid var(--t2)'),'cards need a visible focus ring');
assert(/@media \(max-width:520px\)\{\s*\.arc-card-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(css),
  'mobile grid must stay at two columns');
console.log('PASS: six theme colour sets with chip contrast ≥4.5:1; motion gated; reduced motion cancels hover lift; mobile two-column grid.');
