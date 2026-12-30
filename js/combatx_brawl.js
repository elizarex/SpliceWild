/* More to a fight, second half: Brawl. Same names, real time. Everything is asked for through bwPress or f.in, so the computer plays by the same rules.
   New states of a fighter: 'broke' on one knee, 'chg' charging a heavy, 'wrun' along the wall, 'taunt', 'swing' round a pole.
   Per fight: BW.x={ac:[..] when each may call a friend, duo:[..], rev:[..], bkI:[..] nobody is broken twice in a row}. */
const CXB_FOLLOW=.62;
Object.assign(BW_ATK,{charge:{u:.09,a:.12,r:.42,rc:1.5,k:.4,kb:8,up:6,hv:1,clip:3,cx:1},wallk:{u:.05,a:.34,r:.2,rc:1.3,k:.34,kb:6.5,up:3.4,hv:1,air:1,clip:6}});
Object.assign(BW_STYLE,{charge:['palm','axe','spinkick'],wallk:['fly','fly']});
BW_TELL.charge=.74;BW_TC.charge='#ff4ad8';BW_TELL.wallk=.16;BW_TC.wallk='#ff4a3a';
const cxbX=()=>BW.x=BW.x||{ac:[3,B?.b.tf?3:9],duo:[0,0],rev:[0,0],bkI:[0,0],pop:[0,0],shy:0};
const cxbA=s=>B.b.a(s),cxbLow=s=>cxbA(s).c.hp<=maxHp(cxbA(s).c)*.3;
/* ---------- guts, flow, broken ---------- */
function cxbGuts(v,n){const x=cxbX(),A=cxbA(v),f=BW.f[v];if(A.bk||A.c.hp<=0||BW.t<x.bkI[v]||f.st==='ko')return;if(cxbIn(v)==='ice')n*=1.35;A.gt=clamp((A.gt||0)+n,0,100);f.gtT=1.7;if(A.gt>=100)f.toBreak=1}
function cxbFlow(s,d){const A=cxbA(s),o=A.fl||0;A.fl=clamp(o+d,0,3);BW.f[s].flT=9;if(A.fl>o){callOut(s,'FLOW '+['','I','II','III'][A.fl],'#ffd84a');snd('beat',2+A.fl*2);if(!s)cxTip('flow')}}
function cxbBreak(v,word='BROKEN'){
  const f=BW.f[v],A=cxbA(v),x=cxbX();if(A.bk||f.st==='ko'||A.c.hp<=0)return;f.toBreak=0;A.gt=0;f.gg=0;A.bk=1;f.bkT=v?2.1:S.timing==='relaxed'?1.3:1.9;f.st=f.y>.05?'air':'broke';f.stun=0;f.t=0;f.atk=null;f.tl=null;f.guard=0;f.buf=null;f.dash=0;f.inv=0;cxbKneel(f);
  cxCrack(v,1.1);snd('snap');snd('smash');const p=stBody(v);fxRing(p,3,[.7,.95,1]);fxShards(p,[Math.sin(f.face+PI),Math.cos(f.face+PI)],22,{col:[.7,.95,1]});stFlash(.5,60);callOut(v,word,'#9ff0ff');BW.slow={t:.3,r:.3};BW.stop=.08;cry(A.c,'hurt',{vol:.7});plate(v);if(v)cxTip('guts');else cxTip('guts')}
const cxbKneel=f=>act(f.s,cxKnee(f.s),30000,{keep:1});
function cxbUp(v,quiet){const f=BW.f[v],A=cxbA(v);A.bk=0;f.bkT=0;cxbX().bkI[v]=BW.t+5;if(f.st==='broke'){f.st='idle';f.t=0;if(!quiet){act(v,'hop',300);f.inv=Math.max(f.inv,.3)}}plate(v)}
/* what a broken one is good for */
function cxbFollow(s){
  const f=BW.f[s],v=1-s,o=BW.f[v];if(BW.cine||!cxbA(v).bk||o.st!=='broke'||!bwCan(f)||f.y>.3)return false;const id=stPick('clashwin',s);if(!id)return false;f.buf=null;callOut(s,'FOLLOW-UP!','#ffd84a');snd('dash');for(let i=0;i<3;i++)afterImage(s,[1,.85,.3],.3,[-(o.x-f.x)*.2*i,0,-(o.z-f.z)*.2*i]);
  return bwFilm(id,s,{m:{n:'Follow-up',p:55,t:[typesOf(cxbA(s).c)[0]]},dmg:()=>B.b.hurt(v,bwUnit(s)*CXB_FOLLOW*(s?BW.hard:1),'hit'),end:()=>{if(BW){cxbUp(v,1);bwGain(s,8)}}})}
function cxbDuoOk(s){const x=cxbX();if(x.duo[s]||!cxbA(1-s).bk||BW.f[1-s].st!=='broke'||BW.cine||!bwCan(BW.f[s])||BW.f[s].y>.3)return -1;const d=B.b.s[s].duo;B.b.s[s].duo=0;const i=B.b.cxDuo(s);B.b.s[s].duo=d;return i}
function cxbDuo(s){
  const i=cxbDuoOk(s);if(i<0)return false;const v=1-s,id=cxDuoPick(s),al=B.b.s[s].team[i];cxbX().duo[s]=1;cxAllyOn(s,i);if(!s)cxTip('duo');callOut(s,STUNTS[id].name,'#ffd84a');snd('power');snd('lock',2);cry(al.c,'angry',{vol:.6});
  return bwFilm(id,s,{m:{n:'Together',p:80,t:[typesOf(cxbA(s).c)[0],typesOf(al.c)[0]]},dmg:()=>B.b.hurt(v,B.b.cxDuoDmg(s,i)*.92*(s?BW.hard:1),'hit'),end:()=>{cxAllyOff();if(BW)cxbUp(v,1)}})}
