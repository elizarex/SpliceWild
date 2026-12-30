/* More to a fight, first half: the rules, the third fighter, and the turn-based screens. (combatx_brawl.js has the real-time side, combatx_ui.js bars, prompts and the Guide page.)
     GUTS    every fighter has a gauge that fills by being hit. Full: BROKEN. On one knee, takes half as much again, and the other side gets a FOLLOW-UP.
     FLOW    0 to 3. Clean dodges, counters and flawless combos raise it, a clean hit taken lowers it. A little more damage, a little more speed.
     TAG     somebody from the bench leaps in: a kick or a shield. And once a fight, while the other one is BROKEN, a film with three in it.
     GROUND  moves leave things behind: puddles, fire, ice, mud, slime, wind, fog. They react with each other and belong to everybody.
     HEADS   everybody winds up in its own way. The temper is on the name plate; a boss changes its mind at half health.
   The same numbers live on the battlers (gt guts, bk broken, fl flow) in all three systems, and both sides play by them. */
const CX_BREAK=1.5,CX_FLOW=.04,CX_GUT_MAX=100;
const cxBrawl=b=>b.opt.bm==='brawl';
/* what lies on the ground: who likes it, who does not, and what it says */
const CX_GR={
  wet:  {n:'Puddles',c:'#5ab4ff',up:['Electric','Cyber'],dn:['Fire'],on:'Puddles. They conduct: Electric and Cyber bite harder, Fire fizzles.'},
  fire: {n:'Burning ground',c:'#ff7a2a',up:['Fire'],dn:['Ice','Bug'],on:'The ground is burning. It singes everybody who is not made of fire.'},
  ice:  {n:'Ice',c:'#bdf0ff',up:['Ice'],dn:[],on:'Ice underfoot. Nobody has a footing: guts fill faster.'},
  mud:  {n:'Mud',c:'#b0793f',up:['Earth'],dn:[],on:'Mud. Anything that has to run at somebody lands softer.'},
  slime:{n:'Slime',c:'#a8e02a',up:['Bug','Mutant'],dn:[],on:'Slime. It sticks, and it is catching.'},
  wind: {n:'Wind',c:'#c8ffe8',up:['Wind'],dn:[],on:'A hard wind. Shots drift and lose their bite.'},
  fog:  {n:'Fog',c:'#d8d0e8',up:['Dark'],dn:[],on:'Fog. Shots go wide of the middle, fists do not care.'}};
const CX_LEAVES={Water:'wet',Fire:'fire',Ice:'ice',Earth:'mud',Bug:'slime',Mutant:'slime',Wind:'wind',Dark:'fog'};
/* old ground + new blow */
const cxMix=(old,t)=>{const k=CX_LEAVES[t]||null;
  if(old==='fire'&&['Water','Ice'].includes(t))return['fog','Steam. Nobody can see a damn thing.'];if(old==='ice'&&t==='Fire')return['wet','The ice melts.'];if(old==='wet'&&t==='Fire')return['fog','The puddles boil off into fog.'];
  if(old==='wet'&&t==='Ice')return['ice','The puddles freeze over.'];if(old==='wet'&&t==='Earth')return['mud','Water and earth. Congratulations, it is mud.'];if(old==='fire'&&['Wind','Grass'].includes(t))return['fire','The fire spreads!'];
  if(old==='fog'&&t==='Wind')return['wind','The wind takes the fog away.'];if(old==='wet'&&['Electric','Cyber'].includes(t))return['live',''];return k?[k,'']:null};
const cxNear=m=>m.d==='slam';
/* ---------- the numbers ---------- */
const CXP=Battle.prototype;
{const o=CXP.raw;CXP.raw=function(A,D,m){const r=o.call(this,A,D,m);if(!r.d)return r;let k=(1+CX_FLOW*(A.fl||0))*(D.bk?CX_BREAK:1)*(A.bk?.7:1);const g=this.gd&&CX_GR[this.gd.k];
  if(g){if(m.t.some(t=>g.up.includes(t)))k*=1.2;else if(m.t.some(t=>g.dn.includes(t)))k*=.85;const q=this.gd.k,n=cxNear(m);if((q==='mud'||q==='slime')&&n)k*=.88;if((q==='wind'||q==='fog')&&!n&&!m.t.includes('Wind'))k*=.88}r.d*=k;return r}}
