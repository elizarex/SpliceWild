// One optional read per connected grab or offensive super. Never pause the simulation.
function rrDeal(type,side,random=Math.random){
  const pick=()=>1+Math.floor(random()*3);
  return {type,side,pattern:Array.from({length:type==='grab'?1:6},pick),index:0,
    perfect:0,span:type==='grab'?.88:2.52,left:type==='grab'?.88:2.52,done:false,won:false};
}
function rrPick(q,key){
  if(q.done||q.left<=0||![1,2,3].includes(key))return 0;
  const same=q.pattern[q.index]===key;
  const pass=q.type==='grab'&&!q.side?!same:same;
  const beat=(1-q.left/q.span)*q.pattern.length;
  if(pass&&Math.abs(beat-q.index-.62)<=.19)q.perfect++;
  q.index++;
  if(!pass||q.index===q.pattern.length){
    q.done=true;q.won=pass;q.left=.45;
    q.bonus=pass&&q.perfect===q.pattern.length?6:0;
    return pass?(q.type==='grab'?8:12)+q.bonus:0;
  }
  return 0;
}
function rrPanel(root,q,choose){
  const panel=document.createElement('aside');
  panel.id='rrPanel';panel.setAttribute('aria-label','Clash');
  panel.style.cssText='position:fixed;right:2vw;top:34%;z-index:9999;background:#0b1323ed;color:white;font:bold 14px Arial;padding:10px;border-left:3px solid #78eddb;border-radius:6px;box-shadow:0 6px 22px #0007;text-align:center';
  const title=document.createElement('div'),hint=document.createElement('div'),keys=document.createElement('div'),bar=document.createElement('div');
  hint.setAttribute('role','status');
  hint.setAttribute('aria-atomic','true');
  panel.style.pointerEvents='auto';
  hint.style.cssText='margin:7px 0;color:#ffc867';
  bar.style.cssText='height:3px;margin-top:7px;background:#78eddb;transform-origin:left';
  const tip=document.createElement('div');
  tip.style.cssText='margin-top:5px;color:#d4e4f4;font-size:12px';
  tip.textContent='Gold timing on every pick earns 6 extra Super';
  panel.append(title,hint,keys,bar,tip);root.append(panel);
  const limit=q.left;
  if(q.type==='grab'){
    Object.assign(panel.style,{top:'auto',bottom:'18%',right:'50%',transform:'translateX(50%)',borderLeft:'0',borderBottom:'3px solid #ffbc51'});
  }else{
    Object.assign(panel.style,{top:'26%',right:'3%',background:'linear-gradient(160deg,#0b1323ef,#172747cc)'});
    keys.style.display='grid';keys.style.justifyContent='center';
  }
  for(let k=1;k<=3;k++){
    const b=document.createElement('button');b.dataset.pick=k;b.type='button';
    b.style.cssText='width:auto;min-width:62px;height:44px;min-height:0;margin:2px;padding:0 6px;background:#243953;color:white;font:bold 18px Arial;border:1px solid #9ab8d5;border-radius:5px';
    b.onclick=e=>{e.stopPropagation();choose(k)};keys.append(b);
  }
  let device,lastHint;
  return ()=>{
    const source=typeof gpPadOn!=='undefined'&&gpPadOn?PZ.fam:'keys';
    if(source!==device){
      device=source;
      for(const b of keys.children){
        const i=Number(b.dataset.pick),k='ZXC'[i-1],label=typeof gpT==='function'?gpT(k,'fight'):k;
        b.textContent=i+' · '+label;
        b.setAttribute('aria-label','Pick '+i+' or press '+label);
      }
    }
    const grab=q.type==='grab';
    title.textContent=grab?(q.side?'BREAK READ':'GRAB FEINT'):(q.side?'SUPER GUARD':'SUPER LINK');
    if(!grab&&!q.done)title.textContent+='  '+(q.index+1)+'/6';
    const msg=q.done?q.expired?'Time up':(q.won?(q.bonus?'PERFECT  ':'')+'+'+((grab?8:12)+q.bonus)+' SUPER':'Read missed'):
      grab?(q.side?'Match '+q.pattern[0]:'Pick a number. Win if theirs differs.'):q.pattern.map((k,i)=>i<q.index?'✓':k).join(' › ');
    if(lastHint!==msg){hint.textContent=lastHint=msg}
    tip.hidden=keys.hidden=q.done;
    keys.style.display=q.done?'none':grab?'flex':'grid';
    const beat=(1-q.left/limit)*q.pattern.length,hot=Math.abs(beat-q.index-.62)<=.19;
    for(const b of keys.children){
      const target=grab&&!q.side||Number(b.dataset.pick)===q.pattern[q.index];
      b.style.outline=target&&hot?'2px solid white':'none';
      b.style.background=target?(hot?'#ffe386':'#145b82'):'#162136';
      b.style.color=target&&hot?'#101424':'white';
    }
    bar.style.background=hot?'#ffe386':'#78eddb';
    bar.style.transform='scaleX('+Math.max(0,q.left/(q.done?.45:limit))+')';
  };
}
// Called before Brawl consumes the remapped light, heavy and special keys.
let rrHandle;
if(typeof bwCine==='function')(()=>{
  let active;
  function clear(){active?.panel.remove();active=null}
  const live=()=>active&&active.w===BW&&!BW.pause&&BW.cine===active.c&&!BW.ko&&!BW.mashOn&&!active.q.done;
  function press(key){
    if(!live())return;
    const amount=rrPick(active.q,key);
    if(amount)bwGain(0,amount);
    active.draw();
  }
  function begin(c,type){
    if(!c||B.b.opt.spectate||BW.mashOn||c.rrSeen)return;
    clear();c.rrSeen=true;
    const q=rrDeal(type,c.s),draw=rrPanel(document.body,q,k=>{if(active?.q===q)press(k)});
    active={q,w:BW,c,draw,panel:document.getElementById('rrPanel')};draw();
  }
  rrHandle=e=>{
    if(!live())return false;
    const k=e.key.toLowerCase();
    if(k==='c'&&BWK.down.has('v')&&BW.cine.k==='sup'&&BW.cine.s===1)return false;
    const n=/^[123]$/.test(k)?Number(k):/^[zxc]$/.test(k)?'zxc'.indexOf(k)+1:0;
    if(!n)return false;
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)press(n);
    return true;
  };
  const grab=bwThrow,cinema=bwCine,tick=bwTick,end=bwEnd;
  bwThrow=function(...args){
    const result=grab(...args);
    if(BW?.cine&&['throw','film'].includes(BW.cine.k))begin(BW.cine,'grab');
    return result;
  };
  bwCine=function(dt){
    const c=BW.cine;
    if(c.k==='sup'&&c.m?.p&&!c.done&&!c.rrSeen)begin(c,'super');
    // Hold the setup for the six reads. Release and damage remain on the combat clock.
    const result=cinema(c.k==='sup'&&c.m?.p&&!c.go&&active?.c===c&&!active.q.done?dt*c.z/2.08:dt);
    if(active?.c===c&&c.k==='sup'&&BW?.cine?.k==='film')active.c=BW.cine;
    return result;
  };
  bwTick=function(dt){
    const result=tick(dt);
    if(active){
      if(BW!==active.w||BW.cine!==active.c||BW.ko||BW.mashOn)clear();
      else if(!(active.panel.hidden=!!BW.pause)){
        active.q.left-=dt;
        if(active.q.left<=0&&!active.q.done){
          active.q.done=active.q.expired=true;
          active.q.left=.45;
        }
        if(active.q.left<=0)clear();else active.draw();
      }
    }
    return result;
  };
  bwEnd=function(...args){clear();return end(...args)};
})();
