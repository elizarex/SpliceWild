// One optional read per connected grab or offensive super. Never pause the simulation.
function rrDeal(type,side,random=Math.random){
  const pick=()=>1+Math.floor(random()*3);
  return {type,side,pattern:Array.from({length:type==='grab'?1:3},pick),index:0,
    left:type==='grab'?.88:1.15,done:false,won:false};
}
function rrPick(q,key){
  if(q.done||q.left<=0||![1,2,3].includes(key))return 0;
  const same=q.pattern[q.index]===key;
  const pass=q.type==='grab'&&!q.side?!same:same;
  q.index++;
  if(!pass||q.index===q.pattern.length){
    q.done=true;q.won=pass;q.left=.45;
    return pass?(q.type==='grab'?8:12):0;
  }
  return 0;
}
function rrPanel(root,q,choose){
  const panel=document.createElement('aside');
  panel.id='rrPanel';panel.setAttribute('aria-label','Clash');
  panel.style.cssText='position:fixed;right:2vw;top:34%;z-index:9999;background:#0b1323ed;color:white;font:bold 14px Arial;padding:10px;border-left:3px solid #78eddb;border-radius:6px;box-shadow:0 6px 22px #0007;text-align:center';
  const title=document.createElement('div'),hint=document.createElement('div'),keys=document.createElement('div'),bar=document.createElement('div');
  hint.style.cssText='margin:7px 0;color:#ffc867';
  bar.style.cssText='height:3px;margin-top:7px;background:#78eddb;transform-origin:left';
  panel.append(title,hint,keys,bar);root.append(panel);
  const limit=q.left;
  for(let k=1;k<=3;k++){
    const b=document.createElement('button');b.textContent=k;b.type='button';
    b.style.cssText='width:38px;min-width:0;height:36px;min-height:0;margin:2px;padding:0;background:#243953;color:white;font:bold 18px Arial;border:1px solid #9ab8d5;border-radius:5px';
    b.onclick=e=>{e.stopPropagation();choose(k)};keys.append(b);
  }
  return ()=>{
    const grab=q.type==='grab';
    title.textContent=grab?(q.side?'BREAK READ':'GRAB FEINT'):(q.side?'SUPER GUARD':'SUPER LINK');
    hint.textContent=q.done?(q.won?'+'+(grab?8:12)+' SUPER':'Read missed'):
      grab?(q.side?'Match '+q.pattern[0]:'Avoid their hidden pick'):q.pattern.map((k,i)=>i<q.index?'✓':k).join('  ›  ');
    keys.hidden=q.done;
    bar.style.transform='scaleX('+Math.max(0,q.left/(q.done?.45:limit))+')';
  };
}
if(typeof bwCine==='function')(()=>{
  let active;
  function clear(){active?.panel.remove();active=null}
  function press(key){
    if(!active||active.w!==BW||BW.pause||!BW.cine||BW.ko)return;
    const amount=rrPick(active.q,key);
    if(amount)bwGain(0,amount);
    active.draw();
  }
  function begin(c,type){
    if(!c||B.b.opt.spectate||BW.mashOn||c.rrSeen)return;
    clear();c.rrSeen=true;
    const q=rrDeal(type,c.s),draw=rrPanel(document.body,q,press);
    active={q,w:BW,c,draw,panel:document.getElementById('rrPanel')};draw();
  }
  window.addEventListener('keydown',e=>{
    if(!active||active.q.done||!BW||BW.pause||e.altKey||e.ctrlKey||e.metaKey||! /^[123]$/.test(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)press(Number(e.key));
  },true);
  const grab=bwThrow,cinema=bwCine,tick=bwTick,end=bwEnd;
  bwThrow=function(...args){
    const result=grab(...args);
    if(BW?.cine&&['throw','film'].includes(BW.cine.k))begin(BW.cine,'grab');
    return result;
  };
  bwCine=function(dt){
    const c=BW.cine;
    if(c.k==='sup'&&c.m?.p&&!c.done&&!c.rrSeen)begin(c,'super');
    const result=cinema(dt);
    if(active?.c===c&&c.k==='sup'&&BW?.cine?.k==='film')active.c=BW.cine;
    return result;
  };
  bwTick=function(dt){
    const result=tick(dt);
    if(active){
      if(BW!==active.w||BW.cine!==active.c||BW.ko||BW.mashOn)clear();
      else if(!(active.panel.hidden=!!BW.pause)){
        active.q.left-=dt;
        if(active.q.left<=0)clear();else active.draw();
      }
    }
    return result;
  };
  bwEnd=function(...args){clear();return end(...args)};
})();