Object.assign(CXP,{
  cxGuts(side,n){const b=this.a(side);if(b.bk||b.c.hp<=0||(b.bkI||0)>this.turn)return;if(b.guard)n*=.5;if(this.gd&&this.gd.k==='ice')n*=1.35;b.gt=clamp((b.gt||0)+n,0,CX_GUT_MAX)},
  cxFlow(side,d){const b=this.a(side),o=b.fl||0;b.fl=clamp(o+d,0,3);if(b.fl!==o)this.e('cxFlow',{side,fl:b.fl,up:b.fl>o})},
  /* who on the bench would come. The player's is the one that likes it best, theirs is the healthiest */
  cxBench(side){const s=this.s[side];let best=-1,v=-1;s.team.forEach((b,i)=>{if(i===s.i||b.c.hp<=0)return;const q=side?b.c.hp/maxHp(b.c):(b.c.love||0)/100+b.c.hp/maxHp(b.c);if(q>v){v=q;best=i}});return best},
  cxCan(side){return this.cxBench(side)>=0&&(this.s[side].ac||0)<=0&&this.a(side).c.hp>0&&this.a(1-side).c.hp>0},
  cxKind(side,i){const c=this.s[side].team[i].c;return stat(c,'def')>stat(c,'atk')*1.06?'shield':'hit'},
  cxAssist(side,i=this.cxBench(side),choice){
    const s=this.s[side],al=s.team[i],k=choice||this.cxKind(side,i),A=this.a(side),D=this.a(1-side);s.ac=4;this.e('msg',{by:side,s:k==='hit'?`${nameOf(al.c)} leaps in!`:`${nameOf(al.c)} throws itself in front!`});
    if(k==='hit'){const m={n:'Assist',p:52,t:[typesOf(al.c)[0]],fx:[],d:'slam',acc:100,c:0};let d=this.raw(al,D,m).d*.4;if(side)d=Math.min(d,D.c.hp-1);const e={side,i,kind:k,t:m.t[0]};this.e('cxAssist',e);if(d>=1)this.hurt(1-side,d,'cx');this.cxGuts(1-side,20)}
    else{A.shield=Math.max(A.shield,Math.round(maxHp(A.c)*.13));this.e('cxAssist',{side,i,kind:k,t:typesOf(al.c)[0]});this.e('shield',{side,left:A.shield})}
  },
  /* the big one: once a fight, and only with somebody who means it */
  cxDuo(side){const s=this.s[side];if(s.duo||side&&!(this.opt.trainer&&(this.opt.smart||this.opt.boss||this.opt.duel)))return -1;const i=this.cxBench(side);if(i<0)return -1;if(!side&&!this.opt.spectate&&((this.a(0).c.love||0)<100||(s.team[i].c.love||0)<100))return -1;return i},
  cxDuoDmg(side,i){const A=this.a(side),al=this.s[side].team[i],D=this.a(1-side),q=b=>this.raw(b,D,{n:'Duo',p:66,t:[typesOf(b.c)[0]],fx:[],d:'burst',acc:100,c:0}).d;return(q(A)+q(al))*.42},
  *cxAfter(first=0){
    for(const by of[first,1-first]){const v=1-by,D=this.a(v),A=this.a(by);if((D.gt||0)<CX_GUT_MAX||D.c.hp<=0||A.c.hp<=0||D.bk)continue;D.gt=0;D.bk=1;D.guard=false;D.bkI=this.turn+2;this.e('cxBreak',{side:v});this.msg(`${nameOf(D.c)} is BROKEN!`);
      const duo=this.cxDuo(by);let k='z';if(by===0){const r=yield{kind:'cxfol',side:0,duo};k=r&&r.k||'z'}else if(duo>=0&&this.rng.chance(.6))k='c';if(this.over||D.c.hp<=0)continue;
      if(k==='c'&&duo>=0){this.s[by].duo=1;const e={side:by,duo,h0:D.c.hp,t:typesOf(A.c)[0],t2:typesOf(this.s[by].team[duo].c)[0]};this.msg(`${nameOf(A.c)} and ${nameOf(this.s[by].team[duo].c)}, together!`);this.e('cxFilm',e);this.hurt(v,this.cxDuoDmg(by,duo),'cx');e.h1=D.c.hp}
      else{const m={n:'Follow-up',p:55,t:[typesOf(A.c)[0]],fx:[],d:'slam',acc:100,c:0},e={side:by,duo:-1,h0:D.c.hp,t:m.t[0]};this.e('cxFilm',e);this.hurt(v,this.raw(A,D,m).d*.5,'cx');e.h1=D.c.hp}}
    /* half way down, somebody important stops being polite */
    const F=this.a(1);if((this.opt.boss||this.opt.queen&&this.s[1].i===this.s[1].team.length-1)&&!this.cxPh&&F.c.hp>0&&F.c.hp<=maxHp(F.c)*.5&&this.alive(1).length===1){this.cxPh=1;F.gt=0;F.fl=Math.min(3,(F.fl||0)+1);this.e('cxPhase',{side:1})}
  },
  cxGround(m,side){
    if(this.wx&&this.wx.k==='rain'&&!this.gd)return this.cxLay('wet','');const big=m.p>=66||m.fx.some(f=>f[0]==='chill')&&m.p>=50||this.gd;if(!big)return;
    for(const t of m.t){const r=cxMix(this.gd&&this.gd.k,t);if(!r)continue;if(r[0]==='live'){const D=this.a(1-side);if(this.rng.chance(.5)&&D.c.hp>0&&!D.status){this.msg('The puddles carry it.');this.setStatus(1-side,'shock')}return}if(this.gd&&this.gd.k===r[0]&&!r[1]){this.gd.t=Math.max(this.gd.t,3);return}return this.cxLay(r[0],r[1])}},
  cxLay(k,say){this.gd={k,t:3};this.e('cxGround',{k});this.msg(say||CX_GR[k].on.split('. ')[0].replace(/\.?$/,'.'))}
});
{const o=CXP.hurt;CXP.hurt=function(side,n,why){const b=this.a(side),d=o.call(this,side,n,why);if(!cxBrawl(this)&&d>0){const f=d/maxHp(b.c),q={hit:8+f*62+(this.cxX>1.2?9:0),flop:2,chain:1.5+f*62,riposte:20+f*40,counter:16,arm:6}[why]||0;if(q)this.cxGuts(side,q)}return d}}
{const o=CXP.useMove;CXP.useMove=function*(side,m,opt={}){
  if(cxBrawl(this))return yield*o.call(this,side,m,opt);
  const D=this.a(1-side),h0=D.c.hp;this.cxX=m.p&&D.c.hp>0?effectiveness(m.t,typesOf(D.c)):1;const g=o.call(this,side,m,opt);let n=g.next(),res=null,kind='';
  while(!n.done){
    const reply=yield n.value;
    if(n.value.kind!=='qtBreak'){kind=n.value.kind;res=reply}
    n=g.next(reply)
  }
  const hurt=h0-D.c.hp;
  if(res&&side===0&&kind!=='def'){if(res.hits===res.n&&res.perfect*2>=res.n)this.cxFlow(0,1);if(m.p&&hurt>0&&res.hits===res.n)this.cxFlow(1,-1);if(!res.hits)this.cxFlow(0,-1)}
  if(kind==='def'&&res){if(res.k===0){this.cxFlow(0,1);if(res.counter>0)this.cxFlow(1,-1)}else if(!res.block){this.cxFlow(0,-1);if(hurt>0)this.cxFlow(1,1)}}
  if(opt.death&&hurt>0&&!opt.echo)this.cxFlow(1-side,-1);
  if(m.p>0&&(hurt>0||opt.death)&&!opt.echo)this.cxGround(m,side);else if(m.fx.some(f=>f[0]==='rain')&&!this.gd)this.cxLay('wet','');else if(m.fx.some(f=>f[0]==='gale')&&!this.gd)this.cxLay('wind','');
  yield*this.cxAfter(side)}}
{const o=CXP.dbChain;CXP.dbChain=function*(side){const g=o.call(this,side);let n=g.next(),link=0,best=0;while(!n.done){const r=yield n.value;if(n.value.kind==='chain'){link=r&&r.link?link+1:0;best=Math.max(best,link)}n=g.next(r)}if(best>=3)this.cxFlow(side,1);yield*this.cxAfter(side)}}
{const o=CXP.dbEdge;CXP.dbEdge=function(side){return o.call(this,side)+((this.a(side).fl||0)>=3?1:0)}}
{const o=CXP.turnOf;CXP.turnOf=function*(p){
  const r=this.rng;/* their friends come too */
  if(!['swap','run','item','ring'].includes(p.a)&&this.turn>0&&(this.opt.trainer||this.opt.boss)&&!this.opt.spectate&&this.cxCan(1)&&r.chance(this.opt.smart?.4:.22)){this.cxAssist(1);yield*this.cxAfter(1);if(this.a(0).c.hp<=0){this.downs();if(this.over||this.needSwap)return}}
  yield*o.call(this,p);if(this.over)return;
  for(const s of[0,1]){const b=this.a(s),S_=this.s[s];if(S_.ac>0)S_.ac--;for(const q of S_.team){if(q.bk){q.bk=0;if(q===b)this.e('cxUp',{side:s})}}if(b.c.hp<=0)continue;if(b.hitT!==this.turn)b.gt=Math.max(0,(b.gt||0)-14);if((b.fl||0)>=2){b.en=Math.min(EN_MAX,b.en+1);this.e('energy',{side:s,en:b.en})}
    if(this.gd&&this.gd.k==='fire'&&!typesOf(b.c).includes('Fire')){const n=Math.min(b.c.hp-1,maxHp(b.c)*.03);if(n>=1){this.hurt(s,n,'burn');this.msg(`The ground singes ${nameOf(b.c)}.`)}}if(this.gd&&this.gd.k==='slime'&&!b.status&&!typesOf(b.c).some(t=>['Bug','Mutant'].includes(t))&&r.chance(.12)){this.msg(`${nameOf(b.c)} should not have licked that.`);this.setStatus(s,'venom')}}
  if(this.gd&&--this.gd.t<=0){this.gd=null;this.e('cxGround',{k:null})}
}}
{const o=CXP.swap;CXP.swap=function(side,i,forced){const b=this.a(side);b.fl=0;b.bk=0;b.gt=Math.min(b.gt||0,60);return o.call(this,side,i,forced)}}

/* ---------- saved: only which tips have been shown ---------- */
const CX_TIPS={
  guts:'GUTS: the thin bar under the health. Fill theirs and they are BROKEN: half as much damage again, and a follow-up for you. It works on you too.',
  flow:'FLOW: clean dodges, counters and flawless combos. Up to three. Get hit and you lose it.',
  assist:'Somebody on your bench can leap in: V in a turn-based fight, F in a Brawl. Then give them a few turns to get over it.',
  duo:'Two of yours who like you, and one of theirs on its knees: press the button and stand back. Once a fight.',
  ground:'Big moves leave things on the ground, for both sides. Water conducts, fire spreads, ice slides.',
  temper:'Everybody winds up differently. The word on their name plate says how. Wait for the white flash, not for the wobble.',
  phase:'Bosses change their mind at half health. The signs still never lie.',
  charge:'Hold X to charge a heavy. It goes straight through a guard. They can do it too: that is the pink mark.',
  wall:'Space at the edge of the arena kicks off it. Shift at the edge, in the air, runs along it. Then hit something.',
  props:'X next to a lamp post tips it over. X next to a pole swings you round it. Crates break people, and the other way round.',
  rev:'REVERSAL: once a fight, when you are nearly done and being hit, press C.',
  ggauge:'Block forever and your arms give up. Watch the blue ring.',taunt:'T is a taunt. It fills the special bar, if you live to finish the sentence.'};
{const o=cleanSave;cleanSave=function(raw){const d=o(raw),t={};if(d.cx&&typeof d.cx==='object'&&d.cx.tip&&typeof d.cx.tip==='object')for(const k in CX_TIPS)if(d.cx.tip[k])t[k]=1;if(d.cx!==undefined)d.cx={tip:t};return d}}
let cxTipT=0;
function cxTip(k){if(!S||!B||B.opt.spectate)return;const x=S.cx=S.cx&&typeof S.cx==='object'?S.cx:{tip:{}};x.tip=x.tip||{};const n=bpNow();if(x.tip[k]||n<cxTipT)return;x.tip[k]=1;cxTipT=n+4200;toast(CX_TIPS[k],6200)}

/* ---------- bodies ---------- */
Object.assign(CLIPS,{
  cxDizzy:(p,o,r)=>{const b=r.t*4.2;o.s+=-.3;o.rx+=.42+Math.sin(b)*.1;o.rz+=Math.sin(b*.7)*.2;o.hx+=.35;o.hz+=Math.sin(b)*.3;o.aR+=.2;o.aL+=.2;o.lA+=-.3;o.lB+=.3;o.tail+=-.4;o.wing+=-.3;o.face='dizzy'},
  cxKneel:(p,o,r)=>{const b=r.t*4.2,q=Math.min(1,p*14);Object.assign(o,{eW:1,kW:1});o.s+=-.3*q;o.rx+=(.5+Math.sin(b)*.07)*q;o.rz+=Math.sin(b*.7)*.1;o.hx+=.3;o.hz+=Math.sin(b)*.25;o.aR+=-.75*q;o.eR=.1;o.aL+=.1;o.eL=.5;o.oL+=.25;o.lA+=-1.25*q;o.kA=1.75*q;o.lB+=.35*q;o.kB=1.7*q;o.jaw+=.35;o.face='dizzy'}});
