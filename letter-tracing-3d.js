/* Letter Tracing 3D (prototype): trace glowing letter paths on a floating 3D board.
   - English A–Z and Nepali letters that have stroke data (see NEPALI_LETTERS below).
   - Three.js is vendored in vendor/three/ and loaded with import() only when this game opens.
     If WebGL or the module is unavailable, the same game runs on a 2D canvas.
   - Tolerance-based accuracy: a guide dot counts when the finger passes within the tolerance,
     dots are taken in stroke order, and wandering off the path only lowers the star rating.
   - Gentle: nothing fails; the level is won when every letter is traced. Stars: 3 / 2 / 1.
   Uses window.BalGameKit (game-kit.js) and the Nepali stroke data in nepali-games.js. No tracking, no assets. */
(function(root){
'use strict';
const K=root.BalGameKit;
const THREE_URL='./vendor/three/three.module.min.js';
const MODES=['en-trace-3d','ne-trace-3d'];

/* ---- Stroke data: normalised coordinates in a 0..1 box, y pointing down. ---- */
function arc(cx,cy,rx,ry,a0,a1,n=10){
 const pts=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;pts.push([+(cx+rx*Math.cos(a)).toFixed(3),+(cy+ry*Math.sin(a)).toFixed(3)])}
 return pts;
}
const LATIN={
 A:[[[.2,.85],[.5,.15],[.8,.85]],[[.33,.6],[.67,.6]]],
 B:[[[.25,.15],[.25,.85]],[[.25,.15],[.55,.15],...arc(.55,.32,.14,.17,-90,90),[.25,.49]],[[.25,.49],[.6,.49],...arc(.6,.67,.15,.18,-90,90),[.25,.85]]],
 C:[arc(.52,.5,.3,.35,-45,-315,14)],
 D:[[[.25,.15],[.25,.85]],[[.25,.15],...arc(.5,.5,.27,.35,-90,90,12),[.25,.85]]],
 E:[[[.7,.15],[.25,.15],[.25,.85],[.7,.85]],[[.25,.5],[.65,.5]]],
 F:[[[.7,.15],[.25,.15],[.25,.85]],[[.25,.5],[.62,.5]]],
 G:[[...arc(.5,.5,.3,.35,-45,-330,14)],[[.8,.5],[.5,.5]]],
 H:[[[.25,.15],[.25,.85]],[[.75,.15],[.75,.85]],[[.25,.5],[.75,.5]]],
 I:[[[.5,.15],[.5,.85]],[[.35,.15],[.65,.15]],[[.35,.85],[.65,.85]]],
 J:[[[.7,.15],[.7,.65],...arc(.5,.65,.2,.2,0,180,10)]],
 K:[[[.25,.15],[.25,.85]],[[.75,.15],[.25,.6]],[[.4,.45],[.78,.85]]],
 L:[[[.25,.15],[.25,.85],[.7,.85]]],
 M:[[[.2,.85],[.2,.15],[.5,.6],[.8,.15],[.8,.85]]],
 N:[[[.25,.85],[.25,.15],[.75,.85],[.75,.15]]],
 O:[arc(.5,.5,.3,.35,-90,270,20)],
 P:[[[.25,.85],[.25,.15]],[[.25,.15],[.55,.15],...arc(.55,.33,.15,.18,-90,90,8),[.25,.51]]],
 Q:[arc(.5,.5,.3,.35,-90,270,20),[[.6,.72],[.82,.92]]],
 R:[[[.25,.85],[.25,.15]],[[.25,.15],[.55,.15],...arc(.55,.33,.15,.18,-90,90,8),[.25,.51]],[[.45,.51],[.78,.85]]],
 S:[[...arc(.5,.31,.22,.16,-20,-260,12)],[...arc(.5,.68,.24,.17,-80,140,12)]],
 T:[[[.2,.15],[.8,.15]],[[.5,.15],[.5,.85]]],
 U:[[[.25,.15],[.25,.6],...arc(.5,.6,.25,.25,180,0,10),[.75,.15]]],
 V:[[[.2,.15],[.5,.85],[.8,.15]]],
 W:[[[.15,.15],[.3,.85],[.5,.35],[.7,.85],[.85,.15]]],
 X:[[[.22,.15],[.78,.85]],[[.78,.15],[.22,.85]]],
 Y:[[[.2,.15],[.5,.5],[.8,.15]],[[.5,.5],[.5,.85]]],
 Z:[[[.22,.15],[.78,.15],[.22,.85],[.78,.85]]]
};
/* Order from simplest to hardest; levels grow the pool (same order idea as the 2D tracing game). */
const LATIN_ORDER=['I','L','T','O','X','A','H','E','F','K','M','N','W','Z','V','U','Y','J','C','G','S','D','B','P','R','Q'];
/* Nepali letters with stroke data today (from the 2D tracing game). The full अ–ज्ञ set needs more stroke data. */
/* Full barnamala (nepali-strokes.js) in traditional order; falls back to the 2D tracing data if that file is missing. */
function nepaliStrokes(){
 const full=root.BalNepaliStrokes;
 if(full)return Object.fromEntries(full.ORDER.map(ch=>[ch,full.STROKES[ch]]));
 const src=root.BalNepaliLearnGames&&root.BalNepaliLearnGames.TRACE_STROKES;
 return src?Object.fromEntries(Object.entries(src).filter(([ch])=>ch!=='।')):{};
}

/* ---- Pure tracing logic (testable without a browser). ---- */
function strokeDots(stroke,spacing=0.05){
 const dots=[];
 for(let i=0;i<stroke.length-1;i++){
  const [x1,y1]=stroke[i],[x2,y2]=stroke[i+1],len=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.ceil(len/spacing));
  for(let k=0;k<n;k++){const t=k/n;dots.push({u:x1+(x2-x1)*t,v:y1+(y2-y1)*t,s:0})}
 }
 const last=stroke[stroke.length-1];dots.push({u:last[0],v:last[1],s:0});
 return dots;
}
function segDist(px,py,ax,ay,bx,by){
 const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;
 let t=l2?((px-ax)*dx+(py-ay)*dy)/l2:0;t=Math.max(0,Math.min(1,t));
 return Math.hypot(px-(ax+dx*t),py-(ay+dy*t));
}
/* Tracker for one letter. strokes = array of polylines. A dot counts when the finger passes within tol,
   and only after the earlier dots of the same stroke. Strokes can be started in any order. */
