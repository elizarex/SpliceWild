/* The toll gate. Prefix tg. One town on the road is really shut: a gate as high as a house, a fence all the way round, and Toll
   sitting behind it. Put him on his back and the gate goes up for good. Lose, and you wake up in your last rest house, as after any
   other fight, and he is still there. S.sg.flag.tg_open is the only thing that is kept.
   Once he is down there is a choice. Finish it, and he turns to stone and bursts. The five big pieces lie about until you pick them up,
   and each is a donor in the Fusion Lab, good for its own part of a body. S.tg={bits:{head:1..},drop:[[part,x,y]..]}. All five: there he is.
   Nobody is ever shut in: while you are inside, or while that town is where you would wake up, the gate stays open.
   Words: Rocky Malloy. Story: Dez Fontaine. Bridget and Toll come from js/early.js. */
const TG={id:'d',w:null,t:null,gates:[],ring:[],shut:0,lift:0,to:0,fall:0,g:null,near:0,busy:0,tick:0,cool:0},TG_H=2.75,TG_B=5.05,TG_W=4;/* the door, and the beam above it: he looks through between them */
/* on his back, all four in the air, and enjoying it */
CLIPS.tgflat=(t,o)=>{const u=clamp01(t*46),e=u*u*(3-2*u),k=t*150;o.rx=-1.5*e;o.y=0;o.z=.25*e;o.aR=(-1.9+Math.sin(k)*.45)*e;o.aL=(-1.9+Math.sin(k+2)*.45)*e;o.oR=o.oL=.5*e;o.lA=(-1.1+Math.sin(k*1.2)*.5)*e;o.lB=(-1.1-Math.sin(k*1.2)*.5)*e;o.hx=.35*e;o.jaw=.5*e+Math.sin(k)*.2*e;o.face='joy'};
const tgOpen=()=>!!(S&&sgS().flag.tg_open),tgHere=()=>TG.w&&W===TG.w,tgShutTown=id=>!!(TG.shut&&TG.t&&id===TG.t.id);
const tgInside=()=>!!TG.t&&(room?room.b&&room.b.town===TG.t.id:tgHere()&&Math.abs(S.x-TG.t.x)<=TG.t.hw+1&&Math.abs(S.y-TG.t.y)<=TG.t.hh+1);
/* ---------- where it stands ---------- */
function tgSetup(w){
  if(TG.g){if(TG.g.parent)TG.g.parent.remove(TG.g);TG.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
  Object.assign(TG,{w,t:w.towns.find(t=>t.id==='d')||null,gates:[],ring:[],shut:0,lift:0,to:0,fall:0,g:null,busy:0});const t=TG.t;if(!t)return;
  const x0=t.x-t.hw-1,x1=t.x+t.hw+1,y0=t.y-t.hh-1,y1=t.y+t.hh+1,sides=new Set(w.routes.filter(r=>r.a===t.id||r.b===t.id).map(r=>{const o=w.towns.find(q=>q.id===(r.a===t.id?r.b:r.a));return Math.sign(o.x-t.x)||1}));
  for(const s of sides)TG.gates.push({s,x:s>0?x1:x0,y:t.y-1});
  /* a forecourt: no gate worth its name stands in a wood */
  const keep=new Set([...w.npcs,...w.signs,...w.nests].map(n=>w.I(n.x,n.y)));for(const d of w.decor)for(let y=d.y;y<d.y+d.h;y++)for(let x=d.x;x<d.x+d.w;x++)keep.add(w.I(x,y));
  for(const g of TG.gates)for(let k=-3;k<=15;k++)for(let y=g.y-7;y<=g.y+10;y++){const x=g.x+g.s*k;if(!w.inb(x,y))continue;const i=w.I(x,y),o=w.obj[i],lane=y>=g.y-1&&y<=g.y+4&&k<=9;if(keep.has(i)||w.ground[i]===G.WATER||w.ground[i]===G.BRIDGE)continue;if(o>=1&&o<=6&&(k>=0||lane)){w.obj[i]=0;w.solid[i]=0}if(k>=0)w.tall[i]=0;if(lane&&!w.solid[i]&&w.ground[i]!==G.PAVE)w.ground[i]=G.PATH}
  const gateAt=(x,y)=>TG.gates.find(g=>x===g.x&&y>=g.y&&y<g.y+TG_W),post=(x,y)=>TG.gates.some(g=>x===g.x&&(y===g.y-1||y===g.y+TG_W));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(x===x0||x===x1||y===y0||y===y1){if(!w.inb(x,y))continue;const i=w.I(x,y);TG.ring.push({x,y,i,gate:!!gateAt(x,y),post:post(x,y),was:0})}}
const tgTile=(x,y)=>TG.ring.find(q=>q.x===x&&q.y===y);
function tgSet(on){if(!TG.w||!!on===!!TG.shut)return;TG.shut=on?1:0;for(const q of TG.ring){if(on){q.was=TG.w.solid[q.i]?1:0;TG.w.solid[q.i]=1}else if(!q.was&&!q.post)TG.w.solid[q.i]=0}if(on)TG.lift=TG.to=TG.fall=0}
function tgWatch(boot){
  if(!S||!TG.t||!tgHere()||TG.busy)return;const want=!tgOpen()&&!tgInside()&&S.rest!==TG.t.id&&S.party.length>0;if(want===!!TG.shut)return;
  if(!want){tgSet(0);TG.to=1;return}/* it does not come down in front of your nose */
  const d=Math.max(Math.abs(S.x-TG.t.x)-TG.t.hw,Math.abs(S.y-TG.t.y)-TG.t.hh);if(boot||d>18)tgSet(1)}
{const o=bootWorld;bootWorld=w=>{const r=o(w);tgSetup(CT.on&&CT.IW||UN.on&&UN.IW||W);if(!CT.on&&!UN.on)tgWatch(1);return r}}
/* ---------- nobody gets in another way ---------- */
{const o=travel;travel=t=>{if(!tgShutTown(t.id))return o(t);if(UN.on)unLeave();if(CT.on)CT.leave();const g=TG.gates[0],[x,y]=tgFront(g);place(x,y);S.dir=g.s>0?1:2;toast(`The gate at ${t.n} is shut. Somebody very large is sitting behind it.`,5200);hud();save()}}
/* a free tile outside, on the road */
function tgFront(g){for(let k=3;k<9;k++)for(const y of[g.y+1,g.y+2,g.y,g.y+3]){const x=g.x+g.s*k;if(!solidAt(x,y))return[x,y]}return[g.x+g.s*4,g.y+1]}
// Approach only parks the vehicle. Bridget owns the conversation.
function tgKeeper(){
  if(!TG.shut||!tgHere()||room||WV.on||TG.busy||!isFree()||P.t<1)return null;
  return TG.gates.find(g=>{
    const d=(S.x-g.x)*g.s;
    return d>=1&&d<=2&&Math.abs(S.y-g.y-1)<=1&&DIRS[S.dir][0]===-g.s;
  });
}
{const tick=whTick;whTick=function(dt){
  const oldX=S.x,oldY=S.y;
  tick(dt);
  if(!WV.on||!TG.shut||!tgHere()||room||!isFree()||TG.busy)return;
  const g=TG.gates.find(q=>{
    const d=(S.x-q.x)*q.s;
    return d>0&&d<=7&&S.y>=q.y-1&&S.y<=q.y+TG_W&&
      ((oldX-S.x)*q.s>0||Math.abs(oldY-q.y-1)>Math.abs(S.y-q.y-1));
  });
  if(!g)return;
  whOff(false,g);
  S.dir=g.s>0?1:2;
  toast('Gate closed. Walk up to Bridget and talk to her.',3800);
}}
{const show=actButton;actButton=function(){
  show();
  if(tgKeeper()){$('act').hidden=false;$('act').textContent='Talk to Bridget'}
}}
function tgBump(x,y){if(!TG.shut||room||!tgHere())return 0;const q=tgTile(x,y);if(!q)return 0;const n=performance.now();if(n<TG.cool)return 1;TG.cool=n+1600;
  if(q.gate||q.post){toast('Talk to Bridget at the gate.',2400);return 1}
  toast('The fence goes all the way round. The gate is on the road.',3400);return 1}
{const o=tryStep;tryStep=function(d,no){const x=S.x+DIRS[d][0],y=S.y+DIRS[d][1],ok=o(d,no);if(!ok&&!WV.on&&P.t>=1)tgBump(x,y);return ok}}
{const o=interact;interact=function(){
  const g=tgKeeper();
  if(g)return tgMeet(g);
  return o();
}}
/* ---------- how it looks ---------- */
function tgBuild(){
  const G_=new THREE.Group(),add=(g,to)=>{const m=new THREE.Mesh(g.build(),worldMat),s=new THREE.Mesh(m.geometry,castProps);s.onBeforeRender=castTick;s.renderOrder=.5;to.add(m,s)},w=[.5,.33,.2],w2=[.38,.25,.16],iron=[.24,.25,.3],red=[.8,.17,.13],pale=[.95,.92,.84];
  /* the fence: he did it himself, with whatever was standing about */
  const f=new Geo(),F=new THREE.Group();f.at(0,0,0);for(const q of TG.ring){if(q.gate||q.post||q.was)continue;const v=q.x===TG.ring[0].x||q.x===TG.ring[TG.ring.length-1].x;for(let k=0;k<3;k++){const u=(k+.5)/3,x=q.x+(v?.5:u),z=q.y+(v?u:.5),y=heightAt(x,z),h=1.55+h2(q.x*3+k,q.y*3,7)*.55,c=mulc(w,.8+h2(q.x*3+k,q.y,8)*.4);f.limb([x,y-.2,z],[x,y+h,z],.15,.13,'board',c,{n:6});f.limb([x,y+h,z],[x+(h2(q.x+k,q.y,9)-.5)*.1,y+h+.32,z],.13,.01,'board',mulc(c,1.25),{n:6})}
    const a=v?[q.x+.5,q.y]:[q.x,q.y+.5],b=v?[q.x+.5,q.y+1]:[q.x+1,q.y+.5];for(const h of[.55,1.2])f.limb([a[0],heightAt(...a)+h,a[1]],[b[0],heightAt(...b)+h,b[1]],.05,.05,'board',w2,{n:4})}
  add(f,F);G_.add(F);G_.fence=F;G_.doors=[];
  for(const g of TG.gates){
    const cx=g.x+.5,cz=g.y+TG_W/2,y=Math.max(heightAt(cx,cz-2),heightAt(cx,cz+2),heightAt(cx,cz)),lo=Math.min(heightAt(cx,cz-2.6),heightAt(cx,cz+2.6),y)-.4,t=new Geo(),T=new THREE.Group();g.h=y;t.at(0,0,0);
    for(const s of[-1,1]){const z=s*(TG_W/2+.5);t.box(-.62,lo-y,z-.62,.62,.9,z+.62,'rock',[.56,.53,.5]);for(const a of[-.44,.44])for(const b of[-.44,.44])t.limb([a,.8,z+b],[a*.86,7.5,z+b*.86],.17,.15,'board',w,{n:7});for(let k=0;k<4;k++){const h=1.5+k*1.6;for(const a of[-.4,.4]){t.limb([a,h,z-.42],[a,h+1.3,z+.42],.06,.06,'board',w2,{n:4});t.limb([-.42,h,z+a],[.42,h+1.3,z+a],.06,.06,'board',w2,{n:4})}}
      t.box(-.72,7.4,z-.72,.72,7.62,z+.72,'board',w2,{back:1});for(let i=0;i<4;i++){const a=i*PI/2+PI/4,b=a+PI/2;t.tri([0,9,z],[Math.sin(a)*1.25,7.6,z+Math.cos(a)*1.25],[Math.sin(b)*1.25,7.6,z+Math.cos(b)*1.25],'shingle',mulc(red,.8+i%2*.3),{n:[Math.sin(a+PI/4)*.8,.6,Math.cos(a+PI/4)*.8]})}
      t.limb([0,8.9,z],[0,10.1,z],.04,.03,'metal',iron,{n:5});for(let i=0;i<4;i++)t.quad([.02,10.05-i*.02,z+i*.22],[.02,10.05-i*.02-.02,z+i*.22+.22],[.02,9.6+i*.04,z+i*.22+.22],[.02,9.56+i*.04,z+i*.22],'fabric',i%2?pale:red,{n:[1,.2,0]}),t.quad([.01,10.05-i*.02-.02,z+i*.22+.22],[.01,10.05-i*.02,z+i*.22],[.01,9.56+i*.04,z+i*.22],[.01,9.6+i*.04,z+i*.22+.22],'fabric',i%2?pale:red,{n:[-1,.2,0]})}
    /* two beams for the gate to run between, the wheel, and the word on both sides */
    for(const x of[-.42,.42])t.limb([x,TG_B,-3],[x,TG_B,3],.17,.17,'board',w2,{n:8});for(const s of[-1,1]){const x=s*.62;t.box(Math.min(x,x+s*.1),TG_B+.2,-1.45,Math.max(x,x+s*.1),TG_B+1.3,1.45,'board',[.93,.86,.66],{back:1});
      const X=x+s*.13,L=(a,b)=>t.limb([X,TG_B-.35+a[1],-s*a[0]],[X,TG_B-.35+b[1],-s*b[0]],.05,.05,'white',[.13,.1,.12],{n:5}),q=[[-1.12,0],[-.42,1],[.3,2],[.92,2]];for(const[o,k]of q){if(k===0){L([o-.24,1.45],[o+.24,1.45]);L([o,1.45],[o,.78])}else if(k===1){for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283;L([o+Math.sin(a)*.26,1.11+Math.cos(a)*.34],[o+Math.sin(b)*.26,1.11+Math.cos(b)*.34])}}else{L([o-.2,1.45],[o-.2,.78]);L([o-.2,.78],[o+.24,.78])}}}
    add(t,T);T.position.set(cx,y,cz);T.rotation.y=0;
    const d=new Geo(),D=new THREE.Group();d.at(0,0,0);for(let i=0;i<8;i++){const z=-1.96+i*.56;d.box(-.13,.02,z-.23,.13,TG_H-.12+(i%2)*.16,z+.23,'board',mulc(i%2?red:pale,.92+h2(i,3,1)*.12),{back:1})}for(const h of[.4,1.4,2.4])d.box(-.21,h-.14,-2.18,.21,h+.14,2.18,'metal',iron,{back:1});for(let i=0;i<8;i++)for(const h of[.4,1.4,2.4])for(const s of[-1,1])d.ellipsoid(s*.23,h,-1.96+i*.56,.05,.06,.06,'metal',[.6,.6,.66],{seg:6,ring:4});add(d,D);T.add(D);G_.add(T);G_.doors.push(D)}
  return G_}