HITP.cxDizzy=HITP.cxKneel=.1;
const cxKnee=s=>kHuman(famOf(torsoOf(s)))?'cxKneel':'cxDizzy';
/* the crack: white lines that run out of somebody's middle */
const cxCracks=[];
function cxCrack(s,k=1){const n=isStill.matches?5:9,L=[];for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.4,P=[[0,0]];let r=0,b=a;for(let j=0;j<3;j++){r+=.16+Math.random()*.22;b+=(Math.random()-.5)*.6;P.push([Math.cos(b)*r,Math.sin(b)*r])}L.push(P)}cxCracks.push({s,L,t:0,d:.75,k})}
function cxDrawCracks(C,dt){for(let i=cxCracks.length-1;i>=0;i--){const q=cxCracks[i];q.t+=dt;if(q.t>q.d||!B||!arena.on||!arena.mon[q.s]){cxCracks.splice(i,1);continue}const p=stBody(q.s),z=project(C,p.x,p.y,p.z);if(z.w>1)continue;const u=q.t/q.d,g=Math.min(1,u*7),R=lowH*.4*q.k;X.save();X.globalAlpha=1-u*u;for(const[w,c]of[[4.5,'#10122e'],[2,'#fff'],[.8,'#9ff0ff']]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();for(const P of q.L)P.forEach((v,j)=>{const x=z.x+v[0]*R*g,y=z.y+v[1]*R*g;j?X.lineTo(x,y):X.moveTo(x,y)});X.stroke()}X.restore()}}
{const o=drawZaps;drawZaps=(C,dt)=>{o(C,dt);cxDrawCracks(C,dt)}}

/* ---------- the third fighter ---------- */
let cxAl=null;
function cxAllyMake(s,i){const c=B.b.s[s].team[i].c,K=B.cxM=B.cxM||{},k=s+':'+c.id+(c.w||'');if(!K[k]){const m=monModel(c),g=new THREE.Group(),big=c.sp>=0&&SP[c.sp].rar===3?1.35:1.08;g.add(m,shadowMesh(1.1));m.scale.setScalar(big);K[k]={g,m,id:c.id,big,top:m.userData.top*big,c}}return K[k]}
function cxAllyOn(s,i,o={}){cxAllyOff();const M=cxAllyMake(s,i);arena.mon[2]=M;arena.pose[2]={x:0,y:0,z:0,fade:0};if(M.m.userData.rig){M.m.userData.rig.stop();M.m.userData.rig.xo=null}stage.scene.add(M.g);cxAl={s,i,c:M.c,M,x:0,y:0,z:0,face:0,fade:0,t:0,...o};cxAllyDraw(0);return cxAl}
function cxAllyOff(){if(!cxAl)return;if(cxAl.M.g.parent)cxAl.M.g.parent.remove(cxAl.M.g);cxAl=null;arena.mon[2]=undefined;arena.mon.length=2}
function cxAllyDraw(dt){
  const A=cxAl;if(!A)return;if(!arena.on||!B)return cxAllyOff();if(A.step&&!(BW&&(BW.pause||BW.cine))){A.t+=dt*(BW&&BW.stop>0?.1:1);A.step(A,dt);if(cxAl!==A)return}
  const M=A.M,P=M.m.userData;M.g.position.set(A.x,0,A.z);M.m.position.y=A.y;M.m.rotation.y=A.face;P.tick(arena.clock,0);const u=P.mat.uniforms;u.uFlash.value=A.flash||0;u.uFade.value=Math.max(P.base,A.fade||0);M.m.visible=(A.fade||0)<1;if(P.aura){P.aura.visible=(A.fade||0)<.3;P.aura.rotation.y=-A.face+Math.atan2(cam.pos.x-A.x,cam.pos.z-A.z)}const sh=M.g.children[1],z=1/(1+A.y*.35);sh.visible=(A.fade||0)<.6;sh.scale.set(1.2*z,1,.85*z);
}
{const o=ghostTick;ghostTick=dt=>{cxAllyDraw(dt);cxGrTick(dt);o(dt)}}
/* one leap: down beside its friend, across, a blow (or arms up in front), and away. onHit runs at the moment of contact */
function cxLeap(s,i,kind,onHit){
  const v=1-s,p0=()=>{const p=stBody(s);return{x:p.x,z:p.z}},pv=()=>{const p=stBody(v);return{x:p.x,z:p.z,y:BW?BW.f[v].y:0}},a=p0(),b=pv(),l=Math.hypot(b.x-a.x,b.z-a.z)||1,u=[(b.x-a.x)/l,(b.z-a.z)/l],side=Math.random()<.5?1:-1,st={x:a.x-u[0]*2.6-u[1]*1.8*side,z:a.z-u[1]*2.6+u[0]*1.8*side},R=cxAllyOn(s,i),lead=s&&BW?.34:0;
  R.x=st.x;R.z=st.z;R.y=5;R.face=Math.atan2(u[0],u[1]);R.fade=lead?1:0;act(2,'flip',420);snd('zip');cry(R.c,'call',{vol:.55});if(lead){snd('alert');callOut(v,'LOOK UP!','#ffb04a')}let hit=0,q1=null;
  return new Promise(res=>{R.step=(A,dt)=>{let t=A.t-lead;if(t<0){const f=pv();if(Math.random()<.4)arena.glow.add({x:f.x+(Math.random()-.5),y:.1,z:f.z+(Math.random()-.5),vy:2,life:.3,size:.3,cell:'spark',col:[1,.6,.2]});return}A.fade=Math.max(0,A.fade-dt*9);const T=pv(),F=p0();
      if(kind==='shield'){const X_=F.x+u[0]*.95,Z_=F.z+u[1]*.95;if(t<.24){const e=t/.24;A.x=st.x+(X_-st.x)*e;A.z=st.z+(Z_-st.z)*e;A.y=2.6*(1-e)+Math.sin(e*PI)*.8}else if(t<1.15){A.x=X_;A.z=Z_;A.y=0;A.face=Math.atan2(T.x-X_,T.z-Z_);if(!hit){hit=1;act(2,'guard',1000,{at:.1});snd('block');snd('cast');dustWall(X_,Z_,.7,s);fxRing({x:X_,y:.9,z:Z_},1.8,[.5,.85,1]);if(onHit)onHit(A)}}else{const e=(t-1.15)/.35;if(!q1){q1=1;act(2,'backflip',360);snd('leap')}A.x=X_-u[0]*3.4*e-u[1]*2*side*e;A.z=Z_-u[1]*3.4*e+u[0]*2*side*e;A.y=Math.sin(Math.min(1,e*.8)*PI)*2;A.fade=clamp01(e*1.2-.3);if(e>=1){cxAllyOff();res()}}return}
      const d=.82+bwBig(v)+topOf(2)*.16,Lx=T.x-u[0]*d,Lz=T.z-u[1]*d;
      if(t<.16){A.y=5*(1-t/.16);A.x=st.x;A.z=st.z}else if(t<.4){if(!q1){q1={x:A.x,z:A.z};act(2,'dash',260);snd('dash');dustWall(A.x,A.z,.6,s)}const e=((t-.16)/.24)**1.6;A.x=q1.x+(Lx-q1.x)*e;A.z=q1.z+(Lz-q1.z)*e;A.y=Math.sin(e*PI)*.5+T.y*e;A.face=Math.atan2(T.x-A.x,T.z-A.z);if(Math.random()<.6)afterImage(2,tcol(typesOf(A.c)[0]),.3)}
      else if(!hit){hit=1;A.x=Lx;A.z=Lz;A.y=T.y;stAct(2,pickOf(['fly','spinkick','knee','palm']),420,{by:.02});if(onHit)onHit(A)}
      else if(t<.62){A.y=Math.max(0,A.y-dt*2)}else{const e=(t-.62)/.4;if(q1!==2){q1=2;hit={x:A.x,z:A.z};act(2,'backflip',420);snd('leap')}A.x=hit.x-u[0]*3.6*e+u[1]*2.2*side*e;A.z=hit.z-u[1]*3.6*e-u[0]*2.2*side*e;A.y=Math.sin(Math.min(1,e*.85)*PI)*2.1;A.fade=clamp01(e*1.3-.35);if(e>=1){cxAllyOff();res()}}};bpTimer(()=>{if(cxAl===R&&!BW)cxAllyOff();res()},4500)});
}
/* ---------- films for three: a film may have a C. The rest of stunt.js does not need to know ---------- */
{const o=stPlace;stPlace=function(q){o(q);const T=q.D.C;if(!T||!cxAl)return;const p=stAt(T.p,q.t,3)||[-2,0,0],w=stWorld(q,p[0],p[1],p[2]),r=stAt(T.r,q.t,3)||[0,0,0],vis=T.v.length?stAt([[-1,1,'j'],...T.v.map(k=>[k[0],k[1],'j'])],q.t,1):[1],at=q[T.look&&stAtLook(T.look,q.t)||'V'],A=cxAl;
  q.C={x:w.x,y:Math.max(0,w.y),z:w.z};A.x=q.C.x;A.y=q.C.y;A.z=q.C.z;if(at&&Math.hypot(at.x-A.x,at.z-A.z)>.2)A.face=Math.atan2(at.x-A.x,at.z-A.z);q.fC=A.face;A.fade=vis&&vis[0]===0?1:0;const R=A.M.m.userData.rig;if(R)R.xo={ry:r[0],rx:r[1],rz:r[2]};
  q.ci.C=q.ci.C||0;const rt=q.rate||1;while(q.ci.C<T.c.length&&T.c[q.ci.C][0]<=q.t){const c=T.c[q.ci.C++];stAct(2,c[1],(c[2]||400)/Math.min(1.6,Math.max(.25,rt)),c[3]||{})}for(const g of T.g)if(q.t>=g[0]&&q.t<g[1]&&(q.gC=(q.gC||0)-(q.dt||.016))<=0){q.gC=.045;afterImage(2,q.col2,.3)}}}
