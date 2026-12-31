// Last Brawl layer. Attack objects belong to bwAttack, one object per swing.
const Fightcraft=(()=>{
  const states=new WeakMap(),poses=new WeakMap(),misses=new WeakSet();
  const keys={b:'duck',n:'weave',m:'counter'};
  const clip=(name,tracks)=>axCompile({v:1,name,len:300,tracks:Object.fromEntries(
    Object.entries(tracks).map(([k,row])=>[k,row.map((v,i)=>[i/(row.length-1),v,'smooth'])]))});
  const clips={
    duck:clip('Reed fold',{s:[0,-.32,-.36,-.22,0],rx:[0,.48,.53,.2,0],hx:[0,-.35,0],lA:[0,.52,0],lB:[0,.36,0],aL:[0,-.55,0]}),
    weave:clip('Pendulum step',{x:[0,.28,.36,.15,0],rz:[0,-.39,-.23,.08,0],ry:[0,.41,0],s:[0,-.16,-.22,0],aR:[0,-.65,0]}),
    block:clip('Crossbar catch',{s:[0,-.13,0],rx:[0,-.18,0],aL:[-.38,-.64,0],aR:[-.52,-.7,0],eR:[0,.42,0],ry:[0,.22,0]}),
    counter:clip('Corkscrew return',{ry:[0,-.42,.48,.26,0],z:[0,-.06,.24,.13,0],rx:[0,.27,0],aR:[0,-.62,-1.5,-.8,0],eR:[0,.65,-.34,0],aL:[0,-.72,0]})
  };
  function pose(f,k,len,mirror=!!f.s){
    const r=rigOf(f.s);
    if(r)poses.set(r,{w:BW,f,k,len,start:BW.t,mirror});
  }
  const apply=Rig.prototype.apply;
  Rig.prototype.apply=function(p){
    const h=poses.get(this);
    if(h&&BW&&h.w===BW&&!BW.cine&&!isStill.matches&&BW.f[h.f.s]===h.f){
      const u=(BW.t-h.start)/h.len;
      if(u>=0&&u<1&&bwCan(h.f))axSample(clips[h.k],u,p,h);
    }
    return apply.apply(this,arguments);
  };
  function state(f){
    let h=states.get(f);
    if(!h||h.input!==f.in){
      h={input:f.in,ready:0,left:0};
      states.set(f,h);
    }
    return h;
  }
  const live=()=>BW&&mode==='battle'&&!BW.pause&&!bpPaused()&&!BW.over&&!BW.busy&&!BW.ko&&
    !BW.cine&&!BW.mashOn&&!(BW.wait>0)&&!B.b.over&&BW.f.every(f=>B.b.a(f.s).c.hp>0);
  const grounded=f=>f.y<=.02&&f.inv<=0&&!f.toBreak&&!(f.bkT>0)&&!B.b.a(f.s).bk&&!f.crLock;
  const combo=f=>grounded(f)&&f.got>=2&&f.gotT>0&&BW.combo[1-f.s]>=2&&
    (f.st==='hurt'||f.st==='idle')&&!f.guard&&!f.in.v&&B.b.a(f.s).sp>=15;
  function press(f,k,side=1){
    if(!live()||!f||BW.f[f.s]!==f||!grounded(f)||state(f).ready>0)return false;
    const h=state(f),relaxed=S.timing==='relaxed';
    if(k==='counter'){
      if(!combo(f))return false;
      h.left=relaxed?.2:.14;
      h.ready=1.6;
    }else{
      if(!['duck','weave'].includes(k)||!bwCan(f)||f.guard||f.in.v||f.stun>0||f.dash>0||f.buf)return false;
      h.left=relaxed?.25:.19;
      h.ready=.55;
      f.st='idle';f.stun=h.left+.1;f.vx=f.vz=0;
      f.crWindow=0;f.gp=9;
      pose(f,k,f.stun,side<0?!f.s:!!f.s);
      snd('zip');
    }
    h.kind=k;
    return true;
  }
  addEventListener('keydown',e=>{
    const k=keys[e.key.toLowerCase()];
    if(!k||e.ctrlKey||e.altKey||e.metaKey||!live()||!$('sheet').hidden)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)press(BW.f[0],k);
  },true);
  const step=bwStep;
  bwStep=function(f,dt){
    const h=state(f);
    h.ready=Math.max(0,h.ready-dt);h.left=Math.max(0,h.left-dt);
    if(!f.s&&typeof PZ!=='undefined'&&PZ.ctx==='fight'&&!PZ.teach&&!PZ.ear){
      const [,,x,y]=PZ.ax,m=Math.max(Math.abs(x),Math.abs(y));
      if(m<.35)h.held=false;
      if(m>.7&&!h.held){
        h.held=true;
        press(f,Math.abs(x)>Math.abs(y)?'weave':y>0?'duck':'counter',x);
      }
    }
    return step.apply(this,arguments);
  };
  const lane=a=>a.lane||(/^(l1|l3|h)$/.test(a.n)?'high':/^(rush|l2)$/.test(a.n)?'straight':'low');
  function interrupt(f,d){
    bwGain(d.s,-15);
    Object.assign(d,{st:'idle',stun:0,t:0,vx:0,vz:0,got:0,gotT:0,juggle:0,buf:null,trChain:null,crLock:.45});
    BW.combo[f.s]=0;
    Object.assign(f,{st:'hurt',t:0,stun:.32,atk:null,buf:null,hit:0,vx:0,vz:0,trChain:null,dash:0});
    f.ai.plan.length=0;
    act(f.s,'flinch',320);act(d.s,'parry',250);
    pose(d,'counter',.32);
    BW.stop=.055;snd('clang');callOut(d.s,'COUNTER','#ffdf72');
  }
  const land=bwLand;
  bwLand=function(s,a,q={}){
    const f=BW.f[s],d=BW.f[1-s],h=states.get(d);
    if(!q.shot&&misses.has(a))return false;
    if(h?.left>0&&h.input===d.in&&live()&&grounded(d)&&!q.shot&&!a.big&&!a.air&&
       f.st==='atk'&&f.atk===a&&f.y<=.02&&!f.hit&&Math.cos(d.face-bwFace(d,f))>.1&&
       !(cxAl?.tfHelper&&cxAl.s===d.s)){
      if(h.kind==='counter'&&combo(d)){
        h.left=0;interrupt(f,d);return true;
      }
      if(d.st==='idle'&&!d.guard&&!d.in.v&&
         (h.kind==='duck'&&lane(a)==='high'||h.kind==='weave'&&lane(a)==='straight')){
        // A whiff cannot unlock hit-confirm cancels or hit again on the next frame.
        misses.add(a);h.left=0;d.stun=Math.min(d.stun,.045);
        callOut(d.s,h.kind.toUpperCase(),'#94ffdc');return false;
      }
    }
    const ok=land.apply(this,arguments);
    if(ok&&h)h.left=0;
    return ok;
  };
  const parried=bwParried;
  bwParried=function(v){
    const result=parried.apply(this,arguments);
    if(BW)pose(BW.f[v],'block',.2);
    return result;
  };
  const draw=bwOver;
  bwOver=function(dt){
    draw(dt);
    if(!live())return;
    const f=BW.f[0],h=state(f),pad=typeof gpPadOn!=='undefined'&&gpPadOn;
    const tip=h.left>0?h.kind.toUpperCase():combo(f)&&!h.ready?
      (pad?'RS ↑':'M')+' COUNTER · 15 SUPER':h.ready?'':bwCan(f)?
      (pad?'RS ↓ DUCK · ↔ WEAVE':'B DUCK · N WEAVE'):'';
    if(window.htTip){htTip(tip);return}
    if(!tip)return;
    X.save();X.textAlign='center';X.font='bold 11px "Chakra Petch",sans-serif';
    X.lineWidth=3;X.strokeStyle='#110d22';X.fillStyle='#aaf7ec';
    X.strokeText(tip,lowW/2,lowH*.20);X.fillText(tip,lowW/2,lowH*.20);X.restore();
  };
  return Object.freeze({press,lane});
})();
