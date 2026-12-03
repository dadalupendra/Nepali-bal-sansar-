/* Parent-configured local screen-time gate. Enforces this site's UI while it is open, not OS-level app shutdown. */
(function(){
'use strict';
const F=window.BalFamily;if(!F)return;
let overlay=null,last=Date.now(),day=F.dateKey(),lastCheck=0;
function makeOverlay(){
 if(overlay)return overlay;
 overlay=document.createElement('div');overlay.id='bal-time-gate';
 overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#f6f5fc;color:#1e1b3a;display:flex;align-items:center;justify-content:center;padding:20px;font:17px system-ui,sans-serif';
 const card=document.createElement('div');card.style.cssText='max-width:480px;width:100%;background:#fff;border:2px solid #ddd8f5;border-radius:22px;padding:26px;text-align:center;box-shadow:0 14px 50px #20174b25';
 const h=document.createElement('h2');h.textContent='🔒 Learning Time Finished / सिक्ने समय सकियो';
 const p=document.createElement('p');p.id='bal-gate-message';p.style.lineHeight='1.7';
 const a=document.createElement('a');a.href='./parent.html';a.textContent='👨‍👩‍👧 Parent Center';a.style.cssText='display:inline-block;padding:13px 20px;border-radius:12px;background:#4a3fb5;color:white;text-decoration:none;font-weight:bold;min-height:44px';
 card.append(h,p,a);overlay.append(card);return overlay;
}
function check(){
 const x=F.read();// Guest games are playable until a parent opts in to family limits.
 if(!x.verifier){if(overlay?.isConnected)overlay.remove();return}
 if(!x.children.length||!F.current(x)){window.location.replace('./parent.html');return}
 const child=F.current(x),now=new Date(),today=F.dateKey(now);
 if(day!==today){day=today;last=Date.now()}
 const state=F.allowed(child,now,child?F.used(x,child,today):0);
 if(!state.ok){
  makeOverlay();const p=overlay.querySelector('#bal-gate-message');
  p.textContent=state.reason==='daily-limit'?'आजको पढ्ने समय पूरा भयो। / Today’s daily time is finished.':state.reason==='outside-hours'?'अभिभावकले तोकेको समय बाहिर छ। / Outside parent-approved hours.':'Parent Center मा बच्चा छान्नुहोस्। / Select a child in Parent Center.';
  if(!overlay.isConnected)document.body.append(overlay);
 }else if(overlay?.isConnected)overlay.remove();
}
function tick(){
 const now=Date.now(),elapsed=Math.min(2,Math.max(0,(now-last)/1000));last=now;
 if(document.visibilityState==='visible'&&document.hasFocus()&&elapsed>0){
  const x=F.read(),child=F.current(x),today=F.dateKey();
  if(x.verifier&&child&&F.allowed(child,new Date(),F.used(x,child,today)).ok)F.addUsage(x,child,elapsed,today);
 }
 check();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
setInterval(tick,1000);
window.addEventListener('focus',()=>{last=Date.now();check()});
document.addEventListener('visibilitychange',()=>{last=Date.now();check()});
window.addEventListener('storage',check);
})();
