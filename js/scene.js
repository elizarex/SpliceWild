/* The overworld and title screen in 3D */
const V=document.getElementById('view'),X=V.getContext('2d');           /* pixel overlay for labels and numbers */
const worldScene=new THREE.Scene(),cam3=new THREE.PerspectiveCamera(36,1.4,.5,70);
const glow=new Glow(),emo=new Glow(220,solidMat);worldScene.add(glow.mesh,emo.mesh);
let themeDark=false,LFONT='"Lilita One","Baloo 2",sans-serif',LB='9px '+LFONT;
function theme(){const sv=mode==='title'&&pending&&pending.rib&&pending.end!=='hold'?Object.keys(pending.rib.won||{}).length:0,d=mode==='title'?sv>=4:dread()>0;if(d===themeDark)return;themeDark=d;document.body.classList.toggle('dark',d);LFONT=d?'"Chakra Petch","Arial Narrow",sans-serif':'"Lilita One","Baloo 2",sans-serif';LB='9px '+LFONT}
/* rounded, glossy name tag; coordinates are in lowW x lowH units */
function pill(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const shade=(c,k)=>{let n=c.length===4?c.slice(1).split('').map(q=>parseInt(q+q,16)):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return'rgb('+n.map(v=>Math.round(k>0?v+(255-v)*k:v*(1+k))).join()+')'};
function labelDark(s,px,py,bg,fg='#fff'){X.font=LB;const w=X.measureText(s).width+11,h=13,x=px-w/2,y=py;X.save();X.fillStyle='rgba(8,8,11,.9)';X.fillRect(x-1,y-1,w+2,h+2);X.fillStyle=shade(bg,-.42);X.fillRect(x,y,w,h);X.fillStyle=bg;X.fillRect(x,y,2,h);X.textAlign='center';X.textBaseline='middle';if(fg==='#fff'){X.strokeStyle='rgba(10,8,34,.55)';X.lineWidth=1.8;X.strokeText(s,px,y+h/2+.4)}X.fillStyle=fg;X.fillText(s,px,y+h/2+.4);X.restore();X.textAlign='left'}
function label(s,px,py,bg,fg='#fff'){
  if(mode==='world'&&!room&&!$('hud').hidden){
    if(px<0||px>lowW||py<0||py>lowH-13)return;
    X.font=LB;const pad=(X.measureText(s).width+13)/2;
    px=clamp(px,pad,lowW-pad);
    if(py<lowH*.145)py=lowH*.145;
    if(px+pad>lowW*.84&&py<lowH*.24)return;
  }
  if(themeDark)return labelDark(s,px,py,bg,fg);X.font=LB;const w=X.measureText(s).width+11,h=13,x=px-w/2,y=py;if(bg==='#1c2f9c')bg='#5a3270';X.save();X.fillStyle='rgba(28,12,36,.45)';pill(X,x-1.2,y+1,w+2.4,h+2,6);X.fill();X.fillStyle='#2a1235';pill(X,x-1.6,y-1.6,w+3.2,h+3.2,6);X.fill();X.fillStyle='#ffe9c4';pill(X,x-.8,y-.8,w+1.6,h+1.6,5.4);X.fill();X.fillStyle=bg;pill(X,x,y,w,h,4.8);X.fill();X.textAlign='center';X.textBaseline='middle';if(fg==='#fff'){X.strokeStyle='rgba(10,8,34,.55)';X.lineWidth=1.8;X.strokeText(s,px,y+h/2+.4)}X.fillStyle=fg;X.fillText(s,px,y+h/2+.4);X.restore();X.textAlign='left'}
const _v=new THREE.Vector3();
function project(cam,x,y,z,h=lowH,top=0){_v.set(x,y,z).project(cam);return _v.z>1?{x:-9999,y:-9999,w:_v.z}:{x:(_v.x*.5+.5)*lowW,y:top+(.5-_v.y*.5)*h,w:_v.z}}

function drift(b,x,z,dt){
  const r=Math.random;if(r()>dt*16)return;const p={x:x+(r()-.5)*15,z:z+(r()-.5)*12};
  if(b==='frost')glow.add({...p,y:5,vy:-1.1,vx:-.4,life:4.4,size:.09,cell:'orb',col:[1,1,1]});
  if(b==='gloom')glow.add({...p,y:.4+r(),vy:.18,vx:(r()-.5)*.5,life:2.6,size:.2,col:[.6,.95,.45]});
  if(b==='badlands')glow.add({...p,y:.1,vy:.8,vx:.5,life:2.4,size:.1,col:[1,.5,.15]});
  if(b==='storm'&&r()<.3)glow.add({...p,y:.3+r(),life:.25,size:.5,cell:'spark',col:[1,.95,.5]});
  if(b==='meadow'&&r()<.25)glow.add({...p,y:2.6,vy:-.35,vx:-.6,life:4,size:.13,cell:'leaf',col:[.9,.5,.65],spin:2});
  if(b==='amber'&&r()<.4)glow.add({...p,y:2.8,vy:-.5,vx:-.7,life:4,size:.15,cell:'leaf',col:[1,.5,.15],spin:2.4});
  if(b==='reef'&&r()<.12)glow.add({...p,y:.3+r(),vy:.1,life:.5,size:.3,cell:'spark',col:[.8,1,1]});
  if(b==='canopy'&&r()<.45)glow.add({...p,y:.5+r()*2,vy:-.1,vx:(r()-.5)*.6,life:3,size:.13,col:[.8,1,.4]});
  if(b==='glass'&&r()<.22)glow.add({...p,y:.2+r()*1.6,life:.4,size:.34,cell:'spark',col:[.8,.95,1]});
  if(b==='bone'&&r()<.5)glow.add({...p,y:.2+r(),vx:1.4,vy:.05,life:2.4,size:.12,cell:'orb',col:[.5,.45,.34]});
  if(b==='ember')glow.add(r()<.5?{...p,y:.1,vy:1.1,vx:.3,life:2.6,size:.1,col:[1,.42,.1]}:{...p,y:4.4,vy:-.7,vx:-.3,life:4.6,size:.09,cell:'orb',col:[.4,.36,.38]});
  if(b==='marsh'&&r()<.3)glow.add({...p,y:0,vy:.35,life:1.6,size:.16,cell:'ring',col:[.5,.9,.9]});
}

/* ---------- ground ---------- */
let HG=null,wk='';const chunkMesh=new Map(),ents=new Map();let actScene=worldScene;
const clearEnts=()=>{for(const e of ents.values()){e.sc.remove(e.o);freeModel(e.m)}ents.clear()},dropEnts=()=>{for(const[k,e]of ents)if(!used.has(k)){e.sc.remove(e.o);freeModel(e.m);ents.delete(k)}};
const GCELL={1:'sand',2:'grass',3:'grass',4:'crack',5:'crag',6:'dirt',7:'snow',8:'pave',9:'dirt',10:'plank',11:'dirt',12:'sand',13:'grass',14:'sand',15:'crack',16:'crag'};
const h2=(a,b,s=0)=>((Math.imul(a*73856093^b*19349663^s*83492791,2654435761)>>>0)%1000)/1000;
function openWorldScene(){
  for(const c of chunkMesh.values()){dropChunk(c)}chunkMesh.clear();clearEnts();actScene=worldScene;worldScene.add(glow.mesh,emo.mesh);birds?.forEach(q=>worldScene.remove(q.o));birds=null;
  HG=W.hgt;
  setMood(W.biome(S.x,S.y));if(typeof landOpen==='function')landOpen();streamChunks(999);
}
const heightAt=(fx,fy)=>{if(room)return room.lift?room.lift(fx,fy):0;if(!HG)return 0;const x=clamp(Math.floor(fx),0,WW-1),y=clamp(Math.floor(fy),0,WH-1);if(W.ground[W.I(x,y)]===G.BRIDGE)return W.deck[W.I(x,y)];const u=clamp01(fx-x),v=clamp01(fy-y),q=(a,b)=>HG[b*(WW+1)+a];return(q(x,y)*(1-u)+q(x+1,y)*u)*(1-v)+(q(x,y+1)*(1-u)+q(x+1,y+1)*u)*v};
const tileCol=(x,y)=>{if(!W.inb(x,y))return hex(GCOL[1]);const g=W.ground[W.I(x,y)];return hex(GCOL[g||1])};
/* one square of the land, CS tiles a side: ground, props, landmarks and buildings, each kind merged into one mesh */
function buildChunk(cx,cy){
  const g=new Geo(),p=new Geo(),w=new Geo(),l=new Geo(),grp=new THREE.Group(),cell=W.cell(cx,cy);for(const q of[g,p,w,l])q.at(0,0,0);w.map=l.map=(c,u,v)=>[u,v];
  const own=typeof landGround==='function'?landGround(cx,cy):null;if(own)grp.add(own);
  /* corner colors blend between biomes, but a road only bleeds a little into the grass beside it */
  const cc=(x,y,road)=>{let c=[0,0,0],n=0;for(const[a,b]of[[x-1,y-1],[x,y-1],[x-1,y],[x,y]]){const q=W.inb(a,b)?W.ground[W.I(a,b)]:0;if(q===10||(q===9||q===8)!==road&&q)continue;c=c.map((v,i)=>v+tileCol(a,b)[i]);n++}return n?mulc(c,(1/n)*(.93+h2(x,y,5)*.14)):hex(GCOL[1])};
  const H=(a,q)=>HG[q*(WW+1)+a];
  for(let y=cy*CS;y<Math.min(WH,(cy+1)*CS);y++)for(let x=cx*CS;x<Math.min(WW,(cx+1)*CS);x++){
    const i=W.I(x,y),t=W.ground[i],b=BIO_KEYS[W.bio[i]];
    if(t===G.BRIDGE){const D=W.deck[i],up=D>1;g.quad([x,D,y+1],[x+1,D,y+1],[x+1,D,y],[x,D,y],'plank',WHITE,{n:[0,1,0]});
      const off=(a,q)=>!W.inb(a,q)||W.ground[W.I(a,q)]!==G.BRIDGE&&(up?heightAt(a+.5,q+.5)<D-.8:!W.ground[W.I(a,q)]);
      if(off(x,y+1))g.quad([x,D-(up?.5:.36),y+1],[x+1,D-(up?.5:.36),y+1],[x+1,D,y+1],[x,D,y+1],'plank',[.6,.55,.6],{n:[0,0,1]});
      if(up)for(const s of[0,1])if(off(x+(s?1:-1),y)){const X=x+(s?.94:.06);p.at(0,0,0);p.quad([x+s,D-.5,y+1],[x+s,D-.5,y],[x+s,D,y],[x+s,D,y+1],'plank',[.55,.5,.55],{n:[s?1:-1,0,0]});if(y%2)p.limb([X,D,y+.5],[X,D+.72,y+.5],.06,.05,'bark',[.62,.44,.3],{n:4});for(const h of[.34,.66])p.limb([X,D+h,y],[X,D+h,y+1],.03,.03,'bark',[.82,.68,.46],{n:3})
        if(y%6===3)p.limb([X,D,y+.5],[X,Math.min(...[0,1].map(q=>H(x+q,y))),y+.5],.13,.17,'bark',[.5,.36,.28],{n:5})}
      if(up&&!own){const f=[[x,y+1],[x+1,y+1],[x+1,y],[x,y]].map(([a,q])=>[a,H(a,q),q]);g.quad(...f,'crag',mulc(hex(BIOMES[b].col),.7))}continue}
    const hi=W.high[i];if(t===0&&(hi||W.lava[i])){const Y=(hi||.06)-.17;(W.lava[i]?l:w).quad([x,Y,y+1],[x+1,Y,y+1],[x+1,Y,y],[x,Y,y],'x',W.lava[i]?[1.2,1.1,1]:[1.02,1.02,1.05],{n:[0,1,0],s:W.lava[i]?-1:0,uv:[(x&1)/2,(y&1)/2,(x&1)/2+.5,(y&1)/2+.5]})}
    const o=W.obj[i];
    if(t&&!own){const rock=o===9,fl=h2(x,y)<.5&&t!==8,uv=fl?[1,0,0,1]:[0,0,1,1];const sl=(a,q)=>{const l=[(H(Math.max(0,a-1),q)-H(Math.min(WW,a+1),q))*.9,1,(H(a,Math.max(0,q-1))-H(a,Math.min(WH,q+1)))*.9],m=Math.hypot(...l);return l.map(v=>v/m)},k=v=>rock?mulc(v,.74):v;
      const flat=t===8?hex(GCOL[8]):null;g.quad([x,H(x,y+1),y+1],[x+1,H(x+1,y+1),y+1],[x+1,H(x+1,y),y],[x,H(x,y),y],rock?'crag':GCELL[t],flat||[k(cc(x,y+1,t===9)),k(cc(x+1,y+1,t===9)),k(cc(x+1,y,t===9)),k(cc(x,y,t===9))],{uv,ns:[sl(x,y+1),sl(x+1,y+1),sl(x+1,y),sl(x,y)]})}
    if(o&&o!==9||W.tall[i]){const X=x+.5,Z=y+.5,Y=heightAt(X,Z),j=h2(x,y,3);
      if(o>=1&&o<=3){p.at(X+(j-.5)*.24,Y-.04,Z+(h2(x,y,4)-.5)*.2,1.02+j*.3,j*6);propTree(p,b,o-1)}else if(o===4){p.at(X,Y,Z,1,j*6);propRock(p,b)}else if(o===5){p.at(X,Y,Z,1,j*6);dressBloom(p,b)}else if(o===6){p.at(X,Y,Z,1,j*6);propShell(p)}else if(o===7){p.at(X,Y,Z);propLamp(p)}else if(o===8){p.at(X,Y,Z);propPlanter(p)}
      else if(W.tall[i]){p.at(X,Y,Z);propGrass(p,b,(x*7+y*3)&3)}}
    else if(t&&!o)dressTile(p,b,x,y,t);
  }
  for(const d of cell.decor){if(!DECOR[d.k])continue;const X=d.x+d.w/2,Z=d.y+d.h/2;p.at(X,heightAt(X,Z),Z);DECOR[d.k](p,d.i)}
  for(const n of cell.nests){p.at(n.x+.5,heightAt(n.x+.5,n.y+.5),n.y+.5);propNest(p)}
  for(const b of cell.buildings)if(b.k!=='league')dressHouse(p,b,W.buildings.filter(q=>q.town===b.town));
  const lv=turned(),homes=[];for(const b of cell.buildings)if(b.k!=='league'){const m=townBuilding(b);turnHouse(b,m,p,heightAt(b.dx+.5,b.dy+1.5));homes.push([b,m])}dressSeam(p,cx,cy);
  if(g.p.length)grp.add(new THREE.Mesh(g.build(),plainMat));if(p.p.length){const m=new THREE.Mesh(drain(p.build(),lv),worldMat),k=new THREE.Mesh(m.geometry,castProps);k.onBeforeRender=castTick;k.renderOrder=.5;k.userData.shared=k.userData.cast=1;grp.add(m,k);grp.userData.cast=[k]}if(w.p.length)grp.add(new THREE.Mesh(w.build(),waterMat));if(l.p.length)grp.add(new THREE.Mesh(l.build(),lavaMat));
  for(const[b,m]of homes){m.userData.shared=1;m.position.set(b.x,heightAt(b.dx+.5,b.dy+1.5),b.y);const k=new THREE.Mesh(m.geometry,castMat);k.userData.shared=k.userData.cast=1;k.onBeforeRender=castTick;k.position.copy(m.position);k.renderOrder=.5;grp.add(m,k);(grp.userData.cast=grp.userData.cast||[]).push(k)}
  return grp;
}
function dropChunk(c){worldScene.remove(c.g);c.g.traverse(m=>{if(m.geometry&&!m.userData.shared)m.geometry.dispose()})}
/* the camera looks north and sees further there: load a fan, nearest first, and let go of whatever falls well behind */
const farView=()=>typeof landCam==='function';
const NEAR_R=38;
function inFan(cx,cy,pad=0){const x0=cx*CS-P.fx,y0=cy*CS-P.fy,dx=Math.max(0,x0,-x0-CS),dy=Math.max(0,y0,-y0-CS);return Math.hypot(dx,dy)<NEAR_R+pad}
let chunkMs=0;
function streamChunks(budget=1){
  const px=Math.floor(S.x/CS),py=Math.floor(S.y/CS),R=farView()?3:2,want=[];
  for(let y=py-R;y<=py+R;y++)for(let x=px-R;x<=px+R;x++)if(x>=0&&y>=0&&x*CS<WW&&y*CS<WH&&!chunkMesh.has(y*1000+x)&&inFan(x,y))want.push([Math.hypot((x+.5)*CS-S.x,((y+.5)*CS-S.y)),x,y]);
  if(want.length){want.sort((a,b)=>a[0]-b[0]);const t0=performance.now();for(const[,x,y]of want.slice(0,budget)){const g=buildChunk(x,y);worldScene.add(g);chunkMesh.set(y*1000+x,{g,x,y});if(budget<99&&performance.now()-t0>6)break}chunkMs=performance.now()-t0}
  for(const c of chunkMesh.values()){const on=Math.hypot((c.x+.5)*CS-P.fx,(c.y+.5)*CS-P.fy)<27;for(const k of c.g.userData.cast||[])k.visible=on}
  for(const[k,c]of chunkMesh)if(!inFan(c.x,c.y,20)){dropChunk(c);chunkMesh.delete(k)}
}

/* ---------- moving things ---------- */
let used=null;
function ent(key,make,x,z,yaw,t,walk,o={}){
  let e=ents.get(key);if(!e){const obj=new THREE.Group(),m=make();obj.add(m);if(o.shadow!==0)obj.add(shadowMesh(o.shadow||.7));obj.userData=m.userData;e={o:obj,m,yaw,sc:actScene};ents.set(key,e);actScene.add(obj)}
  /* anyone left behind in another scene follows the one being drawn */
  if(e.sc!==actScene){actScene.add(e.o);e.sc=actScene}
  used.add(key);const y=CT.on&&!room?ctY(x,z,key==='me'?'me':key.startsWith('lead')?'lead':!!(o.actor&&o.actor.up)):heightAt(x,z);e.o.position.set(x,y,z);let d=yaw-e.yaw;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;e.yaw+=d*.25;e.m.rotation.y=e.yaw;e.m.scale.setScalar(o.scale||1);if(e.m.userData.aura)e.m.userData.aura.rotation.y=-e.yaw;const R=e.m.userData.rig;if(R){if(o.person)R.tilt=room?-.36*Math.cos(e.yaw):-.08*Math.cos(e.yaw-VW.yaw);/* somebody new, or somebody who was away, has an old clock: a gesture would be over before it began */if(o.actor&&o.actor.cue&&Math.abs(t-R.t)>.5)R.t=R.rt=t;if(o.actor)cue(e,o.actor,x,y,z)}if(e.m.userData.tick)e.m.userData.tick(t,walk);return e;
}
/* what somebody is up to: queued gestures, talking, and watching the player go by */
let talkNpc=null,typing=false;
function cue(e,n,x,y,z){
  const R=e.m.userData.rig,now=performance.now();if(n.cue){R.play(n.cue[0],n.cue[1]||700);n.cue=null}
  R.talk=talkNpc===n&&typing?1:0;const dx=P.fx+.5-x,dz=P.fy+.6-z,d=Math.hypot(dx,dz);
  if(n===S||n.noLook)return;let a=Math.atan2(dx,dz)-e.yaw;while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;R.look=d<4.2&&Math.abs(a)<1.9&&!R.hold?clamp(a,-1.1,1.1):null;
  if(d<2.7&&!n.trainer&&n.lines&&!(now-n.hi<16000)&&!R.busy()&&Math.abs(a)<2){n.hi=now;R.play(({shy:'nod',cocky:'nod',sleepy:'yawn'})[R.persona]||'wave',({sleepy:1900})[R.persona]||1300)}
  if(R.persona==='sleepy'&&R.faceNow==='shut'&&!R.clip&&!isStill.matches&&Math.random()<.012)emote(emo,x+.25,y+1.25,z,'zed',[1,1,1],{size:.24,life:1.4,vy:.5,vx:.2});
  if(R.clip&&R.clip.n==='dance'&&!isStill.matches&&Math.random()<.05)emote(emo,x+(Math.random()-.5)*.8,y+1.3,z,'note',[1,.85,.3],{size:.28,life:1,vy:.7});
}
const YAW=[0,-PI/2,PI/2,PI];let lastLead='';
/* pigeons on the squares, smoke from the chimneys */
let birds=null;const birdGeo=(()=>{const g=new Geo();g.at(0,0,0);g.ellipsoid(0,.1,0,.07,.07,.12,'white',[.62,.64,.76],{seg:7,ring:4});g.ellipsoid(0,.2,.1,.045,.05,.05,'white',[.4,.5,.56],{seg:6,ring:4});g.limb([0,.19,.14],[0,.18,.2],.015,0,'white',[1,.7,.3],{n:3});g.tri([-.05,.1,-.08],[.05,.1,-.08],[0,.09,-.24],'white',[.45,.47,.6],{n:[0,1,0]});return g.build()})(),wingG=s=>{const g=new Geo();g.at(0,0,0);g.fan([[0,0,.07],[s*.24,.02,.02],[s*.2,.01,-.1],[0,0,-.08]],'white',[.74,.76,.86],{n:[0,1,0]});return g.build()},wL=wingG(-1),wR=wingG(1);
function townLife(now,dt){
  const t=now/1000;if(!birds){birds=[];for(const w of W.towns)for(let i=0;i<(w.city?9:5);i++){const o=new THREE.Group(),a=new THREE.Mesh(wL,plainMat),b=new THREE.Mesh(wR,plainMat);a.position.set(-.05,.14,0);b.position.set(.05,.14,0);o.add(new THREE.Mesh(birdGeo,plainMat),a,b);worldScene.add(o);const x=w.x+(Math.random()-.5)*9,z=w.y+2+(Math.random()-.5)*3;birds.push({y0:w.h,o,a,b,x,z,hx:x,hz:z,up:0,w:Math.random()*3,yaw:Math.random()*6})}}
  for(const q of birds){const d=Math.hypot(q.x-P.fx-.5,q.z-P.fy-.6);q.o.visible=d<30;if(d>30)continue;
    if(q.up===0&&d<1.7){q.up=.01;q.vx=(q.x-P.fx)*1.4+(Math.random()-.5)*2;q.vz=-1.6+(q.z-P.fy)*.5;q.yaw=Math.atan2(q.vx,q.vz);if(Math.random()<.4)snd('coo')}
    if(q.up>0){q.up+=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;if(q.up>7){q.up=0;q.x=q.hx;q.z=q.hz}}else if((q.w-=dt)<0){q.w=.4+Math.random()*2.4;q.yaw+=(Math.random()-.5)*2.4;q.st=Math.random()<.6?.35:0;}
    if(!q.up&&q.st>0){q.st-=dt;const nx=q.x+Math.sin(q.yaw)*dt*.7,nz=q.z+Math.cos(q.yaw)*dt*.7;if(Math.hypot(nx-q.hx,nz-q.hz)<4&&!solidAt(Math.floor(nx),Math.floor(nz))){q.x=nx;q.z=nz}}
    const y=q.up?Math.min(6,q.up*1.9):0,f=q.up?Math.sin(t*26+q.hx)*.9:1.35;q.o.position.set(q.x,q.y0+y,q.z);q.o.rotation.set(!q.up&&Math.sin(t*3+q.hx*5)>.6?.5:0,q.yaw,0);q.a.rotation.z=-f;q.b.rotation.z=f;q.a.visible=q.b.visible=q.up>0}
  const dk=nightness();if(landLv)windowEyes(t);if(dk>.15)for(let y=Math.max(0,S.y-12);y<Math.min(WH,S.y+8);y++)for(let x=Math.max(0,S.x-12);x<Math.min(WW,S.x+12);x++)if(W.obj[W.I(x,y)]===7&&!(landLv>1&&DR(x,y,60)<landLv*.13)){const h=heightAt(x+.5,y+.5);glow.add({x:x+.5,y:h+1.4,z:y+.55,life:.05,max:.02,size:2.6,col:[.62*dk,.5*dk,.26*dk]});glow.add({x:x+.5,y:h+1.4,z:y+.6,life:.05,max:.02,size:.7,col:[1*dk,.9*dk,.6*dk]})}
  for(const b of nearBy().buildings){if(Math.abs(b.x-S.x)>13||Math.abs(b.y-S.y)>13)continue;const by=heightAt(b.dx+.5,b.dy+1.5);const c={house:[[2.2,2.75,.87]],smith:[[.75,3.05,.8]],factory:[[.9,3.6,.8],[1.7,3.6,.8]],rest:[]}[b.k];if(c)for(const[x,y,z]of c)if(Math.random()<dt*2.2)glow.add({x:b.x+x,y:by+y,z:b.y+z,vy:.55,vx:.22,life:2,size:.2,grow:.3,cell:'puff',col:[.2,.2,.23]})}
}
function drawWorld(now,dt){
  if(snapM){if(snapM.held)now=snapM.now=snapM.now||now;else snapM.now=0}
  const t=now/1000,b=W.biome(S.x,S.y),px=P.fx+.5,pz=P.fy+.6;U.uTime.value=t;const nb=nearBy(),tn=W.townAt(S.x,S.y);duskK+=((tn&&tn.id==='i'?1:0)-duskK)*Math.min(1,dt*1.2);setMood(tn&&'abc'.includes(tn.id)&&b!=='gloom'?'meadow':b,Math.min(1,dt*1.6));streamChunks(1);lavaMat.uniforms.uScroll.value.set(Math.floor(t*2)/64,Math.floor(t*3)/64);
  waterMat.uniforms.uScroll.value.set(Math.floor(t*5)/32,Math.floor(t*3)/32);
  const asp=lowW/lowH,k=asp<.8?1.16:1;cam3.aspect=asp;cam3.fov=38;cam3.updateProjectionMatrix();const py=CT.on?ctY(px,pz,'me'):heightAt(px,pz);
  camY+=(py-camY)*Math.min(1,dt*5);if(farView())landCam(px,pz,camY,dt);else{cam3.position.set(px,camY+9.3*k,pz+9.1*k);cam3.lookAt(px,camY+.55,pz-.5);cam3.updateMatrixWorld()}storyCam(px,pz,dt);
  actScene=worldScene;used=new Set();const still=isStill.matches,near=(x,y,r=30)=>Math.abs(x-S.x)<r&&Math.abs(y-S.y)<r;
  const lead=S.party[0],up=riding&&canRide(lead),walking=P.t<1||keys.size&&isFree(),mine=ent('me',()=>personModel(HERO,5),px,pz,YAW[S.dir],t,!up&&walking&&P.t<1?1:0,{shadow:up?0:.62,person:1,actor:P});mine.m.scale.set(1,sneaking?.8:1,1);
  if(up){/* you sit on its back, and it bounces */const b=monBuild(lead).f.torso,hop=P.t<1?Math.abs(Math.sin(t*13))*.09:0;ent('lead'+lead.id+(lead.w||'')+mfKey(lead),()=>monModel(lead),px,pz+.02,YAW[S.dir],t,P.t<1?1:0,{scale:1.12,shadow:1.15});mine.o.position.y+=({quad:.62,brute:.95,bird:.7,snake:.42,worm:.5,bug:.5}[b]||.6)+hop;mine.o.position.z-=.06}
  else if(lead&&P.trail){const T=P.trail,k='lead'+lead.id+(lead.w||'')+mfKey(lead);if(T.fx!==P.fx||T.fy!==P.fy)ent(k,()=>monModel(lead),T.fx+.5,T.fy+.55,Math.atan2(P.fx-T.fx,P.fy-T.fy),t,P.t<1?1:0,{scale:.76/Math.max(1,(lead.g.sz?lead.g.sz[0]:1)/1.2),shadow:.85,actor:P.trail})}
  for(const n of nb.npcs)if(near(n.x,n.y))ent('n'+n.id,()=>personModel(LOOKS[n.look],hashStr(n.id)),(n.fx??n.x)+.5,(n.fy??n.y)+.6,YAW[n.dir],t,n.t<1?1:0,{shadow:.62,scale:n.small?.72:1,person:1,actor:n});
  for(const n of nb.nests)if(!S.beat['nest'+n.id]&&near(n.x,n.y))ent('nest'+n.id,()=>monModel(n.c),n.x+.5,n.y+.5,Math.atan2(S.x-n.x,S.y-n.y+.01)*.6,t,0,{scale:1.15,shadow:0});
  drawWilds(t);drawHeart(t);drawStory(t,dt);leagueLife(t,dt,px,pz);dreadWatch(t,dt,px,pz);
  for(const it of nb.items)if(!S.got[it.id]&&near(it.x,it.y)){ent(it.id,()=>itemMesh(it.it),it.x+.5,it.y+.5,still?0:t*1.8,t,0,{shadow:.45,scale:1.1});if(!still&&Math.random()<dt*1.4)glow.add({x:it.x+.3+Math.random()*.5,y:heightAt(it.x+.5,it.y+.5)+.5,z:it.y+.6,vy:.4,life:.5,size:.3,cell:'spark',col:[1,.95,.6]})}
  for(const r of roam){const id='r'+r.c.id;if(r.sad){const e=ents.get(id);if(e&&e.m.userData.rig)e.m.userData.rig.low=1}ent(id,()=>monModel(r.c),r.fx+.5,r.fy+.55,r.t<1?Math.atan2(r.x-r.sx,r.y-r.sy):r.yaw||0,t,r.t<1?1:0,{scale:r.baby?.55:r.kind==='queen'?1.12:r.titan?1.3:.88,shadow:r.baby?.6:r.titan?2.4:.95,actor:r});if(r.t<1)r.yaw=Math.atan2(r.x-r.sx,r.y-r.sy);
    if((r.c.tr.some(t=>TRAITS[t].r)||isMutant(r.c))&&Math.random()<dt*7)glow.add({x:r.fx+Math.random(),y:.2+Math.random()*.9,z:r.fy+.7,vy:.5,life:.45,size:.34,cell:'star',col:[1,.95,.7]})}
  dropEnts();lightPools(t,nightness());if(!still){townLife(now,dt);airLife(now,dt,px,pz)}
  if(!still)drift(b,px,pz,dt);glow.update(dt,cam3);emo.update(dt,cam3);
  const f=project(cam3,px,py+.6,pz);_v.set(px,py+.6,pz).applyMatrix4(cam3.matrixWorldInverse);U.uFocus.value.set(f.x,lowH-f.y,snapM?1:52,snapM?-9:-_v.z);
  if(typeof landFrame==='function')landFrame(px,pz,camY,t,dt);if(snapM&&!snapM.me&&ents.get('me'))ents.get('me').o.visible=false;else ents.get('me').o.visible=!whHide();draw(worldScene,cam3);if(snapAsk)takeSnap();
  /* labels */
  X.clearRect(0,0,lowW,lowH);if(snapM)return;
  if(mode!=='pause')S.clock=(S.clock||0)+dt;
  for(const n of nb.npcs)if(n.trainer&&!S.beat[n.id]&&near(n.x,n.y,13)){const al=n.alert&&now-n.alert<900,q=project(cam3,n.x+.5,heightAt(n.x+.5,n.y+.6)+1.3,n.y+.6);label(al?'!':'Lv'+n.lv,q.x,q.y-14,al?'#ffcf2e':'#c02440',al?'#200':'#fff')}
  for(const r of roam)if(r.seen&&now-r.seen<750){const q=project(cam3,r.fx+.5,heightAt(r.fx+.5,r.fy+.6)+1.35,r.fy+.6);label(r.kind==='shy'?'?!':'!',q.x,q.y-12,r.kind==='bold'?'#c02440':'#ffcf2e',r.kind==='bold'?'#fff':'#200')}
  wildLabels(px,pz,py);if(!early())questLabels();storyLabels(px,pz,py);
  if(!storyCast.length)for(const d of nb.buildings){if(d.k==='house'&&!d.role||Math.hypot(d.dx-P.fx,d.dy+1-P.fy)>6)continue;const q=project(cam3,d.x+d.w/2,heightAt(d.dx+.5,d.dy+1.5),d.y+d.h+.1);label(roleName(d)||BUILD[d.k].n,q.x,q.y+3,'#1c2f9c')}
}
let camY=0;
/* screen point to ground position, in tiles */

/* ---------- title ---------- */
const titleScene=new THREE.Scene(),titleCam=new THREE.PerspectiveCamera(40,1.4,.5,60);let logo=null,tMons=[],tKey='';
const GLYPH={S:['01111','10000','10000','01110','00001','00001','11110'],P:['11110','10001','10001','11110','10000','10000','10000'],L:['10000','10000','10000','10000','10000','10000','11111'],I:['111','010','010','010','010','010','111'],C:['01111','10000','10000','10000','10000','10000','01111'],E:['11111','10000','10000','11110','10000','10000','11111'],W:['10001','10001','10001','10101','10101','11011','10001'],D:['11110','10001','10001','10001','10001','10001','11110']};
function logoGeo(word,cA,cB){const g=new Geo();g.at(0,0,0);const w=[...word].reduce((s,c)=>s+GLYPH[c][0].length+1,-1);let x=-w/2;for(const c of word){const R=GLYPH[c],on=(i,j)=>R[j]&&R[j][i]==='1';R.forEach((row,j)=>[...row].forEach((q,i)=>{if(q!=='1')return;const X=x+i+.5,Y=6.5-j,k=j/6,c0=mixc(cA,cB,k);const dot=(a,b,z,r,col)=>g.ellipsoid(a,b,z,r,r,r*.8,'gold',col,{seg:10,ring:7,gloss:.35,s:0});
    dot(X,Y,.2,.66,c0);dot(X,Y,-.35,.86,[.12,.08,.3]);for(const[a,b]of[[1,0],[0,1]])if(on(i+a,j+b)){const x2=X+a,y2=Y-b,c1=mixc(cA,cB,(j+b)/6);g.limb([X,Y,.2],[x2,y2,.2],.62,.62,'gold',mixc(c0,c1,.5),{n:12,gloss:.35});g.limb([X,Y,-.35],[x2,y2,-.35],.84,.84,'white',[.12,.08,.3],{n:10})}}));x+=R[0].length+1.35}return g.build()}
function battleFloor(b,stadium){
  const g=new Geo();g.at(0,0,0);const c=stadium?[.93,.78,.5]:hex(BIOMES[b].col),cell=stadium?'sand':GCELL[BIOMES[b].g],R=stadium?8:9;
  for(let y=-R;y<R;y++)for(let x=-R;x<R;x++){const q=(a,d)=>mulc(c,.88+h2(a+40,d+40,2)*.2),h=(a,d)=>stadium?0:Math.max(0,Math.hypot(a,d)-3.4)*(h2(a+9,d+9,8)-.35)*.12;const X=x*1.4,Z=y*1.4;g.quad([X,h(x,y+1),Z+1.4],[X+1.4,h(x+1,y+1),Z+1.4],[X+1.4,h(x+1,y),Z],[X,h(x,y),Z],cell,[q(x,y+1),q(x+1,y+1),q(x+1,y),q(x,y)],{n:[0,1,0]})}
  if(!stadium){const r=makeRng('bf'+b);for(let i=0;i<26;i++){const a=r()*6.283,d=r.range(5.6,11),x=Math.sin(a)*d,z=Math.cos(a)*d;if(z>1.5&&Math.abs(x)<9)continue;g.at(x,.0,z,r.range(1,1.5),r()*6);r()<.62?propTree(g,b,r.int(0,2)):propRock(g,b)}for(let i=0;i<26;i++){const a=r()*6.283,d=r.range(3.2,8),x=Math.sin(a)*d,z=Math.cos(a)*d;if(z>2.4)continue;g.at(x,0,z);r()<.7?propGrass(g,b,i&3):propFlower(g)}}
  else{const N=20,p=(i,R,y)=>{const a=i/N*6.283;return[Math.sin(a)*R*1.15,y,Math.cos(a)*R]};for(let i=0;i<N;i++){const open=Math.cos((i+.5)/N*6.283)>.12;/* the camera side has no stand */const n=[-Math.sin((i+.5)/N*6.283),.4,-Math.cos((i+.5)/N*6.283)];if(!open)g.quad(p(i,6.4,0),p(i+1,6.4,0),p(i+1,6.4,1),p(i,6.4,1),i%2?'fabric':'pave',i%2?WHITE:[.9,.85,.98],{n});if(!open)for(let j=0;j<4;j++){const a=6.5+j*1.3,y=1+j*.95;for(let q=0;q<2;q++){const l=(u,R,Y)=>p(i+u,R,Y);g.quad(l(q/2,a,y),l((q+1)/2,a,y),l((q+1)/2,a+1.3,y+.95),l(q/2,a+1.3,y+.95),'crowd',mulc(WHITE,1-j*.12),{s:-1})}}
      const w=(R,o)=>{const a=i/N*6.283,b=(i+1)/N*6.283;return[[Math.sin(a)*R,.012,Math.cos(a)*R*.8],[Math.sin(b)*R,.012,Math.cos(b)*R*.8],[Math.sin(b)*(R-.12),.012,Math.cos(b)*(R-.12)*.8],[Math.sin(a)*(R-.12),.012,Math.cos(a)*(R-.12)*.8]]};g.quad(...w(3.4),'white',[1,1,1],{n:[0,1,0]})}}
  return new THREE.Mesh(g.build(),plainMat);
}
/* the painted backdrop keeps the time: gold low down at dusk, then stars, a moon, and the hills gone blue. The alpha says what is sky */
const DOME_FS=FS.replace('uniform sampler2D map,uEnv;','uniform sampler2D map,uEnv; uniform float uTime,uNight,uGold;').replace('float rim=pow',`float sk=smoothstep(.93,.98,t.a),up=clamp((vT.y-.38)/.6,0.,1.);
  if(uGold>.01){vec3 g=mix(vec3(1.08,.5,.24),vec3(.62,.34,.52),up); c=mix(c,mix(c*vec3(1.05,.74,.6),g*(.62+t.r*.5),sk),uGold*.72*(1.-uNight*.7));}
  if(uNight>.01){float w=smoothstep(.62,.95,min(t.r,t.b))*(1.-up*.4); vec3 s=mix(vec3(.10,.15,.33),vec3(.018,.026,.10),up)+vec3(.10,.12,.2)*w*.55;
    vec2 g=vec2(vT.x*220.,vT.y*62.),id=floor(g),o=fract(g)-.5; float h=fract(sin(dot(id,vec2(41.3,289.1)))*4758.5); s+=step(.955,h)*smoothstep(.22,.04,length(o))*(.55+.45*sin(uTime*2.+h*900.))*(1.-w)*smoothstep(.02,.3,up)*vec3(.95,.97,1.);
    for(int i=0;i<3;i++){vec2 m=(vT-vec2(.14+float(i)*.36,.80))*vec2(119.,17.); float r=length(m); s+=vec3(.95,.94,.82)*smoothstep(.78,.7,r)*(.82+.18*sin(m.x*5.+m.y*3.))+vec3(.2,.26,.42)*exp(-r*.7)*.8;}
    c=mix(c,mix(c*vec3(.15,.2,.4),s,sk),uNight);}
  float rim=pow`).replace('float a=clamp((t.a-.5)/max(fwidth(t.a),.02)+.5,0.,1.);','float a=1.;');
function dome(b){
  const B=BIOMES[b],lv=turned()/5,rot=(c,d)=>mixc(c,d,Math.min(1,lv*1.1)),s0=rot(hex(B.sky[0]),[.26,.24,.26]),s1=rot(hex(B.sky[1]),lv>.9?[.5,.16,.12]:[.72,.69,.62]),h0=rot(hex(B.hill[0]),[.34,.32,.31]),h1=rot(hex(B.hill[1]),[.1,.09,.09]);
  const TW=1024,TH=256,rr=makeRng('dome'+b),puff=Array.from({length:26},()=>{const c=rr()*TW,y=30+rr()*70;return Array.from({length:4},(_,i)=>[(c+(i-1.5)*26+rr()*12+TW)%TW,y+rr()*9-Math.abs(i-1.5)*-3,16+rr()*22,6+rr()*7])}).flat(),q=TW/(2*PI);
  const tex=texture(TW,TH,(d,W)=>{for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){let c=mixc(s0,s1,smooth(0,.78,y/TH));const a=x/q;
      if(b==='gloom'){const m=Math.hypot(x-600,y-56);c=mixc(c,[1,.95,.76],smooth(27,24,m)+.25*smooth(60,26,m));if(y<130&&h2(x>>1,y>>1,3)>.9965)c=[1,1,1]}
      else{let k=0;for(const[X,Y,u,v]of puff){let e=Math.abs(x-X);if(e>TW/2)e=TW-e;if(e<u&&Math.abs(y-Y)<v)k=Math.max(k,1-Math.hypot(e/u,(y-Y)/v))}c=mixc(c,lv?[.6,.57,.52]:[1,1,1],smooth(0,.6,k)*(lv?.4:.85))}
      if(lv>.3){const v=y-70-Math.sin(a*3)*9-Math.sin(a*11)*3,e=Math.abs(v),q=1+lv*lv*7;c=mixc(c,mulc(c,.5),smooth(q+13,q,e));if(e<q)c=lv>.7?[.4,.04,.03]:[.05,.01,.02];if(x%17<2+(e>q?0:1)&&e<q+5)c=[.5,.07,.09]}
      const f=148+Math.sin(a*3)*18+Math.sin(a*7+1)*10+Math.sin(a*13)*4,n=180+Math.sin(a*4+2)*14+Math.sin(a*9)*7;c=mixc(c,mixc(h0,s1,.28),smooth(f-1.4,f+1.4,y));c=mixc(c,mulc(h1,1.06-.2*(y-n)/80),smooth(n-1.6,n+1.6,y));put(d,W,x,y,c);d[(y*W+x)*4+3]=y<f-1?255:228}},true);
  const g=new Geo();g.map=(c,u,v)=>[u,v];g.at(0,0,0);const N=24,R=19;for(let i=0;i<N;i++){const p=(j,y)=>[Math.sin(j/N*6.283)*R,y,Math.cos(j/N*6.283)*R];for(let q=0;q<3;q++)g.quad(p(i,-2.4+q*4),p(i+1,-2.4+q*4),p(i+1,1.6+q*4),p(i,1.6+q*4),'x',WHITE,{s:-1,uv:[i/N,1-(q+1)/3,(i+1)/N,1-q/3]});g.quad(p(i,9.6),p(i+1,9.6),[0,17,0],[0,17,0],'x',WHITE,{s:-1,uv:[i/N,.002,(i+1)/N,.008]})}
  const m=psMat(tex);m.side=THREE.DoubleSide;m.fragmentShader=DOME_FS;return new THREE.Mesh(g.build(),m);
}
let tPick=[];const tSet={lv:-1,o:[]};
function drawTitle(now,dt){
  if(!logo){logo=new THREE.Group();const a=new THREE.Mesh(logoGeo('SPLICE',[1,.95,.5],[1,.42,.2]),plainMat),b=new THREE.Mesh(logoGeo('WILD',[.6,1,.85],[.1,.55,.85]),plainMat);a.position.y=8.4;logo.add(a,b);titleScene.add(logo)}
  /* the same field, before or after, depending on the save that is waiting */
  const tl=turned();if(tSet.lv!==tl){for(const o of tSet.o){titleScene.remove(o);o.geometry.dispose()}tSet.lv=tl;tSet.o=[battleFloor('meadow'),dome('meadow')];if(tl)drain(tSet.o[0].geometry,tl);titleScene.add(...tSet.o);for(const m of logo.children){if(!m.userData.c)m.userData.c=m.geometry.attributes.color.array.slice();const c=m.geometry.attributes.color.array;c.set(m.userData.c);if(tl)for(let i=0;i<c.length;i+=3){const l=c[i]*.3+c[i+1]*.59+c[i+2]*.11;if(l>.2){c[i]=.7+l*.5;c[i+1]=.1+l*.12;c[i+2]=.12+l*.1}}m.geometry.attributes.color.needsUpdate=true}U.uRot.value=tl/5}
  if(tKey!==tSeed&&tSpecies){tKey=tSeed;const by=k=>tSpecies.filter(s=>s.ph.torso===k).map(s=>s.id);tPick=[by('anthro')[0],by('worm')[0],by('quad')[0],by('anthro')[1],by('snake')[0],by('biped')[0],by('anthro')[2],by('bird')[0]];for(const m of tMons){titleScene.remove(m);freeModel(m.children[0])}tMons=tPick.map((i,j)=>{const s=tSpecies[i],g=new THREE.Group(),c=spawn(s,5,makeRng(tSeed+j));if(j%3===0)c.w=Object.keys(SWORDS)[(hashStr(tSeed)+j)%10];g.add(monModel(c),shadowMesh(1.1));g.children[0].userData.rig.next=1+j*.6;titleScene.add(g);return g})}
  const t=now/1000,asp=lowW/lowH,tall=asp<.9,n=tall?3:asp<1.25?6:tMons.length;for(const q of['fog','amb','sun'])mood[q]=MOOD.meadow[q];applyMood(16,34);{const c=themeDark?[.4,.38,.36]:hex(BIOMES.meadow.sky[0]);if(R3)R3.setClearColor(new THREE.Color(...c),1)}U.uTime.value=t;
  titleCam.aspect=asp;titleCam.fov=tall?52:40;titleCam.updateProjectionMatrix();const sw=isStill.matches?0:Math.sin(t*.25)*.7;const ey=tall?3.1:2.5;titleCam.position.set(sw,ey+.25,tall?10.6:11.2);titleCam.lookAt(0,ey-(tall?0:1.3),0);titleCam.updateMatrixWorld();
  const s=tall?.09:.112;logo.scale.setScalar(s);logo.position.set(0,tall?5.05:2.72,2);logo.rotation.y=isStill.matches?-.12:Math.sin(t*.7)*.3;logo.rotation.x=.08;
  tMons.forEach((g,i)=>{g.visible=i<n;if(i>=n)return;const u=(i+.5)/n-.5,w=tall?3.5:Math.min(12.4,asp*6.1);g.position.set(u*w,0,(tall?2.4:1.5)+((i*5)%3)*.5);const m=g.children[0];m.rotation.y=-u*1.1+(themeDark?0:Math.sin(t*.8+i)*.25);m.scale.setScalar(tall?.78:.95);m.userData.tick(t+i,0)});
  draw(titleScene,titleCam);X.clearRect(0,0,lowW,lowH);
}

