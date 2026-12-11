/* Hand Washing in 3D (Daily Life): a sink, soap, water, germs and a towel.
   Same steps and order as the 2D game (life-games.js, handwash): wet, soap, scrub, rinse, dry. Levels 1–2 use
   three steps, 3–5 four, then five; two rounds from level 6. Scrubbing is a timed step (10 s at level 1, up to
   20 s at level 10): tap "scrub" and keep the hands going until the timer ends. A wrong step is gentle: the hands
   shake, a chance is used, and the game only ends when the chances run out. Taps work on the buttons or on the
   objects in the scene (faucet, soap, hands, towel). Uses three-kit.js; if WebGL is unavailable or Three.js fails
   to load, the 2D game runs. No tracking, no external requests. */
(function(root){
'use strict';
const K=root.BalGameKit,ramp=K.ramp;
const MODES=['life-handwash-3d'];

const META={
 'life-handwash-3d':{nameEn:'Hand Washing (3D)',nameNe:'हात धुने (3D)',gameEn:'Clean Hands Steps (3D)',gameNe:'हात धुने क्रम (3D)',color:'teal',scene:['HAND WASHING','🧼 💧',['#c9f3ef','#effffc']]}
};

/* Fallback: the existing 2D game with the same stage and rules. */
function fallback2D(c){
 root.BalLifeGames.run('life-handwash',c);
}

/* Steps for a level: 3, 4 or 5 steps (same ladder as the 2D game). */
function stepsFor(L){
 const n=ramp(L,3,5);
 return n===3?['wet','soap','rinse']:n===4?['wet','soap','scrub','rinse']:['wet','soap','scrub','rinse','dry'];
}

/* Tap targets on the scene, in plane coordinates (z = 0). The faucet serves both wet and rinse. */
const TARGETS=[
 {keys:['wet','rinse'],x:0.36,y:0.05,r:0.32},
 {keys:['soap'],x:-0.7,y:-0.6,r:0.3},
 {keys:['scrub'],x:0,y:-0.35,r:0.42},
 {keys:['dry'],x:0.78,y:-0.6,r:0.3}
];

function build(THREE,c,stage3,board){
 const {tr,stage,finish}=c,L=stage.level;
 const order=stepsFor(L),rounds=L>=6?2:1,maxStrikes=ramp(L,11,2),scrubSecs=ramp(L,10,20);
 const total=order.length*rounds;
 const scene=stage3.scene;
 const labels=root.BalLifeGames.STEPS;

 scene.add(new THREE.HemisphereLight(0xffffff,0x7fa6a0,1.0));
 const sun=new THREE.DirectionalLight(0xffffff,0.9);sun.position.set(2,3,4);scene.add(sun);
 const mat=(color,extra)=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:0.6},extra||{}));

 /* Sink: counter, basin, pillar and spout. Water falls from the spout tip. */
 const counter=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.5,0.9),mat(0xf3f6f8));counter.position.set(0,-0.95,0);scene.add(counter);
 const basin=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.34,0.16,24),mat(0xcfd8dc));basin.position.set(0,-0.6,0);scene.add(basin);
 const pillar=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.5,10),mat(0xb0bec5,{metalness:0.6}));pillar.position.set(0,-0.15,-0.35);scene.add(pillar);
 const spout=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.42,10),mat(0xb0bec5,{metalness:0.6}));spout.rotation.z=Math.PI/2;spout.position.set(0.2,0.08,-0.35);scene.add(spout);

 /* Hands above the basin: a palm, five fingers and ten germs that the scrub removes. */
 const hands=new THREE.Group();hands.position.set(0,-0.36,0.05);scene.add(hands);
 const skin=0xffcc9e;
 const palm=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.07,0.22),mat(skin));hands.add(palm);
 for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.13,0.035),mat(skin));f.position.set(-0.13+i*0.065,0.1,0.02);hands.add(f)}
 const germs=[];
 for(let i=0;i<10;i++){
  const a=i*Math.PI*2/10;
  const g=new THREE.Mesh(new THREE.SphereGeometry(0.025,6,5),mat(i%2?0x7cb342:0xab47bc));
  g.position.set(Math.cos(a)*0.2,0.05+(i%3)*0.03,Math.sin(a)*0.1+0.05);
  hands.add(g);germs.push(g);
 }

 /* Soap bar on the counter; moves to the hands when used. */
 const soap=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.16,12),mat(0xf8bbd0));soap.rotation.z=Math.PI/2;soap.position.set(-0.7,-0.6,0.1);scene.add(soap);
 /* Towel on the counter, lifted when drying. */
 const towel=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.24,0.05),mat(0x90caf9));towel.position.set(0.78,-0.62,0.15);scene.add(towel);
 /* Progress bar along the bottom: overall steps done. */
 const bar=new THREE.Mesh(new THREE.BoxGeometry(1,0.05,0.05),mat(0x26a69a,{emissive:0x0d3b36}));bar.position.set(-0.5,-1.36,0.3);scene.add(bar);

 /* Particle pools: falling water and foam bubbles. Each particle has a life in seconds. */
 const poolGeo=new THREE.SphereGeometry(0.02,6,5);
 function makePool(n,color,opacity){
  const arr=[];
  for(let i=0;i<n;i++){const m=new THREE.Mesh(poolGeo,mat(color,{transparent:true,opacity}));m.visible=false;scene.add(m);arr.push({m,life:0,vx:0,vy:0,vz:0})}
  return arr;
 }
 const drops=makePool(36,0x64b5f6,0.85),foam=makePool(48,0xffffff,0.85);
 function emit(pool,x,y,z,vx,vy,vz,life){
  const p=pool.find(q=>q.life<=0);if(!p)return;
  p.m.position.set(x,y,z);p.vx=vx;p.vy=vy;p.vz=vz;p.life=life;p.m.visible=true;
 }
 function clearPool(pool){pool.forEach(p=>{p.life=0;p.m.visible=false})}
 function stepPool(pool,dt){
  for(const p of pool){
   if(p.life<=0)continue;
   p.life-=dt;
   if(p.life<=0){p.m.visible=false;continue}
   p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
  }
 }

 const timerEl=K.el('p','g-caption','');
 const ctl=K.el('div','life-steps');
 board.append(timerEl,ctl);
 const st=K.status(c);

 let round=0,pos=0,strikes=0,score=0,done=false,scrubbing=false,scrubElapsed=0;
 let waterT=0,spawnT=0,foamT=0,shakeT=0,soapOn=false,towelUp=false,soapTarget=null;
 const t0=performance.now();

 function resetScene(){
  soapOn=false;towelUp=false;waterT=0;scrubbing=false;scrubElapsed=0;
  clearPool(drops);clearPool(foam);
  germs.forEach(g=>{g.visible=true});
  timerEl.textContent='';
 }

 function shuffleList(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=K.rint(c,0,i);[a[i],a[j]]=[a[j],a[i]]}
  return a;
 }
 function draw(){
  ctl.replaceChildren();
  if(done)return;
  shuffleList(order.slice(pos)).forEach(k=>{
   const lab=labels[k];
   const b=K.btn(lab[0]+' '+tr(lab[1],lab[2]),()=>press(k),'g-button life-step');
   b.disabled=scrubbing;
   ctl.append(b);
  });
 }

 function endGame(win){
  if(done)return;
  done=true;scrubbing=false;timerEl.textContent='';
  draw();
  finish(win,score,total,{stars:strikes===0?3:strikes===1?2:1,timeMs:Math.round(performance.now()-t0),gameId:stage.id});
 }

 function stepDone(k){
  score++;pos++;
  K.sfx(true);
  st.textContent=tr('✅ सही क्रम!','✅ Correct order!');
  if(k==='rinse'){clearPool(foam);germs.forEach(g=>{g.visible=false})}
  if(pos===order.length){
   round++;pos=0;
   if(round===rounds){st.textContent=tr('🎉 हात सफा भयो!','🎉 Hands are clean!');endGame(strikes<=1);return}
   st.textContent=tr('🎉 अर्को पटक हात धुनुहोस्।','🎉 Wash again for the next round.');
   resetScene();
  }
  draw();
 }

 function press(k){
  if(done||scrubbing)return;
  if(k!==order[pos]){
   strikes++;K.sfx(false);shakeT=0.6;
   if(strikes>=maxStrikes){st.textContent=tr('⛔ खेल सकियो।','⛔ Game over.');endGame(false);return}
   st.textContent=tr('❌ अहिले यो चरण होइन। बाँकी मौका: ','❌ Not this step yet. Chances left: ')+(maxStrikes-strikes);
   return;
  }
  if(k==='wet'){waterT=1.6}
  if(k==='soap'){soapOn=true}
  if(k==='dry'){towelUp=true}
  if(k==='scrub'){
   scrubbing=true;scrubElapsed=0;st.textContent=tr('🙌 रगड्दै…','🙌 Scrubbing…');draw();
   return;
  }
  stepDone(k);
 }

 /* Taps on the scene: the nearest object wins; it counts as its step (faucet = wet or rinse, whichever is due). */
 stage3.canvas.addEventListener('pointerdown',e=>{
  if(done)return;
  const p=stage3.pointerToPlane(e,0);if(!p)return;
  let best=null,bd=Infinity;
  for(const tg of TARGETS){const d=Math.hypot(tg.x-p.x,tg.y-p.y)/tg.r;if(d<bd){bd=d;best=tg}}
  if(!best||bd>1)return;
  press(best.keys.find(k=>k===order[pos])||best.keys[0]);
 });

 let last=null;
 stage3.start(t=>{
  const dt=last===null?0:Math.min(0.1,Math.max(0,t-last));last=t;
  /* Water: a stream of drops while the tap is on. */
  if(waterT>0){
   waterT-=dt;spawnT-=dt;
   if(spawnT<=0){spawnT=0.035;emit(drops,0.36,0.04,-0.35,0,-1.4,0,0.5)}
  }
  /* Scrub: bubbles and a countdown; germs go as the time passes. */
  if(scrubbing){
   scrubElapsed+=dt;
   const prog=Math.min(1,scrubElapsed/scrubSecs);
   germs.forEach((g,i)=>{g.visible=i>=prog*germs.length});
   timerEl.textContent=tr('⏱ बाँकी ','⏱ Time left ')+Math.max(0,Math.ceil(scrubSecs-scrubElapsed))+'s';
   foamT-=dt;
   if(foamT<=0){foamT=0.05;emit(foam,(Math.random()-0.5)*0.4,-0.3,0.05+(Math.random()-0.5)*0.2,(Math.random()-0.5)*0.2,0.25,0,0.7)}
   hands.position.x=Math.sin(t*14)*0.02;
   if(scrubElapsed>=scrubSecs){scrubbing=false;timerEl.textContent='';stepDone('scrub');return}
  }else{
   hands.position.x*=0.8;
  }
  /* Soap bar slides to the hands once it has been used. */
  soapTarget=soapOn?{x:0.14,y:-0.3,z:0.2}:{x:-0.7,y:-0.6,z:0.1};
  soap.position.x+=(soapTarget.x-soap.position.x)*0.1;
  soap.position.y+=(soapTarget.y-soap.position.y)*0.1;
  soap.position.z+=(soapTarget.z-soap.position.z)*0.1;
  /* Towel lifts when dried. */
  const towelY=towelUp?-0.42:-0.62;
  towel.position.y+=(towelY-towel.position.y)*0.1;
  /* Shake when a step is wrong. */
  if(shakeT>0){shakeT-=dt;hands.rotation.z=Math.sin(shakeT*40)*0.12}else{hands.rotation.z=0}
  /* Overall progress bar: left edge fixed, width grows with steps done. */
  const frac=Math.max(0.001,pos/order.length);
  bar.scale.x=frac;bar.position.x=-0.5+frac/2;
  stepPool(drops,dt);stepPool(foam,dt);
  stage3.render();
 });
 resetScene();
 draw();
}

