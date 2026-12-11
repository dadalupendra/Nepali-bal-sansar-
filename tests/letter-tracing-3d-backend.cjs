'use strict';
/* Runs the Letter Tracing 3D game through its THREE.js backend (with a stand-in THREE that records calls)
   and checks the fallbacks:
   (a) WebGL available + module loads  -> 3D backend runs, letter can be traced, renders frames;
   (b) WebGL available + module fails  -> 2D fallback runs and the letter can still be traced;
   (c) WebGL unavailable               -> 2D fallback, the module is never loaded.
   The real rendering needs a browser (see the browser check). This test catches JavaScript errors
   in the 3D code path that would otherwise only show up on a device. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

let webglAvailable=true;
const ctx2d=new Proxy({},{get:(t,k)=>k in t?t[k]:(()=>{})});
class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.parentNode=null;this.style={};this.width=640;this.height=480;this.clientWidth=640}
 append(...n){this.children.push(...n);n.forEach(x=>{x.parentNode=this})}
 replaceChildren(...n){this.children=[];this.append(...n)}
 remove(){}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
 fire(t,e){(this.events[t]||[]).forEach(fn=>fn({preventDefault(){},pointerId:1,...e}))}
 getBoundingClientRect(){return{left:0,top:0,width:640,height:480}}
 getContext(type){if(String(type).startsWith('webgl'))return webglAvailable?ctx2d:null;return ctx2d}
}
let timeouts=[],frames=[];
const document={createElement:tag=>new Elem(tag)};
const win={addEventListener(){},removeEventListener(){},devicePixelRatio:1};
const sandbox={window:win,document,setTimeout:fn=>{timeouts.push(fn);return timeouts.length},clearTimeout(){},
 setInterval:fn=>{timeouts.push(fn);return timeouts.length},clearInterval(){},
 requestAnimationFrame:fn=>{frames.push(fn);return frames.length},cancelAnimationFrame(){},
 performance:{now:()=>Date.now()},Date,Math,Number,String,Set,Array,Object,Map,Promise,console};
vm.createContext(sandbox);
for(const file of ['game-kit.js','nepali-games.js','nepali-strokes.js','three-kit.js','arcade-modes.js','letter-tracing-3d.js'])
 vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
const K=win.BalGameKit,T=win.BalLetterTracing3D;

/* ---- Stand-in THREE: implements the calls the game makes, records renders, and never draws. ---- */
const stats={renders:0,constructed:0,errors:[]};
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(o){return this.set(o.x,o.y,o.z)}setScalar(k){return this.set(k,k,k)}clone(){return new V3(this.x,this.y,this.z)}}
class Obj{
 constructor(){stats.constructed++;this.position=new V3();this.scale=new V3(1,1,1);this.rotation={x:0,y:0,z:0};this.children=[];this.userData={};this.material={opacity:1,emissive:{},dispose(){}};this.geometry={attributes:{position:{needsUpdate:false}},dispose(){}};this.attributes={position:{needsUpdate:false}}}
 add(...o){this.children.push(...o);return this}
 clear(){this.children=[];return this}
 traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn))}
 setAttribute(){}
 dispose(){}
}
const THREE={
 Vector3:V3,Vector2:class{constructor(x=0,y=0){this.x=x;this.y=y}},
 Plane:class{constructor(n,c){this.normal=n;this.constant=c}},
 Raycaster:class{constructor(){this.ray={intersectPlane:(plane,hit)=>{/* map the pointer (NDC) onto the board plane: the letter box is 1.6 wide */hit.set(this.ndc.x*0.8,this.ndc.y*0.8,plane.constant?-plane.constant:0);return true}}}setFromCamera(ndc){this.ndc=ndc}},
 Scene:Obj,Group:Obj,Mesh:Obj,Points:Obj,LineSegments:Obj,PerspectiveCamera:class extends Obj{updateProjectionMatrix(){}lookAt(){}},
 WebGLRenderer:class extends Obj{constructor(){super();this.domElement=new Elem('canvas')}setPixelRatio(){}setClearColor(){}setSize(){}render(){stats.renders++}},
 BufferGeometry:Obj,BufferAttribute:Obj,BoxGeometry:Obj,ConeGeometry:Obj,SphereGeometry:Obj,CylinderGeometry:Obj,TubeGeometry:Obj,ExtrudeGeometry:Obj,EdgesGeometry:Obj,
 Shape:class extends Obj{moveTo(){}lineTo(){}quadraticCurveTo(){}},CatmullRomCurve3:class extends Obj{constructor(p){super();this.points=p}},
 MeshStandardMaterial:Obj,MeshBasicMaterial:Obj,PointsMaterial:Obj,LineBasicMaterial:Obj,HemisphereLight:Obj,DirectionalLight:Obj,Color:Obj
};