const stAtLook=(L,t)=>{let k=null;for(const q of L)if(q[0]<=t)k=q[1];return k};
{const o=stStop0;stStop0=function(){const q=ST.on;o();if(q&&q.D.C)cxAllyOff()}}
/* hands the second monster in, plays it */
const cxFilmTeam=(s,i)=>{cxAllyOn(s,i);return cxAl};
const CX_DUOS=['cxCatch','cxCrossing','cxElevator'];
const cxDuoPick=s=>{let k=pickOf(CX_DUOS);if(k===ST.last.cxduo)k=CX_DUOS[(CX_DUOS.indexOf(k)+1)%3];ST.last.cxduo=k;return k};
const cxDUO=(id,o,f)=>{const D={tag:['cxduo'],...o};const F=new Film(D);D.C={p:[],r:[],c:[],g:[],v:[],look:[]};f(F);D.C.p.sort((a,b)=>a[0]-b[0]);D.C.c.sort((a,b)=>a[0]-b[0]);STUNT(id,D)};
/* 1. nobody drops the ball. The ball has opinions */
cxDUO('cxCatch',{d:5.1,name:'PASS THE PARCEL'},f=>{
  f.D.C.look=[[0,'V']];
  f.ev(0,'dark',.3,'col').ev(.02,'cry','A').at('A',0,-.2).at('V',0,1).at('C',0,3.6,0,3.4).at('C',.3,3.9,0,0,'i').at('C',1.5,3.9).act('C',0,'flip',330).act('C',.34,'stance',900).ev(.3,'crater','C',.45).act('A',0,'stance',500).ev(.3,'snd','boom').act('V',0,'cxDizzy',900);
  f.shot(0,{at:[3.8,0,1],yaw:64,r:4.2,h:-.5,fov:50,to:{r:3.4,ly:-.1}}).shot(.52,{yaw:-34,r:3.4,h:.1,fov:42,to:{yaw:-16,r:3}});
  f.act('A',.6,'grab',300).at('A',.62,-.2).at('A',.78,.1,0,0,'i').act('V',.76,'held',500).act('A',.98,'swing',420).at('V',.8,1).rot('A',.96,0).rot('A',1.34,12.566,0,0,'i').at('V',.98,.98,0,.3).at('V',1.16,-.9,.0,.6).at('V',1.34,1,0,.9).ev(1.0,'snd','whirl').act('A',1.32,'hurl',420,{at:.4}).ev(1.34,'snd','launch');
  f.at('V',1.62,3.15,0,1.1,'l').act('V',1.34,'tumble',420).trail('V',1.34,1.62,'col');
  f.blow('C',1.62,'highkick',420).ev(1.62,'hit',3,{r:'tumble',ms:600,u:[-1,.01]}).at('V',1.92,.75,0,1.2,'l').ev(1.6,'arc','C',{r:1.3});
  f.shot(1.02,{yaw:20,r:4,h:-.3,fov:50,roll:-6,to:{yaw:34,roll:4}}).shot(1.44,{at:[3.3,0,1],yaw:70,r:3,h:-.2,fov:48,roll:6,to:{r:2.7}});
  f.hit(1.92,'palm',3,{v:'tumble',vms:500,ms:460}).at('V',2.2,3.15,0,1.4,'l').blow('C',2.2,'spinkick',420).ev(2.2,'hit',3,{r:'launched',ms:500}).at('V',2.44,1.1,0,1.7,'l').hit(2.44,'upper',3,{v:'launched',vms:900,ms:460}).trail('V',1.7,2.5);
  f.at('C',1.9,3.8).at('C',2.4,3.6);f.shot(1.78,{yaw:-8,r:5.4,h:-.1,ly:.1,fov:52,to:{yaw:6,r:5}}).shot(2.36,{at:'V',yaw:-30,r:3,h:-.9,fov:50,roll:8,to:{r:3.8}});
  f.at('V',2.86,2,0,4.1,'o').at('V',3.3,2,0,4.2);
  f.at('A',2.5,.1).at('A',2.62,.1,0,0).at('A',3.02,1.05,0,4.1,'o').at('A',3.3,1.05,0,4.2).at('C',2.62,3.6).at('C',3.02,2.95,0,4.1,'o').at('C',3.3,2.95,0,4.2).act('A',2.6,'dash',400).act('C',2.6,'dash',400).ev(2.62,'dust','A',1).ev(2.62,'dust','C',1).ev(2.64,'snd','dash').ev(2.64,'lines',.3,90,20).ev(2.7,'world',{a:'col',b:'col',dir:'up',sp:2});
  f.trail('A',2.62,3.0,'col').shot(2.72,{at:[2,0,2.6],yaw:8,r:5.4,h:-1.2,fov:56,to:{ly:.7,h:-.6,r:4.8}}).shot(3.06,{at:'V',yaw:0,r:2.7,h:.1,fov:44,to:{r:2.1}});
  f.ev(3.2,'glint','V',2).act('A',3.12,'axe',560,{at:.05}).act('C',3.12,'axe',560,{at:.05}).ev(3.4,'hit',4,{r:'limp',ms:500}).ev(3.4,'burst','V',2.2,{c:'col'}).at('V',3.4,2,0,4.1).at('V',3.62,2,0,0,'i').ev(3.62,'crater','V',1.7).ev(3.62,'world',0).ev(3.62,'light').ev(3.62,'flash',.5,80).act('V',3.6,'floored',1500,{keep:1});
  f.at('A',3.6,1.05,0,3.9).at('A',4.05,-.3,0,0,'i').at('C',3.6,2.95,0,3.9).at('C',4.05,4.2,0,0,'i').act('A',3.62,'backflip',440).act('C',3.62,'backflip',440).act('A',4.1,'cool',1000).act('C',4.1,'cool',1000).ev(4.05,'dust','A',.8).ev(4.05,'dust','C',.8);
  f.shot(3.5,{at:[2,0,.6],yaw:30,r:5,h:.9,fov:50,to:{r:5.6}}).shot(4.06,{at:[2,0,.7],yaw:-10,r:6,h:-.35,fov:46,to:{yaw:6,r:5.4}});
  f.slow(3.14,3.38,.4)});