/* ---------- somebody from the bench ---------- */
function cxbAssist(s,slot,choice){
  const x=cxbX(),b=B.b,f=BW.f[s],v=1-s;if(BW.cine||BW.over||BW.ko||BW.busy||BW.wait>0||cxAl)return false;const i=slot??b.cxBench(s);if(i<0){if(!s)bwSay('Nobody left on the bench.');return false}if(x.ac[s]>BW.t){if(!s){snd('miss');bwSay(`${nameOf(b.s[s].team[i].c)} needs ${Math.ceil(x.ac[s]-BW.t)} more seconds.`)}return false}
  x.ac[s]=BW.t+15;const al=b.s[s].team[i],kind=choice||b.cxKind(s,i);if(!b.tf||f.st==='idle')act(s,'point',420);if(!s)cxTip('assist');
  cxLeap(s,i,kind,()=>{if(!BW||BW.over)return;if(kind==='shield'){const A=cxbA(s);A.shield=Math.max(A.shield,Math.round(maxHp(A.c)*.12));arena.pose[s].sh=A.shield;plate(s);callOut(s,'COVERED','#8cf4ff');return}
    const o=BW.f[v],D=cxbA(v);if(o.st==='ko'||o.st==='cine')return;if(o.inv>0||o.st==='roll'){callOut(v,'DODGED','#8cf4ff');snd('zip');return}const t=typesOf(al.c)[0],p=stBody(v);if(kind==='throw'&&o.y>.1){callOut(v,'MISSED','#8cf4ff');return}
    if(o.guard&&kind!=='throw'){cxbGuard(v,42);bwParried(v,s,true,p);return}
    bwHurt(v,b.raw(al,D,{n:'Assist',p:52,t:[t],fx:[],d:'slam',acc:100,c:0}).d*.4*(s?BW.hard:1));o.st='air';o.t=0;o.atk=null;o.tl=null;o.stun=.4;o.vy=kind==='throw'?7:5.4;const a=Math.atan2(o.x-f.x,o.z-f.z),push=kind==='throw'?-6:2.4;o.vx=Math.sin(a)*push;o.vz=Math.cos(a)*push;o.got+=2;o.gotT=1.1;act(v,roleOf(v,'launched'),900,{st:'air',keep:1});snd('big');fxBurst(p,.95,tcol(t),.22);fxShards(p,[Math.sin(a),Math.cos(a)],18,{col:tcol(t)});BW.stop=.07;arena.shake=isStill.matches?0:.16;cxbGuts(v,18)});return true}
/* ---------- guard has an end ---------- */
function cxbGuard(v,n){const f=BW.f[v],w=armOf(v);f.gg=clamp((f.gg||0)+n*(w&&w.fam==='shield'?.6:1),0,100);f.ggT=.7;if(f.gg>55&&!v)cxTip('ggauge');if(f.gg>=100){f.gg=0;snd('snap');cxbBreak(v,'GUARD CRUSHED')}}
/* ---------- a blow lands: what it does to everything else ---------- */
{const o=bwLand;bwLand=function(s,a,q={}){
  const v=1-s,d=BW.f[v],f=BW.f[s],A=cxbA(s),D=cxbA(v),dx=d.x-f.x,dz=d.z-f.z,facing=Math.cos(d.face-Math.atan2(-dx,-dz))>.1,g=d.guard&&facing&&d.y<.1&&!(d.gp<bwCatch()&&!q.shot),taunt=d.st==='taunt',h0=D.c.hp,dodging=d.inv>0&&(d.st==='roll'||d.dash>0);
  if(g&&a.big&&D.c.hp>0&&d.st!=='cine'){f.hit=1;cxbBreak(v,'GUARD CRUSHED');bwHurt(v,bwUnit(s)*.1);BW.stop=.1;return true}
  const r=o(s,a,q);if(!BW)return r;
  if(!r){if(dodging&&!d.nf){d.nf=1;if(BW.t-(d.nfT||-9)>1.2){d.nfT=BW.t;cxbFlow(v,1)}}return r}if(BW.cine||d.st==='cine'){return r}
  if(g){cxbGuard(v,q.shot?9:a.hv?30:13);return r}
  const x=effectiveness([typesOf(A.c)[0]],typesOf(D.c));cxbGuts(v,(q.shot?4:a.hv?12:5.5)*(x>1.2?1.4:1)*(taunt?1.6:1)*(d.got>6?.5:1));if(taunt){callOut(v,'SERVES YOU RIGHT','#ff7a5a');BW.tnT=BW.t}
  if((A.fl||0)<3&&d.got===6)cxbFlow(s,1);if((D.fl||0)>0&&(a.hv||d.got===4))cxbFlow(v,-1);
  /* what the ground does with it */
  const k=cxbIn(v);if(k==='wet'&&a.hv&&typesOf(A.c).some(t=>['Electric','Cyber'].includes(t))&&!D.status&&D.c.hp>0&&Math.random()<.3){B.b.setStatus(v,'shock');bwEvents();const p=stBody(v);zap({x:p.x-1,y:.1,z:p.z},{x:p.x+1,y:.1,z:p.z},'#ffe45a',{life:.2})}
  return r}}
{const o=bwHold;bwHold=function(s,heavy){cxbFlow(s,1);const v=1-s;const r=o(s,heavy);cxbGuts(v,24);return r}}
{const o=bwThrow;bwThrow=function(s,v){const r=o(s,v);cxbGuts(1-s,12);return r}}
/* specials leave something behind */
{const o=bwSuper;bwSuper=function(s,c,z){const D=cxbA(1-s),h=D.c.hp,m=c.m;o(s,c,z);if(!BW||!m||!m.p)return;const hit=D.c.hp<h||BW.cine&&BW.cine.k==='film';BW.gzq={t:m.t.slice(),v:1-s};if(hit)cxbGuts(1-s,14+m.p*.12)}}
/* ---------- the ground, in places ---------- */
const cxbIn=s=>{const f=BW.f[s];if(f.y>.18)return null;for(let i=cxPatches.length-1;i>=0;i--){const p=cxPatches[i];if(p.t>0&&Math.hypot(p.x-f.x,p.z-f.z)<p.r*.9)return p.k}return null};
function cxbLay(k,x,z,r=1.9,t=10){if(k==='wind'){BW.wind=8;const a=Math.random()*6.283;BW.wd=[Math.sin(a),Math.cos(a)];bwSay('The wind gets up. Shots will drift.');snd('whirl');return}if(k==='fog'){BW.fog=8;bwSay('Fog. Good luck.');return}
  const on=cxPatches.filter(p=>p.t>0);if(on.length>3)on[0].t=0;const L=Math.hypot(x,z);if(L>BWR-1){x*=(BWR-1)/L;z*=(BWR-1)/L}cxPatch(k,x,z,r,t);dustWall(x,z,1,0);snd({wet:'bubble',fire:'burp',ice:'chime',mud:'thud',slime:'blat'}[k]||'thud');cxTip('ground')}
