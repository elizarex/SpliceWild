/* Living highways. Other people's cars on the intertown roads. Prefix hy.
   The route graph is read once from W.routes. The map is never changed and no seeded stream is touched:
   all chance here is Math.random. Nothing is saved. Drive on the left. */
const HY={w:null,n:null,cars:[],spawnT:0,signs:null,max:10,ms:0,frames:0,trips:0};
const HY_IDS=['pet','fiasco','bollock','zwirn','elfer','merde','dumpa','loudo','shifty','pet'];
const HY_TALK=[
  ['I am not parked. I am resting the road.'],
  ['Seven cars on the way here. I counted. That is a traffic jam, round here.','I put it on the radio. We do not have a radio station.'],
  ['I drive on the left. Everyone does. The one who did not is now a very good walker.'],
  ['There is a queue at {t}. It is me. I am early.'],
  ['My satnav is my mother. She is not in the car. It still works.'],
  ['Nice road. Four lanes of it, nearly. Somebody has been spending.'],
  ['If you stand in the road I will stop. I will also hoot. I have rights.'],
  ['I came from the long way. It is the only way, but it is long.'],
  ['The bends past here are tight. Take them slowly. I take them sideways.'],
  ['I have got a pie on the back seat. It has had a better journey than me.'],
  ['Somebody overtook me earlier. We are both pretending it did not happen.'],
  ['Parking is free at the roadside. That is why I am so pleased with myself.'],
  ['I keep a monster in the boot. No I do not. It drives.'],
  ['Traffic is light. I would know. I am most of it.']];
const HY_LIFT=['I am going back past {t} in a bit. Hop in if you like. No charge, no singing.','I can drop you at {t}. You look like your feet have opinions.'];

