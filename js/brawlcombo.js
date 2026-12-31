/* Brawl is about keeping them up. Bounces after a string or a throw, EX specials out of a combo or a grab,
   getting your feet back in the air, and weapons that are knocked out of the hand. Prefix bc. Loads after everything that touches Brawl.
   New on a fighter: bcN bounces this string, bcD damage of the last few seconds. The combo break itself is in counterroll.js. */
Object.assign(BW_ATK,{bnc:{u:.13,a:.1,r:.2,rc:1.35,k:.2,kb:.9,up:.1,hv:1,clip:5,bnc:1}});
Object.assign(BW_STYLE,{bnc:['hammer','axe','knee']});BW_NEXT.l3='bnc';
Object.assign(CX_TIPS,{
  bounce:'BOUNCE: light, light, light, light slams them off the floor. A throw does it too. Hit them while they are up.',
  ex:'EX: press Special while a combo is landing, or in the middle of your throw. It takes 25% more of the bar and hits a good deal harder.',
  cbreak:'COMBO BREAK: in the middle of a beating, press Break (Q). It costs half after eight hits.',
  recover:'RECOVER: once a blow has worn off, press Jump, Dash or Guard to land on your feet.',
  wdrop:'A big hit, or a lot of them quickly, knocks the weapon out of the hand. Anybody can pick it up.'});
const BC_EX=25,bcMax=s=>maxHp(B.b.a(s).c);
/* ---------- up again ---------- */
function bcBounce(v,s,vy=6.8,word='BOUNCE!'){
  const o=BW.f[v],f=BW.f[s];if(!o||o.st==='ko'||BW.ko||B.b.a(v).c.hp<=0||(o.bcN||0)>=2)return false;o.bcN=(o.bcN||0)+1;
  const a=Math.atan2(o.x-f.x,o.z-f.z),d=Math.hypot(o.x-f.x,o.z-f.z),up=2*vy/(BW_G*(1+(o.juggle||0)*.11)),to=1.15+bwBig(0)+bwBig(1);
  Object.assign(o,{st:'air',t:0,y:Math.max(o.y,.05),vy,stun:Math.max(.72,up*.95),inv:0,guard:0,buf:null,atk:null,tl:null,spike:0,gotT:1.4,vx:Math.sin(a)*(to-d)/up,vz:Math.cos(a)*(to-d)/up});
  act(v,roleOf(v,o.bcN%2?'tumble':'spun'),950,{at:0,keep:1,st:'air'});fxCrater(o.x,o.z,.5);fxRing({x:o.x,y:.08,z:o.z},2,[1,.85,.35],{flat:1});dustWall(o.x,o.z,1.1,v);snd('boom');snd('launch');if(!isStill.matches)arena.shake=Math.max(arena.shake||0,.2);callOut(v,word,'#ffd84a');if(!s)cxTip('bounce');return true}
{const o=bwLand;bwLand=function(s,a,q={}){
  const v=1-s,d=BW.f[v],r=o(s,a,q);if(!BW)return r;
  /* a stream of bullets is not a stream of freezes */
  if(q.shot&&!a.hv&&BW.stop>.012)BW.stop=.012;
  if(r&&a.bnc&&!BW.cine&&['air','hurt'].includes(d.st)&&d.got>0)bcBounce(v,s,6.4);
  return r}}
/* ---------- the clock: a freeze is a freeze, and slow motion waits until it is over ---------- */
{const o=bwRate;bwRate=dt=>BW.stop>0&&!BW.pause?1:o(dt)}
/* ---------- throws ---------- */
{const o=bwThrow;bwThrow=function(s,v){const got=BW.f[1-s].got||0,r=o(s,v);if(BW&&BW.cine)Object.assign(BW.cine,{bcT:s,bcAt:BW.t,bcGot:got});return r}}
function bcCut(c){/* let go of the throw half way, with everything put back */
  const s=c.bcT,f=BW.f[s],o=BW.f[1-s];if(c.k==='throw'){for(const p of BW.props)p.o.visible=true;BW.cine=null;if(!c.hit)bwHurt(1-s,bwUnit(s)*.3*(s?BW.hard:1))}else stStop0();
  if(!BW)return;BW.cine=null;Object.assign(f,{y:0,vy:0,st:'idle',t:0,atk:null,stun:0});Object.assign(o,{y:Math.max(.5,o.y),vy:2.4,st:'air',t:0,stun:1,inv:0,got:(c.bcGot||0)+2,gotT:1.6});BW.combo[s]=o.got}
