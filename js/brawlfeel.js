/* How Brawl feels: an eye that never goes under the grass, blows with weight, throws that hold on, and one old debt in chalk.
   Loads last. brawl.js still decides every number: this only shows it, and keeps the picture honest. Prefix cdt. */
/* ---------- 1. the eye ----------
   Films were written for a flat floor. Outside the ring the field climbs into little hills, so an eye two hands off the ground out there was inside one. */
const cdtBig=()=>{const s=stage.scene&&stage.scene.userData.scenery;return s?s.scale:{x:1,y:1,z:1}};
function cdtFloor(X,Z){
  if(arena.stadium||typeof HL!=='undefined'&&HL.on)return 0;const k=cdtBig(),x=X/k.x,z=Z/k.z;
  return Math.pow(Math.max(0,Math.hypot(x*.8,z)-9),1.35)*.05*(1+Math.sin(x*.35+z*.2)*.6)*k.y}
/* the front of every field is open. Round the rest stand a fence, rocks, trees or the crowd */
function cdtRoom(X,Z){
  const k=cdtBig(),hl=typeof HL!=='undefined'&&HL.on,w=arena.stadium?1.2:1.12,x=X/k.x/w,z=Z/k.z,R=Math.hypot(x,z);if(hl)return R<11;
  const a=Math.atan2(x,z);return R<(arena.stadium?Math.cos(a)>.42?11.5:8.1:Math.abs(a)<1.15?14:9.3)}
const CDT={bad:0,key:'',wide:0,off:new THREE.Vector3(),aim:new THREE.Vector3(),fov:0,p:new THREE.Vector3(),l:new THREE.Vector3(),v:new THREE.Vector3(),p0:new THREE.Vector3(),l0:new THREE.Vector3(),pts:Array.from({length:12},()=>new THREE.Vector3()),n:0,crew:new WeakMap(),side:0};
const cdtAt=s=>{if(BW)return BW.f[s];const q=spot(s),P=arena.pose[s];return{x:q.x+(P.x||0),y:P.y||0,z:q.z+(P.z||0)}};
const cdtShown=s=>arena.mon[s]&&!arena.pose[s].sv&&(arena.pose[s].fade||0)<.9;
/* four points a body has to keep in the picture: feet, head, and an arm's length to each side */
function cdtBody(x,y,z,h,w){const{pts,p,l}=CDT,dx=l.x-p.x,dz=l.z-p.z,L=Math.hypot(dx,dz)||1,rx=-dz/L*w,rz=dx/L*w;
  pts[CDT.n++].set(x,y,z);pts[CDT.n++].set(x,y+h,z);pts[CDT.n++].set(x+rx,y+h*.5,z+rz);pts[CDT.n++].set(x-rx,y+h*.5,z-rz)}
const cdtMon=s=>{const q=cdtAt(s),h=topOf(s);cdtBody(q.x,q.y,q.z,h,.3+h*.2)};
const cdtTurn=C=>{C.position.copy(CDT.p);C.lookAt(CDT.l);C.updateMatrixWorld()};
/* lift it off the ground, bring it in from behind the scenery */
function cdtLegal(p,l){
  if(!cdtRoom(p.x,p.z)){const x=p.x,z=p.z;for(let i=1;i<=16;i++){p.x=x+(l.x-x)*i/16;p.z=z+(l.z-z)*i/16;if(cdtRoom(p.x,p.z))break}}
  const lo=cdtFloor(p.x,p.z)+.24;if(!(p.y>=lo))p.y=lo}
