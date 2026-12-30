/* Field formations. Extra models have their own stage slots, never arena.mon[2]
   (the transient stunt performer). Bench indices follow the actual battle roster. */
const ixBench=(b,s)=>b.s[s].team.map((a,i)=>i).filter(i=>i!==b.s[s].i&&b.s[s].team[i].c.hp>0);
const ixValid=(b,s,i)=>Number.isInteger(i)&&ixBench(b,s).includes(i);
{const old=wildFight;wildFight=(c,bio,o={})=>old(c,bio,{...o,ixField:!room&&!o.story&&!o.boss&&!o.queen,
  ixPair:!room&&!o.story&&!o.boss&&!o.queen&&Array.isArray(c)&&c.length===2})}

function ixFormation(){
  const b=B.b;
  return !b.tf&&b.opt.ixField?ixBench(b,0).slice(0,2).map((i,j)=>[0,i,j]):[];
}
function ixStage(dt){
  if(!B||!arena.on||!stage.scene||B.b.tf||!B.opt.ixField)return;
  const pool=B.ixPool||(B.ixPool=new Map());
  for(const m of pool.values())m.g.visible=false;
  for(const [s,i,lane] of ixFormation()){
    const key=s+':'+i,c=B.b.s[s].team[i].c;
    if(!pool.has(key)){
      const g=new THREE.Group(),m=monModel(c);
      g.add(m,shadowMesh(.75));stage.scene.add(g);m.scale.setScalar(Math.min(1,1.17/(m.userData.top||1)));
      pool.set(key,{g,m});
    }
    const {g,m}=pool.get(key);
    g.visible=!(cxAl&&cxAl.s===s&&cxAl.i===i)&&!ST.on;
    if(!g.visible)continue;
    const p=spot(s),q=spot(1-s),dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1;
    const side=lane?1:-1;
    g.position.set(p.x+1.4*dx/d-side*1.95*dz/d,0,p.z+1.4*dz/d+side*1.95*dx/d);
    if(BW){g.position.set(lane?2.8:-2.8,0,-4.8);g.visible=g.visible&&!BW.cine}
    m.rotation.y=Math.atan2(q.x-g.position.x,q.z-g.position.z);m.userData.tick(arena.clock+i,.12);
  }
}
{const tick=ghostTick;ghostTick=dt=>{tick(dt);ixStage(dt)}}
{const end=finish;finish=async function(){
  const owner=B;
  try{return await end()}finally{
    for(const {g,m} of owner?.ixPool?.values()||[]){g.removeFromParent?g.removeFromParent():g.parent?.remove(g);freeModel(m)}
    owner?.ixPool?.clear();
  }
}}
function ixCall(i,kind){
  if(!B||!ixValid(B.b,0,i)||bpPaused()||B.opt.spectate)return;
  if(BW){if(!BW.pause&&!cxAl&&!BW.busy&&!BW.ko&&!BW.cine&&!BW.over){
    if(kind==='tag'){
      if(B.b.tf)return bwTag(i);
      if(!bwCan(BW.f[0])||BW.f[0].y>.05)return bwSay('Land and regain your footing to tag.');
      bwTag(i);
    }else cxbAssist(0,i,kind);
  }return}
  if(!B.wait)return;
  if(B.b.cxCan(0))return cxDoAssist(i,kind);
}
function ixCalls(){
  if(!B||!B.wait||BW||B.opt.spectate)return;
  const b=B.b,roster=ixBench(b,0);
  const option=(label,fn)=>el('button',{onclick:fn},label);
  const list=roster.map(i=>{
    const c=b.s[0].team[i].c;
    return el('div.ix-member',el('b',nameOf(c)+' · '+c.hp+' HP'),
      [['hit','Strike'],['shield','Guard']].map(([k,n])=>
        el('button',{onclick:()=>ixCall(i,k),disabled:!b.cxCan(0)},n)));
  });
  $('acts').replaceChildren(el('div.ix-orders',list,option('Back',menuBack)));
}
/* the renamed commands keep the pictures of the old ones */
UI_IC.striker=UI_IC.assist;UI_IC.change=UI_IC.swap;
{cxAssistBtn=function(){
  if(!B||B.opt.spectate)return;
  const b=B.b,ids=ixBench(b,0),cmd=$('acts').querySelector('.cmds');
  if(!ids.length||!cmd)return;
  const ac=b.s[0].ac||0;
  cmd.prepend(el('button',{onclick:ixCalls,disabled:!b.cxCan(0),title:'Choose a team-mate to attack or protect you','data-key':'V'},
    ac?'Striker in '+ac:'Striker'));
}}
// Brawl: named calls and a tag relay. Rival trainers also protect a wounded lead.
{const tick=bwTick;bwTick=function(dt){
  tick(dt);
  if(!BW||!B||B.b.tf||BW.pause||BW.ko||BW.cine||BW.busy||BW.over||BW.wait>0)return;
  const b=B.b,f=BW.f[1],c=b.a(1).c,j=ixBench(b,1).find(i=>b.s[1].team[i].c.hp>maxHp(b.s[1].team[i].c)*.48);
  if(B.opt.trainer&&!cxAl&&BW.t>(BW.ixTag||10)&&j!=null&&c.hp<maxHp(c)*.29&&bwCan(f)&&f.y<.05){
    bwDisarm(1,1);b.swap(1,j,false);b.flush();bwEnter(1,0);BW.ixTag=BW.t+15;bwSay('Rival tag! '+nameOf(b.a(1).c));
  }
}}
function ixStrip(){
  const owner=B,bar=el('div.ix-strip');
  $('battle').append(bar);
  let last='';
  const draw=()=>{
    if(!B||B!==owner||mode!=='battle'){bar.remove();return}
    requestAnimationFrame(draw);
    bar.hidden=bpPaused()||!!BW?.pause||(!BW&&!B.wait)||!!B.opt.spectate;
    if(bar.hidden)return;
    const b=B.b,slots=BW?ixBench(b,0).map(i=>[0,i]):ixFormation();
    const empty=b.tf?.style==='strikers'&&!b.s[0].tfCalls;
    const cd=BW?Math.max(0,Math.ceil(cxbX().ac[0]-BW.t)):0;
    const key=slots.map(([s,i])=>s+'-'+i+'-'+b.s[s].team[i].c.hp).join('/');
    if(key===last){
      for(const btn of bar.querySelectorAll('[data-call]')){
        btn.disabled=empty||cd>0;
        const title=btn.dataset.call==='Hit'&&cd?cd+'s':btn.dataset.call;
        if(btn.textContent!==title)btn.textContent=title;
      }
      return;
    }
    last=key;
    bar.replaceChildren(...slots.map(([s,i])=>{
      const c=b.s[s].team[i].c;
      const label=(s?'Rival · ':'')+nameOf(c);
      const tile=el(BW?'button.ix-tile':'div.ix-tile',{title:label+' · '+c.hp+' HP'},el('b',label),el('small',c.hp+' HP'));
      const panel=el('div',tile);
      if(BW)for(const [k,n] of b.tf?.style==='strikers'?[['hit','Hit'],['shield','Guard'],['throw','Throw']]: [['hit','Hit'],['shield','Guard'],['tag','Tag']])
        panel.append(el('button',{disabled:k!=='tag'&&(empty||cd>0),onclick:e=>{e.currentTarget.blur();ixCall(i,k)}},k==='hit'&&cd?cd+'s':n));
      if(BW){
        panel.children[1].dataset.call='Hit';
        panel.children[2].dataset.call='Guard';
        if(b.tf?.style==='strikers')panel.children[3].dataset.call='Throw';
        tile.onclick=()=>tile.focus();
      }
      return panel;
    }));
  };draw();
}
{const open=openStage;openStage=function(...args){
  const result=open(...args);
  if(B&&(B.mode==='brawl'||B.opt.ixField||B.opt.ixPair))requestAnimationFrame(ixStrip);
  return result;
}}
