/* Brawl motion layers. Local rig axes only, before foot solving. No extra
   hit boxes or input locks. All motion follows simulation time. */
(()=>{
  const poses=new WeakMap(),base=Rig.prototype.apply,old=SHOT.brawl;
  const piece=(name,values)=>axCompile({v:1,name,len:400,tracks:Object.fromEntries(
    Object.entries(values).map(([k,a])=>[k,a.map((x,i)=>[i/(a.length-1),x,'smooth'])]))});
  const stance=piece('Split stance',{rx:[.1,.15,.1],ry:[-.18,-.11,-.18],hx:[-.08,-.13,-.08],
    aR:[-.89,-.94,-.89],aL:[-1.23,-1.14,-1.23],eR:[.66,.63,.66],eL:[.5,.55,.5],
    lA:[.26,.13,.26],lB:[-.29,-.22,-.29],s:[-.04,-.06,-.04],tail:[.12,-.12,.12]});
  const weave=piece('Outside slip',{x:[0,.15,.21,0],rz:[0,-.23,-.13,0],hx:[0,.22,0],s:[0,-.19,-.09,0],ry:[0,.28,0]});
  const wind=piece('Load',{rx:[0,.29,-.08],s:[0,-.13,-.04],aR:[0,.6,.31],oL:[0,.52,.2],ry:[0,-.42,-.18],tail:[0,-.55,.16]});
  const lift=piece('Chase',{rx:[.32,-.17,-.44,0],lA:[-.6,.81,.48,0],lB:[.38,-.72,-.5,0],aL:[.6,-.85,-.3,0],wing:[0,1,.4,0]});
  const ride=piece('Carry',{rx:[-.31,-.58,-.12,.21],rz:[-.07,-.26,-.32,0],lA:[.35,.14,-.52,0],lB:[.12,.54,-.22,0],tail:[-.6,.5,-.2],jaw:[.45,.89,0]});
  const catchWeight=piece('Settle',{s:[-.26,-.13,.05,0],rx:[.45,.18,-.11,0],hx:[-.15,.19,0],wing:[.38,0],kW:[.4,.1,0]});
  const clasp=piece('Plant and catch',{s:[0,-.09,-.12,-.04,0],rx:[0,.18,.32,.12,0],
    ry:[0,-.19,.08,.15,0],aR:[0,-.42,-.91,-.57,0],aL:[0,-.34,-.83,-.56,0],
    eR:[0,.27,.05,.39,0],eL:[0,.23,.06,.36,0],tail:[0,.18,-.27,-.12,0]});
  const check=piece('Brace',{s:[0,-.11,0],rx:[0,.24,0],aR:[-.3,-.47,-.3],aL:[-.43,-.62,-.43],jaw:[0,.21,0]});
  const drive=piece('Follow through',{ry:[0,.25,.14,0],rx:[0,.18,.08,0],oR:[0,-.21,0],z:[0,.08,0],tail:[0,.35,0]});
  const recoil=piece('Recoil',{rx:[0,-.27,-.18,0],rz:[0,-.23,-.04,0],hx:[0,-.31,.13,0],jaw:[.1,.53,0],s:[-.1,.06,0]});
  const miss=piece('Overreach',{rx:[0,.27,0],hx:[0,-.13,0],z:[0,.1,0],ry:[0,.29,0]});
  const step=bwStep;
  bwStep=function(f,dt){
    const r=rigOf(f.s),y=f.y,st=f.st;
    step(f,dt);
    if(!BW||!r||isStill.matches)return;
    let h=poses.get(r);
    if(!h||h.w!==BW){h={f,w:BW,mirror:!!f.s,weight:1,land:-9,stance:0};poses.set(r,h)}
    h.f=f;
    if(y>.001&&f.y<=.001)h.land=BW.t;
    if(st!=='roll'&&f.st==='roll')h.roll=BW.t;
    const target=f.st==='idle'&&f.stun<=0&&f.y<.01?1:0;
    h.stance+=(target-h.stance)*Math.min(1,dt*14);
  };
  const land=bwLand;
  bwLand=function(s,a,q){
    const w=BW,v=1-s,d=w.f[v],hp=B.b.a(v).c.hp;
    const ok=land.apply(this,arguments);
    if(w===BW&&ok&&!isStill.matches&&B.b.a(v).c.hp<hp){
      w.gdImpact=w.t;w.gdVictim=v;w.gdPower=a.la||a.big||d.st==='ko'?1:a.hv?.75:.32;
      w.gdHand=(d.got&1)===1;
    }
    return ok;
  };
  Rig.prototype.apply=function(p,t,l){
    const h=poses.get(this),w=BW;
    if(h&&h.w===w&&!w.cine&&!isStill.matches){
      const f=h.f,u=w.t-w.gdImpact;
      h.mirror=!!f.s;
      if(h.stance>.02){h.weight=h.stance*.65;axSample(stance,(w.t*1.15+f.s*.5)%1,p,h)}
      h.weight=.72;
      if(f.st==='tell'&&f.tl)axSample(wind,f.t/f.tl.d,p,h);
      if(f.st==='roll')axSample(weave,(w.t-h.roll)/.34||0,p,h);
      if(f.st==='grab')axSample(clasp,clamp01(f.t/.45),p,h);
      if(f.st==='guard')axSample(check,Math.min(1,f.t/.35),p,h);
      if(f.st==='air')axSample(ride,clamp01(.5-f.vy*.05),p,h);
      else if(f.y>.04&&f.st!=='atk')axSample(lift,clamp01(.5-f.vy*.05),p,h);
      if(w.t-h.land<.24)axSample(catchWeight,(w.t-h.land)/.24,p,h);
      if(f.st==='atk'&&!f.hit&&f.atk&&f.t>f.atk.u+f.atk.a)
        axSample(miss,(f.t-f.atk.u-f.atk.a)/f.atk.r,p,h);
      if(u>=0&&u<.24){
        h.weight=.4+w.gdPower*.45;h.mirror=w.gdHand;
        axSample(f.s===w.gdVictim?recoil:drive,u/.24,p,h);
      }
    }
    return base.call(this,p,t,l);
  };
  SHOT.brawl=function(){
    const q=old(),w=BW;
    if(isStill.matches||w.cine)return q;
    const a=w.f[0],b=w.f[1],h=Math.max(a.y,b.y),u=w.t-w.gdImpact;
    const gap=Math.hypot(a.x-b.x,a.z-b.z);
    // Wider at the apex. Keep the grounded fighter in frame on the chase.
    q.f+=Math.min(6,h*1.65)-Math.max(0,2.4-gap)*.92;
    q.p[1]-=Math.min(.43,h*.17);
    if(u>=0&&u<.32){
      const pulse=w.gdPower*Math.sin(Math.PI*u/.32)**2;
      q.f-=pulse*2.15;
      const v=w.f[w.gdVictim];
      q.l[0]+=(v.x-q.l[0])*.07*pulse;
      q.l[2]+=(v.z-q.l[2])*.07*pulse;
    }
    return q;
  };
})();
