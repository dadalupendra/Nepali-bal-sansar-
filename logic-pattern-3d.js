/* Pattern Recognition in 3D (Logic & Coding): a row of 3D shapes with a "?" at the end. Tap the shape that comes
   next (or tap its button). Same goal as the 2D game (logic-games.js, gamePattern): four rounds, three right first
   tries wins, and a wrong tap is gentle (the hint appears after the second try). Pattern families by level:
   1–2 AB (ABAB…), 3–4 AAB (AABAAB…), 5–7 ABC (ABCABC…), 8–10 ABBC (ABBCABBC…). Levels 6 and up show four choices.
   Uses three-kit.js; if WebGL is unavailable or Three.js fails to load, the 2D game runs. No tracking. */
(function(root){
'use strict';
const K=root.BalGameKit;
const MODES=['logic-pattern-3d'];
const ROUNDS=4;

const META={
 'logic-pattern-3d':{nameEn:'Pattern Recognition (3D)',nameNe:'ढाँचा पहिचान (3D)',gameEn:'What Comes Next (3D)',gameNe:'अर्को के आउँछ (3D)',color:'sky',scene:['WHAT COMES NEXT?','🟥 🔵 🟥 ?',['#cfe9fb','#eef7ff']]}
};

/* Shapes: each has a Nepali and English name, a colour and a geometry. */
const SHAPES=[
 {id:'cube',ne:'घन',en:'Cube',color:0xe53935,geo:T=>new T.BoxGeometry(0.3,0.3,0.3)},
 {id:'ball',ne:'गोला',en:'Ball',color:0x1e88e5,geo:T=>new T.SphereGeometry(0.17,20,14)},
 {id:'cone',ne:'शंकु',en:'Cone',color:0x43a047,geo:T=>new T.ConeGeometry(0.19,0.36,20)},
 {id:'cyl',ne:'बेलन',en:'Cylinder',color:0xfdd835,geo:T=>new T.CylinderGeometry(0.15,0.15,0.34,20)},
 {id:'gem',ne:'हीरा',en:'Diamond',color:0x8e24aa,geo:T=>new T.OctahedronGeometry(0.2,0)},
 {id:'ring',ne:'डोनट',en:'Donut',color:0xff7043,geo:T=>new T.TorusGeometry(0.14,0.06,12,24)}
];

/* Pattern families: the unit repeats; the fifth item is the answer. */
const KINDS=lvl=>lvl<=2?['AB']:lvl<=4?['AAB']:lvl<=7?['ABC']:['ABBC'];
const SYMBOLS={AB:2,AAB:2,ABC:3,ABBC:3};
const RULE={
 AB:{ne:'पहिलो दुई दोहोरिन्छन्',en:'The first two repeat'},
 AAB:{ne:'दुई उस्तै, त्यसपछि फरक',en:'Two the same, then a different one'},
 ABC:{ne:'पहिलो तीन दोहोरिन्छन्',en:'The first three repeat'},
 ABBC:{ne:'पहिलो चार दोहोरिन्छन्',en:'The first four repeat'}
};
const UNIT={AB:'AB',AAB:'AAB',ABC:'ABC',ABBC:'ABBC'};

function shuffleList(c,list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=K.rint(c,0,i);[a[i],a[j]]=[a[j],a[i]]}
 return a;
}

/* A round: five items (four shown, one answer) and the choices. */
function makeRound(c,lvl){
 const kind=KINDS(lvl)[K.rint(c,0,KINDS(lvl).length-1)];
 const picks=shuffleList(c,SHAPES).slice(0,SYMBOLS[kind]);
 const unit=UNIT[kind].split('').map(ch=>picks['ABC'.indexOf(ch)]);
 const seq=[];for(let i=0;i<5;i++)seq.push(unit[i%unit.length]);
 const answer=seq[4];
 const count=lvl>=6?4:3;
 const others=shuffleList(c,SHAPES.filter(s=>s.id!==answer.id));
 const choices=shuffleList(c,[answer,...others.slice(0,count-1)]);
 return{kind,shown:seq.slice(0,4),answer,choices,rule:RULE[kind]};
}

function build(THREE,c,stage3,board){
 const {tr,stage,finish}=c,lvl=stage.level;
 const scene=stage3.scene;
 scene.add(new THREE.HemisphereLight(0xffffff,0x8899bb,1.0));
 const sun=new THREE.DirectionalLight(0xffffff,0.9);sun.position.set(2,3,4);scene.add(sun);
 const mat=(color,extra)=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:0.5},extra||{}));
 /* Two shelves: the pattern row and the choice row. */
 const shelf1=new THREE.Mesh(new THREE.BoxGeometry(3.4,0.08,0.5),mat(0xd7b98e));shelf1.position.set(0,0.02,-0.1);scene.add(shelf1);
 const shelf2=new THREE.Mesh(new THREE.BoxGeometry(3.4,0.08,0.5),mat(0xd7b98e));shelf2.position.set(0,-0.95,-0.1);scene.add(shelf2);
 /* The "?" slot: a translucent box that the answer moves into. */
 const slotX=1.2,slotY=0.3;
 const slot=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.34,0.34),mat(0xb0bec5,{transparent:true,opacity:0.3}));slot.position.set(slotX,slotY,0);scene.add(slot);

 const eq=K.el('p','g-caption','');
 const hintEl=K.el('p','g-caption m-hint','');
 const ctl=K.el('div','m-cards');
 board.append(eq,hintEl,ctl);
 const st=K.status(c);

 let idx=0,score=0,firstTry=true,wrongs=0,busy=true,done=false,items=[],group=null,round=null,moving=null,shakeT=0,shakeItem=null;
 const t0=performance.now();

 function shapeMesh(s){
  const m=new THREE.Mesh(s.geo(THREE),mat(s.color,{roughness:0.4}));
  return m;
 }
 function clearRound(){
  if(group){scene.remove(group);group=null}
  items=[];
 }
 function drawChoices(){
  ctl.replaceChildren();
  round.choices.forEach((s,i)=>{
   ctl.append(K.btn(tr(s.ne,s.en),()=>pick(i),'g-button m-choice'));
  });
 }
 function newRound(){
  clearRound();
  round=makeRound(c,lvl);
  group=new THREE.Group();scene.add(group);
  round.shown.forEach((s,i)=>{
   const g=new THREE.Group();g.add(shapeMesh(s));g.position.set(-1.2+i*0.6,slotY,0);group.add(g);items.push({g,s,base:{x:-1.2+i*0.6,y:slotY},kind:'row'});
  });
  /* Choices along the lower shelf; each choice has its own group and index. */
  const n=round.choices.length,spacing=n===3?0.6:0.45;
  round.choices.forEach((s,i)=>{
   const x=(i-(n-1)/2)*spacing;
   const g=new THREE.Group();g.add(shapeMesh(s));g.position.set(x,-0.6,0);group.add(g);items.push({g,s,base:{x,y:-0.6},kind:'choice',index:i});
  });
  eq.textContent=tr('पङ्क्ति: ','Row: ')+round.shown.map(s=>tr(s.ne,s.en)).join(', ')+', ?';
  hintEl.textContent='';
  wrongs=0;firstTry=true;busy=false;
  drawChoices();
  st.textContent=tr('दौर ','Round ')+(idx+1)+' / '+ROUNDS+' · ⭐ '+score;
 }
 function pick(i){
  if(busy||done)return;
  const s=round.choices[i];
  const item=items.find(it=>it.kind==='choice'&&it.index===i);
  if(s.id===round.answer.id){
   busy=true;
   if(firstTry)score++;
   K.sfx(true);
   st.textContent=tr('✅ सही! ','✅ Correct! ')+tr(s.ne,s.en);
   moving={item,to:{x:slotX,y:slotY},t:0};
   ctl.replaceChildren();
   idx++;
   if(idx===ROUNDS){
    done=true;
    c.later(()=>finish(score>=3,score,ROUNDS,{stars:score>=4?3:score>=3?2:1,timeMs:Math.round(performance.now()-t0),gameId:stage.id}),1100);
    return;
   }
   c.later(newRound,1100);
  }else{
   firstTry=false;wrongs++;K.sfx(false);
   shakeItem=item;shakeT=0.5;
   st.textContent=tr('❌ फेरि सोच्नुहोस्।','❌ Think again.');
   if(wrongs>=2)hintEl.textContent=tr('💡 सङ्केत: ','💡 Hint: ')+tr(round.rule.ne,round.rule.en);
  }
 }

 /* Taps in the scene: nearest choice within reach. */
 stage3.canvas.addEventListener('pointerdown',e=>{
  if(busy||done||!round)return;
  const p=stage3.pointerToPlane(e,0);if(!p)return;
  let best=-1,bd=Infinity;
  items.forEach(it=>{if(it.kind!=='choice')return;const d=Math.hypot(it.base.x-p.x,it.base.y-p.y);if(d<bd){bd=d;best=it.index}});
  if(best<0||bd>0.35)return;
  pick(best);
 });

 let last=null;
 stage3.start(t=>{
  const dt=last===null?0:Math.min(0.1,Math.max(0,t-last));last=t;
  items.forEach((it,i)=>{
   it.g.rotation.y+=dt*(0.6+0.1*(i%3));
   if(it.kind==='choice'){it.g.position.y+=(it.base.y+Math.sin(t*2+i)*0.02-it.g.position.y)*0.2}
  });
  if(moving){
   moving.t+=dt;
   const g=moving.item.g;
   g.position.x+=(moving.to.x-g.position.x)*0.15;
   g.position.y+=(moving.to.y-g.position.y)*0.15;
   if(moving.t>0.6){moving=null}
  }
  if(shakeT>0&&shakeItem){shakeT-=dt;shakeItem.g.position.x=shakeItem.base.x+Math.sin(shakeT*40)*0.04}
  else if(shakeItem){shakeItem.g.position.x=shakeItem.base.x;shakeItem=null}
  stage3.render();
 });
 newRound();
}