let tgMon=null;
function tgGiant(lv){/* Toll himself, in his full size. He grows with you, and with how many you bring */
  const q=evMon('toll','brute',['Earth','Grass'],1.6,'Toll');if(!lv)return tgMon||(tgMon={...q,g:{...q.g,sz:[1.7,1.7]},id:'tg_toll'});
  const c=spawn(SP[q.sp],lv,makeRng('toll fight'+lv));c.nick='Toll';c.g={...q.g,sz:[1.7,1.7]};c.b={...c.b,hp:Math.round(c.b.hp*(1.15+.3*(Math.min(4,S.party.filter(m=>m.hp>0).length)-1)))};c.hp=maxHp(c);return c}
const TG_TALL=4.75;
function tgDraw(t,dt){
  TG.tick-=dt;if(TG.tick<0){TG.tick=.5;tgWatch()}
  if(!TG.t||!tgHere()||room||CT.on||UN.on){if(TG.g)TG.g.visible=false;return}
  const far=Math.hypot(Math.max(0,Math.abs(P.fx-TG.t.x)-TG.t.hw),Math.max(0,Math.abs(P.fy-TG.t.y)-TG.t.hh))>75;if(far){if(TG.g)TG.g.visible=false;return}
  if(!TG.g){if(TG.shut||tgOpen()){TG.g=tgBuild();if(!TG.shut){TG.lift=TG.to=1;TG.fall=1}}else return}
  if(TG.g.parent!==worldScene)worldScene.add(TG.g);TG.g.visible=true;if(!TG.shut&&!TG.busy)TG.to=1;if(TG.shut&&!TG.busy)TG.to=TG.lift=TG.fall=0;
  TG.lift+=clamp(TG.to-TG.lift,-dt*2,dt*(isStill.matches?9:.42));if(TG.lift>.98&&TG.to===1&&!RS)TG.fall=Math.min(1,TG.fall+dt*.6);const u=TG.lift*TG.lift*(3-2*TG.lift);for(const d of TG.g.doors){d.position.y=u*(TG_H+.05);d.position.x=TG.lift>0&&TG.lift<1?Math.sin(t*41)*.02:0}
  TG.g.fence.visible=TG.fall<1&&(!tgOpen()||TG.busy||TG.fall>0);TG.g.fence.position.y=-TG.fall*2.4;
  if(TG.shut&&!TG.busy&&!RS)for(const gate of TG.gates){
    const x=gate.x+.5+gate.s*.54,z=gate.y+1.5;
    if(Math.hypot(x-P.fx,z-P.fy)<36)
      ent('TG:keeper'+gate.s,()=>personModel(LOOKS.sg_stile,41),x,z,gate.s*PI/2,t,0,{shadow:.72});
  }
  /* Toll: behind the gate you are nearest to while it is shut, beside it afterwards */
  tgBits(t,dt);if(RS&&(RS.act.toll||TG.busy)||!TG.gates.length||sgS().flag.tg_dead)return;const g=TG.gates.slice().sort((a,b)=>Math.abs(a.x-P.fx)-Math.abs(b.x-P.fx))[0],x=g.x+.5-g.s*(TG.shut?2.1:1.6),z=g.y+TG_W/2+(TG.shut?0:4.4);
  if(Math.hypot(x-P.fx,z-P.fy)<46){const a=Math.atan2(P.fx-x,P.fy-z),f=g.s>0?PI/2:-PI/2;let d=a-f;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;TG.a=TG.a||{};TG.a.e=ent('TG:toll',()=>monModel(tgGiant()),x,z,f+clamp(d,-.8,.8),t,0,{scale:TG.sc||1,shadow:2.2,actor:TG.a});TG.sc=TG_TALL/(TG.a.e.m.userData.top||1.4)}}
{const o=drawStory;drawStory=function(t,dt){o(t,dt);tgDraw(t,dt)}}
/* a picture of ours stays until the next one is asked for, however many lines are said over it */
{const o=raAuto;raAuto=function(A,w,raw){if(RS&&RS.cam&&RS.cam.k==='tg'){RS.keep=0;return}return o(A,w,raw)}}
/* ---------- the scene is always played in front of the gate ---------- */
{const o=raFind;raFind=function(x,y){const g=TG.busy&&TG.at;return g&&!room?{x:g.x+.5+g.s*3.4,z:g.y+TG_W/2,th:g.s*PI/2}:o(x,y)}}
/* more directions: ['tgcam',name]  ['tgtoll',z]  ['tggate']. Places are x to the side and z towards the camera, with the gate at z -3.4 */
const TG_CAM={gate:[[-3.2,1.1,4.6],[.4,3.3,-3.4],46,[-2.6,1.3,3.8]],over:[[-1.3,1.6,2.9],[.1,3.6,-4.6],38,[-.9,1.9,1.7]],foot:[[1.9,.45,2.9],[-.2,2.5,-3.6],50,[2.3,.6,3.5]],talk:[[-1.5,1.35,2.6],[.75,1.05,-.4],36,[-1.3,1.3,2.2]],lift:[[2.8,.7,5.6],[0,3.2,-3.4],52,[2.2,1.3,6.6]],talk2:[[.7,1.4,3.1],[2.6,1.02,.1],36,[.9,1.35,2.8]],over2:[[1.6,1.5,2.2],[0,.9,-1.9],40,[1.2,1.3,1.4]],far:[[5.4,2.6,7.4],[0,1.7,-1.9],50,[5.8,2.9,8]],down:[[4.6,3.1,5.6],[-.1,1.1,-1.9],50,[3.9,2.8,5]]};
{const o=acDir;acDir=async function(s,A){const[k,a]=s;
  if(k==='tgcam'){if(!RS)return;const[p,q,f,p2]=TG_CAM[a],h=TG.at&&TG.at.h!==undefined?TG.at.h:heightAt(RS.cx,RS.cz),v=q=>{const c=raPt(q[0],q[2]);return[c.x,Math.max(h+q[1],heightAt(c.x,c.z)+.35),c.z]};RS.cam={p:v(p),p2:v(p2),q:v(q),q2:v(q),f,t:0,d:7,r:0,k:'tg',trk:null,ax:0,az:0};RS.keep=1;const c=RS.cam;cnFocus(Math.hypot(c.p[0]-c.q[0],c.p[1]-c.q[1],c.p[2]-c.q[2]));return}
  if(k==='tgtoll'){const t=RS&&RS.act.toll;if(!t)return;const p=raPt(s[2]||0,a);t.x=p.x;t.z=p.z;t.path=[];t.mv=0;t.sc=TG.sc||2.6;t.h=TG_TALL*.95;t.yaw=raYaw(t,[0,6]);t.make=()=>monModel(tgGiant());/* a fresh one in every scene: a body that stood still for a whole fight has lost track of the time */t.key='RA:tgtoll'+TG.kn;t.mute=1;return}
  if(k==='tgstone'){const t=RS&&RS.act.toll;if(!t)return;t.make=()=>monModel(tgStone());t.key='RA:tgstone'+TG.kn;t.mute=1;return}
  if(k==='tgburst'){const t=RS&&RS.act.toll;if(t){tgBurst(t.x,t.z);t.gone=1}return}
  if(k==='tggate'){TG.to=1;snd('creak');return}return o(s,A)}}