/* Play one letter through the game's real pointer handlers, then flush timers and frames until the level ends. */
async function playLetter(host,ch,is3d,strokes){
 const canvas=host.descendants().find(n=>n.tagName==='CANVAS');
 assert(canvas,'a canvas should exist');
 // 2D draws the letter inside the middle 80% of the canvas; the stand-in 3D raycast maps the full canvas.
 const toPx=is3d?(u,v)=>({clientX:640*u,clientY:480*v}):(u,v)=>({clientX:640*(0.1+0.8*u),clientY:480*(0.1+0.8*v)});
 canvas.fire('pointerdown',{clientX:0,clientY:0});
 for(const pts of strokes){
  const tr=new T.Tracker([pts],0.1);
  for(const d of tr.strokes[0].dots)canvas.fire('pointermove',toPx(d.u,d.v));
  const e=pts[pts.length-1];canvas.fire('pointermove',toPx(e[0],e[1]));
 }
 canvas.fire('pointerup',{clientX:0,clientY:0});
}
const flush=async()=>{for(let i=0;i<6;i++){await new Promise(r=>setImmediate(r));const run=timeouts;timeouts=[];run.forEach(fn=>fn());const fr=frames;frames=[];fr.forEach(fn=>fn(0))}};

async function runGame(label,is3d=false,mode='en-trace-3d'){
 const host=new Elem('section');let result=null;
 const isNe=mode==='ne-trace-3d';
 const stage=K.levelStage({id:isNe?'nepali-trace-3d':'english-trace-3d',mode,subject:isNe?'nepali':'english',level:1,standalone:true},1);
 const cleanups=[];
 const ctx={stage,host,rand:()=>0.37,mixed:a=>[...a],finish:(win,score,max,extra)=>{result={win,score,max,...extra}},later:fn=>{timeouts.push(fn);return timeouts.length},cleanups,tr:(ne,en)=>en};
 T.run(mode,ctx);
 const status=()=>host.descendants().find(n=>n.className==='g-status');
 // Wait for the backend to start (3D: loader promise; 2D: immediate).
 for(let i=0;i<20&&!host.descendants().some(n=>n.tagName==='CANVAS');i++)await flush();
 for(let i=0;i<10;i++)await flush();
 const m=String(status()&&status().textContent).match(/: (\S)$/);
 if(!m)return{label,started:false,status:status()&&status().textContent,result};
 await playLetter(host,m[1],is3d,isNe?win.BalNepaliStrokes.STROKES[m[1]]:T.LATIN[m[1]]);
 for(let i=0;i<200&&!result;i++)await flush();
 return{label,started:true,result,canvasCount:host.descendants().filter(n=>n.tagName==='CANVAS').length,cleanups};
}

(async()=>{
 const report=[];
 /* (a) 3D backend with a stand-in THREE. */
 let loaderCalls=0;
 win.BalThreeKit.loadThree=async()=>{loaderCalls++;return THREE};
 const a=await runGame('3d',true);
 assert(a.started,'3D game should start: '+a.status);
 assert.equal(loaderCalls,1,'THREE should be loaded exactly once, when the game opens');
 assert(a.result&&a.result.win,'3D: the letter should be completed: '+JSON.stringify(a.result));
 assert(stats.renders>0,'3D: frames should be rendered through the WebGL renderer');
 assert.equal(a.canvasCount,1,'3D: a single WebGL canvas');
 assert(a.result.stars>=1&&a.result.stars<=3&&typeof a.result.timeMs==='number','3D: stars and time reported');
 report.push('3D backend (stand-in THREE): started, '+stats.renders+' frames rendered, letter completed, stars '+a.result.stars+', gameId '+a.result.gameId);
 for(const f of a.cleanups)f();

 /* (a2) Nepali letter through the same 3D path. */
 const n3=await runGame('3d-nepali',true,'ne-trace-3d');
 assert(n3.started&&n3.result&&n3.result.win,'3D Nepali: letter should complete: '+JSON.stringify(n3.result));
 assert.equal(n3.result.gameId,'nepali-trace-3d');
 report.push('3D Nepali (stand-in THREE): letter completed, gameId '+n3.result.gameId);
 for(const f of n3.cleanups)f();

 /* (b) WebGL present, but the module fails to load -> 2D fallback still playable. */
 win.BalThreeKit.loadThree=async()=>{throw new Error('network down')};
 const b=await runGame('fallback-load-failed');
 assert(b.started&&b.result&&b.result.win,'fallback after load failure must be playable: '+JSON.stringify(b.result));
 report.push('Load failure: fell back to 2D canvas, letter completed.');
 for(const f of b.cleanups)f();

 /* (c) No WebGL at all -> 2D fallback, and the module is never loaded. */
 webglAvailable=false;
 let c_calls=0;win.BalThreeKit.loadThree=async()=>{c_calls++;return THREE};
 const c=await runGame('no-webgl');
 webglAvailable=true;
 assert(c.started&&c.result&&c.result.win,'no-WebGL device must still be playable: '+JSON.stringify(c.result));
 assert.equal(c_calls,0,'without WebGL the three.js module should not be loaded');
 report.push('No WebGL: 2D fallback, three.js not loaded, letter completed.');
 for(const f of c.cleanups)f();

 console.log('PASS: Letter Tracing 3D backend tests.\n'+report.join('\n'));
})().catch(err=>{console.error('FAIL:',err.message);process.exit(1)});