/* step back and sideways until everything asked for is inside the frame. Out of room: open the lens */
function cdtFit(C,mx=.92,top=.9,low=-.9){
  const{p,l,pts,v}=CDT;let ok=false;
  for(let i=0;i<14;i++){
    cdtTurn(C);let x0=9,x1=-9,y0=9,y1=-9,near=0;for(let k=0;k<CDT.n;k++){v.copy(pts[k]).applyMatrix4(C.matrixWorldInverse);if(v.z>-.35){near=1;continue}v.applyMatrix4(C.projectionMatrix);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
    if(!near&&x0>=-mx&&x1<=mx&&y0>=low&&y1<=top){ok=true;break}
    const e=C.matrixWorld.elements,d=p.distanceTo(l),t=d*Math.tan(C.fov*PI/360),sx=near?0:((x1>mx||x0<-mx)?(x0+x1)/2*t*C.aspect*.7:0),sy=near?0:((y1>top||y0<low)?((y0+y1)/2-(top+low)/2)*t*.7:0);
    l.x+=e[0]*sx+e[4]*sy;l.y+=e[1]*sx+e[5]*sy;l.z+=e[2]*sx+e[6]*sy;p.x+=e[0]*sx+e[4]*sy;p.y+=e[1]*sx+e[5]*sy;p.z+=e[2]*sx+e[6]*sy;
    const wide=near||x1-x0>mx*2-.02||y1-y0>top-low-.02;if(wide){const k=near?1.3:clamp(Math.max((x1-x0)/(mx*2),(y1-y0)/(top-low))*1.03,1.03,1.35),px=p.x,pz=p.z;p.sub(l).multiplyScalar(k).add(l);cdtLegal(p,l);if(Math.hypot(p.x-px,p.z-pz)<d*(k-1)*.4&&C.fov<72)cdtLens(C,Math.min(72,C.fov*1.08))}
    else cdtLegal(p,l)}
  cdtTurn(C);return ok}
function cdtLens(C,f){C.fov=f;const s=C.projectionMatrix.elements[9];C.updateProjectionMatrix();C.projectionMatrix.elements[9]=s;C.projectionMatrixInverse.copy(C.projectionMatrix).invert()}
const cdtSees=(C,s)=>{const q=cdtAt(s),v=CDT.v.set(q.x,q.y+topOf(s)*.5,q.z).project(C);return v.z<1&&Math.abs(v.x)<.97&&Math.abs(v.y)<.97};
const cdtInside=s=>{const q=cdtAt(s),h=topOf(s),p=CDT.p;return p.y<q.y+h&&p.y>q.y-.1&&Math.hypot(p.x-q.x,p.z-q.z)<.25+h*.22};
/* the plain picture of both of them, from whichever side has the room */
function cdtWide(C){
  const a=cdtAt(0),b=cdtAt(1),{p,l}=CDT,x=(a.x+b.x)/2,z=(a.z+b.z)/2,sep=Math.hypot(b.x-a.x,b.z-a.z),G=Math.max(topOf(0),topOf(1)),hi=Math.max(a.y,b.y),d=bwDistance(sep,C.aspect,hi,G);
  let nx=-(b.z-a.z)/(sep||1),nz=(b.x-a.x)/(sep||1);if(sep<.05){nx=0;nz=1}
  if(!CDT.side){const far=k=>{let r=0;while(r<d&&cdtRoom(x+nx*k*r,z+nz*k*r))r+=.5;return r},f=far(1),g=far(-1);CDT.side=Math.abs(f-g)<1?((C.position.x-x)*nx+(C.position.z-z)*nz<0?-1:1):f>g?1:-1}
  p.set(x+nx*CDT.side*d,1.1+G*.35+d*.12+hi*.25,z+nz*CDT.side*d);l.set(x,.45+G*.35+hi*.45,z);cdtLens(C,44);cdtLegal(p,l);CDT.n=0;cdtMon(0);cdtMon(1);cdtFit(C)}
/* no crate, barrel or rock stands between the eye and a fighter, and the eye is never in one */
function cdtProps(C){const w=BW;if(!w||w.cine&&w.cine.k!=='sup')return;const c=C.position;
  for(const p of w.props){if(p.dead||!p.o)continue;let hide=Math.hypot(p.x-c.x,p.z-c.z)<1.15&&c.y<p.y+1.6;for(const f of w.f){const dx=f.x-c.x,dz=f.z-c.z,L=Math.hypot(dx,dz)||1,u=((p.x-c.x)*dx+(p.z-c.z)*dz)/L;if(u>0&&u<L-.5&&Math.abs((p.x-c.x)*dz-(p.z-c.z)*dx)/L<u/L*.45+.6)hide=true}p.o.visible=!hide}}
/* never closer than a body needs, never through a keyhole */
function cdtClose(C){const{p,l}=CDT;let m=false;for(const s of[0,1]){if(!cdtShown(s)||!arena.mon[s].g.visible)continue;const q=cdtAt(s),h=topOf(s),y=clamp(p.y,q.y,q.y+h),dx=p.x-q.x,dy=p.y-y,dz=p.z-q.z,d=Math.hypot(dx,dy,dz),min=.8+h*.42;if(d>=min)continue;
    let ux=p.x-l.x,uz=p.z-l.z,L=Math.hypot(ux,uz);if(L<.05){ux=dx;uz=dz;L=Math.hypot(ux,uz)||1}p.x+=ux/L*(min-d);p.z+=uz/L*(min-d);m=true}
  if(m){cdtLegal(p,l);cdtTurn(C)}return m}
const cdtLast={p:new THREE.Vector3(),l:new THREE.Vector3(),f:44,k:'',t:0,p1:new THREE.Vector3(),l1:new THREE.Vector3(),f1:44};
/* out of a film, a throw or a title the picture walks back to the fight in a third of a second. Over the line it cuts instead */
function cdtHome(C,dt){const Q=cdtLast,{p,l}=CDT,k=cam.k;if(k==='brawl'&&['stunt','hold','throw','death'].includes(Q.k)&&!isStill.matches){Q.p1.copy(Q.p);Q.l1.copy(Q.l);Q.f1=Q.f;const a=Math.atan2(p.x-l.x,p.z-l.z)-Math.atan2(Q.p.x-Q.l.x,Q.p.z-Q.l.z);Q.t=Math.cos(a)>-.2?.32:0}
  if(k!=='brawl')Q.t=0;if(Q.t>0){Q.t-=dt;const u=clamp01(1-Q.t/.32),e=u*u*(3-2*u);p.lerpVectors(Q.p1,p,e);l.lerpVectors(Q.l1,l,e);cdtLens(C,Q.f1+(C.fov-Q.f1)*e);cdtLegal(p,l);cdtTurn(C);return true}return false}
const CDT_PAIR=new Set(['brawl','hold','throw','wide','read']);
function cdtGuard(C,dt){
  const k=cam.k,{p,l,p0,l0}=CDT,key=k+cam.s+cam.t0,paused=BW&&BW.pause;p.copy(C.position);l.copy(cam.look);
  if(!isFinite(p.x+p.y+p.z+l.x+l.y+l.z)){p.set(0,2,9);l.set(0,1,0);CDT.bad=1}
  const fresh=key!==CDT.key;if(fresh){CDT.key=key;CDT.bad=0;CDT.wide=0;CDT.side=0;CDT.off.set(0,0,0);CDT.aim.set(0,0,0)}
  if(!arena.mon[0]||!arena.mon[1])return;
  /* a film or a title does not stand over the pause */
  if(paused&&BW.cine){CDT.wide=1;CDT.held=1;cam.dim=1;for(const s of[0,1])arena.mon[s].g.visible=true}else if(CDT.held&&!paused){CDT.held=0;CDT.wide=0;CDT.bad=0;cam.dim=cam.dimTo}
  if(CDT.wide){cdtWide(C);cam.pos.copy(p);cam.look.copy(l);cdtProps(C);return}
  p0.copy(p);l0.copy(l);cdtLegal(p,l);let moved=p.distanceToSquared(p0)>1e-6;if(!(C.fov>=27&&C.fov<=76)){cdtLens(C,clamp(C.fov||44,27,76));moved=true}if(moved)cdtTurn(C);const home=cdtHome(C,dt);moved=moved||home;if(cdtClose(C))moved=true;if(home){p0.copy(p);l0.copy(l)}
  CDT.n=0;let ok=true;
  if(CDT_PAIR.has(k)&&!cam.from){cdtMon(0);cdtMon(1);const f0=C.fov;p.add(CDT.off);l.add(CDT.aim);cdtLegal(p,l);ok=cdtFit(C);
    /* what it had to add stays for a moment and lets go slowly, so it breathes and does not jump */
    const e=Math.exp(-dt*2.2);CDT.off.subVectors(p,p0).multiplyScalar(e);CDT.aim.subVectors(l,l0).multiplyScalar(e);if(CDT.off.length()<.02&&CDT.aim.length()<.02){CDT.off.set(0,0,0);CDT.aim.set(0,0,0)}moved=p.distanceToSquared(p0)>1e-6||C.fov!==f0;ok=ok||cdtSees(C,0)&&cdtSees(C,1)}
  else if(k==='crew'&&arena.crew[cam.s]){const g=arena.crew[cam.s];let h=CDT.crew.get(g);if(!h){const b=new THREE.Box3().setFromObject(g.m);h=clamp(b.max.y-g.g.position.y,.8,2.6);CDT.crew.set(g,h)}cdtBody(g.g.position.x,0,g.g.position.z,h,.3);ok=cdtFit(C);moved=true}
  else{const a=cdtShown(0),b=cdtShown(1);if(a||b)ok=(a&&cdtSees(C,0)||b&&cdtSees(C,1))&&!(a&&cdtInside(0)&&k!=='death')&&!(b&&cdtInside(1)&&k!=='death')}
  if(moved){if(cam.roll)C.rotateZ(cam.roll);C.updateMatrixWorld();cam.pos.copy(p);cam.look.copy(l)}
  cdtProps(C);
  if(ok)CDT.bad=0;else if(!paused&&(CDT.bad+=dt)>.2)CDT.wide=1}
/* a long frame must not wind the spring up until it throws the eye away */
{const o=kickStep;kickStep=function(dt,p,l){const q=fkKick;if(!isFinite(q.x+q.y+q.z+q.vx+q.vy+q.vz))q.x=q.y=q.z=q.vx=q.vy=q.vz=0;return o(Math.min(dt,.04),p,l)}}
/* a shot that breaks (a film pointing at somebody who is not there) used to stop the drawing and leave the last picture standing: now it is the wide one */
{const o=runCam;let told=0;runCam=function(now,dt,C,asp){let broke=0;try{o(now,dt,C,asp)}catch(e){if(!B||!arena.on)throw e;broke=1;if(!told++)console.warn('camera',cam.k,ST.on&&ST.on.id,e);C.aspect=asp;cdtLens(C,44);if(!isFinite(C.position.x+C.position.y+C.position.z))C.position.set(0,2,9)}if(window.WF_OFF||!B||!arena.on||C!==stage.cam||typeof chase!=='undefined'&&chase)return;if(!isFinite(arena.shake)||BW&&BW.pause)arena.shake=0;arena.shake=Math.min(arena.shake,.36);cdtGuard(C,Math.min(.05,dt));if(broke&&!CDT.wide&&arena.mon[0]&&arena.mon[1]){CDT.wide=1;cdtWide(C)}const Q=cdtLast;Q.k=cam.k;Q.p.copy(CDT.p);Q.l.copy(CDT.l);Q.f=C.fov}}
/* The smeared, repeated picture after a super. Two ways in: a film cut off by a K.O. or a break was never put away, so its drum of streaks and its turned
   bodies stayed; and the dash trail went on laying the last frame over the next one straight across a cut */
{const o=ghost;let k='',s=0;ghost=function(dt){const c=cam.k+cam.t0;if(cam.blur>.3)cam.blur=.3;if(c!==k||BW&&(BW.cine||BW.pause||BW.ko)){cam.blur=0;cam.blurOn=0}k=c;return o(dt)}}
let cdtDrum=0;
function cdtTidy(dt){const c=BW&&BW.cine;if(BW&&ST.on&&!(c&&(c.k==='film'||c.k==='clash'))){const q=ST.on;q.o={...q.o,end:null};stStop0();BW.mashOn=0;for(const p of BW.props)if(p.o)p.o.visible=true;for(const i of BW.items)if(i.o)i.o.visible=true}
  if(ST.bg&&ST.bg.to&&!ST.on){if((cdtDrum+=dt)>.6)fxWorld(null)}else cdtDrum=0}
{const o=drawBrawl;drawBrawl=function(now,dt){cdtTidy(Math.min(.05,dt));return o(now,dt)}}
/* the last blow slows time for under half a second, and a special's way in for no more than one */
{const o=bwRate;bwRate=function(dt){const w=BW,k=w.ko>0&&w.koCam&&!w.pause,r=o(dt);return k&&!isStill.matches?(w.ko>1.25?.55:1):r}}
const cdtSlow=(D,room)=>{const S=D.slow||[];let t=0;for(const[a,b,k]of S)t+=(b-a)*(1/k-1);if(t<=room)return D;const z=room/t;return{...D,slow:S.map(([a,b,k])=>[a,b,1/(1+(1/k-1)*z)])}};

/* ---------- 2. the pause is empty, and nothing outstays its welcome ---------- */
document.head.append(el('style','body:has(#battle.bwpz) #rrPanel{visibility:hidden}'));
{const o=drawBrawl,seen={c:null,t:0,d:null,dt:0};drawBrawl=function(now,dt){
  o(now,dt);const w=BW;if(!w)return;if(w.pause){X.clearRect(0,0,lowW,lowH);return}
  dt=Math.min(.05,dt);const c=w.cine;if(c!==seen.c){seen.c=c;seen.t=0}
  if(c&&(seen.t+=dt)>(c.id&&STUNTS[c.id]?STUNTS[c.id].d*2.6+3:6)){if(ST.on)stStop0();if(BW&&BW.cine===c){BW.cine=null;arena.flow=arena.rear=null;dim(1);for(const f of BW.f)if(f.st==='cine'){f.st='idle';f.t=0}for(const p of BW.props)p.o.visible=true}}
  const d=arena.db;if(d!==seen.d){seen.d=d;seen.dt=0}if(d&&(seen.dt+=dt)>(c?4.5:1.6)){arena.db=null;if(!BW||!BW.cine)dim(1)}}}

/* ---------- 3. weight ---------- */
const cdtMass=s=>clamp(topOf(s)/1.45,.75,1.9),cdtShake=v=>{if(!isStill.matches)arena.shake=Math.max(arena.shake||0,v)};
const cdtPuff=(x,z,k,vx=0,vz=0)=>{if(!isStill.matches)arena.smk.add({x:x+(Math.random()-.5)*.3,y:.1,z:z+(Math.random()-.5)*.3,vx,vz,vy:.35,life:.42,size:.3*k,grow:.9,cell:'smoke',col:[.93,.92,.84],rot:Math.random()*6,a:.7})};
/* the frame of contact stays up: longer for more */
{const o=bwLand;bwLand=function(s,a,q={}){const w=BW,d=w.f[1-s],n=d.got,r=o(s,a,q);if(!r||!BW||w.cine||q.shot||d.got<=n||w.ko)return r;
  const k=a.hv?(a.n==='spike'||a.la?.115:.1):d.got>2?.034:.048;w.stop=Math.max(w.stop||0,k*(isStill.matches?.6:1));if(a.hv){cdtShake(.09+.06*cdtMass(1-s));for(const f of w.f)if(f.y<.05)for(let i=0;i<3;i++)cdtPuff(f.x,f.z,1,(Math.random()-.5)*2,(Math.random()-.5)*2)}return r}}
{const o=bwWallHit;bwWallHit=function(f){const v=Math.hypot(f.vx,f.vz);o(f);if(!BW)return;BW.stop=Math.max(BW.stop,clamp(.05+v*.006,.06,.12));f.cdL=BW.t;f.cdP=.8;cdtShake(.12+.07*cdtMass(f.s))}}
{const o=bwStep;bwStep=function(f,dt){const y=f.y,vy=f.vy;o(f,dt);const w=BW;if(!w||w.cine)return;
  /* down with a thump: the ground gives a little, a heavy body more */
  if(y>.05&&f.y<=.02&&vy<-3.5){const m=cdtMass(f.s),k=clamp(-vy/13,.3,1)*m,hurt=f.st==='down'||f.st==='hurt'||f.st==='air';f.cdL=w.t;f.cdP=clamp(k,.3,1);
    if(hurt){dustWall(f.x,f.z,.55*k+.3,f.s);cdtShake(.09*k);if(k>.8)w.stop=Math.max(w.stop||0,.035);fxRing({x:f.x,y:.06,z:f.z},1.3*k,[.95,.93,.8],{flat:1,life:.24})}else for(let i=0;i<2+k*2;i++)cdtPuff(f.x,f.z,k,(Math.random()-.5)*2.4,(Math.random()-.5)*2.4)}
  /* and it slides before it stops */
  const v=Math.hypot(f.vx,f.vz);if(f.y<=.02&&v>1.8&&(f.st==='down'||f.st==='hurt')){if(f.st==='down'&&f.t<.26){const g=Math.pow(6,dt);f.vx*=g;f.vz*=g}if((f.cdS=(f.cdS||0)+dt)>.05){f.cdS=0;cdtPuff(f.x,f.z,.8,-f.vx*.12,-f.vz*.12)}}}}
{const o=Rig.prototype.apply;Rig.prototype.apply=function(p,t,L){const w=BW;if(w&&arena.mon[0]&&arena.mon[1]){const s=this===rigOf(0)?0:this===rigOf(1)?1:-1;if(s>=0){const f=w.f[s],u=(w.t-(f.cdL??-9))/.24;
  if(u>=0&&u<1&&!w.cine)p.s-=.2*(f.cdP||.5)*(1-u)*(1-u)*Math.cos(u*4);
  /* pushed back along the ground: feet apart, body behind them */
  const v=Math.hypot(f.vx,f.vz);if(f.st==='hurt'&&f.y<.02&&v>1.8&&!w.cine){const k=clamp01(v/6);p.s-=.07*k;p.lA-=.3*k;p.lB+=.34*k;p.kB+=.25*k}
  cdtScenePose(this,p,s)}}return o.call(this,p,t,L)}}

/* ---------- 4. throws that keep hold ----------
   grip:[[from,to,how high the body hangs from the hands]] on a film: between those times the body goes where the hands go. */
const cdtV=new THREE.Vector3(),cdtH={x:0,y:0,z:0};
function cdtHands(s){const R=rigOf(s);if(!R)return null;let n=0;cdtH.x=cdtH.y=cdtH.z=0;for(const m of[R.armR,R.armL]){const j=m&&m.userData.j,e=j&&j.length?j[j.length-1]:m;if(!e)continue;e.getWorldPosition(cdtV);cdtH.x+=cdtV.x;cdtH.y+=cdtV.y;cdtH.z+=cdtV.z;n++}
  if(!n){if(!R.head)return null;R.head.getWorldPosition(cdtV);cdtH.x=cdtV.x;cdtH.y=cdtV.y;cdtH.z=cdtV.z;n=1}cdtH.x/=n;cdtH.y/=n;cdtH.z/=n;return isFinite(cdtH.x+cdtH.y+cdtH.z)?cdtH:null}
{const o=stPlace;stPlace=function(q){o(q);if(q.cdFix)q.cdFix(q);const L=q.D.grip;if(!L)return;for(const[a,b,up=.5]of L){if(q.t<a||q.t>b)continue;const h=cdtHands(q.s);if(!h)return;
  const k=Math.min(clamp01((q.t-a)/.1),clamp01((b-q.t)/.07)),dx=h.x-q.A.x,dz=h.z-q.A.z,d=Math.hypot(dx,dz),m=q.R*1.15,c=d>m?m/d:1,y=Math.max(0,Math.min(h.y,q.A.y+topOf(q.s)*1.7)-topOf(q.v)*up);
  q.V.x+=(q.A.x+dx*c-q.V.x)*k*.8;q.V.z+=(q.A.z+dz*c-q.V.z)*k*.8;q.V.y+=(y-q.V.y)*k*.8;if(BW){const f=BW.f[q.v];f.x=q.V.x;f.y=q.V.y;f.z=q.V.z}else{const P=arena.pose[q.v],H=q.home;P.x=q.V.x-H[q.v].x;P.z=q.V.z-H[q.v].z;P.y=q.V.y}return}}}
/* up over the head, a breath, and down through the floor. For the big ones */
FILM('cdSlam',{d:2.7,tag:['cdt'],name:'HOUSE CALL',grip:[[.34,1.2,.42]]},f=>{
  f.at('A',0,.1).at('A',.34,.45).at('A',1.1,.45).at('A',1.4,.6).at('A',2.7,.35).at('V',0,1).at('V',.34,.95).at('V',.8,.5,0,1.35).at('V',1.18,.6,0,1.5).at('V',1.38,1.35,0,0,'i').at('V',1.52,1.42,0,.32,'o').at('V',1.7,1.55,0,0,'i').at('V',2.7,1.6);
  f.rot('V',.34,0,0,0).rot('V',.8,0,0,1.35).rot('V',1.2,0,0,1.45).rot('V',1.38,0,0,0,'i');
  f.act('A',0,'grab',360).act('A',.34,'lift',860,{keep:1}).act('A',1.2,'hammer',420).act('A',1.75,'stance',500);f.act('V',0,'held',1180).act('V',1.36,'floored',1200,{keep:1});
  f.ev(.05,'snd','snap').ev(.38,'snd','whirl').ev(1.38,'hit',4,{r:0,w:4,stop:.14}).ev(1.38,'crater','V',1).ev(1.4,'dust','V',1.4).ev(1.72,'snd','fall').ev(1.72,'dust','V',.6);
  f.shot(0,{yaw:-16,r:4.6,h:.2,fov:42,to:{yaw:6,h:-.1}}).shot(1.24,{yaw:16,r:5,h:.0,fov:44,to:{r:4.7}});f.slow(.95,1.12,.5)});
/* two and a half turns by the ankles, wider each time, and let go */
FILM('cdSpin',{d:3,tag:['cdt'],name:'LOST PROPERTY',grip:[[.3,1.5,.5]]},f=>{
  f.at('A',0,.1).at('A',.3,.35).at('A',3,.35).at('V',0,1).at('V',.3,1);for(let i=0;i<=10;i++){const u=i/10,g=u*u*PI*5,r=.95+u*.25;f.at('V',.3+u*1.2,.35+Math.cos(g)*r,Math.sin(g)*r*1.1,.25+u*.35,'l')}
  f.at('V',1.62,-1.1,0,.75,'l').at('V',1.95,-2.7,0,.0,'i').at('V',2.1,-3.1,0,.28,'o').at('V',2.28,-3.5,0,0,'i').at('V',2.6,-3.9,0,0,'o');
  f.rot('V',.3).rot('V',.7,0,-1.1).rot('V',1.5,0,-1.35).rot('V',1.95,0,0);
  f.act('A',0,'grab',320).act('A',.32,'lift',1180,{keep:1}).act('A',1.5,'hurl',420).act('A',2.1,'cool',700);f.act('V',0,'held',1480).act('V',1.5,'tumble',460).act('V',1.95,'floored',1000,{keep:1});
  f.ev(.4,'snd','whirl').ev(.95,'snd','whirl').ev(1.3,'snd','whirl').ev(1.5,'snd','dash').ev(1.95,'hit',3,{r:0,w:4,u:[0,0]}).ev(1.95,'dust','V',1.2).ev(2.28,'dust','V',.6).ev(2.28,'snd','fall').trail('V',1.1,1.9);
  f.shot(0,{yaw:-10,r:5,h:.35,fov:44,to:{r:5.6}}).shot(1.5,{yaw:6,r:6.2,h:.25,fov:48})});
/* turn in, hip under, over the shoulder */
FILM('cdOver',{d:2.2,tag:['cdt'],name:'RETURN TO SENDER',grip:[[.22,.78,.5]]},f=>{
  f.at('A',0,.1).at('A',.24,.72).at('A',.8,.6).at('A',2.2,.4).at('V',0,1).at('V',.24,.9).at('V',.5,.62,0,.95).at('V',.72,.05,0,1.05).at('V',.92,-.75,0,0,'i').at('V',1.05,-.95,0,.22,'o').at('V',1.2,-1.2,0,0,'i').at('V',1.7,-1.5);
  f.rot('V',.24).rot('V',.55,0,1.3).rot('V',.92,0,3.1,0,'i').rot('V',.96,0,0,0,'j');
  f.act('A',0,'grab',240).act('A',.24,'shoulder',640).act('A',.95,'stance',500);f.act('V',0,'held',560).act('V',.56,'limp',360).act('V',.92,'floored',1100,{keep:1});
  f.ev(.05,'snd','snap').ev(.26,'snd','whirl').ev(.92,'hit',3,{r:0,w:4}).ev(.92,'crater','V',.6).ev(.94,'dust','V',1).ev(1.2,'dust','V',.5);
  f.shot(0,{yaw:14,r:4.4,h:.1,fov:42,to:{yaw:-10}}).shot(.96,{yaw:-10,r:4.8,h:.15,fov:44})});
/* into the fence, back off it, and on to what is waiting */
FILM('cdFence',{d:2.8,tag:['cdt'],name:'BACK SO SOON',grip:[[.24,.62,.45]]},f=>{
  f.at('A',0,.1).at('A',.24,.4).at('A',.7,.5).at('A',1.35,.55).at('A',1.55,.8).at('A',2.8,.6).at('V',0,1).at('V',.24,.95).at('V',.62,1.05,0,.4).at('V',.98,3.4,0,.35,'l').at('V',1.08,3.45,0,.3).at('V',1.52,1.55,0,.3,'l').at('V',1.8,2.4,0,.55,'o').at('V',2.05,2.9,0,0,'i').at('V',2.4,3.1);
  f.act('A',0,'grab',260).act('A',.26,'lift',340).act('A',.6,'hurl',380).act('A',1.05,'stance',240).act('A',2.0,'stance',500);f.act('V',0,'held',620).act('V',.62,'launched',360).act('V',.98,'wall',320).act('V',1.22,'limp',300).act('V',2.03,'floored',900,{keep:1});
  f.hit(1.54,'palm',3,{v:'tumble',vms:480,ms:420,w:4}).ev(.62,'snd','dash').ev(.98,'snd','smash').ev(.98,'shake',.18).ev(.98,'dust','V',1).ev(.98,'ring','V',1.8,{along:1,life:.3}).ev(2.05,'dust','V',1).ev(2.05,'snd','fall');
  f.shot(0,{yaw:-8,r:5,h:.2,fov:44,to:{r:6}}).shot(.62,{yaw:0,r:6,h:.2,fov:46,to:{r:5.4}})});
/* arms round, and squeeze. The one that you can wriggle out of */
FILM('cdLock',{d:3.1,tag:['cdt'],name:'LONG GOODBYE',grip:[[.2,1.85,.5]]},f=>{
  f.at('A',0,.1).at('A',.24,.38).at('A',2,.4).at('A',3.1,.3).at('V',0,1).at('V',.24,.92).at('V',1.85,.92,0,.3).at('V',2.2,1.9,0,.35,'l').at('V',2.4,2.4,0,0,'i').at('V',2.8,2.7);
  for(const t of[.75,1.15,1.55])f.rot('V',t-.1,0,0,0).rot('V',t,0,-.22,.1).rot('A',t-.1,0,0,0).rot('A',t,0,-.12,0).ev(t,'hit',1,{r:0,w:.8,snd:'snap'});f.rot('A',1.8).rot('V',1.8);
  f.act('A',0,'grab',1850,{keep:1}).act('A',1.86,'hurl',420).act('A',2.5,'stance',400);f.act('V',0,'held',1850,{keep:1}).act('V',1.9,'launched',460).act('V',2.38,'floored',800,{keep:1});
  f.ev(2.4,'hit',3,{r:0,w:3}).ev(2.4,'dust','V',1.1).ev(1.9,'snd','whirl');f.shot(0,{yaw:-14,r:4.4,h:.15,fov:42,to:{yaw:10,r:4}}).shot(1.86,{yaw:4,r:5.2,h:.2,fov:44})});
/* caught in the air: one turn, and down together */
FILM('cdAir',{d:1.75,tag:['cdt'],name:'EXPRESS LIFT',enter:.12,grip:[[.06,.62,.5]]},f=>{
  f.at('A',0,.25,0,1.5).at('A',.35,.3,0,2.1,'o').at('A',.68,.35,0,.0,'i').at('A',1.75,.2).at('V',0,.9,0,1.6).at('V',.35,.85,0,2.2,'o').at('V',.68,.95,0,0,'i').at('V',.85,1.3,0,.35,'o').at('V',1.05,1.6,0,0,'i').at('V',1.75,1.7);
  f.act('A',0,'grab',420).act('A',.4,'hammer',400).act('A',.95,'stance',500);f.act('V',0,'held',480).act('V',.45,'limp',240).act('V',.68,'floored',1000,{keep:1});
  f.ev(.05,'snd','snap').ev(.4,'snd','dash').ev(.68,'hit',3,{r:0,w:4}).ev(.68,'crater','V',.7).ev(.7,'dust','V',1.1).trail('V',.4,.66);f.shot(0,{yaw:0,r:5.4,h:.1,fov:46,to:{r:5}})});
{const hud=bwHud;bwHud=function(){
  hud();
  const keys=$('acts').querySelector('.keys');
  if(keys)for(const n of keys.childNodes)if(n.nodeType===3)n.data=n.data.replace('+ toward throw','+ toward or Z throw');
}}
/* a grab is an arm's length and one step. The hands have to get there: no more catching from across the ring */
const cdtTouch=()=>.55+bwBig(0)+bwBig(1);
bwGrabStep=function(f,dt){const o=BW.f[1-f.s],m=cdtTouch(),dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz)||.01,go=f.t>.03&&f.t<.2&&d>m+.05&&d<=m+.72?3.2:0;f.vx=Math.sin(f.face)*go;f.vz=Math.cos(f.face)*go;
  if(f.t>=.105&&f.t<=.24&&d<=m+.24&&(dx*Math.sin(f.face)+dz*Math.cos(f.face))/d>.7&&Math.abs(o.y-f.y)<=.45&&o.inv<=0&&!['ko','cine','down','roll','air'].includes(o.st)){
    // Two live grabs break apart. Neither side wins by stepping first.
    if(o.st==='grab'&&o.t<=.24&&Math.cos(o.face-bwFace(o,f))>.7){
      for(const p of [f,o]){
        const a=bwFace(p,BW.f[1-p.s]);
        Object.assign(p,{st:'hurt',t:0,stun:.16,inv:.18,guard:0,buf:null,vx:-Math.sin(a)*5,vz:-Math.cos(a)*5});
        act(p.s,'stumble',240);
      }
      snd('clang');callOut(f.s,'THROW BREAK','#8cf4ff');return;
    }
    f.vx=f.vz=0;return bwThrow(f.s)
  }
  if(f.t>.45){f.vx=f.vz=0;f.st='idle';f.t=0}};