const TG_STILE=[['put','stile',1.1,-.5,'me'],['cam','two','stile','me']];
const TG_SCENE={
 first:[
  ['say','stile',['You cannot come through. It is not me. I only built it.'],[['put','stile',1.1,-.5,'me'],['tgcam','gate'],['act','stile','shrug',1100]]],
  ['wait',0,[['put','toll',0,-5.6,'me'],['tgtoll',-9],['snd','thud'],['shake',.08],['wait',420],['snd','thud'],['shake',.12],['wait',420],['tgtoll',-5.6],['tgcam','over'],['snd','growl'],['shake',.2],['act','toll','stomp',1000],['do','lead','shrinkback',1500],['wait',1100]]],
  ['say','stile',['This is Toll. I put up a gate, and one morning he was sitting on the other side of it. So I put up a bigger gate. He likes it. He thinks that it is for him.','He will not take money. I tried him with money. He ate it, and he was sad.'],[['tgcam','talk'],['tone','stile','sad']]],
  ['say','stile',['He wants somebody to play with. Put him on his back and the gate goes up. That is the toll.','In four months nobody has so much as moved him.'],[['tgcam','foot'],['act','toll','roar',1200]]],
  ['ask','',['Toll puts his chin on the gate. He looks at you. He has very hopeful eyes, for a hill.'],[
    ['Put him on his back',[['flag','tg_go',1]]],
    ['Tell him a joke first',[['flag','tg_go',1],['flag','ev_joke',1],['say','',['"What is brown and sticky?" you say.','Toll thinks about it. You can see it going round.','"A stick."'],[['tgcam','over'],['act','toll','look',1500]]],['say','',['Nobody moves. A bird stops. Then it begins in his feet, and the gate starts to rattle.'],[['tgcam','foot'],['act','toll','stomp',1500],['shake',.16],['snd','thud']]],['say','stile',['He is LAUGHING! Oh dear. Now he REALLY wants to play.'],[['tgcam','talk'],['act','stile','cheer',1100]]]]],
    ['Not today',[['flag','tg_go',0],['say','stile',['Very wise. It is a nice day for walking round.','You cannot walk round. He did the fence himself. I just mean that it is a nice day.'],[['tgcam','talk'],['act','stile','shrug',1100]]]]]],[['tgcam','over']]]],
 again:[
  ['ask','stile',['He remembers you. He has been rolling about, to practise. I have had to move the bench.'],[
    ['Put him on his back',[['flag','tg_go',1]]],
    ['Not today',[['flag','tg_go',0]]]],[['put','stile',1.1,-.5,'me'],['put','toll',0,-5.6,'me'],['tgtoll',-5.6],['tgcam','foot'],['act','toll','stomp',1100],['shake',.08]]]],
 down:[
  ['wait',0,[['put','stile',2.9,.1,'me'],['put','toll',0,-1.6,'me'],['tgtoll',-1.9],['tgcam','down'],['act','toll','tgflat',60000],['shake',.24],['snd','boom'],['wait',900]]],
  ['say','stile',['He is on his BACK. Look at his little face! That is the first time that I have seen him smile with his mouth shut.'],[['tgcam','down'],['act','stile','cheer',1300]]],
  ['ask','',['He is lying there with everything showing. He thinks that this is still the game.'],[
    ['Give him a hand up',[['flag','tg_end',1]]],
    ['Finish it',[['flag','tg_end',2]]]],[['tgcam','down']]]],
 won:[
  ['wait',0,[['put','stile',1.1,-.5,'me'],['put','toll',0,-1.6,'me'],['act','toll','joy',1200],['tgtoll',-2,-4.2],['tgcam','lift'],['wait',300],['tggate'],['shake',.05],['wait',2500],['snd','clang'],['shake',.12],['act','toll','stomp',900],['wait',500]]],
  ['say','stile',['It is up, and it can stay up. I only built it to have somebody to say good morning to.','Now he says it. It takes him until about eleven.'],[['tgcam','talk'],['tone','stile','calm'],['heart','toll']]],
  ['give',{coins:260,tonic:2}],
  ['say','',['Behind the two of you, Toll has started to eat the fence. Nobody has the heart to stop him.'],[['tgcam','lift'],['act','toll','stomp',900],['snd','thud']]]],
 dead:[
  ['say','',['You do not stop.'],[['put','stile',2.9,.1,'me'],['put','toll',0,-1.6,'me'],['tgtoll',-1.9],['act','toll','tgflat',90000],['tgcam','over2'],['snd','smash'],['shake',.3],['do','lead','shrinkback',1500]]],
  ['say','stile',['What are you doing? He is down. He is DOWN. That was the whole game.'],[['tgcam','talk2'],['face','stile','shock'],['act','stile','startle',1000]]],
  ['wait',0,[['tgcam','down'],['tgstone'],['act','toll','tgflat',90000],['snd','creak'],['shake',.06],['wait',1500]]],
  ['say','',['He goes grey, from the feet up. He is still smiling. It sets like that.'],[['tgcam','down']]],
  ['wait',0,[['tgcam','far'],['snd','clang'],['shake',.1],['wait',700],['tgburst'],['snd','boom'],['shake',.5],['wait',2600]]],
  ['say','stile',['He was a bit of hill that had got up to have a look round. That is all that he was.','I am not going to shout at you. I am going to stand here.'],[['put','stile',1.1,-.5,'me'],['tgcam','talk'],['tone','stile','sad']]],
  ['wait',0,[['tgcam','lift'],['tggate'],['shake',.05],['wait',2400],['snd','clang'],['wait',400]]],
  ['say','stile',['There. It goes up by itself, with nobody leaning on it.','The big bits are what the fusion people like. Take them. I would rather not have them lying about, looking at me.'],[['tgcam','talk'],['act','stile','slump',1400]]]]};
