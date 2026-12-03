/* Logic and Coding mini-games: ten different mechanics, internal levels 1–10 per game.
   Every size, limit and count comes from ramp(level, lo, hi), so each level differs in
   board size, number of steps, sequence length, rule complexity or time/step budget.
   Grade bands are design targets (Pre-K … Grade 8), not verified against any official curriculum.
   Uses window.BalGameKit helpers. No network, no tracking, no innerHTML with user text. */
(function(root){
'use strict';
const K=root.BalGameKit,ramp=K.ramp;
const MODES=['logic-robot','logic-maze','logic-pattern','logic-memory','logic-puzzle','logic-blocks','logic-traffic','logic-building','logic-treasure','logic-problem'];
const META={
 'logic-robot':{nameEn:'Robot Coding',nameNe:'रोबोट कोडिङ',gameEn:'Robot Coding',gameNe:'रोबोट कोडिङ',color:'teal',scene:['ROBOT PROGRAM','🤖 ➜ 🏁',['#c9f0f2','#eefbfc']]},
 'logic-maze':{nameEn:'Maze Escape',nameNe:'भूलभुलैयाबाट भाग',gameEn:'Maze Escape',gameNe:'भूलभुलैया भाग',color:'lavender',scene:['KEY THEN DOOR','🔑 🚪 🏁',['#e2d8fb','#f5f1ff']]},
 'logic-pattern':{nameEn:'Pattern Recognition',nameNe:'ढाँचा पहिचान',gameEn:'Pattern Recognition',gameNe:'ढाँचा पहिचान',color:'sky',scene:['WHAT COMES NEXT?','2 · 4 · 6 · ?',['#cfe9fb','#eef7ff']]},
 'logic-memory':{nameEn:'Memory Challenge',nameNe:'स्मृति चुनौती',gameEn:'Memory Challenge',gameNe:'स्मृति चुनौती',color:'pink',scene:['REPEAT THE LIGHTS','🔴 🟢 🔵',['#ffd6e8','#fdeef6']]},
 'logic-puzzle':{nameEn:'Logic Puzzle',nameNe:'तर्क पजल',gameEn:'Logic Puzzle',gameNe:'तर्क पजल',color:'gold',scene:['STAR LOGIC','⭐ · ⭐ ·',['#fff0b3','#fffbe6']]},
 'logic-blocks':{nameEn:'Block Programming',nameNe:'ब्लक प्रोग्रामिङ',gameEn:'Block Programming',gameNe:'ब्लक प्रोग्रामिङ',color:'green',scene:['SNAP THE BLOCKS','⬆ ➡ ⬇ 🔁',['#d2f5dc','#effcf3']]},
 'logic-traffic':{nameEn:'Traffic Control',nameNe:'ट्राफिक नियन्त्रण',gameEn:'Traffic Control',gameNe:'ट्राफिक नियन्त्रण',color:'orange',scene:['GREEN LIGHT SAFELY','🚦 🚗 🚕',['#ffe0bf','#fff4e8']]},
 'logic-building':{nameEn:'Puzzle Building',nameNe:'पजल निर्माण',gameEn:'Puzzle Building',gameNe:'पजल निर्माण',color:'warm',scene:['FIT THE PIECES','1 2 2 3',['#ffdcc2','#fff1e6']]},
 'logic-treasure':{nameEn:'Treasure Adventure',nameNe:'खजाना यात्रा',gameEn:'Treasure Adventure',gameNe:'खजाना यात्रा',color:'warm',scene:['COINS AND CHEST','🪙 🪙 🎁',['#ffe9b8','#fff8e3']]},
 'logic-problem':{nameEn:'Problem Solving Quest',nameNe:'समस्या समाधान यात्रा',gameEn:'Problem Solving Quest',gameNe:'समस्या समाधान',color:'green',scene:['TWO STEPS','5 + 3 − 2 = ?',['#c7f0d6','#ecfbf1']]}
};

const L=c=>c.stage.level;

/* Session: runs `total` rounds, pass = win. Each round gets R with pass/fail/say helpers. */
function session(c,total,need,drawRound){
 const K2=K,area=K2.board(c),st=K2.status(c);
 let idx=0,score=0;
 function start(){
  if(idx>=total){c.finish(score>=need,score,total);return}
  area.replaceChildren();
  let settled=false;
  st.textContent=c.tr('दौर ','Round ')+(idx+1)+' / '+total+' · ⭐ '+score;
  const R={area,c,tr:c.tr,idx,
   isOver:()=>settled,
   say:t=>{st.textContent=t},
   pass(msg){if(settled)return;settled=true;score++;K2.sfx(true);st.textContent=msg||c.tr('✅ सही!','✅ Correct!');idx++;c.later(start,900)},
   fail(msg){if(settled)return;settled=true;K2.sfx(false);st.textContent=msg||c.tr('❌ यो दौर छुट्यो।','❌ Round missed.');idx++;c.later(start,900)}
  };
  drawRound(R);
 }
 start();
}
const grid=(rows,cols)=>{const g=K.el('div','m-grid');g.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';return g};
const cellBtn=(r,k,fn)=>K.btn('',fn,'g-button m-cell','Row '+(r+1)+' column '+(k+1));
const DIRS=[[-1,0],[0,1],[1,0],[0,-1]];

/* Robot helpers: walls are placed only off a random monotone route, and a board is kept only if its
   shortest command program (F/L/R, BFS over position+heading) fits the level's command limit. */
function robotWalls(c,N,obstacles){
 const path=new Set();let r=0,col=0;path.add('0,0');
 while(r<N-1||col<N-1){if(r<N-1&&(col===N-1||c.rand()<0.5))r++;else col++;path.add(r+','+col)}
 const free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!path.has(i+','+j)&&!(i===N-1&&j===N-1))free.push(i+','+j);
 return new Set(c.mixed(free).slice(0,Math.min(obstacles,free.length)));
}
function robotMinCommands(N,walls,cap){
 const dist=new Map(['0,0,1'].map(k=>[k,0])),q=[[0,0,1]];
 for(let h=0;h<q.length;h++){
  const [r,c0,d]=q[h],k0=dist.get(r+','+c0+','+d);
  if(r===N-1&&c0===N-1)return k0;
  if(k0>=cap)continue;
  const next=[[r,c0,(d+3)%4],[r,c0,(d+1)%4]];
  const nr=r+DIRS[d][0],nc=c0+DIRS[d][1];
  if(nr>=0&&nc>=0&&nr<N&&nc<N&&!walls.has(nr+','+nc))next.push([nr,nc,d]);
  for(const s of next){const key=s.join(',');if(!dist.has(key)){dist.set(key,k0+1);q.push(s)}}
 }
 return Infinity;
}

/* ---------- 1. Robot Coding: build a command list, press Run, robot animates ----------
   Grid 3×3 → 6×6, obstacles 0 → 5, command limit 8 → 22. */
function gameRobot(c){
 const lvl=L(c),N=ramp(lvl,3,6),limit=ramp(lvl,8,22),obstacles=ramp(lvl,0,5),tr=c.tr;
 K.instruct(c,'🚶 आगाडि, ↶ बायाँ, ↷ दायाँ आदेश थपेर कार्यक्रम बनाउनुहोस्। ▶ Run थिचेर 🤖 लाई 🏁 सम्म पुर्‍याउनुहोस्। 🧱 मा नठोक्किनुहोस्।',
  'Build a program with 🚶 Forward, ↶ Left and ↷ Right, then press ▶ Run to bring 🤖 to 🏁 without hitting a 🧱. Max '+limit+' commands.');
 session(c,3,2,R=>{
  let walls=null;
  for(let tries=0;tries<200&&!walls;tries++){const w=robotWalls(c,N,obstacles);if(robotMinCommands(N,w,limit)<=limit)walls=w}
  // Without walls the shortest program is east-then-south (2N−1 commands), which always fits the limit.
  if(!walls)walls=new Set();
  const prog=[];let pos={r:0,c:0,d:1},running=false,attempts=0;
  const cells=[];const g=grid(N,N);
  for(let i=0;i<N;i++){cells.push([]);for(let j=0;j<N;j++){const cell=cellBtn(i,j,()=>{});cells[i].push(cell);g.append(cell)}}
  const paint=()=>{
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const k=i+','+j;let s='·';
    if(walls.has(k))s='🧱';
    if(i===N-1&&j===N-1)s='🏁';
    if(pos.r===i&&pos.c===j)s='🤖';
    cells[i][j].textContent=s;
    cells[i][j].className='g-button m-cell'+(walls.has(k)?' m-wall':'');
   }
  };
  const SYM={F:'🚶',L:'↶',R:'↷'};
  const progEl=K.el('p','m-program','');
  const showProg=()=>{progEl.textContent=prog.length?prog.map(x=>SYM[x]).join(' '):tr('(खाली कार्यक्रम)','(empty program)')};
  const add=x=>{
   if(running)return;
   if(prog.length>=limit){R.say(tr('अधिकतम आदेश पुगे।','Maximum commands reached.'));return}
   prog.push(x);showProg();
  };
  function run(){
   if(running)return;
   if(!prog.length){R.say(tr('पहिले आदेश थप्नुहोस्।','Add commands first.'));return}
   running=true;attempts++;let i=0;pos={r:0,c:0,d:1};paint();
   const fail=msg=>{running=false;K.sfx(false);R.say(msg);if(attempts>=3)R.fail(tr('❌ यो दौर छुट्यो।','❌ Round missed.'))};
   const step=()=>{
    if(R.isOver())return;
    if(i>=prog.length){fail(tr('🤖 अझै 🏁 मा पुगेन। आदेश मिलाउनुहोस्।','🤖 Not at 🏁 yet. Adjust the commands.'));return}
    const cmd=prog[i++];
    if(cmd==='L')pos.d=(pos.d+3)%4;
    else if(cmd==='R')pos.d=(pos.d+1)%4;
    else{
     const nr=pos.r+DIRS[pos.d][0],nc=pos.c+DIRS[pos.d][1];
     if(nr<0||nc<0||nr>=N||nc>=N){paint();fail(tr('💥 किनारा! ग्रिड बाहिर जानु हुँदैन।','💥 Edge! You cannot leave the grid.'));return}
     if(walls.has(nr+','+nc)){pos.r=nr;pos.c=nc;paint();fail(tr('💥 🧱 मा ठोक्कियो। अर्को बाटो खोज्नुहोस्।','💥 Bumped into a 🧱. Find another way.'));return}
     pos.r=nr;pos.c=nc;
    }
    paint();
    if(pos.r===N-1&&pos.c===N-1){running=false;R.pass(tr('🏁 पुग्यो! शाबास!','🏁 Reached it! Well done!'));return}
    c.later(step,400);
   };
   step();
  }
  const bar=K.el('div','g-tools');
  bar.append(K.btn(tr('🚶 अगाडि','🚶 Forward'),()=>add('F'),'g-button m-cmd'),
   K.btn(tr('↶ बायाँ','↶ Left'),()=>add('L'),'g-button m-cmd'),
   K.btn(tr('↷ दायाँ','↷ Right'),()=>add('R'),'g-button m-cmd'),
   K.btn('⌫',()=>{if(!running){prog.pop();showProg()}},'g-button m-cmd',tr('आदेश हटाउनुहोस्','Remove last')),
   K.btn('▶ Run',run,'g-button m-run'));
  paint();showProg();
  R.area.append(g,progEl,bar);
 });
}

/* ---------- 2. Maze Escape: walk to the exit; get the key first, then pass the door ----------
   Grid 3×3 → 6×6, rock density 20% → 40%. */
function gameMaze(c){
 const lvl=L(c),N=ramp(lvl,3,6),wallP=ramp(lvl,20,40)/100,tr=c.tr;
 K.instruct(c,'🧒 को लागि छेउको खानामा क्लिक गर्नुहोस् वा तीर किज चलाउनुहोस्। 🔑 लिएर मात्र 🚪 पार गर्न सकिन्छ। 🏁 मा पुग्नुहोस्।',
  'Tap a neighbouring square or use the arrow keys. Pick up the 🔑 first, then you can pass the 🚪. Reach 🏁.');
 session(c,3,2,R=>{
  // Monotone route from start to exit; key sits on it, door two steps later. Off-route cells may be rocks.
  const route=[[0,0]];let r=0,k=0;
  while(r<N-1||k<N-1){if(r<N-1&&(k===N-1||c.rand()<0.5))r++;else k++;route.push([r,k])}
  const kind=[];for(let i=0;i<N;i++){kind.push([]);for(let j=0;j<N;j++)kind[i].push(c.rand()<wallP?'rock':'floor')}
  route.forEach(([a,b])=>{kind[a][b]='floor'});
  const ki=1+K.rint(c,0,route.length-5);
  const [kr,kc]=route[ki],[dr,dc]=route[ki+2];
  kind[kr][kc]='key';kind[dr][dc]='door';kind[N-1][N-1]='exit';
  let pos=[0,0],hasKey=false,hits=0;
  const g=grid(N,N),cells=[];
  for(let i=0;i<N;i++){cells.push([]);for(let j=0;j<N;j++){const cell=cellBtn(i,j,()=>move(i,j));cells[i].push(cell);g.append(cell)}}
  const glyph={rock:'🧱',floor:'·',key:'🔑',door:'🚪',exit:'🏁'};
  const paint=()=>{
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    let s=glyph[kind[i][j]];
    if(pos[0]===i&&pos[1]===j)s='🧒';
    if(kind[i][j]==='door'&&hasKey)s='🚪';
    cells[i][j].textContent=s;
    cells[i][j].className='g-button m-cell'+(kind[i][j]==='rock'?' m-wall':'');
   }
  };
  function move(i,j){
   if(R.isOver())return;
   const dist=Math.abs(i-pos[0])+Math.abs(j-pos[1]);
   if(dist!==1)return;
   if(kind[i][j]==='rock'){hits++;K.sfx(false);R.say(tr('🧱 रोकियो। अर्को बाटो खोज्नुहोस्।','🧱 Rock in the way. Try another path.'));if(hits>=5)R.fail();return}
   if(kind[i][j]==='door'&&!hasKey){K.sfx(false);R.say(tr('🔒 पहिले 🔑 लिनुहोस्!','🔒 Get the 🔑 first!'));return}
   pos=[i,j];
   if(kind[i][j]==='key'){hasKey=true;kind[i][j]='floor';R.say(tr('🔑 चाबी मिल्यो!','🔑 You got the key!'));K.sfx(true)}
   paint();
   if(kind[i][j]==='exit'){R.pass(tr('🏁 बाहिर निस्कियो! शाबास!','🏁 You escaped! Well done!'))}
  }
  const onKey=e=>{
   if(R.isOver())return;
   const m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
   if(m){if(e.preventDefault)e.preventDefault();move(pos[0]+m[0],pos[1]+m[1])}
  };
  if(typeof document.addEventListener==='function'){document.addEventListener('keydown',onKey);c.cleanups.push(()=>document.removeEventListener('keydown',onKey))}
  paint();
  R.area.append(g);
 });
}