/* ---------- EX ---------- */
const bcExMove=(f,slot)=>{const A=B.b.a(f.s),m=A.c.mv[slot]||A.c.mv[0];return m&&m.p&&A.sp>=bwCost(m)+BC_EX?m:null};
{const o=bwSpecial;bwSpecial=function(f,slot){
  const s=f.s,ex=f.bcEx||f.st==='atk'&&f.hit&&BW.f[1-s].got>=2,m=ex&&bcExMove(f,slot),d=BW.f[1-s],got=d.got;f.bcEx=0;
  if(!o(f,slot))return false;const c=BW&&BW.cine;if(!m||!c||c.k!=='sup')return true;
  const A=B.b.a(s);A.sp=Math.max(0,A.sp-BC_EX);arena.pose[s].sp=A.sp;plate(s);Object.assign(c,{ex:1,m0:m,m:{...m,p:Math.round(m.p*1.35)},z:c.z*.8,bcGot:got});f.inv=Math.max(f.inv,.4);if(arena.db)arena.db.ex=1;BW.bcTitle=null;
  stFlash(.7,80,'255,214,90');snd('power');snd('ding');fxRing(stBody(s),2.6,[1,.82,.3],{life:.45});arena.lines=.7;if(!s)cxTip('ex');return true}}
{const o=bwPress;bwPress=function(f,k){
  if(!BW)return;
  const c=BW.cine;
  if(c&&c.bcT===f.s&&(k[0]==='c'||k==='z'||k==='x')){
    const A=B.b.a(f.s),d=BW.f[1-f.s],slot=+k[1],m=A.c.mv[slot]||A.c.mv[0];
    if(BW.t-c.bcAt<.22||d.y>1.5||A.c.hp<=0||B.b.a(d.s).c.hp<=0)return;
    const special=k[0]==='c';
    if(special?(!m?.p||A.sp<bwCost(m)):(!bwTouches(f,d,1.35,1.2)||c.bcGot>=6))return;
    bcCut(c);
    if(!BW||d.st!=='air')return;
    f.buf=null;
    if(special){f.bcEx=!!bcExMove(f,slot);bwSpecial(f,slot)}
    else bwAttack(f,k==='x'?'launch':'l1',1);
    return;
  }
  o(f,k)}}
/* the name, with EX over its first letter. When the second flash comes it slides away */
{const o=dbTitle;dbTitle=function(){
  let q=arena.db,e=0;const T=BW&&BW.bcTitle;if(!q&&T){e=(bpNow()-T.t1)/950;if(e>=1){BW.bcTitle=null;return}q=T}if(!q)return;if(!q.ex)return o();
  X.save();if(e){const u=Math.max(0,(e-.12)/.88);X.translate((q.s?1:-1)*lowW*1.05*u*u,0);arena.db={...q,t0:q.t0-999}}try{o()}finally{if(e)arena.db=null}
  X.font='italic 700 26px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='left';const w=X.measureText(q.n.toUpperCase()).width,u=clamp01((bpNow()-q.t0)/180),x=Math.round(lowW/2-w/2+(e?0:(1-u)*(q.s?90:-90)))-30,y=Math.round(lowH*.7)-24,g=isStill.matches?1:.5+.5*Math.sin((bpNow()-q.t0)/1000*Math.PI*2*1.4-1);
  X.font='italic 900 34px "Chakra Petch","Arial Narrow",sans-serif';X.globalAlpha=u;X.fillStyle='#2a1200';for(const[a,b]of[[-3,0],[3,0],[0,-3],[0,3],[3,3]])X.fillText('EX',x+a,y+b);X.shadowColor='#ffb81f';X.shadowBlur=10+22*g;const G=X.createLinearGradient(0,y-26,0,y+3);G.addColorStop(0,'#fffbe0');G.addColorStop(.5,'#ffd23a');G.addColorStop(1,'#d97a00');X.fillStyle=G;X.globalAlpha=u*(.45+.55*g);X.fillText('EX',x,y);X.fillText('EX',x,y);X.restore()}}
/* ---------- a fighter's frame ---------- */
{const o=bwStep;bwStep=function(f,dt){
  const s=f.s;o(f,dt);if(!BW)return;const A=B.b.a(s),wait=S.timing==='relaxed'?1.6:1;
  if(!f.got&&bwCan(f))f.bcN=0;if(f.bcD>0)f.bcD=Math.max(0,f.bcD-bcMax(s)*.085*dt);
  /* what is left of the fall, quickly */if(f.st==='air'&&f.stun<=0&&f.vy<0&&f.y>.05)f.vy-=BW_G*.9*dt;
  if(f.st==='air'&&f.stun<=0&&f.vy<1&&f.y>.12&&A.c.hp>0){
    const ask=s?Math.random()<dt*(.5+BW.skill*2.2):['jump','dash','roll'].includes(f.buf)||f.in.v;
    if(ask){Object.assign(f,{st:'idle',t:0,buf:null,inv:.28*wait,vy:3.2,jumps:1,got:0,juggle:0,spike:0,bcN:0});BW.combo[1-s]=0;act(s,'flip',360);snd('leap');snd('zip');fxRing({x:f.x,y:f.y+.4,z:f.z},1.4,[.7,.95,1],{life:.25});if(!s)callOut(s,'RECOVER','#8cf4ff')}else if(!s)cxTip('recover')}
  if(!s&&f.got===4)cxTip('cbreak')}}