function gamePattern3D(c){
 const {host,tr}=c;
 let cancelled=false,stage3=null;
 K.instruct(c,'ढाँचा हेर्नुहोस् र अर्को आकार छान्नुहोस्। आकार थिचेर वा बटन थिचेर उत्तर दिनुहोस्।',
  'Study the row and tap the shape that comes next, or press its button.');
 if(!root.BalThreeKit.hasWebGL()){fallback2D(c);return}
 const loading=K.el('p','g-status',tr('3D दृश्य लोड हुँदैछ…','Loading the 3D scene…'));
 host.append(loading);
 root.BalThreeKit.load().then(THREE=>{
  if(cancelled)return;
  loading.remove();
  const board=K.board(c);
  stage3=root.BalThreeKit.createStage(THREE,board,{bg:0xeef7ff,fov:40,camZ:4.2});
  build(THREE,c,stage3,board);
 }).catch(()=>{
  if(cancelled)return;
  host.replaceChildren();
  fallback2D(c);
 });
 c.cleanups.push(()=>{cancelled=true;if(stage3)stage3.dispose()});
}

function fallback2D(c){
 root.BalLogicGames.run('logic-pattern',c);
}

const GAMES={'logic-pattern-3d':gamePattern3D};
root.BalPattern3D={MODES,META,
 run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown 3D logic mode: '+mode);return fn(ctx)}};
})(window);
