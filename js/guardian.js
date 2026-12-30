/* Load after animcore, relay, clash and bloodrush. Both calls are visual only.
   The defended side owns the slot. The rules supply the actual contact frame. */
function gdStart(side,benchIndex,variant='normal'){return gdStage.start(side,benchIndex,variant)}
function gdHit(side){return gdStage.hit(side)}

const gdStage=(()=>{
  const slots=[null,null],pool=new Map(),layers=new WeakMap();
  let owner=null;
  // Each row describes equally spaced keys. Root clips use local right, up,
  // forward and yaw. Pose clips leave the legs to the existing IK pass.
  const clip=(name,tag,len,rows)=>{
    const tracks={};
    for(const [key,values] of Object.entries(rows))
      tracks[key]=values.map((v,i)=>[i/(values.length-1),v,'smooth']);
    return axCompile({v:1,name:'gd'+name,len,tags:[tag],bodies:['any'],tracks});
  };
  const routes={
    dive:clip('Dive','enter',290,{x:[-3.6,-2,-.7,0],y:[3.8,2.4,.65,0],z:[-3,-1.2,.12,0],ry:[.5,.5,.15,0]}),
    heavy:clip('Drop','enter',310,{x:[-2.5,-1,-.14,0],y:[2.7,2,.06,0],z:[-3,-1.3,0,0],ry:[.46,.25,.05,0]}),
    fish:clip('Dart','enter',205,{x:[-5,-2.5,-.35,.24,0],y:[.3,.55,.1,.23,0],z:[-1,-1.3,-.6,.03,0],ry:[1.4,1,.6,-.28,0]}),
    coil:clip('Coil','enter',320,{x:[-3,-1.5,-1.1,-.46,0],y:[.05,0,.08,.02,0],z:[-4,-2,-.65,.12,0],ry:[1.4,.08,.3,1,0]}),
    bound:clip('Bound','enter',255,{x:[-3.6,-2.3,-1,-.15,0],y:[0,.66,.8,.1,0],z:[-3,-1.7,-.6,-.1,0],ry:[.77,.72,.44,.1,0]}),
    spring:clip('Spring','enter',275,{x:[-3.2,-1.9,-.6,-.14,0],y:[.1,1.6,.05,.27,0],z:[-3,-1.3,-.33,-.08,0],ry:[.8,.45,.15,.05,0]}),
    run:clip('Slide','enter',240,{x:[-4,-2,-.45,0],y:[.12,.35,.04,0],z:[-3,-1.4,-.12,0],ry:[1,.72,.35,0]})
  };
  function family(data){
    const f=data.f,t=f.torso;
    if(data.rig.gait==='fish'||/^(finny|torpedo|discus|puffball|walkfish)$/.test(t))return 'fish';
    if(/^(snake|worm|wyrm)$/.test(t)||data.rig.coiled)return 'coil';
    if(t==='bird'||f.arms==='wings'||data.rig.armWings)return 'dive';
    if(/^(brute|queen|hulk|kaiju)$/.test(t)||data.rig.gait==='plod')return 'heavy';
    if(t==='blob'||t==='floater'||t==='ghost')return 'spring';
    if(t==='quad'||t==='bug'||data.rig.low4)return 'bound';
    return 'run';
  }
  const brace=clip('Brace','guard',240,{
    aR:[-.4,-1.6,-1.94],aL:[-.6,-1.38,-1.8],oR:[.35,.05,-.43],oL:[.2,0,-.38],
    rx:[.25,.12,-.09],hx:[-.2,-.08,.17],s:[.05,-.02,-.14],lA:[.34,0,-.25],lB:[-.4,0,.25]
  });
  const travel={
    dive:clip('Flare','enter',290,{wing:[.9,-.7,1,.25],rx:[.42,.3,-.3,0],tail:[0,.8,0]}),
    heavy:clip('Plant','enter',310,{s:[.05,.06,.01,-.15,0],rx:[-.18,.24,0]}),
    fish:clip('Flick','enter',205,{tail:[-.9,1,-1,.6,0],rz:[-.32,.26,0],long:[.14,.08,0]}),
    coil:clip('Wind','enter',320,{tail:[1,-1.2,.85,-.7,0],ry:[-.4,.46,-.35,0],long:[.15,-.13,0]}),
    bound:clip('Reach','enter',255,{long:[0,.2,-.1,0],rx:[-.3,.32,0],tail:[.7,-.4,0]}),
    spring:clip('Bounce','enter',275,{s:[.05,.18,-.24,.1,0],rz:[.35,-.22,0]}),
    run:clip('Stride','enter',240,{lA:[.5,-.5,.38,0],lB:[-.5,.5,-.38,0],rz:[.2,-.1,0]})
  };
  const block={
    normal:clip('Absorb','guard',250,{s:[-.08,-.14,.03,0],hx:[.18,.28,-.08,0],rx:[-.12,-.23,.08,0]}),
    perfect:clip('Return','guard',220,{s:[-.12,-.05,.09,0],aR:[0,-.46,.48,0],ry:[-.24,.34,0],wing:[.8,.1,0]}),
    late:clip('Catch','guard',290,{rz:[.36,-.25,.15,0],aL:[.84,-.2,0],hx:[-.28,.22,0],s:[-.05,-.16,0]})
  };
  const look=clip('LookBack','exit',350,{hy:[0,1.12,.96,0],ry:[0,.44,.36,0],hx:[0,-.1,.16,0]});
  const notice=clip('Notice','react',340,{hy:[0,-.62,-.36,0],hx:[0,-.17,.07,0],s:[0,-.08,0]});
  const reactions={
    clCut:clip('Cut','react',290,{rz:[0,-.24,.1,0],hy:[0,.48,-.18,0],jaw:[0,.55,0]}),
    clHold:clip('Hold','guard',320,{aR:[0,-1.7,-1.4,0],aL:[0,-1.7,-1.4,0],s:[0,-.19,.06,0]}),
    clSplice:clip('Receive','react',540,{hy:[0,.92,.3,0],oL:[0,1.1,.4,0],ry:[0,.45,-.2,0]}),
    brHold:clip('Gather','guard',250,{aL:[0,-1.38,-1.26,0],oL:[0,-.42,0],hx:[0,.32,.12,0]}),
    brShake:clip('Unravel','react',260,{hz:[0,.42,-.32,.12,0],oR:[0,.9,0],oL:[0,.9,0],s:[0,-.12,0]}),
    brLast:clip('Resolve','react',620,{hx:[0,.42,.24,-.3,0],s:[0,-.14,-.1,.09,0],wing:[0,-.4,1,0]})
  };

  // Add to the current action before IK, without stopping a strike or a stunt.
  const apply=Rig.prototype.apply;
  Rig.prototype.apply=function(p,t,L){
    const a=layers.get(this);
    if(a){
      if(a.owner!==B||a.lead&&a.lead!==arena.mon[a.side])layers.delete(this);
      else if(a.lead){
        const u=(arena.clock-a.time)*a.rate;
        if(u>=1||u<0)layers.delete(this);
        else axSample(a.clip,u,p,a.opt);
      }else{
        a.opt.weight=a.weight;
        axSample(brace,a.entry,p,a.opt);
        if(a.entry<1)axSample(travel[a.family],a.entry,p,a.opt);
        if(a.age>=0&&!a.still){
          const recoil=Math.max(0,a.age-38);
          if(recoil<a.block.json.len)axSample(a.block,recoil/a.block.json.len,p,a.opt);
          if(a.age>130&&a.age<480)axSample(look,(a.age-130)/350,p,a.opt);
        }
      }
    }
    return apply.call(this,p,t,L);
  };
  function react(side,c,mirror=false){
    const lead=arena.mon?.[side],rig=lead?.m.userData.rig;
    if(!B||!rig||isStill.matches)return;
    layers.set(rig,{owner:B,lead,side,clip:c,time:arena.clock,rate:(S.fast?1650:1000)/c.json.len,opt:{mirror}});
  }
  for(const key of Object.keys(reactions)){
    const play=CX_PLAY[key];
    if(play)CX_PLAY[key]=function(e,...args){
      react(key==='clCut'?1-e.side:e.side,reactions[key]);
      return play.call(this,e,...args);
    };
  }

  function drop(s){
    const a=slots[s];if(!a)return;
    a.g.parent?.remove(a.g);layers.delete(a.data.rig);slots[s]=null;
  }
  function clear(){
    drop(0);drop(1);
    for(const model of pool.values())freeModel(model.m);
    pool.clear();owner=null;
  }
  function start(s,i,variant){
    if(!B||!arena.on||!stage.scene||!(s===0||s===1)||!Number.isInteger(i))return false;
    const team=B.b.s[s],c=team.team[i]?.c;
    if(!c||(BW?team.i:arena.pose[s].idx??team.i)===i||!arena.mon[s]||!arena.mon[1-s])return false;
    if(owner!==B){clear();owner=B}
    drop(s);
    let model=pool.get(c);
    if(!model){
      const g=new THREE.Group(),m=monModel(c),shadow=shadowMesh(1),data=m.userData;
      m.scale.setScalar(Math.min(1.12,1.85/(data.top||1)));
      g.add(m,shadow);model={g,m,shadow,data,family:family(data)};pool.set(c,model);
    }
    const lead=arena.mon[s],p=lead.g.position,q=arena.mon[1-s].g.position;
    const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
    const ux=d>.01?dx/d:s?-1:1,uz=d>.01?dz/d:0;
    const sign=uz*(cam.pos.x-p.x)-ux*(cam.pos.z-p.z)<0?-1:1;
    const route=routes[model.family],still=isStill.matches;
    const a=slots[s]={...model,owner:B,s,i,leader:lead,ux,uz,sign,route,still,
      block:variant==='perfect'?block.perfect:variant==='late'?block.late:block.normal,
      duration:route.json.len*(variant==='late'?.58:1),rate:S.fast?1.65:1,
      time:0,age:-1,entry:still?1:0,weight:1,root:zeroPose(),opt:{mirror:sign<0},key:s+':'+i};
    layers.set(a.data.rig,a);stage.scene.add(a.g);
    react(s,notice,sign<0);placeGuard(a);
    return true;
  }
  function placeGuard(a){
    const {s,m,data,g,shadow,root:r,leader,sign,ux,uz,age,still}=a;
    const leave=still?0:clamp01((age-315)/270),p=leader.g.position;
    a.entry=still||age>=0?1:clamp01(a.time/a.duration);
    a.weight=still?.75:1-leave;
    r.x=r.y=r.z=r.ry=0;
    if(!still)axSample(a.route,leave?1-leave:a.entry,r);
    const slide=age<0||still?0:1-(1-clamp01((age-38)/175))**3;
    const dist=1.04+r.z-slide*(a.block===block.perfect?.1:a.block===block.late?.48:.31);
    const lateral=sign*(.32+r.x);
    const floor=BW?BW.f[s].y:leader.m.position.y;
    g.position.set(p.x+ux*dist+uz*lateral,0,p.z+uz*dist-ux*lateral);
    m.position.y=Math.max(0,floor+r.y);
    m.rotation.y=Math.atan2(ux,uz)+sign*(r.ry+leave*2.5);
    const fade=still?0:Math.max(1-5*a.entry,4*leave-3,0);
    const u=data.mat.uniforms;
    u.uFade.value=Math.max(data.base||0,fade);
    u.uFlash.value=still||age<0?0:Math.max(0,1-age/115);
    if(data.aura)data.aura.visible=fade<.3;
    shadow.visible=fade<.5;shadow.scale.setScalar(1/(1+m.position.y*.5));
    g.visible=!(cxAl&&cxAl.s===s&&cxAl.i===a.i);
    const bench=B.ixPool?.get(a.key);if(bench)bench.g.visible=false;
    data.tick(age>=0&&age<38?a.contactClock:arena.clock,0,true);
  }
  function hit(s){
    const a=slots[s];
    if(!a||owner!==B||a.age>=0||!arena.on)return false;
    a.age=0;a.contactClock=arena.clock;placeGuard(a);
    const perfect=a.block===block.perfect,p=a.g.position;
    const at={x:p.x+a.ux*.28,y:a.m.position.y+a.data.top*a.m.scale.y*.56,z:p.z+a.uz*.28};
    if(!a.still){
      SPK.guard(at,perfect);
      arena.shake=Math.max(arena.shake||0,perfect?.075:.045);
      // Local recoil holds for 38 ms. Never change Brawl simulation time.
    }
    snd(perfect?'lock':'block',1);
    return true;
  }
  const tick=ghostTick;
  ghostTick=function(dt){
    tick(dt);
    if(!owner)return;
    if(B!==owner||!arena.on){clear();return}
    const paused=bpPaused()||BW?.pause;
    for(let s=0;s<2;s++){
      const a=slots[s];if(!a)continue;
      if(a.leader!==arena.mon[s]||a.g.parent!==stage.scene){drop(s);continue}
      if(paused){const bench=B.ixPool?.get(a.key);if(bench)bench.g.visible=false;continue}
      const ms=dt*1000*a.rate;
      a.time+=ms;if(a.age>=0)a.age+=ms;
      if(a.age>=(a.still?190:585)||a.age<0&&a.time>3600){drop(s);continue}
      placeGuard(a);
    }
  };
  const end=finish;
  finish=function(...args){clear();return end.apply(this,args)};
  return {start,hit};
})();