/* ---------- the graph, once ---------- */
const hyRoad=i=>{const w=HY.w,g=w.ground[i];return(g===G.PATH||g===G.BRIDGE)&&!w.solid[i]};
const hyAt=(x,z)=>{const X=Math.floor(x),Y=Math.floor(z);return X>1&&Y>1&&X<WW-2&&Y<WH-2&&hyRoad(Y*WW+X)};
/* is there room for a car here: the middle and a little to each side */
const hyFits=(x,z,hx,hz)=>hyAt(x,z)&&hyAt(x+hz*.3,z-hx*.3)&&hyAt(x-hz*.3,z+hx*.3);
const hyKeep=(x,z)=>{for(const t of HY.w.towns){const p=t.id==='d'?10:1;if(Math.abs(x-t.x-.5)<=t.hw+p&&Math.abs(z-t.y-.5)<=t.hh+1)return false}return true};
function hyBuild(w){
  HY.w=w;const N=new Map(),link=(a,b)=>{if(a!==b){N.get(a).add(b);N.get(b).add(a)}};
  for(const r of w.routes)r.p.forEach((i,k)=>{if(!N.has(i))N.set(i,new Set());if(k)link(r.p[k-1],i)});
  for(const i of N.keys())for(const j of[i+1,i+WW])if(N.has(j))link(i,j);
  HY.n=N;HY.gates=[];
  for(const r of w.routes)if(r.p.length>30)for(const[end,town,from]of[[r.p[0],r.a,r.b],[r.p[r.p.length-1],r.b,r.a]]){
    /* a tree of shortest ways back to this gate */
    const par=new Map([[end,-1]]),q=[end];for(let h=0;h<q.length;h++)for(const j of N.get(q[h]))if(!par.has(j)){par.set(j,q[h]);q.push(j)}
    HY.gates.push({town,from,end,par})}
  HY.nodes=[...N.keys()];
}
/* from a road tile to a gate: smoothed, a point a tile, with the room there is on each side */
function hyPath(node,gate){
  let c=[];for(let i=node;i>=0;i=gate.par.get(i))c.push([i%WW+1,((i/WW)|0)+1]);
  for(let pass=0;pass<3;pass++)c=c.map((p,k)=>{const r=Math.min(3,k,c.length-1-k);let x=0,z=0;for(let j=k-r;j<=k+r;j++){x+=c[j][0];z+=c[j][1]}return[x/(2*r+1),z/(2*r+1)]});
  const P_=[];let carry=0;
  for(let k=1;k<c.length;k++){const[ax,az]=c[k-1],[bx,bz]=c[k],L=Math.hypot(bx-ax,bz-az);if(!L)continue;let d=carry;for(;d<L;d+=1)P_.push([ax+(bx-ax)*d/L,az+(bz-az)*d/L]);carry=d-L}
  /* stop short of any town or toll: the first stretch that is out of bounds ends the road */
  let n=0;while(n<P_.length&&hyKeep(P_[n][0],P_[n][1]))n++;P_.length=n;
  if(n<14)return null;
  const out=P_.map(([x,z],k)=>{const a=P_[Math.max(0,k-2)],b=P_[Math.min(n-1,k+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,hx=(b[0]-a[0])/l,hz=(b[1]-a[1])/l;return{x,z,hx,hz,o:0}});
  /* left of the heading (hx,hz) is (hz,-hx) */
  for(const p of out){p.o=null;for(const o of[1.05,.75,.45,.15,-.2,-.5])if(hyFits(p.x+p.hz*o,p.z-p.hx*o,p.hx,p.hz)){p.o=o;break}
    if(p.o===null){if(!hyAt(p.x,p.z)){const s=[[-.5,-.5],[.5,.5],[-.5,.5],[.5,-.5]].find(([a,b])=>hyAt(p.x+a,p.z+b));if(s){p.x+=s[0];p.z+=s[1]}}p.o=0}}
  /* where to pull in: a few yards short, at the kerb if there is one */
  let stop=out.length-7;for(let k=stop;k>Math.max(6,stop-20);k--){const p=out[k];if(hyFits(p.x+p.hz*1.45,p.z-p.hx*1.45,p.hx,p.hz)){stop=k;p.kerb=1;break}}
  out.length=stop+1;return out;
}

/* ---------- a car ---------- */
const hyPick=a=>a[Math.random()*a.length|0];
const hySeen=(x,z,y)=>{const d=Math.hypot(x-P.fx-.5,z-P.fy-.5);if(d<14)return true;if(d>60)return false;const v=HY.v.set(x,y+.6,z).project(cam3);return v.z<1&&Math.abs(v.x)<1.15&&Math.abs(v.y)<1.2};
function hyGlow(){
  if(HY.glow)return HY.glow;const cv=el('canvas',{width:64,height:64}),g=cv.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,236,170,.8)');r.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
  const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),pool=new THREE.PlaneGeometry(2.6,4),lamp=new THREE.PlaneGeometry(.45,.45),sign=new THREE.BoxGeometry(.5,.18,.22);
  pool.rotateX(-PI/2);return HY.glow={m,pool,lamp,sign,sm:new THREE.MeshBasicMaterial({color:0x2a2a30})};
}
function hyCar(k){
  const id=HY_IDS[k],w=whOf(id),ci=k===0?0:k===9?2:Math.random()*w.cols.length|0,g=whMesh(id,ci),G_=hyGlow(),lights=new THREE.Group();
  const pool=new THREE.Mesh(G_.pool,G_.m);pool.position.set(0,.09,3);lights.add(pool);
  for(const x of[-.42,.42]){const l=new THREE.Mesh(G_.lamp,G_.m);l.position.set(x,.55,1.32);lights.add(l)}
  g.add(lights);if(k===0){const s=new THREE.Mesh(G_.sign,G_.m);s.position.set(0,1.32,-.1);g.add(s)}   /* the taxi: yellow, with a lit box */
  g.visible=false;worldScene.add(g);return{k,g,lights,live:0,man:null,look:1+(k*3)%(LOOKS.length-1)};
}
function hySpawn(c){
  const px=P.fx+.5,pz=P.fy+.5;
  for(let tries=0;tries<10;tries++){
    const node=hyPick(HY.nodes),x=node%WW+1,z=((node/WW)|0)+1,d=Math.hypot(x-px,z-pz);
    if(d<16||d>52||!hyKeep(x,z)||hySeen(x,z,heightAt(x,z)))continue;
    const gates=HY.gates.filter(q=>q.par.has(node));if(!gates.length)continue;
    const gate=hyPick(gates),path=hyPath(node,gate);if(!path)continue;
    const p=path[0],cx=p.x+p.hz*p.o,cz=p.z-p.hx*p.o;
    if(!hyAt(cx,cz)||Math.hypot(cx-px,cz-pz)<14||HY.cars.some(o=>o.live&&Math.hypot(o.x-cx,o.z-cz)<6))continue;
    Object.assign(c,{live:1,state:'go',path,gate,s:0,v:3,max:4.6+Math.random()*2.6,x:cx,z:cz,hx:p.hx,hz:p.hz,off:p.o,wait:0,dodge:0,hoot:0,passed:0,talked:null,lift:Math.random()<.25});return 1}
  return 0;
}
const hyDrop=c=>{c.live=0;c.g.visible=false;if(c.man)c.man.visible=false};
/* what is in front: the distance to the nearest thing in the lane */
function hyAhead(c,x,z,wide){const dx=x-c.x,dz=z-c.z,a=dx*c.hx+dz*c.hz;return a>0&&a<9&&Math.abs(dx*c.hz-dz*c.hx)<wide?a:99}
function hyGap(c,folk){
  let g=hyAhead(c,P.fx+.5,P.fy+.5,1.25);c.why=g<99?'you':'';
  if(P.trail)g=Math.min(g,hyAhead(c,P.trail.fx+.5,P.trail.fy+.5,1.15));
  const see=(x,z,w,why)=>{const a=hyAhead(c,x,z,w);if(a<g){g=a;c.why=why}};
  for(const o of HY.cars)if(o!==c&&o.live)see(o.x,o.z,1.35,'car');
  for(const n of folk)see((n.fx??n.x)+.5,(n.fy??n.y)+.5,1.1,'folk');
  for(const r of roam)see((r.fx??r.x)+.5,(r.fy??r.y)+.5,1.2,'mon');
  if(WV.park&&!WV.park.ct)see(WV.park.gx,WV.park.gz,1.4,'park');
  if(WV.on)see(WV.gx,WV.gz,1.4,'you');
  return g;
}
function hyDrive(c,dt,folk){
  const path=c.path,k=Math.min(path.length-1,c.s|0),p=path[k],q=path[Math.min(path.length-1,k+1)],u=Math.min(1,c.s-k),far=path[Math.min(path.length-1,k+4)];
  const left=path.length-1-c.s,bend=1-(p.hx*far.hx+p.hz*far.hz);
  let want=c.max*(1-Math.min(.6,bend*1.4));if(left<8)want=Math.min(want,.8+left*.55);
  const gap=hyGap(c,folk);
  if(gap<99)want=Math.min(want,Math.max(0,(gap-2.4)*1.6));
  /* the road itself: something put on it since the path was made */
  const n=path[Math.min(path.length-1,k+2)];if(!hyAt(n.x+n.hz*n.o,n.z-n.hx*n.o)&&!hyAt(n.x,n.z)){want=0;c.why='shut'}
  if(c.s<c.dodge&&gap>=2.3)want=Math.min(want,1.6);
  c.v=gap<2.3?0:want<c.v?Math.max(want,c.v-16*dt):Math.min(want,c.v+3.5*dt);
  c.s=Math.min(path.length-1,c.s+c.v*dt);
  /* somebody stood about in the road: wait a bit, then go round by the other lane */
  if(c.wait>2.5&&(c.why==='folk'||c.why==='mon'||c.why==='park')){c.dodge=c.s+10;c.wait=0}
  const tgt=c.s<c.dodge?-1:left<6&&path[path.length-1].kerb?1.45:p.o+(q.o-p.o)*u;c.off+=(tgt-c.off)*Math.min(1,dt*2.5);
  const x=p.x+(q.x-p.x)*u,z=p.z+(q.z-p.z)*u,hx=p.hx+(q.hx-p.hx)*u,hz=p.hz+(q.hz-p.hz)*u,l=Math.hypot(hx,hz)||1;
  c.hx=hx/l;c.hz=hz/l;let off=c.off,nx=x+c.hz*off,nz=z-c.hx*off;
  if(!hyAt(nx,nz)){for(const o of[off*.5,0,1,-1])if(hyAt(x+c.hz*o,z-c.hx*o)){off=o;break}nx=x+c.hz*off;nz=z-c.hx*off}
  if(hyAt(nx,nz)){c.x=nx;c.z=nz}else{c.v=0;c.why='shut'}
  if(c.v<.2){c.wait+=dt;if((c.why==='you'||c.why==='mon')&&c.wait>1.2&&c.hoot<=0){c.hoot=4.5;snd('ding');emote(emo,c.x,heightAt(c.x,c.z)+1.9,c.z,'star',[1,.85,.3])}}else c.wait=0;
  c.hoot-=dt;
  if(c.s>=path.length-1.05){c.state='park';c.v=0;c.t=1.5;HY.trips++}
  else if(c.wait>7&&c.why!=='you'){if(!hySeen(c.x,c.z,c.y||0))hyDrop(c);else if(c.why!=='car'||c.wait>12)hyTurn(c)}
}
/* go back the other way, round a half circle into the other lane */
function hyTurn(c){
  /* the nearest bit of the graph: the car may be well over at the kerb */
  let at,bd=1e9;for(const n of HY.nodes){const d=(n%WW+1-c.x)**2+(((n/WW)|0)+1-c.z)**2;if(d<bd){bd=d;at=n}}
  const gates=HY.gates.filter(g=>g.par.has(at)&&g.end!==c.gate.end).sort(()=>Math.random()-.5);
  for(const gate of gates){const path=hyPath(at,gate);if(!path||path[0].hx*c.hx+path[0].hz*c.hz>0)continue;const p=path[0];
    Object.assign(c,{state:'turn',t:0,gate,path,from:[c.x,c.z,c.hx,c.hz],to:[p.x+p.hz*p.o,p.z-p.hx*p.o,p.hx,p.hz],s:0,v:0,wait:0,dodge:0,off:p.o,talked:null});return}
  if(!hySeen(c.x,c.z,c.y||0))hyDrop(c);else{c.state='wait';c.t=6;c.wait=0}
}
/* ---------- the driver ---------- */
function hyMan(c){if(!c.man){c.man=personModel(LOOKS[c.look],11+c.k);worldScene.add(c.man)}return c.man}
/* a short walk from the car door: somewhere to stand, towards the town, off the road if possible */
function hyWalk(c){
  const lx=c.hz,lz=-c.hx,door=[1.3,.8,0,-1.3].map(o=>[Math.floor(c.x+lx*o),Math.floor(c.z+lz*o)]).find(([x,y])=>!solidAt(x,y));
  if(!door)return null;const[sx,sz]=door,start=sz*WW+sx;
  const par=new Map([[start,-1]]),q=[[start,0]];let best=start,bs=-1e9;
  for(let h=0;h<q.length&&h<260;h++){const[i,d]=q[h],x=i%WW,y=(i/WW)|0,road=W.ground[i]===G.PATH,s=(road?0:5)+d*.6+((x+.5-c.x)*c.hx+(y+.5-c.z)*c.hz)*.3+(solidAt(x,y-1)?2:0);
    if(s>bs){bs=s;best=i}
    if(d<9)for(const[a,b]of DIRS){const X=x+a,Y=y+b,j=Y*WW+X;if(!par.has(j)&&!solidAt(X,Y)){par.set(j,i);q.push([j,d+1])}}}
  const way=[];for(let i=best;i>=0;i=par.get(i))way.push([i%WW+.5,((i/WW)|0)+.5]);way.reverse();way.unshift([c.x+lx*.9,c.z+lz*.9]);return way;
}
function hyStroll(m,c,dt){
  const way=c.way,to=way[c.wi],dx=to[0]-m.position.x,dz=to[1]-m.position.z,d=Math.hypot(dx,dz),step=2.2*dt;
  if(d<=step){m.position.x=to[0];m.position.z=to[1];c.wi+=c.back?-1:1;return c.wi<0||c.wi>=way.length}
  m.position.x+=dx/d*step;m.position.z+=dz/d*step;m.rotation.y=Math.atan2(dx,dz);return false;
}
function hyLegs(m,t,walk){const R=m.userData.rig;if(m.userData.tick)m.userData.tick(t,0,true);if(!R||!R.legA)return;const s=walk&&!cbCalm()?Math.sin(t*9)*.6:0;for(const l of R.legA)l.rotation.x=s;for(const l of R.legB)l.rotation.x=-s}
function hyParked(c,dt,t){
  if(c.state==='park'){c.t-=dt;if(c.t>0)return;
    const way=hyWalk(c);if(!way){c.state='wait';c.t=12;return}
    const m=hyMan(c);m.position.set(way[0][0],0,way[0][1]);c.way=way;c.wi=1;c.back=0;c.state='walk';m.visible=true;snd('blip');return}
  if(c.state==='wait'){c.t-=dt;if(c.t<=0)hyTurn(c);return}
  const m=c.man,talking=mode==='talk'&&c.talking;let moving=false;
  if(c.state==='walk'){if(!talking){moving=true;if(hyStroll(m,c,dt)){c.state='stand';c.t=14+Math.random()*14}}}
  else if(c.state==='stand'){if(!talking)c.t-=dt;if(Math.hypot(P.fx+.5-m.position.x,P.fy+.5-m.position.z)<3)m.rotation.y=Math.atan2(P.fx+.5-m.position.x,P.fy+.5-m.position.z);if(c.t<=0){c.state='back';c.back=1;c.wi=c.way.length-1}}
  else if(c.state==='back'){if(!talking){moving=true;if(hyStroll(m,c,dt)){m.visible=false;snd('blip');c.state='wait';c.t=2}}}
  m.position.y=heightAt(m.position.x,m.position.z);hyLegs(m,t,moving);
}

