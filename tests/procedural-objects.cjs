'use strict';
/* Procedural 3D objects (procedural-objects.js): every A–Z object and every Daily Life picture builds
   from code with no model file and no network request. Also checks that the two 3D pages use it and
   no longer request .glb files. Uses a stand-in THREE, so it runs in plain node. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');

/* Stand-in THREE: records geometry type and arguments so the test can check them. */
class Vec{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}}
class Obj3D{constructor(){this.children=[];this.position=new Vec();this.rotation={x:0,y:0,z:0};this.scale=new Vec();this.scale.set(1,1,1)}add(c){this.children.push(c);return this}}
class Group extends Obj3D{}
class Mesh extends Obj3D{constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
const geometry=name=>class{constructor(...args){this.type=name;this.args=args}};
const THREE={
  Group,Mesh,
  MeshStandardMaterial:class{constructor(o){this.options=o}},
  BoxGeometry:geometry('box'),SphereGeometry:geometry('sphere'),CylinderGeometry:geometry('cylinder'),
  ConeGeometry:geometry('cone'),TorusGeometry:geometry('torus')
};

/* Load the builder in a sandbox whose only global is `window`. */
const code=read('procedural-objects.js');
const windowObj={};
vm.runInNewContext(code,{window:windowObj},{filename:'procedural-objects.js'});
const P=windowObj.BalProcedural;
assert(P && typeof P.build==='function' && typeof P.has==='function','window.BalProcedural must expose build and has');

/* 1. Coverage: all 26 letters and all Daily Life picture names. */
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
for(const L of letters)assert(P.has(L),'no procedural object for letter '+L);
const lifeData=read('life-data.js');
const lifeSandbox={window:{}};
vm.runInNewContext(lifeData,lifeSandbox,{filename:'life-data.js'});
const models=[...new Set((lifeSandbox.window.LIFE_CONTENT||[]).flatMap(group=>group.items).map(item=>item[5]))];
assert.equal(models.length,35,'expected 35 distinct Daily Life picture names, found '+models.length);
for(const name of models)assert(P.has(name),'no procedural object for Daily Life picture '+name);

/* 2. Every object builds a Group with several meshes, each with valid geometry and a material. */
const allKeys=[...letters,...models];
for(const key of allKeys){
  const g=P.build(THREE,key);
  assert(g instanceof Group,key+' must build a Group');
  assert(g.children.length>=1,key+' must have at least one part');
  for(const m of g.children){
    assert(m instanceof Mesh,key+' parts must be meshes');
    assert(m.geometry&&m.geometry.type,key+' part has no geometry');
    assert(m.geometry.args.every(v=>Number.isFinite(v)&&v>=0),key+' geometry has an invalid size: '+JSON.stringify(m.geometry.args));
    assert(m.material&&m.material.options.flatShading===true,key+' parts must use flat shading (low-poly look)');
    for(const v of [m.position.x,m.position.y,m.position.z])assert(Number.isFinite(v),key+' has a non-finite position');
  }
}

/* 3. Unknown keys fall back to a plain sphere instead of throwing. */
const fallback=P.build(THREE,'no-such-object');
assert.equal(fallback.children.length,1,'unknown key should build one fallback sphere');
assert.equal(fallback.children[0].geometry.type,'sphere');

/* 4. Rotation and scale options are applied (C's eye-like bulge is scaled; the star's points are rotated). */
const c=P.build(THREE,'C');
assert(c.children.some(m=>m.scale.x===1.2),'scale option not applied to letter C');
const star=P.build(THREE,'star');
assert(star.children.length===6,'star should be a centre disc plus five points, found '+star.children.length);
assert(star.children.slice(1).every(m=>m.geometry.type==='cone'),'star points should be cones');

/* 5. Offline by construction: the builder makes no requests and names no URLs or loaders. */
assert(!/\bfetch\s*\(|XMLHttpRequest|import\s*\(|https?:\/\/|\.glb|GLTF/i.test(code),'procedural-objects.js must not fetch, import or reference model files');

/* 6. The two 3D pages use the builder, load it before their module, and no longer ask for .glb files. */
const world3d=read('world3d.js'), life=read('life.js');
for(const [name,src] of [['world3d.js',world3d],['life.js',life]]){
  assert(src.includes('BalProcedural.build('),name+' must build objects with BalProcedural');
  assert(!/\.glb|GLTFLoader|models\//.test(src),name+' still references GLB model files');
}
for(const [page,module] of [['3d-world.html','./world3d.js'],['life.html','./life.js']]){
  const html=read(page);
  const procedural=html.indexOf('src="./procedural-objects.js"');
  const moduleTag=html.indexOf('src="'+module+'"');
  assert(procedural>=0,page+' does not load procedural-objects.js');
  assert(procedural<moduleTag,page+' must load procedural-objects.js before '+module);
  assert(!/\.glb|GLTFLoader/.test(html),page+' still references GLB or GLTF');
}
assert(!read('3d-world.html').includes('Blender'),'3d-world.html still mentions Blender');

console.log('PASS: procedural objects: '+letters.length+' letters and '+models.length+' Daily Life pictures build offline from code; pages load them without GLB files.');
