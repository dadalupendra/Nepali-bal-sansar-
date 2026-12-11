(function(root){
'use strict';
const R=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const C=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const T=(x,y,t,size=22,color='#243452')=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-weight="800" font-size="'+size+'" fill="'+color+'" text-anchor="middle">'+t+'</text>';
const P=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
const bg=(a,b)=>'<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'+R(0,0,480,280,'url(#bg)')+C(406,45,24,'#fff7b5')+C(75,42,24,'#ffffff')+C(99,43,26,'#ffffff')+C(121,49,17,'#ffffff');
const hills=()=>P('M0 235 Q90 151 185 216 Q260 132 355 208 Q418 166 480 216 L480 280 L0 280Z','#8bd29c');
const base=(a='#a4ddf7',b='#eafaff')=>bg(a,b)+hills()+R(0,225,480,55,'#8dc889');
const thumb={
 word(){
  let s=base('#d6f4fa','#effff6')+T(240,51,'BUILD THE WORD',23,'#456b72')+T(240,148,'🍎',83);
  ['A','P','P','L','E'].forEach((x,i)=>{s+=R(90+i*62,191,55,55,'#ffe4a0',9)+T(117+i*62,228,x,29,'#6c4e3e')});return s;
 },
 memory(){
  let s=bg('#ffd4d8','#ffd5e8');
  for(let y=0;y<3;y++)for(let x=0;x<4;x++){
   let px=65+x*91,py=22+y*72;s+=R(px+3,py+4,76,62,'#b86c8c',9)+R(px,py,76,62,'#fff4dc',9);
   s+=T(px+38,py+41,['🐻','🍎','🐝','🐶','🍌','🐻','❔','🍎','🐶','🍌','🐝','❔'][y*4+x],33);
  }return s+T(240,265,'FIND THE MATCH',17,'#884869');
 },
 typing(){
  let s=base('#8ce2f7','#d1faff')+T(240,52,'TYPING ADVENTURE',24)+T(240,152,'🐿️',75);
  for(let i=0;i<8;i++){s+=R(53+i*48,194,43,48,'#f7f9f5',6)+T(75+i*48,227,['F','J','D','K','S','L','A',';'][i],22)}return s;
 },
 sentence(){
  let s=bg('#ffd8b1','#f5c9a2')+R(57,28,366,216,'#805245',15)+T(240,66,'SENTENCE QUEST',23,'#ffe7a9');
  ['We','learn','new','words'].forEach((x,i)=>{s+=R(76+i*84,102,76,58,'#ffe4a5',8)+T(114+i*84,138,x,18,'#593f36')});
  return s+R(102,190,276,32,'#d9a477',8)+T(240,214,'1  →  2  →  3  →  4',21,'#593f36');
 },
 catch(){
  let s=base('#84d9fa','#e4faff');
  [['🍎',87,100],['🍌',200,154],['🐸',348,91],['🍇',135,189],['🍎',398,184]].forEach(v=>s+=T(v[1],v[2],v[0],47));
  return s+R(132,235,216,36,'#fff7da',10)+T(240,260,'CATCH THE WORD!',20,'#397259');
 },
 numberline(){
  let s=base('#9ddfff','#f1fdff')+R(0,208,480,72,'#5ab8dc');
  for(let i=0;i<6;i++){s+=R(18+i*78,214,69,42,'#b6c7c5',21)+T(53+i*78,243,2+i*2,23)}
  return s+T(183,182,'🐸',77)+T(340,145,'⭐',34);
 },
 fraction(){
  let s=R(0,0,480,280,'#96e2c9')+R(52,13,376,253,'#db9e6c',18)+T(240,51,'PIZZA FRACTIONS',24,'#643d2e');
  [[143,126,'½'],[330,126,'¼'],[143,216,'¾'],[330,216,'⅓']].forEach(v=>{
   s+=C(v[0],v[1],50,'#ad603c')+C(v[0],v[1],44,'#f8c86c')+T(v[0],v[1]+11,v[2],38,'#8a3f2e')
  });return s;
 },
 shop(){
  let s=R(0,0,480,280,'#e5c5a0')+R(41,13,398,256,'#a97556',12)+R(63,25,354,51,'#f4d9a6',9)+T(240,59,'CANDY COIN SHOP',23,'#75432b');
  for(let y=0;y<3;y++)for(let x=0;x<5;x++){
   let px=88+x*65,py=87+y*56;s+=R(px,py,50,46,'#fff0d6',6)+T(px+25,py+32,['🍎','🍌','🍪','🍬','🪙'][(x+y)%5],30)
  }return s;
 },
 runner(){
  let s=base('#9cdef8','#e6fbff')+P('M165 107 L315 107 L464 280 L18 280Z','#b8947d')+T(240,55,'5 + 7 = ?',29);
  [8,12,16].forEach((n,i)=>{s+=R(107+i*101,151,83,52,'#fbe5a2',9)+T(149+i*101,187,n,26)});
  return s+T(239,263,'🦖',77);
 },
 maze(){
  let s=R(0,0,480,280,'#c99a62')+R(42,11,395,258,'#e7c48d',14);
  const walls=['00000000','01101010','00100010','10111010','10000010','10101110','00000000'];
  for(let y=0;y<7;y++)for(let x=0;x<8;x++)s+=R(62+x*44,26+y*33,42,31,walls[y][x]==='1'?'#8c6651':'#f4e2ae',3);
  return s+T(85,55,'🐭',31)+T(400,247,'🏁',30)+T(266,147,'⭐',28);
 },
 coding(){
  let s=base('#b6e8f5','#edffff')+R(56,30,367,204,'#7ab5ca',15);
  for(let y=0;y<4;y++)for(let x=0;x<6;x++)s+=R(70+x*58,46+y*44,53,39,(x===3&&y===1)||(x===1&&y===2)?'#567c94':'#bde5c6',4);
  return s+T(103,98,'🤖',46)+T(390,220,'🏁',38)+T(274,117,'⭐',30)+R(143,243,197,29,'#fff8d5',8)+T(241,264,'↑ → → ↓ ▶',23);
 },
 sorting(){
  let s=bg('#ffdab6','#fff1d9')+R(0,220,480,60,'#e6bc9a')+T(240,53,'SORT THE OBJECTS',23,'#734b56');
  s+=R(40,96,179,146,'#a9d5f4',17)+R(261,96,179,146,'#f7bddc',17);
  return s+T(129,132,'LIVING',19)+T(350,132,'NONLIVING',18)+T(129,205,'🌳',66)+T(350,205,'🚲',66)+T(241,92,'🦋',40);
 }
 ,
 'nepali-trace'(){
   let s=bg('#e6d9ff','#ffeed7')+R(89,30,302,221,'#fff8f1',16)+T(240,71,'TRACE NEPALI',22,'#5c458d');
   s+=T(240,186,'क',148,'#a487ed')+R(109,215,263,15,'#d4c4f4',6);
   return s;
 },
 'nepali-matra'(){
   let s=bg('#ffd9e9','#ffdfba')+T(240,53,'NEPALI MATRA',22,'#774467')+
   R(42,93,120,93,'#fff8eb',15)+R(180,93,120,93,'#fff8eb',15)+R(318,93,120,93,'#fff8eb',15);
   return s+T(102,158,'क',69,'#733a83')+T(241,158,'ा',69,'#733a83')+T(379,158,'का',63,'#733a83')+T(240,226,'क + ा = का',27,'#753859');
 },
 'nepali-sound'(){
   let s=bg('#c7effc','#d8edff')+T(240,53,'HEAR THE LETTER',22,'#346a85');
   s+=R(142,69,196,143,'#ffffffbb',29)+T(240,148,'ख',98,'#2e6591')+
    T(107,191,'🔊',64)+T(240,238,'kha',31,'#2e6591');
   return s;
 },
 'nepali-bazaar'(){
   let s=R(0,0,480,280,'#f4d3a0')+R(37,22,408,241,'#c88757',14)+T(240,56,'NEPALI BAZAAR',22,'#fff5cb');
   const v=['🍎','🍌','🥭','📚','🐐','🏠'];
   for(let i=0;i<6;i++){const x=87+(i%3)*110,y=86+Math.floor(i/3)*83;
     s+=R(x-36,y-20,82,74,'#fff1cc',10)+T(x+5,y+30,v[i],47);
   }return s;
 },
 'nepali-story'(){
   let s=bg('#b9f0d1','#fdf6b9')+R(60,35,358,207,'#f5ecd1',17)+T(240,63,'STORY ADVENTURE',22,'#446b54');
   s+=T(152,149,'📖',83)+T(331,145,'🚸',72)+T(244,211,'सही बाटो छानौँ',26,'#3e6455');
   return s;
 }
};
/* Keep text inside a fixed width: approximate bold Arial at ~0.56em per character, and squeeze the glyphs only when needed. */
const fitText=(text,maxWidth,size)=>{
 const approx=String(text).length*size*0.56;
 return approx>maxWidth?' textLength="'+maxWidth+'" lengthAdjust="spacingAndGlyphs"':'';
};
/* Subject games: the thumbnail scene comes from the module's META.scene = [label, emojiScene, [top, bottom]].
   The label printed on the picture is the stage's own name (same data source as the card title), so they always match. */
function sceneGraphic(mode,stage){
 if(thumb[mode])return thumb[mode]();
 const m=window.BalGameKit&&window.BalGameKit.meta(mode);
 if(!m||!m.scene)return thumb.coding();
 const [moduleLabel,scene,[a,b]]=m.scene;
 const label=stage&&stage.nameEn?stage.nameEn:moduleLabel;
 return bg(a,b)+hills()+R(0,225,480,55,'#8dc889')+
  '<text x="240" y="51" font-family="Arial,sans-serif" font-weight="800" font-size="22" fill="#2f4560" text-anchor="middle"'+fitText(label,440,22)+'>'+escapeXML(label)+'</text>'+
  T(240,170,scene,scene.length>12?46:80);
}
const escapeXML=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
function art(mode,stage){
 const graphic=sceneGraphic(mode,stage);
 if(!stage)return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">'+graphic+'</svg>';
 const level=Math.max(1,Math.min(10,Number(stage.level)||1));
 const palette=['#5146b5','#235f89','#8b4267','#26644b','#996326','#6b529b'];
 const tint=palette[(level-1)%palette.length];
 const rawTitle=(stage.nameEn||'Learning Game').slice(0,40);
 const title=escapeXML(rawTitle);
 // The title banner stops before the LEVEL badge (x 371) so long names are never hidden behind it.
 const banner=R(0,239,480,41,'#fefefe')+R(0,239,9,41,tint)+
  '<text x="23" y="266" font-family="Arial,sans-serif" font-size="20" font-weight="800" fill="#263249"'+fitText(rawTitle,330,20)+'>'+title+'</text>'+
  R(371,14,96,34,tint,9)+
  '<text x="419" y="37" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="800" fill="#ffffff">LEVEL '+level+'</text>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280" role="img" aria-label="'+title+'">'+graphic+banner+'</svg>';
}
root.BalArcadeArt={art,uri:(mode,stage)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art(mode,stage))};
})(window);