async function tgPlay(k){TG.kn=(TG.kn||0)+1;await sgPlay({id:'tg.'+k,do:TG_SCENE[k]})}
async function tgMeet(g){
  if(TG.busy||!TG.shut||!isFree()||sgBusy||WV.on)return;TG.busy=1;TG.at=g;TG.cool=performance.now()+2500;P.path=[];after=null;keys.clear();hold=null;riding=false;mode='talk';let won=false;const f=sgS().flag;
  try{
    if(!S.party.some(c=>c.hp>0)){await say('Bridget Stile',['Look at the state of your lot. Go and lie down, all of you. He will keep.'],LOOKS.sg_stile);return}
    f.tg_go=0;await tgPlay(f.tg_met?'again':'first');f.tg_met=1;save(true);if(!f.tg_go)return;mode='talk';
    const lv=clamp(Math.max(...S.party.map(c=>c.lv)),6,50),r=await startBattle(S.party,[tgGiant(lv)],{trainer:1,smart:1,boss:1,noScar:1,foeName:'The gate',look:LOOKS.sg_stile,biome:W.biome(g.x,g.y)});won=r.over==='win';
    /* it is open from here on, whatever happens to the scene */
    if(won){f.tg_open=1;TG.shut=1;tgSet(0)}else TG.at=null;
    if(!await settle(r))return;f.tg_end=1;await tgPlay('down');if(f.tg_end===2){f.tg_dead=1;S.made.lost=[...(S.made.lost||[]),'Toll'].slice(-12);save(true)}await tgPlay(f.tg_end===2?'dead':'won');hud()
  }catch(e){console.error(e)}finally{if(f.tg_dead&&!S.tg)tgScatter(g.x+.5+g.s*5,g.y+TG_W/2,0);TG.busy=0;TG.at=null;TG.cool=performance.now()+1200;if(won)TG.to=1;if(mode==='talk'&&$('talk').hidden)mode='world';$('hud').hidden=false;music('auto');save(true)}}