/* 2. they cross in the middle, over and over, and only at the end does it notice */
cxDUO('cxCrossing',{d:5,name:'CROSSED STREETS'},f=>{
  f.D.C.look=[[0,'V']];f.act('V',0,'cxDizzy',1500).at('V',0,1);
  f.ev(0,'dark',.18,'col').at('A',0,-1.4,-1.1).at('C',0,-1.4,1.3).at('A',.8,-1.4,-1.1).at('C',.8,-1.4,1.3).act('A',0,'power',700).act('C',.05,'power',700).ev(.1,'snd','power').ev(.2,'ring','A',2,{flat:1,c:'col'}).ev(.2,'ring','C',2,{flat:1}).ev(.02,'cry','A');
  f.shot(0,{at:[-1.4,0,.6],yaw:66,r:3.6,h:-.35,fov:50,to:{r:2.9}}).shot(.46,{at:[-1.2,0,.8],yaw:-120,r:4.2,h:.3,fov:46,to:{r:3.6}});
  const P=[[3.2,1.2,3.2,-1.2],[-1.2,1.3,-1.2,-1.3],[3.3,-.2,1,-2.4],[-1.3,.2,1,2.4],[3.2,1.3,3.2,-1.3]];let t=.86;f.ev(.84,'world',{a:'col',b:'col',sp:3}).ev(.84,'light');
  P.forEach((k,i)=>{const d=.12,g=.17;f.at('A',t,...(i?[P[i-1][0],P[i-1][1]]:[-1.4,-1.1])).at('A',t+d,k[0],k[1],i%2?.5:0,'l').at('C',t+.07,...(i?[P[i-1][2],P[i-1][3]]:[-1.4,1.3])).at('C',t+.07+d,k[2],k[3],i%2?0:.5,'l').act('A',t-.02,['fly','sweep','spinkick'][i%3],280,{at:.2}).act('C',t+.05,['spinkick','fly','sweep'][i%3],280,{at:.2});
    f.ev(t+d*.5,'hit',1,{r:['hurtH','hurtB','hurtH2'][i%3],ms:200,stop:.01,snd:'whirl'}).ev(t+d*.5+.07,'hit',1,{r:['hurtB','hurtH2','hurtH'][i%3],ms:200,stop:.01,snd:'whipcrack',u:[-1,.2]}).ev(t+.02,'snd','dash').ev(t+d*.5,'lines',.1,i%2?20:-20,14);t+=d+g*(1-i*.08)});
  f.trail('A',.86,t,'col');f.D.C.g.push([.9,t]);
  f.shot(.84,{yaw:-8,r:4.8,h:.9,fov:52,roll:6,to:{yaw:22,roll:-6}}).shot(1.42,{at:'V',yaw:52,r:3.8,h:-.5,ly:.2,fov:54,roll:-8,to:{yaw:20}}).shot(1.96,{at:'V',yaw:-26,r:4.6,h:1.5,fov:50,to:{yaw:10,r:4}});
  /* past it, backs turned. a breath */
  f.at('A',t+.02,3.2,1.3).at('A',t+.12,2.7,.55).at('C',t+.02,3.2,-1.3).at('C',t+.12,2.7,-.55).rot('A',t+.1,0).rot('A',t+.2,PI).act('A',t+.1,'cool',1700).act('C',t+.1,'cool',1700).ev(t+.06,'world',0).ev(t+.06,'dark',.16,[.8,.7,1]).act('V',t,'cxDizzy',900);f.D.C.r.push([t+.1,0,0,0,'s'],[t+.2,PI,0,0,'s']);
  f.shot(t+.08,{at:[2.8,0,.75],yaw:104,r:2.7,h:-.15,ly:.05,fov:44,to:{r:2.2}});const e=t+.95;f.ev(e-.2,'glint','V',2.4);
  for(let i=0;i<4;i++)f.ev(e+i*.07,'hit',2,{r:'hurtB',ms:160,stop:.02}).ev(e+i*.07,'spk','slash','V',1.5);f.ev(e+.34,'hit',4,{r:'tumble',ms:900}).ev(e+.34,'light').ev(e+.34,'burst','V',2.4,{c:'col'}).ev(e+.36,'neg',80).at('V',e+.34,1).at('V',e+.8,.4,0,1.9,'o').at('V',e+1.15,-.3,0,0,'i').act('V',e+1.14,'floored',900,{keep:1}).ev(e+1.15,'crater','V',.9);
  f.shot(e-.24,{at:'V',yaw:-14,r:3.4,h:-.3,fov:46,to:{r:3}}).shot(e+.34,{at:[1.3,0,.9],yaw:-60,r:5.4,h:-.4,fov:52,to:{r:6.2}});f.D.d=e+1.7});
/* 3. one of them is the lift */
cxDUO('cxElevator',{d:6,name:'GOING UP'},f=>{
  f.D.C.look=[[0,'A'],[.9,'V']];f.act('V',0,'cxDizzy',1700).at('V',0,2.3);
  f.ev(0,'dark',.35,'col').at('A',0,-.2).at('C',0,-2.8,0,0).at('C',.12,-2.8).at('C',.5,-.95,0,.55).at('C',.62,-.2,0,1.25,'o').act('C',.08,'run',420).act('A',.2,'lift',900,{at:.05}).ev(.12,'snd','dash').ev(.62,'snd','block').ev(.62,'dust','A',.8).act('C',.58,'land',240);
  f.shot(0,{yaw:-20,r:4.6,h:-.3,fov:48,at:[-.6,0,.8],to:{yaw:6,r:3.8}}).shot(.6,{at:[-.2,0,1.2],yaw:36,r:3.2,h:-.9,ly:.2,fov:50,to:{r:2.8}});
  f.at('A',.9,-.2).at('C',.95,-.2,0,1.15).at('C',1.06,-.2,0,1.5,'i').at('C',1.5,1.2,0,6.2,'o').at('C',2.7,1.5,0,6.5).act('A',.94,'hurl',460,{at:.1}).act('C',1.06,'backflip',520).ev(1.06,'snd','launch').ev(1.06,'crater','A',.7).ev(1.08,'lines',.4,90,24);f.D.C.g.push([1.06,1.5]);
  f.shot(1.02,{at:'C',yaw:16,r:4.4,h:-2,fov:56,roll:8,to:{r:5.2,h:-2.6,roll:-4}});
  f.ev(1.5,'dark',.1,'col').act('C',1.55,'sky',1000).ev(1.6,'orb','C',{life:1.1,r:.85,fwd:0,up:.75}).ev(1.7,'cry','A').ev(1.55,'snd','charge').ev(2.05,'snd','gain').shot(1.52,{at:'C',yaw:-34,r:3.3,h:-.5,ly:.2,fov:46,to:{r:2.4,yaw:-20}});
  /* and the lift goes in underneath */
  f.at('A',1.7,-.2).at('A',2.02,-.2).at('A',2.16,1.35,0,0,'i').act('A',2.0,'dash',200).trail('A',2.0,2.16,'col').hit(2.22,'elbow',2,{v:'hurtB'}).hit(2.4,'upper',3,{v:'launched',vms:900,ms:440}).at('V',2.4,2.3).at('V',2.9,2.35,0,2.1,'o').at('V',3.1,2.35,0,2.2).ev(2.02,'snd','dash').shot(2.04,{yaw:-14,r:3.6,h:-.35,fov:48,at:[1.6,0,.8],to:{yaw:10,ly:.3}});
  f.act('A',2.7,'sky',1400).ev(2.72,'orb','A',{life:.5,r:.5,fwd:0,up:.8});
  f.at('C',2.78,1.5,0,6.5).at('C',2.95,2.35,0,5.6).act('C',2.8,'fire',1500,{at:.05}).shot(2.7,{at:[2,0,3],yaw:6,r:7.6,h:-.6,fov:56,to:{r:7}});
  f.ev(3.02,'glint','V',2.4).ev(3.14,'flash',1,160).ev(3.16,'light').ev(3.16,'world',{a:'col',b:'col',dir:'up',sp:2.6,cut:1}).ev(3.16,'beam','C','V',{w:1.05,life:1.2,far:7.5,fwd:.2}).ev(3.18,'lines',1,88,18);f.D.C.r.push([2.8,0,0,0,'s'],[2.95,0,1.1,0,'s']);
  for(let i=0;i<6;i++)f.ev(3.24+i*.15,'hit',i%2?1:2,{r:i?0:'limp',ms:1300,stop:0,snd:i%2?'hit2':'hit'});f.at('V',3.2,2.35,0,2.2).at('V',4.1,2.35,0,.15,'l').at('A',2.6,1.35).at('A',3.0,.2);
  f.shot(3.2,{at:[2.3,0,2.8],yaw:-24,r:7.2,h:-1,fov:54,roll:-6,to:{yaw:-6,r:6.4,roll:6}}).shot(3.72,{at:'V',yaw:40,r:3.4,h:-.2,fov:54,to:{r:3}});
  f.ev(4.14,'hit',4,{r:'tumble',ms:500}).ev(4.14,'crater','V',2).ev(4.18,'world',0).at('V',4.36,3,0,1.1,'o').at('V',4.62,3.8,0,0,'i').act('V',4.6,'floored',1400,{keep:1});
  f.at('C',4.2,2.35,0,5.6).at('C',4.72,-.1,0,0,'i').at('A',4.3,.2).at('A',4.6,1.1,-.1).act('C',4.24,'flip',480).act('C',4.76,'cool',1000).act('A',4.76,'taunt',1000).ev(4.72,'dust','C',.8);f.D.C.r.push([4.2,0,1.1,0,'s'],[4.3,0,0,0,'s']);
  f.shot(4.22,{at:[2.2,0,.9],yaw:-30,r:6,h:.2,fov:50,to:{r:5}}).shot(4.78,{at:[.5,0,.75],yaw:44,r:3.8,h:-.35,fov:44,to:{r:3.4}});f.slow(2.98,3.14,.5)});

