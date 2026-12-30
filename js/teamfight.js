/* Match-only state. Setup runs before the battle wrappers inspect the roster.
   A frozen rules snapshot keeps Options out of a running fight. */
{
  const start=startBattle;
  startBattle=async function(p,f,o={}){
    if(o.spectate||!(o.ixPair||o.ixTag))return start(p,f,o);
    const order=await tfSetup(p,o,f);
    return start(order,f,{...o,tf:Object.freeze({...tfPrefs()})});
  };
  const hurt=CXP.hurt,heal=CXP.heal,downs=CXP.downs,turn=CXP.turnOf;
  CXP.hurt=function(s,n,why){
    const a=this.a(s),before=a.c.hp,r=hurt.call(this,s,n,why);
    if(this.tf?.style==='tag'&&this.tf.heal!=='off'){
      a.tfLent=a.c.hp>0?(a.tfLent||0)+Math.max(0,before-a.c.hp)*.5:0;
    }
    return r
  };
  CXP.heal=function(s,n){
    const r=heal.call(this,s,n),a=this.a(s);
    if(a.tfLent)a.tfLent=Math.min(a.tfLent,maxHp(a.c)-a.c.hp);
    return r
  };
  function rest(b,units){
    if(b.tf?.style!=='tag'||b.tf.heal==='off')return;
    for(const side of b.s)for(const a of side.team){
      if(!a.c.hp){a.tfLent=0;continue}
      if(a===side.team[side.i]||!a.tfLent)continue;
      a.tfCarry=(a.tfCarry||0)+units*maxHp(a.c)*(b.tf.heal==='slow'?.008:.016);
      const n=Math.floor(Math.min(a.tfLent,a.tfCarry,maxHp(a.c)-a.c.hp));
      a.c.hp+=n;a.tfCarry-=Math.floor(a.tfCarry);a.tfLent-=n;
    }
  }
  CXP.turnOf=function*(p){
    const n=this.turn;
    yield*turn.call(this,p);
    if(!this.over&&this.turn!==n)rest(this,3);
  };
  const tick=bwTick;
  bwTick=function(dt){
    if(B?.b.tf&&BW&&!BW.pause&&!bpPaused()&&!BW.ko&&!BW.busy&&!BW.cine&&!BW.over&&BW.wait<=0&&BW.stop<=0)rest(B.b,dt);
    tick(dt);
  };
  CXP.downs=function(){
    if(!this.tf)return downs.call(this);
    const old=[this.a(0),this.a(1)],smart=this.opt.smart;
    this.opt.smart=false;
    try{downs.call(this)}finally{this.opt.smart=smart}
    for(const s of [0,1]){
      const a=old[s];
      if(a.c.hp||!a.down||a.tfCounted)continue;
      a.tfCounted=true;a.tfLent=0;
      if(this.tf.style==='strikers'){
        this.s[s].tfCalls++;
        if(old[1-s].c.hp)this.heal(1-s,maxHp(old[1-s].c)*.08);
      }
    }
    // bwAfterKO already auto-selects the first living reserve in real time.
    if(this.needSwap&&!this.over&&this.opt.bm!=='brawl'){
      this.swap(0,ixBench(this,0)[0],true);this.needSwap=false;
    }
  };
}
// Keep the catch separate from its retired battle slot. The next wild
// opponent enters without a second encounter, setup prompt or ring charge.
function tfSealNext(b){
  if(!b.tf||b.opt.trainer)return false;
  const i=ixBench(b,1)[0];
  if(i==null)return false;
  const a=b.a(1),c=a.c;
  a.c={...c,hp:0};a.down=true;
  c.hp=Math.max(c.hp,Math.round(maxHp(c)*.5));
  const party=addMon(c);
  b.msg(nameOf(c)+(party?' joined your team!':' went to the ranch!'));
  b.swap(1,i,true);
  return true;
}
function tfHelpHit(b,s,i,n){
  const a=b.s[s].team[i];
  if(!a.c.hp||a===b.a(s))return;
  a.c.hp=Math.max(0,a.c.hp-Math.max(1,Math.round(n)));
  if(!s)b.seen.add(i);
  if(!a.c.hp){
    a.down=true;a.tfLent=0;a.tfCounted=true;
    if(b.tf.style==='strikers')b.s[s].tfCalls++;
  }else if(b.tf.style==='tag'&&b.tf.heal!=='off')a.tfLent=(a.tfLent||0)+n*.5;
}
{
  const assist=cxbAssist,land=bwLand;
  cxbAssist=function(s,slot,choice){
    const b=B?.b;
    if(!b?.tf)return assist(s,slot,choice);
    const side=b.s[s],limited=b.tf.style==='strikers';
    if(!BW||BW.pause||bpPaused())return false;
    if(limited&&!side.tfCalls){if(!s)bwSay('No calls left.');return false}
    if(BW.f[s].trPass||BW.f[s].st==='ko'||!b.a(s).c.hp||!b.a(1-s).c.hp)return false;
    const i=slot??b.cxBench(s);
    if(!ixValid(b,s,i))return false;
    const pref=s?'auto':b.tf.partner;
    const kind=choice||(limited&&pref==='auto'&&BW.f[1-s].guard?'throw':pref==='attack'?'hit':pref==='cover'?'shield':b.cxKind(s,i));
    if(!assist(s,i,kind))return false;
    if(limited)cxbX().ac[s]=BW.t+4;
    if(!s)b.seen.add(i);
    if(limited)side.tfCalls--;
    if(cxAl)cxAl.tfHelper=true;
    return true;
  };
  bwLand=function(s,a,q={}){
    const h=cxAl,b=B.b;
    if(b.tf&&h?.tfHelper&&h.s!==s&&h.t>.08&&h.t<.95){
      const f=BW.f[s];
      if(Math.hypot(f.x-h.x,f.z-h.z)<2.2&&Math.abs(f.y-h.y)<1.7){
        tfHelpHit(b,h.s,h.i,bwUnit(s)*(a.hv?.6:.32));
        if(!h.c.hp&&b.tf.style==='strikers'){
          b.heal(s,maxHp(b.a(s).c)*.08);bwEvents();plate(h.s);
        }
        cxAllyOff();snd('big');bwSay(nameOf(h.c)+(h.c.hp?' beaten back!':' is out!'));
        f.hit=1;return true;
      }
    }
    return land(s,a,q);
  };
}

