/* Studio import of stunt choreography. No arena, playback, or event dispatch. */
function axFilmNames(){
  return typeof STUNTS==='undefined'?[]:Object.keys(STUNTS).filter(k=>STUNTS[k]?.d>0&&!k.startsWith('ax:')).sort();
}

function axBakeFilm(name,rig){
  if(!axFilmNames().includes(name))throw Error('Unknown film: '+name);
  const D=STUNTS[name],duration=D.d,len=Math.round(duration*1000);
  const order=(a,b)=>a[0]-b[0],sorted=a=>(a||[]).slice().sort(order);
  const unit=t=>Math.max(0,Math.min(1,t/duration));
  const roles={},actors={A:'attacker',V:'target'};
  if(D.C)actors.C='helper';
  const bodies={},height={};
  for(const [w,role] of Object.entries(actors)){
    const source=rig?.[role]||rig?.attacker||rig||{};
    const r=source.userData?.rig||source,data=r.inner?.parent?.userData||source.userData;
    bodies[w]={...r,torso:r.torso||data?.f?.torso||r.f?.torso||'biped'};
    height[w]=data?.top||r.top||2*r.mid*r.n||1.45;
  }
  // Same body measurements as stStart and kjGo, including functional throw keys.
  const R=1+.16*(height.A+height.V),H=Math.max(.85,Math.min(2.2,Math.max(height.A,height.V)/1.45));
  const h={k:R/H,A:height.A/H,V:height.V/H,a:height.A/(2*H),v:height.V/(2*H)};
  const times=new Set([0,duration]),mark=t=>times.add(Math.max(0,Math.min(duration,t)));
  const frames=Math.ceil(60*duration);
  for(let i=1;i<frames;i++)mark(i*duration/frames);
  const hit=[],cues=[],actions={},paths={},turns={};
  for(const w in actors){
    const T=D[w]||{};
    actions[w]=sorted(T.c);
    paths[w]=sorted(T.p).map(row=>row.map(x=>typeof x==='function'?x(h):x));
    turns[w]=sorted(T.r);
    for(const [t] of [...actions[w],...paths[w],...turns[w]])mark(t);
    for(const [t,v] of T.v||[])cues.push([unit(t),'fx','visibility',actors[w],v]);
    for(const [t,end,col] of T.g||[])cues.push([unit(t),'fx','trail',actors[w],unit(end),col||'col']);
  }
  for(const [t,shot] of D.cam||[])cues.push([unit(t),'cam',shot]);
  for(const [t,end,rate] of D.slow||[])cues.push([unit(t),'fx','slow',unit(end),rate]);
  // The director triggers reactions after scheduled actions at the same time.
  for(const [t,key,...args] of sorted(D.ev)){
    if(t>duration)continue;
    const u=unit(t);
    if(key==='hit'||key==='clash'){
      mark(t);
      hit.push(u);
      const clash=key==='clash',lv=clash?1:args[0]||2,o=(clash?args[0]:args[1])||{};
      if(!clash && o.r!==0)actions.V.push([t,o.r||(lv>2?'launched':'hurtH'),o.ms||(lv>2?700:260),{at:.06}]);
      const stop=clash?.03:o.stop??[0,.035,.055,.11,.2][lv];
      if(stop)cues.push([u,'freeze',stop*1000]);
      cues.push([u,'shake',clash?.05:[0,.04,.09,.22,.42][lv]]);
      if(o.snd!==0)cues.push([u,'snd',o.snd||(clash?'block':['','hit2','hit','big','smash'][lv])]);
      if(lv>3)cues.push([u,'snd','boom']);
    }
    // Procedural effects need a live scene. Keep a reference, never serialise code.
    if(key==='fx')cues.push([u,'fx','callback',name,D.ev.findIndex(e=>e[2]===args[0])]);
    else if(key==='snd'||key==='shake')cues.push([u,key,...args]);
    else cues.push([u,'fx',key,...args]);
  }
  // Resolve like roleOf, without consulting the current battle or playing an installed replacement.
  function action(row,torso){
    const [start,role,ms=400,opt={}]=row,T=ROLES[torso];
    let clip=CLIPS[role]&&!ROLE_BASE[role]?role:T?.[role]||ROLE_BASE[role]||role;
    if(!T && ['jab','cross','kick','uppercut','overhead','spin'].includes(clip)){
      const set=STRIKES[torso]||STRIKES.biped;
      if(!set.includes(clip))clip=set[hashStr(role)%set.length];
    }
    if(!CLIPS[clip])clip='hop';
    const fn=(typeof axCore!=='undefined' && axCore.original.get(clip))||CLIPS[clip];
    const at=opt.by==null?opt.at||0:Math.max(0,(HITP[clip]||.45)-opt.by);
    const d=Math.max(.05,ms/1000);
    mark(start+d*(1-at));
    return {start,fn,d,at,keep:opt.keep,fade:opt.xf??Math.min(.07,ms/3200)};
  }
  const keys=Object.keys(zeroPose()),timeline={};
  for(const w in actors)timeline[w]=actions[w].sort(order).map(a=>action(a,bodies[w].torso));
  const samples=[...times].sort((a,b)=>a-b).filter((t,i,a)=>i===a.length-1 || unit(t)<unit(a[i+1]));
  // The throw director locks facing during overhead turns, except for the orbiting roles.
  const locked=name.startsWith('kj') && !['kjCarousel','kjEmpty'].includes(name);
  for(const [w,role] of Object.entries(actors)){
    const tracks={},root=[],r=bodies[w],list=timeline[w],sign=w==='V'?-1:1;
    const base=w==='V'?1:w==='C'?-2:0;
    const clip={v:1,name:name+'.'+role,len,loop:false,tags:[w==='V'?'react':'strike'],
      bodies:['any'],hit:hit.slice(),tracks,root,cues:w==='A'?cues.sort(order):[]};
    roles[role]=clip;
    let i=0,current,previous=zeroPose(),from,fadeStart=0,fade=0,face=0;
    for(const t of samples){
      const u=unit(t),o=zeroPose();
      const [ry,rx,rz]=stAt(turns[w],t,3)||[0,0,0];
      r.t=t;r.xo={ry,rx,rz};
      while(i<list.length && list[i].start<=t){
        current=list[i++];from=previous;fadeStart=current.start;fade=current.fade;
      }
      if(current){
        const p=current.at+(t-current.start)/current.d;
        if(p>=1&&!current.keep){
          from=previous;fadeStart=current.start+(1-current.at)*current.d;fade=.13;current=null;
        }else current.fn(Math.min(1,p),o,r);
      }
      if(from && fade>0 && t<fadeStart+fade){
        const v=(t-fadeStart)/fade,e=v*v*(3-2*v);
        for(const k of keys)if(k!=='face'){
          let delta=o[k]-from[k];
          if(/^r[xyz]$/.test(k))delta=Math.atan2(Math.sin(delta),Math.cos(delta));
          o[k]-=delta*(1-e);
        }
      }
      previous={...o};
      o.rx+=rx;o.rz+=rz;
      // Local +z is forwards. The target starts one reach away facing back.
      const [a,n,y]=stAt(paths[w],t,3)||[base,0,0];
      if(!locked || (name==='kjCorkscrew' && w==='A')){
        let other=w==='V'?'A':'V';
        for(const [at,to] of D[w]?.look||[])if(at<=t)other=to;
        const [b,m]=stAt(paths[other],t,3)||[other==='V'?1:0,0];
        const x=(n-m)*H*sign,z=(b-a)*R*sign;
        if(Math.hypot(x,z)>(w==='C'?.2:.25)){
          const d=Math.atan2(x,z)-face;
          face+=Math.atan2(Math.sin(d),Math.cos(d));
        }
      }
      root.push([u,-sign*n*H,Math.max(0,y*H),sign*(a-base)*R,face+ry]);
      for(const k of keys){
        const row=tracks[k]??=[],v=o[k];
        if(k!=='face'&&!Number.isFinite(v))throw Error(name+' '+role+' invalid '+k+' at '+t);
        if(row.length>=2 && row.at(-1)[1]===v && row.at(-2)[1]===v)row.pop();
        row.push([u,v]);
      }
    }
    for(const k of keys)if(tracks[k].every(x=>!x[1]))delete tracks[k];
  }
  // Detach camera and event objects from the originals for editing.
  return JSON.parse(JSON.stringify({...roles.attacker,name,roles,scene:{of:name,R,H}}));
}

