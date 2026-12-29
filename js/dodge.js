/* Not being there. The enemy winds up, you read what is coming, and you answer with the right key on the beat:
   Z jumps over what comes along the ground, X steps out of the way of what is fired at you, C meets a fist with a better one.
   Right key, right time: nothing touches you, and a counter hits back. Wrong key or a little off: a glancing blow. Strong moves come in two or three parts.
   Each move is always the same kind, so what you learn about it stays true. */
const DG={jump:{k:'z',n:'Jump',c:'#ffd83a',i:'▲',say:'It is coming in low. Jump!'},side:{k:'x',n:'Dodge',c:'#5ad8ff',i:'◆',say:'It is aiming at you. Dodge!'},count:{k:'c',n:'Counter',c:'#ff6a5a',i:'●',say:'It is coming in close. Counter!'}},DG_K={z:'jump',x:'side',c:'count'};
function dgKind(m,melee){const h=hashStr('dg'+m.n)%100;if(melee)return h<58?'count':'jump';return{wave:'jump',burst:h<70?'jump':'side',beam:'side',swarm:h<50?'side':'jump',bolt:h<55?'side':'count',slam:h<58?'count':'jump'}[m.d]||'side'}
const dgParts=m=>m.p>=95?3:m.p>=68?2:1;
let defAsk=null;
addEventListener('keydown',e=>{if(!defAsk||e.ctrlKey||e.metaKey||e.altKey)return;let k=e.key.toLowerCase();if(k===' '||k==='enter')k=defAsk.want;if(!(k in DG_K))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)defAsk.hit(k,Math.abs(e.timeStamp-performance.now())<200?e.timeStamp:performance.now())},true);
Object.assign(CLIPS,{
  leapover:(p,o)=>{o.s+=K(p,0,-.3,.1,.34,.4,-.2,.62,-.16,.84,-.3,1,0);o.lA+=K(p,0,0,.16,-1.5,.6,-1.3,.84,0);o.lB+=K(p,0,0,.16,-1.2,.6,-1.5,.84,0);o.aR+=K(p,0,0,.2,-2.4,.7,-1.6,1,0);o.aL+=K(p,0,0,.2,-2.4,.7,-1.6,1,0);o.oR+=K(p,.1,0,.3,.9,1,0);o.oL+=K(p,.1,0,.3,.9,1,0);o.rx+=K(p,0,0,.3,.3,.7,-.12,1,0);o.face=p<.5?'shock':'happy'},
  sidestep:(p,o)=>{o.rz+=K(p,0,0,.14,-.62,.45,-.3,.8,.08,1,0);o.ry+=K(p,0,0,.2,-.8,.6,.3,1,0);o.s+=K(p,0,-.16,.18,.12,.6,-.1,1,0);o.long+=K(p,0,0,.14,.3,.4,0);o.aR+=K(p,0,0,.2,-.9,1,0);o.aL+=K(p,0,0,.2,.8,1,0);o.lA+=K(p,0,0,.16,-.7,.6,0);o.lB+=K(p,0,0,.16,.7,.6,0);o.face=p<.35?'shock':'happy'},
  roll:(p,o)=>{o.rx+=K(p,0,0,.06,.4,.86,6.283)-(p>.86?6.283:0);o.s+=K(p,0,-.3,.2,-.5,.7,-.46,.9,-.2,1,0);o.lA+=K(p,0,0,.14,-1.7,.75,-1.6,1,0);o.lB+=K(p,0,0,.14,-1.7,.75,-1.6,1,0);o.aR+=K(p,0,0,.14,-1.6,.75,-1.5,1,0);o.aL+=K(p,0,0,.14,-1.6,.75,-1.5,1,0);o.hx+=K(p,0,0,.14,.7,.75,.6,1,0);o.y+=hopArc(p,.04,.8,.22);o.face='angry'},
  grab:(p,o)=>{o.aR+=K(p,0,0,.22,-1.7,.7,-1.6,1,0);o.aL+=K(p,0,0,.22,-1.7,.7,-1.6,1,0);o.oR+=K(p,0,0,.2,.8,.5,-.2,1,0);o.oL+=K(p,0,0,.2,.8,.5,-.2,1,0);o.long+=K(p,0,-.1,.24,.4,.7,.1,1,0);o.rx+=K(p,0,0,.24,.42,1,0);o.face='angry'},
  hurl:(p,o)=>{o.ry+=K(p,0,0,.3,-1.2,.55,1.5,1,0);o.aR+=K(p,0,-1.6,.3,-2.6,.55,-.4,1,0);o.aL+=K(p,0,-1.6,.3,-2.6,.55,-.4,1,0);o.rx+=K(p,0,0,.3,-.4,.55,.7,1,0);o.s+=K(p,0,0,.3,.2,.55,-.3,1,0);o.lA+=K(p,0,0,.4,-.8,1,0);o.lB+=K(p,0,0,.4,.6,1,0);o.face='angry'}});
