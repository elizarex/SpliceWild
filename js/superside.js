/* Brawl: supers seen from the side, the rush mix-up, partners with three jobs, and what a soul ring does before it clicks. Prefix sz.
   DUEL   a super that touches somebody on their feet, or two supers at once: a row of buttons, both sides answer, every match pushes the middle.
          Who wins only changes the k of the one bwSuper or useMove call that would have happened anyway. Nothing else does damage here.
   RUSH   a rush that lands or is blocked: high, low or throw, three times at most. The guessing itself is rrDeal and rrPick of rushread.js.
   LEAP   cxLeap 'hit' becomes 'launch' or 'shot' by type. Damage, cooldown and dodging stay with cxbAssist.
   RING   szWind and szBeats are called from seal() in arena.js.
   Keys come through bwPress, so changed keys and controllers need nothing. Dash leaves either game at once. Nothing is saved. */
(()=>{
/* one switch each: SZ.use.rush=0 and the old game is back */
const use={duel:1,rush:1,leap:1,ring:1};
const calm=()=>isStill.matches,slow=()=>S.timing==='relaxed',auto=()=>S.timing==='auto';
const KEYS=['z','x','c','jump'],WORD={z:'Z',x:'X',c:'C',jump:'Space'},HUE={z:'#4aa8ff',x:'#ffd23f',c:'#ff6257',jump:'#5fdc7a'};
const lab=k=>gpT(WORD[k],'fight'),leave=()=>gpT('Shift','fight')+'  skip';
const col=s=>tcol(typesOf(B.b.a(s).c)[0]),css=(c,a=1)=>`rgba(${c.map(v=>Math.round(clamp01(v)*255)).join()},${a})`;
const ease=u=>u*u*(3-2*u);
/* ---------- what you read ---------- */
{const st=document.createElement('style');st.textContent=`
#szui{position:fixed;inset:0;z-index:70;pointer-events:none;font-family:"Chakra Petch","Arial Narrow",sans-serif;color:#fff;font-weight:700}
#szui[hidden]{display:none}
#battle.szmix #acts,#battle.szmix #cmd{visibility:hidden}
#szui .bar{position:absolute;left:0;right:0;background:#0b0820;display:flex;align-items:center;justify-content:center;gap:1.1vw}
#szui .top{top:0;height:13vh;flex-direction:column;gap:1vh}#szui .low{bottom:0;height:21vh;border-top:3px solid var(--a)}
#szui .top b{font-size:clamp(18px,3.4vh,34px);font-style:italic;letter-spacing:.06em}
#szui .tug{width:46vw;height:1.7vh;background:var(--b);transform:skewX(-20deg);outline:2px solid #fff;overflow:hidden}
#szui .tug i{display:block;height:100%;background:var(--a);transform-origin:left;border-right:4px solid #fff}
#szui .k{min-width:9.5vh;height:9.5vh;padding:0 1.2vh;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:4.6vh;border:4px solid var(--c);color:var(--c);background:#191333;border-radius:1.6vh;opacity:.55;transform:scale(.8);position:relative}
#szui .k.at{opacity:1;transform:scale(1.18);background:var(--c);color:#0b0820}
#szui .k.at:after{content:"";position:absolute;left:0;right:0;bottom:-2vh;height:.9vh;background:#fff;transform:scaleX(var(--t,1));transform-origin:left}
#szui .k.ok{opacity:1;background:#2b7a55;border-color:#8dffc4;color:#fff}#szui .k.no{opacity:.8;background:#4a1626;border-color:#ff7a8a;color:#ff9aa8}
#szui small{position:absolute;right:2vw;bottom:1.4vh;font-size:clamp(12px,1.9vh,18px);opacity:.8}
#szui .mix{position:absolute;left:50%;bottom:17vh;transform:translateX(-50%);background:#0b0820e8;border-bottom:4px solid var(--a);padding:1.4vh 2vh 2.6vh;text-align:center;border-radius:1vh}
#szui .mix>b{font-size:clamp(16px,2.8vh,28px);font-style:italic}#szui .mix>em{display:block;font-size:clamp(13px,2vh,20px);color:#ffe386;font-style:normal;min-height:1.3em}
#szui .mix .r{display:flex;gap:1.6vh;justify-content:center;margin:.8vh 0}#szui .mix .r div{font-size:clamp(12px,1.9vh,18px)}
#szui .mix .k{height:7vh;min-width:7vh;font-size:3.4vh;transform:none;opacity:1;margin:0 auto .5vh}
#szui .mix .d{opacity:.3}#szui .mix .t{position:absolute;left:0;right:0;bottom:0;height:.8vh;background:#fff;transform-origin:left}
#szui .mix small{position:static;display:block}
#szchip{position:absolute;right:16px;bottom:136px;display:flex;align-items:center;gap:7px;padding:4px 9px;background:#0b0820d9;border-left:4px solid var(--c);color:#fff;font:700 13px "Chakra Petch","Arial Narrow",sans-serif;overflow:hidden;pointer-events:none}
#szchip[hidden],.cine #szchip{display:none}#szchip b{background:var(--c);color:#0b0820;padding:0 6px;border-radius:4px}#szchip i{position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--c);transform-origin:left}#szchip.off{opacity:.6}`;document.head.append(st)}
let ui=null,own=null;
const wipe=()=>{if(ui)ui.remove();if(own)$('battle').classList.remove('cine','szmix');ui=own=null};
const open=(c,hide,...kids)=>{wipe();ui=el('div',{id:'szui','aria-hidden':'true',style:`--a:${css(col(0))};--b:${css(col(1))}`},...kids);document.body.append(ui);own=c;$('battle').classList.add(hide?'cine':'szmix')};
/* ---------- the duel ---------- */
const canDuel=()=>use.duel&&BW&&!B.b.opt.spectate&&!BW.mashOn&&!BW.ko&&!BW.over&&!cxAl;
function duel(s,c,meet){
  const w=BW,f=w.f,sk=slow()?w.skill*.6:w.skill,n=clamp(4+Math.round(sk*2),4,6),keep=f.map(q=>({x:q.x,z:q.z,y:q.y,st:q.st,face:q.face,guard:q.guard,stun:q.stun,vx:q.vx,vz:q.vz,vy:q.vy}));
  const p=f[0],q=f[1];let dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(l<.2){dx=1;dz=0;l=1}
  const D={k:'szd',s,c,meet,t:0,ph:0,i:0,bt:0,n,beat:slow()?1.05:.68-.1*sk,pos:0,show:0,keep,u:[dx/l,dz/l],x:(p.x+q.x)*.25,z:(p.z+q.z)*.25,keys:[],res:[],me:0,foe:0,ai:null,melee:!!c.melee&&(!meet||isMelee(1-s,meet)),
    acc:clamp(.46+sk*.44,.4,.88),cols:[0,1].map(i=>i===s?tcol(c.m.t[0]):meet?tcol(meet.t[0]):col(i))};
  for(let i=0;i<n;i++){let k;do k=r1(KEYS);while(i&&k===D.keys[i-1]&&Math.random()<.7);D.keys.push(k)}
  for(const a of f)Object.assign(a,{st:'cine',t:0,atk:null,tl:null,buf:null,guard:0,vx:0,vy:0,vz:0,dash:0,y:0});
  for(const a of w.props)a.o.visible=false;for(const a of w.items)if(a.o)a.o.visible=false;
  arena.flow=arena.db=arena.rear=null;w.hc=w.slow=null;w.cine=D;w.szT=w.t+12;dim(.34,mixc([.7,.7,1],D.cols[s],.4));snd('power');snd('lock',2);if(!calm())arena.lines=.22;
  open(D,1,el('div.bar.top',el('b',meet?'TWO AT ONCE':s?'HOLD IT BACK':'PUSH IT THROUGH'),el('div.tug',el('i'))),el('div.bar.low',D.keys.map(k=>el('div.k',{style:'--c:'+HUE[k]},lab(k))),el('small',leave())));
  nextBeat(D);place(D);pose(D,.1);return D}
const nextBeat=D=>{D.bt=0;D.me=D.foe=0;D.ai={at:D.beat*(.38+Math.random()*.45),ok:Math.random()<D.acc};D.mine=auto()?{at:D.beat*.5,ok:Math.random()<.72}:null};
const pose=(D,at)=>{for(const i of[0,1])act(i,D.melee?'headbutt':'release',620,{at})};
/* side x answered: right or wrong. The middle moves towards whoever is losing */
function push(D,x,ok){
  if(x?D.foe:D.me)return;x?D.foe=1:D.me=1;const v=ok?.2+(D.bt<D.beat*.45?.05:0):-.15;D.pos=clamp(D.pos+(x===D.s?v:-v),-1,1);act(x,ok?D.melee?'headbutt':'release':'flinch',360);
  if(!x){D.res[D.i]=ok;snd(ok?'beat':'miss',ok?D.i+2:0);if(ok)bwGain(0,1);if(!calm()){arena.punch=ok?.4:.15;arena.shake=ok?.07:.13}}
  if(D.me&&D.foe)D.bt=Math.max(D.bt,D.beat-.09)}
function place(D){
  const f=BW.f,[ux,uz]=D.u,sg=D.s?-1:1,g=D.show*sg/* + is towards the foe on the right */,big=bwBig(0)+bwBig(1);
  D.m=g*(D.melee?1.25:1.55);const h=D.melee?.5+big*.72:2.35+big*.5,k=D.melee?D.m:g*.32;
  f[0].x=D.x+ux*(k-h);f[0].z=D.z+uz*(k-h);f[1].x=D.x+ux*(k+h);f[1].z=D.z+uz*(k+h);f[0].y=f[1].y=0;f[0].face=Math.atan2(ux,uz);f[1].face=f[0].face+PI}
function finish(D,skip){
  D.ph=2;D.ft=skip?.12:0;D.w=D.pos>=0?D.s:1-D.s;D.mul=D.w===D.s?1+.2*D.pos:.3;D.end=(D.w===D.s?1:-1)*1.5;for(const e of ui.querySelectorAll('.k'))e.classList.remove('at');
  const t=ui.querySelector('.top b');if(t)t.textContent=D.w?'IT BREAKS THROUGH':D.s?'TURNED BACK':'THROUGH IT GOES';const move=D.w===D.s?D.c.m:D.meet;act(D.w,D.melee&&move?maStrike(D.w,move,'headbutt'):D.melee?'headbutt':'release',560,move?{motionKind:maPlan(move).kind}:{});act(1-D.w,'stumble',520);snd('gain');if(!calm())arena.lines=.2}
function duelStep(D,dt){
  D.t+=dt;if(D.ph===0){if(D.t>.5)D.ph=1}
  else if(D.ph===1){D.bt+=dt;if(D.mine&&D.bt>=D.mine.at)push(D,0,D.mine.ok);if(D.bt>=D.ai.at)push(D,1,D.ai.ok);
    if(D.bt>=D.beat){push(D,0,false);push(D,1,false);D.i++;if(D.i>=D.n||Math.abs(D.pos)>=1)finish(D);else nextBeat(D)}}
  else{D.ft+=dt;if(D.ft>.46)return settle(D)}
  const to=D.ph===2?D.end:D.pos+(calm()?0:Math.sin(D.t*13)*.03);D.show+=(to-D.show)*(1-Math.exp(-dt*(D.ph===2?11:9)));place(D);
  if(!calm()&&Math.random()<dt*40){const a=Math.random()*6.283,m=centre(D),c=D.cols[Math.random()<.5?0:1];arena.glow.add({x:m.x,y:m.y,z:m.z,vx:Math.sin(a)*2.4,vy:Math.cos(a)*2.4,vz:.4,life:.35,size:.24,cell:'spark',col:c})}
  if(D.i!==D.seen||D.me!==D.sm||D.ph!==D.sp){D.seen=D.i;D.sm=D.me;D.sp=D.ph;[...ui.querySelectorAll('.low .k')].forEach((e,i)=>{e.className='k'+(D.res[i]===true?' ok':D.res[i]===false?' no':i===D.i&&D.ph<2?' at':'')})}
  const at=ui.querySelector('.at');if(at)at.style.setProperty('--t',D.ph?clamp01(1-D.bt/D.beat):1);ui.querySelector('.tug i').style.transform=`scaleX(${clamp(.5+D.show*(D.s?-1:1)*.42,.03,.97)})`}
const centre=D=>({x:D.x+D.u[0]*D.m,y:(mid(0).y+mid(1).y)/2+.1,z:D.z+D.u[1]*D.m});
function back(D){
  wipe();const w=BW;for(const i of[0,1]){Object.assign(w.f[i],D.keep[i],{t:0,buf:null});const R=rigOf(i);if(R)R.stop()}for(const a of w.props)a.o.visible=true;for(const a of w.items)if(a.o)a.o.visible=true;
  w.ca=Math.atan2(-D.u[1],D.u[0]);dim(1);w.cine=null}
/* the one place where a duel ends. scaled() lets the ordinary rules do the sum, with one more factor */
function scaled(k,run){const b=B.b,had=Object.prototype.hasOwnProperty.call(b,'useMove'),u=b.useMove;b.useMove=function(s,m,o={}){return u.call(b,s,m,{...o,k:(o.k||1)*k})};try{run()}finally{if(had)b.useMove=u;else delete b.useMove}}
function settle(D){
  if(D.over)return;D.over=1;const at=centre(D),{s,c,meet,w:win}=D,lose=1-win;back(D);const w=BW,f=w.f;w.szLast={win,k:D.mul,s,meet:!!meet};
  boom(at,(win===s?c.m:meet||{t:typesOf(B.b.a(win).c)}).t[0],1.1);
  if(win===s||meet){
    let q=c;if(win!==s||meet){const m=win===s?c.m:meet;q={k:'sup',s:win,m,t:9,z:0,n:9,go:1,hits:5,d:.7,t0:7.9,miss:false,melee:isMelee(win,m),aim:{x:f[lose].x,z:f[lose].z},y:0,rrSeen:true,szA:1};f[lose].guard=0;f[lose].inv=0}
    if(f[win].st!=='cine')f[win].st='cine';if(f[lose].st==='cine')f[lose].st='hurt';f[lose].inv=0;w.cine=q;
    return scaled(meet&&win!==s?1+.2*Math.abs(D.pos):D.mul,()=>oldSuper(win,q,null))}
  /* held: what gets past the guard, and the one who threw it is off its feet for a moment */
  const m=c.m,v=f[win],a=f[lose];v.st='idle';v.stun=0;scaled(D.mul,()=>[...B.b.useMove(s,m,{free:1,death:1,k:.72*(s?BW.hard:1)*Math.max(.55,Math.pow(.95,v.got))})]);m.x=(m.x||0)+(s?0:1);bwEvents();v.inv=Math.max(v.inv,.35);
  const g=Math.atan2(a.x-v.x,a.z-v.z);Object.assign(a,{st:'air',t:0,stun:.5,guard:0,y:.05,vy:4.4,vx:Math.sin(g)*5,vz:Math.cos(g)*5});act(lose,'knock',900,{at:.04});callOut(win,'TURNED BACK','#8cf4ff');snd('smash');BW.stop=.1;if(!calm()){arena.shake=.22;arena.punch=.9;BW.hc={s:lose,by:win,t:.55,d:.55,side:1,up:0}}bwGain(win,8)}
/* a super that has reached somebody. Everything that would have made it miss is left to the old rule */
const oldSuper=bwSuper;
bwSuper=function(s,c,z){
  const v=BW.f[1-s],far=z&&(Math.hypot(v.x-z.x,v.z-z.z)>1.05+bwBig(1-s)*1.6||v.y>c.y+1.5);
  if(c.szd||c.miss||far||!c.m.p||v.inv>0||v.y>.3||['ko','air','down'].includes(v.st)||BW.t<(BW.szT||0)||!canDuel())return oldSuper(s,c,z);
  c.szd=1;c.done=1;duel(s,c,null)};
/* a super answered with a super */
function meetSuper(x,slot){
  const c=BW.cine,A=B.b.a(x),f=BW.f[x];if(!c||c.k!=='sup'||c.s===x||c.done||c.miss||!c.m.p||c.szd||!canDuel()||!['idle','run','guard'].includes(f.st)||f.y>.05||f.stun>0||A.bk)return false;
  const L=A.c.mv,m=L[slot]&&L[slot].p?L[slot]:L.find(m=>m.p);if(!m||A.sp<bwCost(m))return false;A.sp-=bwCost(m);arena.pose[x].sp=A.sp;plate(x);if(c.melee===undefined)c.melee=isMelee(c.s,c.m);c.szd=1;c.done=1;callOut(x,'ANSWERED','#fff04a');cry(A.c,'angry',{vol:.7});duel(c.s,c,m);return true}
/* ---------- the rush: high, low or throw ---------- */
const MIX=[null,{k:'x',n:'High',a:['cross','overhead'],r:'flinch'},{k:'jump',n:'Low',a:['kick','spinkick'],r:'stumble'},{k:'c',n:'Throw',a:['grab','hurl'],r:'knock'}],MIXK=[.13,.16,.28];
function rush(s){
  const w=BW,f=w.f,q=rrDeal('grab',s);q.pattern=rrDeal('super',s).pattern.slice(0,3);q.span=q.left=9;
  for(const a of f)Object.assign(a,{st:'cine',t:0,atk:null,tl:null,buf:null,guard:0,vx:0,vy:0,vz:0,dash:0,y:0});const a=bwFace(f[s],f[1-s]),c=w.cine={k:'szr',s,q,ph:0,t:0,n:0,span:slow()?1.5:1.05-.22*w.skill,a,x:f[1-s].x,z:f[1-s].z,yaw:0,want:0,low:.9,lw:.9};
  w.hc=w.slow=null;w.szR=w.t+9;for(const p of w.props)if(Math.hypot(p.x-c.x,p.z-c.z)<2.6)p.o.visible=false;
  open(c,0,el('div.mix',el('b'),el('em'),el('div.r',[1,2,3].map(i=>el('div',el('div.k',{style:'--c:'+HUE[MIX[i].k]},lab(MIX[i].k)),MIX[i].n))),el('small',leave()),el('i.t')));snd('lock',1);ask(c);stand(c);return c}
/* what it means to do shows a little. A clever one shows it less, and lies now and then */
function ask(c){c.ph=0;c.t=0;c.pick=0;const i=c.q.index,real=c.q.pattern[i];if(c.s){c.tell=Math.random()<.86-BW.skill*.42?real:1+Math.floor(Math.random()*3)}
  else if(BW.szHab&&Math.random()<BW.skill*.4)c.q.pattern[i]=BW.szHab;
  const m=ui.querySelector('.mix');m.children[0].textContent=(c.s?'READ IT  ':'MIX IT UP  ')+(i+1)+' / 3';m.children[1].textContent=c.s?['','It looks up.','It eyes your feet.','Its hands are open.'][c.tell]:'Pick what it does not expect.';for(const e of m.querySelector('.r').children)e.className='';act(c.s,'stance',900);act(1-c.s,'guard',900)}
function stand(c,k=0){const f=BW.f,o=f[1-c.s],p=f[c.s],r=.66+bwBig(0)+bwBig(1)-k;o.x=c.x;o.z=c.z;p.x=c.x-Math.sin(c.a)*r;p.z=c.z-Math.cos(c.a)*r;p.face=c.a;o.face=c.a+PI;bwWall(o)}
function choose(c,k){
  if(c.ph||c.pick)return;c.pick=k;const q=c.q,real=q.pattern[q.index],same=k===real;
  // Map the current prompt onto its beat in the shared read clock.
  q.left=q.span*(1-(q.index+clamp01(c.t/c.span))/q.pattern.length);
  const gain=rrPick(q,k);if(gain)bwGain(0,gain);
  c.hit=!same;c.does=c.s?real:k;c.ph=1;c.t=0;c.b=0;if(!c.s)BW.szHab=k;
  /* rrPick ends the game at the first miss. Here a wrong guess costs a blow, and the rush goes on */
  if(c.s&&!same&&q.index<q.pattern.length){q.done=false;q.left=q.span}
  const e=ui.querySelector('.r').children;for(let i=0;i<3;i++)e[i].className=i+1===k?'':'d';const m=MIX[c.does];ui.querySelector('em').textContent=c.s?same?'You read it.':m.n+'.':c.hit?'It lands.':'It saw that coming.';
  c.want=c.does===1?.75:c.does===2?-.7:1.5;c.lw=c.does===2?.35:c.does===1?1.25:.8}
function rushStep(c,dt){
  c.t+=dt;const s=c.s,v=1-s,k=1-Math.exp(-dt*9);c.yaw+=(c.want-c.yaw)*k;c.low+=(c.lw-c.low)*k;
  if(!c.ph){if(auto()&&c.t>.4)choose(c,1+Math.floor(Math.random()*3));else if(c.t>=c.span)choose(c,s?c.q.pattern[c.q.index]%3+1:c.q.pattern[c.q.index]);stand(c);if(own===c)ui.querySelector('.t').style.transform=`scaleX(${clamp01(1-c.t/c.span)})`;return}
  if(c.ph===1){const m=MIX[c.does],n=c.t>.2?2:c.t>.04?1:0;stand(c,Math.sin(clamp01(c.t/.4)*PI)*.22);
    if(n>c.b){c.b=n;const at=front(body(v),.4);(m.a[n-1]==='spinkick'?stAct:act)(s,m.a[n-1],250,{at:.3});snd(n>1?'big':'hit');if(n<2){act(v,c.hit?'flinch':'guard',260);if(!c.hit)snd('block')}
      else if(c.hit){c.did=1;bwHurt(v,bwUnit(s)*MIXK[Math.min(2,c.n)]*(s?BW.hard:1)*Math.max(.5,Math.pow(.95,BW.f[v].got)));BW.f[v].got++;BW.f[v].gotT=1.4;BW.combo[s]=BW.f[v].got;arena.pose[v].hf=.8;act(v,m.r,420);boom(at,typesOf(B.b.a(s).c)[0],.75);BW.stop=.06;if(!calm()){arena.shake=.12;arena.punch=.6}c.n++}
      else{act(v,'palm'in(window.ACTS||{})?'palm':'cross',300,{at:.3});bwHurt(s,bwUnit(v)*.18*(v?BW.hard:1));act(s,'stumble',600);callOut(v,'READ','#8cf4ff');snd('clang');boom(front(body(s),.4),typesOf(B.b.a(v).c)[0],.8);if(!s)bwGain(1,8);else bwGain(0,8);BW.stop=.08}}
    if(c.t>.52){if(!c.hit||c.n>2||B.b.a(v).c.hp<=0||B.b.a(s).c.hp<=0)return rushEnd(c);c.want=0;c.lw=.9;ask(c)}}}
function rushEnd(c,skip){
  if(c.over)return;c.over=1;wipe();const w=BW,s=c.s,p=w.f[s],o=w.f[1-s];w.szLast={rush:1,s,n:c.n,hit:c.hit};w.cine=null;for(const a of w.props)a.o.visible=true;for(const a of[p,o])Object.assign(a,{st:'idle',t:0,stun:0,buf:null});
  for(const i of[0,1]){const R=rigOf(i);if(R)R.stop()}
  if(!skip&&c.hit){const g=c.n>2;Object.assign(o,{st:g?'air':'hurt',stun:.35,vy:g?5.6:0,y:g?.06:0,vx:Math.sin(c.a)*4,vz:Math.cos(c.a)*4});act(1-s,g?'knock':'flinch',g?900:300);if(g){callOut(1-s,'WIDE OPEN','#ffd84a');snd('smash')}}
  else if(!skip){Object.assign(p,{st:'hurt',stun:.6,vx:-Math.sin(c.a)*3,vz:-Math.cos(c.a)*3});o.inv=.15;act(s,'stumble',600)}else{o.inv=p.inv=.2;p.vx=-Math.sin(c.a)*4;p.vz=-Math.cos(c.a)*4}}
{const o=bwLand;bwLand=function(s,a,q={}){
  const before=BW.f[1-s].got,r=o(s,a,q);if(!r||!BW||!use.rush||a.n!=='rush'||q.shot||BW.cine||BW.ko||BW.over||BW.mashOn||B.b.opt.spectate||BW.t<(BW.szR||4)||cxAl)return r;
  const p=BW.f[s],v=BW.f[1-s];if((v.got<=before&&!v.guard)||v.y>.4||p.y>.3||['ko','cine','broke','down'].includes(v.st)||v.toBreak||B.b.a(0).c.hp<=0||B.b.a(1).c.hp<=0)return r;rush(s);return r}}
/* ---------- the clock, the keys, the way out ---------- */
{const o=bwCine;bwCine=function(dt){
  const c=BW.cine;if(c.k==='szd')return duelStep(c,dt);if(c.k==='szr')return rushStep(c,dt);
  if(c.k==='sup'&&use.duel&&!B.b.opt.spectate){c.rrSeen=true;/* one matching game for each super, and it is this one */
    if(c.s===0&&c.go&&!c.szA&&!c.done){c.szA=1;if(Math.random()<.12+BW.skill*.35&&BW.t>=(BW.szT||0)){const L=B.b.a(1).c.mv,k=[0,1,2,3].filter(i=>L[i]&&L[i].p&&bwCost(L[i])<=B.b.a(1).sp);if(k.length&&meetSuper(1,r1(k)))return}}}
  return o(dt)}}
{const o=bwPress;bwPress=function(f,k){
  const c=BW&&BW.cine,z=k[0]==='c'?'c':k;if(c&&f===BW.f[0]){
    if(BW.pause||bpPaused())return;
    if(c.k==='szd'){if(k==='dash'){if(c.ph<2)finish(c,1);return}if(c.ph===1&&!c.me&&KEYS.includes(z))push(c,0,z===c.keys[c.i]);return}
    if(c.k==='szr'){if(k==='dash'){if(!c.ph)rushEnd(c,1);return}const i=MIX.findIndex(m=>m&&m.k===z);if(i>0)choose(c,i);return}
    if(z==='c'&&c.k==='sup'&&meetSuper(0,+k[1]||0))return}
  return o(f,k)}}
{const o=bwTick;bwTick=function(dt){const r=o(dt);if(ui){if(!BW||BW.cine!==own||BW.ko)wipe();else{ui.hidden=!!BW.pause;$('battle').classList.toggle(own.k==='szd'?'cine':'szmix',!BW.pause)}}return r}}
{const o=bwEnd;bwEnd=function(...a){wipe();return o(...a)}}
/* ---------- the camera ---------- */
{const o=SHOT.brawl;SHOT.brawl=(...a)=>{
  const c=BW&&BW.cine;if(!c||c.k!=='szd'&&c.k!=='szr')return o(...a);const h=Math.max(topOf(0),topOf(1)),asp=lowW/lowH;cam.roll=0;
  if(c.k==='szd'){const n=[-c.u[1],c.u[0]],half=(c.melee?2.1:3.1)+h*.35,d=Math.max(half/(Math.tan(.314)*asp),(h+.9)/(2*Math.tan(.314)*.62))*(calm()?1:1.14-.14*ease(clamp01(c.t/.5))-(c.ph===2?.12*clamp01(c.ft/.4):0)),x=c.x+c.u[0]*c.m*.35,z=c.z+c.u[1]*c.m*.35,y=h*.5-d*.03;return{p:[x+n[0]*d,y+.25,z+n[1]*d],l:[x,y,z],f:36}}
  const y=calm()?PI/2:PI/2+c.yaw,f=BW.f,x=(f[0].x+f[1].x)/2,z=(f[0].z+f[1].z)/2,r=(c.ph?3.5:4)*Math.max(1,h/1.35),g=c.a+y;return{p:[x+Math.sin(g)*r,Math.max(.25,h*c.low),z+Math.cos(g)*r],l:[x,h*.42,z],f:44}}}
/* ---------- light, drawn over the picture ---------- */
const line2=(P,w,c)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();P.forEach((p,i)=>i?X.lineTo(p.x,p.y):X.moveTo(p.x,p.y));X.stroke()};
function drawDuel(D,C){
  const t=performance.now()/1000,still=calm(),m=centre(D),q=project(C,m.x,m.y,m.z),K=lowH/384;if(q.w>1)return;X.save();X.lineCap='round';
  if(!still)for(let i=0;i<16;i++){const u=((i*.37+t*(1.5+i%3*.5))%1),dir=D.show*(D.s?-1:1)>=0?1:-1,x=(dir>0?u:1-u)*lowW*1.3-lowW*.15,y=lowH*(.15+((i*.618)%1)*.6);X.fillStyle=css(D.cols[dir>0?0:1],.24);X.fillRect(x,y,lowW*.13,(1+i%3)*K)}
  X.globalCompositeOperation='lighter';const grow=ease(clamp01(D.t/.35));
  for(const s of[0,1]){const a=D.melee?null:muzzle(s),c=D.cols[s];if(!a)continue;const p=project(C,a.x,a.y,a.z);if(p.w>1)continue;const e={x:p.x+(q.x-p.x)*grow,y:p.y+(q.y-p.y)*grow},w=(17+(still?0:Math.sin(t*31+s)*3))*K,P=[0,1,2,3,4,5,6].map(i=>({x:p.x+(e.x-p.x)*i/6,y:p.y+(e.y-p.y)*i/6+(still||!i||i===6?0:Math.sin(t*24+i*1.7+s)*2.2*K)}));line2(P,w*1.9,css(c,.22));line2(P,w,css(c,.6));line2(P,w*.42,css(mixc(c,[1,1,.9],.55),.85));X.fillStyle=css(c,.5);X.beginPath();X.arc(p.x,p.y,w*.85,0,6.3);X.fill()}
  const R=(D.melee?20:27)*K*grow*(1+(still?0:Math.sin(t*37)*.12)+(D.ph===2?.7*clamp01(D.ft/.4):0));for(let j=0;j<2;j++){X.fillStyle=css(j?mixc(D.cols[0],[1,1,.85],.6):mixc(D.cols[0],D.cols[1],.5),j?.8:.5);X.beginPath();for(let i=0;i<20;i++){const a=i/20*6.283+(still?0:t*(j?-3:2)),r=R*(j?.55:1)*(i%2?.5:1.25+((i*7)%5)*.12);X.lineTo(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r)}X.fill()}
  X.restore()}
let rib=null;
function drawRibbons(C,dt){
  const H=arena.hoop;if(!rib||!H){rib=null;return}const R=rib,z=R.z,still=calm();R.t+=dt;R.on+=((R.up?1:0)-R.on)*Math.min(1,dt*7);if(R.on<.02)return;const K=lowH/384;X.save();X.lineCap='round';X.globalCompositeOperation='lighter';
  /* round the body and into the ring */
  for(let i=0;i<5;i++){const P=[];for(let j=0;j<=12;j++){const u=j/12,a=i*1.257+u*3.4+(still?0:R.t*(2.4+R.beat*2)),r=(H.r*1.35)*(1-u*.78),y=z.y+(i-2)*.16+(H.y-z.y)*u+Math.sin(u*PI)*.34,p=project(C,z.x+Math.sin(a)*r,y,z.z+Math.cos(a)*r);if(p.w<=1)P.push(p)}if(P.length<3)continue;line2(P,7*K,css(R.c,.17*R.on));line2(P,2.6*K,css(R.c,.62*R.on));line2(P,1*K,css(mixc(R.c,[1,1,.9],.6),.7*R.on))}
  /* and the pull, back to whoever threw it */
  for(let i=0;i<3;i++){const P=[];for(let j=0;j<=10;j++){const u=j/10,p=project(C,H.x+(R.a.x-H.x)*u,H.y+(R.a.y-H.y)*u+Math.sin(u*PI)*(.22*(i-1))+(still?0:Math.sin(u*9-R.t*9+i*2)*.07*Math.sin(u*PI)),H.z+(R.a.z-H.z)*u);if(p.w<=1)P.push(p)}if(P.length>2){line2(P,5*K,css(R.c,.14*R.on));line2(P,1.8*K,css(R.c,.5*R.on))}}
  X.restore()}
{const o=drawZaps;drawZaps=(C,dt)=>{const c=BW&&BW.cine;if(c&&c.k==='szd'&&!c.over)drawDuel(c,C);if(rib)drawRibbons(C,dt);o(C,dt)}}
/* ---------- the ring ---------- */
/* the arm goes back, the ring wakes up in the hand. From here it flies, not from the monster in front */
window.szWind=async(q,H,a,z)=>{
  if(!use.ring)return;  const g=arena.crew&&arena.crew[0],p=g&&g.g?g.g.position:a,c=tcol(typesOf(B.b.a(1).c)[0]),h={x:p.x,y:1.55,z:p.z};rib={c,z,a:{x:p.x,y:1.2,z:p.z},t:0,on:0,up:0,beat:0};snd('charge',0);
  await tween(calm()?180:430,u=>{const e=ease(u);H.x=h.x-Math.sin(e*2)*.12;H.y=h.y+e*.22;H.z=h.z;H.r=.05+e*.3;H.rx=e*e*14;H.ry=e*5;if(!calm()&&Math.random()<.6&&B){const r=Math.random()*6.283;arena.glow.add({x:H.x+Math.sin(r)*.8,y:H.y+Math.cos(r)*.8,z:H.z,vx:-Math.sin(r)*2.2,vy:-Math.cos(r)*2.2,life:.32,size:.2,cell:'spark',col:c})}});
  if(!B||!rib)return;snd('launch');a.x=H.x;a.y=H.y;a.z=H.z;setTimeout(()=>{if(rib)rib.up=1},560)};
/* three heartbeats. Nobody knows yet */
window.szBeats=async(how,z,H)=>{
  if(!B||!use.ring)return;const P=arena.pose[1],s0=P.s,r0=H.r,c=rib?rib.c:[1,.9,.5];let skip=false;const k=e=>{if(['escape','x','shift'].includes(e.key.toLowerCase())&&!e.repeat){skip=true;e.preventDefault();e.stopImmediatePropagation()}};addEventListener('keydown',k,true);
  line('...',0);act(1,'held',1900);
  try{for(let i=0;i<3&&!skip&&B;i++){window.szBeat=i+1;snd('timp');dim(.42-i*.07,c);if(!calm())arena.punch=.3+i*.12;if(rib)rib.beat=i+1;fxRing({x:z.x,y:z.y,z:z.z},1.1+i*.35,c,{life:.4});
    await tween(calm()?260:400+i*50,u=>{if(skip)return;const b=Math.sin(clamp01(u*2.6)*PI);P.s=s0*(1-.07*b);H.r=r0*(1-.13*b);H.y=z.y+Math.sin(u*9)*.02;H.ry+=.05+i*.04;H.th=1+b*.5})}}
  finally{removeEventListener('keydown',k,true);P.s=s0;H.r=r0;H.th=1}
  if(!B)return;if(how==='ok'){snd('lock',2);fxRing({x:z.x,y:z.y,z:z.z},.6,c,{life:.3})}else{if(rib)rib.up=0;boom(front(body(1),.4),typesOf(B.b.a(1).c)[0],1.2);burst(z,typesOf(B.b.a(1).c)[0],calm()?6:22)}};
/* ---------- partners: a launcher, a thrower of things, a shield ---------- */
const FAR=new Set(['Fire','Water','Ice','Electric','Magic','Mental','Cyber','Wind','Dark']);
const jobOf=c=>typesOf(c).some(t=>FAR.has(t))?'shot':'launch';
{const old=cxLeap;cxLeap=function(s,i,kind,onHit){
  if(!BW||!use.leap||kind!=='hit'||!onHit)return old(s,i,kind,onHit);const v=1-s,c=B.b.s[s].team[i].c,job=jobOf(c),t0=typesOf(c)[0],hue=tcol(t0),W=BW,lead=s?.34:0;
  const F=W.f[s],T=W.f[v],l=Math.hypot(T.x-F.x,T.z-F.z)||1,u=[(T.x-F.x)/l,(T.z-F.z)/l],sd=Math.random()<.5?1:-1,n=[-u[1]*sd,u[0]*sd],st={x:F.x-u[0]*4.6+n[0]*1.6,z:F.z-u[1]*4.6+n[1]*1.6},R=cxAllyOn(s,i);
  R.job=job;R.x=st.x;R.z=st.z;R.y=1.6;R.face=Math.atan2(u[0],u[1]);act(2,'dash',420);snd('zip');cry(c,'call',{vol:.55});if(lead){snd('alert');callOut(v,'LOOK OUT!','#ffb04a')}
  const after=()=>{const o=W.f[v],was=o.st;onHit(R);if(BW!==W)return;if(o.st==='air'&&!o.t&&o.vy>4){if(job==='launch'){o.vy=7.6;o.vx*=.35;o.vz*=.35;callOut(v,'LAUNCH','#8cf4ff');dustWall(o.x,o.z,1.1,s)}else{o.vy=3.4;o.vx*=1.9;o.vz*=1.9}}return was};
  let ph=0,from=null,to=null,tl=0;return new Promise(res=>{R.step=(A,dt)=>{
    const t=A.t-lead;if(t<0)return;const o=W.f[v],me=W.f[s];
    if(ph===0){/* in from the edge */if(!to){from={x:A.x,z:A.z};to=job==='launch'?null:{x:me.x+n[0]*1.25-u[0]*.2,z:me.z+n[1]*1.25-u[1]*.2}}const d=.78+bwBig(v)+topOf(2)*.16,g=to||{x:o.x-u[0]*d,z:o.z-u[1]*d},D=job==='launch'?.36:.26,e=clamp01(t/D),q=1-(1-e)**2;A.x=from.x+(g.x-from.x)*q;A.z=from.z+(g.z-from.z)*q;A.y=1.6*(1-e)*(1-e)+Math.sin(e*PI)*.35;A.face=Math.atan2(o.x-A.x,o.z-A.z);if(!calm()&&Math.random()<dt*24)afterImage(2,hue,.28);if(e>=1){ph=1;tl=t;A.y=0;dustWall(A.x,A.z,.6,s);if(job==='launch'){act(2,'uppercut',420,{at:.15});ph=2;after()}else{act(2,'release',520,{at:.4});snd('gain')}}}
    else if(ph===1){/* one shot */const w=t-tl,a={x:A.x+Math.sin(A.face)*.6,y:.4+topOf(2)*.45,z:A.z+Math.cos(A.face)*.6};A.face=Math.atan2(o.x-A.x,o.z-A.z);if(w<.2){arena.glow.add({...a,life:.05,max:.05,size:.2+w*2.4,cell:'orb',col:hue})}else{if(!A.fired){A.fired=1;snd('laser');A.sx=a}const e=clamp01((w-.2)/.24),b=body(v),x=A.sx.x+(b.x-A.sx.x)*e,y=A.sx.y+(b.y-A.sx.y)*e+Math.sin(e*PI)*.25,z=A.sx.z+(b.z-A.sx.z)*e;arena.sol.add({x,y,z,life:.05,max:.05,size:.62,cell:'orb',col:hue});arena.glow.add({x,y,z,life:.22,size:.5,cell:'glow',col:hue});if(e>=1){ph=2;tl=t;fxBurst(b,.7,hue,.2);after()}}}
    else if(ph===2){/* look at me */if(t-tl>.3&&!A.posed){A.posed=1;act(2,'flexing',620)}if(t-tl>.86){ph=3;tl=t;from={x:A.x,z:A.z};act(2,'backflip',420);snd('leap')}}
    else{const e=(t-tl)/.36;A.x=from.x-u[0]*3.8*e+n[0]*1.8*e;A.z=from.z-u[1]*3.8*e+n[1]*1.8*e;A.y=Math.sin(Math.min(1,e*.8)*PI)*2;A.fade=clamp01(e*1.3-.35);if(e>=1){cxAllyOff();res()}}};bpTimer(()=>{if(cxAl===R&&BW!==W)cxAllyOff();res()},4500)})}}
/* who is ready, what for, and when. Ten times a second */
let chip=null,chT=0,chK='';
{const o=bwTick;bwTick=function(dt){const r=o(dt);if((chT-=dt)>0)return r;chT=.1;if(!BW||!B||B.b.opt.spectate||B.b.s[0].team.length<2){if(chip)chip.hidden=true;return r}
  const b=B.b,i=b.cxBench(0);if(!chip||!chip.isConnected){chip=el('div',{id:'szchip','aria-hidden':'true'});$('battle').append(chip);chK=''}chip.hidden=i<0||!!BW.pause;if(i<0)return r;
  const c=b.s[0].team[i].c,cd=Math.max(0,cxbX().ac[0]-BW.t),j=b.cxKind(0,i)==='shield'?'Shield':jobOf(c)==='shot'?'Shot':'Launcher',n=Math.ceil(cd),k=[i,j,n,gpPadOn].join();
  if(k!==chK){chK=k;chip.style.setProperty('--c',css(tcol(typesOf(c)[0])));chip.classList.toggle('off',n>0);chip.replaceChildren(el('b',gpT('F','fight')),el('span',nameOf(c)+'  '+(n?n+' s':j)),el('i'))}chip.lastChild.style.transform=`scaleX(${clamp01(1-cd/15)})`;return r}}
window.SZ={use,camOn:()=>!!(BW&&BW.cine&&(BW.cine.k==='szd'||BW.cine.k==='szr')),duel,rush,meet:meetSuper,ui:()=>ui,job:jobOf,lab};
})();