class Tracker{
 constructor(strokes,tol){
this.tol=tol;this.strokes=strokes.map(pts=>({pts,dots:strokeDots(pts),progress:0}));
  this.dots=this.strokes.flatMap(s=>s.dots);this.total=this.dots.length;this.done=0;
  this.samples=0;this.wander=0;
 }
 /* Feed one finger movement from (u0,v0) to (u1,v1). Returns the number of dots newly completed. */
 move(u0,v0,u1,v1){
  let gained=0,changed=true;
  this.samples++;
  if(this.nearest(u1,v1)>this.tol*2.2)this.wander++;
  while(changed){
   changed=false;
   for(const st of this.strokes){
    const d=st.dots[st.progress];
    if(d&&segDist(d.u,d.v,u0,v0,u1,v1)<=this.tol){d.s=1;st.progress++;this.done++;gained++;changed=true}
   }
  }
  return gained;
 }
 nearest(u,v){let best=Infinity;for(const d of this.dots){const x=Math.hypot(d.u-u,d.v-v);if(x<best)best=x}return best}
 /* The next dot the child should reach (for hints). */
 nextDot(){for(const st of this.strokes){const d=st.dots[st.progress];if(d)return d}return null}
 complete(){return this.done>=this.total}
 wanderRatio(){return this.samples?this.wander/this.samples:0}
 stars(){const w=this.wanderRatio();return w<=0.12?3:w<=0.3?2:1}
}

