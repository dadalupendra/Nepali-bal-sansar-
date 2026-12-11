/* Game mechanic registry and game engine entry point.
   createGame() hands each stage to the subject module that owns its mechanic
   (math-games.js, english-games.js, nepali-games.js, science-games.js, life-games.js, logic-games.js).
   Sixty games: ten per subject, one per stage level 1–10. No external assets, logins, payments or tracking. */
(function(root){
'use strict';

const MAP={
 english:['en-abc','en-word-builder','en-picture-match','en-spelling-bee','en-sentence-puzzle','en-listening','en-alphabet-tracing','en-vocab-memory','en-reading','en-word-catch'],
 nepali:['ne-alphabet','ne-tracing','ne-word-builder','ne-picture-vocab','ne-sentence','ne-spelling','ne-word-match','ne-story','ne-reading','ne-listening'],
 math:['math-count','math-bridge','math-crossout-3d','math-race','math-deal','math-pizza','math-coins','math-geometry','math-path','math-treasure'],
 science:['sci-body','sci-solar','sci-animals','sci-plants','sci-water','sci-weather','sci-food','sci-living','sci-environment','sci-experiment'],
 life:['life-teeth','life-eating','life-handwash-3d','life-road','life-school','life-routine','life-habits','life-phone','life-home','life-shopping'],
 logic:['logic-robot','logic-maze','logic-pattern-3d','logic-memory','logic-puzzle','logic-blocks','logic-traffic','logic-building','logic-treasure','logic-problem']
};

function typeFor(stage){if(stage.mode)return stage.mode;return (MAP[stage.subject]||MAP.logic)[((stage.gameIndex||stage.level)-1)%10]}
function seed32(s){let n=2166136261;for(const c of s){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
function rnd(seed){let x=seed>>>0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}}
function mixed(array,random){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function clear(node){node.replaceChildren()}
function language(ne,en,lang){return lang==='en'?en:ne}
function createGame(stage,host,done,lang='ne'){
 clear(host);const rand=rnd(seed32(stage.id+'|'+Math.random().toString()));
 const mode=typeFor(stage),higher=stage.level>=6;
 let finished=false;const cleanups=[];
 const finish=(win,score,max,extra={})=>{
  if(finished)return;finished=true;
  while(cleanups.length){try{cleanups.pop()()}catch{}}
  done({win:Boolean(win),score:Number(score),max:Number(max),type:mode,...extra});
 };
 const later=(fn,ms)=>{const id=setTimeout(fn,ms);cleanups.push(()=>clearTimeout(id));return id};
 const every=(fn,ms)=>{const id=setInterval(fn,ms);cleanups.push(()=>clearInterval(id));return id};
 const tr=(ne,en)=>language(ne,en,lang);
 const ctx={stage,host,rand,mixed:a=>mixed(a,rand),higher,finish,later,every,tr,cleanups,mode};
 const owner=root.BalGameKit.moduleFor(mode);
 if(!owner)throw Error('Unknown game mechanic: '+mode);
 owner.run(mode,ctx);
 return ()=>{finished=true;while(cleanups.length){try{cleanups.pop()()}catch{}};};
}

/* Maze layouts (kept for the solvability check in tests/quality.cjs). */
const MAZES=[
 ['S...#','.#...','..#..','...#.','..*.G'],
 ['S.#..','..#..','.....','.#.#.','.*..G'],
 ['S....','##.#.','.....','.#.##','..*.G'],
 ['S.#..','..#..','..*..','.##..','....G']
];

/* Catalogue: every registered game except the 2D fallbacks, which the 3D versions run when WebGL or Three.js is unavailable. */
const FALLBACK_2D=['math-crossout','life-handwash','logic-pattern'];
const TYPES=root.BalGameKit.modes().filter(m=>!FALLBACK_2D.includes(m));
root.BalArcade={TYPES,MAP,typeFor,createGame,MAZES};
})(window);
