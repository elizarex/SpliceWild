/* Deathblow presentation. Load after the battle menus and animation hooks.
   The battle still owns AP, input buffering, link timing and every hit. */
{
  const menuBefore=dbMenu,inputBefore=dbInput,blowBefore=dbBlow;
  const zoomBefore=dbZoom,returnBefore=backOff,stuntBefore=stStrike;
  const approaches=new WeakMap();
  const quickFinish=new WeakMap();

  function prices(){
    const root=$('acts');
    for(const key of Object.keys(DB_COST)){
      const button=root.querySelector('.cmds .db'+key);
      if(!button||button.querySelector('.chain-price'))continue;
      const cost=DB_COST[key],label=cost+' AP';
      const text=button.textContent.trim();
      button.replaceChildren(el('span',{style:'white-space:nowrap;font-size:13px'},text),
        el('span.chain-price',{
          style:'white-space:nowrap;font-size:12px;font-weight:800;padding:2px 5px;border-radius:4px;background:rgba(20,12,38,.24)'
        },label));
      button.style.setProperty('padding','4px 3px','important');
      button.style.setProperty('justify-content','center','important');
      button.setAttribute('aria-label',text+', '+label);
    }
  }
  dbMenu=function(...args){
    const result=menuBefore.apply(this,args);
    if(isDeath()){
      approaches.delete(arena.pose[0]);
      quickFinish.delete(arena.pose[0]);
      prices();
    }
    return result;
  };
  dbInput=function(q){
    const close=isDeath()&&q.first&&q.side===0&&!axeOf(0);
    const result=inputBefore.call(this,q);
    if(isDeath()){
      prices();
      // The initial pounce is asynchronous. A buffered key can arrive on frame one.
      if(close)approaches.set(arena.pose[0],bpNow());
    }
    return result;
  };

  dbBlow=async function(e){
    if(!isDeath()||e.side!==0)return blowBefore.call(this,e);
    const owner=B,p=arena.pose[0],start=approaches.get(p);
    // Spend the pips at contact, including the last key when no new panel follows.
    const pips=$('acts').querySelectorAll('.apb > i');
    if(e.n===1&&start!=null){
      const remaining=170-(bpNow()-start);
      if(remaining>0)await tween(remaining,()=>{},1);
      if(B!==owner||arena.pose[0]!==p)return;
    }
    for(let i=e.ap;i<pips.length;i++)pips[i].classList.remove('on');
    if(start==null||isStill.matches||axeOf(0))return blowBefore.call(this,e);

    // Alternate shoulders without leaving striking distance. The existing jab
    // supplies the clip, weapon contact, hit stop and the opponent's recoil.
    const {u,n}=axes(0),reach=reachOf(0),weight=DB_COST[e.key];
    const cross=(e.n%2?1:-1)*(.045+.022*weight),token=p.tok;
    const pose=(d,w)=>{
      p.x=u[0]*d+n[0]*w;
      p.z=u[1]*d+n[1]*w;
    };
    pose(reach+.05*weight,cross);
    const hit=blowBefore.call(this,e);
    await Promise.all([hit,tween(145,t=>{
      if(B!==owner||p.tok!==token)return;
      const hold=(1-t)**2;
      pose(reach+.05*weight*hold,cross*hold);
    })]);
  };

  dbZoom=async function(s,m,short){
    // Keep ranged marks, special staging and enemy tells on their own cameras.
    const p=arena.pose[s];
    if(!isDeath()||s||short||!approaches.has(p)||!isMelee(s,m)||isStill.matches)
      return zoomBefore.call(this,s,m,short);
    const owner=B,token=p.tok,reach=reachOf(s);
    if(S.fast)quickFinish.set(p,m);
    $('acts').replaceChildren();
    line(nameOf(actor(s).c)+' finds the opening!');
    cam.beat=0;
    const colour=tcol(m.t[0]);
    cut('duel',1,{move:140,dim:.55,tint:mixc([.75,.8,1],colour,.3)});
    const title=arena.db={s,n:m.n,t0:bpNow(),c:colour};
    act(s,'powerup',420);snd('timp');
    try{
      // A planted draw back, then release into the normal assault and impact.
      await tween(310,t=>{
        if(B!==owner||p.tok!==token)return;
        const load=1-(1-Math.min(1,t/.74))**3;
        slide(s,reach-.26*load);
      });
      if(B===owner&&p.tok===token)snd('snap');
    }finally{
      if(arena.db===title)arena.db=null;
    }
  };

  // Fast chains stay on the floor for the game's standard assault, impact and
  // recovery. Normal-speed films and reserve combos keep their own choreography.
  stStrike=function(e){
    const p=arena.pose[e.side];
    if(isDeath()&&e.side===0&&quickFinish.get(p)===e.m){
      quickFinish.delete(p);
      return false;
    }
    return stuntBefore.call(this,e);
  };

  backOff=function(s){
    const p=arena.pose[s];
    if(!isDeath()||s||!approaches.delete(p))return returnBefore.call(this,s);
    if(isStill.matches||Math.hypot(p.x,p.z)<.3)return home(s);
    const owner=B,token=p.tok,x=p.x,z=p.z,y=p.y||0;
    // Fit inside chainEnd's existing wait, including fast battles. A new pose
    // invalidates the return if the fighter faints or another shot takes over.
    const duration=arena.real?265:S.fast?145:190;
    // The impact close-up cannot hold both fighters once they separate.
    cut('wide',s,{dim:1});
    act(s,'hop',duration);
    let planted=false;
    return tween(duration,t=>{
      if(B!==owner||p.tok!==token||arena.pose[s]!==p)return;
      const flight=Math.min(1,t/.8),left=(1-flight)**2;
      p.x=x*left;p.z=z*left;
      p.y=y*left+1.08*flight*(1-flight);
      if(flight===1&&!planted){
        planted=true;
        const mark=spot(s);
        dustWall(mark.x,mark.z,.38,s);snd('skid');
      }
      if(t===1)home(s);
    },1);
  };
}