/* ---------- what is left of him ---------- */
const TG_PART={head:'head',torso:'body',arms:'armR',legs:'legA',tail:'tail'},TG_SAY={head:"Toll's head",torso:'The middle of Toll',arms:"Toll's fists",legs:"Toll's feet",tail:"Toll's tail"};
const tgStone=()=>{const c=tgGiant();return{...c,g:{...c.g,tone:['steel','steel'],pat:['plain','plain']},id:'tg_stone'}};
const tgS=()=>{const q=S.tg=S.tg&&typeof S.tg==='object'&&!Array.isArray(S.tg)?S.tg:{};if(!q.bits||typeof q.bits!=='object'||Array.isArray(q.bits))q.bits={};if(!Array.isArray(q.drop))q.drop=[];return q};
{const o=cleanSave;cleanSave=raw=>{const d=o(raw);if(d.tg!==undefined){const q=d.tg&&typeof d.tg==='object'?d.tg:{},b={};for(const k of SLOT_KEYS)if(q.bits&&q.bits[k])b[k]=1;d.tg={bits:b,drop:(Array.isArray(q.drop)?q.drop:[]).filter(e=>Array.isArray(e)&&SLOT_KEYS.includes(e[0])&&!b[e[0]]&&Number.isInteger(e[1])&&Number.isInteger(e[2])&&e[1]>1&&e[2]>1&&e[1]<WW-2&&e[2]<WH-2).slice(0,5)}}return d}}
/* five places that you can walk to, all different, never in a wall and never under the gate */
function tgPlaces(x,z){
  const g=TG.gates.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0],R=[],seen=new Set([W.I(S.x,S.y)]),q=[[S.x,S.y]];for(let h=0;h<q.length&&h<900;h++){const[a,b]=q[h],d=Math.hypot(a+.5-x,b+.5-z),i=W.I(a,b);if((a-g.x)*g.s>1&&d>1.8&&d<7.5&&!npcAt(a,b)&&W.ground[i]!==G.WATER&&!W.items.some(o=>o.x===a&&o.y===b)&&!(a===S.x&&b===S.y))R.push([a,b]);for(const[u,v]of DIRS){const X=a+u,Y=b+v,j=W.I(X,Y);if(!seen.has(j)&&!solidAt(X,Y)&&Math.hypot(X-x,Y-z)<9){seen.add(j);q.push([X,Y])}}}
  const out=[];for(let k=0;k<5&&R.length;k++){let b=0,bs=-1;R.forEach(([a,c],i)=>{const an=Math.atan2(c+.5-z,a+.5-x),w=-PI+k*PI*2/5;let e=Math.abs(an-w)%(2*PI);if(e>PI)e=2*PI-e;const far=Math.min(9,...out.map(o=>Math.hypot(o[0]-a,o[1]-c))),s=far*2-e*1.4-Math.abs(Math.hypot(a-x,c-z)-4)*.4;if(s>bs||bs===-1&&i===0){bs=s;b=i}});out.push(R.splice(b,1)[0])}return out}
