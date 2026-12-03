
/* Nepali Bal Sansar – learning, handwriting tracing, 3D rewards and letter missions.
   Works with existing script. No user accounts, tracking, or external data storage. */
(() => {
  'use strict';
  const originalRender = render;
  const examples = [
    ['क','कमल','🌸','flower'],['ख','खरायो','🐇','rabbit'],['ग','गाई','🐄','cow'],
    ['घ','घडी','⏰','clock'],['ङ','ङकार','🔤','toy'],['च','चरा','🐦','bird'],
    ['छ','छाता','☂️','umbrella'],['ज','जहाज','✈️','plane'],['झ','झण्डा','🚩','flag'],
    ['ञ','ञकार','🔤','toy'],['ट','टोपी','🧢','hat'],['ठ','ठेला','🛒','cart'],
    ['ड','डमरु','🥁','drum'],['ढ','ढोका','🚪','house'],['ण','णकार','🔤','toy'],
    ['त','तरकारी','🥦','veg'],['थ','थाल','🍽️','plate'],['द','दाँत','🦷','tooth'],
    ['ध','धनुष','🏹','bow'],['न','नाक','👃','face'],['प','पानी','💧','water'],
    ['फ','फूल','🌺','flower'],['ब','बाघ','🐯','tiger'],['भ','भालु','🐻','bear'],
    ['म','माछा','🐟','fish'],['य','यात्रा','🚗','car'],['र','रुख','🌳','tree'],
    ['ल','लट्टू','🪀','top'],['व','वन','🌲','tree'],['श','शंख','🐚','conch'],
    ['ष','षट्कोण','⬡','hex'],['स','स्याउ','🍎','fruit'],['ह','हात्ती','🐘','elephant'],
    ['क्ष','क्षमा','🤝','toy'],['त्र','त्रिशूल','🔱','trident'],['ज्ञ','ज्ञान','📚','book']
  ];
  const vowelWords = vowels.map(([char,word,emoji]) => ({id:'v'+char,symbol:char,word,emoji,group:'स्वर',kind:'toy'}));
  const consonants = letters.map(char => {
    const v=examples.find(e=>e[0]===char)||[char,char,'🔤','toy'];
    return {id:'c'+char,symbol:char,word:v[1],emoji:v[2],group:'व्यञ्जन',kind:v[3]};
  });
  const words = vocab.map(([word,emoji,meaning])=>({id:'w'+word,symbol:word,word,emoji,meaning,group:'शब्द',kind:objectKind(word)}));
  const nums=Array.from({length:30},(_,i)=>({id:'n'+(i+1),symbol:number(i+1),word:number(i+1),emoji:['🌟','🍎','🍌','🌸'][i%4],group:'अङ्क',kind:'toy'}));
  const content={vowel:vowelWords,consonant:consonants,word:words,number:nums};
  const categories=[['vowel','स्वर वर्ण','🔤'],['consonant','व्यञ्जन वर्ण','✏️'],['word','शब्द संसार','📗'],['number','अङ्क संसार','🔢']];
  const all=[...vowelWords,...consonants,...words,...nums];
  const W=640,H=310;
  let category='consonant',active=null,stage='intro',paths=[],drawing=false,pointerId=null,
    feedback='',passed=false,missionStep=0,missionSuccess='',assessment=null,sceneCleanup=()=>{},cleanupReady=()=>{};
  let unlocked=new Set(readSaved('nepali-bal-unlocked',[]));
  let missionWins=new Set(readSaved('nepali-bal-mission-wins',[]));
  function readSaved(k,fallback){try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:fallback}catch(e){return fallback}}
  function persist(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function objectKind(word){if(/फूल|कमल/.test(word))return 'flower';if(/गाई/.test(word))return 'cow';if(/माछा/.test(word))return 'fish';if(/घर/.test(word))return 'house';if(/रुख/.test(word))return 'tree';if(/स्याउ|अनार/.test(word))return 'fruit';if(/चरा/.test(word))return 'bird';if(/पानी/.test(word))return 'water';return 'toy'}
  function esc(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')}
  function getItem(type,index){const items=content[type];return items&&items[index]||null}
  function selectedItem(){return active||vowelWords[0]}
  function startLesson(type,index){const item=getItem(type,index);if(!item)return;active=item;category=type;stage='intro';feedback='';passed=false;assessment=null;paths=[];go('practice');speak(item.symbol+'। '+item.word)}
  function speak(msg){if(typeof say==='function')say(msg)}
  function categoryBar(){
    return '<div class="exp-tabbar" role="group" aria-label="सिकाइ समूह">'+categories.map(c=>
      '<button aria-pressed="'+(category===c[0])+'" onclick="expCategory(\''+c[0]+'\')">'+c[2]+' '+c[1]+'</button>'
    ).join('')+'</div>';
  }
  function listCards(type){
    return '<div class="exp-grid">'+content[type].map((o,i)=>'<button class="exp-card" onclick="expOpen(\''+type+'\','+i+')" aria-label="'+esc(o.symbol)+' को पाठ खोल्नुहोस्">'+
      (type==='word'?'<div class="exp-emoji">'+o.emoji+'</div>':'<div class="exp-glyph">'+esc(o.symbol)+'</div>')+
      '<div class="exp-card-name">'+esc(o.word)+'</div><div class="exp-card-sub">'+(type==='word'?esc(o.meaning||'अभ्यास गर्नुहोस्'):'🔊 थिचेर सिकौँ')+'</div></button>').join('')+'</div>';
  }
  function studyScreen(){
    root.innerHTML='<h1 class="exp-h1">📚 रमाइलो सिकाइ संसार</h1><p class="exp-sub">अक्षर, शब्द वा अङ्क छान्नुहोस्। ठूलो अक्षर, नेपाली आवाज, थोप्ला पछ्याउने अभ्यास र 3D पुरस्कार पाउनुहोस्।</p>'+categoryBar()+
      listCards(category)+'<p class="exp-footer-note">🔊 नेपाली आवाज तपाईंको उपकरणमा उपलब्ध आवाजमा निर्भर गर्छ। अक्षर थिचेपछि आवाज सुन्न र लेख्न अभ्यास गर्न सक्नुहुन्छ।</p>';
  }
  function practiceIntro(){
    const item=selectedItem();
    return '<div class="exp-feature"><button class="exp-big-letter" onclick="expSpeak()" aria-label="उच्चारण सुन्नुहोस्">'+esc(item.symbol)+'</button>'+
      '<div class="center"><div class="exp-feature-emoji">'+item.emoji+'</div><div class="exp-voice">'+esc(item.symbol)+' – '+esc(item.word)+'</div><p>🔊 अक्षर वा शब्द सुन्न तल थिच्नुहोस्।</p>'+
      '<button class="exp-alt" onclick="expSpeak()">🔊 उच्चारण सुन्नुहोस्</button></div></div>'+
      '<div class="exp-actions"><button class="exp-primary" onclick="expStage(\'trace\')">✍️ थोप्लामा लेखौँ →</button><button class="exp-alt" onclick="go(\'study\')">← अर्को पाठ</button></div>';
  }
  function stagePills(){const stages=[['intro','१. हेरौँ'],['trace','२. थोप्ला'],['write','३. लेखौँ'],['reward','४. उपहार'],['mission','५. मिशन']];const current=['intro','trace','write','reward','mission'].indexOf(stage);return '<div class="exp-stage" aria-label="पाठका चरण">'+stages.map((x,i)=>'<div class="exp-pill '+(i===current?'active':i<current?'done':'')+'">'+x[1]+'</div>').join('')+'</div>'}
  function assessmentMarkup(){
    return feedback?'<div class="exp-feedback '+(passed?'success':'warn')+'" role="status">'+esc(feedback)+'</div>':'';
  }
  function boardMarkup(){
    return '<h2>'+ (stage==='trace'?'✏️ थोप्ला पछ्याएर लेखौँ':'📝 अब आफैँ लेखौँ')+'</h2>'+
      '<p class="exp-sub">'+(stage==='trace'?'बिन्दुहरू जोड्दै अक्षर पूरा गर्नुहोस्। औँला वा माउसले लेख्नुहोस्।':'माथि देखिएको अक्षर सम्झेर तलको खाली ठाउँमा लेख्नुहोस्।')+'</p>'+
      '<div class="exp-canvas-label"><span>✍️ अभ्यास: '+esc(selectedItem().symbol)+'</span><span>🔊 <button class="exp-alt" onclick="expSpeak()">सुन्नुहोस्</button></span></div>'+
      '<canvas class="exp-canvas" id="exp-writing" width="'+W+'" height="'+H+'" aria-label="औँला वा माउसले '+esc(selectedItem().symbol)+' लेख्ने ठाउँ"></canvas>'+
      assessmentMarkup()+'<div class="exp-actions"><button class="exp-alt" onclick="expReset()">↻ मेटाएर फेरि लेखौँ</button>'+
      '<button class="exp-primary" onclick="expCheck()">✅ लेखाइ जाँचौँ</button>'+
      (passed?'<button class="exp-primary" onclick="expAdvance()">अर्को चरण →</button>':'')+
      '</div><p class="exp-footer-note">लेखाइको जाँच अक्षरको नमुना र तपाईंको रेखा कति मिल्यो भन्ने अनुमान मात्र हो; यो हस्तलिपि चिन्न सक्ने AI होइन।</p>';
  }
  function rewardMarkup(){
    return '<div class="center"><div class="exp-stars">🌟 ⭐ 🌟</div><h2>स्याबास! राम्रो प्रयास!</h2><p class="exp-sub">'+esc(selectedItem().symbol)+' अभ्यास सफल भयो। अब 3D उपहार घुमाएर हेरौँ।</p></div>'+
      '<div class="exp-reward-stage"><div class="exp-3d-canvas" id="exp-3d-view" role="img" aria-label="घुम्ने थ्री-डी वस्तु"></div><div class="exp-3d-fallback hide" id="exp-3d-fallback">'+selectedItem().emoji+'</div></div>'+
      '<div class="exp-actions"><button class="exp-alt" onclick="expSpeak()">🔊 '+esc(selectedItem().word)+' सुन्नुहोस्</button>'+
      '<button class="exp-primary" onclick="expStage(\'mission\')">🚀 अक्षरको मिशन खेलौँ →</button></div>';
  }
  function missionChoices(){
    const item=selectedItem(),type=missionStep;
    const pool=(item.group==='अङ्क'?nums:all.filter(a=>a.group!=='अङ्क')).filter(x=>x.id!==item.id&&x.symbol!==item.symbol);
    // Fixed-size choices, target included exactly once.
    const available=pool.filter(x=>x.word!==item.word && (type===1 ? x.symbol!==item.symbol:true));
    const distractors=mix(available).slice(0,2);
    return mix([item,...distractors]);
  }
  // use deterministic round choices once per round to avoid shuffling after wrong answers
  let roundChoices=[];
  function prepareMission(){roundChoices=missionChoices()}
  function missionScreen(){
    const item=selectedItem();
    if(!roundChoices.length)prepareMission();
    const prompts=['🔎 '+esc(item.word)+' को चित्र छानौँ','🔤 '+esc(item.symbol)+' अक्षर छानौँ','🏆 फेरि '+esc(item.word)+' भेटाऔँ'];
    return '<div class="center"><h2>🚀 अक्षरको साहसिक मिशन</h2><p class="exp-sub">मिशन '+number(missionStep+1)+' / ३</p>'+
      '<div class="exp-progress-track"><span style="width:'+(missionStep/3*100)+'%"></span></div>'+
      '<h2 style="margin-top:22px">'+prompts[missionStep]+'</h2><div class="exp-feature-emoji">'+item.emoji+'</div></div>'+
      '<div class="exp-choice-grid">'+roundChoices.map((c,i)=>'<button class="exp-choice" onclick="expPick('+i+')" aria-label="'+esc(c.word)+'">'+
        '<span class="symbol">'+(missionStep===1?esc(c.symbol):c.emoji)+'</span><span>'+esc(missionStep===1?c.symbol:c.word)+'</span></button>').join('')+'</div>'+
      (missionSuccess?'<div class="exp-feedback '+(missionSuccess.startsWith('🌟')?'success':'warn')+'">'+esc(missionSuccess)+'</div>':'')+
      '<div class="exp-actions"><button class="exp-alt" onclick="expSpeak()">🔊 फेरि सुन्नुहोस्</button><button class="exp-alt" onclick="expStage(\'intro\')">← पाठमा फर्कौँ</button></div>';
  }
  function practiceScreen(){
    if(!active)active=consonants[0];
    const title=(stage==='mission'?'🚀 अक्षर मिशन':stage==='reward'?'🎁 3D उपहार':'✍️ अक्षर अभ्यास');
    root.innerHTML='<button class="exp-alt" onclick="go(\'study\')">← सबै पाठ</button>'+
      '<h1 class="exp-h1">'+title+'</h1>'+stagePills()+
      '<div class="exp-practice-panel">'+(stage==='intro'?practiceIntro():stage==='trace'||stage==='write'?boardMarkup():stage==='reward'?rewardMarkup():missionScreen())+'</div>';
    if(stage==='trace'||stage==='write')setupBoard();
    if(stage==='reward')mount3d();
  }
  function missionsScreen(){
    const ready=all.filter(o=>unlocked.has(o.id));
    root.innerHTML='<h1 class="exp-h1">🚀 मेरो सिकाइ मिशन</h1><p class="exp-sub">अक्षर लेख्ने अभ्यास पूरा गरेपछि यसको मिशन खेल्न पाइन्छ। तीनवटा चुनौती पूरा गरेर तारा जितौँ!</p>'+
      (ready.length?'<div class="exp-grid">'+ready.map(o=>{
        const t=categories.find(c=>content[c[0]].some(x=>x.id===o.id))[0],idx=content[t].findIndex(x=>x.id===o.id);
        return '<button class="exp-card" onclick="expMissionOpen(\''+t+'\','+idx+')"><div class="exp-emoji">'+o.emoji+'</div><div class="exp-card-name">'+esc(o.symbol)+' – '+esc(o.word)+'</div><span class="exp-card-sub">'+(missionWins.has(o.id)?'✅ मिशन पूरा':'🚀 खेल सुरु')+'</span></button>';
      }).join('')+'</div>':'<div class="panel center"><h2>🔐 मिशन अनलक गर्न सिकौँ</h2><p>पहिलो अक्षर छानेर थोप्ला र लेखाइ अभ्यास पूरा गर्नुहोस्।</p><button class="exp-primary" onclick="go(\'study\')">📚 सिकाइमा जाऔँ</button></div>');
  }
  function addHomeExtras(){
    const html='<div class="exp-home-row"><div class="exp-home-callout"><div class="exp-emoji">✍️</div><h3>ठूलो अक्षर, सजिलो लेखाइ</h3><p>हेरौँ, सुन्नौँ, थोप्ला जोडौँ र औँलाले लेखौँ।</p><button class="exp-primary" onclick="expOpen(\'consonant\',0)">🔤 क बाट सुरु गरौँ</button></div>'+
      '<div class="exp-home-callout"><div class="exp-emoji">🚀</div><h3>3D उपहार र साहसिक मिशन</h3><p>लेखाइ अभ्यासपछि घुम्ने 3D चित्र र नयाँ मिशन।</p><button class="exp-primary" onclick="go(\'missions\')">🎮 मिशन खोलौँ</button></div></div>';
    const stats=root.querySelector('.stats');if(stats)stats.insertAdjacentHTML('afterend',html);
  }
  function clearExtras(){sceneCleanup();sceneCleanup=()=>{};cleanupReady();cleanupReady=()=>{}}
  tabs.splice(3,0,['practice','✍️','अभ्यास'],['missions','🚀','मिशन']);
  render=function(){
    clearExtras();originalRender();
    if(page==='home')addHomeExtras();
    else if(page==='study')studyScreen();
    else if(page==='practice')practiceScreen();
    else if(page==='missions')missionsScreen();
  };
  window.expOpen=startLesson;
  window.expCategory=type=>{if(!content[type])return;category=type;render()};
  window.expSpeak=()=>speak(selectedItem().symbol+'। '+selectedItem().word);
  window.expStage=next=>{if(!['intro','trace','write','reward','mission'].includes(next))return;if(next==='mission'){missionStep=0;missionSuccess='';roundChoices=[]}stage=next;paths=[];passed=false;feedback='';render()};
  window.expReset=()=>{paths=[];passed=false;feedback='';render()};
  window.expAdvance=()=>{
    if(!passed)return;
    if(stage==='trace'){stage='write';passed=false;feedback='';paths=[];render();return}
    if(stage==='write'){unlocked.add(selectedItem().id);persist('nepali-bal-unlocked',[...unlocked]);award(12,'write'+selectedItem().id);
      stage='reward';passed=false;feedback='';render();return}
  };
  window.expMissionOpen=(type,i)=>{const item=getItem(type,i);if(!item||!unlocked.has(item.id))return;active=item;category=type;missionStep=0;missionSuccess='';roundChoices=[];stage='mission';go('practice')};
  window.expPick=(i)=>{
    const item=selectedItem(),choice=roundChoices[i];if(!choice)return;
    if(choice.id!==item.id){missionSuccess='फेरि प्रयास गरौँ! 🔎 सही चित्र वा अक्षर खोजौँ।';speak(item.word);render();return}
    missionSuccess='🌟 राम्रो! सही उत्तर!';missionStep++;roundChoices=[];
    if(missionStep>=3){
      missionWins.add(item.id);persist('nepali-bal-mission-wins',[...missionWins]);
      award(15,'mission'+item.id);
      root.innerHTML='<div class="exp-practice-panel center"><div class="exp-stars">🏆🌟🏆</div><h1 class="exp-h1">मिशन पूरा भयो!</h1><div class="exp-feature-emoji">'+item.emoji+'</div><h2>'+esc(item.symbol)+' – '+esc(item.word)+'</h2><p class="exp-sub">स्याबास! अर्को अक्षर पनि सिकौँ।</p><button class="exp-primary" onclick="go(\'study\')">📚 नयाँ पाठ</button> <button class="exp-alt" onclick="go(\'missions\')">🚀 सबै मिशन</button></div>';
      speak('स्याबास! मिशन पूरा भयो!');return
    }
    speak('स्याबास!');render();
  };
  function getTarget(){
    const item=selectedItem(),c=document.createElement('canvas');c.width=W;c.height=H;
    const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#161616';x.textAlign='center';x.textBaseline='middle';
    const len=[...item.symbol].length;
    let fontSize=len<=1?235:len<=2?195:len<=3?157:len<=5?115:83;
    x.font='800 '+fontSize+'px system-ui, "Noto Sans Devanagari",sans-serif';
    while(x.measureText(item.symbol).width>W-75&&fontSize>45){fontSize-=8;x.font='800 '+fontSize+'px system-ui, "Noto Sans Devanagari",sans-serif'}
    x.fillText(item.symbol,W/2,H/2+12);
    const img=x.getImageData(0,0,W,H),alpha=(px,py)=> {
      const xx=Math.round(px),yy=Math.round(py);
      if(xx<0||xx>=W||yy<0||yy>=H)return 0;
      return img.data[(yy*W+xx)*4+3];
    };
    let pts=[],minX=W,minY=H,maxX=0,maxY=0;
    for(let y=9;y<H;y+=9)for(let x=9;x<W;x+=9)if(alpha(x,y)>110){pts.push({x,y});minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
    return {alpha,pts,bounds:{minX,minY,maxX,maxY}};
  }
  let target=null;
  function setupBoard(){
    const canvas=document.getElementById('exp-writing');if(!canvas)return;
    target=getTarget();paths=[];drawing=false;pointerId=null;
    const point=e=>{const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}};
    function down(e){if(drawing)return;e.preventDefault();drawing=true;pointerId=e.pointerId;canvas.setPointerCapture(e.pointerId);paths.push([point(e)]);paint()}
    function move(e){if(!drawing||e.pointerId!==pointerId)return;e.preventDefault();const p=point(e),path=paths[paths.length-1],old=path[path.length-1];if(Math.hypot(p.x-old.x,p.y-old.y)>2){path.push(p);paint()}}
    function up(e){if(e.pointerId!==pointerId)return;drawing=false;pointerId=null;paint()}
    canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
    cleanupReady=()=>{canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up)};
    paint();
  }
  function paint(){
    const canvas=document.getElementById('exp-writing');if(!canvas||!target)return;
    const ctx=canvas.getContext('2d');ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#d4e2f3';ctx.setLineDash([6,9]);ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(15,H*.5);ctx.lineTo(W-15,H*.5);ctx.moveTo(15,H*.77);ctx.lineTo(W-15,H*.77);ctx.stroke();ctx.setLineDash([]);
    if(stage==='trace'){ctx.fillStyle='#90a7c5';for(const p of target.pts){ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,Math.PI*2);ctx.fill()}}
    ctx.strokeStyle='#326de0';ctx.fillStyle='#326de0';ctx.lineWidth=11;ctx.lineCap='round';ctx.lineJoin='round';
    for(const path of paths){if(path.length===1){ctx.beginPath();ctx.arc(path[0].x,path[0].y,5,0,Math.PI*2);ctx.fill()}
      else{ctx.beginPath();ctx.moveTo(path[0].x,path[0].y);for(let i=1;i<path.length;i++)ctx.lineTo(path[i].x,path[i].y);ctx.stroke()}}
  }
  function strokePoints(){
    const res=[];for(const path of paths){if(path.length===1){res.push(path[0]);continue}for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/7));
      for(let j=0;j<=n;j++)res.push({x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n});
    }}return res;
  }
  function findScore(){
    const pts=strokePoints();
    if(pts.length<20||!target?.pts.length)return {passed:false,score:0,hint:'अझै केही रेखा थपौँ। औँला चलाएर पूरा अक्षर लेखौँ।'};
    const b={minX:Math.min(...pts.map(p=>p.x)),maxX:Math.max(...pts.map(p=>p.x)),minY:Math.min(...pts.map(p=>p.y)),maxY:Math.max(...pts.map(p=>p.y))};
    if(b.maxX-b.minX<28||b.maxY-b.minY<28)return {passed:false,score:0,hint:'अक्षर अलि ठूलो बनाएर लेखौँ।'};
    let sample=pts;
    if(stage==='write'){
      const t=target.bounds;
      const w=Math.max(1,b.maxX-b.minX),h=Math.max(1,b.maxY-b.minY);
      sample=pts.map(p=>({x:t.minX+(p.x-b.minX)/w*(t.maxX-t.minX),y:t.minY+(p.y-b.minY)/h*(t.maxY-t.minY)}));
    }
    const within=p=>{
      for(let dy=-13;dy<=13;dy+=6)for(let dx=-13;dx<=13;dx+=6){if(target.alpha(p.x+dx,p.y+dy)>110)return true}
      return false
    };
    const matched=sample.filter(within).length,near=matched/Math.max(1,sample.length);
    const sampled=sample.filter((_,i)=>i%2===0);
    const covered=target.pts.filter(t=>sampled.some(p=>Math.abs(p.x-t.x)<=15&&Math.abs(p.y-t.y)<=15)).length/target.pts.length;
    const score=Math.round((near*.62+covered*.38)*100);
    const ok=stage==='trace'?(near>=.56&&covered>=.22&&score>=43):(near>=.40&&covered>=.17&&score>=31);
    return {passed:ok,score,hint:ok?'🌟 स्याबास! अभ्यास राम्ररी भयो।':'अर्कोपटक अक्षरको आकार र रेखा अझ मिलाएर प्रयास गरौँ।'};
  }
  window.expCheck=()=>{
    if(!['trace','write'].includes(stage))return;
    const a=findScore();assessment=a;passed=a.passed;
    feedback=a.passed?'🌟 स्याबास! नमुनासँग अनुमानित मिलान '+number(a.score)+'%। अब अर्को चरणमा जाऔँ!':'💛 '+a.hint;
    const item=selectedItem();
    if(a.passed)speak('स्याबास! '+item.symbol+' राम्रो अभ्यास भयो।');
    const status=document.querySelector('.exp-feedback');if(status){status.remove()}
    const actions=root.querySelector('.exp-actions');
    if(actions){actions.insertAdjacentHTML('beforebegin',assessmentMarkup());if(passed&&!actions.querySelector('[data-next]'))actions.insertAdjacentHTML('beforeend','<button class="exp-primary" data-next onclick="expAdvance()">अर्को चरण →</button>')}
  };
  function mount3d(){
    const host=document.getElementById('exp-3d-view'),fallback=document.getElementById('exp-3d-fallback');if(!host)return;
    let live=true,dispose=()=>{};sceneCleanup=()=>{live=false;dispose()};
    import('https://cdn.jsdelivr.net/npm/three@0.179.0/build/three.module.js').then(THREE=>{
      if(!live||!host.isConnected)return;
      let renderer;
      try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){throw e}
      host.appendChild(renderer.domElement);
      const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,2.4,9);camera.lookAt(0,.35,0);
      scene.add(new THREE.HemisphereLight(0xffffff,0x8c93b5,2.2));
      const light=new THREE.DirectionalLight(0xffffff,2.8);light.position.set(2,7,7);scene.add(light);
      const group=new THREE.Group();scene.add(group);
      function mat(color){return new THREE.MeshStandardMaterial({color,roughness:.47,metalness:.08})}
      function shape(geo,color,x,y,z,sx=1,sy=1,sz=1){const mesh=new THREE.Mesh(geo,mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);group.add(mesh);return mesh}
      function ball(color,x,y,z,r=1,sx=1,sy=1,sz=1){return shape(new THREE.SphereGeometry(r,24,18),color,x,y,z,sx,sy,sz)}
      function stem(color,x,y,z,r,h){return shape(new THREE.CylinderGeometry(r,r,h,14),color,x,y,z)}
      const kind=selectedItem().kind;
      const specials=['rabbit','clock','umbrella','plane','flag','hat','cart','drum','veg','plate','tooth','bow','face','water','tiger','bear','car','top','conch','hex','elephant','trident'];
      if(specials.includes(kind)){
        // Every model uses original primitive geometry; no third-party character assets.
        if(['rabbit','tiger','bear','elephant'].includes(kind)){
          const coat=kind==='rabbit'?0xf6e9dc:kind==='tiger'?0xf7a044:kind==='bear'?0x96634b:0x9da5af;
          ball(coat,-.25,-.28,0,.85,1.2,.85,1);ball(coat,.67,.35,.08,.66);
          for(const x of [-.7,.35])for(const z of [-.45,.45])stem(coat,x,-1.08,z,.15,.7);
          ball(0x242c3e,1,.51,.55,.09);ball(0x242c3e,1,.51,-.4,.09);
          if(kind==='rabbit'){ball(coat,.35,1.3,.0,.27,.7,1.8,.5);ball(coat,.85,1.3,.0,.27,.7,1.8,.5);ball(0xfdfdfd,-1.2,-.5,.2,.3)}
          if(kind==='tiger'){for(let i=0;i<4;i++){const stripe=shape(new THREE.BoxGeometry(.11,.8,.08),0x41352d,-.9+i*.43,.2,.78);stripe.rotation.z=i%2?.28:-.28}}
          if(kind==='bear'){ball(coat,.27,.88,-.4,.29);ball(coat,1.03,.88,-.4,.29)}
          if(kind==='elephant'){const trunk=stem(coat,1.27,-.25,.06,.19,1.28);trunk.rotation.z=.25;ball(coat,.38,.25,.72,.5,.7,1,0.3)}
        }
        else if(kind==='clock'){
          const disc=shape(new THREE.CylinderGeometry(1.4,1.4,.25,48),0xfff7dd,0,.08,0);
          disc.rotation.x=Math.PI/2;const rim=shape(new THREE.TorusGeometry(1.33,.12,12,48),0xefb74f,0,.08,.17);
          const hand=shape(new THREE.BoxGeometry(.10,1.12,.09),0x29456b,0,.47,.25);hand.rotation.z=.25;
          const small=shape(new THREE.BoxGeometry(.8,.1,.08),0x29456b,.3,.08,.27);
          ball(0x29456b,0,.08,.34,.15);
        }
        else if(kind==='umbrella'){
          const dome=shape(new THREE.SphereGeometry(1.5,32,16,0,Math.PI*2,0,Math.PI/2),0xed80b3,0,.55,0);
          const handle=stem(0x657ba0,0,-.42,0,.085,2.1);ball(0x657ba0,.18,-1.45,0,.19);
        }
        else if(kind==='plane'){
          const body=shape(new THREE.CylinderGeometry(.22,.32,3.2,20),0xf0f4fc,0,.1,0);body.rotation.z=Math.PI/2;
          shape(new THREE.BoxGeometry(1.05,.12,3),0x5b9de4,0,0,0);
          shape(new THREE.BoxGeometry(.6,.8,.15),0xe46868,-1.35,.4,0);
          shape(new THREE.ConeGeometry(.28,.6,20),0xe4a054,1.82,.1,0).rotation.z=-Math.PI/2;
        }
        else if(kind==='flag'){
          stem(0x7f858f,-.9,0,0,.07,3.4);
          const flag=shape(new THREE.PlaneGeometry(2,1.2),0xc5294b,.13,.9,.05);flag.material.side=THREE.DoubleSide;
          const trim=shape(new THREE.PlaneGeometry(1.3,.13),0x2547a0,.05,.27,.06);trim.material.side=THREE.DoubleSide;
          ball(0xffffff,.3,1,.15,.2);
        }
        else if(kind==='hat'){
          shape(new THREE.CylinderGeometry(1.45,1.45,.12,42),0x4d98df,0,-.6,0);
          shape(new THREE.CylinderGeometry(.82,.95,1.4,32),0x437eb7,0,.16,0);
          shape(new THREE.CylinderGeometry(.9,.9,.12,32),0xf4d46f,0,.84,0);
        }
        else if(kind==='cart'||kind==='car'){
          shape(new THREE.BoxGeometry(2.5,.85,1.25),kind==='car'?0xe96a60:0x6bb5df,0,-.25,0);
          if(kind==='car')shape(new THREE.BoxGeometry(1.25,.55,1.1),0xffdb8a,-.3,.47,0);
          for(const x of [-.85,.85])for(const z of [-.7,.7]){const w=shape(new THREE.CylinderGeometry(.31,.31,.16,20),0x38425c,x,-.82,z);w.rotation.x=Math.PI/2}
        }
        else if(kind==='drum'){
          shape(new THREE.CylinderGeometry(.8,1,.95,28),0xcc7b47,0,.08,0);
          shape(new THREE.CylinderGeometry(.82,.82,.12,28),0xf6db9f,0,.61,0);
          shape(new THREE.CylinderGeometry(.9,.9,.1,28),0xf6db9f,0,-.48,0);
        }
        else if(kind==='veg'){
          stem(0x66a865,0,-.65,0,.3,1.6);
          for(let i=0;i<7;i++)ball(0x52a64b,Math.cos(i)*.65,.65+Math.sin(i)*.25,Math.sin(i)*.45,.6);
        }
        else if(kind==='plate'){
          const dish=shape(new THREE.CylinderGeometry(1.4,1.4,.15,46),0xf5f2ed,0,-.25,0);dish.rotation.x=.15;
          const rim=shape(new THREE.TorusGeometry(1.25,.12,12,48),0x88b8d2,0,-.15,.07);rim.rotation.x=Math.PI/2;
        }
        else if(kind==='tooth'){
          ball(0xfafafa,0,.42,0,1,.8,.95,.7);
          for(const x of [-.4,.4]){const root=shape(new THREE.ConeGeometry(.34,1.2,20),0xf7f7f7,x,-.77,0);root.rotation.z=Math.PI}
        }
        else if(kind==='bow'){
          const arc=shape(new THREE.TorusGeometry(1.25,.11,9,40,Math.PI),0xb67a4a,0,.2,0);arc.rotation.z=Math.PI/2;
          shape(new THREE.CylinderGeometry(.018,.018,2.5,8),0xf5f2e2,.02,.2,0);
          const arrow=stem(0x857c6d,0,.15,.4,.04,3);
          shape(new THREE.ConeGeometry(.19,.45,8),0x8c9daa,0,1.88,.4);
        }
        else if(kind==='face'){
          ball(0xf3c69c,0,0,0,1.2,1,1.2,.8);
          shape(new THREE.ConeGeometry(.3,.9,16),0xe6ad7f,0,-.14,1.05).rotation.x=Math.PI/2;
          for(const x of [-.48,.48])ball(0x334255,x,.4,.84,.09);
        }
        else if(kind==='water'){
          ball(0x58c5ef,0,-.35,0,1,1,.95,.88);
          shape(new THREE.ConeGeometry(.72,1.25,32),0x58c5ef,0,.85,0);
        }
        else if(kind==='top'){
          shape(new THREE.ConeGeometry(1.15,1.4,32),0xf7a44c,0,-.3,0).rotation.z=Math.PI;
          shape(new THREE.CylinderGeometry(1.15,1.15,.55,32),0x86b3fc,0,.52,0);stem(0xb97b3e,0,1.08,0,.11,.7);
        }
        else if(kind==='conch'){
          for(let i=0;i<7;i++)ball(0xeed6bc,-.75+i*.24,-.35+i*.22,0,.3+i*.12);
        }
        else if(kind==='hex'){
          shape(new THREE.CylinderGeometry(1.3,1.3,.55,6),0x9e8fea,0,.1,0).rotation.x=Math.PI/2;
        }
        else if(kind==='trident'){
          stem(0xb98045,0,-.3,0,.11,3.4);
          for(const x of [-.65,0,.65]){const shaft=stem(0xaeb8c8,x,.86,0,.10,1.1);shape(new THREE.ConeGeometry(.22,.6,12),0xc1cedf,x,1.7,0)}
          shape(new THREE.BoxGeometry(1.4,.12,.12),0xaeb8c8,0,.6,0);
        }
      }
      else if(kind==='flower'){
        stem(0x4fa66c,0,-.8,0,.11,2.5);
        for(let i=0;i<7;i++){const a=2*Math.PI*i/7;ball(0xff74bb,Math.cos(a)*.9,1+Math.sin(a)*.9,.2,.65,.8,1,.3)}
        ball(0xffc843,0,1,.55,.56,1,1,.6);ball(0x3db36d,-.5,-.7,.1,.5,1,.3,.8);
      }else if(kind==='fish'){
        ball(0xffa43c,0,0,0,1.2,1.6,.8,.7);const tail=shape(new THREE.ConeGeometry(.76,1.5,3),0xff7f4c,-1.7,0,0);tail.rotation.z=Math.PI/2;
        ball(0xffffff,.62,.35,.67,.16);ball(0x222d45,.69,.35,.8,.08);
        for(let i=0;i<4;i++)ball(0x9de6ff,1.3+i*.35,.35+i*.4,.1,.14);
      }else if(kind==='cow'||kind==='animal'){
        ball(0xf5f0e7,0,0,0,1,1.6,.85,.7);ball(kind==='cow'?0xfaf6ee:0xf0a76e,1.1,.45,.1,.67);
        for(let x of [-.85,.75])for(let z of [-.4,.4])stem(0x715c52,x,-1.05,z,.16,.9);
        ball(0x373e50,1.42,.63,.6,.09);ball(0x373e50,1.42,.63,-.45,.09);
        if(kind==='cow'){ball(0x363f4c,-.5,.35,.62,.38,1.3,.7,.3);ball(0xf4a9b2,1.55,.17,.1,.35,1,.7,1)}
      }else if(kind==='tree'){
        stem(0x9b6a48,0,-.8,0,.26,2.3);
        for(let i=0;i<4;i++)ball(0x49ad6e,Math.cos(i*1.6)*.7,.75+(i%2)*.6,Math.sin(i*1.6)*.5,.95);
      }else if(kind==='house'){
        shape(new THREE.BoxGeometry(2.4,2,1.7),0xffd79d,0,-.35,0);
        const roof=shape(new THREE.ConeGeometry(2.15,1.3,4),0xd67871,0,1.18,0);roof.rotation.y=Math.PI/4;
        shape(new THREE.BoxGeometry(.6,1.1,.09),0x7f5035,0,-.8,.89);
      }else if(kind==='fruit'){
        ball(0xe4414b,0,.2,0,1.1,1,.95,1);
        stem(0x78523c,0,1.25,0,.1,.45);ball(0x4baf65,.3,1.25,0,.4,1,.3,.6);
      }else if(kind==='bird'){
        ball(0x58b4e8,0,0,0,1,1,.8,.8);
        ball(0xffe9b5,.45,.55,.2,.52);ball(0x23324b,.63,.7,.57,.09);
        const beak=shape(new THREE.ConeGeometry(.25,.65,3),0xffbf46,1,.45,.3);beak.rotation.z=-Math.PI/2;
        ball(0x3379ba,-.4,-.1,.7,.55,1.3,.5,.45);
      }else if(kind==='book'){
        shape(new THREE.BoxGeometry(2.2,1.55,.3),0x397fd1,0,0,0);
        shape(new THREE.BoxGeometry(1.9,1.32,.06),0xfefefe,0,.04,.19);
      }else{
        const top=shape(new THREE.DodecahedronGeometry(1.35),0xffb94d,0,0,0);top.rotation.z=.15;
        ball(0x92dbff,-1.4,-.85,.4,.37);ball(0xd49df0,1.4,.7,-.3,.33);
      }
      const base=shape(new THREE.CylinderGeometry(2.3,2.5,.32,48),0x8eb9f0,0,-1.75,0);
      base.material.roughness=.8;
      let rid=0,alive=true;
      const resize=()=>{let w=host.clientWidth||400,h=host.clientHeight||300;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h)};
      resize();const ro=new ResizeObserver(resize);ro.observe(host);
      function frame(){if(!live||!alive)return;group.rotation.y+=.011;group.position.y=Math.sin(performance.now()*.0015)*.08;renderer.render(scene,camera);rid=requestAnimationFrame(frame)}
      frame();dispose=()=>{alive=false;cancelAnimationFrame(rid);ro.disconnect();renderer.dispose();if(renderer.domElement.parentNode)renderer.domElement.remove();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}})};
    }).catch(()=>{if(!live)return;host.classList.add('hide');fallback.classList.remove('hide')});
  }
  // Story words can also be tapped and spoken individually.
  const originalStory=story;
  story=function(i){
    originalStory(i);
    const storyText=document.querySelector('#storyspace .story');
    if(!storyText||!stories[i])return;
    const pieces=stories[i][2].split(/\s+/).filter(Boolean);
    storyText.innerHTML=pieces.map((w,j)=>'<button class="exp-story-word" onclick="expStoryWord('+i+','+j+')" aria-label="'+esc(w)+' उच्चारण">'+esc(w)+'</button>').join(' ');
    speak(stories[i][1]);
  };
  window.expStoryWord=(i,j)=>{const p=stories[i]?.[2].split(/\s+/).filter(Boolean)||[];if(p[j])speak(p[j])};
  const originalPick=pick;
  pick=function(v){
    if(selected!==null)return;
    const question=current;
    originalPick(v);
    if(question)speak(question.names?question.names[v]:typeof v==='number'?number(v):v);
  };
  // Capture finished standalone application without changing the existing game pages.
  render();
})();
