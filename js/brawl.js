/* Brawl: the same monsters, the same numbers, no turns. Two fighters loose in a round arena.
   Everything a fighter does goes through one small set of inputs, so the player and the computer obey the same rules.
   BW holds the fight; while it exists, director.js asks it where everyone stands. */
let BW=null;
let BWR=6.4;
const BW_G=19,BW_UNIT={n:'Strike',p:50,t:['Normie'],fx:[],d:'slam',acc:100,c:0};
/* start-up, how long it can hit, recovery, reach, damage, push, lift */
const BW_ATK={
  l1:{u:.07,a:.07,r:.13,rc:1.05,k:.13,kb:.8,clip:0},l2:{u:.07,a:.07,r:.14,rc:1.1,k:.13,kb:.8,clip:1},l3:{u:.09,a:.08,r:.2,rc:1.15,k:.16,kb:1.1,clip:2},
  h:{u:.17,a:.09,r:.27,rc:1.25,k:.34,kb:6.2,up:2.6,hv:1,clip:3},launch:{u:.12,a:.1,r:.24,rc:1.2,k:.26,kb:.5,up:8.6,hv:1,la:1,clip:4},
  a1:{u:.06,a:.09,r:.1,rc:1.15,k:.12,kb:.3,air:1,clip:0},a2:{u:.06,a:.09,r:.1,rc:1.15,k:.12,kb:.3,air:1,clip:1},a3:{u:.07,a:.09,r:.12,rc:1.2,k:.14,kb:.3,air:1,clip:2},
  spike:{u:.12,a:.12,r:.24,rc:1.3,k:.36,kb:2.4,up:-13,hv:1,air:1,clip:5},rush:{u:.05,a:.18,r:.26,rc:1.2,k:.24,kb:4,up:2.2,hv:1,clip:6}
};
const BW_NEXT={l1:'l2',l2:'l3',a1:'a2',a2:'a3'},BW_MOST=20;
/* how a held weapon changes the hands: speed, damage, extra reach */
const BW_ARM={gauntlet:[.8,.95,0],whip:[1.12,.95,1.5],waver:[.92,1.15,.35],hammer:[1.4,1.55,.3],spear:[1.02,1.05,.8],scythe:[1.12,1.2,.55],dagger:[.7,.82,0],saw:[1.05,1.5,.25],shield:[1.05,.9,0],odd:[1.05,1.1,.35]};
/* and for the ones that shoot: gap between shots, damage, flight time, range */
const BW_GUN={pistol:[.3,.15,.2,9],auto:[.13,.055,.2,8],shotgun:[.7,.53,.12,3.9],sniper:[1.25,.62,.09,14],launcher:[1.15,.6,.5,10],bow:[.55,.3,.26,11],staff:[.5,.25,.34,9],thrown:[.55,.27,.32,7],yoyo:[.38,.18,.2,4],drone:[.4,.16,.24,9],odd:[.6,.22,.28,6]};
const bwUnit=(s,m)=>{const b=B.b;return b.raw(b.a(s),b.a(1-s),m||{...BW_UNIT,t:[typesOf(b.a(s).c)[0]]}).d};
const bwBig=s=>topOf(s)*.17;
const bwCost=m=>!m.p?25:m.p<=60?30:m.p<=85?40:50;
const bwGun=s=>{const w=armOf(s)||(axeOf(s)?{fam:'staff',notes:1}:null);return w&&(w.far||w.notes)?BW_GUN[w.fam]||BW_GUN.staff:null};
const bwFace=(f,o)=>Math.atan2(o.x-f.x,o.z-f.z);
function bwFighter(s,x,z){return{s,x,z,y:0,vx:0,vy:0,vz:0,face:s?-PI/2:PI/2,st:'idle',t:0,atk:null,hit:0,buf:null,bufT:0,inv:0,cd:0,stun:0,down:0,juggle:0,got:0,guard:0,gp:9,gl:0,dash:0,dcd:0,jumps:0,uses:0,own:undefined,in:{mx:0,mz:0},dot:0,ai:{t:0,plan:[],gt:0,mx:0,mz:0}}}
/* ---------- stage dressing ---------- */
function bwPropMesh(k){const g=new Geo();g.at(0,0,0);if(k==='crate'){g.box(-.4,0,-.4,.4,.76,.4,'board',[.86,.62,.36],{back:1});for(const y of[0,.66])g.box(-.44,y,-.44,.44,y+.1,.44,'board',[.62,.4,.22],{back:1})}else if(k==='barrel'){g.limb([0,0,0],[0,.42,0],.3,.38,'board',[.72,.42,.24],{n:11});g.limb([0,.42,0],[0,.84,0],.38,.3,'board',[.72,.42,.24],{n:11,cap:1});for(const y of[.16,.62])g.limb([0,y,0],[0,y+.07,0],.375,.375,'metal',[.6,.62,.68],{n:11})}else{g.ellipsoid(0,.3,0,.5,.42,.46,'bark',[.62,.6,.6],{seg:9,ring:6,flat:1});g.ellipsoid(.26,.18,.2,.26,.24,.26,'bark',[.54,.52,.54],{seg:7,ring:5,flat:1})}const m=new THREE.Mesh(g.build(),plainMat),o=new THREE.Group();o.add(m,shadowMesh(.62));return o}
function bwProp(x,z,y=0,k){k=k||['crate','rock','barrel','crate'][Math.floor(Math.random()*4)];const o=bwPropMesh(k);o.position.set(x,y,z);o.rotation.y=Math.random()*6;stage.scene.add(o);BW.props.push({k,x,z,y,vy:0,hp:2,o,shake:0})}
const bwFree=(x,z,r=1.1)=>!BW.props.some(p=>Math.hypot(p.x-x,p.z-z)<r)&&!BW.f.some(f=>Math.hypot(f.x-x,f.z-z)<1.6);
function bwScatter(n){for(let i=0,q=0;i<n&&q<90;q++){const a=Math.random()*6.283,r=1.6+Math.random()*(BWR-2.4),x=Math.sin(a)*r,z=Math.cos(a)*r;if(!bwFree(x,z))continue;bwProp(x,z);i++}}
function bwItem(x,z,kind){
  const r=Math.random(),k=kind||(r<.56?'arm':r<.76?'berry':r<.9?'orb':'bomb'),it={k,x,z,y:.5,vy:4.2,t:0,o:null};
  if(k==='arm'){const lv=B.b.a(0).c.lv,L=ARMS.filter(id=>!SWORDS[id].st.hp&&SWORDS[id].p<=700+lv*24);it.id=pickOf(L);const m=new THREE.Mesh(swordGeo(it.id),plainMat);m.scale.setScalar(1.15);m.rotation.z=-.6;it.o=new THREE.Group();it.o.add(m);stage.scene.add(it.o)}
  BW.items.push(it);
}
const bwDrop=o=>{if(!o)return;if(o.parent)o.parent.remove(o);o.traverse(q=>{if(q.isMesh&&!Object.values(swordGeos).includes(q.geometry)&&q.material===plainMat)q.geometry.dispose()})};
function bwBreak(p){p.dead=1;bwDrop(p.o);snd('snap');snd('thud');for(let i=0;i<(isStill.matches?5:16);i++){const a=Math.random()*6.283;arena.sol.add({x:p.x,y:.5+p.y,z:p.z,vx:Math.sin(a)*(1+Math.random()*3),vz:Math.cos(a)*(1+Math.random()*3),vy:2+Math.random()*3,g:10,life:.7,size:.16+Math.random()*.16,cell:'shard',col:p.k==='rock'?[.6,.58,.6]:[.8,.56,.32],spin:9})}dustWall(p.x,p.z,.6,0);if(Math.random()<.78&&BW.items.length<4)bwItem(p.x,p.z)}
/* ---------- weapons picked up off the floor are borrowed: the monster gets its own back ---------- */
function bwArm(s,id){const f=BW.f[s],c=B.b.a(s).c;if(f.own===undefined)f.own=c.w||null;c.w=id;snd('draw');f.uses=SWORDS[id].fam==='auto'?34:14;bwMon(s);plate(s)}
function bwDisarm(s,quiet){const f=BW.f[s];if(!f||f.own===undefined)return;const c=f.c||B.b.a(s).c,o=f.own;f.own=undefined;f.uses=0;c.w=o||undefined;if(!quiet){bwMon(s);plate(s);snd('snap')}}
function bwMon(s){setMon(s,B.b.a(s).c)}
/* ---------- damage: through battle.js, so traits, shields and level gaps mean what they always mean ---------- */
function bwHurt(s,n,why='hit'){const b=B.b,f=BW.f[s];f.frac=(f.frac||0)+n;const k=Math.floor(f.frac);if(k<1)return 0;f.frac-=k;const d=b.hurt(s,k,why);bwEvents();return d}
function bwEvents(){
  const ev=B.b.flush();for(const e of ev){const P=arena.pose[e.side];
    if(e.k==='hp'){P.hpv=e.hp;if(e.amt<0){BW.pop[e.side]+=-e.amt;BW.popT[e.side]=.12}else{pop(e.side,'+'+e.amt,'#7dff9a');snd('heal')}plate(e.side)}
    else if(e.k==='shield'){P.sh=e.left;plate(e.side)}
    else if(e.k==='status'){const R=rigOf(e.side);if(R)R.status=e.s||null;const f=BW.f[e.side];if(e.s)f.stT=8;plate(e.side)}
    else if(e.k==='stage'){ring(e.side,e.n>0?[1,.88,.3]:[.55,.5,1],e.n>0);snd(e.n>0?'cast':'miss');plate(e.side)}
    else if(e.k==='awaken'){P.aw=e.on;if(e.on){snd('power');ring(e.side,[1,.8,.3],true)}plate(e.side)}
    else if(e.k==='swap')BW.swaps.push(e);
    else if(e.k==='level'){const c=B.b.s[0].team[e.i].c;snd('up');toast(`${nameOf(c)} reached level ${e.lv}!`);for(const n of e.got)toast(`${nameOf(c)} learned ${n}!`);for(const m of e.chip){S.chips.push(chipOf(m));toast(`${nameOf(c)} worked out ${m.n}. It goes in your bag as a chip.`)}if(e.i===B.b.s[0].i){arena.pose[0].hpv=undefined;plate(0)}}
    else if(e.k==='msg'&&/critical|passes|reaps|hangs|stays calm|burned|poisoned|chilled|shocked|recovers|shield|rises|back|Something|Click|lands in|worry/i.test(e.s))bwSay(e.s)}
}
const bwSay=s=>{BW.say=s;BW.sayT=2.2};
const bwGain=(s,n)=>{const A=B.b.a(s);A.sp=clamp(A.sp+n,0,100);arena.pose[s].sp=A.sp};
/* ---------- a blow lands ---------- */
function bwLand(s,a,o={}){
  const f=BW.f[s],d=BW.f[1-s],b=B.b,w=armOf(s),A=b.a(s),D=b.a(1-s);if(d.inv>0&&!o.shot)bwNear(1-s,s);if(d.inv>0||d.st==='ko'||d.st==='cine'||D.c.hp<=0)return false;if(!o.shot&&bwTryClash(s,a))return true;const dx=d.x-f.x,dz=d.z-f.z,l=Math.hypot(dx,dz)||1,u=[dx/l,dz/l],at=front(body(1-s),.4),type=typesOf(A.c)[0],heavy=!!a.hv;
  if(has(D,'phase')&&Math.random()<.08){callOut(1-s,'PHASED','#cfe3ff');snd('zip');return false}
  /* a guard raised at the last moment catches the arm instead of taking the blow */
  const facing=Math.cos(d.face-Math.atan2(-dx,-dz))>.1;
  if(!o.shot&&facing&&d.gp<bwCatch()&&['idle','guard','run'].includes(d.st)&&d.y<.1&&f.y<.6)return bwHold(1-s,heavy);
  if(d.guard&&facing&&d.y<.1){const sh=armOf(1-s);bwHurt(1-s,bwUnit(s)*a.k*(sh&&sh.fam==='shield'?.03:.14));d.vx+=u[0]*(heavy?4.6:2);d.vz+=u[1]*(heavy?4.6:2);d.stun=Math.max(d.stun,heavy?.2:.1);bwGain(1-s,3);bwGain(s,1);bwParried(1-s,s,heavy,at);BW.stop=.03;f.hit=1;return true}
  const sc=Math.max(.32,Math.pow(.93,d.got)),crit=Math.random()<.05+(w&&w.crit||0)*.5,arm=o.shot?1:w&&BW_ARM[w.fam]?BW_ARM[w.fam][1]:1;let dmg=bwUnit(s)*a.k*arm*sc*(crit?1.5:1)*(s?BW.hard:1);
  const real=bwHurt(1-s,dmg);if(w&&w.drain&&real)B.b.heal(s,real*w.drain/100);d.got++;d.gotT=1.1;BW.combo[s]=d.got;bwGain(s,heavy?5:3);bwGain(1-s,heavy?4:2.4);f.hit=1;D.hitT=b.turn;
  if(w&&w.fxs&&Math.random()<.16&&(heavy||o.shot))for(const[k,v]of w.fxs)if(FOE_FX.includes(k)&&Math.random()*100<v){b.setStatus(1-s,k);bwEvents()}
  const ko=D.c.hp<=0,up=ko?Math.max(5,a.up||0):a.up||0;d.st=up>2||d.y>.05?'air':'hurt';d.t=0;d.atk=null;d.guard=0;d.stun=(heavy?.42:o.shot?.13:.3)*Math.max(.4,Math.pow(.95,d.got));d.vx=u[0]*a.kb;d.vz=u[1]*a.kb;
  if(d.y>.05||f.y>.05){if(up<0){d.vy=up;d.spike=1}else{d.vy=Math.max(d.vy,up||2.7);f.vy=Math.max(f.vy,2.4)}}else if(up)d.vy=up;if(up>2)d.juggle++;
  /* twenty in a row, nine when it is you, and it is thrown clear, whoever is counting */
  if(d.got>=(s?S.timing==='relaxed'?6:9:BW_MOST)&&!ko){d.st='air';d.y=Math.max(d.y,.05);d.vy=5;d.vx=u[0]*6;d.vz=u[1]*6;d.stun=.3;d.inv=.9;d.got=0;callOut(1-s,'BREAK','#8cf4ff')}
  bwReact(1-s,s,a,heavy,ko);snd(ko?'ko':heavy?a.la?'smash':'big':o.shot?'hit2':BW.t%2<1?'hit':'hit2');if(w&&!o.shot&&ARM_SND[w.fam]){snd(ARM_SND[w.fam]);armTouch(s,at,type,heavy,d.got)}
  BW.stop=Math.max(BW.stop||0,ko?.16:heavy?.08:d.got>1?.026:.04);arena.punch=ko?1.1:heavy?.7:.25;if(!isStill.matches)arena.shake=ko?.3:heavy?.16:.05;arena.pose[1-s].hf=ko||heavy?.85:.32;bwBoom(s,a,at,type,heavy,ko,u,w,crit);if(crit)callOut(1-s,'CRITICAL','#fff04a');if(a.la&&!ko)callOut(1-s,'LAUNCH','#8cf4ff');if(heavy)kickCam(u,.12);
  if(f.uses&&!o.shot&&--f.uses<=0){bwSay('The weapon breaks!');bwDisarm(s)}return true;
}
/* ---------- the hold: caught, turned, thrown. A moment nobody else gets to move in ---------- */
function bwHold(s,heavy){
  const f=BW.f[s],o=BW.f[1-s];f.guard=0;f.gp=9;for(const q of[f,o]){q.st='cine';q.t=0;q.atk=null;q.vx=q.vy=q.vz=0;q.buf=null}f.y=o.y=0;const a=bwFace(f,o);BW.cine={k:'hold',s,t:0,d:1.28,v:Math.floor(Math.random()*3),a,x:f.x,z:f.z,heavy,hit:0,step:0};callOut(s,'COUNTER HOLD','#8cf4ff');snd('lock',2);snd('snap');bwGain(s,14);act(s,'parry',520);act(1-s,'startle',500);cry(B.b.a(1-s).c,'hurt',{vol:.6});arena.lines=.25;return true;
}
function bwCine(dt){
  const c=BW.cine;c.t+=dt;const u=c.t/c.d,s=c.s,f=BW.f[s],o=BW.f[1-s];
  if(c.k==='throw')return bwThrowCine(c,dt,u,s,f,o);
  if(c.k==='hold'){
    const R=.85+bwBig(s)+bwBig(1-s),at=(ang,r,y)=>{o.x=c.x+Math.sin(ang)*r;o.z=c.z+Math.cos(ang)*r;o.y=y};f.x=c.x;f.z=c.z;
    if(u<.22)at(c.a,R,0);
    else if(u<.66){const q=(u-.22)/.44,e=q*q*(3-2*q);if(!c.step){c.step=1;act(s,['spin','uppercut','overhead'][c.v],760);act(1-s,'held',900);for(const p of BW.props)if(Math.hypot(p.x-c.x,p.z-c.z)<2.6)p.o.visible=false;snd('dash');snd('whirl')}
      if(c.v===0)at(c.a+e*PI*2.5,R*(1-.15*Math.sin(q*PI)),Math.sin(q*PI)*1.1);else if(c.v===1)at(c.a+e*PI,R*Math.cos(q*PI*.5+.1),Math.sin(q*PI)*1.3*(1+topOf(s)*.2));else{at(c.a,R*(1-.2*Math.sin(q*PI)),Math.abs(Math.sin(q*PI*2))*1.35);if(q>.5&&c.step===1){c.step=1.5;snd('thud');SPK.put('ring',{x:o.x,y:.4,z:o.z},.9,'gold');arena.shake=.12}}
      f.face=bwFace(f,o);if(Math.random()<dt*26)afterImage(1-s,[.5,.8,1],.32)}
    else if(!c.hit){c.hit=1;const ang=c.v===0?c.a+PI*2.5:c.v===1?c.a+PI:c.a;at(ang,R,0);const n=bwUnit(s)*(c.heavy?1.15:.85)*(s?BW.hard:1);bwHurt(1-s,n);snd('smash');snd('fall');arena.stop=0;arena.punch=1;arena.shake=isStill.matches?0:.3;boom({x:o.x,y:.5,z:o.z},typesOf(B.b.a(s).c)[0],1.2);dustWall(o.x,o.z,1.3,s);SPK.put('ring',{x:o.x,y:.5,z:o.z+.3},1.7,'ice');act(1-s,'floored',620);act(s,pickOf(['flexing','laugh','bow']),900);c.a2=ang}
    else{o.x+=Math.sin(c.a2)*dt*2.2*(1-u);o.z+=Math.cos(c.a2)*dt*2.2*(1-u)}
    if(u>=1){for(const p of BW.props)p.o.visible=true;BW.cine=null;f.st='idle';o.st='down';o.t=0;o.inv=.9;f.inv=.3}return}
  if(c.k==='sup'){
    const m=c.m;
    if(c.t<c.z){if(Math.floor(c.t*10)>c.n){c.n++;const{u:q}=axes(s),d=c.n%2?1:-1;afterImage(s,tcol(m.t[c.n%m.t.length]),.5,[q[0]*d*(.25+.13*c.n),0,q[1]*d*(.25+.13*c.n)])}return}
    if(!c.go){c.go=1;arena.db=null;dim(1);snd('power');arena.punch=1;c.aim={x:o.x,z:o.z};c.y=o.y;
      if(!m.p){[...B.b.useMove(s,m,{free:1,death:1})];bwEvents();act(s,'flexing',800);ring(s,tcol(m.t[0]),true);BW.cine=null;f.st='idle';return}
      arena.rear=isBD(m)?s:null;if(isBD(m))f.face=bwFace(f,o);c.melee=isMelee(s,m);o.st=['cine'].includes(o.st)?'hurt':o.st;if(c.melee){act(s,'pounce',420);snd('dash');c.fx=f.x;c.fz=f.z;c.d=1.23}else{act(s,isBD(m)?'backdraft':'release',isBD(m)?1250:620,{at:.1,motionKind:maPlan(m).kind});const no=isBD(m)||!axeOf(s);if(no)snd(isBD(m)?'blat':m.d==='beam'?'bigbeam':'laser');if(STORMY.test(m.n))snd('thunder');c.d=isBD(m)?1.15:.85;if(m.d==='beam'&&no)arena.flow={s,m,t0:performance.now(),ms:620}}c.t0=c.t;
      if(s===1&&!B.b.opt.spectate)callOut(0,'V + C  BREAK  25%','#8cf4ff')}
    const q=(c.t-c.t0),w=armOf(s);
    const R0=s?.41:.32;if(c.melee){if(q<R0){const e=q/R0;if(!c.lock)c.lock={x:o.x,z:o.z,y:o.y};const T=c.lock,a=Math.atan2(T.x-c.fx,T.z-c.fz),L=Math.min(1.35,Math.max(0,Math.hypot(T.x-c.fx,T.z-c.fz)-.95-bwBig(0)-bwBig(1)));f.x=c.fx+Math.sin(a)*L*e;f.z=c.fz+Math.cos(a)*L*e;f.y=Math.min(.65,T.y)*e;f.face=a;if(Math.random()<.5)afterImage(s,tcol(m.t[0]),.3)}
      else{if(c.miss===undefined){c.miss=o.inv>0||!bwTouches(f,o,1.21,1.05);if(c.miss){callOut(1-s,'DODGED','#8cf4ff');snd('zip')}}if(!c.miss&&(o.inv>0||!bwTouches(f,o,1.21,1.05)))c.miss=true;const n=Math.floor((q-R0)/.135);if(n>c.hits&&n<5){c.hits=n;{const q=maStrike(s,m,['jab','cross','uppercut','overhead'][n%4],n);act(s,q,300,{at:HITP[q]||.46,motionKind:maPlan(m).kind,beat:n})};if(!c.miss){snd(n%2?'hit':'hit2');boom(front(body(1-s),.4),m.t[n%m.t.length],.45,{});act(1-s,'flinch',240);arena.pose[1-s].hf=1}}if(n>=5&&!c.done)bwSuper(s,c)}}
    else{/* it bends after somebody strolling off, and cannot keep up with a dash or a roll */if(s&&!c.done&&o.inv<=0){const dx=o.x-c.aim.x,dz=o.z-c.aim.z,l=Math.hypot(dx,dz)||1,k=Math.min(l,6.6*dt);c.aim.x+=dx/l*k;c.aim.z+=dz/l*k}const a=muzzle(s),z={x:c.aim.x,y:mid(1-s).y+c.y,z:c.aim.z},e=Math.min(1,q/(s?.52:.4));if(e<1){if(isBD(m));else if(w&&w.far)for(let i=0;i<3;i++)armShot(w,B.b.a(s).c.w,a,z,e*1.3-i*.15,i,1.2);else if(axeOf(s))flyNotes(m,a,z,e,6);else if(m.d!=='beam')flyShot(m,a,z,e)}else if(!c.done)bwSuper(s,c,z)}
    if(c.done&&c.t-c.t0>c.d){BW.cine=null;arena.flow=null;arena.rear=null;if(f.st==='cine')f.st='idle';f.y=Math.max(0,f.y)}
  }
}
/* out of a guard: away is a roll, toward is a grab */
function bwRollOrGrab(f,k,d){
  const s=f.s,o=BW.f[1-s],to=bwFace(f,o);f.guard=0;f.t=0;f.atk=null;f.gHold=.12;
  if(k==='roll'){f.rd=d||[-Math.sin(to),-Math.cos(to)];f.st='roll';f.inv=Math.max(f.inv,.3);act(s,'roll',350,{at:0});snd('zip');snd('dash');dustWall(f.x,f.z,.4,s);return}
  if(s===1&&!f.gShown)return bwTell(f,'grab',()=>{f.gShown=1;bwRollOrGrab(f,'grab')});f.gShown=0;
  f.st='grab';f.dash=0;f.face=to;f.vx=f.vz=0;act(s,'grab',490,{at:0});snd('whirl');
}
// Short contact capsule in front of the planted fighter. No homing.
function bwTouches(f,o,reach,height){
  const x=o.x-f.x,z=o.z-f.z,along=x*Math.sin(f.face)+z*Math.cos(f.face);
  return along>=0&&Math.abs(o.y-f.y)<=height&&
    Math.abs(x*Math.cos(f.face)-z*Math.sin(f.face))<.64+bwBig(o.s)&&
    Math.hypot(x,z)<=reach+Math.min(.85,bwBig(0)+bwBig(1));
}
function bwGrabStep(f,dt){
  const o=BW.f[1-f.s];
  f.vx=f.vz=0;
  if(f.t>=.105&&f.t<=.23&&bwTouches(f,o,1.12,.52)&&o.inv<=0&&
    !['ko','cine','down','roll','air'].includes(o.st))return bwThrow(f.s);
  if(f.t>.45){f.st='idle';f.t=0}
}
/* caught: five ways to regret it */
const BW_THROW=['SUPLEX','GIANT SWING','SKY DROP','ROAD RASH','PINBALL'];
function bwThrow(s,v){
  const f=BW.f[s],o=BW.f[1-s];for(const q of[f,o]){q.st='cine';q.t=0;q.atk=null;q.vx=q.vy=q.vz=0;q.buf=null;q.guard=0}f.y=o.y=0;v=v??Math.floor(Math.random()*5);if(v===BW.lastThrow)v=(v+1)%5;BW.lastThrow=v;
  BW.cine={k:'throw',s,v,t:0,d:[1.12,1.3,1.36,1.18,1.26][v],a:bwFace(f,o),x:f.x,z:f.z,step:0,hits:0,hit:0};callOut(s,BW_THROW[v],'#ffb04a');snd('lock',2);snd('snap');bwGain(s,10);act(1-s,'held',1300);act(s,'grab',300,{at:.2});cry(B.b.a(1-s).c,'hurt',{vol:.7});arena.lines=.2;arena.stop=0;for(const p of BW.props)p.o.visible=false;return true;
}
function bwThrowCine(c,dt,u,s,f,o){
  const R=.8+bwBig(s)+bwBig(1-s),S1=Math.sin(c.a),C1=Math.cos(c.a),put=(ang,r,y)=>{o.x=f.x+Math.sin(ang)*r;o.z=f.z+Math.cos(ang)*r;o.y=y},H=topOf(s),once=(n,fn)=>{if(c.step<n){c.step=n;fn()}},spark=(p,z=.5)=>boom(p,typesOf(B.b.a(s).c)[0],z),bump=(n,k)=>{bwHurt(1-s,bwUnit(s)*k*(s?BW.hard:1));snd(n);arena.pose[1-s].hf=1;arena.shake=isStill.matches?0:.14};
  if(Math.random()<dt*24)afterImage(1-s,[1,.7,.35],.3);
  const end=(ang,far,k=.62)=>{if(c.hit)return;c.hit=1;c.a2=ang;c.far=far;o.y=Math.max(o.y,0);bwHurt(1-s,bwUnit(s)*k*(s?BW.hard:1));snd('smash');snd('fall');arena.punch=1.1;arena.shake=isStill.matches?0:.34;spark({x:o.x,y:.5,z:o.z},1.25);dustWall(o.x,o.z,1.5,s);SPK.put('ring',{x:o.x,y:.5,z:o.z+.3},1.9,'gold');kickCam([Math.sin(ang),Math.cos(ang)],.16,.5);act(1-s,'floored',720);act(s,pickOf(['flexing','laugh','bow']),800);c.hu=u};
  if(c.v===0){/* over the back, and down on the far side */if(u<.24)put(c.a,R,0);else if(u<.62){once(1,()=>{act(s,'uppercut',560);snd('dash');snd('whirl')});const q=(u-.24)/.38,e=q*q;put(c.a,R*Math.cos(e*PI),Math.sin(e*PI)*(1.2+H*.5))}else{put(c.a,-R,0);end(c.a+PI,1.4)}}
  else if(c.v===1){/* round, and round, and let go */if(u<.16)put(c.a,R,0);else if(u<.68){once(1,()=>{act(s,'spin',820);snd('whirl')});const q=(u-.16)/.52,g=q*q*PI*6;if(Math.floor(g/PI/2)>c.hits){c.hits++;snd('dash')}put(c.a+g,R*1.25,.5+q*.4);f.face=c.a+g}else{if(!c.go){c.go=1;c.ga=c.a;c.ox=o.x;c.oz=o.z;act(s,'hurl',420,{at:.4});snd('launch')}const q=Math.min(1,(u-.68)/.14);const L=3.4*q;o.x=f.x+S1*(R+L);o.z=f.z+C1*(R+L);o.y=Math.sin((.3+q*.7)*PI)*1.1;bwWall(o);if(q>=1)end(c.a,1.8,.66)}}
  else if(c.v===2){/* straight up, stop for a look, straight down */const top=3.4+H*.5;if(u<.18)put(c.a,R*.8,0);else if(u<.46){once(1,()=>{act(s,'pounce',520);snd('launch');dustWall(f.x,f.z,1,s)});const q=(u-.18)/.28,e=1-(1-q)**3;f.y=e*top;put(c.a+q*5,R*.55,e*top+.3)}else if(u<.58){f.y=top;put(c.a+5+(u-.46)*6,R*.55,top+.3);once(2,()=>{snd('timp');arena.lines=.3;act(s,'slam',420,{at:.3})})}else if(u<.7){const q=(u-.58)/.12;f.y=top*(1-q*q);put(c.a+5.7,R*.55,(top+.2)*(1-q*q))}else{f.y=0;once(3,()=>{dustWall(f.x,f.z,1.8,s);snd('boom')});o.y=0;end(c.a+5.7,1.5,.74)}}
  else if(c.v===3){/* by the scruff, across the whole arena */if(u<.16)put(c.a,R,0);else if(u<.64){once(1,()=>{act(s,'headbutt',760);snd('dash')});const sp=10.5;f.x+=S1*sp*dt;f.z+=C1*sp*dt;bwWall(f);put(c.a,R*.9,.06);if(Math.floor((u-.16)/.12)>c.hits){c.hits++;bump('hit2',.07);spark({x:o.x,y:.25,z:o.z},.4)}dustWall(o.x,o.z,.35,s)}else{once(2,()=>{act(s,'kick',420,{at:.3});snd('launch')});const q=Math.min(1,(u-.64)/.14);o.x+=S1*9*dt;o.z+=C1*9*dt;o.y=Math.sin(q*PI)*1;bwWall(o);if(q>=1)end(c.a,1.2,.4)}}
  else{/* off one wall, off your foot, off another */if(u<.14)put(c.a,R,0);else{const seg=(u-.14)/.64*3,i=Math.min(2,Math.floor(seg)),q=Math.min(1,seg-i),A=[c.a,c.a+2.3,c.a-1.9][i];if(c.hits<=i&&u<.78){c.hits=i+1;act(s,['kick','uppercut','overhead'][i],330,{at:.34});bump(i%2?'hit':'hit2',.12);spark(front(body(1-s),.4),.6);c.px=o.x;c.pz=o.z}if(u<.78){const L=3.1,e=q<.5?q*2:2-q*2,x1=f.x+Math.sin(A)*L,z1=f.z+Math.cos(A)*L;o.x=(i?c.px:o.x)+0;const bx=f.x+Math.sin(A)*(R+(L-R)*e),bz=f.z+Math.cos(A)*(R+(L-R)*e);o.x=bx;o.z=bz;o.y=.35+Math.sin(q*PI*2)*.25+.4*e;if(q>.46&&q<.54&&c.wall!==i){c.wall=i;snd('thud');SPK.put('ring',{x:x1,y:.8,z:z1},1.1,'ice')}f.face=A;bwWall(o)}else{put(c.a-1.9,R*1.1,0);end(c.a-1.9,2,.5)}}}
  if(c.hit){const k=(1-Math.min(1,(u-c.hu)/(1-c.hu+.001)));o.x+=Math.sin(c.a2)*dt*c.far*2*k;o.z+=Math.cos(c.a2)*dt*c.far*2*k;bwWall(o)}
  if(u>=1){for(const p of BW.props)p.o.visible=true;BW.cine=null;f.y=0;f.st='idle';f.t=0;o.y=0;o.st='down';o.t=0;o.inv=.7;f.inv=.25;bwWall(f);bwWall(o)}
}
const bwWall=q=>{const r=Math.hypot(q.x,q.z);if(r>BWR){q.x*=BWR/r;q.z*=BWR/r}};
SHOT.throw=()=>{const c=BW.cine;if(!c||c.k!=='throw')return SHOT.brawl();const f=BW.f[c.s],o=BW.f[1-c.s],h=Math.max(topOf(0),topOf(1)),u=clamp01(c.t/c.d),hi=Math.max(f.y,o.y),a=c.a+(c.v===3?1.35:1.1)+(isStill.matches?0:u*u*(3-2*u)*(c.v===1?1.2:.9)),r=(isStill.matches?1:1-.105*Math.sin(Math.PI*u))*(c.v===2?4.6:c.v===4?5.4:4.2)*Math.max(1,h/1.35),x=(f.x+o.x)/2,z=(f.z+o.z)/2;return{p:[x+Math.sin(a)*r,c.v===2?.5+hi*.25:.7+h*.3+u*.4,z+Math.cos(a)*r],l:[x,h*.55+hi*.62,z],f:c.v===2?52:46}};
/* the special connects, or somebody was not standing there any more */
function bwSuper(s,c,z){
  c.done=1;const f=BW.f[s],o=BW.f[1-s],m=c.m,D=B.b.a(1-s);if(c.miss)return;if(z&&(Math.hypot(o.x-z.x,o.z-z.z)>1.05+bwBig(1-s)*1.6||o.y>c.y+1.5)||o.inv>0){callOut(1-s,'DODGED','#8cf4ff');snd('zip');boom({...(z||body(1-s))},m.t[0],.7);return}
  D.guard=!!o.guard;const h0=D.c.hp;[...B.b.useMove(s,m,{free:1,death:1,k:.72*(s?BW.hard:1)*Math.max(.55,Math.pow(.95,o.got))})];D.guard=false;m.x=(m.x||0)+(s?0:1);bwEvents();const hit=h0-D.c.hp;if(!hit&&m.p){return}
  o.got+=2;o.gotT=1.1;BW.combo[s]=o.got;const a=Math.atan2(o.x-f.x,o.z-f.z);o.st='air';o.t=0;o.stun=.6;o.guard=0;o.vy=6.4;o.vx=Math.sin(a)*5;o.vz=Math.cos(a)*5;act(1-s,'knock',1100,{at:.04});snd('smash');snd(m.p>=80?'boom':'big');BW.stop=.13;arena.punch=1.1;arena.shake=isStill.matches?0:.34;const at=front(body(1-s),.4);boom(at,m.t[0],1.35);burst(at,m.t[0],18);if(SIG_LOOK[m.n])SPK.finale(SIG_LOOK[m.n],at,m.t[0]);pow(1-s,'big',true);dustWall(o.x,o.z,1,s);
}
/* ---------- one fighter, one frame ---------- */
/* how long a tap of guard stays able to catch: letting go does not cancel it, but the next tap has to wait for it to end */
const bwCatch=()=>S.timing==='relaxed'?.44:.3;
const bwCan=f=>['idle','run','guard'].includes(f.st);
function bwPress(f,k){f.buf=k;f.bufT=.24}
/* the other side has to show you first: it winds up, holds, and a mark over its head says what is coming.
   yellow: guard it or catch it. red: heavy, get out of the way or catch it. purple: a grab, roll or jump. blue: a shot.
   Hit it while it is winding up and nothing comes of it. Only the opening of a string is shown; the rest is up to you */