function tgScatter(x,z,fly){const P_=tgPlaces(x,z),q=tgS();q.bits={};q.drop=P_.map(([a,b],i)=>[SLOT_KEYS[i],a,b]);/* nowhere to lie? Then they are in your bag */for(let i=P_.length;i<5;i++)q.bits[SLOT_KEYS[i]]=1;TG.fly=fly?{x,z,t:0}:null;save(true)}
/* the small stuff: thrown, bounced and gone. It never goes below the ground, because the ground is where it stops */
let tgRub=null;const tgRubMat=()=>tgRub.children[0].material;
function tgBurst(x,z){
  tgScatter(x,z,1);if(tgRub){worldScene.remove(tgRub);tgRub=null}const G_=tgRub=new THREE.Group(),r=makeRng('toll rubble'),geo=[0,1,2].map(k=>{const g=new Geo();g.at(0,0,0);const c=[[.5,.5,.52],[.42,.44,.4],[.36,.5,.28]][k];for(let i=0;i<3;i++)g.ellipsoid(r.range(-.08,.08),r.range(-.05,.05),r.range(-.08,.08),r.range(.12,.2),r.range(.1,.16),r.range(.12,.2),'rock',mulc(c,r.range(.8,1.2)),{seg:5,ring:3});return g.build()}),y=heightAt(x,z);
  for(let i=0;i<70;i++){const m=new THREE.Mesh(geo[i%3],worldMat),a=r.range(0,6.283),v=r.range(1.5,7.5),s=r.range(.5,2.1);m.scale.setScalar(s);m.position.set(x+Math.sin(a)*.8,y+r.range(.5,3.2),z+Math.cos(a)*.8);m.userData.v=[Math.sin(a)*v,r.range(2.5,10),Math.cos(a)*v];m.userData.w=[r.range(-9,9),r.range(-9,9)];m.userData.r=.13*s;G_.add(m)}G_.t=0;G_.geo=geo;worldScene.add(G_);
  for(let i=0;i<26;i++){const a=r.range(0,6.283),d=r.range(.3,2.6);emote(emo,x+Math.sin(a)*d,y+r.range(.3,3.4),z+Math.cos(a)*d,'puff',[.72,.7,.66],{size:r.range(.5,1.3),life:r.range(.5,1.2)})}}
