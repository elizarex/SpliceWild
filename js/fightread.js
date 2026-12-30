// Repeated openers give the rival a read, never a stat change. Count new
// strings only, not links or the automatic entrance after a tag.
{
  const attack=bwAttack,think=bwThink,wide=SHOT.brawl,throwShot=SHOT.throw,enter=bwEnter;
  bwAttack=function(f,n,shown){
    const w=BW,opening=w&&!f.s&&!shown&&bwCan(f);
    const r=attack(f,n,shown);
    if(!opening||!f.atk||S.timing==='relaxed'||B.opt.story)return r;
    const read=w.frRead??={n:'',count:0};
    read.count=read.n===n?read.count+1:1;
    read.n=n;
    if(read.count>=3){
      const other=w.f[1];
      if(bwCan(other)&&other.stun<=0&&other.y<.1&&Math.hypot(f.x-other.x,f.z-other.z)<3.4){
        read.count=3;
        other.frAnswer=n==='h'||n==='charge'?'roll':'guard';
        bwSay(other.frAnswer==='roll'?'Rival reads the wind-up!':'Rival expects that opener!');
      }
    }
    return r;
  };
  bwThink=function(f,dt){
    // A successful timed block leaves a short opening. Take it while
    // the attacker is still recoiling, using an ordinary light string.
    if(f.frWatch>BW.t&&BW.f[0].st==='hurt'&&bwCan(f)){
      f.frWatch=0;f.ai.gt=0;f.in.v=false;f.ai.plan=['z','x'];f.ai.pt=.12;
      bwPress(f,'z');return;
    }
    // After two identical starts, wait out the end of the string instead
    // of winding up into it. A different opener or a throw beats the read.
    const p=BW.f[0],habit=BW.frRead;
    if(!f.frAnswer&&habit?.count>=2&&habit.n==='l1'&&bwCan(f)&&f.stun<=0&&
        Math.hypot(p.x-f.x,p.z-f.z)<2.6&&p.st==='atk'&&p.atk?.n==='l3'){
      f.ai.plan.length=0;f.buf=null;f.in.mx=f.in.mz=0;
      f.in.v=!p.hit;f.frWait=BW.t+.21;return;
    }
    if(!f.frAnswer&&f.frWait>BW.t&&bwCan(f)&&p.st!=='atk'){
      f.in.v=false;return;
    }
    const action=f.frAnswer;
    if(!action)return think(f,dt);
    f.frAnswer=null;
    if(!bwCan(f)||f.stun>0)return think(f,dt);
    const a=f.ai;
    a.plan.length=0;f.buf=null;f.in.mx=f.in.mz=0;
    if(action==='roll'){bwPress(f,'roll');return}
    f.frWatch=BW.t+.47;
    a.gt=.28;a.t=.29;f.in.v=true;
    a.plan.push('z','x');a.pt=.29;
  };
  bwEnter=function(s,far){
    enter(s,far);
    BW.frRead=null;BW.f[1].frAnswer=null;
    if(!far&&B.b.tf?.style==='tag')BW.frTag=BW.t;
  };
  // Keep the line of action across the change. Open up for the entering
  // fighter, then settle on the existing tracking shot.
  SHOT.brawl=function(){
    const q=wide(),t=(BW.t-BW.frTag)/.58;
    if(!isStill.matches&&t>=0&&t<1)q.f+=5*Math.sin(t*PI)**2;
    return q;
  };
  SHOT.throw=function(){
    const c=BW.cine;
    if(!c||c.k!=='throw'||isStill.matches)return wide();
    const q=throwShot(),u=clamp01(c.t/c.d);
    const release=clamp01((u-.72)/.28),back=release*release*(3-2*release);
    const h=Math.max(BW.f[0].y,BW.f[1].y);
    q.p[1]+=Math.min(.9,h*.22);
    q.f+=Math.min(8,h*2)+6*back;
    return q;
  };
}