/* ---------- the ground, as a picture ---------- */
const cxGrFrag=`precision highp float;varying vec2 q;uniform float uT,uA,uK,uS;uniform vec3 uDim;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1))+uS)*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(q),e=r+(n(q*3.2)-.5)*.42+(n(q*8.)-.5)*.14;float a=smoothstep(.98,.9,e);if(a<.01)discard;float w=n(q*6.+uT*.12),z=n(q*15.);vec3 c;float A=1.;
if(uK<.5){float k=sin(length(q-vec2(.2,-.1))*34.-uT*5.)*.5+.5,s=smoothstep(.62,.82,n(q*4.+vec2(uT*.25,-uT*.16)));c=mix(vec3(.10,.24,.44),vec3(.26,.52,.78),w)+vec3(.55,.7,.8)*s*.8+k*k*.06;c+=smoothstep(.8,.9,e)*vec3(.22,.3,.36);A=.86;}
else if(uK<1.5){float g=smoothstep(.45,.75,n(q*7.+vec2(uT*.5,uT*.9)));c=mix(vec3(.07,.045,.04),vec3(.2,.1,.06),z)+vec3(1.5,.5,.08)*g*smoothstep(.2,.95,e)+vec3(.9,.2,.02)*smoothstep(.55,.62,z)*.5;A=.9;}
else if(uK<2.5){float k=abs(n(q*5.)-.5),l=smoothstep(.035,.0,k)+smoothstep(.02,.0,abs(n(q*11.)-.5))*.5;c=mix(vec3(.62,.84,.95),vec3(.86,.96,1.),w)+l*.35;c+=smoothstep(.75,.9,n(q*3.+uT*.05))*.25;A=.88;}
else if(uK<3.5){c=mix(vec3(.2,.12,.06),vec3(.42,.27,.15),w*.6+z*.4)+smoothstep(.72,.86,n(q*9.))*.18;A=.94;}
else{float b=smoothstep(.6,.72,n(q*7.+vec2(0,uT*.3)));c=mix(vec3(.25,.38,.05),vec3(.62,.86,.16),w)+b*vec3(.4,.45,.2)+smoothstep(.82,.92,e)*vec3(.2,.26,.05);A=.88;}
gl_FragColor=vec4(c*uDim,a*A*uA);}`;
const CX_GK={wet:0,fire:1,ice:2,mud:3,slime:4};let cxPlane=null;const cxPatches=[];
function cxPatch(k,x,z,r,life){const g=cxPlane=cxPlane||new THREE.PlaneGeometry(2,2),m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uA:{value:0},uK:{value:CX_GK[k]??0},uS:{value:Math.random()*9},uDim:U.uDim},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:cxGrFrag}));m.rotation.x=-PI/2;m.position.set(x,.035+cxPatches.length*.004,z);m.scale.setScalar(.01);m.renderOrder=1;stage.scene.add(m);const p={k,x,z,r,t:life,a:0,m,sc:stage.scene};cxPatches.push(p);return p}
const cxPatchDrop=p=>{if(p.m.parent)p.m.parent.remove(p.m);p.m.material.dispose();const i=cxPatches.indexOf(p);if(i>=0)cxPatches.splice(i,1)};
/* things in the air: rain, wind, fog, and what rises from the ground */
function cxGrTick(dt){
  if(!arena.on||!B){while(cxPatches.length)cxPatchDrop(cxPatches[0]);return}const still=isStill.matches,pa=BW&&BW.pause?0:dt;
  for(let i=cxPatches.length-1;i>=0;i--){const p=cxPatches[i];if(p.sc!==stage.scene){cxPatchDrop(p);continue}if(BW)p.t-=BW.cine?0:pa;const on=p.t>0;p.a+=((on?1:0)-p.a)*Math.min(1,dt*5);if(!on&&p.a<.03){cxPatchDrop(p);continue}const u=p.m.material.uniforms;u.uT.value+=pa;u.uA.value=p.a;p.m.scale.setScalar(p.r*(.55+.45*p.a));
    if(still||!pa)continue;const R=()=>{const a=Math.random()*6.283,r=Math.sqrt(Math.random())*p.r*.82;return{x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r}};
    if(p.k==='fire'&&Math.random()<dt*16*p.r){const q=R();arena.glow.add({...q,y:.12,vy:1.5+Math.random(),life:.45+Math.random()*.25,size:.34+Math.random()*.2,grow:-.4,cell:'flame' in FXC?'flame':'glow',col:Math.random()<.4?[1,.8,.3]:[1,.42,.08]})}
    if(p.k==='wet'&&Math.random()<dt*2.2){const q=R();arena.glow.add({...q,y:.08,vy:.7,g:2,life:.35,size:.1,cell:'spark',col:[.6,.85,1]})}if(p.k==='ice'&&Math.random()<dt*3){const q=R();arena.glow.add({...q,y:.1,vy:.25,life:.7,size:.14,cell:'star',col:[.8,.95,1]})}if(p.k==='slime'&&Math.random()<dt*2.4){const q=R();arena.sol.add({...q,y:.08,vy:.5,life:.5,size:.16,cell:'orb',col:[.62,.86,.16]})}}
  const g=BW?BW.wind>0?'wind':BW.fog>0?'fog':null:B.b.gd&&B.cxG,w=B.cxWx;
  if(still||!pa)return;
  if(g==='fog'&&Math.random()<dt*9){const a=Math.random()*6.283,r=1+Math.random()*4.6;arena.smk.add({x:Math.sin(a)*r,y:.3+Math.random()*1.1,z:Math.cos(a)*r*.8,vx:.25,life:2.2,size:1.5,grow:.5,cell:'smoke',col:[.86,.84,.92],a:.34})}
  if(g==='wind'||w==='gale'){const d=BW&&BW.wd||[1,.2];if(Math.random()<dt*20)arena.glow.add({x:-d[0]*6+(Math.random()-.5)*7,y:.2+Math.random()*2.6,z:-d[1]*6+(Math.random()-.5)*7,vx:d[0]*13,vz:d[1]*13,life:.8,size:.12,tall:.5,cell:'spark',col:[.8,1,.92]});if(Math.random()<dt*7)arena.sol.add({x:-d[0]*5+(Math.random()-.5)*6,y:.3+Math.random()*1.6,z:-d[1]*5+(Math.random()-.5)*6,vx:d[0]*8,vz:d[1]*8,vy:.4,life:1.1,size:.14,cell:'shard',col:[.55,.8,.4],spin:9})}
  if(w==='rain')for(let i=0;i<3;i++)if(Math.random()<dt*42)arena.glow.add({x:(Math.random()-.5)*11,y:5,z:(Math.random()-.5)*8,vy:-13,life:.37,size:.16,tall:3.4,cell:'glow',col:[.4,.6,.9]});
  if(w==='heat'&&Math.random()<dt*10)arena.glow.add({x:(Math.random()-.5)*9,y:.1,z:(Math.random()-.5)*6,vy:1.1,life:1,size:.2,cell:'spark',col:[1,.6,.2]});if(w==='aurora'&&Math.random()<dt*8)arena.glow.add({x:(Math.random()-.5)*12,y:2.4+Math.random()*2,z:-3-Math.random()*2,vx:.4,life:1.4,size:.9,tall:2,cell:'glow',col:Math.random()<.5?[.1,.4,.28]:[.26,.14,.42]});if(w==='dusk'&&Math.random()<dt*5)arena.smk.add({x:(Math.random()-.5)*10,y:.2,z:(Math.random()-.5)*6,life:2,size:1.2,grow:.3,cell:'smoke',col:[.2,.13,.3],a:.4});
}

