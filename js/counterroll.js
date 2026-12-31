/* Brawl only. Load after teamfight, teamroll and the combat HUD.
   All durations use the fight's simulation clock. No wall timers or save state. */
let crCanBreak,crBreak;
(()=>{
  const land=bwLand,shots=bwShots,step=bwStep,think=bwThink,tick=bwTick,enter=bwEnter;
  const tell=bwTell,attack=bwAttack,guard=cxbGuard,reverse=cxbReversal,draw=bwOver,guide=cxGuide;
  const live=w=>w&&B&&!w.pause&&!bpPaused()&&!w.over&&!B.b.over&&!w.busy&&!w.ko&&!w.cine&&
    !(w.wait>0)&&B.b.a(0).c.hp>0&&B.b.a(1).c.hp>0;
  const windowV=()=>S.timing==='relaxed'?.18:.12;
  const fresh=f=>f.in.v&&f.crWindow>0&&bwCan(f)&&f.stun<=0&&f.y<.1;
  const safe=s=>BW.t<cxbX().bkI[s];
  function crClear(f){
    f.atk=f.buf=f.tl=f.trPass=null;
    f.hit=f.guard=f.t=f.dash=f.adT=f.wj=f.spike=f.vx=f.vz=0;
    f.gp=9;f.crWindow=0;
    f.ai.plan.length=0;
  }
  function crRelease(f){
    crClear(f);f.st='idle';f.stun=f.vy=f.got=f.gotT=f.juggle=f.gb=0;
    f.trChain=null;BW.combo[1-f.s]=0;
  }
  function crPush(f,away,speed,duration){
    crClear(f);
    const a=bwFace(away,f);
    f.st=f.y>.05?'air':'hurt';f.stun=duration;
    f.vx=Math.sin(a)*speed;f.vz=Math.cos(a)*speed;f.vy=Math.min(0,f.vy);
    f.ai.t=duration;act(f.s,'flinch',duration*1000);
  }
  function crSpark(s,burst){
    const f=BW.f[s],p=stBody(s),a=bwFace(f,BW.f[1-s]);
    p.x+=Math.sin(a)*.42;p.z+=Math.cos(a)*.42;
    BW.crSpark={p,t:.16,burst};
    if(!isStill.matches){
      arena.pose[s].hf=.68;
      fxRing(p,burst?2.1:1.05,[.55,.94,1],{life:.16});
    }
    BW.stop=Math.max(BW.stop||0,burst?.085:.065);
    snd(burst?'power':'lock',2);snd(burst?'whirl':'clang');
  }

  // Sample both inputs before side zero can hit side one. A held key never
  // renews the window. A tap during hit stun cannot bank a perfect guard.
  function crSample(f){
    const held=!!f.in.v;
    if(held&&!f.crHeld){
      f.crWindow=!f.crRetry&&bwCan(f)&&f.stun<=0&&f.y<.1?windowV():0;
      f.crRetry=.32;
    }
    if(!held)f.crWindow=0;
    f.crHeld=held;
  }
  bwStep=function(f,dt){
    if(!f.s){crSample(f);crSample(BW.f[1])}
    const strain=f.gg||0;
    step(f,dt);
    if(!BW||!f.guard||f.st!=='guard'||safe(f.s))return;
    if(fresh(f)){f.gg=strain;return}
    // Holding tires the arms. Only contact can actually crush a guard.
    f.gg=Math.max(f.gg||0,Math.min(94,strain+dt*5));
  };
  cxbGuard=function(s,n){
    if(!safe(s))return guard(s,n);
  };
  bwTell=function(f,n,go){
    tell(f,n,go);
    if(f.tl&&n==='grab')f.tl.d=Math.max(f.tl.d,.52);
    if(f.tl&&n==='charge')f.tl.d=Math.max(f.tl.d,.72);
  };
  bwAttack=function(f,n,shown){
    if(f.s===1&&n==='charge'&&!shown&&!bwTells(f,n))
      return bwTell(f,n,()=>bwAttack(f,n,true));
    return attack(f,n,shown);
  };
  // The original catch and reflect use a longer grace period, even on
  // release. Keep shot reflection only for a fresh press.
  bwShots=function(dt){
    for(const f of BW.f)if(!fresh(f))f.gp=9;
    return shots(dt);
  };
  bwLand=function(s,a,q={}){
    const v=1-s,f=BW.f[s],d=BW.f[v],h=cxAl;
    d.gp=9;
    // Let the helper take an intercepted blow before considering the lead.
    if(h?.tfHelper&&h.s===v&&h.t>.08&&h.t<.95&&Math.hypot(f.x-h.x,f.z-h.z)<2.2&&Math.abs(f.y-h.y)<1.7)
      return land(s,a,q);
    if(d.inv>0&&a.big)return false;
    if(!live(BW)||d.inv>0||!bwCan(d)||d.y>=.1||Math.cos(d.face-bwFace(d,f))<=.1)return land(s,a,q);
    if(a.big){
      // A charged heavy still beats a guard during crush protection.
      if(d.guard&&safe(v))d.guard=0;
      return land(s,a,q);
    }
    if(fresh(d)){
      crRelease(d);d.inv=.13;
      if(!q.shot){crPush(f,d,2,.34);f.hit=1}
      act(v,'parry',200);crSpark(v,false);callOut(v,'PERFECT','#9ff6ff');
      return true;
    }
    if(!d.guard)return land(s,a,q);
    // A normal block spends guard, never the last point of health.
    f.hit=1;d.stun=Math.max(d.stun,a.hv?.18:.09);
    bwParried(v,s,!!a.hv,front(body(v),.4));
    cxbGuard(v,q.shot?9:a.hv?30:13);
    BW.stop=.035;
    return true;
  };

  const partner=s=>B.b.tf?.style==='tag'?B.b.cxBench(s):-1;
  // After eight in a row it is half price: nobody should have to watch a long string.
  const cost=s=>B.b.tf?.style==='strikers'?0:Math.round((partner(s)>=0?65:50)*(BW.f[s].got>=8?.5:1));
  function crCombo(s){
    const f=BW.f[s];
    // A single assist adds two juggle points without starting a hit string.
    if(f.got===2&&BW.combo[1-s]<2)return false;
    return (f.st==='hurt'||f.st==='air')&&f.got>=2&&f.gotT>0&&
      !f.toBreak&&!(f.bkT>0)&&!B.b.a(s).bk&&!f.crLock;
  }
  crCanBreak=function(s=0){
    if(!live(BW)||!crCombo(s)||BW.crRest?.[s]>0)return false;
    const n=cost(s);
    return n?B.b.a(s).sp>=n:B.b.s[s].tfCalls>0;
  };
  function crRescue(s,i){
    if(i<0||cxAl||!arena.on||isStill.matches)return;
    const a=cxAllyOn(s,i),f=BW.f[s],dir=bwFace(f,BW.f[1-s]);
    const x=f.x,z=f.z,y=f.y;
    a.face=dir;act(2,'guard',360);
    a.step=h=>{
      const u=Math.min(1,h.t/.36),arc=Math.sin(PI*u);
      h.x=x+Math.sin(dir)*arc;h.z=z+Math.cos(dir)*arc;
      h.y=y+.35*arc;h.fade=1-Math.min(1,arc*2);
      if(u===1)cxAllyOff();
    };
    a.step(a);
  }
  crBreak=function(s=0){
    if(!crCanBreak(s))return false;
    const w=BW,f=w.f[s],o=w.f[1-s],n=cost(s),i=partner(s);
    if(n)bwGain(s,-n);else B.b.s[s].tfCalls--;
    (w.crRest??=[0,0])[s]=3;
    f.crLock=.55;
    if(o.guard&&o.st==='guard'&&o.y<.1){
      f.stun=Math.max(.4,f.stun);f.buf=null;
      callOut(s,'BAITED','#ffb875');snd('miss');return true;
    }
    crRelease(f);f.inv=.52;
    crPush(o,f,10,.38);
    if(o.y<.1){o.st='air';o.y=.04;o.vy=3.8}
    act(s,'powerup',240);crSpark(s,true);crRescue(s,i);
    callOut(s,'BREAK','#9ff6ff');return true;
  };
  cxbReversal=function(f){
    if(f.crLock||!live(BW))return false;
    const ok=reverse(f);
    if(ok){f.crLock=.55;f.trChain=null;BW.combo[1-f.s]=0}
    return ok;
  };
  bwThink=function(f,dt){
    if(crCanBreak(f.s)&&Math.random()<dt*(.4+BW.skill*1.5)&&crBreak(f.s))return;
    return think(f,dt);
  };
  addEventListener('keydown',e=>{
    if(!BW||mode!=='battle'||e.key.toLowerCase()!=='q'||e.altKey||e.ctrlKey||e.metaKey||
       !$('sheet').hidden||BW.pause||bpPaused())return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)crBreak(0);
  },true);
  bwEnter=function(s,far){
    const f=BW.f[s];
    f.gg=f.ggT=f.crLock=f.crWindow=f.crRetry=0;f.crHeld=!!f.in.v;
    return enter(s,far);
  };
  bwTick=function(dt){
    const w=BW;
    if(w&&!w.pause&&!bpPaused()&&!w.over){
      if(w.crSpark&&(w.crSpark.t-=dt)<=0)w.crSpark=null;
      if(!w.cine&&!(w.stop>0)&&!w.ko)for(const f of w.f){
        if(f.crWindow>0)f.crWindow=Math.max(0,f.crWindow-dt);
        if(f.crRetry>0)f.crRetry=Math.max(0,f.crRetry-dt);
        if(f.crLock>0)f.crLock=Math.max(0,f.crLock-dt);
        if(w.crRest?.[f.s]>0)w.crRest[f.s]-=dt;
      }
    }
    return tick(dt);
  };

  // The existing blue ring shows strain. These bars show guard remaining.
  function crCaption(t,x,y,col){
    X.lineWidth=3;X.strokeStyle='#110d22';X.strokeText(t,x,y);X.fillStyle=col;X.fillText(t,x,y);
  }
  bwOver=function(dt){
    draw(dt);
    const w=BW;if(!live(w))return;
    X.save();X.font='bold 12px "Chakra Petch",sans-serif';X.textAlign='center';
    const width=Math.min(86,lowW*.21),y=Math.round(lowH*.31);
    const foe=w.f[1],tell=foe.st==='tell'&&foe.tl,warn=!tell?'':tell.n==='grab'?'GRAB · JUMP':tell.n==='charge'?'CHARGE · ROLL':'';
    const n=cost(0),brk=crCanBreak(0)?gpT('Q')+'  BREAK · '+(n?n+' SUPER':'1 CALL'):'';
    if(window.htBars)htBars(w,warn,brk);
    else{
      for(const f of w.f){
        const x=f.s?lowW-width-10:10,u=1-(f.gg||0)/100;
        X.fillStyle='#110d22';X.fillRect(x-2,y-2,width+4,8);
        X.fillStyle=u<.3?'#ffad70':'#7deaff';X.fillRect(x,y,width*u,4);
        crCaption(f.s?'GUARD':gpT('V')+'  GUARD',x+width/2,y-5,'#d5f6ff');
      }
      if(warn)crCaption(warn,lowW/2,y,tell.n==='grab'?'#e8aeff':'#ffcd72');
      if(brk)crCaption(brk,lowW/2,lowH*.65,'#ffdf69');
    }
    const h=w.crSpark;
    if(h){
      const p=project(stage.cam,h.p.x,h.p.y,h.p.z),r=(h.burst?19:13)*(isStill.matches?.7:.4+h.t*4);
      X.translate(p.x,p.y);X.fillStyle='#fffbd5';X.strokeStyle='#50e9ff';X.lineWidth=2;
      X.beginPath();
      for(let i=0;i<16;i++){
        const a=PI*i/8,k=i%2?r*.2:i%4?r*.6:r;
        X.lineTo(Math.cos(a)*k,Math.sin(a)*k);
      }
      X.closePath();X.stroke();X.fill();
    }
    X.restore();
  };
  cxGuide=function(){
    const page=guide();
    page.append(el('h3','Guard and break in Brawl'),
      el('p','Hold V to block. The blue bar is your guard. Let go to recover. Tap V just before contact for a perfect guard, then hit back. Jump over a grab or roll away from a charged heavy.'),
      el('p','From the second hit, press Q while you are reeling to push them away. If they stop and guard, you pay and stay open.'),
      el('p','A break costs 50 Super on your own, 65 with a Tag partner or one Striker call. When BROKEN, use C for REVERSAL if your health is low and you still have it.'));
    return page;
  };
})();
