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
/* wound up and holding it: low for a sweep, one fist back for a blow, both hands up for a shot. They tremble harder the longer they wait */
Object.assign(CLIPS,{
  windLow:(p,o,r)=>{const e=K(p,0,0,.16,1),q=Math.sin(r.t*70)*p*.03;o.s+=e*-.4;o.ry+=e*(-1.05-p*.25);o.rx+=e*.3;o.aR+=e*1.1;o.aL+=e*.7;o.oR+=e*.7;o.oL+=e*.7;o.lA+=e*.7;o.lB+=e*-.7;o.tail+=e*-1.3;o.hy+=e*.95;o.x+=q;o.face='angry'},
  windFist:(p,o,r)=>{const e=K(p,0,0,.16,1),q=Math.sin(r.t*70)*p*.03;o.s+=e*-.16;o.ry+=e*(-.95-p*.2);o.rx+=e*-.24;o.z+=e*(-.22-p*.1);o.aR+=e*(1.25+p*.35);o.oR+=e*.35;o.aL+=e*-1.4;o.lA+=e*-.55;o.lB+=e*.6;o.hy+=e*.8;o.jaw+=e*.7;o.x+=q;o.y+=e*.02;o.face='angry'},
  windAim:(p,o,r)=>{const e=K(p,0,0,.16,1),q=Math.sin(r.t*70)*p*.03;o.s+=e*(-.12-p*.12);o.rx+=e*(-.22-p*.12);o.aR+=e*(-2.3-p*.4);o.aL+=e*(-2.3-p*.4);o.oR+=e*.4;o.oL+=e*.4;o.z+=e*-.16;o.wing+=e*.7;o.jaw+=e*.5;o.x+=q;o.face='angry'},
  lowsweep:(p,o)=>{o.s+=K(p,0,-.4,.3,-.46,.62,-.4,1,0);o.ry+=K(p,0,-1.05,.12,-1.2,.44,1.5,.62,5.2,1,6.283);o.rx+=K(p,0,.3,.4,-.18,.7,.1,1,0);o.lA+=K(p,0,.5,.2,.6,.44,-1.7,.62,-1.5,1,0);o.lB+=K(p,0,-.5,.44,.5,1,0);o.long+=K(p,.1,0,.42,.3,.6,0);o.tail+=K(p,0,-1.3,.44,1.7,.8,.4,1,0);o.oR+=K(p,0,.7,.5,1.3,1,0);o.oL+=K(p,0,.7,.5,1.3,1,0);o.face='angry'}});