/* ---------- what the new events look like in a turn ---------- */
const CX_PLAY={
  async cxBreak(e){const s=e.side,P=arena.pose[s];noButtons();home(s);cut('hit',s,{dim:.34,tint:[.7,.85,1],again:1});snd('snap');snd('smash');arena.stop=.1;arena.punch=1;cxCrack(s);const p=body(s);fxRing(p,2.6,[.7,.95,1]);fxShards(p,axes(1-s).u,22,{col:[.7,.95,1]});act(s,cxKnee(s),30000,{keep:1});P.cxb=1;plate(s);pow(s,'big',true);callOut(s,'BROKEN','#9ff0ff');if(s)cxTip('guts');await T(560)},
  async cxUp(e){const s=e.side,R=rigOf(s);arena.pose[s].cxb=0;if(R&&R.clip&&/^cx(Kn|Di)/.test(R.clip.n))act(s,'getup' in ROLE_BASE&&kHuman(famOf(torsoOf(s)))?roleOf(s,'getup'):'hop',420);plate(s);await T(90)},
  async cxFlow(e){const P=arena.pose[e.side];P.cxf=e.fl;plate(e.side);if(e.up){callOut(e.side,'FLOW '+['','I','II','III'][e.fl],'#ffd84a');snd('beat',2+e.fl*2);ring(e.side,CX_FC[e.fl],true);if(!e.side)cxTip('flow')}},
  async cxGround(e){B.cxG=e.k;for(const p of cxPatches)p.t=0;if(e.k in CX_GK){cxPatch(e.k,0,0,tallView()?2.4:3.5,99);const p=cxPatches[cxPatches.length-1];cut('wide',0,{move:300,dim:1});snd({wet:'bubble',fire:'burp',ice:'chime',mud:'thud',slime:'blat'}[e.k]||'thud');dustWall(p.x,p.z,1.6,0)}else if(e.k)snd('whirl');cxGrTag();if(e.k){cxTip('ground');await T(260)}},
  async weather(e){B.cxWx=e.k;if(e.k)await T(200)},
  async cxAssist(e){const s=e.side;$('acts').replaceChildren();arena.orb=null;home(0);home(1);cut('duel',1-s,{dim:.8,again:1});await cxLeap(s,e.i,e.kind,A=>{if(e.kind==='hit'){const at=front(body(1-s),.4);jolt(s,1-s,{stop:.09,vib:.07,kick:.18,punch:.8,shake:.18});snd('big');boom(at,e.t,1);burst(at,e.t,14);act(1-s,'knock',700,{at:.05});arena.air=Promise.resolve()}})},
  async cxFilm(e){
    const s=e.side,v=1-s,duo=e.duo>=0,P=arena.pose[v];noButtons();arena.orb=null;home(0);home(1);dim(1);let part=0;const h1=e.h1??e.h0,sh=(w,last)=>{part+=w;P.hpv=last?h1:Math.max(h1,Math.round(e.h0-(e.h0-h1)*Math.min(1,part)));tickHp(v)},m={n:duo?'Together':'Follow-up',p:70,t:[e.t,e.t2||e.t],fx:[],d:'slam',acc:100,c:0};
    if(isStill.matches||S.fast&&!duo){cut('duel',v,{dim:.6});if(duo)await cxLeap(s,e.duo,'hit',()=>{jolt(s,v,{stop:.12,kick:0,punch:.6});snd('big');boom(front(body(v),.4),e.t2,1)});await assault(s,m,260);jolt(s,v,{stop:.14,vib:.08,kick:.2,punch:.9,shake:.2});snd('smash');boom(front(body(v),.4),e.t,1.3);sh(1,1);act(v,'knock',700)}
    else{let id;if(duo){cxAllyOn(s,e.duo);id=cxDuoPick(s);if(!s)cxTip('duo');snd('power');callOut(s,STUNTS[id].name,'#ffd84a')}else id=stPick('clashwin',s)||'clashWinA';await stPlay(id,s,{m,hit:sh});cxAllyOff();if(!B)return}
    if(!B)return;arena.stop=0;home(s);home(v);const ko=actor(v).c.hp<=0&&h1<=0;arena.pose[v].cxb=0;act(v,roleOf(v,'floored'),900,{keep:1});cut('hit',v,{dim:1,again:1});await T(200);if(B&&!ko)act(v,roleOf(v,'getup'),600);arena.air=Promise.resolve()},
  async cxPhase(e){
    const s=1,c=actor(s).c;noButtons();home(0);home(1);const R=rigOf(s);if(R)R.stop();cut('hero',s,{dim:.14,tint:[1,.25,.3],again:1});snd('heart');act(s,'look',700);await T(420);if(!B)return;stFlash(.7,90,'255,60,60');snd('power');snd('boom');cry(c,'angry');act(s,'powerup',1200);arena.lines=.7;arena.shake=isStill.matches?0:.35;for(let i=0;i<3;i++)ring(s,[[.8,.1,.12],[.5,.05,.3],[.9,.4,.1]][i],true);cxCrack(s,1.3);line(`${nameOf(c)} has stopped being polite.`,1);cxTip('phase');await T(720);dim(1);plate(s)}
};
const CX_FC=[[.4,.4,.4],[.45,.8,1],[.7,.55,1],[1,.8,.25]];
{const o=play;play=async function(ev){let seg=[];const run=async()=>{if(seg.length){const q=seg;seg=[];await o(q)}};for(const e of ev){const f=CX_PLAY[e.k];if(!f){seg.push(e);continue}await run();if(!B)return;if(!B.skip)await f(e);if(!B)return}if(seg.length||!ev.length)await run()}}
/* offered, for a moment: the hand-off to defAsk means Z and C reach us in every system */
function cxFollowAsk(q){
  const auto=S.timing==='auto',ms=auto?650:S.timing==='relaxed'?5200:2600,al=q.duo>=0?B.b.s[0].team[q.duo].c:null;arena.dbOn=0;dbQ=[];line(al?`It is wide open. Go in, or go in together with ${nameOf(al)}?`:'It is wide open!',0);cam.beat=1;snd('alert');
  return new Promise(res=>{let done=0;const end=k=>{if(done)return;done=1;bpClear(t);if(defAsk===A)defAsk=null;noButtons();res({k:k==='c'&&al?'c':'z'})},A={want:'z',hit:k=>{if(k==='x')return;end(k)}},t=bpTimer(()=>end(auto&&al?'c':'z'),ms);defAsk=A;
    const b=(k,n,c)=>el('button',{style:`--c:${c}`,onpointerdown:e=>{e.preventDefault();e.stopPropagation();end(k)},onclick:e=>{if(e.detail===0)end(k)}},el('u'),el('b',k.toUpperCase()),el('span',n));$('acts').replaceChildren(el('div.beat.dgb',b('z','Follow-up','#ffd83a'),al?b('c','Duo with '+nameOf(al),'#ff6a5a'):null));
    for(const u of $('acts').querySelectorAll('u'))if(u.animate)u.animate([{inset:'-16px',opacity:1},{inset:'3px',opacity:1}],{duration:ms,fill:'forwards'})});
}
{const o=combo;combo=q=>q.kind==='cxfol'?cxFollowAsk(q):o(q)}
{const o=specAct;specAct=(q,sk)=>q.kind==='cxfol'?{k:q.duo>=0&&Math.random()<.6?'c':'z'}:o(q,sk)}
async function cxDoAssist(i,kind){if(!B||!B.wait||!B.b.cxCan(0))return;B.wait=false;$('acts').replaceChildren();const b=B.b;b.cxAssist(0,Number.isInteger(i)?i:undefined,kind);let g=b.cxAfter(0),n=g.next();await play(b.flush());while(!n.done&&B){n=g.next(await cxFollowAsk(n.value));await play(b.flush())}if(!B)return;b.downs();await play(b.flush());if(!B)return;if(b.over)return finish();if(b.needSwap){B.wait=true;return swapMenu(true)}menuBack()}
{const o=finish;finish=async function(){const K=B&&B.cxM;cxAllyOff();while(cxPatches.length)cxPatchDrop(cxPatches[0]);cxCracks.length=0;if(ST.on&&!BW)ST.on=null;try{return await o()}finally{if(K)for(const k in K)freeModel(K[k].m)}}}

/* ---------- tempers ---------- */
/* hold: how long it stands there. fly: glint to contact. parts: more or fewer. feint: the chance of a fake. beat: the rhythm of the holds in one string */
const CX_TEMPER={
  fierce:{n:'Hothead',t:'fast, and always one more than you expect',hold:.8,fly:.96,parts:1,beat:[1,.8,.75,.7]},
  cocky:{n:'Show-off',t:'likes to fake it first. Wait for the flash',hold:1.05,feint:.55},
  goofy:{n:'Clown',t:'long, short, long. There is no rhythm, that is the joke',hold:1,beat:[1.45,.62,1.5,.7]},
  shy:{n:'Lurker',t:'waits. And waits. Do not twitch',hold:1.6,fly:.95,parts:-1},
  sleepy:{n:'Dozer',t:'slow, and all of it in one go',hold:1.75,fly:1.1,parts:-2},
  regal:{n:'Duchess',t:'never the same twice in one string',hold:1.05,mix:1},
  bouncy:{n:'Straight arrow',t:'does what it says',hold:1}};
