/* The two ways it can end. Everything is cut to one clock: a heartbeat, 0.75 seconds to the beat. */
let film=null;const BEAT=.75;
const filmMood=(f,a,s,n,r)=>{for(const[k,v]of[['fog',f],['top',f],['amb',a],['sun',s]])mood[k]=v;applyMood(n,r)};
function drawFilm(now){
  const F=film,d=Math.min(.25,Math.max(0,(now-(F.last||now))/1000));F.last=now;F.t+=d;U.uTime.value=now/1000;F.dt=d;
  while(F.i+1<F.shots.length&&F.t>=F.shots[F.i+1].at){F.i++;const s=F.shots[F.i];F.cap.textContent=s.say||'';F.cap.classList.toggle('loud',!!s.loud);F.black.style.opacity=s.black?1:0;F.set(s);if(s.snd)for(const k of[].concat(s.snd))snd(k);for(const a of F.cast){const q=a&&a.m&&a.m.userData.rig;if(q)q.hf=null}if(s.go)s.go(F);if(s.clear)for(const a of F.cast)if(a!==F.cast[0]&&Math.hypot(a.g.position.x-s.p[0],a.g.position.z-s.p[2])<1.15)a.g.visible=false}
  const s=F.shots[F.i],u=clamp01((F.t-s.at)/s.d);if(F.heart){const b=Math.floor(F.t/BEAT);if(b!==F.b&&!s.black&&!s.mute){F.b=b;snd('heart')}}
  if(!s.black){for(const a of F.cast)if(a.g.visible)a.m.userData.tick(now/1000+a.k,a.walk||0,!a.free);const c=F.cam,e=u*u*(3-2*u),L=(a,b)=>a.map((v,i)=>v+(b[i]-v)*(s.lin?u:e)),p=L(s.p,s.p2||s.p),q=L(s.q,s.q2||s.q);c.aspect=lowW/lowH;if(s.track){const h=s.track();h.forEach((v,i)=>{const w=(v-q[i])*(s.ease?e:1);p[i]+=w;q[i]+=w})}c.fov=(s.f||38)+((s.f2||s.f||38)-(s.f||38))*e;c.updateProjectionMatrix();
    const jolt=isStill.matches?0:(s.shake||0)*(1-u*.6);let z={p,q,f:c.fov,r:(s.r||0)+((s.r2??s.r??0)-(s.r||0))*e};if(typeof cnFilm==='function'){z=cnFilm(F,s,u,z);if(c.fov!==z.f){c.fov=z.f;c.updateProjectionMatrix()}}/* cinema.js frames it */c.position.set(z.p[0]+(Math.random()-.5)*jolt,z.p[1]+(Math.random()-.5)*jolt,z.p[2]);c.lookAt(...z.q);c.rotateZ((z.r||0)*PI/180);c.updateMatrixWorld();U.uFocus.value.set(lowW/2,lowH/2,24,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));if(s.each)s.each(F,u);F.light(s,u);draw(F.scene,c)}
  X.clearRect(0,0,lowW,lowH);if(F.t>=F.end&&!F.over){F.over=1;F.res()}
}
/* shots: d in beats. p,q camera and target, r the tilt in degrees */
function rollFilm(o){return new Promise(res=>{stHint('');
  const cap=el('p.fcap'),black=el('i.fblack'),box=el('div',{id:'film'},black,el('u'),el('u'),cap,el('span.fskip',o.read?'Space for the next line, Esc to skip':'Esc to skip'));document.body.append(box);if(o.warm)box.classList.add('warm');$('hud').hidden=true;$('act')&&($('act').hidden=true);mode='talk';musicStop();if(o.song)music(o.song);
  let at=0;for(const s of o.shots){s.at=at;s.d*=BEAT;at+=s.d}
  const F=film={...o,t:0,i:-1,b:-1,cap,black,box,end:at,cam:new THREE.PerspectiveCamera(38,1.7,.05,90)};F.shots=o.shots;
  const key=e=>{e.preventDefault();e.stopImmediatePropagation();if((e.key===' '||e.key==='Enter')&&F.read&&!e.repeat&&F.t>F.shots[F.i].at+.5&&F.i+1<F.shots.length)F.t=F.shots[F.i+1].at;if(e.key==='Escape'&&F.skip!=null){const s=F.shots.find(q=>q.id===F.skip);if(F.t<s.at)F.t=s.at}};addEventListener('keydown',key,true);
  F.res=()=>{removeEventListener('keydown',key,true);film=null;box.remove();for(const a of F.cast){F.scene.remove(a.g);if(a.m.userData.mat)freeModel(a.m)}for(const m of F.junk||[])F.scene.remove(m);music('auto');mode='world';res()};
})}
const actorOf=(F,m,k=0)=>{const g=new THREE.Group();g.add(m,shadowMesh(1));F.scene.add(g);const a={g,m,k};F.cast.push(a);return a};
const stand=(a,x,z,yaw=0,s=1,y=0)=>{a.g.visible=true;a.g.position.set(x,y,z);a.m.rotation.y=yaw;a.m.scale.setScalar(s);return a};
const headY=a=>(a.m.userData.top||1.2)*a.m.scale.y;

