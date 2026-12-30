/* Team fights in Classic and Deathblow. The arena owns the mode, Battle owns
   the roster, bench recovery, knockout rewards and automatic replacements. */
{
  const team=b=>!!b?.tf&&!b.opt.spectate&&(b.opt.bm==='classic'||b.opt.bm==='death');
  const livePair=b=>!b.over&&!b.needSwap&&b.a(0).c.hp>0&&b.a(1).c.hp>0;
  const tagWait=(b,s)=>Math.max(0,(b.s[s].tfTagAt||0)-b.turn);
  const canTag=(b,s)=>b.tf.style==='tag'&&!tagWait(b,s)&&livePair(b);
  const canCall=(b,s)=>livePair(b)&&(b.tf.style==='strikers'?b.s[s].tfCalls>0:!(b.s[s].ac>0));
  const health=a=>a.c.hp/maxHp(a.c);
  const strike=(b,a,d,p)=>b.raw(a,d,{n:'Relay',p,t:[typesOf(a.c)[0]],fx:[],d:'slam',acc:100,c:0}).d;

  function tag(b,s,i){
    if(!canTag(b,s)||!ixValid(b,s,i))return false;
    const slot=b.s[s],d=b.a(1-s);
    b.e('msg',{by:s,s:(s?'Rival tag! ':'Tag! ')+nameOf(b.a(s).c)+' hands over to '+nameOf(slot.team[i].c)+'.'});
    swap.call(b,s,i,false);
    slot.tfTagAt=b.turn+2;
    // A free entrance cannot finish a fight or take away a catch.
    const n=Math.min(d.c.hp-1,Math.round(strike(b,b.a(s),d,36)*.25));
    if(n>0)b.hurt(1-s,n,'hit');
    return true;
  }

  // Use normal move priority. No real move slot, energy or AP is spent.
  // Reserve the call before either actor moves, even if it is beaten off.
  function request(b,s,i,kind){
    if(!canCall(b,s)||!ixValid(b,s,i))return null;
    const limited=b.tf.style==='strikers';
    if(kind==='throw'&&!limited)return null;
    const slot=b.s[s],lead=b.a(s),helper=slot.team[i];
    if(!s)b.seen.add(i);
    if(limited)slot.tfCalls--;
    else slot.ac=4;
    if(!['hit','shield','throw'].includes(kind))kind=b.tf.partner==='attack'?'hit':b.tf.partner==='cover'?'shield':
      limited&&b.a(1-s).shield?'throw':health(lead)<.4&&!lead.shield?'shield':b.cxKind(s,i);
    const call={a:'move',i:-1,helper:i,kind,lead};
    slot.tfPending=call;
    b.e('msg',{by:s,s:nameOf(lead.c)+' calls '+nameOf(helper.c)+'!'});
    return call;
  }

  // Only a hit before the helper acts can catch it. Multi-hit moves get one
  // interception, never a second hit on a replacement or an idle team-mate.
  const hurt=CXP.hurt;
  CXP.hurt=function(s,n,why){
    const dealt=hurt.call(this,s,n,why),q=this.s[s].tfPending;
    if(!q||q.caught||q.lead!==this.a(s)||!dealt||!['hit','chain','cx'].includes(why))return dealt;
    const a=this.s[s].team[q.helper],c=a.c;
    q.caught=true;
    const loss=Math.min(c.hp,Math.max(1,Math.ceil(dealt*.5)));
    tfHelpHit(this,s,q.helper,loss);
    // tfHelpHit refunds the call. The helper is off the floor, so downs()
    // will not apply the winner's recovery for this knockout.
    if(!c.hp&&this.tf.style==='strikers')this.heal(1-s,maxHp(this.a(1-s).c)*.08);
    q.stopped=!c.hp||loss>=maxHp(c)*.12;
    this.msg(nameOf(c)+' is caught coming in! '+loss+' HP.'+(!c.hp?' Knocked out!':q.stopped?' The call is stopped.':''));
    return dealt;
  };
  const act=CXP.act;
  CXP.act=function*(s,x){
    const slot=this.s[s];
    if(!team(this)||x!==slot.tfPending)return yield*act.call(this,s,x);
    slot.tfPending=null;
    if(x.stopped||this.a(s)!==x.lead||!livePair(this)||!ixValid(this,s,x.helper))return;
    const a=slot.team[x.helper],v=1-s,d=this.a(v),cover=x.kind==='shield',toss=x.kind==='throw';
    this.e('cxAssist',{side:s,i:x.helper,kind:cover?'shield':'hit',t:typesOf(a.c)[0]});
    if(cover){
      const lead=this.a(s);
      lead.shield=Math.max(lead.shield,Math.ceil(maxHp(lead.c)*.25));
      this.e('shield',{side:s,left:lead.shield});
      this.msg(nameOf(a.c)+' covers '+nameOf(lead.c)+'.');
    }else{
      const n=strike(this,a,d,toss?45:72);
      this.msg(nameOf(a.c)+(toss?' throws ':' strikes ')+nameOf(d.c)+'!');
      this.hurt(v,n,toss?'cx':'hit');
    }
    yield*this.cxAfter(s);
  };

  // The older assist hook grants a bonus action. Team calls replace an action.
  const allowed=CXP.cxCan,ai=CXP.ai,turn=CXP.turnOf,swap=CXP.swap;
  CXP.cxCan=function(s){return !team(this)&&allowed.call(this,s)};
  CXP.swap=function(s,i,forced){
    if(team(this)){
      if(!forced||this.a(s).c.hp>0)return;
      i=ixBench(this,s)[0];
      if(i==null)return;
    }
    return swap.call(this,s,i,forced);
  };
  function plan(b,s){
    const i=b.cxBench(s),lead=b.a(s);
    if(i<0)return;
    const other=b.s[s].team[i];
    if(canTag(b,s)&&health(lead)<.45&&health(other)>health(lead)+.18)return {a:'tag',i};
    if(canCall(b,s)&&(lead.en<2||b.turn%3===1)){
      const toss=b.tf.style==='strikers'&&b.a(1-s).shield;
      return {a:'assist',i,kind:toss?'throw':health(lead)<.35&&!lead.shield?'shield':'hit'};
    }
  }
  CXP.tfPlan=function(s){return team(this)?plan(this,s):undefined};
  CXP.ai=function(s=1){
    if(team(this)){
      if(this.s[s].tfPending)return this.s[s].tfPending;
      // A computer-controlled player chooses before turnOf, just like a human.
      if(!s)return plan(this,s)||ai.call(this,s);
    }
    return ai.call(this,s);
  };
  CXP.turnOf=function*(p){
    if(!team(this))return yield*turn.call(this,p);
    if(!livePair(this)||p.a==='swap')return;
    if(p.a==='tag'){tag(this,0,p.i);return}
    const fight=!['ring','run'].includes(p.a);
    try{
      if(p.a==='assist'){
        p=request(this,0,p.i,p.kind);
        if(!p)return;
      }
      if(fight){
        const q=plan(this,1);
        if(q?.a==='tag')tag(this,1,q.i);
        else if(q)request(this,1,q.i,q.kind);
      }
      return yield*turn.call(this,p);
    }finally{for(const slot of this.s)slot.tfPending=null}
  };

  // Both menus end with cxAssistBtn. Keep ordinary fights on relay's menu.
  const waiting=o=>o&&o===B&&team(o.b)&&o.wait&&!bpPaused()&&livePair(o.b);
  const calls=cxAssistBtn,oldCall=ixCall,oldMenu=ixCalls,oldSwap=swapMenu;
  ixCall=function(i,kind){
    if(!team(B?.b))return oldCall(i,kind);
    if(!waiting(B)||!ixValid(B.b,0,i))return;
    if(kind==='tag'){
      if(canTag(B.b,0))return go({a:'tag',i});
    }else if(canCall(B.b,0))return go({a:'assist',i,kind});
  };
  ixCalls=function(tags=false){
    if(!team(B?.b))return oldMenu();
    const owner=B;
    if(!waiting(owner))return;
    const b=owner.b,options=tags===true?[['tag','Tag']]:[['hit','Attack'],['shield','Cover']];
    if(b.tf.style==='strikers')options.push(['throw','Throw']);
    const rows=ixBench(b,0).map(i=>{
      const c=b.s[0].team[i].c;
      return el('div.ix-member',el('b',nameOf(c)+' / '+c.hp+' HP'),
        options.map(([k,n])=>el('button',{onclick:()=>{if(waiting(owner))ixCall(i,k)}},n)));
    });
    line(tags===true?'Tag without spending your turn.':b.tf.style==='strikers'?
      'A call takes your turn. Throw gets past a shield.':'Attack or cover instead of a move.');
    $('acts').replaceChildren(el('div.ix-orders',rows,el('button',{onclick:menuBack},'Back')));
  };
  swapMenu=function(forced){
    if(!team(B?.b))return oldSwap(forced);
    if(forced){
      const i=ixBench(B.b,0)[0];
      if(B.b.needSwap&&i!=null)return go({a:'swap',i,forced:true});
      return;
    }
    if(canTag(B.b,0))ixCalls(true);
  };
  cxAssistBtn=function(){
    if(!team(B?.b))return calls();
    const b=B.b,cmd=$('acts').querySelector('.cmds');
    if(!cmd||!B.wait)return;
    const swapButton=[...cmd.children].find(e=>/^(Swap|Change)$/.test(e.textContent.trim()));
    swapButton?.remove();
    if(!ixBench(b,0).length)return;
    const tagStyle=b.tf.style==='tag',slot=b.s[0],wait=tagWait(b,0);
    const label=tagStyle?(slot.ac?'Call '+slot.ac:'Call F'):'Striker F '+slot.tfCalls;
    cmd.prepend(el('button',{disabled:!canCall(b,0),onclick:()=>ixCalls(),
      title:'Choose one helper action instead of a move. F uses your partner preference.'},label));
    if(tagStyle)cmd.prepend(el('button.teal',{disabled:!canTag(b,0),onclick:()=>ixCalls(true),
      title:'Change for free every other turn. Tab brings in the next fighter.'},wait?'Tag '+wait:'Tag Tab'));
  };
  addEventListener('keydown',e=>{
    if(mode!=='battle'||!waiting(B)||!$('sheet').hidden||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const b=B.b,tab=e.key==='Tab';
    if(tab?b.tf.style!=='tag':e.key.toLowerCase()!=='f')return;
    const ids=ixBench(b,0);
    if(!ids.length)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(tab)ixCall(ids.find(i=>i>b.s[0].i)??ids[0],'tag');
    else ixCall(b.cxBench(0));
  },true);
}