const TG_M={};
function tgPiece(k){if(TG_M[k])return TG_M[k];const b=monBuild(tgStone()),L=b.geo.filter(q=>q.k===TG_PART[k]),q=L[0]||b.geo.find(q=>q.k==='body')||b.geo[0],g=q.g.clone();g.computeBoundingBox();/* stone, with the moss still on it */{const C=g.attributes.color,N=g.attributes.normal,s=C&&C.array.some(v=>v>1.5)?1/255:1;if(C){const n=C.itemSize,A=new Float32Array(C.count*n);for(let i=0;i<C.count;i++){const l=(C.getX(i)*.35+C.getY(i)*.5+C.getZ(i)*.15)*s,m=N&&N.getY(i)>.55&&Math.sin(g.attributes.position.getX(i)*23+g.attributes.position.getZ(i)*17)>.1,q=.2+l*.32;A[i*n]=q*(m?.62:.94);A[i*n+1]=q*(m?.98:.98);A[i*n+2]=q*(m?.44:1.08);if(n>3)A[i*n+3]=1}g.setAttribute('color',new THREE.BufferAttribute(A,n))}}const B=g.boundingBox,c=B.getCenter(new THREE.Vector3()),z=B.getSize(new THREE.Vector3());g.translate(-c.x,-B.min.y,-c.z);TG_M[k]={g,h:z.y,w:Math.max(z.x,z.y,z.z)};return TG_M[k]}
function tgBits(t,dt){
  if(tgRub){const G_=tgRub;G_.t+=dt;for(const m of G_.children){const u=m.userData,p=m.position;if(u.v){u.v[1]-=16*dt;p.x+=u.v[0]*dt;p.y+=u.v[1]*dt;p.z+=u.v[2]*dt;m.rotation.x+=u.w[0]*dt;m.rotation.y+=u.w[1]*dt;const h=heightAt(p.x,p.z)+u.r;if(p.y<h){p.y=h;if(u.v[1]<-2.4){u.v[1]*=-.36;u.v[0]*=.6;u.v[2]*=.6;u.w[0]*=.5}else u.v=null}}else if(G_.t>5)m.scale.multiplyScalar(Math.exp(-dt*2.6))}if(G_.t>8.5){worldScene.remove(G_);for(const g of G_.geo)g.dispose();tgRub=null}}
  const D=S.tg&&S.tg.drop||[];TG.bm=TG.bm||{};for(const k in TG.bm)if(!D.some(d=>d[0]===k)){worldScene.remove(TG.bm[k]);delete TG.bm[k]}
  if(TG.fly)TG.fly.t+=dt;for(const[k,x,y]of D){let m=TG.bm[k];const q=tgPiece(k),s=clamp((k==='torso'?2.1:1.6)/q.w,.4,4);if(!m){m=TG.bm[k]=new THREE.Group();const a=new THREE.Mesh(q.g,worldMat),c=new THREE.Mesh(q.g,castProps);c.onBeforeRender=castTick;c.renderOrder=.5;m.add(a,c);m.scale.setScalar(s)}if(m.parent!==worldScene)worldScene.add(m);m.visible=Math.hypot(x-P.fx,y-P.fy)<48;
    const X=x+.5,Z=y+.5,gy=heightAt(X,Z),f=TG.fly,u=f?clamp01(f.t/1.15):1;if(u<1){m.position.set(f.x+(X-f.x)*u,(heightAt(f.x,f.z)+1.6)*(1-u)+gy*u+Math.sin(u*PI)*4.2,f.z+(Z-f.z)*u);m.rotation.set((1-u)*9,(1-u)*7,0)}else{m.position.set(X,gy+.02,Z);m.rotation.set(0,hashStr(k)%6,0);if(Math.random()<dt*(isStill.matches?2:7))glow.add({x:X+(Math.random()-.5)*1.3,y:gy+.2+Math.random()*1.3,z:Z+(Math.random()-.5)*1.3,vy:.7,life:.8,size:.42,cell:'star',col:[1,.88,.45]})}}
  if(TG.fly&&TG.fly.t>1.3)TG.fly=null}
