/* The battlefield and the camera crew. Fighters stand far apart on a big chalked field; the camera cuts between
   a wide shot, low close-ups, tracking shots and the moment of impact, the way a televised match would. */

/* ---------- the field ---------- */
const turfTex={};
function turf(b){
  if(turfTex[b])return turfTex[b];const c=b==='cup'?[.86,.7,.44]:hex(BIOMES[b].col),r=makeRng('turf'+b),N=128,layer=(s,sx)=>{const w=Math.ceil(N/s/sx),h=Math.ceil(N/s),g=Array.from({length:w*h},()=>r());return(x,y)=>{const X=x/s/sx,Y=y/s,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,q=(a,b)=>g[((b%h)+h)%h*w+((a%w)+w)%w],e=t=>t*t*(3-2*t);return(q(i,j)*(1-e(u))+q(i+1,j)*e(u))*(1-e(v))+(q(i,j+1)*(1-e(u))+q(i+1,j+1)*e(u))*e(v)}},A=layer(32,1),B_=layer(8,2),C=layer(2,4);
  const t=texture(N,N,(d,W)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=.8+A(x,y)*.2+B_(x,y)*.13+C(x,y)*.12;put(d,W,x,y,[c[0]*v*.9+(A(x,y)-.5)*.07,c[1]*v*.86,c[2]*v*.8])}},true);t.magFilter=t.minFilter=THREE.LinearFilter;return turfTex[b]=t;
}
const FIELD={rx:6.6,rz:3.9};
function fieldOf(b,stadium,hall){
  const s=new THREE.Group(),r=makeRng('field'+b),flat=new Geo(),g=new Geo(),k=stadium?'cup':b,lift=(x,z)=>stadium?0:Math.pow(Math.max(0,Math.hypot(x*.8,z)-9),1.35)*.05*(1+Math.sin(x*.35+z*.2)*.6);
  flat.map=(c,u,v)=>[u,v];flat.at(0,0,0);const Q=2.2,R=stadium?6:13;
  for(let j=-R;j<R;j++)for(let i=-R;i<R;i++){const X=i*Q,Z=j*Q,p=(x,z)=>[x,lift(x,z)-(stadium?0:.0),z],f=.1,w=[p(X,Z+Q),p(X+Q,Z+Q),p(X+Q,Z),p(X,Z)],q=(x,z)=>mulc(hall?hall.c:WHITE,.95+h2(Math.round(x),Math.round(z),4)*.1),n=[0,1,0];flat.quad(...w,'x',[q(X,Z+Q),q(X+Q,Z+Q),q(X+Q,Z),q(X,Z)],{n,uv:[X*f,Z*f,(X+Q)*f,(Z+Q)*f]})}
  s.add(new THREE.Mesh(flat.build(),psMat(turf(k))));
  /* chalk: our own mark is a ring split by a diamond */
  g.at(0,0,0);const chalk=stadium||b!=='frost'?[1.02,1.02,.98]:[.42,.6,.86],Y=.018,strip=(pts,w,close)=>{const n=pts.length;for(let i=0;i<(close?n:n-1);i++){const a=pts[i],c=pts[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/L*w/2,nz=(c[0]-a[0])/L*w/2,ex=(c[0]-a[0])/L*w*.2,ez=(c[1]-a[1])/L*w*.2;g.quad([a[0]-nx-ex,Y,a[1]-nz-ez],[a[0]+nx-ex,Y,a[1]+nz-ez],[c[0]+nx+ex,Y,c[1]+nz+ez],[c[0]-nx+ex,Y,c[1]-nz+ez],'white',chalk,{n:[0,1,0]})}},oval=(a,b,n=44)=>Array.from({length:n},(_,i)=>[Math.sin(i/n*6.2832)*a,Math.cos(i/n*6.2832)*b]);
  strip(oval(FIELD.rx,FIELD.rz),.15,1);strip(oval(1.7,1.7,30),.13,1);strip([[0,1.7],[1.05,0],[0,-1.7],[-1.05,0]],.11,1);strip([[0,1.7],[0,FIELD.rz]],.12);strip([[0,-1.7],[0,-FIELD.rz]],.12);
  for(const q of[-1,1]){strip([[q*FIELD.rx,-1.2],[q*(FIELD.rx-1.1),-1.2],[q*(FIELD.rx-1.1),1.2],[q*FIELD.rx,1.2]],.1)}
  if(stadium){
    const N=28,p=(i,R,y)=>{const a=i/N*6.2832;return[Math.sin(a)*R*1.2,y,Math.cos(a)*R]};
    for(let i=0;i<N;i++){const A=(i+.5)/N*6.2832;if(Math.cos(A)>.42)continue;const n=[-Math.sin(A),.4,-Math.cos(A)];g.quad(p(i,8.4,0),p(i+1,8.4,0),p(i+1,8.4,1.1),p(i,8.4,1.1),hall?'white':i%2?'fabric':'pave',hall?i%2?hall.w:[1,.97,.92]:i%2?WHITE:[.9,.85,.98],{n});
      for(let j=0;j<7;j++){const a=8.5+j*1.05,y=1.1+j*.82;for(let q=0;q<2;q++){const l=(u,R,Y)=>p(i+u,R,Y);g.quad(l(q/2,a,y),l((q+1)/2,a,y),l((q+1)/2,a+1.05,y+.82),l(q/2,a+1.05,y+.82),'crowd',mulc(WHITE,1-j*.08),{s:-1})}}
      if(i%4===1){const L=p(i,15.6,7);g.limb([L[0],5.5,L[2]],[L[0],9.4,L[2]],.16,.12,'metal',[.5,.46,.66],{n:4});g.box(L[0]-.9,9.2,L[2]-.1,L[0]+.9,10.1,L[2]+.1,'white',[1.3,1.25,1],{s:-1,back:1})}}
    /* the home crowd brings a bit of home: trees from outside the gates, or gold pillars and a ring of light under the dome */
    if(hall)for(let i=0;i<9;i++){const a=1.55+i*.4,x=Math.sin(a)*9.4,z=Math.cos(a)*7.85;if(hall.b){g.at(x,0,z,1.1,i);propTree(g,hall.b,i%3)}else{g.at(x,0,z);g.limb([0,0,0],[0,5.4,0],.3,.24,'pave',[.98,.95,.9],{n:9});g.limb([0,5.4,0],[0,5.8,0],.24,.5,'gold',[1,.82,.36],{n:9,cap:1});g.ellipsoid(0,6.2,0,.4,.5,.4,'white',[1,.8,.4],{seg:8,ring:6,s:-1})}g.at(0,0,0)}
    if(hall&&!hall.b)for(let i=0;i<48;i++){const q=(j,R)=>{const a=j/48*6.2832;return[Math.sin(a)*R*1.2,11,Math.cos(a)*R]};g.quad(q(i,13),q(i+1,13),q(i+1,14),q(i,14),'white',i%4<2?[1.2,1,.6]:[1.2,.6,.7],{n:[0,-1,0],s:-1})}
  }else{
    const at=(a,R)=>[Math.sin(a)*R*1.12,Math.cos(a)*R],spot_=(a,R,k,f)=>{const[x,z]=at(a,R);g.at(x,lift(x,z)-.05,z,k,r()*6);f()};
    /* a rail fence round the right and back, a rock wall round the left */
    const wood=b==='gloom'?[.42,.32,.5]:b==='frost'?[.66,.52,.44]:b==='badlands'?[.72,.42,.26]:[.62,.34,.2];g.at(0,0,0);
    for(let i=0;i<17;i++){const a=1.35+i*.115,b2_=a+.115,[x,z]=at(a,9.6),[X,Z]=at(b2_,9.6),y=lift(x,z),Yy=lift(X,Z);g.box(x-.07,y,z-.07,x+.07,y+.78,z+.07,'bark',wood);for(const h of[.34,.62])g.limb([x,y+h,z],[X,Yy+h,Z],.05,.05,'bark',mulc(wood,1.12),{n:4})}
    const rock={meadow:[.62,.5,.32],marsh:[.4,.5,.42],badlands:[.86,.46,.28],storm:[.46,.48,.66],gloom:[.4,.32,.52],frost:[.78,.88,.98],amber:[.6,.42,.28],reef:[.9,.78,.66],canopy:[.36,.46,.34],glass:[.8,.84,.9],bone:[.86,.8,.68],ember:[.26,.2,.22]}[b],top=hex(BIOMES[b].col);
    for(let i=0;i<20;i++){const w=j=>{const a=3.42+j*.088,R=10.2+h2(j,3,5)*.7,[x,z]=at(a,R),[X,Z]=at(a,R+1.6),h=Math.min(1,Math.min(j,20-j)/4+.35)*(2.1+h2(j,7,2)*.9);return{f:[x,0,z],m:[x*1.015+h2(j,1,1)*.2,h*.55,z*1.015],t:[x*1.05,h,z*1.05],b:[X*1.1,h*1.02,Z*1.1]}},A=w(i),C=w(i+1),n=[-A.f[0],3,-A.f[2]].map(v=>v/12),sh=.82+(i%2)*.16;
      g.quad(A.f,C.f,C.m,A.m,'crag',mulc(rock,sh*.8),{n});g.quad(A.m,C.m,C.t,A.t,'crag',mulc(rock,sh),{n});g.quad(A.t,C.t,C.b,A.b,'grass',mulc(top,1.05),{n:[0,1,0]})}
    /* big trees frame each end, smaller ones run along the back */
    for(const[a,R,k,v]of[[1.28,11.2,2.5,0],[1.86,11.6,2.2,2],[4.42,12.6,2.7,0],[4.98,11.4,2.4,1],[2.34,13.4,2.1,0]])spot_(a,R,k,()=>propTree(g,b,v));
    for(let i=0;i<15;i++)spot_(1.5+i*.16+r()*.08,15.5+r()*4,1.7+r()*.9,()=>propTree(g,b,r.int(0,2)));
    for(let i=0;i<26;i++){const a=1.0+r()*4.3,R=7.9+r()*2.4;spot_(a,R,.9+r()*.5,()=>r()<.55?propGrass(g,b,i&3):r()<.4?propRock(g,b):propFlower(g))}
  }
  s.add(new THREE.Mesh(g.build(),psMat(atlas)));if(!stadium){const d=dome(b);d.scale.set(2.5,2.6,2.5);d.position.y=1.2;d.material.uniforms.map.value.magFilter=d.material.uniforms.map.value.minFilter=THREE.LinearFilter;d.material.uniforms.map.value.wrapT=THREE.ClampToEdgeWrapping;d.material.uniforms.map.value.needsUpdate=true;s.add(d)}
  return s;
}

/* ---------- the camera ---------- */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const cam={k:'wide',s:0,t0:0,from:null,mv:0,pos:V3(0,2,9),look:V3(0,1,0),fov:40,shift:0,dim:1,dimTo:1,tint:WHITE,blur:0};
/* where everyone stands: along the field on a wide screen, over the shoulder on a tall one */
const tallView=()=>lowW/lowH<.9;
const spot=s=>BW?{x:BW.f[s].x,y:0,z:BW.f[s].z}:tallView()?(s?{x:.85,y:0,z:-2.3}:{x:-.8,y:0,z:1.7}):(s?{x:3.9,y:0,z:-.35}:{x:-3.9,y:0,z:.35});
/* u points from this fighter to the other, n points to the camera's side of the line */
function axes(s){const a=spot(s),b=spot(1-s),l=Math.hypot(b.x-a.x,b.z-a.z)||.01,u=[(b.x-a.x)/l,(b.z-a.z)/l];let n=[-u[1],u[0]];if(n[1]<0)n=[-n[0],-n[1]];if(tallView()&&n[1]<.3)n=[.8,.6];return{a,b,l,u,n}}
const topOf=s=>arena.mon&&arena.mon[s]?arena.mon[s].top:1.2;
/* headroom under the nameplates for anyone tall */
const airOf=h=>clamp(h-1.35,0,2.2)*.24;
const SHOT={
  /* the whole field, low, drifting */
  wide:(s,t)=>{const G=clamp(Math.max(topOf(0),topOf(1))-1.7,0,2.2),tall=tallView(),free=1-cam.cmd*.8,w=Math.sin(t*.2)*.5;return tall?{p:[w*.5,2.7,7.9/Math.max(.55,free)**.5],l:[.02,.7,-.6],f:46}:{p:[w,1.75+G*.35,8.2/Math.max(.62,free)**.55*(1+G*.3)],l:[0,.95+G*.42,0],f:40}},
  /* low and close, face to face, creeping in */
  hero:(s,t)=>{const{a,u,n}=axes(s),h=topOf(s),aim=arena.orb&&arena.orb.s===s?(tallView()?.62:.2):0;cam.aim=(cam.aim||0)+(aim-(cam.aim||0))*.16;const g=cam.aim,k=(tallView()?1.32:1)*Math.max(.95,h/1.25)*(1.1-Math.min(.2,t*.07)),q=.25+Math.sin(t*.5)*.06;return{p:[a.x+u[0]*2.5*k+n[0]*(1.5+q)*k,.5+h*.22,a.z+u[1]*2.5*k+n[1]*(1.5+q)*k],l:[a.x+u[0]*g,h*.55+.05+airOf(h),a.z+u[1]*g],f:42}},
  /* muzzle side: attacker at one edge, room for the shot */
  gun:(s,t)=>{const{a,u,n}=axes(s),h=topOf(s),k=(tallView()?1.35:1)*Math.max(1,h/1.55);return{p:[a.x+u[0]*1.7+n[0]*3.9*k,.75,a.z+u[1]*1.7+n[1]*3.9*k],l:[a.x+u[0]*1.45,h*.6+.1+airOf(h),a.z+u[1]*1.45],f:46}},
  /* two fighters toe to toe at the target's mark */
  duel:(s,t)=>{const{a,u,n}=axes(s),tall=tallView(),G=clamp(Math.max(topOf(0),topOf(1))-1.7,0,2.2),k=(tall?1.55:1)*(1+G*.3),c=tall?.42:.62,w=Math.sin(t*.8)*.3;return{p:[a.x+u[0]*(c+.13+w)+n[0]*3.7*k,.9+G*.2,a.z+u[1]*(c+.13+w)+n[1]*3.7*k],l:[a.x+u[0]*c,.78+G*.36,a.z+u[1]*c],f:tall?48:44}},
  /* the hit: down on the grass, following the body */
  hit:(s,t)=>{const{a,u,n}=axes(s),P=arena.pose[s],h=topOf(s),k=(tallView()?1.4:1)*(1.12-Math.min(.34,t*.13))*(1+clamp(h-1.5,0,2.2)*.42),x=a.x+P.x*.8,z=a.z+P.z*.8;return{p:[x+u[0]*1.25*k+n[0]*3.7*k,.42+P.y*.12,z+u[1]*1.25*k+n[1]*3.7*k],l:[x-u[0]*.1,h*.55+P.y*.62+airOf(h),z-u[1]*.1],f:44}},
  /* braced for it: over your fighter's shoulder toward the enemy */
  brace:(s,t)=>{const{a,u,n}=axes(s),h=topOf(s),k=(tallView()?1.3:1)*Math.max(1,h/1.6);return{p:[a.x-u[0]*1.5*k+n[0]*2.7*k,1.05,a.z-u[1]*1.5*k+n[1]*2.7*k],l:[a.x+u[0]*1.0,h*.55+airOf(h),a.z+u[1]*1.0],f:48}},
  /* looking down on the fallen */
  high:(s,t)=>{const{a,u,n}=axes(s),P=arena.pose[s],k=(tallView()?1.3:1)*(1.08-Math.min(.16,t*.05));return{p:[a.x+P.x+u[0]*1.6*k+n[0]*2.3*k,3.7*k,a.z+P.z+u[1]*1.6*k+n[1]*2.3*k],l:[a.x+P.x,.25,a.z+P.z],f:40}},
  /* empty grass, waiting for someone to land on it */
  drop:(s,t)=>{const{a,u,n}=axes(s),h=topOf(s),k=(tallView()?1.35:1)*Math.max(.95,h/1.25);return{p:[a.x+u[0]*2.9*k+n[0]*1.2*k,.3,a.z+u[1]*2.9*k+n[1]*1.2*k],l:[a.x,h*.6+.12,a.z],f:46}},
  ring:(s,t)=>{const{a,u,n}=axes(s),k=(tallView()?1.35:1)*(1.06-Math.min(.2,(arena.lock||0)*.07)),w=Math.sin(t*.45)*.7;return{p:[a.x+u[0]*(2.0+w)*k+n[0]*2.9*k,1.25,a.z+u[1]*(2.0+w)*k+n[1]*2.9*k],l:[a.x,topOf(s)*.52,a.z],f:42}},
  crew:(s,t)=>{const c=crewSpot(s),{u,n}=axes(s);return{p:[c.x+u[0]*1.75+n[0]*1.15,.95,c.z+u[1]*1.75+n[1]*1.15],l:[c.x,.78,c.z],f:40}}
};
const crewSpot=s=>{const{a,u,n}=axes(s);return tallView()?{x:a.x-u[0]*1.0-n[0]*.75,z:a.z-u[1]*1.0-n[1]*.75}:{x:a.x-u[0]*1.75-n[0]*.95,z:a.z-u[1]*1.75-n[1]*.95}};
/* cut to a shot, or glide there over a few hundred milliseconds */
function cut(k,s=0,o={}){
  if(cam.k===k&&cam.s===s&&!o.again)return;const now=performance.now();cam.from=o.move&&!isStill.matches?{p:cam.pos.clone(),l:cam.look.clone(),f:cam.fov,s:cam.shift}:null;cam.mv=(o.move||0)*(S&&S.fast?.6:1);cam.k=k;cam.s=s;cam.t0=now;if(o.dim!==undefined)dim(o.dim,o.tint);
}
/* the lights: 1 is daylight, lower is darker, tint colors the dark */
function dim(v,tint=[.8,.86,1],snap){cam.dimTo=v;cam.tint=tint;if(snap)cam.dim=v}
/* a blow knocks the picture along with it: out on the contact frame, back on a stiff spring in about a fifth of a second */
const fkKick={x:0,y:0,z:0,vx:0,vy:0,vz:0};
function kickCam(u,a,up=0){if(isStill.matches)return;fkKick.x-=u[0]*a;fkKick.z-=u[1]*a;fkKick.y-=up*a;fkKick.vx=fkKick.vy=fkKick.vz=0}
function kickStep(dt,p,l){const q=fkKick;if(Math.abs(q.x)+Math.abs(q.y)+Math.abs(q.z)+Math.abs(q.vx)+Math.abs(q.vz)<.002){q.x=q.y=q.z=q.vx=q.vy=q.vz=0;return}p.x+=q.x;p.y+=q.y;p.z+=q.z;l.x+=q.x;l.y+=q.y;l.z+=q.z;for(let i=0;i<4;i++){const h=dt/4;for(const k of['x','y','z']){q['v'+k]+=(-520*q[k]-30*q['v'+k])*h;q[k]+=q['v'+k]*h}}}
function runCam(now,dt,C,asp){
  {const q=cam.k==='death'||cam.k==='hold';if(q!==cam.cine){cam.cine=q;$('battle').classList.toggle('cine',q)}}
  const t=(now-cam.t0)/1000,q=SHOT[cam.k](cam.s,isStill.matches?0:t);let p=V3(...q.p),l=V3(...q.l),f=q.f;
  if(cam.from){const e0=clamp01((now-cam.t0)/cam.mv),e=e0*e0*(3-2*e0);if(e0>=1)cam.from=null;else{p.lerpVectors(cam.from.p,p,e);p.y+=Math.sin(e*3.1416)*.25;l.lerpVectors(cam.from.l,l,e);f=cam.from.f+(f-cam.from.f)*e}}
  cam.pos.copy(p);cam.look.copy(l);cam.fov=f;kickStep(dt,p,l);const menuUp=cam.k==='wide'?cam.cmd:cam.k==='ring'||cam.beat?cam.cmd*.8:0;cam.shift+=(menuUp-cam.shift)*Math.min(1,dt*(cam.from?9:30));
  cam.dim+=(cam.dimTo-cam.dim)*Math.min(1,dt*9);const T=cam.tint,d=cam.dim;U.uDim.value.set(d+(1-d)*T[0]*d,d+(1-d)*T[1]*d,d+(1-d)*T[2]*d);
  C.aspect=asp;C.fov=f-7*arena.punch*arena.punch;C.near=.1;C.far=140;C.updateProjectionMatrix();C.projectionMatrix.elements[9]=-cam.shift;C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
  C.position.copy(p);if(arena.shake>.01){C.position.x+=(Math.random()-.5)*arena.shake;C.position.y+=(Math.random()-.5)*arena.shake;arena.shake*=Math.pow(.8,dt*60)}C.lookAt(l);C.updateMatrixWorld();
}

/* holding the key runs through the talking, and stops dead at a choice. The same held key never starts the next chat */
let holdAt=0,holdEat=false;
addEventListener('keydown',e=>{
  if(!e.repeat){holdEat=false;return}if(![' ','Enter','e','E'].includes(e.key)||typeof film!=='undefined'&&film&&!bdStageOn)return;const box=$('talk');
  if(!box.hidden&&talkNext){holdEat=true;const n=performance.now();if(n-holdAt>105){holdAt=n;talkNext()}}
  if(holdEat){e.preventDefault();e.stopImmediatePropagation()}
},true);
addEventListener('keyup',()=>{holdEat=false},true);
/* a small tick as the pointer reaches a button */
let hoverB=null;document.addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('button');if(b===hoverB)return;hoverB=b;if(b&&!b.disabled&&!b.classList.contains('big')&&AC&&AC.state==='running')snd('blip')});