/* ---------- signs: at the forks, the names of the next towns. Text is drawn once ---------- */
function hySigns(){
  const w=HY.w,g=new THREE.Group(),done=[],post=new THREE.CylinderGeometry(.07,.09,1.7,6),pm=new THREE.MeshBasicMaterial({color:0x5a5060}),board=new THREE.PlaneGeometry(2.4,.9);
  const name=id=>w.towns.find(t=>t.id===id).n;
  for(const node of HY.nodes){
    if(done.length>=16)break;const x=node%WW+1,z=((node/WW)|0)+1;
    if(!hyKeep(x,z)||done.some(([a,b])=>Math.hypot(a-x,b-z)<34))continue;
    /* a fork: the ring ten tiles out is crossed by the road three or more ways */
    const arms=[];for(const j of HY.nodes){const a=j%WW+1-x,b=((j/WW)|0)+1-z;if(Math.abs(Math.max(Math.abs(a),Math.abs(b))-10)<1){const th=Math.atan2(b,a);if(!arms.some(q=>Math.abs(Math.atan2(Math.sin(q.th-th),Math.cos(q.th-th)))<.7))arms.push({th,j})}}
    if(arms.length<3)continue;
    const lines=[];for(const a of arms){let best=null,bd=1e9;for(const G_ of HY.gates){let i=a.j,d=0,via=false;while(i>=0&&d<900){if(i===node)via=true;i=G_.par.get(i)??-1;d++}if(!via&&d<bd&&G_.par.has(a.j)&&!lines.some(l=>l.t===G_.town)){bd=d;best=G_}}
      if(best){const c=Math.cos(a.th),s=Math.sin(a.th);lines.push({t:best.town,a:Math.abs(c)>Math.abs(s)?(c>0?'→':'←'):(s>0?'↓':'↑')})}}
    if(lines.length<2)continue;
    let at=null;for(let r=2;r<7&&!at;r++)for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const X=Math.floor(x+a*r),Y=Math.floor(z+b*r);if(!solidAt(X,Y)&&W.ground[W.I(X,Y)]!==G.PATH&&W.ground[W.I(X,Y)]!==G.WATER){at=[X+.5,Y+.5];break}}
    if(!at)continue;done.push([x,z]);
    const cv=el('canvas',{width:256,height:96}),c=cv.getContext('2d');c.fillStyle='#1f5a46';c.fillRect(0,0,256,96);c.strokeStyle='#f4f0e0';c.lineWidth=4;c.strokeRect(4,4,248,88);c.fillStyle='#f4f0e0';c.font='bold 22px "Chakra Petch","Arial Narrow",sans-serif';c.textBaseline='middle';
    lines.slice(0,3).forEach((l,i)=>c.fillText(l.a+'  '+name(l.t),16,22+i*27,226));
    const y=heightAt(at[0],at[1]),m=new THREE.Mesh(board,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide})),s=new THREE.Mesh(post,pm);s.position.set(at[0],y+.85,at[1]);m.position.set(at[0],y+2,at[1]+.1);g.add(s,m)}
  g.userData.at=done;worldScene.add(g);return g;
}

