/* Redline: a town that lives for one race, and the first time you meet Cassius Vane.
   The town is stamped on to a finished island, beside a road that was already there, so no old save moves. */
const RL_ID='p',RL_NAMES=['Redline','Redline Halt','Upper Redline'];
LOOKS.vane={shirt:'#16161c',skin:'#d9b8a2',hair:'#d8d8e2',hat:null,pants:'#1c1c26',bag:'#7a1220',p:{age:.36,w:.1,hair:'slick',scar:1,smirk:7,tilt:5,iris:'#c02030'}};
LOOKS.rl_pell={shirt:'#e8a52a',skin:'#8d5a3a',hair:'#e8e4da',hat:'#c8322c',pants:'#3a3a48',bag:'#e8a52a',p:{age:.62,fem:1,hair:'bob',hat:'cap',scar:0,smirk:-4}};
LOOKS.rl_juno={shirt:'#3f7f8c',skin:'#e6b48c',hair:'#d2552e',hat:null,pants:'#4a4038',bag:'#d8a13a',long:1,p:{age:.28,fem:1,hair:'tied',scar:3,smirk:-2}};
LOOKS.rl_iris={shirt:'#6a4f8c',skin:'#f0cdb2',hair:'#20202c',hat:'#3c3148',pants:'#2c2838',bag:'#a88a4a',long:1,p:{age:.4,fem:1,hair:'bob',hat:'brim',scar:0,smirk:3}};
LOOKS.rl_bo={shirt:'#2f8f4e',skin:'#6b4229',hair:'#1c1612',hat:'#2f8f4e',pants:'#22382a',bag:'#e8e4da',p:{age:.34,w:.8,hat:'beanie',scar:0}};
LOOKS.rl_tam={shirt:'#d8487c',skin:'#eec09a',hair:'#f0d060',hat:null,pants:'#3a2a48',bag:'#d8487c',long:1,p:{age:.22,fem:1,hair:'long',scar:0,smirk:6}};
const VANE='Cassius Vane',PELL='Marshal Pell',JUNO='Juno Brack',rlTown=()=>W.towns.find(t=>t.id===RL_ID);
BUILD.garage={n:'Redline Garage',w:5,h:3};

/* ---------- the town ---------- */
function rlStamp(w){
  if(w.towns.some(t=>t.id===RL_ID))return;const r=makeRng(w.seed+'|redline'),I=w.I,HWx=16,HHy=9;
  const clearOf=(x,y)=>{for(const t of w.towns)if(Math.abs(t.x-x)<t.hw+HWx+12&&Math.abs(t.y-y)<t.hh+HHy+12)return false;for(const m of w.marks)if(Math.abs(m.cx-x)<(m.w||8)/2+HWx+7&&Math.abs(m.cy-y)<(m.h||8)/2+HHy+8)return false;if(Math.abs(w.league.x-x)<46&&y>w.league.yN-14&&y<w.league.yB+26)return false;for(const n of w.nests)if(Math.abs(n.x-x)<HWx+5&&Math.abs(n.y-y)<HHy+5)return false;for(const d of w.decor)if(d.x<x+HWx+4&&d.x+d.w>x-HWx-4&&d.y<y+HHy+4&&d.y+d.h>y-HHy-4)return false;return true};
  let best=null,bs=-1e9;for(let k=0;k<w.roads.length;k+=5){const i=w.roads[k],x=i%WW,y=(i/WW)|0;if(x<HWx+12||y<HHy+14||x>WW-HWx-12||y>WH-HHy-14)continue;const lv=w.lvAt(x,y);if(lv<13||lv>27||!clearOf(x,y))continue;
    let bad=0,lo=99,hi=-99;for(let b=-HHy-2;b<=HHy+2&&bad<1;b+=2)for(let a=-HWx-2;a<=HWx+2;a+=2){const j=I(x+a,y+b),g=w.ground[j],h=w.hgt[(y+b)*(WW+1)+x+a];if(g===G.WATER||g===G.BRIDGE||w.lava[j]){bad++;break}lo=Math.min(lo,h);hi=Math.max(hi,h)}if(bad)continue;
    const s=-Math.abs(lv-19)*.6-(hi-lo)*2.2+r()*1.5;if(s>bs){bs=s;best={x,y,lv}}}
  if(!best)return;const{x:X,y:Y,lv}=best,t={id:RL_ID,n:RL_NAMES[0],x:X,y:Y,hw:HWx,hh:HHy,theme:'redline',biome:w.biome(X,Y),lv,b:[],d:[],h:0,story:1};
  /* level it, with a soft edge */
  const HW=WW+1;let s=0,n=0;for(let b=-HHy;b<=HHy;b+=2)for(let a=-HWx;a<=HWx;a+=2){s+=w.hgt[(Y+b)*HW+X+a];n++}t.h=Math.round(s/n*10)/10;
  for(let b=-HHy-8;b<=HHy+9;b++)for(let a=-HWx-8;a<=HWx+9;a++){const q=Math.max(Math.abs(a-.5)-HWx-1,Math.abs(b-.5)-HHy-1,0),k=clamp01(1-q/7),c=(Y+b)*HW+X+a;if(w.ground[I(X+a,Y+b)]===G.WATER)continue;w.hgt[c]+=(t.h-w.hgt[c])*k*k*(3-2*k)}
  const inT=(x,y,p=0)=>Math.abs(x-X)<=HWx+p&&Math.abs(y-Y)<=HHy+p,tg=BIOMES[t.biome].g;
  for(let y=Y-HHy-1;y<=Y+HHy+1;y++)for(let x=X-HWx-1;x<=X+HWx+1;x++){const i=I(x,y);w.obj[i]=0;w.tall[i]=0;w.solid[i]=0;w.deck[i]=.06;if(inT(x,y)&&w.ground[i]!==G.PATH)w.ground[i]=tg;if(w.dist[i]<0)w.dist[i]=w.dist[I(X,Y)]}
  w.npcs=w.npcs.filter(q=>!inT(q.x,q.y,2)||(w.solid[I(q.x,q.y)]=0));w.items=w.items.filter(q=>!inT(q.x,q.y,1));w.signs=w.signs.filter(q=>!inT(q.x,q.y,1));
  /* one wide street, a paved paddock in front of the garage */
  const pave=(x0,y0,x1,y1,g)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)w.ground[I(X+x,Y+y)]=g};pave(-HWx,-1,HWx,2,G.PAVE);pave(-6,-4,6,-1,G.PAVE);
  const mine=[['garage',-2,-7,'garage'],['rest',-14,-5],['shop',9,-5],['house',-13,5],['house',-7,5],['house',5,5],['house',11,5]].map(([k,dx,dy,role])=>{const d=BUILD[k],b={k,town:RL_ID,x:X+dx,y:Y+dy,w:d.w,h:d.h,id:RL_ID+k+dx+'_'+dy,theme:'redline',role};b.dx=b.x+Math.floor((d.w-1)/2);b.dy=b.y+d.h-1;for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){w.solid[I(x,y)]=1;w.dist[I(x,y)]=-1}if(dy<0)for(let y=b.dy+1;y<Y-1;y++)w.ground[I(b.dx,y)]=G.PATH;else{for(let y=Y+3;y<=b.dy+1;y++)w.ground[I(b.x-1,y)]=G.PATH;for(let x=b.x-1;x<=b.dx;x++)w.ground[I(x,b.dy+1)]=G.PATH}return b});
  w.buildings.push(...mine);w.towns.push(t);
  for(let a=-HWx;a<=HWx;a++)for(const b of[-HHy,HHy]){const x=X+a,y=Y+b,i=I(x,y);if(w.ground[i]===G.PATH||w.solid[i]||mine.some(q=>Math.abs(x-q.dx)<3&&Math.abs(y-q.dy)<3)||r()>.34)continue;w.obj[i]=1+r.int(0,1);w.solid[i]=1}
  const extra=new Map();for(const b of mine){const k=Math.floor(b.y/CS)*1000+Math.floor(b.x/CS);extra.set(k,[...(extra.get(k)||[]),b])}const cell=w.cell;w.cell=(cx,cy)=>{const q=cell(cx,cy),e=extra.get(cy*1000+cx);return e?{...q,buildings:q.buildings.concat(e)}:q};
  /* the people */
  const who=(id,x,y,dir,nm,look,o)=>{const i=I(X+x,Y+y);w.npcs.push({id:'rl_'+id,x:X+x,y:Y+y,dir,n:nm,look,town:RL_ID,lines:['...'],...o});w.solid[i]=1};
  who('pell',1,-3,0,PELL,'rl_pell',{act:()=>rlPell()});who('juno',-4,-3,2,JUNO,'rl_juno',{act:()=>rlJuno()});who('iris',8,1,1,'Iris Kettle','rl_iris',{act:()=>rlIris()});
  who('bo',-9,1,2,'Bo Marsh','rl_bo',{lines:['I brake for corners. That is the whole secret. Nobody ever writes it down.'],more:[['My Pudgeon rides behind me and leans the wrong way on purpose. We have won twice.'],['If you hear the engine cough, that is me. I do it to relax.']]});
  who('tam',5,-2,1,'Tamsin Hale','rl_tam',{lines:['You are standing in my racing line. You are standing in it NOW, while we talk.'],more:[['I have painted a smile on the back of my bike. It is the only part of me you will see.']]});
  who('kid',-6,3,3,'Small Fan',1,{small:1,lines:['Marshal Pell went round the whole track on ONE jet. She was seven. I am seven. I am running out of time.']});
  who('old',13,2,1,'Retired Mechanic',4,{lines:['They used to have wheels. You would not believe the amount of wheel.'],more:[['The Rally takes the old canyon road. Then the tunnel. Then, if you are unlucky, the canyon.']]});
}
/* what stands about: bikes on their stands, tyres that nobody needs any more, and the start arch */
let rlSet=null;const rlGeo={};
function rlArch(){if(rlGeo.arch)return rlGeo.arch;const g=new Geo();g.at(0,0,0);for(const s of[-1,1]){g.limb([s*3.1,0,0],[s*3.1,3.3,0],.17,.14,'metal',[.24,.25,.3],{n:6});g.box(s*3.1-.3,0,-.3,s*3.1+.3,.3,.3,'metal',[.5,.14,.14],{back:1})}g.box(-3.4,2.75,-.12,3.4,3.55,.12,'white',[.78,.12,.12],{back:1});for(let i=0;i<14;i++)for(let j=0;j<2;j++)g.quad([-3.3+i*.47,2.82+j*.33,.14],[-2.83+i*.47,2.82+j*.33,.14],[-2.83+i*.47,3.15+j*.33,.14],[-3.3+i*.47,3.15+j*.33,.14],'white',(i+j)%2?[.96,.95,.9]:[.08,.08,.1],{n:[0,.3,.95]});return rlGeo.arch=g.build()}
function rlDress(){
  if(rlSet){worldScene.remove(rlSet);rlSet=null}const t=W&&rlTown();if(!t)return;const g=rlSet=new THREE.Group(),put=(geo,x,y,ry=0,k=1,solid=1)=>{const m=new THREE.Mesh(geo,plainMat);m.position.set(t.x+x+.5,heightAt(t.x+x+.5,t.y+y+.5),t.y+y+.5);m.rotation.y=ry;m.scale.setScalar(k);g.add(m);if(solid)W.solid[W.I(t.x+x,t.y+y)]=1};
  put(rlArch(),0,.6,PI/2*0,1,0);for(const s of[-3,3])W.solid[W.I(t.x+s,t.y)]=1;[[-5,-4,.5,'you'],[4,-4,-.5,'bo'],[5,-4,-.35,'tam'],[6,-4,-.2,'pell']].forEach(([x,y,r,k])=>put(bikeGeo(k),x,y,r,.82));
  if(!rlGeo.tyre){const q=new Geo();q.at(0,0,0);for(let i=0;i<3;i++)for(const[a,b]of[[-.24,0],[.24,.06]])q.limb([a,i*.2,b],[a,i*.2+.18,b],.25,.25,'metal',i%2?[.72,.16,.14]:[.14,.14,.16],{n:8,cap:1});rlGeo.tyre=q.build()}
  for(const[x,y]of[[-12,-2],[-11,-2],[12,3],[8,3],[-3,3],[3,3]])put(rlGeo.tyre,x,y);worldScene.add(g);
}

