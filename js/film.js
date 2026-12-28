/* The two ways it can end. Everything is cut to one clock: a heartbeat, 0.75 seconds to the beat. */
let film=null;const BEAT=.75;
const filmMood=(f,a,s,n,r)=>{for(const[k,v]of[['fog',f],['top',f],['amb',a],['sun',s]])mood[k]=v;applyMood(n,r)};
function drawFilm(now){
  const F=film,d=Math.min(.25,Math.max(0,(now-(F.last||now))/1000));F.last=now;F.t+=d;U.uTime.value=now/1000;
  while(F.i+1<F.shots.length&&F.t>=F.shots[F.i+1].at){F.i++;const s=F.shots[F.i];F.cap.textContent=s.say||'';F.cap.classList.toggle('loud',!!s.loud);F.black.style.opacity=s.black?1:0;F.set(s);if(s.snd)for(const k of[].concat(s.snd))snd(k);if(s.go)s.go(F);if(s.clear)for(const a of F.cast)if(a!==F.cast[0]&&Math.hypot(a.g.position.x-s.p[0],a.g.position.z-s.p[2])<1.15)a.g.visible=false}
  const s=F.shots[F.i],u=clamp01((F.t-s.at)/s.d);if(F.heart){const b=Math.floor(F.t/BEAT);if(b!==F.b&&!s.black&&!s.mute){F.b=b;snd('heart')}}
  if(!s.black){for(const a of F.cast)if(a.g.visible)a.m.userData.tick(now/1000+a.k,0,true);const c=F.cam,e=u*u*(3-2*u),L=(a,b)=>a.map((v,i)=>v+(b[i]-v)*(s.lin?u:e)),p=L(s.p,s.p2||s.p),q=L(s.q,s.q2||s.q);c.aspect=lowW/lowH;c.fov=(s.f||38)+((s.f2||s.f||38)-(s.f||38))*e;c.updateProjectionMatrix();
    const jolt=isStill.matches?0:(s.shake||0)*(1-u*.6);c.position.set(p[0]+(Math.random()-.5)*jolt,p[1]+(Math.random()-.5)*jolt,p[2]);c.lookAt(...q);c.rotateZ(((s.r||0)+((s.r2??s.r??0)-(s.r||0))*e)*PI/180);c.updateMatrixWorld();if(s.each)s.each(F,u);F.light(s,u);draw(F.scene,c)}
  X.clearRect(0,0,lowW,lowH);if(F.t>=F.end&&!F.over){F.over=1;F.res()}
}
/* shots: d in beats. p,q camera and target, r the tilt in degrees */
function rollFilm(o){return new Promise(res=>{
  const cap=el('p.fcap'),black=el('i.fblack'),box=el('div',{id:'film'},black,el('u'),el('u'),cap,el('span.fskip','Esc to skip'));document.body.append(box);$('hud').hidden=true;$('act')&&($('act').hidden=true);mode='talk';musicStop();
  let at=0;for(const s of o.shots){s.at=at;s.d*=BEAT;at+=s.d}
  const F=film={...o,t:0,i:-1,b:-1,cap,black,box,end:at,cam:new THREE.PerspectiveCamera(38,1.7,.05,90)};F.shots=o.shots;
  const key=e=>{e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'&&F.skip!=null){const s=F.shots.find(q=>q.id===F.skip);if(F.t<s.at)F.t=s.at}};addEventListener('keydown',key,true);
  F.res=()=>{removeEventListener('keydown',key,true);film=null;box.remove();for(const a of F.cast)if(a.m.userData.mat)freeModel(a.m);music('auto');mode='world';res()};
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
  const pair=(who,m,h=1.9)=>()=>{all();stand(who,0,0,.12);stand(m,-.42,-.95,.18,norm(m,h));m.m.userData.rig.face('angry')};
  const eye=(a,h)=>({go:()=>{all();stand(a,0,0,.12,norm(a,1.6));a.m.userData.rig.rage=.4;a.m.userData.rig.face('angry')},p:[.25,1.25,h],q:[0,1.2,0],f:30,mute:1});
  const step=i=>{mob.forEach((a,j)=>{const w=(j+.5)/mo*6.283,R=3.3-i*.42;a.g.position.set(Math.sin(w)*R,0,Math.cos(w)*R)})};
  F.shots=[
    {d:4,black:1,say:'Nobody stands on the seam.',snd:'drone'},
    {d:6,go:()=>{all();trio()},p:[2.4,.32,4.6],p2:[1.7,.3,3.7],q:[-.1,1,-.6],r:7,r2:11,say:'It comes up. It does not touch you.'},
    {d:4,go:()=>{all();trio()},p:[.35,1.12,1.75],p2:[.28,1.12,1.5],q:[-.12,1.0,0],f:36,r:-13,r2:-16,say:'It is looking past you.'},
    {d:4,go:()=>{all();trio();me.g.visible=false;L.m.rotation.y=.5},p:[.6,1.5,.95],q:[-.8,lt*.72,-1.2],f:30,f2:20,r:17,r2:22,snd:'stab',say:`${nm} is not looking at it.`},
    {d:3,go:()=>{all();trio();me.g.visible=false;L.m.rotation.y=.5;L.m.userData.rig.talk=1},p:[-.35,lt*.8,.15],p2:[-.42,lt*.8,-.05],q:[-.75,lt*.74,-1.15],f:40,r:-19,snd:'growl',say:'"Thank you," it says.'},
    {d:3,p:[-.2,.25,-.1],q:[-.78,lt*.8,-1.15],f:46,r:24,mute:1,say:'It has always been able to talk.'},
    {d:2,black:1,mute:1,say:'"You threw the rings. We let you."'},
    {d:2,go:()=>{all();house.visible=true;house.position.set(-1.5,0,-3);stand(mob[3],.4,.9,.25,norm(mob[3],1.5));mob[3].m.userData.rig.face('angry')},p:[2.6,.35,4.6],q:[0,1.1,-.5],f:40,r:-22,cold:1,snd:'stab',say:'"One in every house."'},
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
    {d:.9,mute:1,go:()=>{L.m.userData.rig.rage=2;L.m.userData.rig.face('angry');cry(lead,'angry')},p:[.06,lt*.86,1.25],p2:[0,lt*.98,.42],q:[0,lt*.98,0],f:44,f2:84,r:-20,r2:-34,shake:.12,snd:'stab',k2:.35},
    {id:'dark',d:.1,black:1,snd:'snap'},
    {d:5.4,black:1},{d:4,black:1,snd:'burp'},
    {d:5,black:1,loud:1,say:'THE END?'}];
  for(let i=0;i<F.shots.length;i++){const s=F.shots[i];if(!s.black&&!s.go)s.go=()=>{}}
  F.set=()=>{};return rollFilm(F);
}
/* ---------- the good one ---------- */
async function goodEnding(){
  const F={scene:new THREE.Scene(),cast:[],heart:0},lead=S.party[0],me=actorOf(F,personModel(HERO,5)),L=actorOf(F,monModel(lead)),mom=actorOf(F,personModel(LOOKS.mom,3),1),ks=clamp(1.25/L.m.userData.top,.7,1.3),lt=L.m.userData.top*ks;F.scene.add(battleFloor('meadow'),dome('meadow'));
  const g=new Geo();g.at(0,0,0);ROOMGEO_BED(g);const bed=new THREE.Mesh(g.build(),plainMat);F.scene.add(bed);
  F.set=()=>{};F.light=(s,u)=>{const w=s.w0+(s.w1-s.w0)*u,m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*w);filmMood(m([.09,.015,.025],[.68,.86,.97]),m([.15,.12,.2],MOOD.meadow.amb),m([.95,.34,.24],MOOD.meadow.sun),5+w*12,17+w*20);U.uDread.value=.62*(1-w)};
  const wall=new Geo();wall.at(0,0,0);for(let x=-3;x<3;x++){for(let z=-2;z<4;z++)wall.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],'board',[.74,.54,.36],{n:[0,1,0]});for(let y=0;y<4;y++)wall.quad([x,y,-1.6],[x+1,y,-1.6],[x+1,y+1,-1.6],[x,y+1,-1.6],'plaster',[1,.92,.76],{n:[0,.3,.95]})}for(let z=-2;z<4;z++)for(let y=0;y<4;y++)wall.quad([-3,y,z+1],[-3,y,z],[-3,y+1,z],[-3,y+1,z+1],'plaster',[.94,.85,.7],{n:[.95,.3,0]});wall.quad([-2.2,1.1,-1.56],[-1,1.1,-1.56],[-1,2.2,-1.56],[-2.2,2.2,-1.56],'window',[1.1,1.1,1],{n:[0,.3,.95]});wall.quad([1.0,1.1,-1.56],[2.2,1.1,-1.56],[2.2,2.2,-1.56],[1.0,2.2,-1.56],'window',[1.1,1.1,1],{n:[0,.3,.95]});const den=new THREE.Mesh(wall.build(),plainMat);F.scene.add(den);const out=F.scene.children.filter(o=>o!==den&&o!==bed&&!F.cast.some(a=>a.g===o));for(const o of out)o.visible=false;
  const lie=()=>{stand(me,0,.02,0,1,.42);me.m.rotation.set(-PI/2,0,0);me.g.position.z=.62;me.g.children[1].visible=false;me.m.userData.rig.face('shut')};
  F.shots=[{d:3,black:1,say:'...'},{d:3,black:1,say:'...up. Wake up.'},
    /* the same picture as the nightmare, until the light changes */
    {d:7,go:()=>{F.cast.forEach(a=>a.g.visible=false);bed.visible=false;stand(L,0,-.1,0,ks*1.2);cry(lead,'love')},p:[.1,lt*.8,1.5],p2:[.1,lt*.95,2.5],q:[0,lt*.9,0],f:40,r:-24,r2:0,w0:0,w1:1,say:`${nameOf(lead)} is standing on your chest. It wants breakfast.`},
    {d:6,go:()=>{F.cast.forEach(a=>a.g.visible=false);bed.visible=true;lie();stand(L,-1.15,.2,1.2,ks);stand(mom,1.25,-.1,-1.1);snd('heal')},p:[1.9,2.1,4.2],p2:[1.2,1.8,3.7],q:[0,.7,0],f:38,w0:1,w1:1,say:'It is morning. It is only morning.'},
    {d:2,black:1}];
  return rollFilm(F);
}
const ROOMGEO_BED=g=>{g.box(-.55,0,-.98,.55,.28,.98,'board',[.6,.42,.28]);g.box(-.55,.28,-1.02,.55,.95,-.9,'board',[.6,.42,.28],{back:1});g.box(-.5,.28,-.9,.5,.4,.94,'bed',[.96,.95,.92]);g.ellipsoid(0,.46,-.66,.36,.1,.2,'white',[1,1,1],{seg:8,ring:4})};
/* the island as it was, and as it always has been */
function wakeWorld(){
  S.end='hold';S.omen=0;S.made.lost=[];for(const c of[...S.party,...S.box])delete c.scars;healAll();for(const n of W.gone||[])if(!W.npcs.includes(n)){W.npcs.push(n);W.solid[W.I(n.x,n.y)]=1}W.gone=[];W.nb=null;dreadK=0;U.uDread.value=0;S.rest='a';
}
async function wakeHome(){
  await goodEnding();wakeWorld();const h=W.buildings.find(b=>b.role==='home');if(h){if(room)closeRoom(false);enterRoom(h);await wait(900);S.x=2;S.y=3;if(solidAt(2,3)){S.x=room.ex;S.y=room.h-1}Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]})}
  const t=(w,l,k)=>{mode='talk';return say(w,l,k)};
  await t(MOM,['There you are. You have been asleep for two days, Champion.','You won. You came down all those stairs, you got as far as the bed, and you did not take your boots off.','You were shouting. Something about a seam. Was it the trousers? I can fix the trousers.'],LOOKS.mom);
  await t(DAD,['Under the stadium? That is where they keep the folding chairs.','Nobody is missing. I counted them for you. I even counted Dill, and he moves about.'],LOOKS.dad);
  if(S.party[0])await t(nameOf(S.party[0]),['It has been sitting by the bed the whole time. It puts its head under your hand, and leaves it there.'],S.party[0]);
  mode='world';$('hud').hidden=false;hud();save(true);
}