/* ---------- each frame ---------- */
const hyOn=()=>!!(S&&W&&W.routes&&W.sidewalk&&!room&&!CT.on&&!UN.on&&!B&&!BW&&!sgBusy&&!TG.busy&&mode!=='title'&&mode!=='battle');
// Pitch about the car's local axle. A bridge edge may have water below
// either bumper. Use the deck at the vehicle centre for those samples.
function hyAlign(c){
  const {x,z,hx,hz}=c;
  c.y=heightAt(x,z);
  const sample=k=>hyAt(x+k*hx,z+k*hz)?heightAt(x+k*hx,z+k*hz):c.y;
  const slope=clamp((sample(1)-sample(-1))*.5,-.32,.32);
  c.g.position.set(x,c.y+.02,z);
  c.g.rotation.set(-Math.atan(slope),Math.atan2(hx,hz),0,'YXZ');
}
function hyTick(now,dt){
  if(!hyOn()){if(HY.shown){HY.shown=0;for(const c of HY.cars)hyDrop(c);if(HY.signs)HY.signs.visible=false}return}
  if(HY.w!==W){for(const c of HY.cars){hyDrop(c);worldScene.remove(c.g);if(c.man)worldScene.remove(c.man)}HY.cars=[];if(HY.signs)worldScene.remove(HY.signs);HY.signs=null;HY.v=HY.v||new THREE.Vector3();hyBuild(W);for(let k=0;k<HY.max;k++)HY.cars.push(hyCar(k));HY.signs=hySigns();return}
  const t0=performance.now(),t=now/1000,go=(mode==='world'||mode==='talk')?Math.min(.05,dt):0,folk=nearBy().npcs,night=nightness()>.5,px=P.fx+.5,pz=P.fy+.5;
  HY.shown=1;HY.signs.visible=true;HY.spawnT-=go;
  if(HY.spawnT<=0&&go){HY.spawnT=.35;const c=hyPick(HY.cars.filter(c=>!c.live));if(c)hySpawn(c)}
  for(const c of HY.cars){
    if(!c.live)continue;
    if(Math.hypot(c.x-px,c.z-pz)>68){hyDrop(c);continue}
    if(go){
      if(c.state==='go')hyDrive(c,go,folk);
      else if(c.state==='turn'){const a=c.from,b=c.to,clear=Math.hypot(px-c.x,pz-c.z)>2.4;if(clear||c.t>.99)c.t=Math.min(1,c.t+go/1.6);
          const u=c.t*c.t*(3-2*c.t),x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,th=Math.atan2(a[2],a[3])+PI*u;if(hyAt(x,z)){c.x=x;c.z=z}c.hx=Math.sin(th);c.hz=Math.cos(th);if(c.t>=1){c.hx=b[2];c.hz=b[3];c.state='go'}}
      else hyParked(c,go,t);
    }
    if(!c.live)continue;
    hyAlign(c);
    c.g.visible=true;c.lights.visible=night&&c.state==='go';
    /* one quiet pass as it goes by */
    const d=Math.hypot(c.x-px,c.z-pz);if(d<5&&c.v>3&&!c.passed){c.passed=1;if(!WV.on)snd('motor')}else if(d>9)c.passed=0;
  }
  HY.ms+=performance.now()-t0;HY.frames++;
}
{const o=drawWorld;drawWorld=(now,dt)=>{o(now,dt);hyTick(now,dt)}}