/* ---------- a jet motorcycle, dressed for a rally. It points along +z ---------- */
const LIVERY={you:[[.92,.93,.95],[.1,.34,.8],[.95,.55,.1]],bo:[[.12,.42,.24],[.94,.92,.84],[.9,.7,.1]],tam:[[.9,.24,.5],[1,.94,.4],[.2,.14,.3]],pell:[[.94,.68,.12],[.78,.12,.12],[.95,.95,.92]],vane:[[.07,.07,.09],[.62,.04,.08],[.3,.3,.34]]};
function bikeGeo(k){
  if(rlGeo['b'+k])return rlGeo['b'+k];const[A,B,C]=LIVERY[k],g=new Geo(),v=k==='vane',DKK=[.12,.12,.14];g.at(0,.18,0);
  /* belly, seat and tail */
  g.limb([0,.36,-.75],[0,.4,.55],.2,.24,'metal',DKK,{n:8,cap:1});g.fan([[-.2,.62,-.85],[.2,.62,-.85],[.17,.6,.1],[-.17,.6,.1]],'fabric',[.1,.1,.12],{n:[0,1,0]});
  for(const s of[-1,1]){
    g.quad([s*.27,.3,-.8],[s*.3,.3,.62],[s*.22,.72,.5],[s*.2,.66,-.9],'white',A,{n:[s*.95,.3,0]});g.quad([s*.305,.38,-.3],[s*.315,.38,.5],[s*.26,.56,.46],[s*.25,.56,-.42],'white',B,{n:[s*.95,.3,0]});g.quad([s*.31,.46,-.02],[s*.315,.46,.34],[s*.285,.56,.34],[s*.28,.56,-.02],'white',[.97,.96,.92],{n:[s*.95,.3,0]});
    g.limb([s*.32,.3,-.55],[s*.34,.32,-1.2],.13,.17,'metal',[.42,.42,.48],{n:8});g.limb([s*.34,.32,-1.2],[s*.34,.32,-1.19],.15,.01,'white',v?[1.2,.16,.2]:[.5,1.1,1.5],{n:8,s:-1});
    g.limb([s*.1,.72,.52],[s*.4,.86,.36],.03,.03,'metal',DKK,{n:5});g.limb([s*.12,.5,.7],[s*.12,.2,1.02],.045,.045,'metal',[.5,.5,.55],{n:5});
    g.quad([s*.2,-.06,-1.28],[s*.42,-.06,-1.28],[s*.42,.22,-1.2],[s*.2,.22,-1.2],'fabric',C,{n:[0,.2,-.95]})}
  /* two flat turbines where the wheels used to be */
  for(const z of[.98,-.82]){g.limb([0,.02,z],[0,.18,z],.34,.38,'metal',[.2,.2,.24],{n:12});g.limb([0,.18,z],[0,.185,z],.36,.05,'metal',[.45,.45,.5],{n:12});g.limb([0,.015,z],[0,.02,z],.3,.02,'white',v?[1.1,.12,.16]:[.4,.95,1.4],{n:12,s:-1})}
  /* nose, screen, and the row of lamps every rally machine must have */
  g.limb([0,.5,.5],[0,.44,1.2],.27,.1,'white',A,{n:8,cap:1});g.fan([[-.17,.7,.62],[.17,.7,.62],[.12,.98,.4],[-.12,.98,.4]],'metal',[.3,.42,.5],{n:[0,.6,.8]});g.box(-.3,.6,.86,.3,.66,.92,'metal',DKK,{back:1});for(let i=0;i<4;i++)g.ellipsoid(-.225+i*.15,.69,.93,.072,.072,.05,'white',v?[1.3,.2,.2]:[1.3,1.25,.95],{seg:7,ring:4,s:-1});
  g.quad([-.13,.5,1.1],[.13,.5,1.1],[.13,.7,1.0],[-.13,.7,1.0],'white',v?[.5,.03,.06]:[.96,.95,.9],{n:[0,.4,.9]});
  /* the wing */
  for(const s of[-1,1])g.limb([s*.18,.6,-.85],[s*.2,.98,-1.02],.03,.03,'metal',DKK,{n:4});g.box(-.46,.97,-1.2,.46,1.02,-.88,'white',B,{back:1});for(const s of[-1,1])g.box(s*.46-.02,.86,-1.24,s*.46+.02,1.12,-.84,'white',C,{back:1});
  if(v)for(let i=0;i<5;i++)for(const s of[-1,1])g.limb([s*.24,.6,-.7+i*.26],[s*.42,.86,-.86+i*.26],.045,0,'plate',[.5,.5,.54],{n:4});
  return rlGeo['b'+k]=g.build();
}
/* a bike with somebody on it, and somebody behind them */
function rlRider(scene,k,look,mon,seed=5){
  const g=new THREE.Group(),tip=new THREE.Group(),b=new THREE.Mesh(bikeGeo(k),plainMat);tip.add(b);g.add(tip,shadowMesh(1.5));scene.add(g);const a={g,tip,k,lat:0,y:0,vy:0,lean:0,mon:null};
  if(look){a.m=personModel(look,seed);a.m.position.set(0,.36,-.12);tip.add(a.m)}if(mon){a.mon=monModel(mon);const s=.72/Math.max(.8,a.mon.userData.top);a.mon.scale.setScalar(clamp(s*1.25,.3,.85));a.mon.position.set(0,.8,-.62);tip.add(a.mon)}return a;
}
function rlPose(a,t){
  if(a.m){a.m.userData.tick(t,0,true);const R=a.m.userData.rig;for(const m of[...R.legA,...R.legB]){m.rotation.x=-1.25;m.rotation.z=(m.position.x<0?-1:1)*.32;for(const c of m.children)if(c.children.length||c.position.y<-.05){c.rotation.x=1.2;break}}for(const m of[R.armR,R.armL])if(m){m.rotation.x=-1.12}a.m.rotation.x=.22}
  if(a.mon)a.mon.userData.tick(t,0,true);
}
const rlFree=a=>{if(a.mon)freeModel(a.mon)};