/* ---------- 3. Pattern Recognition: type the next number in the pattern ----------
   Rule families unlock by level: add (1–2) → multiply (3–4) → alternating / squares (5–6) → Fibonacci-style (7–10). */
const PATTERN_KINDS=lvl=>lvl<=2?['add']:lvl<=4?['add','mul']:lvl<=6?['mul','sq','alt']:['sq','alt','fib','mul'];
function makeSeq(c,kind,lvl){
 const s=[];
 if(kind==='add'){const a=K.rint(c,1,ramp(lvl,4,15)),d=K.rint(c,1,ramp(lvl,2,9));for(let i=0;i<5;i++)s.push(a+i*d);return {s,rule:{ne:'हरेक पटक '+d+' थप्नुहोस्',en:'Add '+d+' each time'}}}
 if(kind==='mul'){const a=K.rint(c,1,ramp(lvl,2,5)),m=K.rint(c,2,ramp(lvl,2,4));for(let i=0;i<5;i++)s.push(a*Math.pow(m,i));return {s,rule:{ne:'हरेक पटक '+m+' ले गुणा गर्नुहोस्',en:'Multiply by '+m+' each time'}}}
 if(kind==='sq'){const k=K.rint(c,1,ramp(lvl,2,6));for(let i=0;i<5;i++)s.push(Math.pow(i+k,2));return {s,rule:{ne:'वर्ग सङ्ख्या',en:'Square numbers'}}}
 if(kind==='alt'){const q=K.rint(c,1,ramp(lvl,2,5)),p=q+K.rint(c,2,ramp(lvl,4,9)),x=K.rint(c,2,ramp(lvl,8,30));let v=x;for(let i=0;i<5;i++){s.push(v);v+=(i%2===0?p:-q)}return {s,rule:{ne:'+'+p+' र −'+q+' पालैपालो',en:'+'+p+' then −'+q+', alternately'}}}
 const a=K.rint(c,1,ramp(lvl,2,6)),b=K.rint(c,1,ramp(lvl,3,9));s.push(a,b);while(s.length<5)s.push(s[s.length-1]+s[s.length-2]);
 return {s,rule:{ne:'अघिल्ला दुई जोड्नुहोस्',en:'Add the previous two'}};
}
function gamePattern(c){
 const lvl=L(c),kinds=PATTERN_KINDS(lvl),tr=c.tr;
 K.instruct(c,'ढाँचा हेर्नुहोस् र अर्को सङ्ख्या टाइप गर्नुहोस्।','Study the pattern and type the next number.');
 session(c,4,3,R=>{
  const kind=kinds[K.rint(c,0,kinds.length-1)];
  const {s,rule}=makeSeq(c,kind,lvl);
  const row=K.el('div','m-cards');
  s.slice(0,4).forEach(v=>row.append(K.el('div','m-card',String(v))));
  row.append(K.el('div','m-card m-blank','?'));
  const hintEl=K.el('p','g-instruction','');
  let wrongs=0;
  const kp=K.keypad(c,v=>{
   if(v===s[4]){R.pass(tr('✅ सही! ','✅ Correct! ')+s[4]);return}
   wrongs++;K.sfx(false);kp.clear();
   R.say(tr('❌ फेरि सोच्नुहोस्।','❌ Think again.'));
   if(wrongs>=1)hintEl.textContent=tr('💡 सङ्केत: ','💡 Hint: ')+tr(rule.ne,rule.en);
  });
  R.area.append(row,hintEl,kp.node);
  kp.focus();
 });
}

