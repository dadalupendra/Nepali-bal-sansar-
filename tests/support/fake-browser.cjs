'use strict';
/* Test support for 3D games in Node: a DOM-like element tree, timers and animation frames that the test
   flushes by hand, and a stand-in Three.js that records what the game does (renders, scene edits) without drawing.
   Used by the Letter Tracing and Subtraction Mountain backend tests. */
const fs=require('node:fs'),vm=require('node:vm');

const env={timeouts:[],frames:[]};
let webglAvailable=true;
const ctx2d=new Proxy({},{get:(t,k)=>k in t?t[k]:(()=>{})});

class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attributes={};this.events={};this.className='';this.textContent='';this.disabled=false;this.parentNode=null;this.style={};this.width=640;this.height=480;this.clientWidth=640;this.value=''}
 append(...n){this.children.push(...n);n.forEach(x=>{x.parentNode=this})}
 replaceChildren(...n){this.children=[];this.append(...n)}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this)}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(t,fn){(this.events[t]??=[]).push(fn)}
 descendants(){return this.children.flatMap(x=>[x,...x.descendants()])}
 click(){(this.events.click||[]).forEach(fn=>fn({target:this}))}
 fire(t,e){(this.events[t]||[]).forEach(fn=>fn({preventDefault(){},pointerId:1,...e}))}
 getBoundingClientRect(){return{left:0,top:0,width:640,height:480}}
 getContext(type){if(String(type).startsWith('webgl'))return webglAvailable?ctx2d:null;return ctx2d}
}

const document={createElement:tag=>new Elem(tag)};
const win={addEventListener(){},removeEventListener(){},devicePixelRatio:1};
const sandbox={window:win,document,
 setTimeout:fn=>{env.timeouts.push(fn);return env.timeouts.length},clearTimeout(){},
 setInterval:fn=>{env.timeouts.push(fn);return env.timeouts.length},clearInterval(){},
 requestAnimationFrame:fn=>{env.frames.push(fn);return env.frames.length},cancelAnimationFrame(){},
 performance:{now:()=>Date.now()},Date,Math,Number,String,Set,Array,Object,Map,Promise,console};

/* Run the browser scripts in order inside the sandbox. */
function loadFiles(files){
 vm.createContext(sandbox);
 for(const file of files)vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
 return win;
}

/* Let promises settle, run queued timers, then run queued animation frames. */
const flush=async()=>{for(let i=0;i<6;i++){await new Promise(r=>setImmediate(r));const run=env.timeouts;env.timeouts=[];run.forEach(fn=>fn());const fr=env.frames;env.frames=[];fr.forEach(fn=>fn(0))}};

/* ---- Stand-in THREE: implements the calls the games make, records renders and scene edits. ---- */
const stats={renders:0,constructed:0,errors:[]};
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(o){return this.set(o.x,o.y,o.z)}setScalar(k){return this.set(k,k,k)}clone(){return new V3(this.x,this.y,this.z)}}
class Obj{
 constructor(){stats.constructed++;this.position=new V3();this.scale=new V3(1,1,1);this.rotation={x:0,y:0,z:0};this.children=[];this.userData={};this.visible=true;this.material={opacity:1,emissive:{},dispose(){}};this.geometry={attributes:{position:{needsUpdate:false}},dispose(){}};this.attributes={position:{needsUpdate:false}}}
 add(...o){this.children.push(...o);return this}
 remove(o){this.children=this.children.filter(c=>c!==o);return this}
 clear(){this.children=[];return this}
 traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn))}
 setAttribute(){}
 dispose(){}
}
const THREE={
 Vector3:V3,Vector2:class{constructor(x=0,y=0){this.x=x;this.y=y}},
 Plane:class{constructor(n,c){this.normal=n;this.constant=c}},
 /* Maps the pointer (NDC) onto the plane. Letter board (plane z=0.07) is 1.6 wide; crossing board (plane z=0) spans 4.08 x 3.06. */
 Raycaster:class{constructor(){this.ray={intersectPlane:(plane,hit)=>{const wide=plane.constant===0;const kx=wide?2.04:0.8,ky=wide?1.53:0.8;hit.set(this.ndc.x*kx,this.ndc.y*ky,plane.constant?-plane.constant:0);return true}}}setFromCamera(ndc){this.ndc=ndc}},
 Scene:Obj,Group:Obj,Mesh:Obj,Points:Obj,LineSegments:Obj,PerspectiveCamera:class extends Obj{updateProjectionMatrix(){}lookAt(){}},
 WebGLRenderer:class extends Obj{constructor(){super();this.domElement=new Elem('canvas')}setPixelRatio(){}setClearColor(){}setSize(){}render(){stats.renders++}},
 BufferGeometry:Obj,BufferAttribute:Obj,BoxGeometry:Obj,DodecahedronGeometry:Obj,ConeGeometry:Obj,SphereGeometry:Obj,CylinderGeometry:Obj,TubeGeometry:Obj,ExtrudeGeometry:Obj,EdgesGeometry:Obj,OctahedronGeometry:Obj,TorusGeometry:Obj,
 Shape:class extends Obj{moveTo(){}lineTo(){}quadraticCurveTo(){}},CatmullRomCurve3:class extends Obj{constructor(p){super();this.points=p}},
 MeshStandardMaterial:Obj,MeshBasicMaterial:Obj,PointsMaterial:Obj,LineBasicMaterial:Obj,HemisphereLight:Obj,DirectionalLight:Obj,Color:Obj
};

module.exports={env,sandbox,win,document,Elem,ctx2d,THREE,stats,flush,loadFiles,setWebGL:v=>{webglAvailable=v}};