/* Level plan: how many letters per level, which letters, and how generous the tolerance is. */
function levelPlan(level,letters){
 const L=Math.min(10,Math.max(1,Number(level)||1));
 const pool=letters.slice(0,Math.min(letters.length,Math.round(4+(letters.length-4)*(L-1)/9)));
 return{count:L<=3?1:L<=7?2:3,pool,tol:0.1-0.05*(L-1)/9,L};
}

/* ---- Rendering backends. Both expose: setup(host), draw(state), toLetter(event), dispose(). ---- */
function canvas2D(host,onPointer){
 const canvas=document.createElement('canvas');canvas.className='t3-canvas';canvas.setAttribute('role','img');
 canvas.style.touchAction='none';canvas.width=640;canvas.height=480;host.append(canvas);
 const ctx=canvas.getContext('2d');
 onPointer(canvas);
 return{
  kind:'2d',
  toLetter(e){const r=canvas.getBoundingClientRect();return{u:(e.clientX-r.left)/r.width,v:(e.clientY-r.top)/r.height}},
  setStrokes(){/* strokes are read from the tracker on every draw */},
  draw(st){
   const W=canvas.width,H=canvas.height;
   ctx.fillStyle='#eef8ff';ctx.fillRect(0,0,W,H);
   ctx.fillStyle='#fffdf6';ctx.fillRect(W*.1,H*.1,W*.8,H*.8);
   const X=u=>W*(.1+.8*u),Y=v=>H*(.1+.8*v);
   ctx.lineCap='round';ctx.lineWidth=18;ctx.strokeStyle='#bfe6ff';
   for(const s of st.strokes){ctx.beginPath();s.pts.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1])));ctx.stroke()}
   for(const d of st.dots){ctx.beginPath();ctx.arc(X(d.u),Y(d.v),d.s?9:7,0,Math.PI*2);ctx.fillStyle=d.s?'#2e9d5b':(d===st.next?'#ffb300':'#f2c94c');ctx.fill()}
   if(st.finger){ctx.font='48px serif';ctx.fillText('✏️',X(st.finger.u)-10,Y(st.finger.v)+10)}
  },
  dispose(){canvas.remove()}
 };
}
function webgl3D(THREE,host,onPointer){
 const wrap=document.createElement('div');wrap.className='t3-wrap';host.append(wrap);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(root.devicePixelRatio||1,2));
 renderer.setClearColor(0xeaf6ff,1);
 const canvas=renderer.domElement;canvas.className='t3-canvas';canvas.setAttribute('role','img');canvas.style.touchAction='none';
 wrap.append(canvas);
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(40,4/3,0.1,50);camera.position.set(0,0,4.2);camera.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x8899bb,1.0));
 const sun=new THREE.DirectionalLight(0xffffff,0.9);sun.position.set(2,3,4);scene.add(sun);
 const board=new THREE.Group();scene.add(board);
 /* Rounded board: an extruded rounded square (cheap: one mesh, no shadows). */
 const bs=2.1,br=0.28,bd=0.12,hb=bs/2-br,boardShape=new THREE.Shape();
 boardShape.moveTo(-hb,-bs/2);boardShape.lineTo(hb,-bs/2);boardShape.quadraticCurveTo(bs/2,-bs/2,bs/2,-hb);
 boardShape.lineTo(bs/2,hb);boardShape.quadraticCurveTo(bs/2,bs/2,hb,bs/2);boardShape.lineTo(-hb,bs/2);
 boardShape.quadraticCurveTo(-bs/2,bs/2,-bs/2,hb);boardShape.lineTo(-bs/2,-hb);boardShape.quadraticCurveTo(-bs/2,-bs/2,-hb,-bs/2);
 const slabGeo=new THREE.ExtrudeGeometry(boardShape,{depth:bd,bevelEnabled:false,curveSegments:6});
 const slab=new THREE.Mesh(slabGeo,new THREE.MeshStandardMaterial({color:0xfff7e6,roughness:0.6}));
 slab.position.z=-bd/2;
 board.add(slab);
 /* Low-poly Himalayan scenery behind the board: snowy peaks and clouds that drift slowly. */
 const scenery=new THREE.Group();scene.add(scenery);
 const peakGeo=new THREE.ConeGeometry(0.55,1.1,5),snowGeo=new THREE.ConeGeometry(0.22,0.38,5);
 const peakMat=new THREE.MeshStandardMaterial({color:0x7aa6c8,roughness:0.9,flatShading:true}),snowMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.7,flatShading:true});
 const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:0.9});
 [[-1.9,-0.55,-1.4,1.0],[1.85,-0.7,-1.6,1.2],[0.2,-0.9,-1.9,0.8]].forEach(([x,y,z,k])=>{
  const pk=new THREE.Mesh(peakGeo,peakMat);pk.position.set(x,y,z);pk.scale.setScalar(k);
  const sn=new THREE.Mesh(snowGeo,snowMat);sn.position.set(x,y+0.6*k,z);sn.scale.setScalar(k);
  scenery.add(pk,sn);
 });
 const cloudGeo=new THREE.SphereGeometry(0.28,7,5);
 const clouds=[[-1.2,1.1,-1.8],[1.0,1.25,-2.1],[1.9,0.3,-1.7]].map(([x,y,z])=>{
  const g=new THREE.Group();[[0,0,0,1],[0.24,0.05,0,0.75],[-0.24,0.03,0,0.7]].forEach(([dx,dy,dz,k])=>{const m=new THREE.Mesh(cloudGeo,cloudMat);m.position.set(dx,dy,dz);m.scale.setScalar(k);g.add(m)});
  g.position.set(x,y,z);scenery.add(g);return g;
 });
 const edge=new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry),new THREE.LineBasicMaterial({color:0x7ec8ff}));
 board.add(edge);
 const Z=0.07,S=1.6;
 const toWorld=(u,v)=>new THREE.Vector3((u-0.5)*S,(0.5-v)*S,Z);
 const dotGeo=new THREE.SphereGeometry(0.035,8,6);
 const dotMats={todo:new THREE.MeshStandardMaterial({color:0xf2c94c,emissive:0x664400,roughness:0.4}),
  done:new THREE.MeshStandardMaterial({color:0x2e9d5b,emissive:0x0b4d28,roughness:0.4}),
  next:new THREE.MeshStandardMaterial({color:0xffb300,emissive:0xaa6600,roughness:0.4})};
 const strokeGroup=new THREE.Group();board.add(strokeGroup);
 const dotGroup=new THREE.Group();board.add(dotGroup);
 let dotMeshes=[],strokeKey='';
 /* Glowing trail particles (pool of 240). */
 const TRAIL=240,trailPos=new Float32Array(TRAIL*3),trailLife=new Float32Array(TRAIL);let trailHead=0;
 const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPos,3));
 const trail=new THREE.Points(trailGeo,new THREE.PointsMaterial({color:0xffe066,size:0.08,transparent:true,opacity:0.9,depthWrite:false}));
 scene.add(trail);
 /* Mascot: a crayon/pencil that follows the finger and hops when a letter is done. */
 const pencil=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.5,10),new THREE.MeshStandardMaterial({color:0xffc83d,roughness:0.5}));
 body.rotation.z=Math.PI/4;body.position.set(0.1,0.1,0);
 const tip=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.14,10),new THREE.MeshStandardMaterial({color:0xf3d9b1}));
 tip.rotation.z=Math.PI/4+Math.PI;tip.position.set(-0.1,-0.1,0);
 const eraser=new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.1,10),new THREE.MeshStandardMaterial({color:0xff8fb1}));
 eraser.rotation.z=Math.PI/4;eraser.position.set(0.27,0.27,0);
 pencil.add(body,tip,eraser);scene.add(pencil);
 /* Burst of confetti on letter completion. */
 const BURST=60,burstPos=new Float32Array(BURST*3),burstVel=new Float32Array(BURST*3);
 const burstGeo=new THREE.BufferGeometry();burstGeo.setAttribute('position',new THREE.BufferAttribute(burstPos,3));
 const burst=new THREE.Points(burstGeo,new THREE.PointsMaterial({color:0xff7eb6,size:0.07,transparent:true,opacity:0,depthWrite:false}));
 scene.add(burst);let burstT=-1;
 const raycaster=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),-Z),hit=new THREE.Vector3();
 onPointer(canvas);
 function resize(){
  const w=wrap.clientWidth||640,h=Math.round(w*3/4);
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 resize();
 return{
  kind:'3d',
  resize,
  toLetter(e){
   const r=canvas.getBoundingClientRect();
   const ndc=new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
   raycaster.setFromCamera(ndc,camera);
   if(!raycaster.ray.intersectPlane(plane,hit))return null;
   const u=hit.x/S+0.5,v=0.5-hit.y/S;
   return{u:Math.min(1.05,Math.max(-0.05,u)),v:Math.min(1.05,Math.max(-0.05,v))};
  },
  setStrokes(key,strokes){
   if(key===strokeKey)return;strokeKey=key;
   strokeGroup.clear();dotGroup.clear();dotMeshes=[];
   for(const s of strokes){
    if(s.pts.length<2)continue;
    const curve=new THREE.CatmullRomCurve3(s.pts.map(p=>toWorld(p[0],p[1])),false,'centripetal');
    const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(8,s.pts.length*6),0.05,8,false),
     new THREE.MeshStandardMaterial({color:0x8fd3ff,emissive:0x2a6fa8,transparent:true,opacity:0.55,roughness:0.3}));
    tube.userData.glow=true;
    strokeGroup.add(tube);
   }
  },
  draw(st,t){
   // Dots: create once per letter, recolour as they are traced.
   if(dotMeshes.length!==st.dots.length){
    dotGroup.clear();dotMeshes=st.dots.map(d=>{const m=new THREE.Mesh(dotGeo,dotMats.todo);m.position.copy(toWorld(d.u,d.v));dotGroup.add(m);return m});
   }
   st.dots.forEach((d,i)=>{
    const m=dotMeshes[i];if(!m)return;
    m.material=d.s?dotMats.done:(d===st.next?dotMats.next:dotMats.todo);
    const pulse=d===st.next?1+0.25*Math.sin(t*6):1;
    m.scale.setScalar(d.s?0.8:pulse);
   });
   board.position.y=Math.sin(t*1.2)*0.04;board.rotation.x=-0.1+Math.sin(t*0.7)*0.02;
   // Slow drift for the scenery; the glow of the path breathes in time with it.
   scenery.rotation.y=Math.sin(t*0.3)*0.05;
   clouds.forEach((g,i)=>{g.position.x+=Math.sin(t*0.2+i)*0.0005});
   strokeGroup.children.forEach(m=>{if(m.material&&m.material.emissive)m.material.emissiveIntensity=0.8+0.4*Math.sin(t*2)});
   if(st.finger){
    const p=toWorld(st.finger.u,st.finger.v);
    pencil.position.set(p.x,p.y,p.z+0.15);pencil.rotation.z=Math.sin(t*4)*0.08;
    if(st.drawing){
     const i=trailHead%TRAIL;trailHead++;
     trailPos[i*3]=p.x;trailPos[i*3+1]=p.y;trailPos[i*3+2]=p.z+0.05;trailLife[i]=1;
    }
   }else{pencil.position.set(0,-1.3,0.2)}
   for(let i=0;i<TRAIL;i++){if(trailLife[i]>0){trailLife[i]=Math.max(0,trailLife[i]-0.02);if(!trailLife[i])trailPos[i*3+2]=-10}}
   trailGeo.attributes.position.needsUpdate=true;
   trail.material.opacity=0.9;
   if(st.celebrate&&burstT<0){burstT=0;for(let i=0;i<BURST;i++){burstPos[i*3]=0;burstPos[i*3+1]=0;burstPos[i*3+2]=Z;burstVel[i*3]=(Math.random()-0.5)*0.06;burstVel[i*3+1]=Math.random()*0.06;burstVel[i*3+2]=Math.random()*0.04}}
   if(burstT>=0){
    burstT+=1;
    for(let i=0;i<BURST;i++){burstPos[i*3]+=burstVel[i*3];burstPos[i*3+1]+=burstVel[i*3+1];burstVel[i*3+1]-=0.003;burstPos[i*3+2]+=burstVel[i*3+2]}
    burstGeo.attributes.position.needsUpdate=true;burst.material.opacity=Math.max(0,1-burstT/70);
    if(burstT>70)burstT=-1;
    pencil.position.y+=Math.abs(Math.sin(burstT*0.3))*0.05;
   }
   renderer.render(scene,camera);
  },
  dispose(){
   renderer.dispose();
   [dotGeo,trailGeo,burstGeo].forEach(g=>g.dispose());
scene.traverse(o=>{if(o.geometry&&o.geometry!==dotGeo&&o.geometry.dispose)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});
   Object.values(dotMats).forEach(m=>m.dispose());
   wrap.remove();
  }
 };
}

