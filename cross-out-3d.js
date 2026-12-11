/* Subtraction Mountain in 3D (Cross Out and Count): apples and stones on a mountain trail.
   Same rules as the 2D game (math-games.js, gameCrossout): cross out b of a items, tap a crossed item to
   undo, then type a − b. Four rounds; 3 right first tries = win. Each correct answer moves the climber up the
   mountain. Uses the shared three-kit.js. If WebGL is unavailable or Three.js fails to load, the 2D game runs.
   No tracking, no external requests. */
(function(root){
'use strict';
const K=root.BalGameKit;
const MODES=['math-crossout-3d'];
const ROUNDS=4;

const META={
 'math-crossout-3d':{nameEn:'Subtraction Mountain (3D)',nameNe:'घटाउ डाँडा (3D)',gameEn:'Cross Out and Count (3D)',gameNe:'काटेर गन्नुहोस् (3D)',color:'orange',scene:['SUBTRACTION MOUNTAIN','🍎🍎🍎',['#ffe6c7','#fff6ea']]}
};

/* Fallback: the existing 2D game with the same stage and rules. */
function fallback2D(c){
 root.BalMathGames.run('math-crossout',c);
}

/* Items for a round: apples, with a stone every fourth item for variety. Laid out in rows of up to 10. */
function layout(a){
 const cols=Math.min(a,10),rows=Math.ceil(a/10),out=[];
 for(let i=0;i<a;i++){
  const r=Math.floor(i/10),col=i%10,inRow=r===rows-1?a-r*10:cols;
  out.push({x:(col-(inRow-1)/2)*0.34,y:0.2-r*0.42,stone:i%4===3});
 }
 return out;
}

function build(THREE,c,stage3,board,onRoundReady){
 const {tr,stage,finish,later}=c;
 const lvl=stage.level;
 const sc=root.BalThreeKit.scenery(THREE,stage3.scene,-1.6);
 stage3.scene.add(new THREE.HemisphereLight(0xffffff,0x8899bb,1.0));
 const sun=new THREE.DirectionalLight(0xffffff,0.9);sun.position.set(2,3,4);stage3.scene.add(sun);

 /* Mountain trail along the ground and a climber path up the right-hand side. */
 const trail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
   new THREE.Vector3(-1.7,-0.98,0),new THREE.Vector3(0,-1.02,0),new THREE.Vector3(1.7,-0.94,0)],false,'centripetal'),40,0.05,8,false),
  new THREE.MeshStandardMaterial({color:0xc9a46b,roughness:0.8}));
 stage3.scene.add(trail);
 const steps=new THREE.Group();stage3.scene.add(steps);
 const climbX=1.85,climbBottom=-0.8,climbTop=0.85;
 for(let i=0;i<=ROUNDS;i++){
  const y=climbBottom+(climbTop-climbBottom)*i/ROUNDS;
  const step=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.05,0.12),new THREE.MeshStandardMaterial({color:i===ROUNDS?0xffd54f:0xdcdcdc,roughness:0.7}));
  step.position.set(climbX,y,0);steps.add(step);
 }
 const climber=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.07,0.16,8),new THREE.MeshStandardMaterial({color:0xff7043,roughness:0.6}));
 const head=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),new THREE.MeshStandardMaterial({color:0xffe0b2,roughness:0.6}));
 head.position.set(0,0.12,0);climber.add(body,head);climber.position.set(climbX,climbBottom,0.05);
 stage3.scene.add(climber);
 let climbY=climbBottom;

 const eq=K.el('h3','g-caption','');board.append(eq);
 let items=[],itemGroup=null,round=0,score=0,firstTry=true,crossed=0,target=0,total=0,state=[],kpNode=null,busy=false;
 const st=K.status(c);
 const planeHit=(e)=>stage3.pointerToPlane(e,0);
 function clearRound(){
  if(itemGroup){stage3.scene.remove(itemGroup);itemGroup=null}
  items=[];
 }
 function newRound(){
  clearRound();
  const max=K.ramp?K.ramp(lvl,4,20):Math.min(20,4+lvl*2);
  total=K.rint(c,2,max);target=K.rint(c,1,total-1);crossed=0;firstTry=true;state=new Array(total).fill(false);
  itemGroup=new THREE.Group();stage3.scene.add(itemGroup);
  layout(total).forEach((p,i)=>{
   const g=new THREE.Group();
   let mesh;
   if(p.stone){
    mesh=new THREE.Mesh(new THREE.DodecahedronGeometry(0.12,0),new THREE.MeshStandardMaterial({color:0x9e9e9e,roughness:0.9,flatShading:true}));
   }else{
    mesh=new THREE.Mesh(new THREE.SphereGeometry(0.13,12,9),new THREE.MeshStandardMaterial({color:0xe53935,roughness:0.4}));
    const leaf=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.03,0.02),new THREE.MeshStandardMaterial({color:0x43a047}));
    leaf.position.set(0.04,0.14,0);g.add(leaf);
   }
   g.add(mesh);g.position.set(p.x,p.y,0);
   const x1=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.035,0.035),new THREE.MeshStandardMaterial({color:0xd32f2f}));
   const x2=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.035,0.035),new THREE.MeshStandardMaterial({color:0xd32f2f}));
   x1.rotation.z=Math.PI/4;x2.rotation.z=-Math.PI/4;x1.position.z=x2.position.z=0.18;x1.visible=x2.visible=false;
   g.add(x1,x2);
   itemGroup.add(g);
   items.push({g,mesh,x1,x2,x:p.x,y:p.y,index:i});
  });
  eq.textContent='🏔️ '+total+' − '+target+' = ?';
  st.textContent=tr('काटिएको: ','Crossed: ')+'0 / '+target;
  busy=false;
 }
 function setCrossed(it,on){
  it.x1.visible=it.x2.visible=on;
  it.mesh.material.opacity=on?0.35:1;it.mesh.material.transparent=on;
 }
 function showQuestion(){
  if(kpNode)return;
  const kp=K.keypad(c,v=>{
   if(v===total-target){
    if(firstTry)score++;
    K.sfx(true);round++;
    hideQuestion();
    st.textContent=tr('✅ सही! ','✅ Correct! ')+total+' − '+target+' = '+(total-target);
    climbY=climbBottom+(climbTop-climbBottom)*round/ROUNDS;
    busy=true;
    if(round===ROUNDS){later(()=>finish(score>=3,score,ROUNDS,{stars:score>=4?3:score>=3?2:1,timeMs:Math.round(performance.now()-t0),gameId:stage.id}),900);return}
    later(newRound,900);
   }else{
    firstTry=false;K.sfx(false);st.textContent=tr('❌ फेरि गनौँ: ','❌ Count again: ')+total+' − '+target+' = ?';
   }
  });
  kpNode=kp.node;
  board.append(K.el('p','g-caption',tr('बाँकी कति छन्?','How many are left?')),kp.node);
 }
 function hideQuestion(){if(kpNode){kpNode.remove();kpNode=null}}
 const t0=performance.now();
 stage3.canvas.addEventListener('pointerdown',e=>{
  if(busy||!itemGroup)return;
  const p=planeHit(e);if(!p)return;
  let best=null,bd=Infinity;
  for(const it of items){const d=Math.hypot(it.x-p.x,it.y-p.y);if(d<bd){bd=d;best=it}}
  if(!best||bd>0.22)return;
  const i=best.index;
  if(state[i]){state[i]=false;crossed--;setCrossed(best,false);st.textContent='';hideQuestion()}
  else if(crossed<target){state[i]=true;crossed++;setCrossed(best,true);st.textContent='';K.sfx(true)}
  else{st.textContent=tr('सङ्ख्या बराबर मात्र काट्नुहोस्। काटिएको एउटा थिचेर फिर्ता लिनुहोस्।','Cross out exactly the number shown. Tap a crossed item to undo it.');return}
  st.textContent=tr('काटिएको: ','Crossed: ')+crossed+' / '+target;
  if(crossed===target)showQuestion();
 });
 stage3.start(t=>{
  sc.update(t);
  climber.position.y+=(climbY-climber.position.y)*0.08;
  climber.position.y+=Math.sin(t*4)*0.0008;
  stage3.render();
 });
 newRound();
}