HITP.grab=.24;HITP.hurl=.55;
/* the sign over its head: which of the three. It shows the moment the wind-up starts */
const dgTell={s:null,t0:0};
function dgDrawTell(C){const q=dgTell.s;if(!q||!arena.on)return;const b=body(1),p=project(C,b.x,b.y+topOf(1)*.62+.35,b.z);if(p.w>1)return;const u=clamp01((performance.now()-dgTell.t0)/140),r=(13+Math.sin(performance.now()/70)*1.4)*(1.9-.9*u),x=clamp(p.x,26,lowW-26),y=clamp(p.y,lowH*.31,lowH*.6),D=DG[q];X.save();X.globalAlpha=u;X.translate(Math.round(x),Math.round(y));X.fillStyle='#0b0820';X.strokeStyle=D.c;const shape=k=>{X.beginPath();if(q==='jump'){X.moveTo(0,-k*1.1);X.lineTo(k*1.15,k*.8);X.lineTo(-k*1.15,k*.8)}else if(q==='side'){X.moveTo(0,-k*1.2);X.lineTo(k*1.2,0);X.lineTo(0,k*1.2);X.lineTo(-k*1.2,0)}else X.arc(0,0,k,0,7);X.closePath()};shape(r+3);X.fill();shape(r);X.fillStyle=D.c;X.fill();X.fillStyle='#14082c';X.font='700 17px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='center';X.fillText(D.k.toUpperCase(),0,q==='jump'?9:6);X.restore()}
/* moving the body out of the way, and back */
function dgMove(kind,ms=460){
  const P=arena.pose[0],{n,u}=axes(0),tok=P.dg=(P.dg||0)+1,H=.95+topOf(0)*.55;act(0,kind==='jump'?'leapover':'sidestep',ms*1.08,{at:0});snd(kind==='jump'?'leap':'zip');if(kind==='jump')dustWall(body(0).x,body(0).z,.45,0);
  tween(ms,q=>{if(P.dg!==tok)return;if(kind==='jump')P.y=q<1?Math.sin(Math.pow(q,.6)*PI)*H:0;else{const e=q<.24?1-(1-q/.24)**3:q<.62?1:1-((q-.62)/.38)**2*(3-2*(q-.62)/.38);P.x=n[0]*1.35*e-u[0]*.25*e;P.z=n[1]*1.35*e-u[1]*.25*e}if(q===1){P.x=P.y=P.z=0;if(kind==='jump'){snd('step');dustWall(body(0).x,body(0).z,.35,0)}}},1);if(!isStill.matches)for(const t of[0,70,140])setTimeout(()=>B&&arena.on&&P.dg===tok&&afterImage(0,kind==='jump'?[1,.85,.3]:[.4,.85,1],.32),t);
}
const dgBtns=want=>{const B_={};$('acts').replaceChildren(el('div.beat.dgb',Object.entries(DG).map(([k,D])=>{const b=B_[D.k]=el('button',{style:`--c:${D.c}`,onpointerdown:e=>{e.preventDefault();e.stopPropagation();defAsk&&defAsk.hit(D.k,performance.now())}},el('u'),el('b',D.k.toUpperCase()),el('span',D.n));if(relaxed_()&&k!==want)b.classList.add('off');return b})));cam.beat=1;return B_};
document.head.append(el('style',`.dgb button{min-height:70px!important;font-size:20px!important;border-color:var(--c)!important;background:#1a1436!important;color:#fff!important;display:flex;align-items:center;justify-content:center;gap:10px}.dgb button b{font:400 30px var(--head);color:var(--c)}.dgb button.got{background:var(--c)!important;color:#14082c!important}.dgb button.got b{color:#14082c}.dgb button.bad{background:#5a1420!important}`));
defend=async q=>{
  const m=q.m,melee=isMelee(1,m),want=dgKind(m,melee),D=DG[want],tm=timing(),auto=tm.auto,ez=relaxed_(),win=(ez?235:128),near=(ez?360:225),great=ez?95:52,n=dgParts(m),me=B.b.a(0),foe=B.b.a(1),sm=B.opt.smart||B.opt.boss||B.opt.duel;
  const fast=clamp(eff(foe,'spd')/Math.max(1,eff(me,'spd')),.75,1.35),base={slam:600,beam:640,swarm:640,wave:660,burst:680,bolt:600}[m.d]/(.72+.28*fast)*(ez?1.18:1)*(sm&&n<3&&Math.random()<.26?1.42:1);
  arena.dbOn=0;arena.real=1;dgTell.s=want;dgTell.t0=performance.now();
  /* the wind-up shows you which one */
  cut('hero',1,{dim:.72,tint:tcol(m.t[0])});act(1,melee?(want==='jump'?'tailwhip':'roar'):'charge',melee&&want==='jump'?620:420);cry(foe.c,'angry',{vol:.5});snd('alert');if(!melee){arena.orb={s:1,m,n:3,k:.1};snd('charge',.5)}await wait(ez?380:250);
  const btn=dgBtns(want);line(D.say,1);cut('brace',0,{dim:.78});crew(0,'gasp',600);
  let k=0,clean=0,ripos=0,ko=0;const P=arena.pose[0];
  for(let i=0;i<n&&!ko;i++){
    const gap=i?(melee?360:430)*(ez?1.25:1)*(sm&&Math.random()<.4?1.3:1):base,t0=performance.now(),due=t0+gap;arena.ring={tgt:0,t0,gap,red:want==='count',def:1};
    let shot;if(!i||!melee)shot=assault(1,m,gap,{from:axes(1).l*.3,hold:i<n-1?90:220});else{const R=reachOf(1);shot=(async()=>{const f=arena.mon[1].m.userData.f.torso,set=(STRIKES[f]||STRIKES.biped),cl=set[(i*2+1)%set.length],h=HITP[cl]||.46;await wait(Math.max(0,gap*.32));act(1,cl,gap*.68/h);slide(1,R*.86);await tween(gap*.6,q=>slide(1,R*(.86+.14*q)),1)})()}
    /* one answer to each part; a press far too early is forgiven once, so nobody is punished for a twitch */
    const r=await new Promise(res=>{let over=0,free=1;const end=v=>{if(over)return;over=1;clearTimeout(late);if(defAsk===A)defAsk=null;res(v)},late=setTimeout(()=>end({k:null,d:999}),gap+near+16),A={want:D.k,hit:(key,ts)=>{const d=ts-due;if(d<-near){if(free){free=0;return}if(d<-near*1.7)return}const b=btn[key];if(b){b.classList.add(key===D.k?'got':'bad');setTimeout(()=>b.classList.remove('got','bad'),190)}/* the body moves on the key, not on the verdict */
        if(key===D.k&&d>=-win*1.3&&d<=win*.9||auto){if(want!=='count')dgMove(want,i<n-1?330:460);else act(0,'parry',360)}else if(key!=='c')dgMove(DG_K[key],420);end({k:key,d})}};defAsk=A;
      if(auto)setTimeout(()=>defAsk===A&&A.hit(Math.random()<.86?D.k:'x',due+(Math.random()<.4?10:80)),Math.max(0,gap-40));const u=btn[D.k]&&btn[D.k].querySelector('u');if(u&&u.animate){u.getAnimations().forEach(a=>a.cancel());u.animate([{inset:'-26px',opacity:0},{inset:'-16px',opacity:1,offset:.25},{inset:'3px',opacity:1}],{duration:gap,fill:'forwards'})}});
    const at=ringAt(arena.ring),off=Math.abs(r.d),good=r.k===D.k&&r.d>=-win*1.3&&r.d<=win*.9,pf=good&&off<=great,gl=!good&&r.k!==null&&off<=near;await wait(Math.max(0,due-performance.now()));arena.ring=null;
    if(good){clean++;snap_(at,pf?'#8cf4ff':D.c,pf);callOut(0,pf?'PERFECT':{jump:'JUMPED',side:'DODGED',count:'COUNTER'}[want],pf?'#8cf4ff':D.c);crew(0,'cheer',600);
      if(want==='count'){ripos+=pf?1.35:1;arena.off=i;if(melee){const set=STRIKES[arena.mon[0].m.userData.f.torso]||STRIKES.biped;arena.clipNext=armed(0)?null:set.find(c=>['uppercut','kick','headbutt','overhead'].includes(c))||set[0];jab(0,{...m,t:[typesOf(me.c)[0]]},0,i===n-1,i+1,n);arena.clipNext=null}else{act(0,'parry',420);snd('lock',2);SPK.guard(front(body(0),.6),true);const a=body(0),z=body(1);tween(190,u=>flyShot(m,a,z,u),1).then(()=>B&&(boom(z,m.t[0],.6),act(1,'flinch',300),snd('hit')))}}
      else{snd(pf?'lock':'miss',2);if(pf){arena.slow=.16;arena.lines=.1}}}
    else{const g=gl?.5:1;k+=g/n;if(r.k!==null&&!gl)callOut(0,r.d<0?'EARLY':'LATE','#ff7a8a');else if(gl)callOut(0,r.k!==D.k?'WRONG WAY':'GLANCED','#ffd0a0');if(i<n-1){snd('hit');act(0,'flinch',240);jolt(1,0,{stop:.03,vib:.05,kick:.05,punch:.2,shake:.06});boom(front(body(0),.4),m.t[0],.4)}}
    await shot;
  }
  dgTell.s=null;defAsk=null;arena.orb=null;arena.real=0;noButtons();if(clean===n&&want!=='count'&&n>1)pow(0,'block',true);if(clean===n){if(want==='count'){await wait(120);act(1,'knock',620)}else act(1,melee?'stumble':'startle',700);await wait(170);if(Math.hypot(arena.pose[1].x||0,arena.pose[1].z||0)>.3)backOff(1)}
  return{block:clean===n?2:clean||k<.95?1:0,k:clean===n?0:Math.min(1,k),counter:want==='count'?ripos/n:0,shown:1};
};
{const o=drawZaps;drawZaps=(C,dt)=>{o(C,dt);dgDrawTell(C)}}