/* ---------- the race itself ---------- */
/* a course is a list of [length in m, bend, climb, country] */
const COURSES={
  rally:[[160,0,0,'badlands'],[180,.5,0],[120,-.7,.25],[140,0,-.2],[200,-.45,0,'amber'],[120,.95,0],[160,0,.3],[180,-.8,-.25],[140,.6,0,'canopy'],[160,-1,0],[140,0,.25],[200,.7,-.3],[160,-.5,0],[260,0,0,'badlands']],
  chase:[[140,0,0,'badlands'],[180,-.6,-.15],[160,.8,0],[220,-.4,.2,'tunnel'],[200,.7,0,'tunnel'],[160,0,.3,'storm'],[200,-.9,0],[180,.6,-.2],[220,-.3,0],[200,.9,.2,'bone'],[200,-.7,0],[220,.4,-.2],[240,-.8,0,'storm'],[260,.5,0],[300,-.6,.2],[300,.7,-.2],[400,0,0]]};
const SEG=4,ROADW=5.2;let rl=null;
const rlMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'attribute vec3 color;varying vec3 vC;varying float d;void main(){vC=color;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'precision highp float;varying vec3 vC;varying float d;uniform vec3 fc;uniform vec2 fr;void main(){gl_FragColor=vec4(mix(vC,fc,clamp((d-fr.x)/(fr.y-fr.x),0.,1.)),1.);}',uniforms:{fc:{value:new THREE.Vector3()},fr:{value:new THREE.Vector2(60,240)}}});
/* a course unrolled: bend and height for every four metres */
function rlTrack(k){const bend=[],hy=[],land=[];let y=0,b='badlands',cb=0,cs=0;for(const[l,c,h,q]of COURSES[k]){if(q)b=q;const n=Math.round(l/SEG);for(let i=0;i<n;i++){const u=Math.sin((i+.5)/n*PI);cb=c*u;cs+=(h-cs)*.12;y+=cs*SEG*.52;bend.push(cb);hy.push(y);land.push(b)}}return{bend,hy,land,n:bend.length,len:bend.length*SEG,k}}
const rlSay=(s,big)=>{if(!rl)return;const e=el('b'+(big?'.big':''),s);rl.H.words.replaceChildren(e)};
const rlNote=(s,ms=1700)=>{if(!rl)return;rl.H.note.textContent=s;rl.H.note.classList.remove('go');void rl.H.note.offsetWidth;rl.H.note.classList.add('go')};
function rlSound(){
  if(!AC||S.mute)return null;try{const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),n=AC.createBufferSource(),nb=AC.createBuffer(1,22050,22050),nd=nb.getChannelData(0),ng=AC.createGain();for(let i=0;i<22050;i++)nd[i]=Math.random()*2-1;n.buffer=nb;n.loop=true;o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=700;g.gain.value=0;ng.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(aOut());n.connect(ng).connect(aOut());o.start();o2.start();n.start();
    return{set(v,b){const t=AC.currentTime,h=52+v*3.3+b*26;o.frequency.setTargetAtTime(h,t,.05);o2.frequency.setTargetAtTime(h*.502,t,.05);f.frequency.setTargetAtTime(380+v*30+b*900,t,.06);g.gain.setTargetAtTime(.045+v*.0004,t,.08);ng.gain.setTargetAtTime(v*.0006+b*.02,t,.08)},stop(){const t=AC.currentTime;g.gain.setTargetAtTime(0,t,.12);ng.gain.setTargetAtTime(0,t,.12);setTimeout(()=>{for(const q of[o,o2,n])try{q.stop()}catch(e){}},900)}}}catch(e){return null}
}
/* resolves {won, place, time} */
function rlRace(kind,o={}){return new Promise(res=>{
  const T=rlTrack(kind),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1.7,.1,420),auto=S.timing==='auto',easy=S.timing==='relaxed',chase=kind==='chase',N=74;
  const geo=new THREE.BufferGeometry(),Q=8,pos=new Float32Array(N*Q*18),col=new Float32Array(N*Q*18);for(const[k,a]of[['position',pos],['color',col]]){const b=new THREE.BufferAttribute(a,3);b.usage=THREE.DynamicDrawUsage;geo.setAttribute(k,b)}const road=new THREE.Mesh(geo,rlMat);road.frustumCulled=false;scene.add(road);
  const sky=new THREE.Group(),skies={};for(const b of new Set(T.land))if(b!=='tunnel'){const d=skies[b]=dome(b);d.scale.set(18,14,18);d.renderOrder=-9;d.visible=false;sky.add(d)}scene.add(sky);const glow2=new Glow(420),smoke=new Glow(180,softMat);scene.add(glow2.mesh,smoke.mesh);SPK.attach(scene);arena.glow.list=[];scene.add(arena.glow.mesh);
  const lead=S.party[0],you=o.you?rrCar(scene,o.you,o.yc,HERO,5):rlRider(scene,'you',HERO,lead),R=[];
  if(chase){const v=rlRider(scene,'vane',LOOKS.vane,null,3);R.push({...v,s:46,lat:0,v:40,vane:1,next:4,hurt:0})}
  else if(o.rival)R.push({...rrCar(scene,o.rival,1,LOOKS.rr_gaz,3),s:9,lat:-2.4,v:0,skill:o.skill||.95,ph:1});
  else[['bo','rl_bo',9],['tam','rl_tam',18],['pell','rl_pell',27]].forEach(([k,l,s],i)=>R.push({...rlRider(scene,k,LOOKS[l],spawn(SP[[9,26,41][i]],12,makeRng('rl'+k)),i+1),s,lat:[-2.6,2.4,-.4][i],v:0,skill:[.955,.98,1][i],ph:i*2}));
  const pool=[];for(let i=0;i<46;i++){const m=new THREE.Mesh(rlGeo.arch||rlArch(),plainMat);m.visible=false;scene.add(m);pool.push({m,k:-1})}
  /* things on the road */
  const things=[],r=makeRng('rl'+kind),mesh=k=>{const m=new THREE.Mesh(k==='pad'?rlPad():k==='mine'?rlMine():hurdle(k).geometry,plainMat);if(k==='log')m.rotation.y=PI/2;scene.add(m);return m};
  for(let s=150;s<T.len-130;s+=r.range(34,58)){const pad=r()<.34;things.push({s,lat:r.range(-3.6,3.6),k:pad?'pad':chase&&r()<.4?'crate':r.pick(['log','crate']),w:pad?1.2:.95})}for(const t of things){if(o.you&&t.k==='crate'){t.m=new THREE.Mesh(whGeo(whOf(r.pick(['pet','zwirn','fiasco','shifty'])),r.int(0,2)),plainMat);t.m.rotation.y=PI;scene.add(t.m);t.mv=15+r()*6;t.w=1.05}else t.m=mesh(t.k);t.m.visible=false}
  const jump=chase?924:0;for(const t of things)if(jump&&t.s>jump-40&&t.s<jump+90){t.gone=1;t.no=1}
  const words=el('div.rwords'),note=el('div.rnote'),pos_=el('b.rpos'),spd=el('b.rspd'),bar=el('i'),prog=el('i'),H={words,note,pos:pos_,spd,bar,prog,box:el('div',{id:'rally'},el('div.rtop',pos_,el('div.rprog',prog)),note,words,el('div.rbot',spd,el('div.rboost',bar,el('small','Boost: Space'))),el('p.rhint',chase?'Left and Right to steer. Hold Space to boost, and hit him.':'Left and Right to steer. Hold Space to boost. Pads and near misses fill the bar.'))};document.body.append(H.box);
  $('hud').hidden=true;$('act').hidden=true;mode='talk';const K={l:0,r:0,b:0,d:0},set=(e,v)=>{const k=e.key;let hit=1;if(k==='ArrowLeft'||k==='a'||k==='A')K.l=v;else if(k==='ArrowRight'||k==='d'||k==='D')K.r=v;else if(k===' '||k==='ArrowUp'||k==='w'||k==='W')K.b=v;else if(k==='ArrowDown'||k==='s'||k==='S')K.d=v;else hit=0;if(hit){e.preventDefault();e.stopImmediatePropagation()}},kd=e=>set(e,1),ku=e=>set(e,0),bl=()=>{K.l=K.r=K.b=K.d=0};addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);addEventListener('blur',bl);
  rl={spk:o.you?rrSpeed(o.you):1,cars:o.you?1:0,T,scene,cam,geo,pos,col,N,Q,sky,skies,glow:glow2,smoke,you,R,pool,things,H,K,kind,chase,auto,easy,jump,s:0,v:0,t:-3,clock:0,boost:.45,hp:3,shake:0,stop:0,slow:1,hits:0,state:'grid',noteAt:-1,cut:null,snd:rlSound(),mood:null,cx:new Float32Array(N+4),cy:new Float32Array(N+4),lead,
    end(v){if(rl.done)return;rl.done=1;removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('blur',bl);if(rl.snd)rl.snd.stop();const L=rl;setTimeout(()=>{L.H.box.remove();for(const a of[you,...R])rlFree(a);geo.dispose();glow2.g.dispose();smoke.g.dispose();for(const b in skies)skies[b].geometry.dispose();rl=null;res(v)},v.wait??900)}};
  music(chase?'chase':'rally');rlSay('3',1);snd('tap');
})}
const rlPad=()=>{if(rlGeo.pad)return rlGeo.pad;const g=new Geo();g.at(0,0,0);for(let i=0;i<3;i++)g.fan([[-1.1,.05,.9-i*.8],[0,.05,.3-i*.8],[1.1,.05,.9-i*.8],[1.1,.05,.55-i*.8],[0,.05,-.05-i*.8],[-1.1,.05,.55-i*.8]],'white',i%2?[1.3,.7,.1]:[1.4,1.1,.3],{n:[0,1,0],s:-1});return rlGeo.pad=g.build()};
const rlMine=()=>{if(rlGeo.mine)return rlGeo.mine;const g=new Geo();g.at(0,0,0);g.ellipsoid(0,.34,0,.42,.3,.42,'metal',[.14,.13,.16],{seg:9,ring:5});for(let i=0;i<8;i++){const a=i/8*6.283;g.limb([Math.sin(a)*.34,.36,Math.cos(a)*.34],[Math.sin(a)*.66,.46,Math.cos(a)*.66],.07,0,'plate',[.6,.6,.64],{n:4})}g.ellipsoid(0,.64,0,.13,.1,.13,'white',[1.5,.15,.15],{seg:6,ring:4,s:-1});return rlGeo.mine=g.build()};
/* where a point on the course is, seen from the rider */
function rlAt(s,lat){const L=rl,f=(s-L.s)/SEG+2,i=clamp(Math.floor(f),0,L.N),u=clamp(f-i,0,1),x=L.cx[i]+(L.cx[i+1]-L.cx[i])*u,y=L.cy[i]+(L.cy[i+1]-L.cy[i])*u;return[x+lat,y,-(s-L.s)]}
const RCOL={badlands:[[.86,.5,.3],[.8,.45,.27]],amber:[[.86,.6,.24],[.8,.54,.2]],canopy:[[.24,.5,.26],[.21,.45,.23]],tunnel:[[.13,.12,.16],[.1,.1,.13]],storm:[[.38,.4,.52],[.34,.36,.48]],bone:[[.78,.74,.62],[.72,.68,.56]]},RAIR={badlands:[[1,.8,.56],[.8,.6,.4]],amber:[[1,.84,.58],[.8,.62,.36]],canopy:[[.62,.86,.7],[.6,.6,.42]],tunnel:[[.05,.04,.07],[.3,.22,.24]],storm:[[.3,.32,.46],[.36,.38,.5]],bone:[[.86,.8,.72],[.66,.6,.5]]};
const RPROP={badlands:'badlands',amber:'amber',canopy:'canopy',storm:'storm',bone:'bone'};
function rlProp(k){if(rlGeo[k])return rlGeo[k];const[a,b]=k.split('_'),g=new Geo();g.at(0,0,0,1);if(a==='arrowL'||a==='arrowR'){const s=a==='arrowL'?-1:1;for(const x of[-.9,.9])g.limb([x,0,0],[x,1.1,0],.06,.06,'metal',[.3,.3,.34],{n:4});g.box(-1.3,.7,-.05,1.3,1.6,.05,'white',[.95,.93,.86],{back:1});for(let i=-1;i<2;i++)g.fan([[i*.8-s*.3,.8,.07],[i*.8+s*.1,1.15,.07],[i*.8-s*.3,1.5,.07],[i*.8,1.5,.07],[i*.8+s*.4,1.15,.07],[i*.8,.8,.07]],'white',[.85,.1,.1],{n:[0,.3,.95]})}
  else if(a==='crowd'){const c=[[.85,.3,.3],[.3,.5,.85],[.9,.75,.3],[.4,.7,.45],[.8,.5,.75]];for(let i=0;i<7;i++){const x=-2+i*.66,z=(i%2)*.4;g.limb([x,0,z],[x,.75,z],.17,.2,'fur',c[i%5],{n:6,cap:1});g.ellipsoid(x,1,z,.19,.2,.18,'fur',[.86,.66,.5],{seg:6,ring:4});g.limb([x-.18,.7,z],[x-.34,1.2,z],.05,.05,'fur',c[i%5],{n:4});g.limb([x+.18,.7,z],[x+.34,1.2,z],.05,.05,'fur',c[i%5],{n:4})}}
  else if(a==='rib'){for(const s of[-1,1])g.limb([s*7.6,0,0],[s*6.6,4.4,0],.4,.34,'rock',[.3,.28,.34],{n:5});g.limb([-6.7,4.3,0],[6.7,4.3,0],.36,.36,'rock',[.26,.24,.3],{n:5});for(const s of[-1,1])g.ellipsoid(s*4.4,4,0,.24,.12,.3,'white',[1.5,.9,.4],{seg:6,ring:3,s:-1})}
  else propTree(g,a,+b);return rlGeo[k]=g.build()}