function cxbFall(types,x,z){for(const t of types){const p=cxPatches.find(p=>p.t>0&&Math.hypot(p.x-x,p.z-z)<p.r+1),r=cxMix(p&&p.k,t);if(!r)continue;if(r[0]==='live'){for(const s of[0,1])if(cxbIn(s)==='wet'&&!cxbA(s).status&&Math.random()<.7){B.b.setStatus(s,'shock');bwEvents()}for(let i=0;i<5;i++){const a=Math.random()*6.283;zap({x:p.x,y:.15,z:p.z},{x:p.x+Math.sin(a)*p.r,y:.15,z:p.z+Math.cos(a)*p.r},'#ffe45a',{life:.25})}snd('zip');bwSay('The puddle carries it!');return}
    if(p){if(p.k===r[0]){p.t=Math.max(p.t,8);p.r=Math.min(2.9,p.r+.5);if(r[1])bwSay(r[1]);return}p.t=0}cxbLay(r[0],x,z);if(r[1])bwSay(r[1]);return}}
/* ---------- the furniture ---------- */
{const o=bwPropMesh;bwPropMesh=function(k){
  if(!['stack','lamp','pole'].includes(k))return o(k);const g=new Geo();g.at(0,0,0);
  if(k==='stack'){for(const[x,y,z,s,c]of[[-.42,0,0,.4,0],[.42,0,.06,.4,1],[0,.78,.02,.38,2]]){g.box(x-s,y,z-s,x+s,y+s*1.9,z+s,'board',[[.86,.62,.36],[.74,.5,.28],[.92,.68,.4]][c],{back:1});for(const q of[0,s*1.65])g.box(x-s-.03,y+q,z-s-.03,x+s+.03,y+q+.1,z+s+.03,'board',[.58,.36,.2],{back:1})}}
  if(k==='lamp'){g.limb([0,0,0],[0,.24,0],.26,.17,'metal',[.36,.38,.44],{n:8});g.limb([0,.2,0],[0,2.7,0],.075,.06,'metal',[.42,.44,.52],{n:7});g.limb([0,2.62,0],[.42,2.86,0],.05,.04,'metal',[.42,.44,.52],{n:5});g.ellipsoid(.5,2.78,0,.24,.15,.2,'white',[1.5,1.3,.7],{seg:8,ring:5,s:-1})}
  if(k==='pole'){g.limb([0,0,0],[0,.16,0],.3,.24,'metal',[.5,.3,.3],{n:9});g.limb([0,.1,0],[0,2.5,0],.085,.085,'metal',[.86,.84,.8],{n:8});for(const y of[.5,1.1,1.7,2.3])g.limb([0,y,0],[0,y+.2,0],.092,.092,'metal',[.86,.2,.24],{n:8});g.ellipsoid(0,2.58,0,.15,.15,.15,'gold',[1,.8,.35],{seg:8,ring:6})}
  const m=new THREE.Mesh(g.build(),plainMat),G=new THREE.Group();m.rotation.order='YXZ';G.add(m,shadowMesh(k==='stack'?1:.45));return G}}
{const o=bwScatter;bwScatter=function(n){if(n!==6)return o(n);cxbX();const a0=Math.random()*6.283;['lamp','pole','stack'].forEach((k,i)=>{for(let q=0;q<14;q++){const a=a0+i*2.09+(Math.random()-.5)*.9,r=k==='pole'?3.7:4.5,x=Math.sin(a)*r,z=Math.cos(a)*r;if(!bwFree(x,z,1.5))continue;bwProp(x,z,0,k);const p=BW.props[BW.props.length-1];p.o.rotation.y=k==='lamp'?Math.atan2(-x,-z)-PI/2:p.o.rotation.y;p.fix=k!=='stack';if(k==='pole')p.hp=1e9;break}});o(4)}}
/* over it goes, onto whoever is standing there */
{const o=bwBreak;bwBreak=function(p){
  if(!BW||p.k==='pole')return p.k==='pole'&&BW?void(p.hp=1e9):o(p);
  if(p.k==='lamp'&&!p.fd){p.fd=1;p.ft=0;p.hp=1e9;const by=p.by??0,t=BW.f[1-by],a=Math.atan2(t.x-p.x,t.z-p.z);p.fa=a;p.o.rotation.y=0;p.o.children[0].rotation.set(0,a,0);snd('creak');snd('clang');bwSay('Timber!');return}
  if(p.k==='stack'){for(const s of[0,1]){const f=BW.f[s];if(f.st==='air'&&Math.hypot(f.x-p.x,f.z-p.z)<1.7&&f.y<2){callOut(s,'THROUGH THE CRATES','#ffd84a');bwHurt(s,bwUnit(1-s)*.2*(s?1:BW.hard));cxbGuts(s,18);snd('smash');BW.slow={t:.25,r:.35};arena.shake=isStill.matches?0:.25}}o(p);if(BW.items.length<4)bwItem(p.x+.4,p.z,'berry');dustWall(p.x,p.z,1.3,0);return}
  o(p)}}