function gameCrossout3D(c){
 const {host,tr,finish}=c;
 let cancelled=false,stage3=null;
 K.instruct(c,'दिइएको सङ्ख्या बराबर स्याउ वा ढुङ्गा काट्नुहोस्। त्यसपछि बाँकी कति छन् लेख्नुहोस्। हरेक सही उत्तरले पर्वतारोहीलाई माथि लैजान्छ।',
  'Cross out the number shown. Then type how many are left. Each correct answer moves the climber up the mountain.');
 if(!root.BalThreeKit.hasWebGL()){fallback2D(c);return}
 const loading=K.el('p','g-status',tr('3D दृश्य लोड हुँदैछ…','Loading the 3D scene…'));
 host.append(loading);
 root.BalThreeKit.load().then(THREE=>{
  if(cancelled)return;
  loading.remove();
  const board=K.board(c);
  stage3=root.BalThreeKit.createStage(THREE,board,{bg:0xeaf6ff,fov:40,camZ:4.2});
  build(THREE,c,stage3,board);
 }).catch(()=>{
  if(cancelled)return;
  host.replaceChildren();
  fallback2D(c);
 });
 c.cleanups.push(()=>{cancelled=true;if(stage3)stage3.dispose()});
}

const GAMES={'math-crossout-3d':gameCrossout3D};
root.BalCrossOut3D={MODES,META,layout,
 run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown 3D maths mode: '+mode);return fn(ctx)}};
})(window);