/* ---------- big effects ---------- */
/* fire and smoke, tinted by the move's type */
function boom(m,type,k=1,o={}){
  SPK.hit(m,type,k,o);if(k<=.8)return;const c=tcol(type),dark=mixc(mulc(c,.42),[.34,.05,.42],.5),n=isStill.matches?2:5;
  for(let i=0;i<n;i++){const a=i/n*6.283,v=.7+Math.random();arena.smk.add({x:m.x+Math.cos(a)*.4*k,y:m.y+Math.sin(a)*.3*k,z:m.z-.1,vx:Math.cos(a)*v,vy:.3+Math.sin(a)*v*.6,life:.45+Math.random()*.25,size:.5*k,grow:1.3*k,cell:'smoke',col:mulc(dark,.8+Math.random()*.5),rot:Math.random()*6,a:.6})}
}
/* a low wall of dust along the ground */
function dustWall(x,z,k=1,s=0){
  if(isStill.matches)return;const{u}=axes(s),n=Math.round(13*k),col=arena.stadium?[.95,.86,.66]:arena.biome==='frost'?[.96,.98,1]:[.94,.94,.84];
  for(let i=0;i<n;i++){const d=(i/(n-1)-.5)*2;arena.smk.add({x:x+u[0]*d*1.1*k,y:.16+Math.random()*.12,z:z+u[1]*d*1.1*k+.25+Math.random()*.3,vx:u[0]*d*1.5,vz:u[1]*d*1.5,vy:.16+Math.random()*.3,life:.6+Math.random()*.45,size:.6*k,grow:.9,cell:'smoke',col:mulc(col,.88+Math.random()*.14),rot:Math.random()*6,a:.9})}
}
/* a jagged line of light drawn on the pixel overlay */
function zap(a,b,col,o={}){arena.zaps.push({a,b,col,l:o.life||.09,w:o.w||2,j:o.j||.35,n:o.n||9})}
function drawZaps(C,dt){
  arena.zaps=arena.zaps.filter(z=>(z.l-=dt)>0);for(const z of arena.zaps){const p=[];for(let i=0;i<=z.n;i++){const u=i/z.n,j=(i&&i<z.n?1:0)*z.j,q=project(C,z.a.x+(z.b.x-z.a.x)*u+(Math.random()-.5)*j,z.a.y+(z.b.y-z.a.y)*u+(Math.random()-.5)*j*1.6,z.a.z+(z.b.z-z.a.z)*u);if(q.w<1)p.push(q)}
    for(const[w,c]of[[z.w+1.4,z.col],[z.w,'#fffbd8']]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();p.forEach((q,i)=>i?X.lineTo(Math.round(q.x),Math.round(q.y)):X.moveTo(Math.round(q.x),Math.round(q.y)));X.stroke()}}
}
const css3=c=>`rgb(${c.map(v=>Math.round(clamp01(v)*255)).join()})`;
/* ghost trails: last frame hangs on for a moment during a dash */
const trail_=document.createElement('canvas'),TX=trail_.getContext('2d');
function ghost(dt){if(isStill.matches||!R3)return;if(cam.blur>0){cam.blur-=dt;if(trail_.width===lowW&&trail_.height===lowH&&cam.blurOn){X.globalAlpha=.42;X.drawImage(trail_,0,0);X.globalAlpha=1}if(trail_.width!==lowW||trail_.height!==lowH){trail_.width=lowW;trail_.height=lowH}TX.globalAlpha=cam.blurOn?.7:1;TX.drawImage(GLC,0,0,lowW,lowH);cam.blurOn=1}else cam.blurOn=0}