function cxbLamp(p,dt){
  p.ft+=dt;const u=clamp01((p.ft-.12)/.42),m=p.o.children[0];m.rotation.set(u*u*PI/2,p.fa,0);if(u<1||p.fl)return;p.fl=1;const dx=Math.sin(p.fa),dz=Math.cos(p.fa),L=3;snd('smash');snd('clang');arena.shake=isStill.matches?0:.3;for(let i=1;i<4;i++)dustWall(p.x+dx*i*.9,p.z+dz*i*.9,.8,0);fxShards({x:p.x+dx*2.7,y:.3,z:p.z+dz*2.7},[dx,dz],20,{col:[1,.9,.5]});
  for(const s of[0,1]){const f=BW.f[s],t=clamp((f.x-p.x)*dx+(f.z-p.z)*dz,0,L),d=Math.hypot(f.x-p.x-dx*t,f.z-p.z-dz*t);if(d>.75+bwBig(s)||f.y>1||f.inv>0||['ko','cine'].includes(f.st))continue;if(f.guard){cxbGuard(s,45);continue}bwHurt(s,bwUnit(1-s)*.3*(s?1:BW.hard));cxbGuts(s,26);f.st='air';f.t=0;f.atk=null;f.tl=null;f.vy=4.6;f.stun=.4;act(s,roleOf(s,'tumble'),700,{st:'air'});callOut(s,'LIGHTS OUT','#ffd84a');BW.stop=.1}
  cxbFall(['Electric'],p.x+dx*2.6,p.z+dz*2.6);const q={...p,x:p.x+dx*1.6,z:p.z+dz*1.6};p.dead=1;setTimeout(()=>{if(p.o.parent)bwDrop(p.o)},700)}
{const o=bwKickProp;bwKickProp=function(f){
  const p=BW.props.filter(p=>!p.dead).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];if(!p)return;
  if(p.k==='pole'){f.st='swing';f.t=0;f.atk=null;f.sw={p,a:Math.atan2(f.x-p.x,f.z-p.z),d:1};act(f.s,'grab',300);snd('whirl');cxTip('props');return}
  if(p.k==='lamp'){if(p.fd)return;const t=BW.f[1-f.s];f.face=Math.atan2(p.x-f.x,p.z-f.z);f.st='atk';f.t=0;f.hit=1;f.atk={...BW_ATK.h,n:'h'};act(f.s,roleOf(f.s,'kick'),460,{at:.2});snd('big');p.by=f.s;bwBreak(p);cxTip('props');return}
  o(f)}}
{const o=bwStrikeProps;bwStrikeProps=function(f,a){for(const p of BW.props)if(p.k==='lamp'&&!p.fd)p.by=f.s;o(f,a);for(const p of BW.props)if(p.k==='pole')p.hp=1e9}}
/* ---------- one more way out ---------- */
function cxbReversal(f){
  const s=f.s,x=cxbX(),v=1-s,o=BW.f[v];if(x.rev[s]||!cxbLow(s)||BW.cine||cxbA(s).c.hp<=0)return false;x.rev[s]=1;f.buf=null;if(cxbA(s).bk)cxbUp(s,1);f.st='idle';f.t=0;f.stun=0;f.inv=1.1;f.got=0;f.juggle=0;f.vx=f.vz=0;if(f.y<.1){f.y=.05;f.vy=3.6}const p=stBody(s);act(s,'powerup',620);stFlash(.8,80);fxRing(p,5,[1,.9,.5],{life:.5});fxRing({x:f.x,y:.08,z:f.z},4,[1,.7,.3],{flat:1});fxBurst(p,1.5,[1,.8,.3],.26);callOut(s,'REVERSAL!','#ffd84a');snd('power');snd('boom');cry(cxbA(s).c,'angry');BW.slow={t:.4,r:.3};arena.shake=isStill.matches?0:.35;bwGain(s,25);cxbA(s).gt=0;f.gg=0;
  if(Math.hypot(o.x-f.x,o.z-f.z)<3.6&&!['ko','cine'].includes(o.st)&&o.inv<=0){const a=Math.atan2(o.x-f.x,o.z-f.z);bwHurt(v,bwUnit(s)*.16*(s?BW.hard:1));o.st='air';o.t=0;o.atk=null;o.tl=null;o.guard=0;o.stun=.6;o.vy=5;o.vx=Math.sin(a)*9;o.vz=Math.cos(a)*9;act(v,roleOf(v,'tumble'),900,{st:'air'});cxbGuts(v,20)}return true}