/* ---------- 4. Memory Challenge: Simon-style light sequence that grows ----------
   Pads 3 → 6, starting length 2 → 6, light speed slows less as levels rise. */
function gameMemory(c){
 const lvl=L(c),P=ramp(lvl,3,6),names=['🔴','🟢','🔵','🟡','🟣','🟠'],startLen=ramp(lvl,2,7),flash=ramp(lvl,650,300),tr=c.tr;
 K.instruct(c,'रङ बत्ती क्रम हेर्नुहोस्, त्यसपछि उही क्रममा थिच्नुहोस्। क्रम दिनदिनै लामो हुन्छ।','Watch the light order, then press the same colours in the same order. The sequence gets longer.');
 session(c,3,2,R=>{
  const len=startLen+R.idx;
  const seq=[];for(let i=0;i<len;i++)seq.push(K.rint(c,0,P-1));
  if(R.idx===0)c.game_seqLen=len;
  const pads=[],g=K.el('div','m-pads');
  g.style.gridTemplateColumns='repeat('+(P>=5?3:2)+',minmax(0,1fr))';
  let input=false,pos=0,tries=0;
  function press(k){
   if(!input||R.isOver())return;
   if(k===seq[pos]){
    pos++;K.sfx(true);
    if(pos===seq.length){input=false;R.pass(tr('✅ क्रम मिल्यो!','✅ Sequence matched!'))}
    else R.say(tr('✅ राम्रो! अर्को बत्ती...','✅ Good! Next light...'));
   }else{
    tries++;pos=0;input=false;K.sfx(false);
    if(tries>=2){R.fail(tr('❌ यो दौर छुट्यो।','❌ Round missed.'))}
    else{R.say(tr('❌ गलत। क्रम फेरि हेर्नुहोस्।','❌ Wrong. Watch the order again.'));c.later(()=>light(0),700)}
   }
  }
  for(let k=0;k<P;k++){const b=K.btn(names[k],()=>press(k),'g-button m-pad','Pad '+(k+1)+' '+['red','green','blue','yellow','purple','orange'][k]);pads.push(b);g.append(b)}
  function light(i){
   if(R.isOver())return;
   if(i>=seq.length){input=true;pos=0;R.say(tr('👉 अब तपाईंको पालो!','👉 Your turn!'));return}
   pads[seq[i]].className='g-button m-pad m-lit';K.sfx(true);
   c.later(()=>{pads[seq[i]].className='g-button m-pad';c.later(()=>light(i+1),Math.round(flash/2))},flash);
  }
  R.area.append(g);
  R.say(tr('👀 हेर्नुहोस्...','👀 Watch...'));
  c.later(()=>light(0),300);
 });
}

