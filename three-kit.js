/* Shared Three.js helpers for the 3D games (window.BalThreeKit).
   - hasWebGL(): can this device create a WebGL context?
   - load(): loads the vendored Three.js (vendor/three/) with import(), only when a 3D game opens.
     Tests may replace BalThreeKit.loadThree with a stand-in module.
   - createStage(THREE, host, opts): a canvas in its own wrapper, a renderer, a camera, a scene,
     a resize rule and one animation loop that stops on dispose().
   - scenery(THREE, scene): low-poly snowy peaks and drifting clouds behind a play area.
   No tracking, no external requests. Vendored files are precached by the service worker. */
(function(root){
'use strict';
const THREE_URL='./vendor/three/three.module.min.js';

function hasWebGL(){
 try{
  const cv=document.createElement('canvas');
  return Boolean(cv.getContext&&(cv.getContext('webgl2')||cv.getContext('webgl')));
 }catch{return false}
}
function load(){
 const override=root.BalThreeKit&&root.BalThreeKit.loadThree;
 return override?override():import(THREE_URL);
}

/* One canvas, one renderer, one loop. opts: {bg, fov, camZ, className}. */
function createStage(THREE,host,opts={}){
 const wrap=document.createElement('div');wrap.className='t3-wrap';host.append(wrap);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(root.devicePixelRatio||1,2));
 renderer.setClearColor(opts.bg===undefined?0xeaf6ff:opts.bg,1);
 const canvas=renderer.domElement;canvas.className=opts.className||'t3-canvas';canvas.setAttribute('role','img');canvas.style.touchAction='none';
 wrap.append(canvas);
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(opts.fov||40,4/3,0.1,50);
 camera.position.set(0,0,opts.camZ||4.2);camera.lookAt(0,0,0);
 function resize(){
  const w=wrap.clientWidth||640,h=Math.round(w*3/4);
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 resize();
 let rafId=0,stopped=false;
 return{
  THREE,wrap,canvas,renderer,scene,camera,resize,
  /* Run fn(seconds) every frame until dispose(). fn draws the scene itself. */
  start(fn){
   const loop=()=>{if(stopped)return;const t=root.performance?performance.now()/1000:Date.now()/1000;fn(t);rafId=requestAnimationFrame(loop)};
   rafId=requestAnimationFrame(loop);
  },
  render(){renderer.render(scene,camera)},
  /* Map a pointer event onto the plane z = planeZ (world units). Returns {x,y} or null. */
  pointerToPlane(e,planeZ=0){
   const r=canvas.getBoundingClientRect();
   const ndc=new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
   const rc=new THREE.Raycaster();rc.setFromCamera(ndc,camera);
   const hit=new THREE.Vector3();
   if(!rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,0,1),-planeZ),hit))return null;
   return{x:hit.x,y:hit.y};
  },
  dispose(){
   stopped=true;if(rafId&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(rafId);
   scene.traverse(o=>{if(o.geometry&&o.geometry.dispose)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose()});
   renderer.dispose();
   wrap.remove();
  }
 };
}

/* Peaks and clouds behind a play area. Returns update(t) to animate. */
function scenery(THREE,scene,z=-1.5){
 const group=new THREE.Group();scene.add(group);
 const peakGeo=new THREE.ConeGeometry(0.55,1.1,5),snowGeo=new THREE.ConeGeometry(0.22,0.38,5);
 const peakMat=new THREE.MeshStandardMaterial({color:0x7aa6c8,roughness:0.9,flatShading:true});
 const snowMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.7,flatShading:true});
 const cloudGeo=new THREE.SphereGeometry(0.28,7,5);
 const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:0.9});
 [[-1.9,-0.55,z,1.0],[1.85,-0.7,z-0.2,1.2],[0.2,-0.9,z-0.4,0.8]].forEach(([x,y,zz,k])=>{
  const pk=new THREE.Mesh(peakGeo,peakMat);pk.position.set(x,y,zz);pk.scale.setScalar(k);
  const sn=new THREE.Mesh(snowGeo,snowMat);sn.position.set(x,y+0.6*k,zz);sn.scale.setScalar(k);
  group.add(pk,sn);
 });
 const clouds=[[-1.2,1.1,z-0.3],[1.0,1.25,z-0.6],[1.9,0.3,z-0.2]].map(([x,y,zz])=>{
  const g=new THREE.Group();
  [[0,0,0,1],[0.24,0.05,0,0.75],[-0.24,0.03,0,0.7]].forEach(([dx,dy,dz,k])=>{const m=new THREE.Mesh(cloudGeo,cloudMat);m.position.set(dx,dy,dz);m.scale.setScalar(k);g.add(m)});
  g.position.set(x,y,zz);group.add(g);return g;
 });
 return{
  group,
  update(t){group.rotation.y=Math.sin(t*0.3)*0.05;clouds.forEach((g,i)=>{g.position.x+=Math.sin(t*0.2+i)*0.0005})}
 };
}

root.BalThreeKit={THREE_URL,hasWebGL,load,createStage,scenery};
})(window);