/* ---------- the bad one ---------- */
async function badEnding(){
  const F={scene:new THREE.Scene(),cast:[],heart:1,skip:'dark'},team=S.party.slice(0,3),lead=team[0],nm=nameOf(lead);
  F.scene.add(battleFloor('ember'),dome('ember'));
  const me=actorOf(F,personModel(HERO,5)),mine=team.map((c,i)=>actorOf(F,monModel(c),i*2)),L=mine[0],mom=actorOf(F,personModel(LOOKS.mom,3),1),dad=actorOf(F,personModel(LOOKS.dad,4),2),kid=actorOf(F,personModel(LOOKS[2],8),3),r=makeRng(S.seed+'mob'),
    pickN=[9,26,41,55,70,90,120,150,166,172,180,188,196,203].filter(i=>SP[i]),mob=pickN.map((i,k)=>actorOf(F,monModel(spawn(SP[i],30,r)),k*1.3+4)),big=actorOf(F,monModel(firstOne(48)[2]),9);
  const house=new THREE.Mesh(buildingGeo('house'),plainMat);house.visible=false;F.scene.add(house);
  const ks=clamp(1.35/L.m.userData.top,.75,1.35),lt=L.m.userData.top*ks,all=()=>{for(const a of F.cast){a.g.visible=false;a.walk=0;a.m.userData.rig.look=0}house.visible=false},norm=(a,h)=>h/(a.m.userData.top||1);
  const trio=()=>{stand(me,0,0,0);stand(L,-.75,-1.15,.1,ks);if(mine[1])stand(mine[1],.95,-1.6,-.2,norm(mine[1],1.3));if(mine[2])stand(mine[2],-1.95,-2.1,.3,norm(mine[2],1.4))};
  const ring=(R,face=1)=>{stand(me,0,0,0);mob.forEach((a,i)=>{const w=(i+.5)/mob.length*6.283;stand(a,Math.sin(w)*R,Math.cos(w)*R,w+(face?PI:0),norm(a,1.55+(i%3)*.25))})};
  let level=1;F.light=(s,u)=>{const k=(s.k??1)*(s.k2!=null?1+(s.k2-1)*u:1)*1.3;filmMood([.1*k,.015*k,.025*k],[.15*k,.12*k,.2*k],s.cold?[.32*k,.42*k,.62*k]:[.95*k,.34*k,.24*k],s.n||5,s.far||17);U.uDread.value=.62};
  F.set=()=>{};const hy=1.02,mo=mob.length;
  /* a single picture for the montage: somebody, and what is standing behind them */
  const pair=(who,m,h=1.9)=>()=>{all();stand(who,0,0,.12);stand(m,-.42,-.95,.18,norm(m,h));m.m.userData.rig.wear('angry')};
  const eye=(a,h)=>({go:()=>{all();stand(a,0,0,.12,norm(a,1.6));a.m.userData.rig.rage=.4;a.m.userData.rig.wear('angry')},p:[.25,1.25,h],q:[0,1.2,0],f:30,mute:1});
  const step=i=>{mob.forEach((a,j)=>{const w=(j+.5)/mo*6.283,R=3.3-i*.42;a.g.position.set(Math.sin(w)*R,0,Math.cos(w)*R)})};
  F.shots=[
    {d:4,black:1,say:'Nobody stands on the seam.',snd:'drone'},
    {d:6,go:()=>{all();trio()},p:[2.4,.32,4.6],p2:[1.7,.3,3.7],q:[-.1,1,-.6],r:7,r2:11,say:'It comes up. It does not touch you.'},
    {d:4,go:()=>{all();trio()},p:[.35,1.12,1.75],p2:[.28,1.12,1.5],q:[-.12,1.0,0],f:36,r:-13,r2:-16,say:'It is looking past you.'},
    {d:4,go:()=>{all();trio();me.g.visible=false;L.m.rotation.y=.5},p:[.6,1.5,.95],q:[-.8,lt*.72,-1.2],f:30,f2:20,r:17,r2:22,snd:'stab',say:`${nm} is not looking at it.`},
    {d:3,go:()=>{all();trio();me.g.visible=false;L.m.rotation.y=.5;L.m.userData.rig.talk=1},p:[-.35,lt*.8,.15],p2:[-.42,lt*.8,-.05],q:[-.75,lt*.74,-1.15],f:40,r:-19,snd:'growl',say:'"Thank you," it says.'},
    {d:3,p:[-.2,.25,-.1],q:[-.78,lt*.8,-1.15],f:46,r:24,mute:1,say:'It has always been able to talk.'},
    {d:2,black:1,mute:1,say:'"You threw the rings. We let you."'},
    {d:2,go:()=>{all();house.visible=true;house.position.set(-1.5,0,-3);stand(mob[3],.4,.9,.25,norm(mob[3],1.5));mob[3].m.userData.rig.wear('angry')},p:[2.6,.35,4.6],q:[0,1.1,-.5],f:40,r:-22,cold:1,snd:'stab',say:'"One in every house."'},
    {d:2,go:pair(kid,mob[8%mo],2),p:[.95,.7,1.9],q:[-.15,1.05,-.2],f:42,r:22,cold:1,snd:'stab',say:'"One at the foot of every bed."'},
    {d:2,go:pair(dad,mob[10%mo],2.2),p:[-1.1,.6,1.8],q:[-.05,1.12,-.3],f:42,r:-24,cold:1,snd:'stab',say:'"You carried us in yourselves."'},
    {d:4,go:pair(mom,mob[12%mo],2.5),p:[.5,1.0,2.1],p2:[.3,1.05,1.35],q:[-.12,1.12,-.1],q2:[-.2,1.4,-.5],f:36,r:12,r2:20,cold:1,snd:'stab',say:'"She said supper was ready."'},
    {d:6,go:()=>{all();ring(3.3)},p:[.01,7.4,.3],p2:[.01,5.4,.2],q:[0,0,0],f:44,r:0,r2:46,lin:1,snd:'stab',far:26,n:9,say:'"You never caught a single one of us. You delivered us."'},
    /* they close in, one step to the beat, and the cuts get shorter */
    {d:1,go:()=>{all();ring(3.3);step(1)},p:[.9,.24,1.5],q:[0,.95,0],f:52,r:-18,snd:'thud',shake:.05,clear:1},
    {d:1,...eye(mob[4%mo],1.5),r:21,snd:'stab'},
    {d:1,go:()=>{all();ring(3.3);step(2)},p:[-1,.24,1.4],q:[0,.95,0],f:52,r:18,snd:'thud',shake:.07,clear:1},
    {d:1,...eye(mob[9%mo],1.35),r:-23,snd:'stab'},
    {d:.75,go:()=>{all();ring(3.3);step(3)},p:[.3,2.9,1.1],q:[0,.6,0],f:56,r:28,snd:'thud',shake:.09},
    {d:.5,...eye(mob[11%mo],1.2),r:20,snd:'stab'},
    {d:.5,go:()=>{all();stand(me,0,0,0);me.m.userData.rig.panic=.6},p:[.12,1.05,1.05],q:[0,1.03,0],f:40,r:-20,snd:'thud',mute:1},
    {d:.375,...eye(mob[6%mo],1.1),r:24,snd:'stab'},{d:.375,...eye(mob[13%mo],1.1),r:-24,snd:'stab'},{d:.25,...eye(mob[2],1),r:26,snd:'stab'},{d:.25,...eye(mob[7],1),r:-26,snd:'stab'},
    /* and then it holds still */
    {d:4,mute:1,go:()=>{all();stand(me,0,0,0);me.m.userData.rig.panic=0;stand(L,-.35,-1.25,.2,ks*1.25);stand(big,.6,-3.4,-.1,norm(big,4.6))},p:[.55,.5,2.5],p2:[.4,.5,2],q:[0,1.25,-.6],q2:[0,1.75,-.8],f:46,r:9,r2:15,say:'You look round.'},
    {d:3,mute:1,go:()=>{all();stand(L,0,0,0,ks*1.25)},p:[.1,lt*.7,2.4],p2:[.06,lt*.86,1.25],q:[0,lt*.95,0],f:38,r:-10,r2:-20,snd:'growl',say:`"You always did take good care of me."`},
    {d:.9,mute:1,go:()=>{L.m.userData.rig.rage=2;L.m.userData.rig.wear('angry');cry(lead,'angry')},p:[.06,lt*.86,1.25],p2:[0,lt*.98,.42],q:[0,lt*.98,0],f:44,f2:84,r:-20,r2:-34,shake:.12,snd:'stab',k2:.35},
    {id:'dark',d:.1,black:1,snd:'snap'},
    {d:5.4,black:1},{d:4,black:1,snd:'burp'},
    {d:5,black:1,loud:1,say:'THE END?'}];
  for(let i=0;i<F.shots.length;i++){const s=F.shots[i];if(!s.black&&!s.go)s.go=()=>{}}
  F.set=()=>{};return rollFilm(F);
}
/* ---------- the good one: it is over, and it costs you the ones it was for. Then you dream ---------- */
async function goodEnding(){
  const F={scene:new THREE.Scene(),cast:[],heart:0,read:1,warm:1,skip:'weight',song:'farewell'},lead=S.party[0],me=actorOf(F,personModel(HERO,5)),bare=actorOf(F,personModel({...HERO,hat:null,nobag:1},5)),brig=bare.m.userData.rig,L=actorOf(F,monModel(lead)),rest=S.party.slice(1,4).map((c,i)=>actorOf(F,monModel(c),i+2)),ks=clamp(1.15/L.m.userData.top,.6,1.3),lt=L.m.userData.top*ks,rig=me.m.userData.rig;
  F.scene.add(battleFloor('meadow'),dome('meadow'));glow.list=[];const outdoors=F.scene.children.filter(o=>!F.cast.some(a=>a.g===o));
  const g=new Geo();g.at(0,0,0);ROOMGEO_BED(g);g.box(-.52,.38,-.3,.52,.69,.95,'bed',[1,.72,.24]);g.box(-.54,.6,-.42,.54,.73,-.2,'bed',[1,.96,.88]);
  /* a bowl on the floor, with a name on it */
  g.limb([-1.2,0,.9],[-1.2,.13,.9],.2,.26,'white',[.85,.3,.3],{n:12});g.ellipsoid(-1.2,.125,.9,.22,.02,.22,'white',[.3,.12,.12],{seg:12,ring:4});
  for(let x=-3;x<3;x++){for(let z=-2;z<5;z++)g.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],'board',[.74,.54,.36],{n:[0,1,0]});for(let y=0;y<4;y++)g.quad([x,y,-1.6],[x+1,y,-1.6],[x+1,y+1,-1.6],[x,y+1,-1.6],'plaster',[1,.92,.76],{n:[0,.3,.95]})}
  for(let z=-2;z<5;z++)for(let y=0;y<4;y++){g.quad([-3,y,z+1],[-3,y,z],[-3,y+1,z],[-3,y+1,z+1],'plaster',[.94,.85,.7],{n:[.95,.3,0]});g.quad([3,y,z],[3,y,z+1],[3,y+1,z+1],[3,y+1,z],'plaster',[.94,.85,.7],{n:[-.95,.3,0]})}
  for(const x of[-2.2,1])g.quad([x,1.1,-1.56],[x+1.2,1.1,-1.56],[x+1.2,2.2,-1.56],[x,2.2,-1.56],'window',[1.1,1.1,1],{n:[0,.3,.95]});
  const den=new THREE.Mesh(g.build(),plainMat);F.scene.add(den);
  const none=()=>{for(const a of F.cast){a.g.visible=false;a.walk=0;a.free=0;a.m.userData.rig.look=0}},field=on=>{den.visible=!on;for(const o of outdoors)o.visible=on},arms=v=>{for(const m of[rig.armR,rig.armL])if(m)m.rotation.x=v};
  F.scene.add(glow.mesh);F.set=()=>{};
  /* light: evening, a grey morning, the inside of a dream, and the first warm one */
  const LT={eve:[[.86,.52,.34],[.5,.4,.42],[.98,.6,.32],7,30],grey:[[.1,.11,.14],[.3,.33,.4],[.2,.22,.28],8,30],night:[[.02,.03,.08],[.12,.14,.28],[.1,.12,.26],8,30],dream:[[.42,.4,.62],[.56,.5,.66],[.8,.6,.42],2.5,13],warm:[[.98,.86,.6],[.78,.66,.54],[1.05,.8,.44],12,40],close:[[.98,.86,.6],[1.15,1,.86],[.6,.48,.3],12,40]};
  F.light=(s,u)=>{const a=LT[s.l||'eve'],b=LT[s.l2||s.l||'eve'],e=smooth(0,1,u),m=k=>a[k].map((v,i)=>v+(b[k][i]-v)*e);filmMood(m(0),m(1),m(2),a[3]+(b[3]-a[3])*e,a[4]+(b[4]-a[4])*e);U.uDread.value=0;U.uNight.value=0};
  const secs=t=>Math.max(3.4,1.9+t.length/15)/BEAT,flat=st=>bdFlat(st),far=flat(S.got.strings?LORE.farewell2:LORE.farewell),n=far.length||1;
  /* face to face, close enough to hold */
  const hold=k=>()=>{none();field(true);fadeOf(L,k*.92);stand(me,-.36,0,PI/2);stand(L,.36,0,-PI/2,ks);rest.forEach((a,i)=>{const f=k*2.6;stand(a,[1.7,-1.6,.5][i],[-1.5,-1.7,-2.4][i],[-.7,.7,-.1][i],1.15/(a.m.userData.top||1));fadeOf(a,f);a.g.visible=f<1})};
  const views=[{p:[2.5,.8,4.2],p2:[2,.85,3.6],q:[0,.8,-.2],f:38},{p:[-1.25,1.3,1.25],p2:[-1.05,1.25,1.05],q:[.36,lt*.72,0],f:34},{p:[1.2,1.15,1.35],p2:[1.05,1.12,1.15],q:[-.36,.95,0],f:32},{p:[0,.95,2.6],p2:[0,.9,2.1],q:[0,.74,0],f:36},{p:[-2,.45,2.6],p2:[-1.6,.5,2.4],q:[.1,.85,0],f:36}];
  const shots=[{d:3,black:1}];
  far.forEach((t,i)=>{const k=i/n;shots.push({...views[i%views.length],d:secs(t),say:t,go:hold(k),each:(F,u)=>{const v=(i+u)/n;fadeOf(L,smooth(.12,1,v)*.86);const h=smooth(.45,.62,v);arms(-1.4*h);me.g.position.x=-.36+.1*h;L.g.position.x=.36-.16*h;rig.wear('happy');if(L.m.userData.aura)L.m.userData.aura.visible=v<.3},snd:i===0?'chime':undefined})});
  shots.push({d:7,p:[0,.95,2.3],p2:[0,.92,2],q:[0,.78,0],f:36,go:()=>{hold(1)();rest.forEach(a=>a.g.visible=false);snd('fade')},each:(F,u)=>{fadeOf(L,.86+.16*smooth(0,.5,u));if(u>.55)L.g.visible=false;arms(-1.4);me.g.position.x=-.26;L.g.position.x=.2;rig.wear(u>.7?'shut':'happy')}},
    /* nobody tells your arms */
    {d:6,p:[2.4,1.7,5.2],p2:[3.2,2.3,7],q:[-.2,.7,0],f:36,go:()=>{none();stand(me,-.26,0,PI/2)},each:(F,u)=>{arms(-1.4*(1-smooth(.35,.8,u)));rig.low=u>.5?1:0;rig.wear('shut')}},{d:3,black:1,go2:1});
  const bed=eyes=>{field(false);stand(bare,0,0,0);bare.g.position.set(0,.42,.58);bare.m.rotation.set(-PI/2,0,0);bare.g.children[1].visible=false;brig.wear(eyes)},up=(x,z,yaw)=>{stand(me,x,z,yaw);me.m.rotation.set(0,yaw,0);me.g.children[1].visible=true;rig.low=0};
  const mornings=[{p:[1.5,2.2,2.4],p2:[1.3,2,2.1],q:[0,.5,.05],go:()=>{none();bed('normal')}},{p:[.75,1.0,1.95],p2:[.62,.95,1.7],q:[0,.6,.55],go:()=>{none();bed('normal')}},{p:[-2.3,.55,2.6],p2:[-2.1,.5,2.2],q:[-1.1,.2,.8],go:()=>{none();field(false);up(-.62,1.5,-1.9)}},{p:[2.6,1.7,4.2],p2:[2.3,1.6,3.8],q:[-.2,.7,.2],go:()=>{none();field(false);up(.95,1.35,-2.5);rig.low=1}}];
  flat(LORE.empty).forEach((t,i)=>shots.push({...mornings[i%4],f:38,l:'grey',d:secs(t),say:t}));
  const dr=flat(LORE.dream),D=dr.length,end=D>3?1:0;
  shots.push({l:'grey',l2:'night',p:[1.3,1.5,1.5],p2:[1.1,1.35,1.2],q:[0,.6,-.3],f:36,d:6,go:()=>{none();bed('normal');music('lullaby')},each:(F,u)=>brig.wear(u>.45?'shut':'normal')},{d:2,black:1});
  dr.slice(0,D-end).forEach((t,i)=>{const m=Math.max(1,D-end),z0=-10+9*i/m,z1=-10+9*(i+1)/m;shots.push({l:'dream',d:secs(t),say:t,p:[i%2?.9:-.7,1.05,3.1],p2:[i%2?.6:-.4,1.05,2.7],q:[0,.85,-1],f:36,go:()=>{none();field(true);fadeOf(L,0);rig.low=0;stand(me,.55,.5,PI);me.m.rotation.set(0,PI,0);me.g.children[1].visible=true;stand(L,-.35,z0,0,ks);L.walk=1;if(i===D-end-1){rest.forEach((a,j)=>{stand(a,[1.8,-2,.9][j],-3.2-j*.7,0,1.15/(a.m.userData.top||1));fadeOf(a,0)})}},each:(F,u)=>{L.g.position.z=z0+(z1-z0)*u;for(let j=0;j<2;j++)if(Math.random()<.6)glow.add({x:(Math.random()-.5)*6,y:3.2,z:2-Math.random()*6,vy:-.55,vx:.12,life:5,size:.05,cell:'orb',col:[.8,.8,.9]});glow.update(F.dt||0,F.cam)}})});
  shots.push({d:4,black:1,say:end?dr[D-1]:'',go2:1},
    /* a weight on the blanket */
    {id:'weight',d:7,l:'night',l2:'warm',p:[1.7,1.35,2.2],p2:[1.35,1.3,1.85],q:[0,.86,.45],f:36,go:()=>{none();music('dawn');bed('shut');fadeOf(L,0);const k=clamp(.62/L.m.userData.top,.3,.7);stand(L,0,.62,PI,k,.69);L.g.children[1].visible=false;snd('chime')},each:()=>brig.wear('shut')},
    {d:3,l:'warm',p:[.1,1.95,.2],p2:[.06,1.8,.1],q:[0,.56,-.5],f:36,each:(F,u)=>brig.wear(u<.3||u>.45&&u<.6?'shut':'normal')},
    {d:7,l:'close',p:[-.75,1.45,-1.35],p2:[-.5,1.38,-1.05],q:[0,1.08,.62],f:44,go:()=>{L.m.rotation.y=PI;cry(lead,'love');L.m.userData.rig.play('joy',1200)}},
    {d:6,l:'warm',p:[1.6,1.7,2.9],p2:[2.1,2,3.7],q:[0,.7,.2],f:38,go:()=>{L.free=1;snd('heal')},each:()=>brig.wear('happy')},{d:2,black:1});
  F.shots=shots;for(const s of shots)if(!s.black&&!s.go)s.go=()=>{};
  return rollFilm(F);
}
const ROOMGEO_BED=g=>{g.box(-.55,0,-.98,.55,.28,.98,'board',[.6,.42,.28]);g.box(-.55,.28,-1.02,.55,.95,-.9,'board',[.6,.42,.28],{back:1});g.box(-.5,.28,-.9,.5,.4,.94,'bed',[.96,.95,.92]);g.ellipsoid(0,.46,-.66,.36,.1,.2,'white',[1,1,1],{seg:8,ring:4})};
/* the island as it was, and as it always has been */
function wakeWorld(){
  S.end='hold';S.omen=0;delete S.made.brutal;dreadTick.b=0;FOGV[0]=44;FOGV[1]=150;S.made.lost=[];for(const c of[...S.party,...S.box])delete c.scars;healAll();for(const n of W.gone||[])if(!W.npcs.includes(n)){W.npcs.push(n);W.solid[W.I(n.x,n.y)]=1}W.gone=[];W.nb=null;dreadK=0;U.uDread.value=0;S.rest='a';
}
async function wakeHome(){
  await goodEnding();wakeWorld();const h=W.buildings.find(b=>b.role==='home');if(h){if(room)closeRoom(false);enterRoom(h);await wait(900);S.x=2;S.y=3;if(solidAt(2,3)){S.x=room.ex;S.y=room.h-1}Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]})}
  if(LORE.back&&LORE.back.length)await bdPlay(LORE.back);
  else await bdPlay([['',['There is a weight on the blanket, and it is warm, and it wants its breakfast.']],['mom',['You are both up! I will put another plate out. I never stopped putting another plate out.']]]);
  mode='world';$('hud').hidden=false;hud();save(true);
}