function tgPick(){const q=S.tg,i=q&&q.drop?q.drop.findIndex(d=>d[1]===S.x&&d[2]===S.y):-1;if(i<0)return 0;const k=q.drop[i][0];q.drop.splice(i,1);q.bits[k]=1;snd('up');P.cue=['cheer',900];const n=Object.keys(q.bits).length;toast(`You pick up ${k==='torso'?'the middle of Toll':TG_SAY[k]}. ${n===5?'That is all of him. The Fusion Lab takes five.':'The Fusion Lab can use it.'}`,5200);save(true);return 1}
{const o=arrive;arrive=function(){const r=o();if(!room&&tgHere()&&!CT.on&&S.tg&&S.tg.drop&&S.tg.drop.length)tgPick();return r}}
/* ---------- in the Fusion Lab: a piece gives its own part of a body and nothing else ---------- */
const tgBit=k=>{const c=tgGiant(),lv=clamp(Math.max(5,...S.party.map(m=>m.lv)),5,50),q=spawn(SP[c.sp],lv,makeRng('toll bit'));return{...q,g:{...c.g},id:'tgbit_'+k,nick:TG_SAY[k],bit:k,w:null}};
function tgPicks(D){const real=D.map((c,i)=>c.bit?-1:i).filter(i=>i>=0),p={};if(!real.length)SLOT_KEYS.forEach(k=>p[k]=Math.max(0,D.findIndex(c=>c.bit===k)));else{const a=real.length>1?autoPick(real.map(i=>D[i])):{};for(const k of SLOT_KEYS)p[k]=real.length>1?real[a[k]]:real[0]}D.forEach((c,i)=>{if(c.bit)p[c.bit]=i});return p}
{const o=choose;choose=function(title,color,except,back,cb){o(title,color,except,back,cb);if(title!=='Pick a donor'||!S.tg)return;const L=SLOT_KEYS.filter(k=>S.tg.bits&&S.tg.bits[k]&&!except.some(c=>c.bit===k));if(!L.length)return;
  $('pbody').append(el('h3','What is left of Toll'),el('p.tiny','Each piece gives its own part of a body.'),el('div.grid',L.map(k=>{const c=tgBit(k);return monPick(c,{on:()=>cb(c)})})))}}
{const o=fusionPanel;fusionPanel=function(st){st=st&&st.D?st:{D:[],pick:{},mut:false};o(st);const D=st.D,bits=D.filter(c=>c.bit).length;if(!bits)return;[...$('pbody').querySelectorAll('.part')].forEach((q,j)=>[...q.querySelectorAll('button')].forEach((b,i)=>{if(D[i]&&D[i].bit&&D[i].bit!==SLOT_KEYS[j])b.hidden=true}));
  if(bits===D.length&&bits<5){const b=[...$('pbody').querySelectorAll('button.coral')].pop();if(b){b.disabled=true;b.after(el('p.tiny','Not out of pieces alone. It needs somebody to hold them together.'))}}}}
{const o=doFuse;doFuse=async function(st){const D=st.D,B_=D.filter(c=>c.bit),n=S.made.fused,p=o(st);if(B_.length&&S.made.fused>n){for(const c of B_)delete tgS().bits[c.bit];S.made.lost=(S.made.lost||[]).filter(x=>!B_.some(c=>c.nick===x));if(B_.length===D.length){const c=S.box[0];if(c){c.nick='Toll';c.g.sz=[1.45,1.45]}sgS().flag.tg_back=1;S.made.lost=S.made.lost.filter(x=>x!=='Toll')}save()}return p}}