function rlHurt(why){const L=rl;if(L.inv>0||L.state!=='run')return;L.inv=1.1;L.v*=.45;L.boost=Math.max(0,L.boost-.15);L.shake=.5;L.stop=.07;snd('smash');const p=rlAt(L.s+1,L.you.lat);SPK.hit({x:p[0],y:p[1]+.7,z:p[2]},why==='mine'?'Fire':'Earth',why==='mine'?1.2:.7);if(L.lead)cry(L.lead,'hurt',{vol:.6});rlSay(r1(['OOF','HOLD ON','MIND THE LOG']))}
function rlStep(dt){
  const L=rl,T=L.T,Y=L.you,K=L.K;if(L.stop>0){L.stop-=dt;return}dt*=L.slow;L.slow+=(1-L.slow)*Math.min(1,dt*2.2);L.clock+=dt;
  if(L.state==='grid'){const a=Math.ceil(-L.t);L.t+=dt;const b=Math.ceil(-L.t);if(b!==a&&b>0){rlSay(''+b,1);snd('tap')}if(L.t>=0){L.state='run';rlSay('GO!',1);snd('power');L.v=14;for(const q of L.R)q.v=q.vane?42:15}return}
  L.t+=dt;L.inv=Math.max(0,(L.inv||0)-dt);const seg=clamp(Math.floor(L.s/SEG),0,T.n-1),bend=T.bend[seg],run=L.state==='run';let st=K.r-K.l,bo=K.b,br=K.d;
  if(L.auto&&run){let want=0;const V=L.R[0];if(L.chase&&V.s-L.s<60)want=V.lat;for(const t of L.things)if(!t.gone&&t.s>L.s+2&&t.s<L.s+38&&(t.k!=='pad')&&Math.abs(t.lat-Y.lat)<(L.cars?3.2:2)){const m=L.cars?3.7:2.8;want=t.lat>0?t.lat-m:t.lat+m;break}else if(t.k==='pad'&&!t.gone&&t.s>L.s&&t.s<L.s+34&&want===0)want=t.lat;st=clamp((want-Y.lat)*1.4+bend*.9,-1,1);bo=L.boost>(L.chase?.35:.5)||L.abo&&L.boost>.04;L.abo=bo}
  const boost=run&&bo&&L.boost>.02;if(boost&&!L.was){snd('jet');L.shake=Math.max(L.shake,.12)}L.was=boost;L.boost=clamp01(L.boost+(boost?-.3:.035)*dt);
  const off=Math.abs(Y.lat)>ROADW,top=(boost?61:44)*L.spk*(off?.6:1)*(br?.4:1),acc=L.v<top?(boost?30:15):(L.v-top>12?26:14);L.v+=clamp(top-L.v,-acc*dt,acc*dt);if(L.state==='over')L.v*=Math.pow(.35,dt);
  Y.steer=(Y.steer||0)+(st-(Y.steer||0))*Math.min(1,dt*9);if(!Y.air)Y.lat+=(Y.steer*11.5*Math.min(1,L.v/26)-bend*L.v*L.v*.0031*(L.easy?.6:1))*dt;Y.lat=clamp(Y.lat,-8.4,8.4);if(off&&Math.random()<dt*20){L.shake=Math.max(L.shake,.09)}
  const s0=L.s;L.s+=L.v*dt;if(L.cars)for(const t of L.things)if(t.mv&&run&&!t.gone){t.s+=t.mv*dt;t.mv+=(18-t.mv)*Math.min(1,dt*.6)}
  /* the broken bridge */
  if(L.jump&&s0<L.jump&&L.s>=L.jump){Y.air=1;Y.vy=9.5;L.slow=.28;L.cut={k:'jump',t:0};snd('launch');L.boost=clamp01(L.boost+.4);if(L.lead)cry(L.lead,'hurt',{vol:.8});rlSay('...');for(const q of L.R){q.air=1;q.vy=10.5}}
  for(const a of[Y,...L.R])if(a.air){a.vy-=15*dt;a.y+=a.vy*dt;if(a.y<=0){a.y=0;a.air=0;if(a===Y){snd('thud');L.shake=.45;L.cut=null;rlSay('HA!',1);rlDust(8)}}}
  if(L.cut)L.cut.t+=dt/Math.max(.2,L.slow);
  /* what is on the road */
  for(const t of L.things){if(t.gone||t.s<s0-1||t.s>L.s+1.4)continue;const d=Math.abs(t.lat-Y.lat);if(t.k==='pad'){if(d<1.7&&!Y.air){t.gone=1;L.v=Math.max(L.v,58);L.boost=clamp01(L.boost+.32);L.shake=.16;snd('zip')}}else if(d<t.w+.35+(L.cars?.35:0)&&!Y.air){if(t.mv){t.s=L.s+5;t.mv=50;t.near=1;t.lat=clamp(t.lat+(t.lat>=Y.lat?1:-1)*3.4,-6.4,6.4)}else{t.gone=1;t.m.visible=false}rlHurt(t.k)}else if(d<t.w+1.35&&!t.near){t.near=1;L.boost=clamp01(L.boost+.14);snd('miss');rlSay('CLOSE')}}
  /* the others */
  for(const q of L.R){
    if(q.vane){rlVane(q,dt,boost);continue}
    const gap=q.s-L.s,want=(50*q.skill+Math.sin(L.clock*.6+q.ph)*3)*(gap>45?.86:gap>18?.94:gap<-60?1.22:gap<-25?1.12:1);q.v+=clamp(want-q.v,-14*dt,13*dt);q.s+=q.v*dt;let to=Math.sin(q.s*.011+q.ph*2)*2.9;for(const t of L.things)if(t.k!=='pad'&&!t.gone&&t.s>q.s&&t.s<q.s+26&&Math.abs(t.lat-to)<1.9)to=t.lat>0?t.lat-2.6:t.lat+2.6;q.steer=clamp(to-q.lat,-1,1);q.lat+=q.steer*5.5*dt;
    if(Math.abs(q.s-L.s)<2.3&&Math.abs(q.lat-Y.lat)<1.15){const p=Y.lat>=q.lat?1:-1;Y.lat+=p*5*dt*3;q.lat-=p*5*dt*3;if(!(L.bump>0)){L.bump=.5;snd('block');L.shake=.2;const e=rlAt(L.s+.5,(Y.lat+q.lat)/2);SPK.put('star',{x:e[0],y:e[1]+.7,z:e[2]},.9,'gold')}}}
  L.bump=Math.max(0,(L.bump||0)-dt);
  /* the one behind you calls the corners */
  const nx=Math.floor((L.s+78)/SEG);if(run&&nx>L.noteAt&&nx<T.n){const b=T.bend[Math.min(T.n-1,nx+6)],k=Math.abs(b)<.18?0:Math.sign(b)*(Math.abs(b)>.7?2:1);if(k&&k!==L.lastN){rlNote(`${k>0?'Right':'Left'} ${Math.abs(k)>1?'3, tightens':'5'}`);if(L.lead&&Math.random()<.6)cry(L.lead,'call',{vol:.35})}L.lastN=k;L.noteAt=nx+3}
  if(run&&!L.chase&&L.s>=T.len-60){L.state='over';const place=1+L.R.filter(q=>q.s>L.s).length;rlSay(['1st!','2nd','3rd','4th'][place-1],1);snd('win2');L.end({won:place===1,place,time:L.t,wait:1900})}
  if(run&&L.chase&&L.s>=T.len-150){L.s-=(T.len-1300);for(const q of L.R)q.s-=(T.len-1300);for(const t of L.things)if(t.mine){t.gone=1;L.scene.remove(t.m)}else if(!t.no)t.gone=0;L.jump=0;L.noteAt=-1}
  const F=L.H;F.pos.textContent=L.chase?'Hit him: '+L.hits+' of 3':['1st','2nd','3rd','4th'][L.R.filter(q=>q.s>L.s).length];F.spd.textContent=Math.round(L.v*5.2)+' km/h';F.bar.style.width=Math.round(L.boost*100)+'%';F.box.classList.toggle('boosting',!!boost);F.prog.style.width=(L.chase?clamp01(1-(L.R[0].s-L.s)/150)*100:L.s/(T.len-60)*100)+'%';
  if(L.snd)L.snd.set(L.v,boost?1:0);
}
function rlDust(n){const L=rl,p=rlAt(L.s-1,L.you.lat);for(let i=0;i<n;i++)L.smoke.add({x:p[0]+(Math.random()-.5)*1.2,y:p[1]+.15,z:p[2]+Math.random(),vx:(Math.random()-.5)*2,vy:.6+Math.random(),vz:6,life:.5,size:.7,grow:2,cell:'smoke',col:mixc(RCOL[L.T.land[clamp(Math.floor(L.s/SEG),0,L.T.n-1)]][0],WHITE,.35),a:.6})}
/* Vane does not race. He plays with you, and he gets angrier each time you reach him */
function rlVane(q,dt,boost){
  const L=rl,gap=q.s-L.s,Y=L.you;if(L.state!=='run'){q.s+=q.v*dt;return}
  const wait=L.hits>1&&L.jump&&L.s<L.jump+30,flee=q.flee>0||wait&&gap<30;q.flee=Math.max(0,(q.flee||0)-dt);const want=flee?66:gap<9?47:gap<26?45:gap<60?42.5:gap<110?38:30;q.v+=clamp(want-q.v,-22*dt,26*dt);q.s+=q.v*dt;const to=Math.sin(q.s*.017+q.hurt*2)*(2.4+q.hurt*.5);q.steer=clamp(to-q.lat,-1,1);q.lat+=q.steer*(4.2+q.hurt)*dt;
  q.next-=dt;if(q.next<=0&&gap>12&&gap<95&&!q.air){q.next=(L.easy?3.2:2.3)-q.hurt*.4+Math.random();const m=new THREE.Mesh(rlMine(),plainMat);L.scene.add(m);L.things.push({s:q.s-2,lat:q.lat,k:'mine',m,w:.95,mine:1});snd('tap')}
  if(gap<4.4&&gap>-3&&Math.abs(q.lat-Y.lat)<1.9&&!(q.flee>0)&&!wait&&!Y.air){
    if(boost){L.hits++;q.hurt=L.hits;q.flee=1.5;q.v=64;L.v*=.7;L.stop=.13;L.slow=.35;L.shake=.7;const e=rlAt(q.s-1,(q.lat+Y.lat)/2),at={x:e[0],y:e[1]+.8,z:e[2]};snd('smash');snd('boom');SPK.hit(at,'Melee',1.3);SPK.put('ring',at,2.2,'gold');L.cut={k:'ram',t:0,max:.62};rlSay(['CRACK!','AGAIN!','GOT HIM!'][L.hits-1],1);
      if(L.hits===1)setTimeout(()=>rl===L&&rlNote('"Oh, you are fun."'),900);if(L.hits===2)setTimeout(()=>rl===L&&rlNote('"Get it OFF me!"'),900);
      if(L.hits>=3){L.state='over';L.slow=.16;L.end({won:true,wait:1700})}}
    else{L.v=Math.min(L.v,q.v-3);if(!(L.bump>0)){L.bump=.6;snd('block');rlSay('BOOST!')}}}
  if(gap>190||L.t>150){L.state='over';rlSay('GONE',1);snd('lose');L.end({won:false,wait:1500})}
}
function drawRally(now,dt){
  const L=rl,T=L.T;dt=Math.min(.05,dt);if(!L.done||L.state==='over')rlStep(dt);if(rl!==L)return;const Y=L.you,t=now/1000,N=L.N,base=clamp(L.s/SEG,0,T.n-1),b0=Math.floor(base),fr=base-b0,at=i=>clamp(i,0,T.n-1);U.uTime.value=t;U.uDread.value=0;
  /* bend the road away from the rider */
  const y0=T.hy[at(b0)]+(T.hy[at(b0+1)]-T.hy[at(b0)])*fr;let x=0,dx=-T.bend[at(b0)]*fr*.3;for(let i=2;i<=N+3;i++){L.cx[i]=x;L.cy[i]=T.hy[at(b0+i-2)]+(T.hy[at(b0+i-1)]-T.hy[at(b0+i-2)])*fr-y0;x+=dx;dx+=T.bend[at(b0+i-2)]*.3}L.cx[1]=0;L.cx[0]=0;L.cy[1]=T.hy[at(b0-1)]-y0;L.cy[0]=T.hy[at(b0-2)]-y0;
  const P=L.pos,C=L.col;let v=0;const quad=(i,xa,xb,h,c)=>{const z0=-(i-2)*SEG,z1=z0-SEG-.05,a=L.cx[i],b=L.cx[i+1],p=L.cy[i]+h,q=L.cy[i+1]+h;for(const[X_,Y_,Z_]of[[a+xa,p,z0],[a+xb,p,z0],[b+xb,q,z1],[a+xa,p,z0],[b+xb,q,z1],[b+xa,q,z1]]){P[v]=X_;P[v+1]=Y_;P[v+2]=Z_;C[v]=c[0];C[v+1]=c[1];C[v+2]=c[2];v+=3}};
  const gapS=L.jump?L.jump/SEG:-99;for(let i=0;i<N;i++){const s=b0+i-2,k=((s%4)+4)%4<2,l=T.land[at(s)],g=RCOL[l],hole=s>gapS+.5&&s<gapS+9;if(hole){quad(i,-70,70,-14,[.12,.1,.16]);continue}quad(i,-70,-ROADW-.8,-.05,g[k?0:1]);quad(i,ROADW+.8,70,-.05,g[k?0:1]);const curb=(s&1)?[.9,.88,.82]:[.78,.12,.1];quad(i,-ROADW-.8,-ROADW,0,curb);quad(i,ROADW,ROADW+.8,0,curb);const rd=l==='tunnel'?(k?.17:.155):k?.36:.335;quad(i,-ROADW,ROADW,0,[rd,rd*.98,rd*1.04]);if(k)quad(i,-.12,.12,.02,[.86,.84,.76]);if(s===Math.round((T.len-60)/SEG)&&!L.chase)for(let j=0;j<1;j++)quad(i,-ROADW,ROADW,.03,[.95,.95,.92])}
  L.geo.setDrawRange(0,v/3);L.geo.attributes.position.needsUpdate=L.geo.attributes.color.needsUpdate=true;
  /* the air */
  const A=RAIR[T.land[at(b0+6)]],M=L.mood||(L.mood=[A[0].slice(),A[1].slice()]);for(let k=0;k<2;k++)for(let j=0;j<3;j++)M[k][j]+=(A[k][j]-M[k][j])*Math.min(1,dt*2.2);const tun=T.land[at(b0+2)]==='tunnel';mood.fog=M[0];mood.top=M[0].map((q,i)=>q*[.5,.6,.95][i]);mood.amb=M[1].map(q=>q*.95);mood.sun=M[1].map(q=>q*1.15);applyMood(70,tun?120:250);rlMat.uniforms.fc.value.set(...M[0]);rlMat.uniforms.fr.value.set(tun?18:60,tun?120:270);if(R3)R3.setClearColor(new THREE.Color(...M[0]),1);L.sky.visible=!tun;{const l=T.land[at(b0+6)];if(L.skies[l]&&L.skyNow!==l){L.skyNow=l;for(const b in L.skies)L.skies[b].visible=b===l}}L.sky.position.set(0,-6,0);L.hd=(L.hd||0)+T.bend[at(b0)]*L.v*dt*.006*(L.state==='run'?1:0);L.sky.rotation.y=L.hd;
  /* the roadside */
  const st=tun?8:9,k0=Math.ceil((L.s-6)/st);for(let n=0;n<L.pool.length;n++){const q=L.pool[n],k=k0+((n-k0)%L.pool.length+L.pool.length)%L.pool.length,s=k*st,i=at(Math.floor(s/SEG)),l=T.land[i],b=T.bend[i];if(s>L.s+N*SEG-12||L.jump&&s>L.jump-4&&s<L.jump+44){q.m.visible=false;continue}
    let kind,lat,sc=1.5;if(l==='tunnel'){kind='rib';lat=0;sc=1}else if(k%5===2&&Math.abs(b)>.45){kind=b>0?'arrowR':'arrowL';lat=b>0?-7.6:7.6;sc=1.3}else if(!L.chase&&(s<130||s>T.len-190||k%11===4)){kind='crowd';lat=(k&1?1:-1)*(8.2+h2(k,3,2));sc=1.1}else{kind=(RPROP[l]||'badlands')+'_'+(k*7%3);lat=(k&1?1:-1)*(8.6+h2(k,7,5)*17);sc=1.7+h2(k,9,4)*1.6}
    if(q.kind!==kind){q.kind=kind;q.m.geometry=rlProp(kind)}const p=rlAt(s,lat);q.m.visible=true;q.m.position.set(p[0],p[1]-.05,p[2]);q.m.scale.setScalar(sc);q.m.rotation.y=kind==='crowd'?(lat>0?-.9:.9):kind.startsWith('arrow')||kind==='rib'?0:k*2.4}
  for(const q of L.things){const d=q.s-L.s;if(q.gone||d<-8||d>N*SEG-14){q.m.visible=false;continue}const p=rlAt(q.s,q.lat);q.m.visible=true;q.m.position.set(p[0],p[1],p[2]);q.m.scale.setScalar(q.k==='pad'||q.k==='mine'?1.1:1.5);if(q.mine)q.m.rotation.y=t*3}
  /* everybody on a bike */
  const place=(a,s,lat)=>{const p=rlAt(s,lat),ahead=rlAt(s+3,lat),yaw=Math.atan2(ahead[0]-p[0],3);a.g.position.set(p[0],p[1],p[2]);a.g.rotation.y=PI-yaw;a.lean+=((a.steer||0)*.42-a.lean)*Math.min(1,dt*9);a.tip.position.y=.16+a.y+Math.sin(t*9+lat)*.03;a.tip.rotation.set(a.air?-clamp(a.vy*.035,-.4,.4):0,0,a.lean);rlPose(a,t);a.g.visible=s-L.s<N*SEG-20&&s-L.s>-9;const sh=a.g.children[1];sh.position.y=.03;sh.scale.setScalar(1/(1+a.y*.4))};
  place(Y,L.s,Y.lat);for(const q of L.R)place(q,q.s,q.lat);if(L.inv>0)Y.g.visible=Math.floor(t*18)%2===0||L.inv<.2;
  const jet=(a,s,lat,b,c)=>{if(!a.g.visible||isStill.matches)return;const p=rlAt(s-1.25,lat);for(const e of[-.34,.34])for(let i=0;i<(b?2:1);i++)L.glow.add({x:p[0]+e,y:p[1]+.62+a.y,z:p[2]+.1,vz:9+Math.random()*7,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.5,life:b?.2:.1,size:b?.62:.36,grow:-1.4,cell:'glow',col:b&&i?[1,.95,.8]:c})};
  jet(Y,L.s,Y.lat,L.was,[.35,.8,1.2]);for(const q of L.R)jet(q,q.s,q.lat,q.flee>0,q.vane?[1.2,.2,.2]:[1,.6,.2]);if(L.v>24&&!Y.air&&Math.random()<dt*22&&T.land[b0]!=='tunnel')rlDust(1);
  /* the camera: low behind, wider with speed; two cuts when it matters */
  const c=L.cam,sk=isStill.matches?0:L.shake,j=()=>(Math.random()-.5)*sk;L.shake=Math.max(0,L.shake-dt*1.3);L.camX=(L.camX??Y.lat)+(Y.lat*.82-(L.camX??Y.lat))*Math.min(1,dt*7);const fov=60+L.v*.32+(L.was?9:0);c.fov+=(fov-c.fov)*Math.min(1,dt*5);c.aspect=lowW/lowH;let roll=-(Y.steer||0)*.05;
  if(L.cut&&L.cut.k==='jump'){c.position.set(Y.lat+7.5,1.1+Y.y*.7,-6.5);c.lookAt(Y.lat,1.1+Y.y,.2);roll=.28;c.fov=46}
  else if(L.cut&&L.cut.k==='ram'&&L.cut.t<L.cut.max&&L.R[0].g.visible){const q=L.R[0].g.position;const mz=Math.max(q.z,-7)*.5;c.position.set((q.x+Y.lat)/2+6.4,q.y+1.1,mz+2.6);c.lookAt((q.x+Y.lat)/2,q.y+.95,mz);roll=-.24;c.fov=52+L.cut.t*14}
  else{if(L.cut&&L.cut.k==='ram')L.cut=null;const g=L.state==='grid'?clamp01(1+L.t/3):1,e=g*g*(3-2*g);c.position.set(L.camX+j()+4.4*(1-e),3.7*e+1*(1-e)+Y.y*.55+j()*.7,6.4*e+2.4*(1-e));const p=rlAt(L.s+30,0);L.lk=(L.lk||0)+(p[0]*.5-(L.lk||0))*Math.min(1,dt*4);c.lookAt(L.camX*.75+L.lk,1.1+p[1]*.42+Y.y*.5,-12*e)}
  c.rotateZ(roll);c.updateProjectionMatrix();c.updateMatrixWorld();U.uFocus.value.set(lowW/2,lowH/2,24,14);L.glow.update(dt,c);L.smoke.update(dt,c);arena.glow.update(dt,c);SPK.tick(dt,c);draw(L.scene,c);
  X.clearRect(0,0,lowW,lowH);if(!isStill.matches&&L.v>46){X.strokeStyle='rgba(255,255,255,'+Math.min(.4,(L.v-44)*.022)+')';X.lineWidth=1;for(let i=0;i<13;i++){const a=h2(i,Math.floor(t*18),3)*6.283,r0=lowW*(.32+h2(i,Math.floor(t*18),5)*.2),r1=r0+lowW*.16;X.beginPath();X.moveTo(lowW/2+Math.cos(a)*r0,lowH*.48+Math.sin(a)*r0*.7);X.lineTo(lowW/2+Math.cos(a)*r1,lowH*.48+Math.sin(a)*r1*.7);X.stroke()}}
}