const cxbCanRev=s=>!cxbX().rev[s]&&cxbLow(s)&&cxbA(s).c.hp>0&&['hurt','air','broke'].includes(BW.f[s].st);
/* ---------- everything that is pressed ---------- */
{const o=bwPress;bwPress=function(f,k){
  if(!BW)return;const v=BW.f[1-f.s];if(k[0]==='c'&&['hurt','air','broke'].includes(f.st)){if(cxbCanRev(f.s))cxbReversal(f);if(f.st!=='air'&&f.st!=='hurt')return}
  if((k==='z'||k==='x')&&f.st!=='broke'&&cxbA(1-f.s).bk&&v.st==='broke'&&bwCan(f)&&f.y<.3&&BW.f.every(q=>q.st!=='cine')&&cxbFollow(f.s))return;
  if(f.st==='broke'){f.bkT-=S.timing==='relaxed'?.2:.13;f.shk=.12;return}
  o(f,k)}}
/* ---------- a fighter's frame, before and after the old one ---------- */
{const o=bwStep;bwStep=function(f,dt){
  const s=f.s,A=cxbA(s),e=BW.f[1-s],I=f.in,x=cxbX(),R=Math.hypot(f.x,f.z),z0=f.vx,w0=f.vz,k=cxbIn(s);
  if(f.toBreak&&!['cine','ko'].includes(f.st)&&!BW.cine)cxbBreak(s);if(f.bkT>0)f.buf=null;if(!(e.st==='atk'))f.nf=0;
  /* the edge of the arena is a wall if you ask it nicely */
  if(f.st==='idle'||f.st==='run'){const nearW=R>BWR-.75;
    if(f.buf==='jump'&&f.y>.12&&nearW&&f.stun<=0){const a=Math.atan2(e.x-f.x,e.z-f.z);f.buf=null;f.vy=8.2;f.vx=Math.sin(a)*8.6;f.vz=Math.cos(a)*8.6;f.wj=.75;f.ad=0;f.jumps=1;f.face=a;act(s,'backflip',460);snd('leap');snd('thud');callOut(s,'WALL JUMP','#8cf4ff');fxRing({x:f.x,y:f.y+.4,z:f.z},1.7,WHITE,{dir:[Math.sin(a),Math.cos(a)],life:.3});dustWall(f.x,f.z,.7,0);if(!s)cxTip('wall')}
    else if(f.buf==='dash'&&nearW&&(f.y>.1||(I.mx*f.x+I.mz*f.z)/(R||1)>.45)&&f.dcd<=0&&f.stun<=0){f.buf=null;const a=Math.atan2(f.x,f.z),b=Math.atan2(e.x,e.z),d=((b-a+PI)%(2*PI)+2*PI)%(2*PI)-PI;f.st='wrun';f.t=0;f.wr={d:I.mx||I.mz?Math.sign(I.mx*Math.cos(a)-I.mz*Math.sin(a))||Math.sign(d)||1:Math.sign(d)||1,n:0};f.dcd=.4;f.vy=0;snd('dash');callOut(s,'WALL RUN','#8cf4ff');if(!s)cxTip('wall')}
    else if(f.buf==='dash'&&f.y>.12&&f.dcd<=0){f.buf=null;if(!f.ad){f.ad=1;const l=Math.hypot(I.mx,I.mz),q=l?[I.mx/l,I.mz/l]:[Math.sin(f.face),Math.cos(f.face)];f.dash=.18;f.dcd=.3;f.adT=.18;f.inv=Math.max(f.inv,.12);f.vx=q[0]*17;f.vz=q[1]*17;f.vy=0;act(s,'evade',260);snd('zip');snd('dash');fxRing({x:f.x,y:f.y+.5,z:f.z},1.3,[.7,.9,1],{dir:q,life:.25})}}}
  if(f.wj>0){f.wj-=dt;if((f.buf==='z'||f.buf==='x')&&bwCan(f)&&f.y>.1){f.buf=null;f.wj=0;cxbWallKick(f)}}
  if(f.st==='wrun'){const a=Math.atan2(f.x,f.z)+f.wr.d*dt*11.5/BWR,r=BWR-.12;f.x=Math.sin(a)*r;f.z=Math.cos(a)*r;f.vx=f.vz=0;f.vy=0;f.y+=((1.15-f.y))*Math.min(1,dt*9);f.face=a+f.wr.d*PI/2;f.inv=Math.max(f.inv,.05);if((f.wr.n-=dt)<=0){f.wr.n=.1;afterImage(s,[.6,.9,1],.26);arena.glow.add({x:f.x,y:f.y,z:f.z,life:.3,size:.5,cell:'spark',col:[.8,.95,1]});snd('step')}if(!f.wrA||f.t-f.wrA>.3||f.t<.05){f.wrA=f.t+.0001;act(s,'run',420)}
    const g=rigOf(s);if(g)g.xo={ry:0,rx:0,rz:f.wr.d*.75};const go=f.buf&&['z','x','jump'].includes(f.buf);if(go||f.t>.62){if(g)g.xo=null;f.wrA=0;const at=Math.atan2(e.x-f.x,e.z-f.z);f.st='idle';f.face=at;if(go&&f.buf!=='jump'){f.buf=null;cxbWallKick(f)}else{f.buf=null;f.vy=5;f.vx=Math.sin(at)*6;f.vz=Math.cos(at)*6;f.wj=.5;f.jumps=1}}}
  /* round the pole and out */
  if(f.st==='swing'){const q=f.sw,D=.46,u=f.t/D;q.a+=dt*15*(u<1?1:0);f.x=q.p.x+Math.sin(q.a)*1.15;f.z=q.p.z+Math.cos(q.a)*1.15;f.y=.95*Math.min(1,u*2.4);f.vy=f.vx=f.vz=0;f.face=q.a+PI/2;f.inv=Math.max(f.inv,.05);if(Math.random()<dt*34)afterImage(s,[1,.85,.4],.24);if(!q.n&&u>.2){q.n=1;act(s,'swing',420)}const to=Math.atan2(e.x-f.x,e.z-f.z);if(u>=1&&(Math.cos(f.face-to)>.8||u>1.9)||u>2.6){f.st='idle';f.face=to;callOut(s,'SWING!','#ffd84a');cxbWallKick(f)}else if(u>=1)q.a+=dt*15}
  /* hold X: it keeps coming */
  if(f.st==='atk'&&f.atk&&f.atk.n==='h'&&!f.hit&&I.x&&f.t>=f.atk.u*.62&&f.t<f.atk.u+.05&&f.y<.05){f.st='chg';f.t=0;f.atk=null;f.chg=0;act(s,'windFist',1500,{keep:1});snd('charge',.3);if(!s)cxTip('charge')}
  if(f.st==='chg'){f.vx*=Math.pow(.004,dt);f.vz*=Math.pow(.004,dt);f.face=bwFace(f,e);f.chg=Math.min(1,f.t/.72);const p=stBody(s);if(!isStill.matches&&Math.random()<dt*50){const a=Math.random()*6.283,r=1.4;arena.glow.add({x:p.x+Math.sin(a)*r,y:p.y+(Math.random()-.5)*1.4,z:p.z+Math.cos(a)*r,vx:-Math.sin(a)*r*4,vz:-Math.cos(a)*r*4,life:.24,size:.2+f.chg*.2,cell:'spark',col:[1,.5+f.chg*.4,.85-f.chg*.6]})}arena.pose[s].hf=Math.max(arena.pose[s].hf||0,f.chg>=1?.25+.25*Math.sin(f.t*40):0);if(f.chg>=1&&!f.chD){f.chD=1;snd('ding');fxGlint(p,1.8,[1,.8,.3],.4)}if(f.buf==='dash'||f.buf==='roll'||I.v){f.st='idle';f.chD=0}else if(!I.x||f.t>1.35){f.chD=0;cxbCharged(f,f.chg)}}
  if(f.st==='taunt'){f.vx*=Math.pow(.01,dt);f.vz*=Math.pow(.01,dt);if(f.t>.85){f.st='idle';f.t=0;bwGain(s,22);callOut(s,'SUPER +22','#ffe27a');snd('up')}}
  const sp=f.st==='air'&&(f.spike||f.vy<-9),live=f.st==='atk'&&f.atk;o(f,dt*(1+.035*(A.fl||0)));if(!BW)return;
  /* the floor gives you back, once a string */
  if(sp&&f.st==='air'&&f.vy>0&&f.y<.2){if(!f.gb){f.gb=1;f.vy=7.2;f.stun=Math.max(f.stun,.5);f.juggle=Math.max(0,f.juggle-1);callOut(s,'GROUND BOUNCE','#8cf4ff');fxCrater(f.x,f.z,.55);snd('boom');cxbGuts(s,6)}}if(!f.got)f.gb=0;
  if(f.adT>0){f.adT-=dt;f.vy=Math.max(0,f.vy)*.2}if(f.y<=0)f.ad=0;
  /* ground underfoot */
  if(k&&f.y<.18&&!['cine','ko'].includes(f.st)){
    if(k==='ice'){const g=Math.pow(.12,dt);if(['idle','run','atk','hurt','guard'].includes(f.st)){f.vx=z0*g+f.vx*(1-g);f.vz=w0*g+f.vz*(1-g)}}
    if((k==='mud'||k==='slime')&&['run','idle'].includes(f.st)){const g=f.dash>0?.93:.8;f.x-=f.vx*dt*(1-g)*1.9;f.z-=f.vz*dt*(1-g)*1.9;if(Math.random()<dt*9&&Math.hypot(f.vx,f.vz)>2)arena.sol.add({x:f.x,y:.1,z:f.z,vy:1.6,vx:(Math.random()-.5)*2,g:8,life:.4,size:.14,cell:'orb',col:k==='mud'?[.42,.27,.15]:[.62,.86,.16]})}
    if(k==='fire'&&!typesOf(A.c).includes('Fire')&&A.c.hp>1){bwHurt(s,Math.min(maxHp(A.c)*.012*dt,A.c.hp-1),'burn')}
    if(k==='slime'&&!A.status&&!typesOf(A.c).some(t=>['Bug','Mutant'].includes(t))&&Math.random()<dt*.05){B.b.setStatus(s,'venom');bwEvents()}}
  if(BW.wind>0&&f.y>.4&&!['cine','ko'].includes(f.st)){f.x+=BW.wd[0]*dt*1.5;f.z+=BW.wd[1]*dt*1.5}
  /* on one knee */
  if(f.bkT>0){f.bkT-=dt;f.shk=Math.max(0,(f.shk||0)-dt);if(['idle','run','guard','down'].includes(f.st)&&f.y<.05){f.st='broke';f.guard=0;cxbKneel(f)}if(f.st==='broke'){f.vx*=Math.pow(.004,dt);f.vz*=Math.pow(.004,dt);const g=rigOf(s);if(g&&(!g.clip||!/^cx/.test(g.clip.n)))cxbKneel(f);if(!isStill.matches&&Math.random()<dt*12){const a=BW.t*6;emote(arena.sol,f.x+Math.sin(a)*.45,f.y+topOf(s)*1.02,f.z+Math.cos(a)*.35,'star',[1,.88,.3],{vy:.1,life:.3,size:.22})}}if(f.bkT<=0)cxbUp(s)}
  else{if(f.gtT>0)f.gtT-=dt;else if(A.gt>0)A.gt=Math.max(0,A.gt-dt*8)}
  if(f.ggT>0)f.ggT-=dt;else if(f.gg>0)f.gg=Math.max(0,f.gg-dt*(f.guard?10:26));if(A.fl>0&&(f.flT-=dt)<=0){A.fl--;f.flT=5}
  if(A.fl>0&&Math.hypot(f.vx,f.vz)>5&&(f.flG=(f.flG||0)-dt)<=0){f.flG=.12-.02*A.fl;afterImage(s,CX_FC[A.fl],.2)}
}}
function cxbWallKick(f){const e=BW.f[1-f.s];f.y=Math.max(f.y,.2);bwAttack(f,'wallk',f.s?BW.skill>.7||undefined:1);cxbAim(f,e)}
const cxbAim=(f,e)=>{const l=Math.hypot(e.x-f.x,e.z-f.z)||1,t=clamp(l/15,.12,.36);f.face=bwFace(f,e);f.vx=(e.x-f.x)/l*14;f.vz=(e.z-f.z)/l*14;f.vy=clamp((e.y+.3-f.y)/t+BW_G*t*.5,-6,6)};
{const o=bwAttack;bwAttack=function(f,n,shown){o(f,n,shown);if(f.st==='atk'&&f.atk&&f.atk.n==='wallk')cxbAim(f,BW.f[1-f.s]);if(f.st==='atk'&&f.atk&&f.atk.n==='charge'){f.atk.big=1;f.atk.k=.62;f.vx=Math.sin(f.face)*7;f.vz=Math.cos(f.face)*7;snd('launch');fxRing({x:f.x,y:.08,z:f.z},2.2,[1,.7,.3],{flat:1})}}}
function cxbCharged(f,u){if(u<.3){f.st='idle';return bwAttack(f,'h',1)}f.st='idle';bwAttack(f,'charge',1);if(f.atk){f.atk.k=.34+.32*u;f.atk.up=3.4+3.2*u;f.atk.big=u>.6?1:0}callOut(f.s,u>=1?'FULL CHARGE':'CHARGED','#ff9ae8')}
/* ---------- T ---------- */
const CXB_TAUNT=['Your mother was a crate.','Is that it? I have been hit harder by weather.','Take your time. I have a book.','You fight like a wet Tuesday.','I had a kebab with more fight in it.','Careful, you will hurt your bloody hand.','Go on. Free one. No? Coward.','I have seen better footwork on a table.'];
function cxbTaunt(f){if(BW.cine||!bwCan(f)||f.y>.05||f.stun>0)return;f.guard=0;f.st='taunt';f.t=0;f.buf=null;act(f.s,roleOf(f.s,'taunt'),900);cry(cxbA(f.s).c,'angry',{vol:.7});if(!f.s||Math.random()<.5)bwSay(`${nameOf(cxbA(f.s).c)}: "${pickOf(CXB_TAUNT)}"`);if(!f.s)cxTip('taunt')}
/* ---------- the other head ---------- */
const cxbPlan=(o,f)=>{const R=rigOf(f.s);return R&&R.persona};
{const o=bwThink;bwThink=function(f,dt){
  const s=f.s,v=BW.f[1-s],x=cxbX(),sk=BW.skill*(BW.fog>0?.75:1),A=cxbA(s),D=cxbA(1-s),d=Math.hypot(v.x-f.x,v.z-f.z),I=f.in,P=k=>Math.random()<k*dt;
  if(f.st==='broke'){if(P(3+sk*4))bwPress(f,'z');return}if(cxbCanRev(s)&&f.got>1&&P(sk*1.3)){cxbReversal(f);return}
  if(f.st==='chg'){if(I.x&&f.ai.ch-dt<=0)I.x=0;f.ai.ch-=dt;return}if(f.bot&&f.st!=='chg'&&!f.ai.hx)I.x=0;
  if(D.bk&&v.st==='broke'&&bwCan(f)&&!f.ai.gt){f.ai.plan.length=0;if(v.bkT<1.75-sk*.5||P(2)){if(cxbDuoOk(s)>=0&&Math.random()<.7){if(cxbDuo(s))return}if(cxbFollow(s))return}I.v=false;return}
  if(B.b.s[s].team.length>1&&(B.b.tf?.style!=='strikers'||B.b.s[s].tfCalls>0)&&x.ac[s]<=BW.t&&!cxAl&&(s?!['down','ko'].includes(v.st)&&v.inv<=0:1)&&P(.16+sk*.3))cxbAssist(s);
  if(bwCan(f)&&f.y<.05&&!f.guard&&f.ai.gt<=0&&!f.ai.plan.length&&f.stun<=0){
    if((v.st==='down'||d>4.6)&&(x.shy||0)<BW.t&&P(.12)){x.shy=BW.t+9;cxbTaunt(f);return}
    if(d<2.6&&(v.guard?P(1.6*sk):P(.16*sk+.03))&&!bwGun(s)){if(s===1)bwAttack(f,'charge');else{bwAttack(f,'h',1);I.x=1;f.ai.ch=.75;f.ai.hx=1;setTimeout(()=>f.ai.hx=0,0)}return}
    if(d>2.2&&P(.5*sk)&&!BW.cine){const p=BW.props.find(p=>!p.dead&&!p.fd&&(p.k==='lamp'||p.k==='pole')&&p.y<.1&&Math.hypot(p.x-f.x,p.z-f.z)<1.6);if(p){bwKickProp(f);return}}}
  /* somebody who knows the edge uses it */
  if(bwCan(f)&&Math.hypot(f.x,f.z)>BWR-.8&&d>2.4&&f.stun<=0){if(f.y>.3&&P(5*sk)){bwPress(f,'jump')}else if(f.y<.05&&P(.7*sk)){bwPress(f,'jump');f.ai.wl=.3}else if(f.y<.05&&P(.35*sk)){const l=Math.hypot(f.x,f.z);I.mx=f.x/l;I.mz=f.z/l;f.dcd=0;bwPress(f,'dash');return}}
  if(f.ai.wl>0&&(f.ai.wl-=dt)<=0&&f.y>.15)bwPress(f,'jump');if((f.wj>0&&f.wj<.62||f.st==='wrun'&&f.t>.3)&&P(9))bwPress(f,'x');
  o(f,dt)}}
