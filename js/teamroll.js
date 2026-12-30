/* Brawl team rules. The fighter slots stay put. Only their occupants change. */
{
  const tag=bwTag,tick=bwTick,enter=bwEnter,ko=bwKO,afterKO=bwAfterKO;
  const hurt=Battle.prototype.hurt,swap=Battle.prototype.swap;
  const active=b=>BW&&B?.b===b&&b.tf;
  const open=w=>!w.pause&&!bpPaused()&&!w.busy&&!w.over&&!w.ko&&!w.cine&&!(w.wait>0);
  const ready=f=>f.stun<=0&&(bwCan(f)||(f.st==='atk'&&f.hit));
  const live=(side,i)=>i!==side.i&&Number.isInteger(i)&&side.team[i]?.c.hp>0;

  // Also covers direct swap requests. Forced replacements use the pre-fight roster.
  Battle.prototype.swap=function(s,i,forced){
    if(active(this)&&this.tf.style==='strikers'){
      if(!forced||this.a(s).c.hp>0)return;
      i=this.s[s].team.findIndex(a=>a.c.hp>0);
      if(i<0)return;
    }
    return swap.call(this,s,i,forced);
  };

  function request(s,i){
    const w=BW,b=B.b,side=b.s[s],f=w.f[s],rival=w.f[1-s];
    if(!open(w)||b.over||cxAl||f.trPass||!ready(f)||!b.a(s).c.hp||!b.a(1-s).c.hp)return;
    if(b.tf.style!=='tag'){if(!s)bwSay('Strikers fight in team order.');return}
    if(w.t<(s?w.trRivalT:w.tagT)){if(!s)bwSay('Give them a breath.');return}
    if(i==null)for(let k=1;k<side.team.length;k++){
      const j=(side.i+k)%side.team.length;
      if(live(side,j)){i=j;break}
    }
    if(!live(side,i)){if(!s)bwSay('Nobody left to tag.');return}
    // Leave the outgoing fighter live until the hit window has been resolved.
    const chain=rival.got>0&&rival.gotT>0;
    f.trPass={i,from:b.a(s),to:side.team[i],hp:b.a(s).c.hp,left:chain?.055:.14};
    if(!chain)act(s,'point',220);
  }
  bwTag=function(i){
    if(!active(B?.b))return tag(i);
    request(0,i);
  };

  function handoff(w,b,s,dt){
    const f=w.f[s],p=f.trPass;
    if(!p)return;
    if(!open(w)||cxAl||!ready(f)||p.from!==b.a(s)||p.from.c.hp<p.hp||
       !live(b.s[s],p.i)||p.to!==b.s[s].team[p.i]||!b.a(1-s).c.hp||b.over){
      f.trPass=null;return;
    }
    if(w.stop>0||(p.left-=dt)>0)return;
    f.trPass=null;
    const other=w.f[1-s],combo=w.combo[s],y=f.y,vy=f.vy,jumps=f.jumps;
    bwDisarm(s,1);
    b.swap(s,p.i,false);
    if(b.a(s)!==p.to)return;
    bwEvents();
    w.swaps.length=0;
    bwEnter(s,0);
    // Use a normal attack so reach, dodges and contact still apply.
    f.inv=.10;f.y=y;f.vy=vy;f.jumps=jumps;
    w.combo[s]=combo;
    bwAttack(f,y>.12?'a1':'l1',true);
    const d=Math.hypot(other.x-f.x,other.z-f.z);
    if(d>1.1){
      const speed=Math.min(10,(d-1)*9);
      f.vx=Math.sin(f.face)*speed;f.vz=Math.cos(f.face)*speed;
    }
    if(s)w.trRivalT=w.t+2;
    else w.tagT=w.t+2;
    bwSay('Tag! '+nameOf(p.to.c));
  }

  // Keep the budget on the defender. Tagging an attacker must not reset it.
  // Count actual HP lost after shields. Film damage also passes through hurt.
  Battle.prototype.hurt=function(s,n,why){
    if(!active(this)||(why!=='hit'&&why!=='reap'))return hurt.call(this,s,n,why);
    const f=BW.f[s],a=this.a(s);
    let q=f.trChain;
    if(!q||q.target!==a)q=f.trChain={target:a,hits:0,left:Math.max(1,Math.floor(maxHp(a.c)*.55)),free:0};
    if(q.hits>=8||!q.left)return 0;
    const damage=hurt.call(this,s,Math.min(q.left,Math.round(n*Math.pow(.91,q.hits))),why);
    if(damage>0){
      q.hits++;q.left-=damage;q.free=0;f.trPass=null;
      if(q.hits>=8||!q.left)q.release=true;
    }
    return damage;
  };
  function recover(w,s,dt){
    const f=w.f[s],q=f.trChain;
    if(!q)return;
    if(q.release){
      q.release=false;f.inv=Math.max(f.inv,.85);
      if(f.st==='hurt'||f.st==='air'){
        f.stun=Math.min(f.stun,.12);f.vy=Math.min(f.vy,0);
        f.vx=-Math.sin(f.face)*5;f.vz=-Math.cos(f.face)*5;
      }
      f.got=f.juggle=w.combo[1-s]=0;
    }
    // Cinematics, hit stop and forced movement never buy a fresh combo.
    if(f.stun>0||!(bwCan(f)||f.st==='atk'||f.st==='roll'))q.free=0;
    else if((q.free+=dt)>=.25)f.trChain=null;
  }

  bwEnter=function(s,far){
    if(active(B?.b)){
      const f=BW.f[s];
      f.trPass=f.trChain=null;f.frac=f.gotT=f.spike=f.adT=f.wj=0;
    }
    return enter(s,far);
  };
  bwKO=function(s){
    ko(s);
    if(!active(B?.b))return;
    BW.f[0].trPass=BW.f[1].trPass=null;
    if(B.b.s[s].team.some(a=>a.c.hp>0))BW.ko=Math.min(BW.ko,.46);
  };
  bwAfterKO=function(){
    const w=BW,b=B.b;
    if(!active(b))return afterKO();
    // downs can replace either side directly, including a simultaneous KO.
    // The original handler already enters foes and manual player replacements.
    afterKO();
    if(BW!==w||w.over||b.over)return;
    for(let s=0;s<2;s++)if(w.f[s].c!==b.a(s).c&&b.a(s).c.hp>0)bwEnter(s,1);
  };

  bwTick=function(dt){
    const w=BW;
    tick(dt);
    if(!w||BW!==w||!active(B?.b)||w.pause||bpPaused())return;
    const b=B.b;
    for(let s=0;s<2;s++){
      if(open(w)&&!(w.stop>0))recover(w,s,dt);
      handoff(w,b,s,dt);
    }
    if(b.tf.style!=='tag'||!open(w)||w.stop>0||cxAl||w.t<(w.trThink??1))return;
    w.trThink=w.t+.35;
    const f=w.f[1],side=b.s[1],c=b.a(1).c;
    if(!ready(f)||f.trPass||w.t<w.trRivalT)return;
    let best=-1,health=0;
    for(let i=0;i<side.team.length;i++)if(live(side,i)){
      const a=side.team[i].c,h=a.hp/maxHp(a);
      if(h>health){health=h;best=i}
    }
    const hp=c.hp/maxHp(c);
    if(best>=0&&((hp<.38&&health>hp+.15)||(w.f[0].got>=3&&health>=hp)))request(1,best);
  };
}