/* ---------- 5. Logic Puzzle: one star per row and column, no two touching ----------
   Grid 4×4 → 8×8; rounds 1 → 6; the number of starting stars shown falls from 4 to 1. */
function gamePuzzle(c){
 const lvl=L(c),N=ramp(lvl,4,8),rounds=ramp(lvl,1,6),hints=Math.min(N-1,Math.max(1,ramp(lvl,4,1))),tr=c.tr;
 K.instruct(c,'हरेक पङ्क्ति र स्तम्भमा ठ्याक्कै एउटा ⭐ राख्नुहोस्। दुई ⭐ एकअर्कासँग छुनु हुँदैन (तेर्सो, ठाडो वा तेस्रो कोण)।',
  'Place exactly one ⭐ in every row and every column. No two stars may touch, even diagonally.');
 session(c,rounds,Math.max(1,Math.ceil(rounds*2/3)),R=>{
  // Random valid solution: one star per row/column with column gaps >1 between neighbouring rows.
  let perm;
  do{perm=c.mixed([...Array(N).keys()])}while(perm.some((v,i)=>i>0&&Math.abs(v-perm[i-1])<=1));
  const locked=new Set(c.mixed([...Array(N).keys()]).slice(0,hints).map(r=>r+','+perm[r]));
  const star=[];for(let i=0;i<N;i++)star.push(Array(N).fill(false));
  locked.forEach(k=>{const [a,b]=k.split(',').map(Number);star[a][b]=true});
  const g=grid(N,N),cells=[];
  const paint=()=>{for(let i=0;i<N;i++)for(let j=0;j<N;j++){cells[i][j].textContent=star[i][j]?'⭐':'·';cells[i][j].className='g-button m-cell'+(locked.has(i+','+j)?' m-locked':'')}};
  function check(){
   const rows=Array(N).fill(0),cols=Array(N).fill(0);let count=0;
   for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(star[i][j]){rows[i]++;cols[j]++;count++}
   for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(star[i][j]){
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)if((a!==i||b!==j)&&a>=0&&b>=0&&a<N&&b<N&&star[a][b]){
     R.say(tr('❌ दुई ⭐ छुइएका छन्। एउटा हटाउनुहोस्।','❌ Two stars touch. Remove one.'));return false}
   }
   if(count<N)return false;
   const badRow=rows.findIndex(x=>x!==1),badCol=cols.findIndex(x=>x!==1);
   if(badRow>=0){R.say(tr('❌ पङ्क्ति '+(badRow+1)+' मा ठ्याक्कै एउटा ⭐ चाहिन्छ।','❌ Row '+(badRow+1)+' needs exactly one ⭐.'));return false}
   if(badCol>=0){R.say(tr('❌ स्तम्भ '+(badCol+1)+' मा ठ्याक्कै एउटा ⭐ चाहिन्छ।','❌ Column '+(badCol+1)+' needs exactly one ⭐.'));return false}
   return true;
  }
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const cell=cellBtn(i,j,()=>{
    if(R.isOver()||locked.has(i+','+j))return;
    star[i][j]=!star[i][j];K.sfx(star[i][j]);paint();
    if(check())R.pass(tr('✅ पजल मिल्यो!','✅ Puzzle solved!'));
   });
   cells[i]=cells[i]||[];cells[i][j]=cell;g.append(cell);
  }
  paint();
  R.area.append(g);
 });
}

/* ---------- 6. Block Programming: snap direction blocks (🔁 repeats the last block) to trace the dotted line ----------
   Line length 3 → 12 and board 4×4 → 7×7. The 🔁 repeat block appears from level 4 (loops introduced). */
