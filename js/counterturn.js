/* Turn defences. V reads the existing defence beat. Q is offered only by
   the damage loop, never by a cosmetic extra beat or an attack preview. */
{
  const active=b=>b&&!b.opt.spectate&&(b.opt.bm==='classic'||b.opt.bm==='death');
  const meter=a=>a.qtMeter??3;
  const open=(b,a)=>a.qtOpen>=b.turn;
  const ready=(b,a)=>a.c.hp>0&&!a.bk&&!(a.qtCrush>=b.turn);
  const charged=(a,m,boom)=>!!(boom||a.focus||a.braced&&swordOf(a).brace||m.fx.some(f=>f[0]==='build'));
  const threat=(b,s)=>b.bombs.some(q=>q.side!==s&&q.t===1)||
    !!(b.a(1-s).focus||b.a(1-s).braced&&swordOf(b.a(1-s)).brace);
  const draw=plate,menu0=menu,turn=CXP.turnOf,move=CXP.useMove,ai=CXP.ai;
  FX.bomb.t=v=>'lands '+v+' turns later. Guard on the turn it lands';
  function paint(s){
    const b=B?.b;
    if(!active(b))return;
    const p=$('plate'+s),a=b.a(s);
    let g=p.querySelector('.qt-meter');
    if(!g){
      g=el('span.qt-meter',{style:'position:absolute;'+(s?'top:100%;left:0':'bottom:100%;left:0')+
        ';padding:3px 8px;background:#10182c;color:#a0efff;font:bold 13px system-ui;white-space:nowrap;border-radius:4px'});
      p.append(g);
    }
    if(typeof clMeter==='function'&&clMeter(g,b,a,open(b,a)))return;
    g.textContent=(open(b,a)?'OPEN':a.qtCrush>=b.turn?'CRUSHED':'Guard')+' '+meter(a)+'/3';
    g.style.color=open(b,a)||!meter(a)?'#ffba89':'#a0efff';
  }
  plate=function(s){draw(s);paint(s)};
  menu=function(){
    const r=menu0();
    if(active(B?.b)&&B.wait){
      paint(0);paint(1);
      const button=[...$('acts').querySelectorAll('.cmds button')].find(e=>/^Guard\b/.test(e.textContent));
      if(button){
        button.title='Brace against a wind-up. Recover 4 energy.'+(isDeath()?' Bank 3 AP.':'');
        if(threat(B.b,0)){
          button.classList.add('sun');
          line(ready(B.b,B.b.a(0))&&meter(B.b.a(0))>=2?
            'A heavy hit is coming. Guard now to brace for it.':'Heavy hit coming. Your guard is low.',1);
        }
      }
    }
    return r;
  };

  function spend(b,s,cost){
    const a=b.a(s);
    a.qtSpent=b.turn;
    a.qtMeter=Math.max(0,meter(a)-cost);
    if(a.qtMeter)return;
    a.qtCrush=b.turn+1;
    a.guard=false;
    b.msg(nameOf(a.c)+' has lost its guard. Let it recover.');
  }
  CXP.qtGuard=function(s,m,opt,pierce){
    const a=this.a(s),d=this.a(1-s),normal=d.guard&&!pierce&&!opt.boom?(swordOf(a).crack?.72:.45):1;
    if(!active(this))return normal;
    if(open(this,d)){delete d.qtOpen;return 1.2}
    if(!d.guard||!ready(this,d)||pierce)return 1;
    const big=charged(a,m,opt.boom),braced=meter(d)>=2;
    spend(this,1-s,big?2:1);
    return big?(braced?.25:.8):normal;
  };
  CXP.turnOf=function*(p){
    if(!active(this))return yield*turn.call(this,p);
    const n=this.turn;
    yield*turn.call(this,p);
    if(this.turn===n)return;
    for(const slot of this.s)for(const a of slot.team){
      if(a.qtSpent!==this.turn&&meter(a)<3)a.qtMeter++;
    }
  };
  CXP.ai=function(s=1){
    const a=this.a(s);
    if(active(this)&&!this.s[s].tfPending&&threat(this,s)&&meter(a)>=2&&ready(this,a)&&!open(this,a))
      return {a:'guard'};
    return ai.call(this,s);
  };

  // The first press owns a beat. Repeated presses cannot turn an early hold
  // into a perfect guard. The existing jump, dodge and counter can still win.
  let held=null,answer=null;
  addEventListener('keydown',e=>{
    if(!active(B?.b)||mode!=='battle'||bpPaused()||e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(k==='q'&&answer?.owner===B){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)answer.end(true);
    }else if(k==='v'&&!e.repeat&&held!==B){
      held=B;
      if(defAsk?.qtDue!=null&&defAsk.qtTap==null)defAsk.qtTap=bpStamp(e.timeStamp);
    }
  },true);
  addEventListener('keyup',e=>{if(e.key.toLowerCase()==='v')held=null},true);
  addEventListener('blur',()=>{if(!pzKeeps())held=null});
  CXP.qtArm=function(ask,end,due,m){
    if(!active(this)||!ready(this,this.a(0)))return;
    const a=this.a(0),foe=this.a(1),big=charged(foe,m,false);
    const pierce=swordOf(foe).pierce||m.fx.some(f=>f[0]==='pierce');
    if(pierce){line('Piercing attack! Dodge, jump or counter.',1);return}
    ask.qtDue=due;
    line((big?'Heavy hit! ':'')+DG[DG_K[ask.want]].say+'  V Guard',1);
    bpTimer(()=>{
      if(B?.b!==this||defAsk!==ask||this.a(0)!==a||!ready(this,a))return;
      const delta=due-ask.qtTap,perfect=delta>=0&&delta<=(relaxed_()?180:120);
      if(!perfect&&(held!==B||a.guard||open(this,a)))return;
      if(perfect){
        foe.qtOpen=this.turn+1;
        snd('lock',2);
        if(!isStill.matches)SPK.guard(front(body(0),.6),true);
      }else{spend(this,0,big?2:1);snd('block')}
      act(0,perfect?'parry':'guard',360);
      paint(0);paint(1);
      callOut(0,perfect?'PERFECT':!meter(a)?'CRUSHED':'GUARD',perfect?'#92faff':'#ffe599');
      end({k:null,d:0,qt:perfect?0:big?.85:.45});
    },Math.max(0,due-bpNow()));
  };

  // A side pays once per break. No incoming damage, no prompt. A missed
  // window cannot be reopened on the next part of the same string.
  function price(b,s){
    const a=b.a(s),slot=b.s[s],partner=b.tf?b.cxBench(s):-1;
    const tag=b.tf?.style==='tag'&&partner>=0,striker=b.tf?.style==='strikers';
    const energy=tag?6:4;
    if(!ready(b,a)||a.gt>=CX_GUT_MAX||a.en<energy||slot.qtNext>b.turn||
       striker&&(!slot.tfCalls||partner<0))return;
    return {energy,striker,partner};
  }
  CXP.qtBreak=function*(s){
    if(!active(this)||this.over||this.needSwap)return false;
    const v=1-s,d=this.a(v),a=this.a(s),slot=this.s[v];
    if(a.qtCut===this.turn)return true;
    if(a.c.hp<=0||slot.qtAsked===this.turn)return false;
    const cost=price(this,v);
    if(!cost)return false;
    slot.qtAsked=this.turn;
    // Decide the feint before seeing the defender's input. It sacrifices
    // the rest of the attack even if the defender leaves Q alone.
    const bait=s===1&&this.opt.smart&&!this.opt.story&&this.turn>0&&this.turn%5===0&&ready(this,a);
    const use=v===1?d.c.hp<=maxHp(d.c)*.55||this.opt.smart:
      (yield {kind:'qtBreak',side:v,...cost,bait})?.break===true;
    if(!use&&!bait)return false;
    if(this.over||this.a(v)!==d||this.a(s)!==a||!price(this,v))return false;
    if(use){
      d.en-=cost.energy;
      if(cost.striker)slot.tfCalls--;
      slot.qtNext=this.turn+2;
      this.e('energy',{side:v,en:d.en});
      if(cost.partner>=0&&!v)this.seen.add(cost.partner);
    }
    a.qtCut=this.turn;
    if(bait){a.guard=true;if(use)d.qtOpen=this.turn+1}
    this.e('qtPush',{side:v,bait,use,partner:cost.partner});
    this.msg(bait?(use?'They stopped short. You are wide open!':'They stop short and guard.'):
      nameOf(d.c)+' breaks the combo!');
    return true;
  };
  CXP.useMove=function*(s,m,opt={}){
    if(active(this)&&this.a(s).qtCut===this.turn&&!opt.boom)return;
    return yield*move.call(this,s,m,opt);
  };
  CXP.qtPrompt=function(q){
    const owner=B;
    return new Promise(resolve=>{
      const end=use=>{
        if(answer?.end!==end)return;
        answer=null;bpClear(timer);noButtons();resolve({break:use});
      };
      const timer=bpTimer(()=>end(false),relaxed_()?1050:620);
      answer={owner,end};
      const price=q.energy+' energy'+(q.striker?' + 1 call':'');
      line((q.bait?'They are pulling back. ':'Break the combo? ')+price,1);
      $('acts').replaceChildren(el('div.cmds',
        el('button.teal',{onclick:()=>{if(!bpPaused())end(true)}},'Q Break'),
        el('button',{onclick:()=>{if(!bpPaused())end(false)}},'Wait')));
    });
  };
  CX_PLAY.qtPush=async e=>{
    const s=e.side;
    snd(e.bait?'block':'big');
    if(e.bait)act(1-s,'guard',420);
    else{
      if(e.partner>=0)await cxLeap(s,e.partner,'shield');
      act(1-s,'stumble',420);backOff(1-s);
    }
    callOut(s,e.bait?(e.use?'OPEN':'SAFE'):'BREAK','#a0efff');
    plate(s);await wait(300);
  };
  const sim=specAct,guide=cxGuide;
  specAct=(q,skill)=>q.kind==='qtBreak'?{break:!q.bait&&skill>=.5}:sim(q,skill);
  cxGuide=function(){
    const page=guide();
    page.append(el('h3','Guard and break in turn fights'),
      el('p','Tap V just before contact for a perfect guard. It costs nothing and leaves an opening. Holding V spends guard. Let go for a turn to recover. A crush stops you guarding through the next turn.'),
      el('p','Choose Guard before a heavy hit lands. Two points of guard let you brace against a wind-up or a delayed blast. Piercing attacks and throws get through.'),
      el('p','Press Q after a hit to stop the rest of a combo. It costs 4 energy, 6 with a Tag partner, or 4 and one Striker call. Wait a turn between breaks. If they stop short and guard, pressing Q wastes the cost and leaves you open. You cannot break while BROKEN.'));
    return page;
  };
}
