/* Loaded after teamroll. A buffered change belongs to one swing only. */
{
  const tag=bwTag,land=bwLand,tick=bwTick,hud=bwHud;
  const team=()=>BW&&B?.b.tf?.style==='tag'&&!B.b.opt.spectate;
  const open=w=>!w.pause&&!bpPaused()&&!w.cine&&!w.ko&&!w.busy&&!w.over&&
    !B.b.over&&!(w.wait>0)&&!cxAl&&B.b.a(0).c.hp>0&&B.b.a(1).c.hp>0;

  function link(w,a){
    const b=B.b,[f,d]=w.f,p=a.tlRequest;
    a.tlRequest=null;
    if(!p||!open(w)||f.stun>0||f.trPass||a.tlTarget!==b.a(1)||!d.got||d.gotT<=0||
       d.trChain?.release||d.inv>0||w.t<(w.tagT||0))return;
    if(!p.snap){
      tag();
      if(f.trPass)f.buf=null;
      return;
    }
    const i=ixBench(b,1)[0];
    if(i==null)return bwSay('Nobody left to bring in.');
    const next=b.s[1].team[i];
    bwDisarm(1,1);
    b.swap(1,i,true);
    if(b.a(1)!==next)return;
    bwEvents();
    w.swaps=w.swaps.filter(e=>e.side!==1);
    bwEnter(1,1);
    w.tagT=w.t+2;
    w.trRivalT=w.t+4;
    w.hc=w.slow=null;
    f.buf=null;
    callOut(1,'SNAPBACK','#ffd84a');
    bwSay(nameOf(next.c)+' pulled into the fight!');
  }
  bwTag=function(i){
    if(!team()||i!=null)return tag(i);
    const w=BW,f=w.f[0],a=f.atk;
    if(!open(w)||f.trPass)return;
    if(f.st==='atk'&&a&&(!f.hit||a.tlTarget)){
      if(w.t<(w.tagT||0))return bwSay('Give them a breath.');
      a.tlRequest={snap:!!f.in.v};
      if(f.hit)link(w,a);
      return;
    }
    if(f.in.v)return bwSay('Press guard and tag as a blow lands.');
    return tag();
  };
  bwLand=function(s,a,q={}){
    if(s||q.shot||!team()||a!==BW.f[0].atk)return land(s,a,q);
    const w=BW,d=w.f[1],target=B.b.a(1),n=d.got;
    const r=land(s,a,q);
    if(r&&BW===w&&d.got>n&&open(w))a.tlTarget=target;
    else a.tlRequest=null;
    return r;
  };
  // Wait for the whole contact frame, including simultaneous hits and KOs.
  bwTick=function(dt){
    const w=BW;
    tick(dt);
    if(!w||w!==BW||!team()||w.pause)return;
    const f=w.f[0],a=f.atk;
    if(f.st==='atk'&&a?.tlRequest&&a.tlTarget)link(w,a);
  };
  bwHud=function(){
    hud();
    if(team())$('acts').querySelector('.keys')?.append(' · On hit: '+gpT('Tab','fight')+' combo tag / '+gpT('V','fight')+' + '+gpT('Tab','fight')+' snapback');
  };
}
