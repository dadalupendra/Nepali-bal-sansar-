/* Procedural, original 3D educational scenes. No external artwork. */
export async function createLifeDemo3D(mount) {
  const T = await import('three');
  const renderer = new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  renderer.domElement.className='cinema-webgl';
  mount.append(renderer.domElement);
  const scene=new T.Scene();
  scene.background=new T.Color(0xd7ecff);
  const camera=new T.PerspectiveCamera(36,1,.1,100);
  camera.position.set(0,2.65,8.7);
  camera.lookAt(0,1.65,0);
  const hemi=new T.HemisphereLight(0xffffff,0xa2b5d2,2.6);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffffff,3.3);sun.position.set(-3.2,6,7);scene.add(sun);
  const back=new T.DirectionalLight(0xc6d6ff,2);back.position.set(4,4,-4);scene.add(back);
  const world=new T.Group();scene.add(world);
  const palette={skin:0xf5ba90,hair:0x43305e,shirt:0x695ad5,pants:0x3554aa,shoe:0xf4f4f8,grass:0x90cfaa,white:0xffffff,tooth:0xfffdf1,red:0xed6554,blue:0x66b8ef};
  const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,roughness:.55,metalness,flatShading:false});
  function mesh(geo,col,parent=world){const m=new T.Mesh(geo,mat(col));parent.add(m);return m}
  function sphere(x,y,z,r,col,parent=world,scale){const m=mesh(new T.SphereGeometry(r,24,16),col,parent);m.position.set(x,y,z);if(scale)m.scale.set(...scale);return m}
  function box(x,y,z,w,h,d,col,parent=world,round=false){const m=mesh(new T.BoxGeometry(w,h,d),col,parent);m.position.set(x,y,z);return m}
  function cylinder(x,y,z,rt,rb,h,col,parent=world){const m=mesh(new T.CylinderGeometry(rt,rb,h,24),col,parent);m.position.set(x,y,z);return m}
  function ring(x,y,z,rad,tube,col,parent=world){const m=mesh(new T.TorusGeometry(rad,tube,10,48),col,parent);m.position.set(x,y,z);return m}
  function cone(x,y,z,r,h,col,parent=world){const m=mesh(new T.ConeGeometry(r,h,22),col,parent);m.position.set(x,y,z);return m}
  function makeChild(x=-1.7,sweater=palette.shirt){
    const g=new T.Group();g.position.x=x;world.add(g);
    sphere(0,2.55,0,.46,palette.skin,g,[.96,1.08,.90]);
    sphere(0,2.79,-.03,.46,palette.hair,g,[1,.4,1]);
    for(const s of [-1,1]){
      sphere(s*.17,2.57,.38,.045,0x27213f,g);
      sphere(s*.18,2.59,.415,.012,0xffffff,g);
      sphere(s*.27,2.52,.06,.1,palette.skin,g);
    }
    const smile=new T.CatmullRomCurve3([
      new T.Vector3(-.14,2.36,.39),new T.Vector3(0,2.31,.425),new T.Vector3(.14,2.36,.39)
    ]);
    const mouth=new T.Mesh(new T.TubeGeometry(smile,18,.014,7,false),mat(0xb35b69));g.add(mouth);
    sphere(0,1.68,0,.48,sweater,g,[.85,1.05,.68]);
    sphere(0,1.58,.38,.15,0xffe9a2,g);
    for(const s of [-1,1]){
      const arm=cylinder(s*.45,1.73,0,.13,.16,.85,palette.skin,g);arm.rotation.z=s*-.36;
      const sleeve=cylinder(s*.40,1.97,0,.17,.14,.37,sweater,g);sleeve.rotation.z=s*-.36;
      cylinder(s*.19,.84,0,.16,.17,.71,palette.pants,g);
      sphere(s*.19,.37,.17,.22,palette.shoe,g,[1,.5,1.45]);
    }
    return g;
  }
  let child,props,extras={},eventId='',step=0,frame=0,raf=0,alive=true;
  const reduced=Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  function clearWorld(){
    world.traverse(node=>{
      if(node.isMesh){node.geometry?.dispose();node.material?.dispose()}
    });
    world.clear();
    extras={};
  }
  function room(color=0xc8edff){
    scene.background.set(color);
    const floor=box(0,-.14,0,13,.2,8,0xe7eaf8);
    box(0,-.02,-2.65,11,.2,.26,0xd0d8f3);
    // corner stage pedestal
    cylinder(0,.06,0,3,3,.15,0xf6f6ff);
    ring(0,.17,0,2.97,.032,0xe0ddff).rotation.x=Math.PI/2;
  }
  function build(id){
    clearWorld();eventId=id;frame=0;
    room(id==='sleep'?0x6c7bb3:id==='road'?0xbddff7:id==='kindness'?0xffe7f3:0xcbeaff);
    child=makeChild();
    props=new T.Group();world.add(props);
    if(id==='sugar'){
      // single giant cutaway-style tooth and candy; spot grows only after repeated sugars
      const tooth=new T.Group();tooth.position.set(1.55,.28,0);props.add(tooth);
      sphere(0,1.45,0,.70,palette.tooth,tooth,[1,1.12,.85]);
      for(const dx of [-.34,.34]){const root=cone(dx,.38,0,.29,.85,0xf5eee2,tooth);root.rotation.z=dx*-.35}
      for(const dx of [-.35,.30])sphere(dx,1.96,.14,.34,0xffffff,tooth,[1,.65,.9]);
      extras.cavity=sphere(.26,1.73,.59,.18,0x5b3832,tooth,[1,.3,.9]);extras.cavity.scale.set(.0001,.0001,.0001);
      extras.acid=new T.Group();tooth.add(extras.acid);
      for(let i=0;i<11;i++)sphere(Math.sin(i*1.8)*.83,1.2+Math.cos(i*.9)*.85,.7,.065,i%2?0xf15d43:0xf6c248,extras.acid);
      extras.brush=new T.Group();props.add(extras.brush);extras.brush.position.set(2.55,1.3,.6);
      const handle=box(0,.5,0,.18,1.55,.16,0x2a9db7,extras.brush);handle.rotation.z=.2;
      box(0,1.26,0,.53,.22,.26,0xffffff,extras.brush);
      extras.candy=new T.Group();props.add(extras.candy);
      for(let i=0;i<6;i++){const x=-.2+Math.sin(i*2.7)*.38,y=.9+Math.cos(i*1.8)*.30;
        const candy=sphere(x,y,.65,.22,[0xff6b7c,0xffbd70,0xb37aff][i%3],extras.candy);
        candy.scale.set(1,.7,.8)}
    }else if(id==='phone'){
      const phone=new T.Group();phone.position.set(1.75,1.4,.1);phone.rotation.z=-.2;props.add(phone);
      box(0,0,0,1.08,1.76,.13,0x343d61,phone);
      extras.screen=box(0,0,.083,.93,1.51,.05,0x6ac8f3,phone);
      sphere(0,-.84,.09,.052,0xffffff,phone);
      extras.handPhone=new T.Group();props.add(extras.handPhone);
      extras.handPhone.position.set(-1.22,1.79,.5);extras.handPhone.rotation.z=-.36;
      box(0,0,0,.35,.60,.10,0x2e395f,extras.handPhone);
      box(0,.02,.065,.29,.47,.025,0x75d7f0,extras.handPhone);
      extras.book=box(1.5,.78,.3,1.3,.16,.98,0xffd390,props);
      extras.book.rotation.z=.30;
      extras.moon=sphere(1.7,2.94,-.5,.31,0xfff3af,props);
      extras.moon.visible=false;
    }else if(id==='hands'){
      const h=new T.Group();h.position.set(1.62,1.35,.2);props.add(h);
      for(const dx of [-.4,.4]){
        sphere(dx,0,0,.34,palette.skin,h,[.68,1.15,.75]);
        for(let j=0;j<4;j++)cylinder(dx-.20+j*.13,.45,0,.055,.055,.42,palette.skin,h);
      }
      extras.hands=h;
      extras.dirt=new T.Group();props.add(extras.dirt);
      for(let i=0;i<10;i++)sphere(1.25+(i%5)*.16,1.22+Math.floor(i/5)*.3,.63,.06,0xc45f56,extras.dirt);
      extras.soap=box(2.6,.7,.3,.65,.33,.46,0x71d5de,props);
      extras.bubbles=new T.Group();props.add(extras.bubbles);
      for(let i=0;i<13;i++)sphere(1.65+Math.sin(i)*.7,1.5+Math.cos(i*1.7)*.75,.50,.07,0xd6faff,extras.bubbles);
    }else if(id==='food'){
      cylinder(1.70,.65,.1,.99,.99,.16,0xffffff,props);
      extras.sweets=new T.Group();props.add(extras.sweets);
      for(let i=0;i<6;i++)sphere(1.35+(i%3)*.26,.86,Math.floor(i/3)*.35-.22,.16,0xff7794,extras.sweets);
      extras.healthy=new T.Group();props.add(extras.healthy);
      const fruit=[0x7ecb56,0xffa141,0xeb5242,0xf6d68a,0x74b77c,0xeec763,0x5c9b58,0xb47adb];
      fruit.forEach((col,i)=>sphere(1.65+Math.cos(i*.785)*.48,.87,Math.sin(i*.785)*.35,col,extras.healthy));
      extras.water=cylinder(2.65,.75,.4,.19,.19,.66,0x73cde8,props);
    }else if(id==='sleep'){
      box(1.35,.47,0,2.45,.40,1.43,0xc7a1d8,props);
      box(1.35,.82,-.05,2.3,.30,1.20,0xe6daff,props);
      box(.4,1.04,-.03,.35,.73,1.35,0x916d9e,props);
      extras.pillow=box(.91,1.04,.0,.60,.14,1.04,0xfdf4ff,props);
      extras.moon=sphere(2.0,3.2,-1.5,.46,0xffeab3,props);
      extras.phone=box(2.5,.9,.2,.45,.86,.08,0x4d71b0,props);
      for(let i=0;i<5;i++)sphere(.9+i*.5,3.22+(i%2)*.3,-1.7,.06,0xffffff,props);
    }else if(id==='road'){
      box(1.5,-.01,0,3.6,.06,3.5,0x8a95ab,props);
      for(let i=0;i<5;i++)box(.42+i*.56,.05,.2,.34,.03,2.9,0xffffff,props);
      const pole=cylinder(2.75,1.50,-.9,.09,.09,2.75,0x4f5b72,props);
      box(2.75,2.78,-.9,.55,1.25,.35,0x38465e,props);
      extras.red=sphere(2.75,3.11,-.65,.18,0xee4c42,props);
      extras.green=sphere(2.75,2.48,-.65,.18,0x49bd7c,props);
      sphere(3.5,.3,-1.9,.26,0xe6a66c,props); // stylised parked vehicle
      extras.green.material.emissive=new T.Color(0x063e13);
    }else if(id==='books'){
      extras.book=new T.Group();extras.book.position.set(1.65,.95,.3);props.add(extras.book);
      const left=box(-.48,0,0,1.03,.12,1.47,0xffe6b8,extras.book);left.rotation.z=.17;
      const right=box(.48,0,0,1.03,.12,1.47,0xf2c9fa,extras.book);right.rotation.z=-.17;
      for(let i=0;i<5;i++)sphere(-.72+i*.36, .28,-.52,.10,[0xe66a91,0xf9bc6c,0x79bea5][i%3],extras.book);
      extras.star=new T.Group();props.add(extras.star);
      for(let i=0;i<7;i++)sphere(.75+Math.sin(i*.82)*1.20,2.1+Math.cos(i)*.60,.2,.07,0xffda77,extras.star);
    }else if(id==='kindness'){
      extras.friend=makeChild(1.45,0xe69cbf);
      extras.toy=new T.Group();props.add(extras.toy);
      extras.toy.position.set(.1,.44,.85);
      sphere(0,.12,0,.22,0xf6c16e,extras.toy);
      for(const dx of [-.18,.18])sphere(dx,.28,0,.12,0xe6a858,extras.toy);
      extras.friend.position.y=-.08;
    }
    setStep(0);
  }
  function setStep(s){
    step=Math.max(0,Math.min(4,s));frame=0;
    if(!child)return;
    child.rotation.z=0;child.position.y=0;
    if(eventId==='sugar'){
      extras.cavity.scale.setScalar(step>=3?.95:step===2?.35:.001);
      extras.acid.visible=step>=2&&step<4;
      extras.candy.visible=step<=1;
      extras.candy.position.set(step===1?-1.25:0,step===1?1.02:0,step===1?.23:0);
      extras.brush.visible=step===4;
    }else if(eventId==='phone'){
      extras.screen.material.color.set(step>=3?0x263e58:0x6ac8f3);
      extras.book.visible=step>=3;
      extras.handPhone.visible=step<=2;
      extras.moon.visible=step<=1||step===4;
      child.rotation.z=step<=1?-.08:0;
    }else if(eventId==='hands'){
      extras.dirt.visible=step<3;
      extras.soap.visible=step>=1;
      extras.bubbles.visible=step===2||step===3;
    }else if(eventId==='food'){
      extras.sweets.visible=step===0;
      extras.healthy.visible=step>=1;
      extras.water.visible=step>=3;
    }else if(eventId==='sleep'){
      extras.phone.visible=step<=1;
      extras.moon.visible=true;
      child.rotation.z=step>=3?-1.48:step===2?-.10:0;
      child.position.x=step>=3?.10:-1.7;
      child.position.y=step>=3?.78:0;
    }else if(eventId==='road'){
      extras.red.material.color.set(step<3?0xea4f48:0x763f3a);
      extras.green.material.color.set(step>=3?0x60ed88:0x275338);
      child.position.x=step>=3?-.2:-1.7;
    }else if(eventId==='books'){
      extras.star.visible=step>=1;
    }else if(eventId==='kindness'){
      extras.friend.position.x=step>=2?.95:1.45;
      extras.friend.position.y=step===1?-.18:0;
      extras.toy.position.y=step>=2?.65:.44;
    }
  }
  function animate(now){
    if(!alive)return;
    raf=requestAnimationFrame(animate);
    if(document.hidden)return;
    const t=now*.001;
    if(!reduced){
      if(eventId!=='sleep'||step<3)child.position.y=Math.sin(t*2)*.028;
      if(eventId==='road'&&step>=3)child.position.x=-.2+Math.sin(t*.6)*.04;
      if(eventId==='sugar'){
        if(extras.brush?.visible)extras.brush.position.y=1.40+Math.sin(t*7)*.22;
        extras.candy.rotation.y=t*.35;
        extras.acid.rotation.y=t*.7;
      }
      if(eventId==='phone'&&step<3)extras.screen.material.emissive=new T.Color(0x0d4264);
      if(eventId==='hands'&&extras.hands)extras.hands.rotation.z=Math.sin(t*5)*.085;
      if(eventId==='books'&&extras.star)extras.star.rotation.y=t*.5;
      if(eventId==='kindness'&&extras.toy)extras.toy.rotation.y=t*.3;
      props.rotation.y=Math.sin(t*.27)*.08;
    }
    renderer.render(scene,camera);
  }
  function resize(){
    const w=mount.clientWidth||720,h=mount.clientHeight||390;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  observer?.observe(mount);
  window.addEventListener('resize',resize);
  build('sugar');resize();raf=requestAnimationFrame(animate);
  return {
    set(id,index){if(id!==eventId)build(id);setStep(index)},
    dispose(){alive=false;cancelAnimationFrame(raf);observer?.disconnect();window.removeEventListener('resize',resize);clearWorld();renderer.dispose();renderer.domElement.remove()}
  };
}