/* ---------- you and the cars ---------- */
function hyBox(c,x,z){const dx=x-c.x,dz=z-c.z;return Math.abs(dx*c.hx+dz*c.hz)<1.3&&Math.abs(dx*c.hz-dz*c.hx)<.72}
const hyCarAt=(x,z)=>HY.shown?HY.cars.find(c=>c.live&&hyBox(c,x,z)):null;
/* a car is in the way, once. Push twice and you squeeze past: you can never be shut in */
{const o=tryStep;tryStep=function(d,no){
  if(!room&&!WV.on&&P.t>=1){const c=hyCarAt(S.x+DIRS[d][0]+.5,S.y+DIRS[d][1]+.5);
    if(c&&!hyBox(c,S.x+.5,S.y+.5)){const n=performance.now();if(!(c===HY.bump&&n-HY.bumpT<1500&&n-HY.bumpT>200)){if(c!==HY.bump||n-HY.bumpT>=1500){HY.bump=c;HY.bumpT=n}S.dir=d;return false}}}
  return o(d,no)}}
{const o=whWall;whWall=function(x,z){if(WV.on){const c=hyCarAt(x,z);if(c&&!hyBox(c,WV.gx,WV.gz))return true}return o(x,z)}}

/* ---------- talking ---------- */
function hyNear(){
  if(!HY.shown||room||WV.on||!isFree())return null;const x=S.x+.5,z=S.y+.5;
  for(const c of HY.cars){if(!c.live||c.state==='go'||c.state==='turn')continue;
    if(c.man&&c.man.visible){if(Math.hypot(c.man.position.x-x,c.man.position.z-z)<1.6)return c}
    else{const dx=x-c.x,dz=z-c.z;if(Math.abs(dx*c.hx+dz*c.hz)<1.8&&Math.abs(dx*c.hz-dz*c.hx)<2)return c}}
  return null;
}
async function hyChat(c){
  const who='Driver',look=LOOKS[c.look],town=W.towns.find(t=>t.id===c.gate.town),out=c.man&&c.man.visible;
  if(c.state==='park')c.t=Math.max(c.t,1.5);c.talking=1;P.path=[];after=null;keys.clear();hold=null;
  if(c.talked==null)c.talked=Math.random()*HY_TALK.length|0;
  const dest=W.towns.find(t=>t.id===c.gate.from),lift=c.lift&&dest&&S.visited&&S.visited[dest.id];
  try{
    await say(who,HY_TALK[c.talked].map(s=>s.replace('{t}',town.n)),look);
    if(lift){const k=await say(who,[hyPick(HY_LIFT).replace('{t}',dest.n)],look,[`Ride to ${dest.n}`,'No thanks']);
      if(k===0){c.lift=0;c.talking=0;mode='world';HY.lifts=(HY.lifts||0)+1;travel(dest);return}}
  }finally{c.talking=0;if(mode==='talk'&&$('talk').hidden)mode='world'}
}
{const o=interact;interact=function(){
  if(isFree()&&P.t>=1&&!room){const c=hyNear();if(c&&!npcAt(S.x+DIRS[S.dir][0],S.y+DIRS[S.dir][1]))return hyChat(c)}
  return o()}}
{const o=actButton;actButton=function(){o();if(P.t>=1&&hyNear()){const A=$('act');if(A){A.hidden=false;if(A.textContent!=='Talk')A.textContent='Talk'}}}}