/* The game (classic module entry point). */
function gameTrace(c){
const {host,tr,stage,finish,later}=c;
 const isNepali=stage.mode==='ne-trace-3d'||stage.subject==='nepali';
 const letters=isNepali?Object.keys(nepaliStrokes()):LATIN_ORDER.slice();
 const strokesOf=ch=>isNepali?nepaliStrokes()[ch]:LATIN[ch];
 const lang=isNepali?'ne':'en';
 const plan=levelPlan(stage.level,letters);
 K.instruct(c,'अक्षरको रेखामा पेन्सिल चलाउनुहोस्। पहेँलो थोप्लाहरू क्रमसँग छुनुहोस्।','Trace the glowing path with your finger. Touch the yellow dots in order.');
 const st=K.status(c),board=K.board(c);
 const timer={t0:0,cancelled:false};
 const sticker=document.createElement('div');sticker.className='t3-sticker';sticker.hidden=true;sticker.setAttribute('aria-live','polite');
 board.append(sticker);
let view=null,tracker=null,letterIndex=0,letterStars=[],wanderShares=[],drawing=false,prev=null,finger=null,celebrate=false,started=false,rafId=0,cancelled=false;
 const letterList=c.mixed(plan.pool).slice(0,plan.count);

 function startLetter(){
  const ch=letterList[letterIndex];
  const strokes=strokesOf(ch).map(pts=>({pts}));
  tracker=new Tracker(strokes.map(s=>s.pts),plan.tol);

  view.setStrokes(ch+letterIndex,strokes);
celebrate=false;
  st.textContent=tr('अक्षर ','Letter ')+(letterIndex+1)+' / '+letterList.length+': '+ch;
  if(view.setLabel)view.setLabel(ch);
  K.speak(ch,lang);
 }
 function onPointer(canvas){
  canvas.addEventListener('pointerdown',e=>{
   if(!view||!tracker||celebrate)return;
   e.preventDefault&&e.preventDefault();
   drawing=true;prev=view.toLetter(e);finger=prev;
   if(canvas.setPointerCapture)canvas.setPointerCapture(e.pointerId);
   if(!started){started=true;timer.t0=performance.now()}
  });
  canvas.addEventListener('pointermove',e=>{
   if(!view||!tracker)return;
   const p=view.toLetter(e);if(!p)return;finger=p;
   if(!drawing||!prev||celebrate)return;
tracker.move(prev.u,prev.v,p.u,p.v);

   prev=p;
  });
  const up=()=>{drawing=false;prev=null};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',()=>{drawing=false;prev=null});
 }

 function ready(backend){
  if(cancelled){backend.dispose();return}
view=backend;
  const listen=K.btn('🔊 '+tr('अक्षर सुन्नुहोस्','Hear the letter'),()=>{if(tracker)K.speak(letterList[letterIndex],lang)},'g-button e-listen');
  board.append(listen);
  startLetter();
  const loop=t=>{
   if(cancelled)return;
   const now=performance.now();
   if(tracker&&!celebrate){
    if(tracker.complete()){
     celebrate=true;K.sfx(true);
letterStars.push(tracker.stars());wanderShares.push(tracker.wanderRatio());
     const stars=tracker.stars();
     sticker.textContent='⭐'.repeat(stars);sticker.hidden=false;
     st.textContent=tr('✅ राम्रो! ','✅ Well done! ')+'⭐'.repeat(stars);
     later(()=>{
      sticker.hidden=true;
      letterIndex++;
      if(letterIndex>=letterList.length)return endGame();
      startLetter();
     },1400);
}
   }
view.draw({strokes:tracker?tracker.strokes:[],
    dots:tracker?tracker.dots:[],next:tracker?tracker.nextDot():null,finger:finger,drawing:drawing,celebrate:celebrate},now/1000);
   rafId=requestAnimationFrame?requestAnimationFrame(loop):0;
  };
  rafId=requestAnimationFrame?requestAnimationFrame(loop):0;
 }
 function endGame(){
  const mean=letterStars.reduce((x,y)=>x+y,0)/Math.max(1,letterStars.length);
  const stars=Math.max(1,Math.min(3,Math.round(mean)));
  const wander=wanderShares.reduce((x,y)=>x+y,0)/Math.max(1,wanderShares.length);
  const score=Math.round(Math.max(0,1-wander)*100);
  const timeMs=Math.round(performance.now()-timer.t0);
  st.textContent=tr('🎉 सबै अक्षर पूरा! ','🎉 All letters traced! ')+'⭐'.repeat(stars);
  finish(true,score,100,{stars,timeMs,gameId:stage.id});
 }
 /* Load Three.js only now. Any failure falls back to the 2D canvas, so the game always plays. */
 const startBackend=async()=>{
  const hasGL=(()=>{try{const cv=document.createElement('canvas');return Boolean(cv.getContext&&(cv.getContext('webgl2')||cv.getContext('webgl')))}catch{return false}})();

  if(hasGL){
   try{
    /* Tests can supply a stand-in for the module through loadThree; the browser uses the real vendored file. */
    const load=(root.BalLetterTracing3D&&root.BalLetterTracing3D.loadThree)||(()=>import(THREE_URL));
    const THREE=await load();
    if(cancelled)return;
    return webgl3D(THREE,host,onPointer);
   }catch(err){/* fall through to 2D */}
  }
  return canvas2D(host,onPointer);
 };
 startBackend().then(ready).catch(()=>{
  if(!cancelled){st.textContent=tr('यो यन्त्रमा खेल सुरु हुन सकेन। अर्को खेल छान्नुहोस्।','This game could not start on this device. Try another game.');finish(false,0,100,{stars:0,timeMs:0,gameId:stage.id})}
 });
c.cleanups.push(()=>{cancelled=true;if(rafId&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(rafId);if(view)view.dispose()});
}

const META={
 'en-trace-3d':{nameEn:'3D Letter Tracing (English)',nameNe:'3D अक्षर लेखाइ (English)',gameEn:'Trace A–Z in 3D',gameNe:'3D मा A–Z लेख्नुहोस्',color:'orange',scene:['3D TRACE A–Z','A',['#ffd7b3','#fff0e0']]},
 'ne-trace-3d':{nameEn:'3D Letter Tracing (Nepali)',nameNe:'3D अक्षर लेखाइ (नेपाली)',gameEn:'Trace Nepali letters in 3D',gameNe:'3D मा नेपाली अक्षर लेख्नुहोस्',color:'pink',scene:['3D TRACE','अ',['#ffd4e8','#fdeef7']]}
};
const GAMES={'en-trace-3d':gameTrace,'ne-trace-3d':gameTrace};

root.BalLetterTracing3D={MODES,META,LATIN,LATIN_ORDER,Tracker,levelPlan,strokeDots,nepaliStrokes,
 run:(mode,ctx)=>{const fn=GAMES[mode];if(!fn)throw Error('Unknown tracing mode: '+mode);return fn(ctx)}};
})(window);
