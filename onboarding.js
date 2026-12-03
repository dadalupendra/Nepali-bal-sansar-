/* Parent-first onboarding: setup before learning app. */
(function(){
'use strict';
try{
 const f=JSON.parse(localStorage.getItem('bal-sansar-family-v1')||'null');
 const ready=!!(f&&f.verifier&&Array.isArray(f.children)&&f.children.some(c=>c.id===f.active));
 if(!ready)window.location.replace('./parent.html');
}catch(_){window.location.replace('./parent.html')}
})();