/* ---------- the finish line, and who is waiting past it ---------- */
async function vaneArrives(){
  const F={scene:new THREE.Scene(),cast:[],junk:[],heart:0,skip:'go'},bio='badlands',lead=S.party[0],nm=nameOf(lead);F.scene.add(battleFloor(bio),dome(bio));const arch=new THREE.Mesh(rlArch(),plainMat);arch.position.set(0,0,-2.6);F.scene.add(arch);
  const add=(k,l,m,s)=>{const a=rlRider(F.scene,k,l,m,s);a.pose=1;return a},you=add('you',HERO,lead,5),bo=add('bo',LOOKS.rl_bo,spawn(SP[9],12,makeRng('rlbo')),1),tam=add('tam',LOOKS.rl_tam,spawn(SP[26],12,makeRng('rltam')),2),van=add('vane',LOOKS.vane,null,3),pell=actorOf(F,personModel(LOOKS.rl_pell,4)),on=[you,bo,tam,van];
  const foot=actorOf(F,personModel(LOOKS.vane,3)),lm=actorOf(F,monModel(lead),2),k=clamp(1.2/lm.m.userData.top,.7,1.3),lt=lm.m.userData.top*k,set=(a,x,z,yaw,y=0)=>{a.g.visible=true;a.g.position.set(x,0,z);a.g.rotation.y=yaw;a.tip.position.y=.16+y},hide=()=>{for(const a of on)a.g.visible=false;for(const a of F.cast)a.g.visible=false},grid=()=>{hide();set(you,0,.4,0);set(bo,-2.1,-.5,.12);set(tam,2.1,-.4,-.12)};
  let dark=0;F.light=(s,u)=>{dark+=((s.dk||0)-dark)*.2;const m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*dark);filmMood(m([1,.8,.56],[.16,.05,.09]),m([.58,.48,.52],[.2,.15,.24]),m([.76,.58,.36],[.8,.24,.2]),7,26);U.uDread.value=.35*dark;for(const a of on)if(a.g.visible)rlPose(a,performance.now()/1000)};F.set=()=>{};
  F.shots=[
    {d:5,go:()=>{grid();stand(pell,0,2.9,PI);pell.free=1;pell.m.userData.rig.play('cheer',1400);snd('win2')},p:[3.4,1,4.8],p2:[2.4,1.1,4],q:[0,1.1,.2],f:40,say:'Marshal Pell: "That is a time! That is a TIME! Somebody write it down!"'},
    {d:3,go:()=>{grid();musicStop()},p:[1.1,1.35,3],p2:[.85,1.38,2.5],q:[0,1.35,.2],f:36,dk:.35,r:6,say:'The radio stops.'},
    {d:2,black:1,snd:'growl'},
    {d:3,go:()=>{hide();set(van,0,-7,0);snd('dash')},each:(F,u)=>{van.g.position.z=-9+u*8.2;van.tip.position.y=.16+Math.sin(Math.min(1,u*1.05)*PI)*2.4;van.tip.rotation.x=-.4+u*.6},p:[1.9,.22,3.4],q:[0,1.6,-1],q2:[0,1.1,0],f:52,r:-19,dk:1,snd:'stab',shake:.06},
    {d:1.5,go:()=>{hide();van.tip.rotation.x=0;set(van,0,0,0);snd('smash')},p:[1.4,.4,2.1],p2:[1.3,.42,1.9],q:[0,.9,.2],f:50,r:16,dk:1,shake:.2},
    {d:4,go:()=>{hide();stand(foot,0,0,.15)},each:()=>foot.m.userData.rig.wear('normal'),p:[.5,1.0,1.75],p2:[.38,1.06,1.35],q:[0,1.1,0],f:34,r:-11,r2:-15,dk:1,say:'"Lovely race. I would clap, but my hands are not up to much these days."'},
    {d:4,go:()=>{grid();for(const a of[bo,tam])if(a.mon)a.mon.visible=true;stand(foot,-1.1,1.6,PI);snd('snap')},each:(F,u)=>{for(const[a,w]of[[bo,.35],[tam,.6]])if(a.mon&&u>w&&a.mon.visible){a.mon.visible=false;snd('snap');}},p:[-3,2.3,4.6],p2:[-2.2,2.1,4.1],q:[0,.9,0],f:44,r:12,dk:1,say:'He walks down the grid, and one by one the back seats are empty.'},
    {d:4,go:()=>{hide();stand(foot,.75,0,-PI/2+.2);stand(lm,-.75,0,PI/2-.1,k)},p:[0,.8,3.1],p2:[0,.85,2.6],q:[0,lt*.6,0],f:38,r:-8,dk:1,mute:1,say:`He stops in front of ${nm}.`},
    {d:3,go:()=>{hide();stand(lm,0,0,.35,k)},p:[.3,lt*.8,1.9],p2:[.22,lt*.86,1.4],q:[0,lt*.8,0],f:34,r:14,dk:1,say:`${nm} does not growl.`},
    {d:4,go:()=>{hide();stand(foot,0,0,-.2);foot.free=0},p:[-.5,1.0,1.6],p2:[-.36,1.06,1.2],q:[0,1.1,0],f:32,r:-20,dk:1,say:'"No. Not that one." He says it very quietly. He says it to nobody.'},
    {id:'go',d:4,go:()=>{hide();set(van,0,-1,0);snd('power')},each:(F,u)=>{if(u>.35)van.g.position.z=-1+Math.pow((u-.35)/.65,2)*26},p:[1.5,.5,2.6],p2:[1.2,.6,3],q:[0,1,0],q2:[0,1,8],f:54,r:18,r2:6,dk:.8,snd:'dash',say:'Juno: "He has got all of them! He has got my engine! GO! GO, GO, GO!"'}];
  await rollFilm(F);for(const a of on)rlFree(a);
}
/* the third hit, and what is left of the road */
async function vaneFalls(){
  const F={scene:new THREE.Scene(),cast:[],junk:[],heart:0,skip:'go'},lead=S.party[0];F.scene.add(battleFloor('storm'),dome('storm'));const van=rlRider(F.scene,'vane',LOOKS.vane,null,3),wreck=rlRider(F.scene,'vane',null,null),foot=actorOf(F,personModel(LOOKS.vane,3)),me=actorOf(F,personModel(HERO,5)),lm=actorOf(F,monModel(lead),2),k=clamp(1.2/lm.m.userData.top,.7,1.3),hide=()=>{van.g.visible=wreck.g.visible=false;for(const a of F.cast)a.g.visible=false},broken=()=>{wreck.g.visible=true;wreck.g.position.set(-.9,0,-1.5);wreck.g.rotation.y=.8;wreck.tip.rotation.set(.2,0,1.15);wreck.tip.position.y=.3};
  F.set=()=>{};F.light=()=>{filmMood([.2,.2,.32],[.24,.22,.34],[.7,.5,.5],6,24);U.uDread.value=.3;if(van.g.visible)rlPose(van,performance.now()/1000);if(wreck.g.visible&&Math.random()<.4)F.sm.add({x:-.9,y:.7,z:-1.5,vy:1.4,vx:.3,life:.9,size:.4,grow:1.2,cell:'smoke',col:[.12,.11,.14],a:.7});F.sm.update(film.dt||0,film.cam)};F.sm=new Glow(120,softMat);F.scene.add(F.sm.mesh);
  F.shots=[
    {d:2.6,go:()=>{hide();van.g.visible=true;van.g.position.set(0,0,-6)},each:(F,u)=>{van.g.position.z=-6+u*7;van.tip.position.y=.2+Math.sin(u*PI)*2.6;van.tip.rotation.set(-u*5,0,u*2.4)},p:[3.6,.5,2.6],q:[0,1.6,-3],q2:[0,.8,.6],f:46,r:-22,snd:'stab',shake:.08},
    {d:.8,black:1,snd:'smash'},
    {d:4,go:()=>{hide();broken();stand(foot,.5,-.4,.1)},p:[1.6,.4,3.6],p2:[1.2,.5,3],q:[-.1,.9,-.6],f:42,r:12,say:'He gets up the way a coat gets up, when somebody lifts it by the collar.'},
    {d:3,go:()=>{hide();stand(foot,0,0,0)},p:[.3,1.0,1.6],p2:[.2,1.06,1.25],q:[0,1.1,0],f:34,r:-14,say:'"You always come after me. Every time. Do you know who that suits?"'},
    {id:'go',d:4,go:()=>{hide();broken();stand(foot,0,-1.4,0);stand(me,.55,2.5,PI);stand(lm,-.7,2.3,PI,k);snd('drone')},p:[.1,1.5,5],p2:[.1,1.35,4.3],q:[0,1,-1],f:44,r:-7,r2:-12,say:'He opens the bag. It is not the stolen ones that come out.'}];
  await rollFilm(F);rlFree(van);
}