/* ---------- sewn-on pictures for buttons, and faces for the name patches in battle ---------- */
const UI_IC={Fire:'M12 1c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 2-8 2 1 3 3 3 5 2-3 3-6 2-10z',Water:'M12 1c4 6 7 9 7 14a7 7 0 0 1-14 0c0-5 3-8 7-14z',Grass:'M21 2C9 2 3 8 4 16l-2 6 4-3c9 2 15-5 15-17zM7 17c2-6 5-8 10-10-3 3-6 5-10 10z',Earth:'M1 20l8-15 4 7 2-3 8 11z',Wind:'M2 8h12a3 3 0 1 0-3-3H9a5 5 0 1 1 5 5H2zM2 13h16a4 4 0 1 1-4 4h2a2 2 0 1 0 2-2H2z',Metal:'M7 2h10l5 10-5 10H7L2 12zM12 8a4 4 0 1 0 .01 0z',Melee:'M5 10V7h3V4h3V3h3v1h3v2h3v9l-3 7H8l-4-6z',Mental:'M1 12c5-9 17-9 22 0-5 9-17 9-22 0zM12 7a5 5 0 1 0 .01 0zM12 10a2 2 0 1 0 .01 0z',Cyber:'M14 1L4 14h7l-2 9 11-13h-7z',Magic:'M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z',Dark:'M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z',Normie:'M12 11c4 0 7 4 7 7s-3 4-7 2c-4 2-7 1-7-2s3-7 7-7zM4.500 8a2.500 2.500 0 1 0 .01 0zM19.500 8a2.500 2.500 0 1 0 .01 0zM9 2a2.500 3 0 1 0 .01 0zM15 2a2.500 3 0 1 0 .01 0z',
  guard:'M12 1l9 4v7c0 5-4 9-9 11-5-2-9-6-9-11V5z',throw:'M12 2a10 10 0 1 0 .01 0zM12 7a5 5 0 1 0 .01 0z',swap:'M7 2L1 8l6 5v-3h13V6H7zM17 11v3H4v4h13v4l6-6z',bag:'M8 7V5a4 4 0 0 1 8 0v2h4l2 15H2L4 7zM10 7h4V5a2 2 0 0 0-4 0z',run:'M2 9h11V3l10 9-10 9v-6H2z',awaken:'M12 0l3 8 8-3-4 7 4 7-8-3-3 8-3-8-8 3 4-7-4-7 8 3z',back:'M22 9H11V3L1 12l10 9v-6h11z',speed:'M1 4l10 8-10 8zM12 4l11 8-11 8z',queen:'M3 20h18l2-13-7 5-4-9-4 9-7-5z',
  guide:'M2 4c4-1 7 0 9 2v15c-2-2-5-2-9-2zM22 4c-4-1-7 0-9 2v15c2-2 5-2 9-2z',map:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 5v11l1 .3V5.300z',snap:'M8 4h8l2 3h4v13H2V7h4zM12 9a4 4 0 1 0 .01 0z',options:'M10 1h4l1 4 3 1 4-2 1 4-3 3v2l3 3-1 4-4-2-3 1-1 4h-4l-1-4-3-1-4 2-1-4 3-3v-2L1 8l1-4 4 2 3-1zM12 9a3 3 0 1 0 .01 0z'};UI_IC.team=UI_IC.Normie;
const uiIcon=(e,k)=>{if(!e||!UI_IC[k])return;e.classList.add('ico');e.style.setProperty('--ic',`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='${UI_IC[k]}'/%3E%3C/svg%3E")`)};
const CMD_KEY={guard:'G',throw:'F',swap:'X',change:'Q',bag:'B',run:'R',awaken:'Q',back:'Esc'},plateFace=new Map();
function dressActs(){
  for(const b of $('acts').querySelectorAll('.cmds button')){const k=b.textContent.trim().split(/[ :]/)[0].toLowerCase();uiIcon(b,k);if(CMD_KEY[k])b.dataset.key=CMD_KEY[k]}
  $('acts').querySelectorAll('.moves>button').forEach((b,i)=>{b.style.position='relative';if(i<4)b.dataset.key=i+1;if(!b.classList.contains('mv'))return;const s=b.querySelector('small'),t=s?s.textContent.split(/ [+\u00b7] /)[0]:'';uiIcon(b,t);b.classList.remove('ico')})}
/* a face costs a moment to paint, so it waits for a quiet frame and is kept */
function dressPlate(s){
  const p=$('plate'+s);for(const t of p.querySelectorAll('.ty'))uiIcon(t,t.textContent.trim());if(!B||!B.b)return;const c=B.b.a(s).c,k=monBuild(c).key+dread();p.style.setProperty('--pc',TYPES[typesOf(c)[0]].c);if(p.dataset.face===k)return;p.dataset.face=k;
  const set=u=>p.style.setProperty('--face',`url(${u})`);if(plateFace.has(k))return set(plateFace.get(k));p.style.removeProperty('--face');
  setTimeout(()=>{try{const o=document.createElement('canvas');o.width=o.height=176;o.getContext('2d').drawImage(monFace(c),0,0,176,176);const u=o.toDataURL('image/jpeg',.86);if(plateFace.size>60)plateFace.clear();plateFace.set(k,u);if(p.dataset.face===k)set(u)}catch(e){}},60)}
{const w=(id,f)=>new MutationObserver(f).observe($(id),{childList:true});w('acts',dressActs);w('plate0',()=>dressPlate(0));w('plate1',()=>dressPlate(1));w('menu',()=>{for(const b of $('menu').children)uiIcon(b,b.textContent.trim().toLowerCase())})}
addEventListener('keydown',e=>{if(mode!=='battle'||!B||!B.wait||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),b=[...$('acts').querySelectorAll('.cmds button')].find(q=>q.dataset.key&&(q.dataset.key.toLowerCase()===k||q.dataset.key==='Esc'&&(k==='escape'||k==='backspace')));if(b&&!b.disabled){e.preventDefault();b.click()}});