// Paint behind the current health, including the curved player gauge.
{
  function gauge(s){
    const b=B?.b;
    if(!b?.tf)return;
    const p=$('plate'+s),a=b.a(s),hp=arena.pose[s].hpv??a.c.hp;
    if(b.tf.style==='strikers'){
      let badge=p.querySelector('.tf-pips');
      if(!badge){badge=el('span.tag.tf-pips');p.querySelector('.sub')?.prepend(badge)}
      const n=b.s[s].tfCalls;
      badge.textContent='F '+('●'.repeat(n)||'0');
      badge.title=n+' striker calls left';
      return;
    }
    if(b.tf.heal==='off')return;
    const end=clamp01((a.c.hp+(a.tfLent||0))/maxHp(a.c));
    if(s){
      const bar=p.querySelector('.bar');
      if(bar)bar.style.background='linear-gradient(to right,#ffe6b5 '+(end*100)+'%,#64151d '+(end*100)+'%)';
    }else{
      const arc=p.querySelector('.hkarc .hp');
      if(!arc)return;
      let pale=p.querySelector('.tf-pale');
      if(!pale){
        pale=arc.cloneNode(false);pale.setAttribute('class','tf-pale');
        pale.style.stroke='#ffe6b5';pale.style.strokeWidth='22';arc.before(pale);
      }
      pale.style.strokeDasharray=Math.max(0,end*100)+'px 200px';
      pale.style.opacity=hp<end*maxHp(a.c)?'1':'0';
    }
  }
  const draw=plate,update=tickHp;
  plate=function(s){draw(s);gauge(s)};
  tickHp=function(s){update(s);gauge(s)};
  const call=cxbAssist;
  cxbAssist=function(s,...args){
    const used=call(s,...args);
    if(used)gauge(s);
    return used;
  };
}