/* ---------- knocked out of the hand ---------- */
function bcDrop(s){
  const f=BW.f[s],c=B.b.a(s).c,id=c.w,W_=id&&SWORDS[id];if(!W_||!W_.fam||BW.ko||BW.over||f.st==='ko')return false;const mine=f.own===undefined,left=f.uses;
  bwItem(f.x,f.z,'arm');const it=BW.items.at(-1),a=Math.random()*6.283;it.id=id;it.o.children[0].geometry=swordGeo(id);it.bcOwn=mine?s:undefined;it.bcLeft=mine?0:left;it.vy=6.5;it.x=clamp(f.x+Math.sin(a)*1.7,-BWR+1.4,BWR-1.4);it.z=clamp(f.z+Math.cos(a)*1.7,-BWR+1.4,BWR-1.4);it.t=-.35;
  if(mine){f.own=id;f.uses=0;c.w=undefined;bwMon(s);plate(s)}else bwDisarm(s);
  f.bcD=0;f.bcW=BW.t+6;snd('clang');snd('draw');fxGlint({x:it.x,y:1.2,z:it.z},1.6,[1,.9,.5],.4);callOut(s,'WEAPON DROPPED','#ffb04a');bwSay(`${nameOf(c)} loses the ${W_.n}!`);cxTip('wdrop');return true}
function bcCount(s,d){const f=BW.f[s],m=bcMax(s);if(d<=0||f.st==='ko'||B.b.a(s).c.hp<=0)return;f.bcD=(f.bcD||0)+d;if(armOf(s)&&BW.t>=(f.bcW||0)&&(d>=m*.13||f.bcD>=m*.27))bcDrop(s)}
{const o=bwHurt;bwHurt=function(s,n,why='hit'){const d=o(s,n,why);if(d>0&&why==='hit'&&BW&&!BW.cine)bcCount(s,d);return d}}
{const o=bwPick;bwPick=function(f,it){
  if(it.k!=='arm')return o(f,it);const c=B.b.a(f.s).c;if(it.bcOwn===f.s&&f.own===it.id){it.dead=1;bwDrop(it.o);if(f.uses)return void bwDisarm(f.s);f.own=undefined;c.w=it.id;f.uses=0;bwMon(f.s);plate(f.s);snd('draw');snd('up');bwSay(`${nameOf(c)} has the ${SWORDS[it.id].n} back.`);return}
  const r=o(f,it);if(it.dead&&it.bcLeft>0)f.uses=it.bcLeft;return r}}
/* ---------- when a film is over ---------- */
{const o=bwTick;bwTick=function(dt){
  const w=BW,c=w&&w.cine;o(dt);if(!BW||BW!==w)return;
  /* the title leaves when the picture flashes for the second time */
  if(c&&c.k==='sup'&&c.ex&&c.go&&!c.bcOut){c.bcOut=1;w.bcTitle={s:c.s,n:c.m.n,c:tcol(c.m.t[0]),t0:bpNow()-999,t1:bpNow(),ex:1};stFlash(.8,90,'255,226,130')}
  if(c&&c.ex&&c.m!==c.m0&&c.done&&!c.bcX){c.bcX=1;c.m0.x=(c.m0.x||0)+(c.s?0:1);w.bcEx={s:c.s,got:c.bcGot}}
  if(c&&w.cine!==c&&!w.ko&&!w.over){const cut=(s,got,vy,word)=>{const v=1-s,q=w.f[v];if(B.b.a(v).c.hp<=0||q.st==='ko'||q.st==='cine')return;q.bcN=Math.min(q.bcN||0,1);if(bcBounce(v,s,vy,word)){q.got=Math.max(q.got||0,(got||0)+2);w.combo[s]=q.got;w.f[s].inv=Math.min(w.f[s].inv,.12)}};
    if(c.all>0)bcCount(1-c.s,c.all);if(c.bcT!==undefined&&w.f[c.bcT].st!=='cine'&&!w.cine)cut(c.bcT,c.bcGot,6.9,'BOUNCE!');else if(w.bcEx&&!w.cine){cut(w.bcEx.s,w.bcEx.got,7.4,'EX BOUNCE!')}if(!w.cine)w.bcEx=null}
  /* lost and nobody wanted it: it comes back */
  for(const s of[0,1]){const f=w.f[s],a=B.b.a(s);if(f.own!==undefined&&!a.c.w&&!f.uses&&f.st!=='ko'&&!w.items.some(i=>i.bcOwn===s&&!i.dead))bwDisarm(s)}}}
{const o=bwHud;bwHud=function(){o();const k=$('acts').querySelector('.keys');if(k)k.append(' · Q break a combo · C in a combo or throw: EX')}}