const cxTemper=()=>{const R=rigOf(1);return CX_TEMPER[R&&R.persona]||CX_TEMPER.bouncy};
/* the same reading game as in dodge.js, with a head behind it. The rule stays: the sign is true, and from the glint to the blow is always one beat */
defend=async q=>{
  const m=q.m,melee=isMelee(1,m),first=dgKind(m,melee),tm=timing(),auto=tm.auto,ez=relaxed_(),me=B.b.a(0),foe=B.b.a(1),sm=B.opt.smart||B.opt.boss||B.opt.duel,H=cxTemper(),ph=B.b.cxPh,wise=sm||foe.c.lv>=9;
  /* on its knees: there is nothing to press */
  if(me.bk){line(`${nameOf(me.c)} cannot get out of the way!`,1);return{block:0,k:1}}
  const near=(ez?370:250),great=ez?98:58,n=clamp(dgParts(m)+(wise?H.parts||0:0)+(ph&&m.p>=60?1:0),1,m.p>=60?4:2);let win=(ez?240:142);
  const all=melee?['count','jump']:m.d==='wave'?['jump','side']:['side','count','jump'],kinds=[first];for(let i=1;i<n;i++)kinds.push(H.mix||ph?all[(all.indexOf(first)+i)%all.length]||first:first);
  const fast=clamp(eff(foe,'spd')/Math.max(1,eff(me,'spd')),.75,1.35),fogged=B.b.gd&&B.b.gd.k==='fog',pace=(ez?1.3:auto?.7:1)/(.8+.2*fast),beat=i=>H.beat?H.beat[i%H.beat.length]:1,
    hold0=430*pace*(wise?H.hold:1+(H.hold-1)*.4)*(ph?.88:1)*beat(0),fly0=(melee?385:{beam:380,swarm:430,wave:450,burst:450,bolt:380}[m.d]||400)*pace*(H.fly||1);
  let want=first,D=DG[want];arena.dbOn=0;arena.real=1;const wind=(ms,go)=>act(1,isBD(m)?'backup':dgWind[want],ms,{keep:1});if(!melee)slide(1,0);const sign=k=>{want=k;D=DG[k];dgTell.s=k;dgTell.t0=bpNow()+(fogged?160:0);dgTell.go=0};
  /* a fake: up goes the arm, down goes the arm, and it looks pleased with itself */
  let fooled=0;const fk=wise&&Math.random()<(H.feint||0)+(ph?.2:0)&&!auto;
  if(fk){cut('hero',1,{dim:.72,tint:tcol(m.t[0])});act(1,dgWind[pickOf(all)],420,{keep:1});snd('alert');dgTell.s=null;line(`${nameOf(foe.c)} winds up...`,1);const A={want:'?',hit:()=>{if(!fooled){fooled=1;callOut(0,'FOOLED','#ffb04a');snd('miss')}}};defAsk=A;await wait((ez?520:360)+Math.random()*160);if(defAsk===A)defAsk=null;if(!B)return{block:0,k:1,shown:1};act(1,pickOf(['no','laugh','shrug']),420);callOut(1,'KIDDING','#ffd0a0');snd('boing');cxTip('temper');await wait(ez?460:300);if(!B)return{block:0,k:1,shown:1}}
  sign(first);cut('hero',1,{dim:.72,tint:tcol(m.t[0])});wind((ez?420:300)+hold0);cry(foe.c,'angry',{vol:.5});snd('alert');if(!melee){arena.orb={s:1,m,n:3,k:.1};snd('charge',.5)}await wait(ez?420:auto?200:300);if(!B)return{block:0,k:1,shown:1};if(fooled)win*=.85;
  let btn=dgBtns(want);line(D.say,1);slide(1,reachOf(1)*(melee?.6:.52));cut('read',0,{dim:.8});crew(0,'gasp',600);
  let k=0,clean=0,ripos=0;const allC=kinds.every(x=>x==='count');
  for(let i=0;i<n;i++){
    if(kinds[i]!==want){sign(kinds[i]);btn=dgBtns(want);line(D.say,1)}
    const hold=i?(melee?300:320)*pace*beat(i)*(sm&&!H.beat&&Math.random()<.3?1.35:1):hold0,fly=i?Math.min(fly0,(melee?345:380)*pace):fly0,gap=hold+fly,t0=bpNow(),due=t0+gap;arena.ring={tgt:0,t0,gap,red:want==='count',def:1};
    if(i){dgTell.t0=t0;wind(hold);if(!melee)arena.orb={s:1,m,n:3,k:.1}}dgGather(tcol(m.t[i%m.t.length]),hold);const w0=want;
    const shot=(async()=>{const R=reachOf(1),st=R*(melee?i?.66:.6:.52);if(i&&melee){const P1=arena.pose[1],h=Math.hypot(P1.x||0,P1.z||0);await tween(hold,q=>slide(1,h+(st-h)*Math.min(1,q*2.2)),1)}else await wait(hold);if(!B)return;dgGo();const ms=Math.max(60,due-bpNow());
      if(!melee)return assault(1,m,ms,{hold:i<n-1?90:220});
      const cl=dgStrike(1,w0,i),h=HITP[cl]||.46,at=w0==='jump'?.1:.2;act(1,cl,Math.max(320,ms/(h-at)*.92),{at:Math.max(at,h-ms/Math.max(320,ms/(h-at)*.92))});snd('dash');cam.blur=.2;await tween(ms,q=>{const e=q<.25?q*.4:.1+(q-.25)/.75*.9;slide(1,st+(R-st)*e,w0==='jump'?0:Math.sin(q*PI)*.18*(1-(i?.5:0)))},1)})();
    const r=await new Promise(res=>{let over=0,free=fooled?0:1;const end=v=>{if(over)return;over=1;bpClear(late);if(defAsk===A)defAsk=null;res(v)},late=bpTimer(()=>end({k:null,d:999}),gap+near+16+Math.max(0,t0-bpNow())),A={want:D.k,hit:(key,ts)=>{const d=ts-due;if(d<-near){if(free){free=0;return}if(d<-near*1.7)return}const b=btn[key];if(b){b.classList.add(key===D.k?'got':'bad');bpTimer(()=>b.classList.remove('got','bad'),190)}
        if(key===D.k&&d>=-win*1.3&&d<=win*.9||auto){if(want!=='count')dgMove(want,i<n-1?330:460);else act(0,'parry',360)}else if(key!=='c')dgMove(DG_K[key],420);end({k:key,d})}};defAsk=A;
      if(!auto&&B.b.qtArm)B.b.qtArm(A,end,due,m);
      if(auto)bpTimer(()=>defAsk===A&&A.hit(Math.random()<.86?D.k:D.k==='x'?'z':'x',due+(Math.random()<.4?10:80)),Math.max(0,gap-40));const u=btn[D.k]&&btn[D.k].querySelector('u');if(u&&u.animate){u.getAnimations().forEach(a=>a.cancel());u.animate([{inset:'-26px',opacity:0},{inset:'-16px',opacity:1,offset:.25},{inset:'3px',opacity:1}],{duration:gap,fill:'forwards'})}});
    const at=arena.ring?ringAt(arena.ring):body(0),off=Math.abs(r.d),good=r.k===D.k&&r.d>=-win*1.3&&r.d<=win*.9,pf=good&&off<=great,gl=!good&&r.k!==null&&off<=near;await wait(Math.max(0,due-bpNow()));if(!B)return{block:0,k:1,shown:1};arena.ring=null;
    if(r.qt!=null){if(r.qt===0)clean++;else k+=r.qt/n}
    else if(good){clean++;snap_(at,pf?'#8cf4ff':D.c,pf);callOut(0,pf?'PERFECT':{jump:'JUMPED',side:'DODGED',count:'COUNTER'}[want],pf?'#8cf4ff':D.c);crew(0,'cheer',600);
      if(want==='count'){ripos+=pf?1.35:1;arena.off=i;if(melee){const set=STRIKES[arena.mon[0].m.userData.f.torso]||STRIKES.biped;arena.clipNext=armed(0)?null:set.find(c=>['uppercut','kick','headbutt','overhead'].includes(c))||set[0];jab(0,{...m,t:[typesOf(me.c)[0]]},0,i===n-1,i+1,n);arena.clipNext=null}else{act(0,'parry',420);snd('lock',2);SPK.guard(front(body(0),.6),true);const a=body(0),z=body(1);tween(190,u=>flyShot(m,a,z,u),1).then(()=>B&&(boom(z,m.t[0],.6),act(1,'flinch',300),snd('hit')))}}
      else{snd(pf?'lock':'miss',2);if(pf){arena.slow=.16;arena.lines=.1}}}
    else{const g=gl?.5:1;k+=g/n;if(r.k!==null&&!gl)callOut(0,r.d<0?'EARLY':'LATE','#ff7a8a');else if(gl)callOut(0,r.k!==D.k?'WRONG WAY':'GLANCED','#ffd0a0');if(i<n-1){snd('hit');act(0,'flinch',240);jolt(1,0,{stop:.03,vib:.05,kick:.05,punch:.2,shake:.06});boom(front(body(0),.4),m.t[0],.4)}}
    await shot;if(!B)return{block:0,k:1,shown:1};
  }
  dgTell.s=null;defAsk=null;arena.orb=null;arena.real=0;noButtons();if(!melee&&clean<n)home(1);if(clean===n&&want!=='count'&&n>1)pow(0,'block',true);if(clean===n){if(ripos&&want==='count'){await wait(120);act(1,'knock',620)}else act(1,melee?'stumble':'startle',700);await wait(170);if(Math.hypot(arena.pose[1].x||0,arena.pose[1].z||0)>.3)backOff(1)}
  if(wise)cxTip('temper');return{block:clean===n?2:clean||k<.95?1:0,k:clean===n?0:Math.min(1,k),counter:ripos/n,shown:1};
};