function gameBlocks(c){
 const lvl=L(c),N=ramp(lvl,4,7),len0=ramp(lvl,3,12),loops=lvl>=4,tr=c.tr;
 const DIR={'⬆':[-1,0],'➡':[0,1],'⬇':[1,0],'⬅':[0,-1]};
 K.instruct(c,'⬆ ⬇ ⬅ ➡ ब्लक थिचेर बिन्दु भएको रेखा बनाउनुहोस्।'+(loops?' 🔁 ले अघिल्लो ब्लक एक पटक थप्छ।':'')+' ▶ Run ले रेखा कोर्छ।',
  'Tap ⬆ ⬇ ⬅ ➡ blocks to trace the dotted line.'+(loops?' 🔁 repeats the last block once.':'')+' ▶ Run draws the line.');
 session(c,3,2,R=>{
  // Self-avoiding walk from bottom-left: its cells form the target line. Shorten if the board is too tight.
  let walk=null;
  for(let want=len0;!walk&&want>=1;want--){
   for(let tries=0;tries<300&&!walk;tries++){
    const cellsW=[[N-1,0]],seen=new Set([(N-1)+',0']);
    for(let s=0;s<want;s++){
     const opts=Object.values(DIR).filter(([dr,dc])=>{const a=cellsW[cellsW.length-1][0]+dr,b=cellsW[cellsW.length-1][1]+dc;return a>=0&&b>=0&&a<N&&b<N&&!seen.has(a+','+b)});
     if(!opts.length)break;
     const [dr,dc]=opts[K.rint(c,0,opts.length-1)],last=cellsW[cellsW.length-1];
     cellsW.push([last[0]+dr,last[1]+dc]);seen.add((last[0]+dr)+','+(last[1]+dc));
    }
    if(cellsW.length===want+1)walk=cellsW;
   }
  }
  const target=new Set(walk.map(([a,b])=>a+','+b));
  const g=grid(N,N),cells=[];
  for(let i=0;i<N;i++){cells.push([]);for(let j=0;j<N;j++){
   const isT=target.has(i+','+j),isS=i===N-1&&j===0;
   const cell=K.btn(isS?'🟢':isT?'▫':'·',()=>{},'g-button m-cell'+(isT?' m-target':''),(isT?'Target row ':'Cell row ')+(i+1)+' column '+(j+1));
   cells[i].push(cell);g.append(cell);
  }}
  const prog=[];let attempts=0,running=false;
  const progEl=K.el('p','m-program','');
  const showProg=()=>{progEl.textContent=prog.length?prog.join(' '):tr('(खाली)','(empty)')};
  function run(){
   if(running||R.isOver())return;
   if(!prog.length){R.say(tr('पहिले ब्लक थप्नुहोस्।','Add blocks first.'));return}
   attempts++;
   const moves=[];prog.forEach(b=>{if(b==='🔁'){if(moves.length)moves.push(moves[moves.length-1])}else moves.push(b)});
   let pr=N-1,pc=0,off=0,painted=new Set([(N-1)+',0']);
   for(const m of moves){const [dr,dc]=DIR[m];const nr=pr+dr,nc=pc+dc;
    if(nr<0||nc<0||nr>=N||nc>=N){break}
    pr=nr;pc=nc;painted.add(nr+','+nc);if(!target.has(nr+','+nc))off++;
   }
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const k=i+','+j,isS=i===N-1&&j===0;
    cells[i][j].textContent=isS?'🟢':painted.has(k)?(target.has(k)?'✏️':'❌'):target.has(k)?'▫':'·';
   }
   const complete=[...target].every(k=>painted.has(k))&&off===0&&painted.size===target.size;
   if(complete){R.pass(tr('✅ रेखा मिल्यो! शाबास!','✅ The line matches! Well done!'));return}
   if(off>0)R.say(tr('❌ रेखा बाहिर गयो। ❌ चिन्ह हेर्नुहोस्।','❌ The pen went off the line. See the ❌.'));
   else R.say(tr('❌ रेखा अपूरो छ। बाँकी बिन्दु भर्नुहोस्।','❌ The line is incomplete. Fill the remaining dots.'));
   if(attempts>=3)R.fail();
  }
  const bar=K.el('div','g-tools');
  const symbols=['⬆','⬇','⬅','➡'].concat(loops?['🔁']:[]);
  symbols.forEach(b=>bar.append(K.btn(b,()=>{if(!running){prog.push(b);showProg()}},'g-button m-cmd',b)));
  bar.append(K.btn('⌫',()=>{prog.pop();showProg()},'g-button m-cmd',tr('हटाउनुहोस्','Remove last')),K.btn('▶ Run',run,'g-button m-run'));
  showProg();
  R.area.append(g,progEl,bar);
 });
}

/* ---------- 7. Traffic Control: choose the green road each second; cars queue; honk if they wait too long ----------
   Cars 4 → 12; waiting limit and honk allowance tighten from 3 → 1. A generated schedule is kept only if
   the rule "give green to the road with more waiting cars" clears every car within the allowance. */