const BW_TELL={l1:.31,h:.44,rush:.33,a1:.2,spike:.28,launch:.3,grab:.38,shoot:.32},BW_TC={l1:'#ffe24a',a1:'#ffe24a',launch:'#ff6a4a',h:'#ff4a3a',rush:'#ff4a3a',spike:'#ff4a3a',grab:'#d07aff',shoot:'#5ad8ff'};
/* a string that already has you is not announced: there is nothing you could do about it */
const bwTells=(f,n)=>f.s===1&&n in BW_TELL&&!['hurt','air'].includes(BW.f[0].st);
function bwTell(f,n,go){const s=f.s,k=S.timing==='relaxed'?1.45:1.12-BW.skill*.24,d=BW_TELL[n]*k*(n==='h'&&S.timing==='relaxed'?.8:1),o=BW.f[1-s];f.st='tell';f.t=0;f.atk=null;f.guard=0;f.tl={n,d,go,m:0};f.vx*=.25;f.vz*=.25;f.face=bwFace(f,o);act(s,n==='grab'||n==='shoot'?'windAim':n==='rush'?'windLow':'windFist',d*1000+60,{keep:1});if(d>.15)snd(n==='grab'?'timp':'alert')}
function bwTellStep(f,dt){const q=f.tl,o=BW.f[1-f.s];f.vx*=Math.pow(.002,dt);f.vz*=Math.pow(.002,dt);if(f.t<q.d*.7)f.face=bwFace(f,o);if(!q.m&&f.t>q.d-.09){q.m=1;const P=arena.pose[f.s];P.hf=Math.max(P.hf||0,.7);if(q.d>.2)snd('ding')}if(f.t>=q.d){f.st='idle';f.t=0;f.tl=null;const R=rigOf(f.s);if(R)R.stop();q.go()}}
function bwDrawTell(C){for(const f of BW.f){const q=f.st==='tell'&&f.tl;if(!q||BW.cine||q.d<.11)continue;const p=project(C,f.x,f.y+topOf(f.s)+.42,f.z);if(p.w>1)continue;const u=clamp01(f.t/q.d),x=clamp(p.x,20,lowW-20),y=clamp(p.y,lowH*.27,lowH-50),r=10*(1.5-.5*Math.min(1,u*5))*(q.m?1.35:1);X.save();X.translate(Math.round(x),Math.round(y));X.fillStyle='#0b0820';X.beginPath();X.arc(0,0,r+4,0,7);X.fill();X.strokeStyle=BW_TC[q.n];X.lineWidth=3;X.beginPath();X.arc(0,0,r+2,-PI/2,-PI/2+u*2*PI);X.stroke();X.fillStyle=q.m?'#fff':BW_TC[q.n];X.font='700 '+Math.round(r*1.9)+'px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='center';X.fillText('!',0,r*.65);X.restore()}}
function bwAttack(f,n,shown){
  if(shown&&BW_ATK[n].air&&f.y<=.02)n=n==='spike'?'h':'l1';
  if(!shown&&bwTells(f,n))return bwTell(f,n,()=>bwAttack(f,n,1));
  const a=BW_ATK[n],s=f.s,w=armOf(s),M=arena.mon[s],T0=M&&M.m.userData.f.torso,set=STRIKES[T0]||STRIKES.biped,L=w?ARM_CLIP[w.fam]||BLADE:set,cl=a.la?['uppercut','headbutt','slashUp'].find(q=>w?q==='slashUp':set.includes(q))||set[0]:n==='spike'?['overhead','slam','tailwhip','slashDown'].find(q=>w?q==='slashDown':set.includes(q))||set[0]:a.hv?(w?ARM_END[w.fam]||'leapSlash':['kick','overhead','spin','slam','headbutt'].find(q=>set.includes(q))):L[a.clip%L.length];
  const fu=!w&&bwStyle(s,n);const sp=w&&BW_ARM[w.fam]?BW_ARM[w.fam][0]:1;f.st='atk';f.t=0;f.atk={n,...a,u:a.u*sp*1.05,r:a.r*sp*(a.hv?.8:.72),rc:a.rc+(w&&BW_ARM[w.fam]?BW_ARM[w.fam][2]:0)};f.hit=0;f.guard=0;f.dash=0;const o=BW.f[1-s];f.face=bwFace(f,o);{const ms=Math.round((a.hv?545:340)*sp),c2=fu||cl;act(s,c2,ms,{at:clamp((HITP[c2]||.47)-f.atk.u*1000/ms,0,.4)});f.atk.motion=rigOf(s)?.clip;f.trail=[a.hv?1.25:.95,n]}if(a.hv)snd('whirl');
  /* a small step into every blow, so strings do not fall short */
  const l=Math.hypot(o.x-f.x,o.z-f.z);if(!a.air&&l>.9){const carry=f.vx*Math.sin(f.face)+f.vz*Math.cos(f.face),p=n==='rush'?clamp(carry*.8,9,12.4):Math.min(3.4,l*1.6);f.vx=Math.sin(f.face)*p;f.vz=Math.cos(f.face)*p}
}
function bwShoot(f,shown){
  if(!shown&&f.s===1&&BW.t-(f.shotT??-9)>.9)return bwTell(f,'shoot',()=>bwShoot(f,1));f.shotT=BW.t;
  const s=f.s,g=bwGun(s),w=armOf(s),o=BW.f[1-s],id=B.b.a(s).c.w;f.cd=g[0]*(s?1.6:1);f.face=bwFace(f,o);const far=Math.hypot(o.x-f.x,o.z-f.z);act(s,w?ARM_FAR[w.fam]||'fire':'strum',Math.max(180,g[0]*700),{at:.05});snd(w?id==='bubbler'?'bubble':id==='megaphone'?'shout':ARM_SND[w.fam]||'gun':'riff');const a=w?armFrom(s):muzzle(s);if(w)armFlash(s,a,w,.8);
  const L=Math.min(g[3],Math.max(2.4,far+1.4)),lead=.35;BW.shots.push({s,w,id,a,z:{x:f.x+Math.sin(f.face)*L+o.vx*g[2]*lead,y:mid(1-s).y+o.y,z:f.z+Math.cos(f.face)*L+o.vz*g[2]*lead},t:0,d:g[2]*(.5+L/9),k:g[1]*(s?.7:1),hv:w&&['launcher','sniper','shotgun'].includes(w.fam),i:BW.nshot++});
  if(f.uses&&--f.uses<=0){bwSay('Out of shots!');setTimeout(()=>BW&&bwDisarm(s),260)}
}
// One defensive command during release, before damage or the finishing film.
function bwBreakSuper(f,c){
  if(!c||c.k!=='sup'||c.s!==1||!c.go||c.done||c.miss||!c.m.p||
     BW.pause||BW.ko||B.b.opt.spectate||!bwCan(f)||f.stun>0||f.y>.02)return false;
  const A=B.b.a(0),a=BW.f[1];
  if(A.sp<25)return false;
  A.sp-=25;arena.pose[0].sp=A.sp;plate(0);
  BW.cine=BW.bcTitle=arena.db=arena.flow=arena.rear=null;
  Object.assign(a,{st:'hurt',t:0,stun:.35,vx:0,vz:0,vy:0,atk:null,buf:null});
  Object.assign(f,{st:'guard',guard:1,inv:.22,t:0,vx:0,vz:0,dash:0,buf:null});
  act(0,'guard',410);act(1,'flinch',380);snd('snap');callOut(0,'BREAK','#8cf4ff');
  return true;
}
function bwSpecial(f,slot){
  const s=f.s,A=B.b.a(s),m=A.c.mv[slot]||A.c.mv[0];if(!m)return false;const cost=bwCost(m);if(A.sp<cost){if(!s){snd('miss');bwSay(`${m.n} needs ${cost}% of the bar.`)}return false}
  A.sp-=cost;arena.pose[s].sp=A.sp;plate(s);const o=BW.f[1-s];f.st='cine';f.t=0;f.atk=null;f.guard=0;f.vx=f.vz=0;f.face=bwFace(f,o);BW.cine={k:'sup',s,m,t:0,z:isStill.matches?.35:s?.78:.62,n:0,d:1,hits:0};arena.db={s,n:m.n,t0:performance.now(),c:tcol(m.t[0])};cam.k='death';cam.s=s;cam.t0=performance.now()-320;cam.from=null;dim(.3,mixc([.7,.6,1],tcol(m.t[0]),.6));act(s,isBD(m)?'backup':'powerup',isBD(m)?2400:760);snd('warp');snd(isBD(m)?'inflate':m.d==='beam'?'gain':'charge',0);cry(A.c,'angry',{vol:.7});arena.lines=.5;return true;
}
function bwStep(f,dt){
  const s=f.s,o=BW.f[1-s],A=B.b.a(s),I=f.in,air=f.y>.02,slow=A.status==='chill'?.62:1,spd=clamp(6+eff(A,'spd')/Math.max(20,A.c.lv*2.6+18)*2.1,5.8,9)*slow;f.t+=dt;f.inv-=dt;f.cd-=dt;f.dcd-=dt;f.bufT-=dt;f.gp+=dt;if(f.gl>0)f.gl=Math.max(0,f.gl-dt);if(f.gotT>0&&(f.gotT-=dt)<=0||f.got&&bwCan(f)&&f.t>.12){f.got=0;f.juggle=0;BW.combo[1-s]=0}if(f.bufT<=0)f.buf=null;
  /* guard: a press inside a fifth of a second is a hold, and missing one costs you the next */
  if(I.v&&!f.vWas){if(!f.gl)f.gp=0;else f.gp=9}if(!I.v&&f.vWas&&f.gp<.45)f.gl=Math.max(.14,bwCatch()+.14-f.gp);f.vWas=I.v;
  if(f.st==='ko'||f.st==='cine')return;
  if(f.stun>0)f.stun-=dt;const ml=Math.hypot(I.mx,I.mz),mx=ml?I.mx/ml:0,mz=ml?I.mz/ml:0;
  if(f.st==='hurt'&&f.stun<=0&&!air){f.st='idle';f.t=0}
  if(f.st==='down'){f.vx*=Math.pow(.02,dt);f.vz*=Math.pow(.02,dt);if(f.t>.3||f.t>.1&&(ml||f.buf)){f.st='idle';f.t=0;f.stun=0;f.inv=.45;act(s,'hop',260);if(ml){f.vx=mx*6;f.vz=mz*6}}}
  if(f.st==='roll'){const u=f.t/.34;f.vx=f.rd[0]*(u<.7?13.5:6);f.vz=f.rd[1]*(u<.7?13.5:6);if(Math.random()<dt*34)afterImage(s,[.5,.9,1],.24);if(f.t>.34||f.t>.24&&(f.buf||I.v)){if(I.v)f.gHold=0;f.st='idle';f.t=0;f.vx*=.3;f.vz*=.3}}
  if(f.st==='grab'){bwGrabStep(f,dt)}if(f.st==='tell')bwTellStep(f,dt);
  if(f.st==='atk'){const a=f.atk,e=a.u+a.a;if(f.t>=a.u&&f.t<e&&!f.hit){const d=Math.hypot(o.x-f.x,o.z-f.z);if(d<a.rc+bwBig(0)+bwBig(1)&&Math.abs(o.y-f.y)<1.1+topOf(1-s)*.45){
      bwLand(s,a);
      if(f.atk===a&&f.hit)a.contact=f.t;
    }else bwStrikeProps(f,a)}
    /* strings: light, light, light, heavy lifts them; Space goes up after them */
    const can=f.hit?f.t>Math.max((a.contact??a.u)+.032,a.u+a.a*(a.n==='rush'?.48:.78)):f.t>e+a.r*.55;/* a guard, a roll or a dash cuts a blow short once it has landed */if(can&&f.hit&&!air&&f.buf==='grab'&&o.got>0){f.buf=null;return bwRollOrGrab(f,'grab')}if(can&&f.hit&&(I.v&&!a.air||f.buf==='dash'||f.buf==='roll')){f.st='idle';f.t=0;f.atk=null;if(f.buf==='z'||f.buf==='x')f.buf=null}else if(can&&f.buf){const k=f.buf;if(k==='z'&&BW_NEXT[a.n]&&!bwGun(s)){f.buf=null;return bwAttack(f,BW_NEXT[a.n])}if(k==='x'&&/^l[123]$/.test(a.n)){f.buf=null;return bwAttack(f,'launch')}if(k==='x'&&/^a[123]$/.test(a.n)){f.buf=null;return bwAttack(f,'spike')}if(k==='jump'&&a.n==='launch'&&f.hit){f.buf=null;f.st='idle';f.y=.05;f.vy=8.7;f.jumps=1;const q=bwFace(f,o);f.vx=Math.sin(q)*2.4;f.vz=Math.cos(q)*2.4;act(s,'pounce',500);snd('launch');bwChase(f,o);return}if(k[0]==='c'&&f.hit){f.buf=null;if(bwSpecial(f,+k[1]))return}}
    if(f.atk&&f.t>e+a.r){f.st='idle';f.t=0;f.atk=null}}
  if(bwCan(f)&&f.stun<=0){
    f.gHold=Math.max(0,(f.gHold||0)-dt);f.guard=I.v&&!air&&!f.gHold?1:0;if(f.guard){f.dash=f.vx=f.vz=0;f.st='guard';if(!f.gAct||performance.now()-f.gAct>260){f.gAct=performance.now();act(s,'guard',420,{at:.14})}f.face=bwFace(f,o)}else if(f.st==='guard')f.st='idle';
    const k=f.buf;
    if(k){/* anything you press comes straight out of the guard */if(f.guard&&k!=='roll'&&k!=='grab'){f.guard=0;f.st='idle';if(I.v)f.gHold=.22}
      if(k==='roll'||k==='grab'){f.buf=null;if(!air)return bwRollOrGrab(f,k,ml?[mx,mz]:null)}else 
      if(k==='jump'){if(f.jumps<2){f.buf=null;f.vy=f.jumps?7.2:8.2;f.y=Math.max(f.y,.03);f.jumps++;act(s,f.jumps>1?'flip':'hop',f.jumps>1?460:340);snd('leap');f.guard=0}}
      else if(k==='z'){f.buf=null;if(bwGun(s)){if(f.cd<=0){bwShoot(f);if(f.st==='tell')return}else f.buf='z'}else{bwAttack(f,air?'a1':f.dash>0?'rush':'l1');return}}
      else if(k==='x'){f.buf=null;const p=!air&&BW.props.find(p=>!p.dead&&p.y<.1&&Math.hypot(p.x-f.x,p.z-f.z)<1.25)&&Math.hypot(o.x-f.x,o.z-f.z)>1.9;if(p)return bwKickProp(f);bwAttack(f,air?'spike':f.dash>0?'rush':'h');return}
      else if(k[0]==='c'){f.buf=null;if(bwSpecial(f,+k[1]))return}
      else if(k==='dash'&&f.dcd<=0){f.buf=null;f.dash=.17;f.dcd=.26;f.inv=Math.max(f.inv,.14);const q=ml?[mx,mz]:[Math.sin(f.face),Math.cos(f.face)];f.vx=q[0]*15.5;f.vz=q[1]*15.5;act(s,'dodge',260);snd('zip');cam.blur=.12}
    }
    if(f.dash>0){f.dash-=dt;if(Math.random()<dt*30)afterImage(s,[.6,.8,1],.26)}
    else if(!f.guard){const g=air?.42:ml?1.5:2;f.vx+=(mx*spd-f.vx)*Math.min(1,dt*18*g);f.vz+=(mz*spd-f.vz)*Math.min(1,dt*18*g);if(!air)f.st=ml?'run':'idle'}
    else{f.vx*=Math.pow(.004,dt);f.vz*=Math.pow(.004,dt)}
    /* eyes on the other one, unless running somewhere else */
    const want=ml&&!air&&(mx*(o.x-f.x)+mz*(o.z-f.z))<0?Math.atan2(mx,mz):bwFace(f,o);let q=((want-f.face+PI)%(2*PI)+2*PI)%(2*PI)-PI;f.face+=q*Math.min(1,dt*22);
    f.pick-=dt;for(const it of BW.items)if(!it.dead&&it.t>.35&&Math.hypot(it.x-f.x,it.z-f.z)<.95&&f.y<.6)bwPick(f,it);
  }else if(f.st==='guard'&&f.stun>0){
    // Give on the block, then dig in before the counter opens.
    const brake=Math.exp(-dt*15);f.vx*=brake;f.vz*=brake;
  }else if(f.st==='atk'||f.st==='hurt'){// A landed rush carries through the first step of its follow-up.
    // Keep the sharper stop on blocked blows and standing attacks.
    const rush=f.atk?.n==='rush';
    const drag=Math.exp(-dt*(f.atk&&f.hit&&!air?(rush&&o.st==='air'?14.5:23):rush?3:6));f.vx*=drag;f.vz*=drag}
  /* gravity, softer the longer somebody is being juggled is a lie the arcades told; here it gets heavier */
  if(f.y>0||f.vy>0){f.vy-=BW_G*(1+f.juggle*.11)*(f.st==='atk'&&f.hit&&f.atk&&f.atk.air?.35:1)*dt;f.y+=f.vy*dt;if(f.y<=0){const v=f.vy;f.y=0;f.vy=0;f.jumps=0;
    if(f.st==='air'){if(f.spike||v<-9){f.spike=0;f.vy=4.2;f.y=.02;snd('thud');dustWall(f.x,f.z,1.2,s);kickCam([0,0],.14,1);SPK.put('ring',{x:f.x,y:.4,z:f.z+.3},1.3,'gold');f.t=0}else{f.st='down';f.t=0;f.inv=.35;snd(topOf(s)<1?'squeak':'fall');dustWall(f.x,f.z,.9,s)}}else if(f.st==='atk'&&f.atk.air){f.st='idle';f.atk=null}else{snd('step');dustWall(f.x,f.z,.35,s)}}}
  f.x+=f.vx*dt;f.z+=f.vz*dt;const r=Math.hypot(f.x,f.z);if(r>BWR){f.x*=BWR/r;f.z*=BWR/r;const out=(f.x*f.vx+f.z*f.vz)/BWR;
    if(f.st==='air'&&out>4)bwWallHit(f);
    else if(out>0){
      f.vx-=out*f.x/BWR;f.vz-=out*f.z/BWR;
      if(f.dash>0&&Math.hypot(f.vx,f.vz)<1)f.dash=0;
    }}
  for(const p of BW.props){if(p.dead||p.y>.6||f.y>.7)continue;const dx=f.x-p.x,dz=f.z-p.z,l=Math.hypot(dx,dz)||.01,m=.55+bwBig(s)*.8;if(l<m){f.x=p.x+dx/l*m;f.z=p.z+dz/l*m;if(f.st==='air'&&Math.hypot(f.vx,f.vz)>3)p.hp=0}}
}
function bwPick(f,it){
  const s=f.s,A=B.b.a(s);if(it.k==='arm'&&(f.uses||s===0&&!f.wantArm&&A.c.w&&0))return;it.dead=1;bwDrop(it.o);snd('up');SPK.put('star',{x:it.x,y:.7,z:it.z},.8,'gold');
  if(it.k==='arm'){bwArm(s,it.id);bwSay(`${nameOf(A.c)} picks up the ${SWORDS[it.id].n}!`)}if(it.k==='berry'){B.b.heal(s,maxHp(A.c)*.18);bwEvents()}if(it.k==='orb'){bwGain(s,35);callOut(s,'SUPER +35','#ffe27a')}if(it.k==='bomb'){const o=BW.f[1-s];f.face=bwFace(f,o);act(s,'toss',500);snd('dash');BW.shots.push({s,bomb:1,a:{x:f.x,y:1.4,z:f.z},z:{x:o.x,y:.3,z:o.z},t:0,d:.62,k:.8,hv:1,i:BW.nshot++})}
}
const bwAhead=(f,p,r)=>{const dx=p.x-f.x,dz=p.z-f.z,l=Math.hypot(dx,dz);return l<r&&(l<.8||(dx*Math.sin(f.face)+dz*Math.cos(f.face))/l>-.1)};
function bwStrikeProps(f,a){for(const p of BW.props)if(!p.dead&&bwAhead(f,p,a.rc+.55)&&f.y<1){f.hit=1;p.hp-=a.hv?2:1;p.shake=.2;snd('hit2');SPK.put('star',{x:p.x,y:.6,z:p.z},.6,'gold');return}}
/* a heavy blow next to a crate with nobody in reach sends the crate instead */
function bwKickProp(f){const o=BW.f[1-f.s],p=BW.props.filter(p=>!p.dead).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];p.dead=1;f.face=bwFace(f,o);f.st='atk';f.t=0;f.hit=1;f.atk={...BW_ATK.h,n:'h'};act(f.s,['kick','headbutt','slam'].find(q=>(STRIKES[arena.mon[f.s].m.userData.f.torso]||[]).includes(q))||'headbutt',460,{at:.2});snd('big');BW.shots.push({s:f.s,prop:p,a:{x:p.x,y:.1,z:p.z},z:{x:o.x+o.vx*.2,y:.3,z:o.z+o.vz*.2},t:-.05,d:.2+Math.hypot(o.x-p.x,o.z-p.z)*.05,k:.5,hv:1,i:BW.nshot++})}
function bwShots(dt){
  for(const q of BW.shots){q.t+=dt;const u=clamp01(q.t/q.d),o=BW.f[1-q.s],p={x:q.a.x+(q.z.x-q.a.x)*u,y:q.a.y+(q.z.y-q.a.y)*u+(q.bomb?Math.sin(u*PI)*1.6:q.prop?Math.sin(u*PI)*.7:0),z:q.a.z+(q.z.z-q.a.z)*u};
    if(q.prop){q.prop.o.position.set(p.x,p.y,p.z);q.prop.o.rotation.x+=dt*11}else if(q.bomb){arena.sol.add({...p,life:.03,max:.03,size:.42,cell:'orb',col:[.12,.12,.16]});arena.glow.add({...p,y:p.y+.25,life:.1,size:.3,cell:'spark',col:[1,.7,.2]})}else if(q.w)armShot(q.w,q.id,q.a,q.z,u,q.i%7,1);else noteAt(p,q.i,.8);
    const near=!q.bomb&&!q.dead&&u>.06&&Math.hypot(o.x-p.x,o.z-p.z)<.62+bwBig(1-q.s)&&Math.abs(o.y+mid(1-q.s).y-p.y)<.6+topOf(1-q.s)*.5;
    if(near){const dw=armOf(1-q.s);if(o.gp<bwCatch()&&bwCan(o)||dw&&dw.fam==='waver'&&o.st==='atk'){snd('lock',2);snd(dw&&dw.fam==='waver'?'saber':'clang');callOut(1-q.s,'REFLECT','#8cf4ff');SPK.guard(front(body(1-q.s),.4),true);const b=q.a;q.a={...p};q.z={...body(q.s)};q.s=1-q.s;q.t=0;q.d*=.8;o.gp=9;act(q.s,'parry',420);continue}
      if(bwLand(q.s,{k:q.k,kb:q.hv?5:1.4,up:q.hv?2.6:0,hv:q.hv},{shot:1})){q.dead=1;if(q.w&&q.w.fam==='launcher')snd('boom');if(q.prop)bwBreak(q.prop)}else if(o.inv>0&&!q.dg){q.dg=1}}
    if(u>=1&&!q.dead){q.dead=1;if(q.bomb||q.w&&q.w.fam==='launcher'){snd('boom');boom({x:p.x,y:.5,z:p.z},'Fire',1.3);arena.shake=isStill.matches?0:.25;dustWall(p.x,p.z,1.2,0);if(Math.hypot(o.x-p.x,o.z-p.z)<1.8&&o.y<1.4)bwLand(q.s,{k:q.k,kb:5,up:6,hv:1},{shot:1});for(const r of BW.props)if(!r.dead&&Math.hypot(r.x-p.x,r.z-p.z)<1.7)r.hp=0}else if(q.prop)bwBreak(q.prop);else for(const r of BW.props)if(!r.dead&&Math.hypot(r.x-p.x,r.z-p.z)<.8){r.hp-=1;r.shake=.2;snd('hit2')}}}
  BW.shots=BW.shots.filter(q=>!q.dead);
}
/* ---------- the other side's head ---------- */
function bwThink(f,dt){
  const I=f.in,a=f.ai,o=BW.f[1-f.s],A=B.b.a(f.s),sk=BW.skill,d=Math.hypot(o.x-f.x,o.z-f.z);I.v=a.gt>0;a.gt-=dt;a.t-=dt;if(f.st==='tell')return;
  if(a.plan.length){a.pt-=dt;if(a.pt<=0&&(!f.buf)){const k=a.plan.shift();bwPress(f,k);a.pt=.09+Math.random()*(.2-sk*.13);if(!f.hit&&f.st==='idle'&&k!=='jump'&&Math.random()<.5)a.plan.length=0}}
  /* sees it coming, sometimes */
  if(o.st==='atk'&&o.t<.05&&d<2.3&&bwCan(f)&&!a.seen){a.seen=1;const r=Math.random();if(r<sk*.1){a.late=Math.max(0,o.atk.u-.09);}else if(r<sk*.62){a.gt=.3+Math.random()*.35;a.plan.length=0}else if(r<sk*.95){I.mx=f.x-o.x;I.mz=f.z-o.z;bwPress(f,Math.random()<.5?'roll':'dash')}}if(o.st!=='atk')a.seen=0;if(a.late!=null&&(a.late-=dt)<=0){a.late=null;a.gt=.3}
  if(BW.shots.some(q=>q.s!==f.s&&q.t<.05)&&Math.random()<sk*.4)a.gt=.35;
  /* caught two or three of yours on its arms: now it is its turn */
  if(f.blk>=2+(a.pat??1)&&bwCan(f)&&o.st==='atk'&&d<2.4){f.blk=0;a.pat=Math.floor(Math.random()*2);a.gt=0;I.v=false;a.plan=Math.random()<.35?['grab']:['z','z','x'];a.pt=.02;a.t=.3;return}
  if(a.t>0||a.gt>0){if(a.gt>0){I.mx=I.mz=0}return}a.t=.06+Math.random()*(.27-sk*.2);const go=(x,z)=>{I.mx=x-f.x;I.mz=z-f.z};
  const it=!f.uses&&BW.items.filter(q=>!q.dead).sort((p,q)=>Math.hypot(p.x-f.x,p.z-f.z)-Math.hypot(q.x-f.x,q.z-f.z))[0],g=bwGun(f.s);
  if(it&&Math.hypot(it.x-f.x,it.z-f.z)<d*1.1&&Math.random()<.8)return go(it.x,it.z);
  const m=A.c.mv.map((m,i)=>[m,i]).filter(q=>A.sp>=bwCost(q[0])),hp=A.c.hp/maxHp(A.c);if(m.length&&bwCan(f)&&Math.random()<.1+sk*.2){const at=m.filter(q=>q[0].p),su=m.filter(q=>!q[0].p),q=su.length&&(hp<.5||A.sp>70)&&Math.random()<.4?pickOf(su):at.length?pickOf(at):null;if(q){a.plan=['c'+q[1]];a.pt=0;I.mx=I.mz=0;return}}
  if(o.st==='down'||o.inv>.3){const s=Math.random()<.5?1:-1;return go(f.x+(f.z-o.z)*s,f.z-(f.x-o.x)*s)}
  if((o.guard?d<2.4&&Math.random()<.2+sk*.5:d<1.9&&bwCan(o)&&o.y<.1&&Math.random()<.05+sk*.13)&&bwCan(f)){I.mx=o.x-f.x;I.mz=o.z-f.z;bwPress(f,'grab');return}
  if(g){if(d<g[3]&&Math.random()<.75){a.plan=['z','z'];a.pt=0}if(d<2.4)go(2*f.x-o.x,2*f.z-o.z);else if(d>g[3]*.8)go(o.x,o.z);else{const s=a.side=a.side||(Math.random()<.5?1:-1);go(f.x+(f.z-o.z)*s,f.z-(f.x-o.x)*s);if(Math.random()<.1)a.side=-s}return}
  const rc=1.0+bwBig(0)+bwBig(1);if(d<rc+.15){I.mx=I.mz=0;if(!a.plan.length&&Math.random()<.45+sk*.5){const r=Math.random();a.plan=r<.3+sk*.35?['z','z','z','x','jump','z','z','x']:r<.75?['z','z','x']:['x'];a.pt=0}}
  else{go(o.x,o.z);const r=Math.random();if(d>2.7&&r<.3+sk*.3)bwPress(f,'dash');else if(d<3&&r<.05)bwPress(f,'jump');else if(r<.1){const s=Math.random()<.5?1:-1;go(f.x+(o.x-f.x)*.3+(f.z-o.z)*s,f.z+(o.z-f.z)*.3-(f.x-o.x)*s)}}
}
/* ---------- keys ---------- */
const BWK={down:new Set(),last:{}};
const BW_DIR={arrowup:'u',w:'u',arrowdown:'d',s:'d',arrowleft:'l',a:'l',arrowright:'r',d:'r'};
const bwDirs=()=>{let x=0,y=0;for(const k of BWK.down){const d=BW_DIR[k];if(d==='l')x--;if(d==='r')x++;if(d==='u')y++;if(d==='d')y--}return[clamp(x,-1,1),clamp(y,-1,1)]};
/* neutral, toward, away, or to the side, always as seen from your own fighter */
function bwSlot(){const f=BW.f[0],o=BW.f[1],{mx,mz}=f.in,l=Math.hypot(mx,mz);if(!l)return 0;const d=Math.hypot(o.x-f.x,o.z-f.z)||1,q=(mx*(o.x-f.x)+mz*(o.z-f.z))/l/d;return q>.6?1:q<-.6?2:3}
addEventListener('keydown',e=>{
  if(e.target?.type==='range'&&e.key.startsWith('Arrow'))return;
  if(!BW||mode!=='battle'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),mine=k in BW_DIR||['z','x','c','v',' ','shift','tab','escape','p','r','enter'].includes(k);if(BW.pause&&!['escape','p'].includes(k)){const b=[...document.querySelectorAll('#acts [data-key]')].find(b=>b.dataset.key.toLowerCase()===k);if(b&&!b.disabled&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();b.click()}return}if(!mine)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(k==='escape'||k==='p'){return BW.pause?bwResume():bwPause()}if(BW.pause)return;BWK.down.add(k);const f=BW.f[0];if(BW.mashOn){if(/^[zxc]$/.test(k)){BW.mash++;BW.mashP=performance.now();arena.shake=isStill.matches?0:.06;snd('tap')}return}
  if(k in BW_DIR&&BWK.down.has('v')){bwInput();const q=bwSlot();bwPress(f,q===1?'grab':'roll');BWK.last[k]=0}else if(k in BW_DIR){const n=performance.now();if(n-(BWK.last[k]||0)<240){bwInput();bwPress(f,'dash')}BWK.last[k]=n}
  bwInput();if(k==='c'&&f.in.v&&BW.cine?.k==='sup'&&BW.cine.s===1){bwBreakSuper(f,BW.cine);return}if(k==='z'||k==='x')bwPress(f,k);if(k==='c')bwPress(f,'c'+bwSlot());if(k===' ')bwPress(f,'jump');if(k==='shift')bwPress(f,'dash');if(k==='tab')bwTag();if(k==='r')bwRing();
},true);
addEventListener('keyup',e=>{if(!BW)return;BWK.down.delete(e.key.toLowerCase());bwInput()},true);addEventListener('blur',()=>{if(pzKeeps())return;BWK.down.clear();if(BW&&!BW.pause&&!BW.over)bwPause()});
function bwInput(){if(!BW)return;const[x,y]=bwDirs(),a=BW.ca,f=BW.f[0];f.in.mx=x*Math.cos(a)-y*Math.sin(a);f.in.mz=-x*Math.sin(a)-y*Math.cos(a);f.in.v=BWK.down.has('v')}
/* ---------- changing places, rings, pause ---------- */
function bwEnter(s,far){const f=BW.f[s],o=BW.f[1-s],old=f.x,oz=f.z,n=bwFighter(s,0,0);const a=Math.atan2(-o.x,-o.z),r=far?3.6:0;Object.assign(f,n,far?{x:clamp(o.x+Math.sin(a)*r,-BWR+1,BWR-1),z:clamp(o.z+Math.cos(a)*r,-BWR+1,BWR-1)}:{x:old,z:oz});f.y=5.5;f.vy=-3;f.inv=1.1;f.st='idle';f.c=B.b.a(s).c;f.face=bwFace(f,o);const P=arena.pose[s];Object.assign(P,{hpv:undefined,sh:0,fade:0,flash:0,s:1,sp:B.b.a(s).sp,aw:B.b.a(s).aw,idx:B.b.s[s].i});if(s&&f.c.sp>=0)S.seen[f.c.sp]=1;bwMon(s);plate(s);act(s,'pounce',700);snd('zip');cry(f.c,'call',{vol:.8});BW.combo=[0,0];if(!s)bwHud()}
function bwTag(i){const b=B.b,s=b.s[0];if(BW.cine||BW.over||BW.ko||BW.busy)return;const me=BW.f[0];if(!bwCan(me)||me.y>.05)return;if(BW.t<(BW.tagT||0)){snd('miss');return bwSay('Not yet. Give them a breath.')}if(i===undefined){for(let k=1;k<s.team.length;k++){const j=(s.i+k)%s.team.length;if(s.team[j].c.hp>0){i=j;break}}}if(i===undefined||i===s.i||!s.team[i]||s.team[i].c.hp<=0)return snd('miss');bwDisarm(0,1);const sp=b.a(0).sp;b.swap(0,i,false);b.a(0).sp=Math.max(b.a(0).sp,sp*.8);b.needSwap=false;b.flush();bwEnter(0,0);BW.f[0].inv=.5;BW.tagT=BW.t+4}
async function bwRing(){
  if(!BW||BW.cine||BW.over||BW.busy||BW.ko)return;if(!bwCan(BW.f[0]))return bwSay('Get back on your feet first.');const b=B.b;if(B.opt.trainer||B.opt.story)return bwSay('You cannot ring somebody else\'s monster.');if(B.opt.queen&&b.s[1].i<b.s[1].team.length-1)return bwSay('Beat the court first.');const id=['ring','gring'].find(k=>S.bag[k]);if(!id)return bwSay('You are out of rings. Shops sell them.');
  S.bag[id]--;const W_=BW;W_.busy=1;bwDisarm(1,1);bwDisarm(0,1);bwMon(0);bwMon(1);BW=null;arena.shake=0;for(const s of[0,1]){home(s);arena.pose[s].fade=0}const D=b.a(1),need=b.sealNeed(id),panic=.82+.5*b.sealCalm(id);const q=await seal({id,need,panic});if(!B)return;b.flush();
  if(q.ok&&tfSealNext(b)){
    BW=W_;BW.busy=0;bwEvents();BW.swaps.length=0;bwEnter(1,1);
    BWK.down.clear();cut('wide',0);bwHud();bwSay(nameOf(D.c)+' sealed!');return
  }
  if(q.ok){b.over='tame';return bwEnd('tame',W_)}D.crumbs+=1+q.lv;if(q.panic){D.brk=(D.brk||0)+1;if(D.brk>1&&!B.opt.mates){b.over='fled';line(`${nameOf(D.c)} tears out of the ring and bolts!`,1);return bwEnd('fled',W_)}}
  BW=W_;BW.busy=0;for(const f of BW.f){f.st='idle';f.t=0;f.inv=.6;f.y=f.vy=0;f.vx=f.vz=0}BW.f[0].x=-1.9;BW.f[1].x=1.9;BW.f[0].z=BW.f[1].z=.3;BWK.down.clear();cut('wide',0);bwHud();
}
function bwPause(){if(!BW||BW.over||BW.busy||BW.ko)return;BW.pause=1;BWK.down.clear();bwInput();const b=B.b,free=!B.opt.trainer&&!B.opt.story,items=[];if(!BW.cine&&(BW.used||0)<3&&BW.t>=(BW.useT||0))for(const[i,t]of b.s[0].team.entries()){const c=t.c;if(S.bag.tonic&&c.hp>0&&c.hp<maxHp(c))items.push(['tonic',i]);if(S.bag.revive&&c.hp<=0)items.push(['revive',i])}
  line('Paused.');$('cmd').classList.remove('bwc');$('acts').replaceChildren(el('div.moves',...b.s[0].team.map((t,i)=>i===b.s[0].i?null:el('button',{disabled:b.tf?.style==='strikers'||t.c.hp<=0||!!BW.cine,onclick:()=>{bwResume();bwTag(i)}},`Send in ${nameOf(t.c)}`,el('small',{style:'display:block;font-size:14px'},`Lv ${t.c.lv}, ${t.c.hp}/${maxHp(t.c)}`))),...items.map(([k,i])=>el('button',{onclick:()=>{S.bag[k]--;BW.used=(BW.used||0)+1;BW.useT=BW.t+5;const t=b.s[0].team[i],c=t.c;if(k==='revive'){t.down=false;c.hp=Math.round(maxHp(c)/2)}else if(t===b.a(0)){b.heal(0,maxHp(c)*.6);bwEvents()}else c.hp=Math.min(maxHp(c),c.hp+Math.round(maxHp(c)*.6));snd('heal');bwPause()}},`${ITEMS[k].n} (${S.bag[k]})`,el('small',{style:'display:block;font-size:14px'},'on '+nameOf(b.s[0].team[i].c))))),
    el('p.tiny',(BW.used||0)>=3?'You have used all three items for this fight.':`Items: ${3-(BW.used||0)} left this fight, five seconds apart.`),el('p.tiny','After a hit, hold V and tap toward to grab. During the throw, press Z or X to strike or C for a super. Hold V and tap C during enemy super release to break for 25%. Run with the arrows or WASD, double tap or Shift to dash, Space to jump twice. Z Z Z X launches, then Space, Z Z X in the air. X beside a crate kicks it. Hold V to guard, tap it just in time to catch the blow. Holding V, tap away to roll or toward them to grab and throw: a throw goes straight through a guard. Watch the mark over their head: yellow and red can be caught with a tap of V, purple is a grab, so roll or jump, blue is a shot. Hit them first and it never comes. Any attack or special works straight out of a guard. C is a special: alone, toward, away or sideways.'),
    el('div.cmds',el('button.sun',{onclick:bwResume},'Resume'),free?el('button.teal',{onclick:()=>{bwResume();bwRing()}},'Throw ring'):null,free?el('button',{onclick:()=>{bwResume();if(Math.random()<.85){b.over='run';line('You got away.');bwEnd('run')}else{bwSay('No way out!');BW.f[0].stun=.4}}},'Run'):null))}
function bwResume(){if(!BW)return;BW.pause=0;bwHud()}
/* the four specials and what they cost, along the bottom */
function bwHud(){if(!BW)return;const A=B.b.a(0);line('');$('cmd').classList.add('bwc');$('battle').classList.add('bwf');$('acts').replaceChildren(el('div.bwh',['C','toward + C','away + C','side + C'].map((t,i)=>{const m=A.c.mv[i];return m?el('div.dbr',{style:`--a:${TYPES[m.t[0]].c}`,'data-cost':bwCost(m)},el('i.kk',t),el('b',m.n),el('small',bwCost(m)+'%')):null}),el('span.keys',el('b.supn',''),`Z light · X heavy · V guard (+ away roll, + toward throw) · Space jump · Shift dash${B.b.s[0].team.length>1?' · Tab change':''}${B.opt.trainer||B.opt.story?'':' · R ring'} · Esc pause`)))}
/* ---------- start, end ---------- */
// The playable rim is independent of the decorative centre court.
function bwCourt(scene,biome,cup){
  const data=scene.userData,kind=data.expressArena;
  const indoor=kind||HL.on;
  BWR=cup?11:indoor?8.8:9.6;
  const scale=BWR/6.4;
  data.scenery.scale.set(scale,1,scale);
  if(data.boundary){data.boundary.visible=true;return}
  const g=new Geo();g.at(0,0,0);
  const [count,depth,col]=kind==='train'?[64,.38,[1,.68,.13]]:
    indoor?[32,.22,[.5,.88,1]]:cup?[48,.44,[1,.85,.38]]:
    ({meadow:[24,.23,[1,1,.86]],marsh:[18,.32,[.66,1,.7]],badlands:[16,.48,[1,.68,.36]],
      storm:[36,.38,[.64,.86,1]],gloom:[20,.44,[.91,.56,1]],frost:[12,.6,[.34,.6,.95]],
      amber:[28,.35,[1,.78,.35]],reef:[40,.22,[.34,1,.95]],canopy:[22,.39,[.82,1,.45]],
      glass:[14,.53,[.6,.8,1]]}[biome]||[24,.28,WHITE]);
  const pt=(i,r)=>[Math.sin(i*2*PI/count)*r,.035,Math.cos(i*2*PI/count)*r];
  for(let i=0;i<count;i++){
    const d=i%2?depth*.46:depth;
    const ink=kind&&i%2?[.16,.19,.23]:col;
    const slant=kind?.26:0;
    g.quad(pt(i,BWR),pt(i+.84,BWR),pt(i+.84+slant,BWR-.09),pt(i+slant,BWR-.09),'white',ink,{back:1});
    if(!indoor){
      g.quad(pt(i+.18,BWR-.11),pt(i+.66,BWR-.11),pt(i+.47,BWR-.11-d),
        pt(i+.37,BWR-.11-d),'white',ink,{back:1});
    }
  }
  data.boundary=new THREE.Mesh(g.build(),psMat(atlas));scene.add(data.boundary);
}
function bwDistance(sep,asp,air,height){
  const close=3.5+sep*.837/Math.min(1.5,asp)+air*.5+Math.max(0,height-1.3)*1.5;
  // 42 degree vertical lens. Allow space for both bodies past the old zoom limit.
  return Math.max(4.1,close,(sep+2.4)*1.4/asp);
}
function brawl(){
  bwCourt(stage.scene,arena.biome,arena.stadium);
  const o=B.opt,lv=B.b.a(1).c.lv;arena.real=1;arena.combo=0;noButtons();BW={f:[bwFighter(0,-2.2,.3),bwFighter(1,2.2,.3)],props:[],items:[],shots:[],cine:null,stop:0,ca:0,cx:0,cz:0,cd:7,t:0,drop:9,combo:[0,0],pop:[0,0],popT:[0,0],swaps:[],say:'',sayT:0,nshot:0,skill:clamp((o.queen?.5:o.boss?.72:o.duel?.44:o.smart?.58:o.trainer?.45:.28)+lv*.004,.25,.93),hard:o.queen?.86:o.boss?1:o.duel?.78:o.trainer?.96:.84,ko:0};
  if(S.timing==='relaxed'){BW.skill*=.6;BW.hard*=.75}for(const s of[0,1]){home(s);BW.f[s].c=B.b.a(s).c;B.b.a(s).sp=Math.max(B.b.a(s).sp,s?20:35);arena.pose[s].fade=0;arena.pose[s].sp=B.b.a(s).sp}bwScatter(6);BWK.down.clear();bwHud();plates();snd('ding');callOut(0,'FIGHT!','#fff04a');BW.f[1].ai.t=.7;BW.wait=.5;
}
function bwEnd(how,W_){
  const w=W_||BW;if(!w)return;w.over=1;for(const s of[0,1]){const f=w.f[s];if(f&&f.own!==undefined){(f.c||B.b.a(s).c).w=f.own||undefined;f.own=undefined}}for(const p of w.props)bwDrop(p.o);for(const i of w.items)bwDrop(i.o);for(const q of w.shots)if(q.prop)bwDrop(q.prop.o);BW=null;arena.db=null;arena.flow=null;arena.combo=0;arena.real=0;arena.stop=0;arena.slow=0;dim(1);$('cmd').classList.remove('bwc');$('battle').classList.remove('bwf');for(const s of[0,1]){home(s);const c=B.b.a(s).c;c.hp=Math.max(0,Math.round(c.hp));B.b.a(s).guard=false;setMon(s,c)}if(how==='win')arena.pose[1].fade=1.1;if(how==='lose')arena.pose[0].fade=1.1;B.b.over=how;$('acts').replaceChildren();finish();
}
/* somebody is down for good */
function bwKO(s){
  const f=BW.f[s],b=B.b;if(f.st==='ko'&&BW.ko)return;f.st='ko';f.t=0;BW.ko=1.5;BW.koS=s;BW.cine=null;arena.flow=null;arena.db=null;act(s,'ko',960,{keep:1});cry(b.a(s).c,'faint');snd('ko');crew(1-s,'cheer',1300);callOut(s,'K.O.','#ff5a5a');arena.lines=.35;bwDisarm(s,1);if(f.y<=0)f.vy=3.4,f.y=.02;
}
function bwAfterKO(){
  const s=BW.koS,b=B.b;BW.ko=0;b.downs();bwEvents();const o=BW.f[1-s];if(b.a(s).c.hp>0&&!BW.swaps.length&&!b.needSwap){const f=BW.f[s];f.st='idle';f.t=0;f.inv=1.4;const R=rigOf(s);if(R)R.stop();return bwSay(`${nameOf(b.a(s).c)} gets back up!`)}
  if(b.over)return bwEnd(b.over);if(b.needSwap){const i=b.s[0].team.findIndex(t=>t.c.hp>0);if(i<0)return bwEnd('lose');b.swap(0,i,true);b.needSwap=false;b.flush();bwEnter(0,1)}/* both can fall at once, so this is not an else */if(BW.swaps.some(e=>e.side===1))bwEnter(1,1);BW.swaps.length=0;o.inv=Math.max(o.inv,.4);
}
/* ---------- one frame ---------- */
function bwTick(dt){
  const w=BW,b=B.b;if(w.pause)return;w.t+=dt;if(w.wait>0){w.wait-=dt;return}if(w.stop>0){w.stop-=dt;return}if(w.ko){w.ko-=dt;const f=w.f[w.koS];if(f.y>0||f.vy>0){f.vy-=BW_G*.5*dt;f.y=Math.max(0,f.y+f.vy*dt);f.x+=f.vx*dt*.4;f.z+=f.vz*dt*.4;if(!f.y){snd('fall');dustWall(f.x,f.z,1,w.koS)}}if(w.ko<=.45)arena.pose[w.koS].fade=clamp01(1-w.ko/.45)*1.05;if(w.ko<=0)bwAfterKO();return}
  if(w.cine){const c=w.cine,f=w.f[0];/* their special is on its way: you still have your feet. Dash, roll or jump */
    if(c.k==='sup'&&c.s===1&&c.go&&!c.done&&c.m.p&&['idle','run','guard','roll'].includes(f.st)){bwInput();if(f.buf&&!['dash','roll','jump'].includes(f.buf))f.buf=null;bwStep(f,dt);if(!BW)return}
    if(w.cine)bwCine(w.cine.k==='throw'?dt*.84:dt);if(!BW)return}else{
    bwInput();bwThink(w.f[1],dt);for(const f of w.f){bwStep(f,dt);if(w.cine)break}
    /* nobody stands inside anybody */
    const[p,q]=w.f,dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||.01,m=.55+bwBig(0)+bwBig(1);if(l<m&&Math.abs(p.y-q.y)<1&&!w.cine){const k=(m-l)/2;p.x-=dx/l*k;p.z-=dz/l*k;q.x+=dx/l*k;q.z+=dz/l*k}
    bwShots(dt)}
  for(const s of[0,1]){const A=b.a(s),f=w.f[s];f.dot+=dt;if(f.dot>1){f.dot-=1;if(A.c.hp>0){if(A.status==='burn'||A.status==='venom')bwHurt(s,maxHp(A.c)*(A.status==='burn'?.011:.015),A.status);if(has(A,'regrow')&&A.c.hp<maxHp(A.c)&&w.t%4<1){b.heal(s,maxHp(A.c)*.02);bwEvents()}if(A.status==='shock'&&Math.random()<.2&&bwCan(f)){f.st='hurt';f.t=0;f.stun=.35;act(s,'flinch',350)}if(A.status&&(f.stT-=1)<=0){A.status=null;const R=rigOf(s);if(R)R.status=null;plate(s)}bwGain(s,1)}
      const W2=swordOf(A);if(W2.drone&&A.c.hp>0&&w.t%2.4<1){const Q=armOf(s);w.shots.push({s,w:Q,id:A.c.w,a:armFrom(s),z:{...body(1-s)},t:0,d:.3,k:W2.drone*.4,i:w.nshot++});snd('pew')}}
    if(A.aw&&A.aw<90&&(f.awT=(f.awT||9)-dt)<=0){A.aw=0;f.awT=0;arena.pose[s].aw=0;plate(s)}
    if(w.popT[s]>0&&(w.popT[s]-=dt)<=0){const n=w.pop[s];w.pop[s]=0;pop(s,'-'+n,n>maxHp(A.c)*.12?'#fff04a':'#fff',n>maxHp(A.c)*.12?1.2:.85)}}
  if(B.opt.boss&&!b.bossUp&&b.alive(1).length===1&&b.a(1).c.hp<maxHp(b.a(1).c)*.5&&b.a(1).c.hp>0){b.bossUp=true;b.awaken(1);b.a(1).aw=99;bwEvents();cry(b.a(1).c,'angry');bwSay(`${nameOf(b.a(1).c)} awakens!`)}
  if(!w.cine)for(const s of[1,0])if(b.a(s).c.hp<=0&&w.f[s].st!=='ko'){bwKO(s);break}
  for(const p of w.props){if(p.dead)continue;if(p.y>0){p.vy-=16*dt;p.y=Math.max(0,p.y+p.vy*dt);if(!p.y){snd('thud');dustWall(p.x,p.z,.7,0)}}p.shake=Math.max(0,p.shake-dt);p.o.position.set(p.x+(p.shake?Math.sin(w.t*90)*.05:0),p.y,p.z);if(p.hp<=0)bwBreak(p)}w.props=w.props.filter(p=>!p.dead);
  for(const i of w.items){i.t+=dt;i.vy-=13*dt;i.y=Math.max(.42,i.y+i.vy*dt);if(i.t>15)i.dead=1,bwDrop(i.o);const y=i.y+(i.y<=.43?Math.sin(w.t*3)*.07:0);if(i.o){i.o.position.set(i.x,y,i.z);i.o.rotation.y+=dt*2.2;if(Math.random()<dt*7)arena.glow.add({x:i.x+(Math.random()-.5)*.6,y:.2,z:i.z+(Math.random()-.5)*.6,vy:1.1,life:.6,size:.16,cell:'spark',col:[1,.9,.45]})}else{const c=i.k==='berry'?[1,.35,.55]:i.k==='orb'?[1,.85,.3]:[.14,.14,.2],cell=i.k==='berry'?'heart':'orb';arena.sol.add({x:i.x,y,z:i.z,life:.03,max:.03,size:.52,cell,col:[.05,.03,.1]});arena.sol.add({x:i.x,y,z:i.z,life:.03,max:.03,size:.42,cell,col:c});if(i.k==='bomb'&&Math.random()<dt*20)arena.glow.add({x:i.x+.08,y:y+.26,z:i.z,vy:.6,life:.3,size:.16,cell:'spark',col:[1,.6,.2]})}}w.items=w.items.filter(i=>!i.dead);
  w.drop-=dt;if(w.drop<=0){w.drop=8+Math.random()*5;if(w.props.length<5)for(let q=0;q<12;q++){const a=Math.random()*6.283,r=Math.random()*(BWR-1.4),x=Math.sin(a)*r,z=Math.cos(a)*r;if(bwFree(x,z)){bwProp(x,z,7);break}}}
}
/* the camera stays beside the line between them and drifts round when they circle */
SHOT.brawl=()=>{const w=BW,[p,q]=w.f,G=Math.max(topOf(0),topOf(1)),sep=Math.hypot(q.x-p.x,q.z-p.z),hi=Math.max(p.y,q.y),d=w.cd;return{p:[w.cx+Math.sin(w.ca)*d,1.55+G*.32+d*.16+hi*.3,w.cz+Math.cos(w.ca)*d],l:[w.cx,.66+G*.3+airOf(G)+hi*.42,w.cz],f:42}};
SHOT.hold=()=>{const c=BW.cine,s=c.s,h=Math.max(topOf(0),topOf(1)),u=c.t/c.d,a=c.a+1.25+u*2.3,r=(4.0-Math.sin(Math.min(1,u*1.5)*PI)*.7)*Math.max(1,h/1.35);return{p:[c.x+Math.sin(a)*r,.55+h*.25+u*.5,c.z+Math.cos(a)*r],l:[c.x+(BW.f[1-s].x-c.x)*.45,h*.62+airOf(h)+BW.f[1-s].y*.4,c.z+(BW.f[1-s].z-c.z)*.45],f:44}};
// Both rig sampling and contact simulation consume the same elapsed time.
// Cinematic prompts, hitstop, KO and the countdown have their own real-time budgets.
const bwSpeedValue=v=>typeof v==='number'&&Number.isFinite(v)?Math.max(.5,Math.min(2,Math.round(v*10)/10)):1;
function bwTempo(w){
  return w.wait>0||w.stop>0||w.ko||w.pause||w.mashOn||w.cine&&w.cine.k!=='throw' ? 1 : .82*bwSpeedValue(S.brawlSpeed);
}
function bwSpeedControl(){
  const text=el('strong'),slider=el('input',{type:'range',min:'.5',max:'2',step:'.1',value:String(bwSpeedValue(S.brawlSpeed)),
    'aria-label':'Brawl fight speed',style:'flex:1;min-width:90px;width:100%;height:22px;padding:0;accent-color:#52ddfb;cursor:pointer'});
  function sync(){
    text.textContent=Number(slider.value).toFixed(1)+'×';
    slider.setAttribute('aria-valuetext',text.textContent);
  }
  sync();
  slider.addEventListener('input',()=>{S.brawlSpeed=bwSpeedValue(Number(slider.value));sync()});
  // Never serialize a fight in progress. Its next regular save keeps the preference.
  slider.addEventListener('change',()=>{if(!BW)save()});
  return el('label',{style:'display:grid;grid-template-columns:1fr auto;align-items:center;gap:3px 10px;padding:6px 10px;font:bold 15px Arial'},
    'Brawl fight speed',text,el('span',{style:'grid-column:1/-1;display:flex;align-items:center;gap:8px;font-size:12px'},'0.5×',slider,'2×'));
}
function drawBrawl(now,dt){
  const w=BW,asp=lowW/lowH,still=isStill.matches,t=now/1000;dt=Math.min(.05,dt);arenaLight();U.uTime.value=t;const elapsed=dt*bwRate(dt)*bwTempo(w);{let q=elapsed;for(;q>.0001&&BW;q-=.0167)bwTick(Math.min(q,.0167))}if(!BW)return;
  arena.clock+=w.pause?0:w.stop>0||w.ko>.9?dt*.12:elapsed*(ST.on?Math.max(.25,ST.on.rate||1):1);arena.punch=Math.max(0,(arena.punch||0)-dt*4.4);
  const[p,q]=w.f,mx=(p.x+q.x)/2,mz=(p.z+q.z)/2,sep=Math.hypot(q.x-p.x,q.z-p.z),k=1-Math.exp(-dt*8);w.cx+=(mx-w.cx)*k;w.cz+=(mz-w.cz)*k;const G=Math.max(topOf(0),topOf(1)),want=bwDistance(sep,asp,Math.max(p.y,q.y),G);w.cd+=(want-w.cd)*(1-Math.exp(-dt*(want>w.cd?7:3.8)));
  if(sep>1.2&&!w.cine){const a=Math.atan2(q.x-p.x,q.z-p.z);let b1=a-PI/2,b2=a+PI/2;const df=b=>((b-w.ca+PI)%(2*PI)+2*PI)%(2*PI)-PI,d1=df(b1),d2=df(b2),d=Math.abs(d1)<Math.abs(d2)?d1:d2;if(Math.abs(d)>.5)w.turn=1;if(Math.abs(d)<.12)w.turn=0;if(w.turn)w.ca+=clamp(d,-1,1)*Math.min(1,dt*1.7)}
  if(w.cine&&['film','clash'].includes(w.cine.k)){cam.k='stunt'}else if(w.cine&&(w.cine.k==='hold'||w.cine.k==='throw')){cam.k=w.cine.k}else if(w.cine&&w.cine.k==='sup'&&!w.cine.go){cam.k='death';cam.s=w.cine.s}else{cam.k='brawl'}cam.from=null;
  for(const s of[0,1]){const M=arena.mon[s],P=arena.pose[s],f=w.f[s],c=B.b.a(s).c;if(!M)continue;P.x=P.z=0;P.y=f.y;const j=w.stop>0&&!still&&f.stun>0?Math.sin(now*.17)*.06:0;M.g.position.set(f.x+j,0,f.z);M.m.position.y=f.y;M.m.rotation.y=f.face;if(P.hf>0)P.hf=Math.max(0,P.hf-dt*9);const R=M.m.userData.rig;R.low=c.hp>0&&c.hp<maxHp(c)*.2;bwPose(s,R);M.m.userData.tick(arena.clock,f.st==='run'&&!(R.clip&&R.clip.st==='run')?1:0);M.m.scale.setScalar(M.big*(P.aw?1.1:1));if(P.aw&&!still&&Math.random()<dt*26){const a=Math.random()*6.3;arena.glow.add({x:f.x+Math.sin(a)*.6,y:.1+Math.random()*M.top,z:f.z+Math.cos(a)*.6,vy:1.5,life:.5,size:.3,cell:'glow',col:s?[.5,.2,.3]:[.5,.4,.1]})}
    const u=M.m.userData.mat.uniforms;u.uFlash.value=Math.max((P.hf||0)*.8,f.inv>0&&f.st!=='cine'&&Math.sin(now*.05)>0?.22:0);u.uFade.value=Math.max(M.m.userData.base,P.fade||0);const sh=M.g.children[1];sh.visible=(P.fade||0)<.6;const z=1/(1+f.y*.35);sh.scale.set(1.35*z,1,.95*z);M.m.visible=(P.fade||0)<1&&!P.sv;if(P.sv)sh.visible=false;if(M.m.userData.aura){M.m.userData.aura.visible=!P.fade;M.m.userData.aura.rotation.y=-f.face+Math.atan2(cam.pos.x-f.x,cam.pos.z-f.z)}M.g.visible=!(cam.k==='death'&&cam.s!==s);if(P.fade>.5&&M.sword===undefined){M.sword=[];M.m.traverse(o=>{if(o.isMesh&&o.material!==M.m.userData.mat&&o!==M.m.userData.aura)M.sword.push(o)})}if(M.sword)for(const o of M.sword)o.visible=(P.fade||0)<.35;const b=stage.bub[s];if(P.sh>0){b.position.set(f.x,f.y,f.z);b.rotation.y=Math.atan2(cam.pos.x-f.x,cam.pos.z-f.z);if(b.parent!==stage.scene)stage.scene.add(b)}else if(b.parent)b.parent.remove(b);
    const e=$('plate'+s).querySelector('.sp i');if(e)e.style.transform=`scaleX(${B.b.a(s).sp/100})`}
  for(const s of[0,1]){const c=arena.crew[s];if(!c)continue;const x=(s?1:-1)*5.4,z=-6.3;c.g.position.set(x,0,z);c.m.rotation.y=Math.atan2(w.cx-x,w.cz-z);c.m.userData.tick(arena.clock,0);c.g.visible=cam.k==='brawl'&&Math.hypot(cam.pos.x-x,cam.pos.z-z)>3}
  const C=stage.cam;runCam(now,dt,C,asp);drawFlow(now,dt);ghostTick(dt);arena.glow.update(dt,C);arena.smk.update(dt,C);arena.sol.update(dt,C);SPK.tick(dt,C);draw(stage.scene,C);X.clearRect(0,0,lowW,lowH);ghost(dt);
  if(arena.lines>0&&!still){arena.lines-=dt;X.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<26;i++){const a=i/26*6.283+Math.random()*.12,r0=Math.max(lowW,lowH)*(.4+Math.random()*.16),r1=Math.max(lowW,lowH),v=.012+Math.random()*.02,x=lowW/2,y=lowH/2;X.beginPath();X.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0*.8);X.lineTo(x+Math.cos(a-v)*r1,y+Math.sin(a-v)*r1);X.lineTo(x+Math.cos(a+v)*r1,y+Math.sin(a+v)*r1);X.fill()}}
  bwDrawTell(C);bwOver(dt);drawZaps(C,dt);arena.txt=arena.txt.filter(q=>(q.l-=dt*1.1)>0);for(const q of arena.txt){const p=project(C,q.x,q.y+(q.pow?0:(1-q.l)*.6),q.z);if(p.w>1)continue;if(q.pow){comic(q,p,lowH);continue}X.font=Math.round((q.sm?11:16)*(q.k||1))+'px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='left';const v=X.measureText(q.s).width,x=Math.round(clamp(p.x-v/2,4,lowW-v-4)),y=Math.round(clamp(p.y,lowH*.29,lowH-40));X.fillStyle='#14082c';for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2],[2,2]])X.fillText(q.s,x+a,y+b);X.fillStyle=q.c;X.fillText(q.s,x,y)}
  /* hit counters, one on each side */
  for(const s of[0,1]){const n=w.combo[s];if(n<2||window.vqHits)continue;X.font='italic 700 '+(20+Math.min(10,n))+'px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='left';const tx=n+' HITS',v=X.measureText(tx).width,x=s?lowW-v-12:12,y=Math.round(lowH*.42);X.fillStyle='#0b0820';for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2],[2,2]])X.fillText(tx,x+a,y+b);X.fillStyle=s?'#ff8a72':'#ffd23f';X.fillText(tx,x,y)}
  if(w.sayT>0){w.sayT-=dt;X.font='13px "Chakra Petch","Arial Narrow",sans-serif';const v=X.measureText(w.say).width,x=Math.round(lowW/2-v/2),y=Math.round(lowH*.82);X.fillStyle='rgba(14,6,30,.78)';X.fillRect(x-9,y-14,v+18,20);X.fillStyle='#fff';X.fillText(w.say,x,y)}
  dbTitle();if(!w.pause){const q=$('acts').querySelector('.supn');if(q)q.textContent=`Super ${Math.floor(B.b.a(0).sp)}%`}if(!w.pause)for(const e of $('acts').querySelectorAll('.dbr'))e.classList.toggle('off',B.b.a(0).sp<+e.dataset.cost);
}