/* ---------- a frame of the rest ---------- */
{const o=bwTick;bwTick=function(dt){
  const w=BW;o(dt);if(!BW||BW!==w||w.pause||w.wait>0)return;const x=cxbX();if(w.stop>0)return;
  if(w.gzq&&!w.cine){const q=w.gzq,f=w.f[q.v];w.gzq=null;cxbFall(q.t,f.x,f.z)}if(w.wind>0)w.wind-=dt;if(w.fog>0)w.fog-=dt;
  for(const p of w.props)if(p.fd&&!p.dead&&!w.cine)cxbLamp(p,dt);if(w.props.some(p=>p.dead))w.props=w.props.filter(p=>!p.dead);
  if(w.wind>0)for(const q of w.shots)if(!q.dead){q.z.x+=w.wd[0]*dt*2.2;q.z.z+=w.wd[1]*dt*2.2}
  /* the weather that a move brought runs out here as well */
  const b=B.b;if(b.wx!==w.wxW){w.wxW=b.wx;w.wxT=4;B.cxWx=b.wx&&b.wx.k;if(b.wx){const k={rain:'wet',heat:'fire',gale:'wind',dusk:'fog'}[b.wx.k];if(k)cxbLay(k,(Math.random()-.5)*4,(Math.random()-.5)*4)}}if(b.wx&&!w.cine&&(w.wxT-=dt)<=0){w.wxT=4;if(b.wx.k==='rain'){const a=Math.random()*6.283,r=Math.random()*4;cxbLay('wet',Math.sin(a)*r,Math.cos(a)*r,1.5,7)}if(--b.wx.t<=0)b.wx=null}
  /* half way down */
  const F=b.a(1);if(B.opt.boss&&!b.cxPh&&!w.cine&&!w.ko&&b.alive(1).length===1&&F.c.hp>0&&F.c.hp<=maxHp(F.c)*.5){b.cxPh=1;F.gt=0;w.skill=Math.min(.95,w.skill+.12);x.ac[1]=Math.min(x.ac[1],w.t+1);const f=w.f[1];f.inv=1;f.st='idle';f.atk=null;f.tl=null;f.stun=0;f.bkT=0;F.bk=0;act(1,'powerup',900);cry(F.c,'angry');w.slow={t:1,r:.25};w.hc={t:.9,d:.9,s:1,by:0,side:1,up:1};stFlash(.6,90,'255,60,60');fxRing(stBody(1),5,[1,.3,.25],{life:.6});cxCrack(1,1.3);snd('power');snd('boom');bwSay(`${nameOf(F.c)} has stopped being polite.`);cxTip('phase');cxbFlow(1,1)}
}}
{const o=bwEnter;bwEnter=function(s,far){const A=cxbA(s);A.bk=0;A.gt=Math.min(A.gt||0,60);A.fl=0;o(s,far)}}
{const o=bwKO;bwKO=function(s){const A=cxbA(s);A.bk=0;BW.f[s].bkT=0;if(cxAl)cxAllyOff();o(s)}}
{const o=bwFilm;bwFilm=function(id,s,q={}){if(cxAl&&!(STUNTS[id]&&STUNTS[id].C))cxAllyOff();for(const f of BW.f){const g=rigOf(f.s);if(g)g.xo=null}return o(id,s,q)}}
{const o=bwEnd;bwEnd=function(how,W_){cxAllyOff();const w=W_||BW;if(w)for(const s of[0,1]){for(const q of B.b.s[s].team){q.bk=0}}o(how,W_)}}
/* keys: F and T, and X held down */
addEventListener('keydown',e=>{if(!BW||mode!=='battle'||BW.pause||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k!=='f'&&k!=='t')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(k==='t')return cxbTaunt(BW.f[0]);if(!cxbDuo(0))cxbAssist(0)},true);
{const o=bwInput;bwInput=function(){o();if(BW)BW.f[0].in.x=BWK.down.has('x')}}
