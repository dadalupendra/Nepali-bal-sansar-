const VERSION='nepali-bal-sansar-v55';
const APP_FILES=['./','./index.html','./english.html','./english-himalaya-games.js','./three-kit.js','./letter-tracing-3d.js','./cross-out-3d.js','./life-handwash-3d.js','./logic-pattern-3d.js','./nepali-strokes.js','./vendor/three/three.module.min.js','./vendor/three/three.core.min.js','./vendor/three/LICENSE.txt','./vendor/three/addons/loaders/GLTFLoader.js','./vendor/three/addons/controls/OrbitControls.js','./vendor/three/addons/utils/BufferGeometryUtils.js','./math-adventure-3d.html','./3d-world.html','./life.html','./life-data.js','./life.js','./life.css','./life-demo.css','./life-demo-data.js','./life-demo.js','./life-demo-3d.js','./parent.html','./parent.css','./parent-core.js','./parent.js','./parent-guard.js','./practice-bank.js','./games.html','./resources.html','./resources.js','./resources.css','./games.js','./homework.html','./homework.js','./practice.css','./game-kit.js','./game-progress.js','./game-kit.css','./english-games.js','./nepali-games.js','./science-games.js','./life-games.js','./logic-games.js','./arcade-modes.js','./math-games.js','./arcade-art.js','./game-catalog.js','./arcade.css','./install-ui.js','./install-ui.css','./world3d.css','./world3d.js','./experience.css','./experience.js','./i18n.js','./app-ops.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(APP_FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(VERSION),cached=await cache.match(req);
    try{
      const response=await fetch(req);
      if(response.ok && (req.destination==='document'||req.destination==='script'||req.destination==='style'||req.destination==='manifest'||req.destination==='image'))await cache.put(req,response.clone());
      return response;
    }catch(err){
      if(cached)return cached;
      if(req.mode==='navigate'){const shell=await cache.match('./index.html');if(shell)return shell}
      return Response.error()
    }
  })());
});