function cdtAirGrab(f){const w=BW,o=w.f[1-f.s],d=Math.hypot(o.x-f.x,o.z-f.z);if(w.cine||w.ko||w.busy||w.over||!(bwCan(f)||f.st==='atk'&&f.hit)||f.y<.35||o.y<.25||o.inv>0||o.st==='ko'||f.st==='hurt'||f.stun>0||armOf(f.s)||d>cdtTouch()+.45||Math.abs(o.y-f.y)>.9)return false;
  callOut(f.s,'EXPRESS LIFT','#ffb04a');snd('lock',2);bwGain(f.s,8);return bwFilm('cdAir',f.s,{dmg:()=>B.b.hurt(1-f.s,bwUnit(f.s)*.6*(f.s?w.hard:1),'hit')})}
/* a fist counts when it could have touched: in front of you, and not over or under */
{const o=bwLand;bwLand=function(s,a,q={}){if(!q.shot&&!window.WF_OFF){const f=BW.f[s],d=BW.f[1-s],dx=d.x-f.x,dz=d.z-f.z,l=Math.hypot(dx,dz)||.01,gap=Math.max(d.y-f.y-topOf(s)*1.15,f.y-d.y-topOf(1-s));if(l>cdtTouch()+.15&&(dx*Math.sin(f.face)+dz*Math.cos(f.face))/l<.25||gap>.5)return false}return o(s,a,q)}}
/* who throws whom decides how */
function cdtThrow(s){const f=BW.f[s],o=BW.f[1-s],a=topOf(s),b=topOf(1-s),T=famOf(torsoOf(s)),hands=kHuman(torsoOf(s))||kHuman(T),out=(o.x*(o.x-f.x)+o.z*(o.z-f.z))>0&&Math.hypot(o.x,o.z)>BWR-3.6,big=T==='brute'||a>1.9;
  const L=[];if(out)L.push('cdFence','cdFence','cdFence');if(big&&b<a*1.25)L.push('cdSlam','cdSlam','cdLock');if(b<a*1.05)L.push('cdSpin');if(b>a*.9&&hands)L.push('cdOver','cdOver');if(hands)L.push('cdLock');if(!L.length)L.push('cdSpin','cdFence');
  const M=L.filter(x=>x!==BW.cdLast);const id=pickOf(M.length?M:L);BW.cdLast=id;return id}
{const o=stPick;stPick=function(want,s,m,maxd){return want==='throw'&&BW&&!window.WF_OFF&&Math.random()<.7?cdtThrow(s):o(want,s,m,maxd)}}
/* caught by the other side: Light and Heavy, fast, and you are out of it before it hurts */
{const o=bwFilm;bwFilm=function(id,s,q={}){
  if(STUNTS[id]&&STUNTS[id].grip&&BW){const p=[BW.f[0].x,BW.f[0].z],r=o(id,s,q);if(!r||!BW||!ST.on)return r;const Q=ST.on;
    if(id==='cdFence'){/* this one happens where the fence really is */const v=BW.f[1-s],f=BW.f[s];let a=Math.atan2(v.x+(v.x-f.x),v.z+(v.z-f.z));Q.u=[Math.sin(a),Math.cos(a)];Q.x=Q.u[0]*(BWR-3.45*Q.R);Q.z=Q.u[1]*(BWR-3.45*Q.R);let n=[-Q.u[1],Q.u[0]];if(!cdtRoom(Q.x+Q.u[0]*2*Q.R+n[0]*6,Q.z+Q.u[1]*2*Q.R+n[1]*6))n=[-n[0],-n[1]];Q.n=n;cdtFrom(Q)}
    if(s===1&&!B.b.opt.spectate)BW.cine.cdEsc={n:0,need:(S.timing==='relaxed'?4:6+BW.skill*4),q:Q};return r}
  const r=o(id,s,q);if(r&&ST.on&&ST.on.id===id)ST.on.D=cdtSlow(ST.on.D,q.m?.35:.8);return r}}
