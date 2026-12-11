'use strict';
/* Offline check: every file the 3D game needs is in the service-worker precache list, every precached
   file exists in the repo, and the cache version has been bumped. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sw=fs.readFileSync('sw.js','utf8');
const version=(sw.match(/const VERSION='([^']+)'/)||[])[1];
assert(version,'VERSION not found in sw.js');
assert.match(version,/^nepali-bal-sansar-v(\d+)$/);
const bump=Number(version.match(/v(\d+)$/)[1]);
assert(bump>=52,'cache version must be bumped for the 3D game (found '+version+')');
const listSrc=(sw.match(/const APP_FILES=(\[[\s\S]*?\]);/)||[])[1];
assert(listSrc,'APP_FILES not found');
const files=eval(listSrc);
const required=['./three-kit.js','./cross-out-3d.js','./life-handwash-3d.js','./logic-pattern-3d.js','./letter-tracing-3d.js','./nepali-strokes.js','./vendor/three/three.module.min.js','./vendor/three/three.core.min.js','./vendor/three/LICENSE.txt','./english-himalaya-games.js','./nepali-games.js','./games.html','./game-kit.js'];
for(const f of required)assert(files.includes(f),'precache is missing '+f);
for(const f of files){
 if(f==='./')continue;
 assert(fs.existsSync(path.join('.',f)),'precached file does not exist: '+f);
}
// three.module.min.js imports ./three.core.min.js; both must be cached for offline use.
const mod=fs.readFileSync('vendor/three/three.module.min.js','utf8');
assert(/from"\.\/three\.core\.min\.js"/.test(mod),'three.module.min.js should import ./three.core.min.js');
// The game loads Three.js with this exact path; it must match the cached file.
const kit=fs.readFileSync('three-kit.js','utf8');
assert(kit.includes("const THREE_URL='./vendor/three/three.module.min.js'"),'three-kit must load the vendored module path');
const game=fs.readFileSync('letter-tracing-3d.js','utf8');
assert(game.includes('BalThreeKit.load()'),'the game must load Three.js through the shared kit');
// No remote code: import maps and dynamic imports must point at files in this repo, so offline pages work.
const rootHtml=fs.readdirSync('.').filter(f=>f.endsWith('.html'));
const rootJs=fs.readdirSync('.').filter(f=>f.endsWith('.js'));
for(const f of rootHtml){
 const html=fs.readFileSync(f,'utf8');
 for(const m of html.matchAll(/<script type="importmap">([\s\S]*?)<\/script>/g)){
  const map=JSON.parse(m[1]);
  for(const [name,target] of Object.entries(map.imports||{}))assert(target.startsWith('./'),f+': import map "'+name+'" points off-site: '+target);
 }
 assert(!/<script[^>]+src="https?:/.test(html),f+' loads a script from another site');
 assert(!/<link[^>]+href="https?:\/\/[^"]*\.(css|js)"/.test(html),f+' loads a stylesheet from another site');
}
for(const f of rootJs){
 const src=fs.readFileSync(f,'utf8');
 assert(!/(import\(|from\s+)['"]https?:\/\//.test(src),f+' imports from another site');
}
// Every page is precached, and every local script a page loads is precached too.
for(const f of rootHtml)assert(files.includes('./'+f),'page not precached: '+f);
for(const f of rootHtml){
 const html=fs.readFileSync(f,'utf8');
 for(const m of html.matchAll(/src="\.\/([^"]+\.js)"/g))assert(files.includes('./'+m[1]),f+' loads '+m[1]+' which is not precached');
}
for(const f of rootJs){
 const src=fs.readFileSync(f,'utf8');
 for(const m of src.matchAll(/import\(\s*'\.\/([^']+)'\s*\)/g))assert(files.includes('./'+m[1]),f+' imports '+m[1]+' which is not precached');
}
for(const f of ['./vendor/three/addons/loaders/GLTFLoader.js','./vendor/three/addons/controls/OrbitControls.js','./vendor/three/addons/utils/BufferGeometryUtils.js'])assert(files.includes(f)&&fs.existsSync('.'+f.slice(1)),'missing vendored addon '+f);
console.log('PASS: offline cache: '+version+' lists the 3D game, Three.js (module + core + license) and all '+files.length+' precache entries exist.');
