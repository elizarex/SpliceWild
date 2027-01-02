/* Crescendo. A notebook of strings, shared across the party in one save.
   Rehearsal is a menu. No battle input queue, damage, AP or move XP. */
(()=>{
  const key=d=>d.s+'|'+d.m.n;
  const book=()=>S.dbp||(S.dbp={known:{}});
  const clean=cleanSave;
  cleanSave=function(raw){
    const d=clean(raw),src=d.dbp?.known,known={};
    if(src&&typeof src==='object'&&!Array.isArray(src)){
      for(const k of Object.keys(src).slice(0,2000)){
        if(!/^[zxc]{2,9}\|.{1,60}$/.test(k)||gdText(k,70)!==k)continue;
        const v=src[k];
        if(!v||typeof v!=='object')continue;
        known[k]={best:gdInt(v.best,0,100),used:gdInt(v.used,0,9999)};
      }
    }
    d.dbp={known};
    return d;
  };
  function note(d){
    const k=key(d),known=book().known;
    if(!known[k]&&Object.keys(known).length>=2000)delete known[Object.keys(known)[0]];
    return known[k]||(known[k]={best:0,used:0});
  }
  // Only record actual finishers, never the enemy's wind-up or a simulated fight.
  const zoom=dbZoom;
  dbZoom=function(side,m,short){
    if(!side&&isDeath()&&!B.opt.spectate){
      const d=dbList(B.b.a(0).c).find(q=>q.m===m);
      if(d){const v=note(d);v.used=Math.min(9999,v.used+1)}
    }
    return zoom.call(this,side,m,short);
  };
  const menuBefore=dbMenu;
  dbMenu=function(){
    const r=menuBefore(),L=dbList(B.b.a(0).c);
    if(!L.length)return r;
    const count=L.filter(d=>book().known[key(d)]).length;
    $('acts').querySelector('.apb')?.append(el('button.dbpOpen',{
      style:'font-size:14px;padding:3px 10px;line-height:1.2',
      title:'Find strings and practise the rhythm without spending a turn.',
      onclick:()=>rehearse(L)
    },'Rehearse '+count+'/'+L.length));
    return r;
  };
  function rehearse(L){
    brHide();
    let target=L.find(d=>!book().known[key(d)])||L[0],seq='',times=[],hint=false;
    const beat=relaxed_()?500:300;
    const reset=d=>{target=d;seq='';times=[];hint=false;draw()};
    function press(k){
      if(seq===target.s)return;
      if(k!==target.s[seq.length]){
        line('Try another key. Your place is safe.');
        times=[];return;
      }
      seq+=k;
      const now=bpNow(),delta=times.length?Math.round(now-times.at(-1).t-beat):null;
      const error=Math.abs(delta),rank=delta===null?-1:[45,85,135,200,Infinity].findIndex(v=>error<=v);
      times.push({t:now,rank});
      const result=rank<0?'':(['Perfect','Excellent','Good','Acceptable','Miss'][rank]+' · '+Math.abs(delta)+' ms '+(delta<0?'early':delta?'late':'on time'));
      if(seq===target.s){
        const v=note(target),score=times.length===seq.length?Math.round(times.slice(1).reduce((n,q)=>n+100-25*q.rank,0)/(seq.length-1)):null;
        if(score!==null)v.best=Math.max(v.best,score);
        draw(score===null?'Found it. Try a clean run for a score.':result+' · Score '+score+'/100');
      }else draw(result);
    }
    function draw(status){
      const done=seq===target.s,known=book().known,entry=known[key(target)],left=target.s.slice(seq.length);
      const choices=L.map(d=>el('button',{onclick:()=>reset(d),'aria-pressed':d===target,
        style:d===target?'outline:2px solid #ffda65;outline-offset:-3px':''},
        (known[key(d)]?'✓ ':'')+d.m.n));
      const pad=['z','x','c'].map(k=>el('button.sun.db'+k,{disabled:done,onclick:()=>press(k)},DBKEY[k]+' · '+DB_COST[k]+' AP'));
      const clue=entry||hint?dbSeqEl(target.s,seq.length):el('span',dbSeqEl(seq,seq.length),' ?'.repeat(left.length));
      const detail=el('div.apb',el('b',target.m.n),clue,el('span',dbCost(left)+' AP left'),
        el('span.res','Mastery '+mastery(target.m)+'/5 · Used '+(entry?.used||0)+' · Best '+(entry?.best||0)+'/100'));
      $('acts').replaceChildren(el('div.cmds',choices),detail,el('div.cmds',pad,
        el('button',{disabled:!!entry||hint,onclick:()=>{hint=true;draw()}},'Reveal'),
        el('button',{onclick:()=>reset(target)},'Retry'),el('button',{onclick:menuBack},'Back')));
      queueMicrotask(()=>{if(detail.isConnected)$('acts').dataset.h='Rehearsal'});
      line(status||('Practice only. Try Z, X or C every '+beat+' ms. No turn spent.'));
    }
    draw();
  }
})();