function trafficPolicy(q){const ns=q.N.length+q.S.length,ew=q.E.length+q.W.length;return ew>ns?'EW':'NS'}
function simulateTraffic(arrivals,cars,waitMax,allowed){
 const queues={N:[],S:[],E:[],W:[]},groups={NS:['N','S'],EW:['E','W']},T=arrivals.length;
 let honks=0,passed=0,t=0;
 for(;t<T+cars*3;t++){
  const green=trafficPolicy(queues);
  if(arrivals[t])queues[arrivals[t]].push(t);
  groups[green].forEach(d=>{if(queues[d].length){const at=queues[d].shift();if(t-at>waitMax)honks++;passed++}});
  if(t>=T-1&&Object.values(queues).every(x=>!x.length))break;
 }
 return {ok:passed===cars&&honks<=allowed&&Object.values(queues).every(x=>!x.length),honks};
}
function gameTraffic(c){
 const lvl=L(c),cars=ramp(lvl,4,13),waitMax=ramp(lvl,3,1),allowed=ramp(lvl,3,1),tr=c.tr;
 K.instruct(c,'🟢 NS या 🟢 EW बत्ती छान्नुहोस्, त्यसपछि ▶ Next सेकेन्ड थिच्नुहोस्। हरेक हरियो बाटोबाट एक गाडी जान्छ। '+waitMax+' सेकेन्डभन्दा बढी कुर्ने गाडीले 📢 गर्छ।',
  'Choose the green road (🟢 NS or 🟢 EW), then press ▶ Next second. One car per green road passes each second. Cars waiting over '+waitMax+' seconds honk 📢.');
 session(c,1,1,R=>{
  const T=cars+2;let arrivals=null;
  for(let k=0;k<80;k++){
   const arr=Array(T).fill(null);
   c.mixed([...Array(T).keys()]).slice(0,cars).forEach(s=>{arr[s]=['N','S','E','W'][K.rint(c,0,3)]});
   arrivals=arr;
   if(simulateTraffic(arr,cars,waitMax,allowed).ok)break;
  }
  const queues={N:[],S:[],E:[],W:[]};
  const groups={NS:['N','S'],EW:['E','W']};
  let time=0,green=null,honks=0,passed=0,over=false;
  const lines=K.el('p','g-caption','');
  const info=K.el('p','g-status','');
  const render=()=>{lines.textContent=['N','S','E','W'].map(d=>d+': '+(queues[d].length?'🚗'.repeat(queues[d].length):'-')).join('   ');
   info.textContent=tr('⏱ सेकेन्ड ','⏱ Second ')+time+' · 📢 '+honks+' / '+allowed+' · ✅ '+passed+' / '+cars};
  const pick=(g)=>{green=green===g?null:g;greenBtns.forEach(b=>b.className='g-button m-cmd'+(b.g===green?' m-go':''));render()};
  const greenBtns=[
   Object.assign(K.btn('🟢 NS',()=>pick('NS'),'g-button m-cmd'),{g:'NS'}),
   Object.assign(K.btn('🟢 EW',()=>pick('EW'),'g-button m-cmd'),{g:'EW'})
  ];
  function advance(){
   if(over||R.isOver())return;
   if(!green&&Object.values(queues).some(q=>q.length)){K.sfx(false);R.say(tr('🚦 पहिले हरियो बाटो छान्नुहोस्।','🚦 Choose a green road first.'));return}
   if(arrivals[time])queues[arrivals[time]].push(time);
   if(green)groups[green].forEach(d=>{if(queues[d].length){const at=queues[d].shift();if(time-at>waitMax)honks++;passed++}});
   time++;render();
   if(time>=T&&Object.values(queues).every(q=>!q.length)){
    over=true;
    if(honks<=allowed)R.pass(tr('🚦 सबै गाडी सुरक्षित पार भए!','🚦 All cars crossed safely!'));
    else R.fail(tr('📢 धेरै हर्न बज्यो। फेरि प्रयास गर्नुहोस्।','📢 Too many honks. Try again.'));
    return;
   }
   if(time>T+cars*3){over=true;R.fail()}
  }
  const bar=K.el('div','g-tools');
  greenBtns.forEach(b=>bar.append(b));
  bar.append(K.btn(tr('▶ अर्को सेकेन्ड','▶ Next second'),advance,'g-button m-run'));
  render();
  R.area.append(lines,info,bar);
 });
}

/* ---------- 8. Puzzle Building: fit numbered pieces into the board (turn, then tap the top-left start) ----------
   Board 2×3 → 6×8; piece length 2 → 5. */
function gameBuilding(c){
 const lvl=L(c),Rw=ramp(lvl,2,6),Cl=ramp(lvl,3,8),maxLen=ramp(lvl,2,5),tr=c.tr;
 K.instruct(c,'हरेक टुक्रा उही नम्बरको खानामा फिट गर्नुहोस्: पहिले टुक्रा छान्नुहोस्, ↻ ले घुमाउनुहोस्, त्यसपछि सुरु खानामा (माथि-बायाँ) थिच्नुहोस्।',
  'Each piece belongs to the squares with its number. Select a piece, turn it with ↻, then tap the top-left square of its number.');
 session(c,1,1,R=>{
  const owner=[];for(let i=0;i<Rw;i++)owner.push(Array(Cl).fill(-1));
  const pieces=[];
  for(let i=0;i<Rw;i++)for(let j=0;j<Cl;j++){
   if(owner[i][j]>=0)continue;
   const horiz=c.rand()<0.5,want=K.rint(c,1,maxLen);
   const cellsP=[];
   for(let s=0;s<want;s++){const a=horiz?i:i+s,b=horiz?j+s:j;if(a>=Rw||b>=Cl||owner[a][b]>=0)break;cellsP.push([a,b])}
   if(!cellsP.length)cellsP.push([i,j]);
   const id=pieces.length;
   cellsP.forEach(([a,b])=>{owner[a][b]=id});
   pieces.push({cells:cellsP,orient:cellsP.length>1&&cellsP[0][0]===cellsP[1][0]?'h':cellsP.length>1?'v':'h',cur:c.rand()<0.5?'h':'v',placed:false});
  }
  const boardEl=grid(Rw,Cl),cellEls=[];
  for(let i=0;i<Rw;i++){cellEls.push([]);for(let j=0;j<Cl;j++){
   const cell=cellBtn(i,j,()=>place(i,j));
   cellEls[i].push(cell);boardEl.append(cell);
  }}
  let sel=null;
  const tray=K.el('div','m-cards');
  const trayBtns=pieces.map((p,k)=>{
   const b=K.btn('',()=>{if(!p.placed){sel=k;refresh();R.say(tr('🧩 टुक्रा '+(k+1)+' छानियो। ↻ ले घुमाउनुहोस्।','🧩 Piece '+(k+1)+' selected. Turn with ↻ if needed.'))}},'g-button m-piece','Piece '+(k+1));
   tray.append(b);return b;
  });
  const turn=K.btn('↻',()=>{if(sel!==null&&!pieces[sel].placed){const p=pieces[sel];if(p.cells.length>1)p.cur=p.cur==='h'?'v':'h';refresh()}},'g-button m-cmd',tr('घुमाउनुहोस्','Turn'));
  function refresh(){
   pieces.forEach((p,k)=>{
    const len=p.cells.length;
    const pic=p.cur==='h'?'━'.repeat(len):'┃'.repeat(len);
    trayBtns[k].textContent=(p.placed?'✔ ':'')+'#'+(k+1)+' '+pic;
    trayBtns[k].className='g-button m-piece'+(sel===k?' m-go':'')+(p.placed?' m-locked':'');
   });
   for(let i=0;i<Rw;i++)for(let j=0;j<Cl;j++){
    const p=pieces[owner[i][j]];
    cellEls[i][j].textContent=p.placed?'✔':String(owner[i][j]+1);
    cellEls[i][j].className='g-button m-cell'+(p.placed?' m-locked':'');
   }
  }
  function place(i,j){
   if(R.isOver())return;
   if(sel===null){R.say(tr('पहिले टुक्रा छान्नुहोस्।','Select a piece first.'));return}
   const k=sel,p=pieces[k],len=p.cells.length;
   if(p.placed)return;
   const start=p.cells[0];
   if(i!==start[0]||j!==start[1]){K.sfx(false);R.say(tr('❌ टुक्रा '+(k+1)+' को सुरु खाना माथि-बायाँ हो।','❌ Piece '+(k+1)+' starts at its top-left square.'));return}
   if(len>1&&p.cur!==p.orient){K.sfx(false);R.say(tr('❌ टुक्रा घुमाउनुहोस् (↻)।','❌ Turn the piece with ↻.'));return}
   p.placed=true;sel=null;K.sfx(true);refresh();
   R.say(tr('✅ राम्रो!','✅ Good fit!'));
   if(pieces.every(x=>x.placed))R.pass(tr('🧩 पजल बन्यो!','🧩 Puzzle built!'));
  }
  refresh();
  R.area.append(boardEl,tray,turn);
 });
}