/* ---------- the story, in order. S.rl: 1 raced, 2 he is off his bike, 3 beaten ---------- */
const rlTalk=(w,l,k,o)=>{mode='talk';return say(w,l,LOOKS[k],o)};
async function rlPell(){
  const st=S.rl||0,nm=S.party[0]?nameOf(S.party[0]):'';if(!S.party.length){await rlTalk(PELL,['You will want a monster on the back. Somebody has to read the road.'],'rl_pell');mode='world';return}
  if(st===2)return vaneFight();
  if(st>=3){const k=await rlTalk(PELL,[S.rlBest?`Your best is ${S.rlBest.toFixed(1)} seconds. I have written it on the wall in the good paint.`:'The track is yours whenever you like.'],'rl_pell',['Race','Not now']);mode='world';if(k===0)await rlTrial();return}
  if(st===1){const k=await rlTalk(PELL,['He is still out there on the canyon road, going round and round. He is WAITING for somebody.','Your bike is warm.'],'rl_pell',['After him','Not yet']);mode='world';if(k===0)await vaneChase();return}
  await rlTalk(PELL,['Welcome to Redline. We used to have a river. Now we have the Rally.','Jet bikes. No wheels, no brakes to speak of. You steer, and your monster sits behind and shouts out the corners.',`${nm} has the ears for it. Our fourth rider has the flu. I am looking at you in a meaningful way.`],'rl_pell');
  const k=await rlTalk(PELL,['Left and Right to steer. Space to boost. Go near things for luck, but not into them.'],'rl_pell',['Start the engines','Not yet']);mode='world';if(k!==0)return;
  const r=await rlRace('rally');S.rl=1;S.rlBest=S.rlBest?Math.min(S.rlBest,r.time):r.time;const c=[600,350,200,100][r.place-1];S.coins+=c;save(true);await vaneArrives();toast(`You came ${['first','second','third','last'][r.place-1]}. ${c} coins.`);await vaneChase();
}
async function rlTrial(){const r=await rlRace('rally'),b=S.rlBest,rec=!b||r.time<b;if(rec)S.rlBest=r.time;const c=[300,160,90,40][r.place-1]+(rec?200:0);S.coins+=c;music('auto');mode='world';$('hud').hidden=false;hud();save(true);toast(`${['First','Second','Third','Last'][r.place-1]} in ${r.time.toFixed(1)} seconds.${rec?' A new best!':''} ${c} coins.`,5200)}
async function vaneChase(){
  for(;;){snd('siren');const r=await rlRace('chase');if(r.won)break;music('auto');const k=await rlTalk(JUNO,['He is letting you catch up. I do not like that. He WANTS you behind him.','Get close, then hold Space. Hit him with the front of the bike. It is what the front is for.'],'rl_juno',['Again','Give me a minute']);if(k!==0){music('auto');mode='world';$('hud').hidden=false;hud();save(true);return}}
  S.rl=2;save(true);await vaneFalls();return vaneFight();
}
async function vaneFight(){
  const t=rlTown(),lv=Math.max(t?t.lv:18,Math.min(46,Math.max(...S.party.map(c=>c.lv))+1));
  for(;;){healAll();mode='talk';const team=themeTeam('vane1',['Dark','Cyber'],lv,1),r=await startBattle(S.party,team,{trainer:1,foeName:VANE,look:LOOKS.vane,biome:'storm',boss:1,smart:1,noScar:1});mode='talk';if(r.over==='win')break;const k=await rlTalk(VANE,['Stay down for a bit. Go on. It likes it when you stay down, it gets to look after you.'],'vane',['Get up','Stay down']);if(k!==0){healAll();music('auto');mode='world';$('hud').hidden=false;hud();save(true);toast('He is waiting on the canyon road. Marshal Pell can take you back.',5200);return}}
  healAll();S.rl=3;S.vane=1;S.coins+=900;S.bag.gring=(S.bag.gring||0)+3;S.bag.catalyst=(S.bag.catalyst||0)+2;save(true);const L=S.party[0],nm=nameOf(L);
  await rlTalk(VANE,['Good. That is good. It will be so pleased.','I had a house, you know. I had a dog. I was walking to the shop.'],'vane');await rlTalk('',[`He is not looking at you. He is looking at ${nm}.`,`${nm} is looking at the grass.`],'');await rlTalk(VANE,['...what was I saying? Was I being frightening?','You had better get on. You do not want to be late for me.'],'vane');
  if(typeof snd==='function')snd('zip');mode='talk';await say('',['There is a flash, and a smell of rain, and nobody.','The bag is on the ground. Every ring in it is warm. Every ring in it is somebody\'s.'],null);
  await rlTalk(PELL,['All of them? Every one?','He took a monster off every seat on that grid. He stood in front of yours for the longest time, and he left it. Why would he leave it?','Never mind. Never mind me. Have some money. The bike is yours whenever you want it.'],'rl_pell');
  music('auto');mode='world';$('hud').hidden=false;hud();save(true);toast('900 coins, 3 Gilded Rings and 2 Catalysts. Race again any time.',5200);if(L)addLove(L,30);
}
async function rlJuno(){
  const st=S.rl||0;await rlTalk(JUNO,st>=3?r1([['My engine came back with teeth marks in it. Small ones. From something sitting BEHIND the rider.','He was riding alone. We all saw that he was riding alone.'],['I have been over his wreck. No key in it. No fuel in it, either.','I would like to stop thinking about what it was running on.']]):st?['He took my Heartbeat. That is the engine. I built it from nothing, and it hums when I hum.','Get it back and I will name a gasket after you.']:r1([['Turbines where the wheels go, four lamps, one wing. The wing does nothing. The wing is for morale.'],['I paint a number on the front of each one. Yours is new. I did not ask what number. It just seemed like it was already there.']]),'rl_juno');mode='world';
}
/* her pictures are always a little early */
async function rlIris(){
  const st=S.rl||0,nm=S.party[0]?nameOf(S.party[0]):'your monster';S.got=S.got||{};
  if(st<1)await rlTalk('Iris Kettle',['I take photographs. They come out a day ahead. I have stopped complaining to the shop.',`This one is you, on the finish line, with a man in a black coat. I do not know him. He is crying.`,`And look, there is ${nm}, holding his hand. Is that not nice?`],'rl_iris');
  else if(st<3)await rlTalk('Iris Kettle',['I told you. Well, I showed you. People never look at the hands.'],'rl_iris');
  else{await rlTalk('Iris Kettle',['I have a new one. It has not finished developing.','It is only your bed, so far. There is somebody sitting on the end of it.','They are very small. They are holding a great many strings.'],'rl_iris')}
  mode='world';
}
/* word reaches you once you have seen a bit of the island */
function rlFlyer(){
  if(!S||S.got.rlFlyer||!isFree()||room||S.end||(ribN()<1&&Object.keys(S.visited).length<4)||S.party.length<1)return false;const t=rlTown();if(!t)return false;S.got.rlFlyer=1;if(S.visited[RL_ID])return false;P.path=[];keys.clear();hold=null;const dx=t.x-S.x,dy=t.y-S.y,way=['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(dy,dx)*4/PI)+8)%8];
  mode='talk';say('',['A flyer blows into your face and stays there.',`THE REDLINE RALLY. JET BIKES. ONE RIDER SHORT. The arrow at the bottom points ${way}. It is on your map now.`],null).then(()=>{mode='world';fogSee(t.x,t.y,5);save(true)});return true;
}
