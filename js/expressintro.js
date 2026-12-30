// The night express. Only the picture changes hands here. exJourney owns the trip.
async function exIntro(leader){
  const T=THREE,pi=Math.PI,still=isStill.matches,who=nameOf(leader),origin=room;
  const node=(tag,parent,css,text='')=>{
    const e=document.createElement(tag);e.style.cssText=css;e.textContent=text;parent.append(e);return e;
  };
  const root=node('div',document.body,'position:fixed;inset:0;z-index:10000;background:#070911;display:grid;place-items:center;color:#fff;overflow:hidden;pointer-events:auto');
  root.id='ex-intro';
  const frame=node('div',root,'position:relative;width:min(100vw,177.778vh);aspect-ratio:16/9;overflow:hidden');
  const canvas=node('canvas',frame,'display:block;width:100%;height:100%');
  const shade=node('div',frame,'position:absolute;inset:0;background:linear-gradient(#05081680,transparent 18%,transparent 71%,#030611e6),radial-gradient(ellipse,transparent 56%,#04051b55);pointer-events:none');
  const caption=node('div',frame,'position:absolute;bottom:6%;left:7%;right:7%;text-align:center;font:700 clamp(16px,2.05vw,32px)/1.26 "Trebuchet MS",sans-serif;text-shadow:0 2px 3px #000,0 0 9px #000');
  caption.setAttribute('aria-live','polite');
  const credit=node('div',frame,'position:absolute;left:4%;top:5%;font:700 clamp(11px,1vw,17px) sans-serif;letter-spacing:.2em;color:#ffdb8d;text-shadow:0 1px 3px #000','NIGHT EXPRESS   /   06');
  const skip=node('button',frame,'position:absolute;top:4%;right:3%;font:600 14px sans-serif;background:#090d1fc9;border:1px solid #ffffff66;border-radius:5px;color:white;cursor:pointer;padding:7px 13px','Esc  ·  Skip');
  skip.type='button';
  let renderer,raf,finish,fail;
  const done=new Promise((resolve,reject)=>{finish=resolve;fail=reject});
  const key=e=>{
    if(e.key!=='Escape'&&e.key!==' '&&e.key!=='Enter')return;
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)finish();
  };
  skip.onclick=finish;window.addEventListener('keydown',key,true);
  const owned=[],keep=o=>{owned.push(o);return o};
  let hero;
  try{
    renderer=new T.WebGLRenderer({canvas,antialias:!still&&innerWidth>=960,alpha:false});
    const width=Math.min(1440,Math.max(640,innerWidth));
    renderer.setSize(width,Math.round(width*9/16),false);
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,16/9,.025,45);
    scene.background=new T.Color(0x15203a);
    scene.fog=new T.Fog(0x20294a,4.6,14);
    scene.add(new T.HemisphereLight(0xffe4ba,0x857198,1.15));
    const moon=new T.DirectionalLight(0x87caff,.96);moon.position.set(-3,2,1);scene.add(moon);
    const lamp=new T.PointLight(0xffb961,1.35,5);lamp.position.set(.5,2.35,-.4);scene.add(lamp);
    const cube=keep(new T.BoxGeometry()),paints=new Map();
    const box=(x,y,z,w,h,d,col,lit=false)=>{
      const id=col+(lit?0x1000000:0);
      if(!paints.has(id))paints.set(id,keep(lit?new T.MeshBasicMaterial({color:col}):new T.MeshLambertMaterial({color:col})));
      const m=new T.Mesh(cube,paints.get(id));m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m);return m;
    };
    // Brass luggage rails, petrol blue upholstery, passing pools of platform light.
    const brass=0xc38a45,wood=0x67382b,trim=0x342332,glass=0x204570,lights=[];
    box(0,-.065,-3,5,.12,16,wood);box(0,.002,-3,1.83,.01,16,0x782a36);
    box(0,2.68,-3,5,.12,16,0xe4cc9e);box(0,1.3,-10.5,5,2.6,.15,trim);
    box(0,1.1,-10.38,1.52,2.2,.12,wood);box(0,1.42,-10.3,1,.81,.04,glass,true);
    box(0,2.39,-10.3,.38,.08,.06,0xfe7445,true);
    for(const s of [-1,1]){
      box(s*.85,.012,-3,.025,.01,16,brass);
      box(s*2.42,1.3,-3,.12,2.6,16,wood);
      box(s*2.29,.91,-3,.25,.07,16,brass);
      box(s*2.03,2.05,-3,.69,.055,16,trim);
      box(s*1.7,2.16,-3,.033,.033,16,brass);
      for(let i=0;i<8;i++){
        const z=3-i*1.8;
        box(s*2.34,1.45,z,.09,1.04,1.56,trim);
        box(s*2.28,1.45,z,.04,.91,1.43,glass,true);
        box(s*2.24,1.73,z,.04,.027,1.44,brass);
        box(s*2.23,1.45,z+.67,.13,1.01,.16,0x8f3b3b);
        lights.push(box(s*2.25,1.38,z,.015,.42,.065,0xffcd79,true));
        if(i%3!==1){
          box(s*2,2.23,z,.46,.29,.78,i%2?0x913e2a:0x185d5f);
          box(s*2,2.23,z+.17,.47,.3,.06,brass);
        }
        if(s===1&&Math.abs(z)<2.4)continue;
        box(s*1.65,.22,z,1.23,.43,.71,0x163748);
        box(s*1.65,.48,z,1.26,.12,.76,0x26777a);
        box(s*1.65,.79,z-.34,1.25,.7,.13,0x185465);
        box(s*1.65,1.1,z-.34,1.26,.1,.15,0xf1c892);
      }
    }
    for(let z=3;z>-10;z-=2.4){
      box(0,2.55,z,1.1,.1,.36,brass);box(0,2.49,z,.96,.04,.26,0xffedb4,true);
    }
    const dome=keep(new T.SphereGeometry(1,12,8));
    const armour=(m,i)=>{
      const r=m.userData.rig,body=r.inner,head=new T.Group();
      r.head.parent.add(head);head.position.copy(r.head.position);
      r.head.visible=false;r.faces.forEach(f=>f.visible=false);
      r.persona='fierce';r.fids=[];
      const shell=[0x512b2b,0x344644,0x414454,0x514533,0x303640,0x3a4033][i];
      const dark=0x10151d,metal=0x454b51,mark=i?0xe5ab51:0xff3924;
      const piece=(parent,x,y,z,w,h,d,c,round=false,lit=false)=>{
        const b=box(x,y,z,w,h,d,c,lit);
        if(round)b.geometry=dome;
        parent.add(b);return b;
      };
      const h=(...a)=>piece(head,...a),vest=(...a)=>piece(body,...a);
      h(0,.164,0,.15,.167,.15,dark,true);
      h(0,.234,-.014,.174,.118,.173,shell,true);
      h(0,.227,.118,.30,.046,.10,shell);
      h(0,.24,.181,.065,.052,.028,metal);
      h(0,.12,.103,.128,.106,.084,0x262c34,true);
      h(0,.115,.181,.09,.069,.036,dark);
      for(let j=-1;j<=1;j++)h(0,.112+j*.016,.201,.063,.005,.005,metal);
      for(const s of [-1,1]){
        h(s*.156,.156,0,.044,.109,.09,metal);
        h(s*.079,.178,.134,.144,.069,.071,dark).rotation.z=.18*s;
        h(s*.069,.177,.169,.104,.032,.01,i?0x935a27:0x982416).rotation.z=.19*s;
        h(s*.068,.181,.176,.092,.008,.006,mark,false,true).rotation.z=.19*s;
        h(s*.087,.103,.151,.042,.057,.027,i?metal:0xd2c6a8).rotation.z=.25*s;
        vest(s*.105,.853,.095,.052,.192,.055,dark);
        vest(s*.108,.858,.126,.042,.038,.014,metal);
        piece(s<0?r.armR:r.armL,0,-.063,0,.079,.082,.093,shell,true);
      }
      vest(0,.937,0,.129,.079,.117,dark,true);
      vest(0,.906,.08,.235,.069,.104,shell);
      vest(0,.761,.029,.296,.259,.221,0x1c232c);
      vest(0,.793,.148,.18,.09,.021,shell);
      for(const s of [-1,1])vest(s*.022,.8,.16,.016,.058,.01,mark).rotation.z=-s*.61;
      for(let j=-1;j<=1;j++){
        vest(j*.085,.68,.15,.076,.095,.06,shell);
        vest(j*.085,.709,.184,.074,.026,.012,metal);
      }
      if(!i||i===3)h(0,.278,.173,.12,.05,.078,dark);
      if(!i)for(const s of [-1,1])h(s*.032,.279,.215,.032,.032,.016,mark,true,true);
      if(i===2||i===5)h(.163,.29,0,.011,.19,.012,dark);
      m.userData.mask=head;
    };
    const actors=[],guns=[],hands=[],gunmen=[[-.02,-.8],[-.64,-2.3],[.67,-2.8],[-.16,-3.8],[.74,-5],[-.76,-5.4]];
    for(const [i,[x,z]] of gunmen.entries()){
      const m=personModel({shirt:i?'#30373b':'#512b2b',pants:'#1a1a34',hair:'#221a24',
        skin:['#d19970','#975b45','#ebc293'][i%3],hat:'#232237',bag:'#e4a744',nobag:1},63+i);
      armour(m,i);m.position.set(x,0,z);m.rotation.y=-x*.24;scene.add(m);actors.push(m);
      const gun=exGun(i?2:0);scene.add(gun);guns.push(gun);
      const hand=new T.Group();hand.position.set(.047,-.34,.02);
      m.userData.rig.armL.add(hand);hands.push(hand);
    }
    const copy={...leader,w:null},grip=monBuild(copy).grip;
    hero=monModel(copy);scene.add(hero);
    const rig=hero.userData.rig,hold=new T.Group(),arm=rig.armR;
    const mount=grip.part==='armR'&&arm?(arm.userData.j?.at(-1)||arm):grip.part==='head'&&rig.head||rig.inner;
    hold.position.set(...grip.pos);mount.add(hold);
    const size=1.02/(hero.userData.top||1),gun=guns[0],boss=actors[0];
    const from=new T.Vector3(),to=new T.Vector3(),eye=new T.Vector3(),view=new T.Vector3();
    // Match the centred gameplay sightline and the back of the slide.
    const bounds=new T.Box3().setFromObject(gun),dim=bounds.getSize(new T.Vector3());
    const k=.36/Math.max(.01,dim.z),rest=new T.Vector3(.145,-.134,-.28);
    rest.addScaledVector(new T.Vector3(-(bounds.min.x+bounds.max.x)/2,dim.y*.24-bounds.max.y,-bounds.max.z),k);
    const sleeve=new T.Group();cam.add(sleeve);scene.add(cam);
    sleeve.position.set(.145,-.134,-.28);
    sleeve.add(box(.012,-.125,.07,.095,.115,.23,0x263347),box(0,-.092,.008,.108,.103,.105,0x583a31),
      box(.012,-.117,.069,.1,.112,.035,brass));
    const cue=[[0,'“Steal every monster aboard. Vane wants the lot.”'],[2.65,'“And the passengers?”'],
      [4.12,'“Kill everyone. Start at the back.”'],[6.08,''],[8.22,who+' has the Undertaker.'],[9.9,'']];
    let beat=-1,hit=false,caught=false,launched=false,lastPose=-1;
    const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
    function paint(time){
      const n=cue.findLastIndex(q=>q[0]<=time);
      if(n!==beat){beat=n;caption.textContent=cue[n][1];credit.hidden=n>0}
      // A held insert, a look down the carriage, then the partner hears the order.
      const t=still?(time<2.65?1:time<4.12?3:time<5.62?4.9:time<6.55?6.1:
        time<7.12?6.6:time<7.94?7.12:time<9.78?8.55:10.55):time;
      if(still&&lastPose===t)return;
      lastPose=t;
      const ease=(at,d)=>smooth((t-at)/d),wind=ease(5.43,.55),leap=ease(6.19,.37);
      const recoil=ease(6.69,.58),settle=ease(6.72,.61),catchGun=ease(6.72,1.2);
      const shift=ease(8.62,1.49),fp=ease(9.74,.73),freeze=Math.min(.13,Math.max(0,t-6.56));
      const clock=t-freeze;
      if(t>=6.19&&!launched){launched=true;rig.play('headbutt',730);snd('whirl')}
      if(t>=6.56&&!hit){hit=true;hands[0].getWorldPosition(from);snd('big');boss.userData.rig.play('flinch',680)}
      if(t>=7.92&&!caught){caught=true;snd('draw')}
      for(let i=0;i<actors.length;i++){
        const m=actors[i],r=m.userData.rig,back=i?ease(6.72+i*.095,.32):recoil;
        const [x,z]=gunmen[i];
        m.position.set(x+(i?0:.87*back),i?0:-.24*back,z-(i?.16:.43)*back);
        m.rotation.z=i?0:-.68*back;m.rotation.y=i?-x*.24:-.09-.47*back;
        r.talk=!still&&(i===0&&n!==1&&n<3||i===1&&n===1);
        r.tick(clock+i*.71,0,true);
        r.head.visible=false;r.faces.forEach(f=>f.visible=false);
        m.userData.mask.quaternion.copy(r.head.quaternion);
        r.armR.rotation.x=-.48;
        const lift=i?.74+.5*ease(7.35+i*.1,.56):.37+1.13*ease(3.61,1.4)+.65*back;
        r.armL.rotation.set(-lift,0,.04);r.armL.userData.j[0].rotation.set(0,0,0);
        if(!i&&hit)continue;
        const g=guns[i];hands[i].getWorldPosition(g.position);g.position.y+=.057;
        g.rotation.set(lift-1.52,pi+m.rotation.y,0,'YXZ');g.scale.setScalar(i?.64:.84);
      }
      hero.rotation.y=2.72+.17*ease(4.42,.45)+.25*settle;
      hero.position.set(-.31+.42*leap-.25*settle,.25*Math.sin(pi*leap)+.105*(leap-settle),
        1.04+.14*wind-1.35*leap+.42*settle);
      hero.scale.set(size,size*(1-.19*wind+.19*leap-.1*Math.sin(settle*pi)),size);
      rig.tick(clock,0,true);
      if(rig.head){
        rig.head.rotation.y+=.32*(1-ease(4.24,.29));
        rig.head.rotation.x+=.18*wind-.28*leap+.1*settle-.24*Math.sin(pi*catchGun);
      }
      if(arm&&grip.part==='armR')arm.rotation.x-=1.04*ease(7.38,.51);
      if(hit){
        hold.getWorldPosition(to);
        gun.position.lerpVectors(from,to,catchGun);
        gun.position.y+=.06+.89*4*catchGun*(1-catchGun);
        gun.rotation.set(.05-.14*catchGun,pi-.09+(pi+.09)*catchGun,2*pi*catchGun,'YXZ');
      }
      // Keep the axis of the train through the reverse and the hand-off.
      let fov=41;
      if(t<2.65){eye.set(1.02,.33,.35);view.set(.12,.826,-.81);fov=41}
      else if(t<4.12){eye.set(-.12,1.73,2.4);view.set(0,.82,-2.7);fov=44}
      else if(t<5.43){eye.set(.45,.72,-.38);view.set(-.31,.61,1.04);fov=42-4*ease(4.12,1.2)}
      else if(t<8.62){
        const close=ease(5.6,.94),arc=Math.sin(pi*catchGun);
        eye.set(2.06-.46*close+.24*settle,.78+.41*arc,.34-.61*close);
        view.set(.02,.73+.79*arc,.2-.58*close);fov=47-5*close+4*arc;
      }else{
        const angle=(1-shift)*1.83;
        eye.set(-.14+1.86*Math.sin(angle),.78+.39*shift,.25+1.86*Math.cos(angle)-1.55*fp);
        view.set(0,.66+.44*shift,-.28-4.3*shift);fov=45+17*shift;
      }
      hero.visible=fp<.87;
      sleeve.visible=fp>.52;
      sleeve.position.y=-.134-.38*(1-ease(10.12,.33));
      cam.position.copy(eye);cam.lookAt(view);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
      if(fp){
        to.copy(rest).applyMatrix4(cam.matrixWorld);
        gun.position.lerp(to,fp);gun.quaternion.slerp(cam.quaternion,fp);
        gun.scale.setScalar(.84+(k-.84)*fp);
      }
      for(let i=0;i<lights.length;i++)lights[i].visible=!still&&((i+clock*6)%8)<1.2;
      shade.style.opacity=String(1-.7*fp);
      renderer.render(scene,cam);
    }
    let elapsed=0,last=0;
    const loop=now=>{
      if(room!==origin||!root.isConnected||elapsed>=10.9){finish();return}
      if(last&&!document.hidden)elapsed+=Math.min(.075,(now-last)/1000);
      last=now;
      try{paint(elapsed)}catch(err){fail(err);return}
      raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
    await done;
  }finally{
    cancelAnimationFrame(raf);window.removeEventListener('keydown',key,true);root.remove();
    if(hero)freeModel(hero);
    for(const obj of owned)obj.dispose();
    if(renderer){renderer.dispose();renderer.forceContextLoss()}
  }
}