/* ---------- 9. Treasure Adventure: collect every coin, then reach the chest within the step budget ----------
   Board 3×3 → 6×6, coins 1 → 4, step slack 4 → 1, rocks 10% → 25%. */
function gameTreasure(c){
 const lvl=L(c),N=ramp(lvl,3,6),coinN=ramp(lvl,1,4),slack=ramp(lvl,4,1),rockP=ramp(lvl,10,25)/100,tr=c.tr;
 K.instruct(c,'🧒 को लागि छेउको खानामा जानुहोस्। सबै 🪙 उठाउनुहोस्, त्यसपछि 🎁 मा पुग्नुहोस्। 🪨 मा जान सकिँदैन। कदम सीमाभित्र राख्नुहोस्।',
  'Walk to neighbouring squares. Collect every 🪙, then reach 🎁 within the step budget. You cannot cross 🪨.');
 session(c,2,2,R=>{
  let rock,coins,start=[0,0],chest=[N-1,N-1];
  const key=(a,b)=>a+','+b;
  const bfs=(from,to,blocked)=>{
   const dist=new Map([[key(from[0],from[1]),0]]),q=[from];
   while(q.length){const [a,b]=q.shift();const d=dist.get(key(a,b));
    for(const [dr,dc] of DIRS){const na=a+dr,nb=b+dc;
     if(na<0||nb<0||na>=N||nb>=N)continue;
     const k2=key(na,nb);if(dist.has(k2)||blocked.has(k2))continue;
     if(na===to[0]&&nb===to[1]){dist.set(k2,d+1);continue}
     dist.set(k2,d+1);q.push([na,nb]);
    }
   }
   return dist.get(key(to[0],to[1]));
  };
  let budget=0,tries=0;
  do{
   tries++;
   rock=new Set();
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){if((i===0&&j===0)||(i===N-1&&j===N-1))continue;if(c.rand()<rockP)rock.add(key(i,j))}
   const free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k2=key(i,j);if(!rock.has(k2)&&k2!==key(0,0)&&k2!==key(N-1,N-1))free.push([i,j])}
   coins=c.mixed(free).slice(0,coinN);
   // Shortest legal tour: all coins in some order, chest last; the chest is blocked until the end.
   const pts=[start,...coins];
   let best=Infinity;
   const perm=(arr)=>arr.length<=1?[arr]:arr.flatMap((x,i)=>perm([...arr.slice(0,i),...arr.slice(i+1)]).map(p=>[x,...p]));
   const blockedChest=new Set([...rock,key(N-1,N-1)]);
   for(const order of perm(coins.map((_,i)=>i))){
    let total=0,cur=start,ok=true;
    for(const idx of order){const d=bfs(cur,coins[idx],blockedChest);if(d===undefined){ok=false;break}total+=d;cur=coins[idx]}
    if(!ok)continue;
    const dc=bfs(cur,chest,rock);
    if(dc===undefined)continue;
    best=Math.min(best,total+dc);
   }
   if(best<Infinity){budget=best+slack}else budget=0;
   if(tries>200)break;
  }while(!budget);
  let pos=[0,0],got=new Set(),steps=0;
  const g=grid(N,N),cells=[];
  for(let i=0;i<N;i++){cells.push([]);for(let j=0;j<N;j++){const cell=cellBtn(i,j,()=>move(i,j));cells[i].push(cell);g.append(cell)}}
  const info=K.el('p','g-status','');
  const coinKey=new Set(coins.map(([a,b])=>key(a,b)));
  const paint=()=>{
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const k2=key(i,j);let s='·';
    if(rock.has(k2))s='🪨';
    else if(coinKey.has(k2)&&!got.has(k2))s='🪙';
    if(i===N-1&&j===N-1)s=got.size===coins.length?'🎁':'🔒';
    if(pos[0]===i&&pos[1]===j)s='🧒';
    cells[i][j].textContent=s;cells[i][j].className='g-button m-cell'+(rock.has(k2)?' m-wall':'');
   }
   info.textContent=tr('👣 कदम: ','👣 Steps: ')+steps+' / '+budget+' · 🪙 '+got.size+' / '+coins.length;
  };
  function move(i,j){
   if(R.isOver())return;
   if(Math.abs(i-pos[0])+Math.abs(j-pos[1])!==1)return;
   if(rock.has(key(i,j))){K.sfx(false);R.say(tr('🪨 चट्टान छ। अर्को बाटो खोज्नुहोस्।','🪨 A rock blocks the way.'));return}
   if(i===N-1&&j===N-1&&got.size<coins.length){K.sfx(false);R.say(tr('🔒 पहिले सबै 🪙 उठाउनुहोस्!','🔒 Collect all 🪙 first!'));return}
   pos=[i,j];steps++;
   if(coinKey.has(key(i,j))&&!got.has(key(i,j))){got.add(key(i,j));K.sfx(true);R.say(tr('🪙 सिक्का उठायो!','🪙 Coin collected!'))}
   paint();
   if(steps>budget){R.fail(tr('👣 कदम सकियो। फेरि योजना बनाउनुहोस्।','👣 Out of steps. Plan the route again.'));return}
   if(i===N-1&&j===N-1){R.pass(tr('🎁 खजाना भेटियो!','🎁 Treasure found!'))}
  }
  paint();
  R.area.append(g,info);
 });
}