HITP.grab=.24;HITP.hurl=.55;HITP.lowsweep=.44;
/* both of them from the side and a little behind you, close enough to read a fist. It keeps the gap in frame and closes in as the blow does */
SHOT.read=(s,t)=>{const{a,b,u,n}=axes(s),Q=arena.pose[1-s],ex=b.x+(Q.x||0),ez=b.z+(Q.z||0),L=Math.min(8,Math.hypot(ex-a.x,ez-a.z)),H=Math.max(topOf(0),topOf(1)),gap=Math.max(0,H-topOf(s)-.5),yp=(arena.pose[s].y||0)*.55,asp=lowW/lowH,T=Math.tan(18*PI/180),d=Math.max((L*.92+1.7+H*.6)/(2*T*asp),H*2.75+gap*1.1)*(1-Math.min(.06,t*.05))+yp*.9,c=.42,x=a.x+(ex-a.x)*c,z=a.z+(ez-a.z)*c;return{p:[x+(n[0]*.92-u[0]*.39)*d,.8+H*.35+d*.05+yp,z+(n[1]*.92-u[1]*.39)*d],l:[x,H*.72+.18+airOf(H)*.6-gap*.34+yp,z],f:36}};
const dgWind={jump:'windLow',count:'windFist',side:'windAim'};
/* what the wind-up turns into: a sweep if you were told to jump, a fist if you were told to counter */
function dgStrike(s,kind,i=0){if(kind==='jump')return'lowsweep';if(armed(s))return armOf(s)?ARM_END[armOf(s).fam]||'leapSlash':i%2?'slashUp':'slashDown';const set=STRIKES[arena.mon[s].m.userData.f.torso]||STRIKES.biped,L=['cross','overhead','headbutt','pounce','bite','flap','slam'].filter(c=>set.includes(c));return L[i%L.length]||set[0]}
/* light gathers while it waits, and one hard glint says NOW. From the glint to the hit is always the same beat */
function dgGather(col,ms){tween(ms,q=>{if(!B||isStill.matches)return;const b=body(1),a=Math.random()*6.283,R=1.5-q*.4;arena.glow.add({x:b.x+Math.sin(a)*R,y:b.y+(Math.random()-.4)*1.4,z:b.z+Math.cos(a)*R,vx:-Math.sin(a)*R*3.4,vz:-Math.cos(a)*R*3.4,life:.26,size:.2+q*.16,cell:'spark',col});arena.pose[1].flash=.05+.2*q*(.5+.5*Math.sin(q*40))},1).then(()=>{if(B)arena.pose[1].flash=0})}
function dgGo(col){dgTell.go=performance.now();snd('ding');SPK.put('star',front(mid(1),.5),.9,'gold');arena.punch=Math.max(arena.punch||0,.3)}
/* the sign over its head: which of the three. It shows the moment the wind-up starts */
const dgTell={s:null,t0:0};
function dgDrawTell(C){const q=dgTell.s;if(!q||!arena.on)return;const b=body(1),p=project(C,b.x,b.y+topOf(1)*.62+.35,b.z);if(p.w>1)return;const u=clamp01((performance.now()-dgTell.t0)/140),go=clamp01(1-(performance.now()-(dgTell.go||0))/260),r=(13+Math.sin(performance.now()/70)*1.4)*(1.9-.9*u)*(1+go*.8),x=clamp(p.x+30+(cam.k==='read'?lowW*.05:0),26,lowW-38),y=clamp(p.y+4,lowH*.31,lowH*.6),D=DG[q];X.save();X.globalAlpha=u;X.translate(Math.round(x),Math.round(y));X.fillStyle='#0b0820';X.strokeStyle=D.c;const shape=k=>{X.beginPath();if(q==='jump'){X.moveTo(0,-k*1.1);X.lineTo(k*1.15,k*.8);X.lineTo(-k*1.15,k*.8)}else if(q==='side'){X.moveTo(0,-k*1.2);X.lineTo(k*1.2,0);X.lineTo(0,k*1.2);X.lineTo(-k*1.2,0)}else X.arc(0,0,k,0,7);X.closePath()};shape(r+3);X.fill();shape(r);X.fillStyle=go>.55?'#fff':D.c;X.fill();X.fillStyle='#14082c';X.font='700 17px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='center';X.fillText(D.k.toUpperCase(),0,q==='jump'?9:6);X.restore()}
/* moving the body out of the way, and back */
function dgMove(kind,ms=460){
  const P=arena.pose[0],{n,u}=axes(0),tok=P.dg=(P.dg||0)+1,H=.95+topOf(0)*.55;act(0,kind==='jump'?'leapover':'sidestep',ms*1.08,{at:0});snd(kind==='jump'?'leap':'zip');if(kind==='jump')dustWall(body(0).x,body(0).z,.45,0);
  tween(ms,q=>{if(P.dg!==tok)return;if(kind==='jump')P.y=q<1?Math.sin(Math.pow(q,.6)*PI)*H:0;else{const e=q<.24?1-(1-q/.24)**3:q<.62?1:1-((q-.62)/.38)**2*(3-2*(q-.62)/.38);P.x=n[0]*1.35*e-u[0]*.25*e;P.z=n[1]*1.35*e-u[1]*.25*e}if(q===1){P.x=P.y=P.z=0;if(kind==='jump'){snd('step');dustWall(body(0).x,body(0).z,.35,0)}}},1);if(!isStill.matches)for(const t of[0,70,140])setTimeout(()=>B&&arena.on&&P.dg===tok&&afterImage(0,kind==='jump'?[1,.85,.3]:[.4,.85,1],.32),t);
}
const dgBtns=want=>{const B_={};$('acts').replaceChildren(el('div.beat.dgb',Object.entries(DG).map(([k,D])=>{const b=B_[D.k]=el('button',{style:`--c:${D.c}`,onpointerdown:e=>{e.preventDefault();e.stopPropagation();defAsk&&defAsk.hit(D.k,performance.now())}},el('u'),el('b',D.k.toUpperCase()),el('span',D.n));if(relaxed_()&&k!==want)b.classList.add('off');return b})));cam.beat=1;return B_};
document.head.append(el('style',`.dgb button{min-height:70px!important;font-size:20px!important;border-color:var(--c)!important;background:#1a1436!important;color:#fff!important;display:flex;align-items:center;justify-content:center;gap:10px}.dgb button b{font:400 30px var(--head);color:var(--c)}.dgb button.got{background:var(--c)!important;color:#14082c!important}.dgb button.got b{color:#14082c}.dgb button.bad{background:#5a1420!important}`));
defend=async q=>{
  const m=q.m,melee=isMelee(1,m),want=dgKind(m,melee),D=DG[want],tm=timing(),auto=tm.auto,ez=relaxed_(),win=(ez?240:142),near=(ez?370:250),great=ez?98:58,n=dgParts(m),me=B.b.a(0),foe=B.b.a(1),sm=B.opt.smart||B.opt.boss||B.opt.duel;
  const fast=clamp(eff(foe,'spd')/Math.max(1,eff(me,'spd')),.75,1.35),pace=(ez?1.3:auto?.7:1)/(.8+.2*fast),
    /* hold: how long it stands there wound up. fly: from the glint to the hit */
    hold0=430*pace*(sm&&n<3&&Math.random()<.3?1.5:1),fly0=(melee?385:{beam:380,swarm:430,wave:450,burst:450,bolt:380}[m.d]||400)*pace;
  arena.dbOn=0;arena.real=1;dgTell.s=want;dgTell.t0=performance.now();dgTell.go=0;const wind=(ms,go)=>act(1,isBD(m)?'backup':dgWind[want],ms,{keep:1});if(!melee)slide(1,0);
  /* the wind-up shows you which one */
  cut('hero',1,{dim:.72,tint:tcol(m.t[0])});wind((ez?420:300)+hold0);cry(foe.c,'angry',{vol:.5});snd('alert');if(!melee){arena.orb={s:1,m,n:3,k:.1};snd('charge',.5)}await wait(ez?420:auto?200:300);if(!B)return{block:0,k:1,shown:1};
  const btn=dgBtns(want);line(D.say,1);slide(1,reachOf(1)*(melee?.6:.52));cut('read',0,{dim:.8});crew(0,'gasp',600);
  let k=0,clean=0,ripos=0,ko=0;const P=arena.pose[0];
  for(let i=0;i<n&&!ko;i++){
    /* the second and third parts wind up again, shorter, and still hold it long enough to see */
    const hold=i?(melee?300:320)*pace*(sm&&Math.random()<.35?1.35:1):hold0,fly=i?Math.min(fly0,(melee?345:380)*pace):fly0,gap=hold+fly,t0=performance.now(),due=t0+gap;arena.ring={tgt:0,t0,gap,red:want==='count',def:1};
    if(i){dgTell.t0=t0;wind(hold);if(!melee)arena.orb={s:1,m,n:3,k:.1}}dgGather(tcol(m.t[i%m.t.length]),hold);
    const shot=(async()=>{const R=reachOf(1),st=R*(melee?i?.66:.6:.52);if(i&&melee){const P1=arena.pose[1],h=Math.hypot(P1.x||0,P1.z||0);await tween(hold,q=>slide(1,h+(st-h)*Math.min(1,q*2.2)),1)}else await wait(hold);if(!B)return;dgGo();const ms=Math.max(60,due-performance.now());
      if(!melee)return assault(1,m,ms,{hold:i<n-1?90:220});
      const cl=dgStrike(1,want,i),h=HITP[cl]||.46,at=want==='jump'?.1:.2;act(1,cl,Math.max(320,ms/(h-at)*.92),{at:Math.max(at,h-ms/Math.max(320,ms/(h-at)*.92))});snd('dash');cam.blur=.2;await tween(ms,q=>{const e=q<.25?q*.4:.1+(q-.25)/.75*.9;slide(1,st+(R-st)*e,want==='jump'?0:Math.sin(q*PI)*.18*(1-(i?.5:0)))},1)})();
    /* one answer to each part; a press far too early is forgiven once, so nobody is punished for a twitch */
    const r=await new Promise(res=>{let over=0,free=1;const end=v=>{if(over)return;over=1;clearTimeout(late);if(defAsk===A)defAsk=null;res(v)},late=setTimeout(()=>end({k:null,d:999}),gap+near+16+Math.max(0,t0-performance.now())),A={want:D.k,hit:(key,ts)=>{const d=ts-due;if(d<-near){if(free){free=0;return}if(d<-near*1.7)return}const b=btn[key];if(b){b.classList.add(key===D.k?'got':'bad');setTimeout(()=>b.classList.remove('got','bad'),190)}/* the body moves on the key, not on the verdict */
        if(key===D.k&&d>=-win*1.3&&d<=win*.9||auto){if(want!=='count')dgMove(want,i<n-1?330:460);else act(0,'parry',360)}else if(key!=='c')dgMove(DG_K[key],420);end({k:key,d})}};defAsk=A;
      if(auto)setTimeout(()=>defAsk===A&&A.hit(Math.random()<.86?D.k:'x',due+(Math.random()<.4?10:80)),Math.max(0,gap-40));const u=btn[D.k]&&btn[D.k].querySelector('u');if(u&&u.animate){u.getAnimations().forEach(a=>a.cancel());u.animate([{inset:'-26px',opacity:0},{inset:'-16px',opacity:1,offset:.25},{inset:'3px',opacity:1}],{duration:gap,fill:'forwards'})}});
    const at=ringAt(arena.ring),off=Math.abs(r.d),good=r.k===D.k&&r.d>=-win*1.3&&r.d<=win*.9,pf=good&&off<=great,gl=!good&&r.k!==null&&off<=near;await wait(Math.max(0,due-performance.now()));arena.ring=null;
    if(good){clean++;snap_(at,pf?'#8cf4ff':D.c,pf);callOut(0,pf?'PERFECT':{jump:'JUMPED',side:'DODGED',count:'COUNTER'}[want],pf?'#8cf4ff':D.c);crew(0,'cheer',600);
      if(want==='count'){ripos+=pf?1.35:1;arena.off=i;if(melee){const set=STRIKES[arena.mon[0].m.userData.f.torso]||STRIKES.biped;arena.clipNext=armed(0)?null:set.find(c=>['uppercut','kick','headbutt','overhead'].includes(c))||set[0];jab(0,{...m,t:[typesOf(me.c)[0]]},0,i===n-1,i+1,n);arena.clipNext=null}else{act(0,'parry',420);snd('lock',2);SPK.guard(front(body(0),.6),true);const a=body(0),z=body(1);tween(190,u=>flyShot(m,a,z,u),1).then(()=>B&&(boom(z,m.t[0],.6),act(1,'flinch',300),snd('hit')))}}
      else{snd(pf?'lock':'miss',2);if(pf){arena.slow=.16;arena.lines=.1}}}
    else{const g=gl?.5:1;k+=g/n;if(r.k!==null&&!gl)callOut(0,r.d<0?'EARLY':'LATE','#ff7a8a');else if(gl)callOut(0,r.k!==D.k?'WRONG WAY':'GLANCED','#ffd0a0');if(i<n-1){snd('hit');act(0,'flinch',240);jolt(1,0,{stop:.03,vib:.05,kick:.05,punch:.2,shake:.06});boom(front(body(0),.4),m.t[0],.4)}}
    await shot;
  }
  dgTell.s=null;defAsk=null;arena.orb=null;arena.real=0;noButtons();if(!melee&&clean<n)home(1);if(clean===n&&want!=='count'&&n>1)pow(0,'block',true);if(clean===n){if(want==='count'){await wait(120);act(1,'knock',620)}else act(1,melee?'stumble':'startle',700);await wait(170);if(Math.hypot(arena.pose[1].x||0,arena.pose[1].z||0)>.3)backOff(1)}
  return{block:clean===n?2:clean||k<.95?1:0,k:clean===n?0:Math.min(1,k),counter:want==='count'?ripos/n:0,shown:1};
};
{const o=drawZaps;drawZaps=(C,dt)=>{o(C,dt);dgDrawTell(C)}}