/* ---------- the first morning. Filmed in the real bedroom, so that the last shot can hand the camera to the player ---------- */
function morning(npc){
  const F={scene:roomScene,cast:[],junk:[],warm:1,skip:'go'},bare=actorOf(F,personModel({...HERO,hat:null,nobag:1},5)),capd=actorOf(F,personModel(HERO,5)),mom=actorOf(F,personModel(LOOKS.mom,hashStr(npc.id)),1),mr=mom.m.userData.rig,add=(g,m)=>{const o=new THREE.Mesh(g.build(),m);F.scene.add(o);F.junk.push(o);return o};
  /* sunlight, as something you could touch */
  const ray=new Geo();ray.map=fxUv;ray.at(0,0,0);for(let i=0;i<4;i++){const a=2.12+i*.25,b=1.02+i*.3,c=[.62,.48,.22].map(v=>v*(.8+(i%2)*.35));ray.quad([b-.1,.42,3.0],[b+.24,.42,3.0],[a+.2,1.95,1.02],[a,1.95,1.02],'glow',c,{s:-1});ray.quad([b,.42,2.5],[b+.3,.42,2.5],[a+.24,1.9,1.02],[a+.04,1.9,1.02],'glow',c,{s:-1})}const sun=add(ray,glowMat);sun.renderOrder=3;
  const q=new Geo();q.at(0,0,0);q.box(1.02,.42,2.86,1.98,.66,3.92,'bed',[1,.72,.24]);q.box(1.0,.6,2.76,2.0,.7,2.98,'bed',[1,.96,.88]);const quilt=add(q,plainMat);
  let me=bare,rig=bare.m.userData.rig;const wear=a=>{bare.g.visible=capd.g.visible=false;me=a;rig=a.m.userData.rig};
  const lie=()=>{wear(bare);me.g.visible=true;mom.g.visible=false;quilt.visible=true;me.g.position.set(1.5,.5,3.42);me.m.rotation.set(-PI/2,0,0);me.g.children[1].visible=false},up=(x,y,z,yaw)=>{me.g.visible=true;quilt.visible=false;me.g.children[1].visible=y<.1;me.g.position.set(x,y,z);me.m.rotation.set(0,yaw,0)},
    dust=()=>{if(Math.random()<.3&&!isStill.matches)glow.add({x:2.05+Math.random()*.8,y:.5+Math.random()*.6,z:1.3+Math.random()*1.6,vy:.05,vx:.04,life:2.4,size:.022,cell:'orb',col:[1,.86,.5]});glow.update(film.dt||0,film.cam)},shut=()=>{rig.wear('shut');dust()},arms=(a,b)=>{for(const[r,v]of[[rig,a],[mr,b]])for(const m of[r.armR,r.armL])if(m)m.rotation.x=v};
  F.light=(s,u)=>{mood.fog=[.03,.025,.07];mood.amb=[.62,.56,.6];mood.sun=[.66,.54,.36];applyMood(40,70);U.uNight.value=0;U.uDread.value=0};F.set=()=>{};
  /* where the game's own camera will be standing */
  const R=room,asp=lowW/lowH,hw=(R.w+2)/2,vis=Math.min(1,asp*4.3/hw),px=3.5,pz=3.6,tx=hw+(px-hw)*(Math.max(0,1-vis)*.9+.12),tz=(R.h+1)/2+.9+(pz-(R.h+1)/2)*.42;
  const hb=new THREE.Box3(),hv=new THREE.Vector3(),track=()=>{me.g.updateMatrixWorld(true);hb.setFromObject(rig.head).getCenter(hv);return[hv.x,hv.y,hv.z-.06]};
  F.shots=[{d:3,black:1,snd:'birds'},
    {d:7,go:lie,each:shut,track,ease:1,p:[2.35,1.5,2.75],p2:[1.95,1.42,3.1],q:[2.5,1.55,1.03],q2:[1.5,.62,2.42],f:40,f2:34},
    {d:6,go:lie,each:shut,track,p:[1.5,2.5,2.62],p2:[1.5,1.42,2.6],q:[1.5,.6,2.44],f:38,f2:34,r:80,r2:0,snd:'birds'},
    {d:5,go:lie,track,each:(F,u)=>{rig.wear(u<.26||u>.36&&u<.46||u>.58&&u<.64?'shut':'normal');dust()},p:[1.6,1.62,2.5],p2:[1.56,1.5,2.42],q:[1.5,.66,2.42],f:36},
    {d:3,go:lie,each:(F,u)=>{const e=smooth(.1,.85,u);me.m.rotation.x=-PI/2*(1-e);me.g.position.y=.5-.06*e;quilt.visible=u<.3;rig.wear('normal');dust()},p:[3.7,1.5,4.0],p2:[3.6,1.5,3.9],q:[1.5,.8,2.9],q2:[1.5,1.05,3.2],f:36},
    {d:4,go:()=>{up(1.5,.44,3.42,1.1);me.free=1;rig.play('yawn',2600)},each:dust,p:[3.85,1.45,4.0],p2:[3.6,1.5,3.95],q:[1.5,1.45,3.4],f:44},
    {d:2,go:()=>{up(1.5,.44,3.42,PI/2);snd('dash')},each:(F,u)=>{const e=Math.min(1,u*1.35);me.g.position.set(1.5+2*e,.44*(1-e)+Math.sin(e*PI)*.5,3.42+.18*e);if(e>=1&&!F.land){F.land=1;snd('step');rig.play('hop',300)}},p:[2.9,.7,6.3],q:[2.2,.9,3.4],q2:[3.0,.8,3.5],f:42},
    {d:5,go:()=>{wear(capd);up(3.5,0,3.6,PI/2);mom.g.visible=true;mom.free=1;stand(mom,6.6,3.5,-PI/2+.35);mr.play('wave',1500)},each:(F,u)=>{if(u>.5&&!F.w2){F.w2=1;mr.play('wave',1500)}},p:[4.3,.95,4.5],p2:[4.7,1,4.3],q:[6.6,.98,3.5],f:34,say:'Mom: "There you are! Up, up, up. It is the big day."'},
    {d:3,go:()=>{mom.walk=1;mom.m.rotation.y=-PI/2},each:(F,u)=>{mom.g.position.x=6.6-2.52*Math.min(1,u*1.1);mom.g.position.z=3.5+.1*u;mom.walk=u<.9?1:0},p:[4.3,2.1,6.3],q:[4.9,.8,3.6],q2:[3.9,.85,3.6],f:38},
    {d:7,go:()=>{me.free=mom.free=0;mom.walk=0;stand(mom,4.0,3.6,-PI/2);up(3.56,0,3.6,PI/2);snd('heal')},each:(F,u)=>{const e=smooth(0,.12,u);arms(-1.45*e,-1.35*e);me.m.rotation.z=-.07*e;mom.m.rotation.z=.12*e+Math.sin(u*14)*.015;rig.wear('happy');mr.face('happy')},p:[3.75,1.15,6],p2:[3.8,1.12,5.1],q:[3.78,.92,3.6],f:34,say:'"Professor Tansy has a monster for you. Your very first!"'},
    {d:6,go:()=>{me.m.rotation.z=mom.m.rotation.z=0;stand(mom,4.4,3.6,-PI/2);me.free=mom.free=1;rig.play('nod',1100);mr.play('point',1000)},each:(F,u)=>rig.wear('happy'),p:[5.5,1.5,4.3],p2:[5.2,1.45,4.3],q:[3.6,.95,3.6],f:34,say:'"Purple roof, across the square. Straight there, no tall grass. I love you."'},
    {id:'go',d:5,go:F=>{F.box.classList.add('open');wear(capd);me.g.visible=mom.g.visible=true;mom.walk=0;quilt.visible=false;up(3.5,0,3.6,PI/2);mom.m.rotation.set(0,-PI/2,0)},each:(F,u)=>{const e=smooth(0,.6,u);mom.g.position.set(4.4+.1*e,0,3.6);me.m.rotation.y=PI/2*(1-smooth(.4,.9,u));sun.visible=u<.7},p:[4.0,1.9,6.2],p2:[tx,8.3,tz-1.15+7.6],q:[3.8,.95,3.6],q2:[tx,.4,tz-1.15-.7],f:36,f2:38}];
  return rollFilm(F);
}