/* ---------- 10. Problem Solving Quest: two-step word problems, keypad answers, hints ----------
   Number ranges grow with level; one problem type at levels 1–2, three types from level 6;
   a third calculation step appears from level 8. */
function gameProblem(c){
 const lvl=L(c),tr=c.tr;
 const ra=[ramp(lvl,2,5),ramp(lvl,4,13)],rb=[ramp(lvl,2,5),ramp(lvl,4,9)];
 const kinds=lvl<=2?1:lvl<=5?2:3;
 K.instruct(c,'समस्या दुई चरणमा हल गर्नुहोस्। पहिलो उत्तर लेखेपछि दोस्रो प्रश्न आउँछ। 💡 सङ्केत थिच्न सक्नुहुन्छ।',
  'Solve each word problem in two steps. Type the first answer, then the second. Tap 💡 for a hint.');
 session(c,3,2,R=>{
  const A=K.rint(c,ra[0],ra[1]),B=K.rint(c,rb[0],rb[1]);
  const kind=K.rint(c,0,kinds-1);
  let text,steps;
  if(kind===0){
   const C=K.rint(c,1,A*B-1),rest=A*B-C;
   const D=lvl>=8&&rest>1?K.rint(c,1,rest-1):0;
   text={en:A+' bags have '+B+' apples each. '+C+' apples are eaten.'+(D?' Then '+D+' more are eaten.':'')+' How many apples are left?',ne:A+' वटा झोलामा प्रत्येकमा '+B+' वटा स्याउ छन्। '+C+' वटा खाइयो।'+(D?' अनि '+D+' वटा अझै खाइयो।':'')+' कति बाँकी छन्?'};
   steps=[{q:{en:'How many apples in all?',ne:'जम्मा कति स्याउ छन्?'},a:A*B,f:A+' × '+B},{q:{en:'How many are left?',ne:'कति बाँकी छन्?'},a:A*B-C,f:A*B+' − '+C}];
   if(D)steps.push({q:{en:'How many now?',ne:'अब कति?'},a:rest-D,f:rest+' − '+D});
  }else if(kind===1){
   const C=K.rint(c,1,A+B-1);
   text={en:'Ram has '+A+' stickers. He gets '+B+' more and gives '+C+' to a friend. How many does he have now?',ne:'रामसँग '+A+' वटा स्टिकर छन्। उसले '+B+' थप पायो र '+C+' साथीलाई दियो। अब कति छन्?'};
   steps=[{q:{en:'How many after getting more?',ne:'थप पाएपछि कति?'},a:A+B,f:A+' + '+B},{q:{en:'How many now?',ne:'अब कति?'},a:A+B-C,f:(A+B)+' − '+C}];
  }else{
   const total=A*B;let divs=[];for(let d=2;d<=total;d++)if(total%d===0)divs.push(d);
   const C=divs.length?divs[K.rint(c,0,divs.length-1)]:1;
   text={en:A+' boxes have '+B+' pencils each. They are shared equally among '+C+' children. How many pencils does each child get?',ne:A+' वटा बाकसमा प्रत्येकमा '+B+' वटा पेन्सिल छन्। '+C+' जना बालबालिकालाई बराबर बाँडियो। प्रत्येकले कति पाउँछ?'};
   steps=[{q:{en:'How many pencils in all?',ne:'जम्मा कति पेन्सिल?'},a:total,f:A+' × '+B},{q:{en:'How many each?',ne:'प्रत्येकलाई कति?'},a:total/C,f:total+' ÷ '+C}];
  }
  const prompt=K.el('p','g-caption',c.tr(text.ne,text.en));
  const stepEl=K.el('p','g-status','');
  const hintEl=K.el('p','g-instruction','');
  let si=0;
  const kp=K.keypad(c,v=>{
   const s=steps[si];
   if(v===s.a){
    K.sfx(true);si++;hintEl.textContent='';
    if(si>=steps.length){R.pass(tr('✅ समस्या हल भयो!','✅ Problem solved!'));return}
    R.say(tr('✅ चरण सही! अब अर्को।','✅ Step correct! Now the next one.'));
    show();
   }else{K.sfx(false);kp.clear();R.say(tr('❌ फेरि हिसाब गर्नुहोस्।','❌ Recalculate.'))}
  });
  const hintBtn=K.btn('💡 '+tr('सङ्केत','Hint'),()=>{
   const s=steps[si];
   hintEl.textContent=tr('💡 हिसाब: ','💡 Calculate: ')+s.f;
  },'g-button m-cmd');
  function show(){
   const s=steps[si];
   stepEl.textContent=tr('चरण ','Step ')+(si+1)+' / '+steps.length+': '+c.tr(s.q.ne,s.q.en);
  }
  show();
  R.say(tr('📖 समस्या पढ्नुहोस्।','📖 Read the problem.'));
  R.area.append(prompt,stepEl,kp.node,hintBtn,hintEl);
  kp.focus();
 });
}

const GAMES={
 'logic-robot':gameRobot,'logic-maze':gameMaze,'logic-pattern':gamePattern,'logic-memory':gameMemory,
 'logic-puzzle':gamePuzzle,'logic-blocks':gameBlocks,'logic-traffic':gameTraffic,'logic-building':gameBuilding,
 'logic-treasure':gameTreasure,'logic-problem':gameProblem
};
root.BalLogicGames={MODES,META,run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown logic mini-game: '+mode);fn(ctx)}};
})(window);
