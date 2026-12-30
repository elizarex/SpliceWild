/* Guardian cues only. The original assist owns the shield and the original
   attack owns damage, hit stop and timing. Load after turntag and teamfight. */
{
  const states=new WeakMap(), attacks=new WeakSet();
  function lane(b,s){
    if(!states.has(b))states.set(b,[{},{}]);
    return states.get(b)[s];
  }

  // Both cxAssist and cxbAssist come through here. An interrupted helper
  // never reaches the planting callback. Keep the actual choice of partner.
  const leap=cxLeap;
  cxLeap=function(s,i,kind,plant){
    // Q break also leaps in a shield pose, but has no shield callback.
    if(kind!=='shield'||!plant||!B)return leap.apply(this,arguments);
    const b=B.b;
    return leap(s,i,kind,function(...args){
      const result=plant?.apply(this,args);
      if(B?.b===b&&(!BW||!BW.over)){
        const slot=b.s[s];
        lane(b,s).cover={lead:slot.team[BW?slot.i:arena.pose[s].idx??slot.i],helper:slot.team[i]};
      }
      return result;
    });
  };

  // A private visual stream. Never advance Math.random or the battle RNG.
  let seed=0x614fc97;
  function roll(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function begin(s){
    if(!B||B.skip||typeof gdStart!=='function'||typeof gdHit!=='function')return;
    const b=B.b,r=lane(b,s),slot=b.s[s],lead=slot.team[BW?slot.i:arena.pose[s].idx??slot.i];
    if(!lead||(!BW&&r.turn===b.turn))return;
    if(r.cover?.lead!==lead)r.cover=null;
    let i=r.cover?slot.team.indexOf(r.cover.helper):-1;
    const valid=a=>a&&a!==lead&&a!==slot.team[slot.i]&&a.c.hp>0;
    const forced=valid(slot.team[i]);
    if(!forced){
      if((BW&&BW.t<(r.next||0))||cxAl||(!BW&&r.tried===b.turn))return;
      r.tried=b.turn;
      i=slot.team.findIndex(valid);
      if(i<0)return;
      const love=Math.min(1,((lead.c.love||0)+(slot.team[i].c.love||0))/500);
      const low=lead.c.hp<=maxHp(lead.c)*.35;
      if(roll()>=.13+.2*love+(low?.22:0))return;
    }
    const v=roll();
    if(gdStart(s,i,forced?(v<.5?'perfect':'normal'):'late')===false)return;
    r.pending={forced};
    r.turn=b.turn;
  }
  function contact(s){
    if(!B)return;
    const r=lane(B.b,s),p=r.pending;
    if(!p)return;
    r.pending=null;
    if(B.skip||(!BW&&r.turn!==B.b.turn))return;
    // Only Cover puts up a real shield. By chance the blow gets through, so say so.
    if(p.forced)r.cover=null;else pop(s,'Too late!','#ffd45c',.8);
    if(BW)r.next=BW.t+3;
    gdHit(s);
  }

  // Look ahead without changing or splitting the arena's event batches.
  // Phase, reflected shots and delayed charges have no matching impact.
  const show=play;
  play=function(events){
    let attack;
    for(const e of events){
      if(e.k==='attack')attack=e;
      else if(e.k==='impact'&&attack&&attack.side===1-e.side){
        attacks.add(attack);
        attack=null;
      }
    }
    return show.apply(this,arguments);
  };
  const swing=strike,go=dgGo,blow=dbBlow,shake=jolt,film=stHit;
  strike=function(e){
    if(attacks.has(e)&&!e.miss&&e.m.p)begin(1-e.side);
    return swing.apply(this,arguments);
  };
  // Interactive defence replaces strike. Launch on the incoming cue.
  dgGo=function(){
    if(!BW)begin(0);
    return go.apply(this,arguments);
  };
  const read=defend;
  defend=async function(q){
    const b=B?.b,result=await read.apply(this,arguments);
    if(b&&result?.k===0)lane(b,0).pending=null;
    return result;
  };
  dbBlow=function(e){
    begin(1-e.side);
    return blow.apply(this,arguments);
  };
  jolt=function(at,to){
    if(!BW&&at===1-to)contact(to);
    return shake.apply(this,arguments);
  };
  stHit=function(v){
    if(!BW&&(v===0||v===1))contact(v);
    return film.apply(this,arguments);
  };

  // Brawl can still roll away or interrupt a swing until bwHurt. Start
  // and snap on that same frame, including fractional and absorbed hits.
  const hurt=bwHurt;
  bwHurt=function(s,n,why='hit'){
    if(BW&&!BW.over&&n>0&&why==='hit'){
      begin(s);
      contact(s);
    }
    return hurt.apply(this,arguments);
  };
}