function gameHandwash3D(c){
 const {host,tr}=c;
 let cancelled=false,stage3=null;
 K.instruct(c,'हात धुने क्रम मिलाउनुहोस्: पहिले पानी, साबुन, रगड्ने, धुने, पुछ्ने। क्रम बिग्रिएमा ❌, तर खेल रोकिँदैन।',
  'Tap the hand-washing steps in order: wet, soap, scrub, rinse, dry. A wrong step gives a gentle ❌ and the game goes on.');
 if(!root.BalThreeKit.hasWebGL()){fallback2D(c);return}
 const loading=K.el('p','g-status',tr('3D दृश्य लोड हुँदैछ…','Loading the 3D scene…'));
 host.append(loading);
 root.BalThreeKit.load().then(THREE=>{
  if(cancelled)return;
  loading.remove();
  const board=K.board(c);
  stage3=root.BalThreeKit.createStage(THREE,board,{bg:0xeefcfa,fov:40,camZ:4.2});
  build(THREE,c,stage3,board);
 }).catch(()=>{
  if(cancelled)return;
  host.replaceChildren();
  fallback2D(c);
 });
 c.cleanups.push(()=>{cancelled=true;if(stage3)stage3.dispose()});
}

const GAMES={'life-handwash-3d':gameHandwash3D};
root.BalHandWash3D={MODES,META,
 run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown 3D daily-life mode: '+mode);return fn(ctx)}};
})(window);