const cdtFrom=q=>{for(const[w,s]of[['A',q.s],['V',q.v]])q.from[w]=stLoc(s,q.x,q.z,q.u,q.n,q.R);q.D={...q.D,enter:.22};stPlace(q)};
/* out of it by your own strength. What has landed has landed, and no more */
function cdtWriggle(){const c=BW.cine,v=BW.f[0],f=BW.f[1],D=B.b.a(0),hp=Math.max(1,D.c.hp);B.b.flush();stStop0();if(!BW)return;D.c.hp=hp;arena.pose[0].hpv=hp;B.b.flush();
  const a=Math.atan2(v.x-f.x,v.z-f.z);Object.assign(v,{st:'idle',t:0,y:0,vy:0,stun:0,inv:.4,vx:Math.sin(a)*7,vz:Math.cos(a)*7});Object.assign(f,{st:'hurt',t:0,y:0,vy:0,stun:.4,inv:0,vx:-Math.sin(a)*3,vz:-Math.cos(a)*3});act(0,'hop',300);act(1,'flinch',380);callOut(0,'LET GO!','#8cf4ff');snd('snap');bwGain(0,6);plate(0);cdtShake(.08)}
const cdtHeld=()=>{const c=BW&&BW.cine,e=c&&c.cdEsc;return e&&ST.on===e.q&&e.q.t<(e.q.D.grip[0][1]-.08)?e:null};
{const o=bwPress;bwPress=function(f,k){const e=f&&f.s===0&&cdtHeld();if(e&&BW.pause)return;if(e&&(k==='z'||k==='x'||k[0]==='c')){e.n++;e.at=BW.t;snd('tap');cdtShake(.04);if(e.n>=e.need)cdtWriggle();return}
  if(k==='z'&&f?.s===0&&BW&&!BW.cine&&!BW.pause&&f.in.v&&bwCan(f)&&f.y<.02&&f.stun<=0)k='grab';
  if(k==='grab'&&f&&BW&&!BW.pause&&cdtAirGrab(f)){f.buf=null;return}
  if(f&&f.s===0&&k==='jump'&&BW&&BW.cine&&BW.cine.id==='chalkDebt'&&ST.on){ST.on.t=ST.on.D.d;return}return o(f,k)}}
{const o=bwOver;bwOver=function(dt){o(dt);const e=cdtHeld();if(!e||BW.pause)return;const f=BW.f[0],p=project(stage.cam,f.x,f.y+topOf(0)+.4,f.z);if(p.w>1)return;const x=clamp(p.x,60,lowW-60),y=clamp(p.y,46,lowH-70);X.save();X.font='italic 700 18px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='center';X.fillStyle='#0b0820';for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2]])X.fillText(bwMashWord(),x+a,y+b);X.fillStyle='#fff04a';X.fillText(bwMashWord(),x,y);X.fillStyle='#0b0820';X.fillRect(x-41,y+5,82,7);X.fillStyle='#8cf4ff';X.fillRect(x-40,y+6,80*clamp01(e.n/e.need),5);X.restore()}}

/* ---------- 5. Chalk Debt ----------
   Three seconds, 180 frames. Back to the line, two scuffs, and somebody leans in once too often. */
const cdtChalk={on:false,mesh:null,q:null,
  begin(q){this.end();this.on=true;this.q=q;if(!this.mesh){const g=new Geo();g.at(0,0,0);g.quad([-.07,.024,-2],[-.07,.024,2],[.07,.024,2],[.07,.024,-2],'white',[1.05,1.05,1],{n:[0,1,0]});this.mesh=new THREE.Mesh(g.build(),plainMat)}
    const R=BWR-.12;this.mesh.position.set(-q.u[0]*R,0,-q.u[1]*R);this.mesh.rotation.y=Math.atan2(q.u[0],q.u[1])+PI/2;stage.scene.add(this.mesh)},
  end(){if(!this.on)return;this.on=false;this.q=null;if(this.mesh&&this.mesh.parent)this.mesh.parent.remove(this.mesh)}};
const cdtF=n=>n/60;
ST_EV.cdScuff=(q,w)=>{const p=q[w];for(let i=0;i<4;i++)cdtPuff(p.x,p.z,.8,-q.u[0]*(.6+Math.random()),-q.u[1]*(.6+Math.random()));snd('tap')};
ST_EV.cdMeet=q=>{const all=BW&&BW.cine&&BW.cine.all;if(all>0||!BW)ST_EV.hit(q,2,{r:'hurtB',ms:420,stop:0,w:1});else{q.cdMiss=1;stAct(q.s,'lean',620,{});snd('whirl')}};
FILM('chalkDebt',{d:3,tag:['cdt'],bars:0,enter:.2,name:'CHALK DEBT'},f=>{
  f.at('A',0,.35).at('A',cdtF(5),.35).at('A',cdtF(11),.12).at('A',cdtF(18),.12).at('A',cdtF(24),-.08).at('A',cdtF(54),-.08).at('A',cdtF(62),.1,-.75).at('A',cdtF(71),.42,-.78).at('A',cdtF(76),.5,-.45).at('A',cdtF(100),.55,-.3).at('A',cdtF(140),.62,-.12).at('A',cdtF(172),.95,0);
  f.at('V',0,1.55).at('V',cdtF(53),1.4).at('V',cdtF(60),1.3).at('V',cdtF(69),.18,0,0,'i').at('V',cdtF(76),.05).at('V',cdtF(92),-.2,0,0,'o').at('V',cdtF(131),-.36,0,0,'o').at('V',cdtF(180),-.36);
  for(const n of[8,22,40])f.rot('V',cdtF(n-6),0,0,0).rot('V',cdtF(n),.32,.2,.06).rot('V',cdtF(n+8),0,0,0);
  f.act('A',0,'stance',900,{keep:1}).act('A',cdtF(54),'evade',300).blow('A',cdtF(76),'palm',360).act('A',cdtF(100),'stance',1300,{keep:1});
  f.act('V',0,'stance',880,{keep:1}).blow('V',cdtF(67),'cross',330).act('V',cdtF(94),'stance',1400,{keep:1});
  f.ev(cdtF(12),'cdScuff','A').ev(cdtF(25),'cdScuff','A').ev(cdtF(66),'snd','whirl').ev(cdtF(76),'cdMeet').ev(cdtF(80),'cdScuff','V').ev(cdtF(86),'cdScuff','V').ev(cdtF(92),'cdScuff','V').ev(cdtF(100),'dust','V',.6);
  f.shot(0,{yaw:0,r:5.2,h:-.3,ly:.15,fov:42,hand:0,to:{r:5}}).shot(cdtF(54),{yaw:0,r:5,h:-.3,ly:.15,fov:42,hand:0,lag:9,to:{yaw:-9,r:4.6}}).shot(cdtF(90),{yaw:-9,r:4.6,h:-.3,ly:.15,fov:42,hand:0,to:{yaw:-4,r:5.8,h:0}}).shot(cdtF(132),{yaw:-4,r:5.8,h:0,ly:.15,fov:42,hand:0,to:{yaw:0,r:6,h:.45,ly:.1}})});
/* low bodies fold instead of leaning, flyers bank and brake. The one on the line looks at its own heel */
function cdtScenePose(R,p,s){const q=cdtChalk.on&&ST.on===cdtChalk.q&&ST.on;if(!q)return;const n=q.t*60,T=famOf(torsoOf(s)),me=s===q.s,bump=(a,b)=>n>a&&n<b?Math.sin((n-a)/(b-a)*PI):0,dip=me?bump(5,13)+bump(18,26)+bump(54,72):bump(2,16)+bump(16,30)+bump(34,48)+bump(66,96);
  if(['quad','bug','snake','worm','blob'].includes(T))p.s-=.14*dip;else if(R.hover||['bird','floater'].includes(T)){p.rz+=(me?-.4:.3)*dip;p.wing=Math.max(p.wing||0,dip)}
  if(!me){const k=bump(132,176);p.hx+=.45*k;p.hy+=.7*k}if(me&&q.cdMiss){const k=bump(76,120);p.rx+=.4*k;p.rz+=.15*k}}
/* calm eyes get one wide picture that does not move */
{const o=SHOT.stunt;SHOT.stunt=function(...a){const q=ST.on;if(q&&q.D.id==='chalkDebt'&&isStill.matches){const r=5.8*q.H,x=q.x+q.u[0]*.55*q.R,z=q.z+q.u[1]*.55*q.R;return{p:[x+q.n[0]*r,1.1*q.H,z+q.n[1]*r],l:[x,.8*q.H,z],f:44}}return o.apply(this,a)}}
{const o=bwHold;bwHold=function(s,heavy){const f=BW.f[s],w=BW;
  if(w.cdChalk||w.cine||armOf(s)||window.WF_OFF||Math.hypot(f.x,f.z)<BWR-2.6)return o(s,heavy);w.cdChalk=1;f.gp=9;bwGain(s,14);callOut(s,'CHALK DEBT','#fff');snd('lock',2);
  const r=bwFilm('chalkDebt',s,{even:1,dmg:()=>B.b.hurt(1-s,bwUnit(s)*(heavy?1.15:.85)*(w.f[s].s?w.hard:1),'hit'),end:()=>cdtChalk.end()});
  const q=ST.on;if(r&&q){q.o.sp=1;const L=Math.hypot(f.x,f.z)||1;q.u=[-f.x/L,-f.z/L];q.n=[q.u[1],-q.u[0]];const k=BWR-.42-.36*q.R;q.x=-q.u[0]*k;q.z=-q.u[1]*k;cdtFrom(q);cdtChalk.begin(q)}return r}}
{const o=stStop0;stStop0=function(){cdtChalk.end();return o()}}{const o=bwEnd;bwEnd=function(...a){cdtChalk.end();return o(...a)}}{const o=openStage;openStage=function(...a){cdtChalk.end();return o.apply(this,a)}}
