/* Classic orders use Guard's place in the queue, but give neither its
   protection nor its energy. Nothing here runs in a betting fight. */
{
  const shield=a=>Math.ceil(maxHp(a.c)*.18);
  const orders=[
    {name:'Aim',cost:3,tip:'Add 60% to the next attack. Swapping loses it.',
      ready:a=>!(a.focus>=60),apply(b,a){a.focus=60;b.e('focus',{side:0})}},
    {name:'Counter',cost:4,tip:'Return half the damage taken from direct moves until your next action.',
      ready:()=>true,apply(b,a){a.stance=50;b.e('stance',{side:0,on:1})}},
    {name:'Ward',cost:4,tip:'Raise a shield worth 18% of full health. It lasts until broken or swapped out.',
      ready:a=>a.shield<shield(a),apply(b,a){a.shield=shield(a);b.e('shield',{side:0,left:a.shield})}},
    {name:'Shake off',cost:5,tip:'Clear your ailment and any sapping seed before they hurt you.',
      ready:a=>!!(a.seed||a.status),apply(b,a){a.seed=a.status=null;a.stT=0;b.e('status',{side:0,s:null});b.e('clean',{side:0})}}
  ];
  const act0=CXP.act;
  CXP.act=function*(side,x){
    const order=orders.find(o=>o.name===x.clOrder);
    if(side||!order||x.a!=='guard'||!clOn(this))return yield*act0.call(this,side,x);
    const a=this.a(0);
    if(this.over||a.c.hp<=0)return;
    if(a.en<order.cost||!order.ready(a))return yield*act0.call(this,side,{a:'guard'});
    if(this.clDone)this.clDone[0]=1;
    if(this.clLast)this.clLast[0]={};
    if(a.stance){a.stance=0;this.e('stance',{side:0,on:0})}
    a.en-=order.cost;
    this.e('energy',{side:0,en:a.en});
    this.msg(nameOf(a.c)+' uses '+order.name+'.');
    order.apply(this,a);
  };
  const condition=a=>({
    burn:'Burn, −15% attack, lose 6% HP',venom:'Poison, lose 8.5% HP',
    shock:'Shock, 25% miss turn',chill:'Chill, half speed, 15% miss turn'
  }[a.status]||'Fit')+(a.seed?' · Sapped '+a.seed.t:'');
  function report(b){
    const a=b.a(0),d=b.a(1),weather=b.wx&&WEATHER[b.wx.k];
    const rows=['Turn '+(b.turn+1)+'   ·   '+a.en+'/'+EN_MAX+' energy',
      'You   ·   '+condition(a),'Foe   ·   '+condition(d)];
    if(weather)rows.push(weather.n+' ('+b.wx.t+')   ·   ↑ '+weather.up.join('/')+'   ↓ '+weather.dn.join('/'));
    if(b.gd)rows.push(CX_GR[b.gd.k].n+'   ·   '+b.gd.t+' turns');
    for(const side of [1,0]){
      const times=b.bombs.filter(q=>q.side===side).map(q=>q.t);
      if(times.length)rows.push((side?'Incoming':'Outgoing')+'   ·   '+times.length+' delayed, next in '+Math.min(...times));
    }
    return el('div.cl-report',rows.map(s=>el('div',s)));
  }
  function tactics(selected){
    const b=B.b,a=b.a(0),cmd=el('div.cmds.cl-orders');
    const label=o=>o.name+' −'+o.cost;
    if(selected){
      line(selected.tip);
      cmd.append(el('button.teal',{onclick:()=>go({a:'guard',clOrder:selected.name}),
        title:'Energy after the order, before recovery: '+(a.en-selected.cost)},'Confirm'),
        el('button',{onclick:()=>tactics()},'Back'));
    }else{
      line('Orders go before attacks. Each costs energy and a turn.');
      for(const o of orders)cmd.append(el('button',{disabled:a.en<o.cost||!o.ready(a),title:o.tip,
        onclick:()=>tactics(o)},label(o)));
      cmd.append(el('button',{title:'Cycle combo timing for attacks and defence. Changes your timing setting.',
        onclick:()=>{S.timing=({normal:'relaxed',relaxed:'auto',auto:'normal'})[S.timing||'normal'];tactics()}},
        {normal:'Manual',relaxed:'Relaxed',auto:'Auto'}[S.timing]||'Manual'),el('button',{onclick:menuBack},'Back'));
    }
    $('acts').replaceChildren(report(b),cmd);
    // hkDress assigns a heading on mutation. Give this menu its own after that pass.
    queueMicrotask(()=>{if(cmd.isConnected)$('acts').dataset.h=selected?label(selected):'Tactics'});
  }
  document.head.append(el('style',`
    #battle .cl-report{padding:10px 14px;background:#101626ed;border-left:4px solid #ffc858;
      color:#eef6ff;font:600 14px/1.45 var(--body);border-radius:3px 12px 12px 3px}
    #battle .cl-report>div:first-child{color:#ffc858;font-weight:900}
    :root:not(#_#_#_) #battle #acts .cl-orders button:not([data-key]){padding-left:14px!important}
  `));
  CMD_KEY.tactics='T';UI_IC.tactics=UI_IC.guide;
  const previous=menu;
  menu=function(){
    const result=previous();
    if(B?.wait&&clOn(B.b)&&$('acts').querySelector('.mv')){
      $('acts').querySelector('.cmds')?.append(el('button.teal',{onclick:()=>tactics(),
        title:'Check conditions, issue an order or change timing.'},'Tactics'));
    }
    return result;
  };
}
