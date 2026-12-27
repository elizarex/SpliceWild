'use strict';
/* Set dressing. Everything here is only for show: it never blocks a step and never touches the seed's random streams.
   scene.js calls dressTile for bare ground, bloom for flowers and dressHouse for buildings while a chunk is being built. */
const DR=(x,y,s)=>h2(x,y,s+40);
const dressPetal=(g,x,y,z,r,c,c2,n=5)=>{for(let i=0;i<n;i++){const a=i/n*6.283;g.ellipsoid(x+Math.sin(a)*r,y,z+Math.cos(a)*r,r*.7,r*.28,r*.7,'white',c,{seg:5,ring:3})}g.ellipsoid(x,y+r*.2,z,r*.5,r*.4,r*.5,'white',c2,{seg:5,ring:3})};
/* each land has its own idea of a flower */
const BLOOM={
  marsh(g){for(const[x,z,h]of[[-.2,.1,.8],[.1,-.1,1],[.24,.16,.7]]){g.limb([x,0,z],[x+.04,h,z],.018,.014,'leaf',[.3,.56,.34],{n:4});g.limb([x+.04,h-.22,z],[x+.04,h,z],.05,.05,'bark',[.5,.3,.18],{n:6,cap:1})}},
  storm(g){for(const[x,z,h]of[[-.16,.08,.5],[.2,-.08,.38]]){g.limb([x,0,z],[x,h,z],.018,.014,'leaf',[.34,.4,.6],{n:4});dressPetal(g,x,h,z,.1,[1,.86,.3],[1,1,.8],6)}},
  gloom(g){for(const[x,z,h,r]of[[-.2,.1,.26,.15],[.14,-.06,.4,.19],[.24,.2,.18,.1]]){g.limb([x,0,z],[x,h,z],.04,.03,'white',[.86,.8,.92],{n:6});g.ellipsoid(x,h,z,r,r*.7,r,'white',[.36,.95,.86],{seg:8,ring:4,lo:0,s:-2})}},
  frost(g){for(const[x,z,h]of[[-.18,.1,.24],[.16,-.08,.32],[.1,.22,.18]]){g.limb([x,0,z],[x+.05,h,z],.015,.012,'leaf',[.4,.66,.56],{n:4});g.ellipsoid(x+.08,h-.03,z,.06,.08,.06,'white',[.97,.99,1.05],{seg:6,ring:4})}},
  badlands(g){g.ellipsoid(0,.16,0,.2,.2,.2,'cactus',[.4,.66,.4],{seg:8,ring:5});dressPetal(g,0,.36,0,.09,[1,.4,.62],[1,.9,.4])},
  amber(g){for(const[x,z,r]of[[-.16,.06,.17],[.17,-.02,.13],[.02,.24,.1]]){g.ellipsoid(x,r*.75,z,r,r*.78,r,'white',[1,.52,.14],{seg:8,ring:5});g.limb([x,r*1.4,z],[x+.03,r*1.4+.09,z],.025,.02,'bark',[.4,.5,.26],{n:4})}},
  reef(g){dressPetal(g,0,.05,0,.13,[1,.56,.5],[1,.8,.62]);g.ellipsoid(.28,.07,.18,.1,.08,.12,'white',[1,.94,.88],{seg:6,ring:4});g.ellipsoid(-.26,.05,-.1,.08,.06,.07,'white',[.7,.86,1],{seg:6,ring:4})},
  canopy(g){for(const[x,z,h]of[[-.2,0,.5],[.16,.14,.36]]){g.limb([x,0,z],[x*1.3,h,z],.03,.02,'leaf',[.24,.56,.26],{n:5});for(let i=0;i<4;i++){const a=i*1.57+.4;g.limb([x*1.3,h-.04,z],[x*1.3+Math.sin(a)*.24,h+.12,z+Math.cos(a)*.24],.07,.01,'white',i%2?[1,.4,.24]:[1,.62,.2],{n:5})}}},
  glass(g){for(const[a,l]of[[0,.4],[1.3,.32],[2.5,.36],[3.8,.3],[5,.38]])g.limb([0,.02,0],[Math.sin(a)*l*.7,l,Math.cos(a)*l*.7],.06,0,'crystal',a%2>1?[1,.78,.94]:[.7,.95,1],{n:4})},
  bone(g){g.ellipsoid(0,.13,0,.17,.14,.16,'white',[.98,.95,.86],{seg:8,ring:5});for(const s of[-1,1])g.ellipsoid(s*.07,.14,.14,.04,.05,.03,'white',[.16,.12,.14],{seg:5,ring:3});g.limb([.24,.05,.1],[.5,.09,-.1],.035,.03,'white',[.94,.9,.8],{n:5,cap:1})},
  ember(g){for(const[x,z,h]of[[-.18,.08,.42],[.14,-.06,.54],[.24,.2,.3]]){g.limb([x,0,z],[x,h,z],.02,.015,'bark',[.2,.14,.16],{n:4});for(let i=0;i<3;i++)g.limb([x,h-.03,z],[x+Math.sin(i*2.1)*.1,h+.17,z+Math.cos(i*2.1)*.1],.05,0,'white',[1,.42+i*.12,.1],{n:4,s:-2})}}
};
function dressBloom(p,b){BLOOM[b]?BLOOM[b](p):propFlower(p)}
/* small things lying about on open ground */
const LITTER={
  meadow(g,k){if(k<.5)for(const[x,z]of[[-.2,.1],[.12,-.12],[.22,.2]]){g.limb([x,0,z],[x,.13,z],.03,.026,'white',[.98,.93,.84],{n:5});g.ellipsoid(x,.13,z,.09,.07,.09,'cap',[.9,.24,.22],{seg:7,ring:3,lo:0})}else pebbles(g,[.72,.7,.68])},
  marsh(g,k){for(const[x,z,r]of[[-.22,.06,.2],[.18,.14,.15],[.04,-.22,.12]])g.fan(Array.from({length:8},(_,i)=>[x+Math.sin(i/9*5.6)*r,.03,z+Math.cos(i/9*5.6)*r]),'leaf',[.34,.7,.42],{n:[0,1,0]});if(k<.4)dressPetal(g,-.22,.07,.06,.07,[1,.72,.86],[1,.92,.5],6)},
  badlands(g,k){if(k<.35)g.limb([-.3,.06,.1],[.3,.09,-.06],.06,.04,'bark',[.66,.5,.38],{n:6,cap:1});else pebbles(g,[.86,.5,.32])},
  storm:g=>pebbles(g,[.5,.5,.72]),
  gloom(g){for(let i=0;i<6;i++){const a=i/6*6.283;g.limb([Math.sin(a)*.32,0,Math.cos(a)*.32],[Math.sin(a)*.32,.09,Math.cos(a)*.32],.02,.018,'white',[.84,.8,.9],{n:4});g.ellipsoid(Math.sin(a)*.32,.09,Math.cos(a)*.32,.06,.05,.06,'white',[.62,.4,.95],{seg:6,ring:3,lo:0,s:-2})}},
  frost(g,k){if(k<.5){g.ellipsoid(0,.02,0,.42,.13,.32,'snow',[.98,1,1.05],{seg:9,ring:3,lo:0})}else for(const[x,h]of[[-.12,.3],[.06,.42],[.18,.22]])g.limb([x,0,0],[x*1.4,h,.04],.06,0,'crystal',[.76,.94,1.05],{n:4})},
  amber(g,k){for(let i=0;i<9;i++){const x=(DR(i,3,1)-.5)*.8,z=(DR(i,5,2)-.5)*.8,a=i*1.9,s=.08+DR(i,2,3)*.05;g.quad([x-Math.cos(a)*s,.025+i*.002,z+Math.sin(a)*s],[x+Math.sin(a)*s,.03+i*.002,z+Math.cos(a)*s],[x+Math.cos(a)*s,.05,z-Math.sin(a)*s],[x-Math.sin(a)*s,.03,z-Math.cos(a)*s],'leaf',[[1,.56,.16],[.9,.3,.14],[1,.8,.26]][i%3],{n:[0,1,0]})}if(k<.25)g.limb([-.3,.1,0],[.3,.1,.1],.1,.09,'bark',[.56,.38,.26],{n:7,cap:1})},
  reef(g,k){if(k<.4){for(let i=0;i<5;i++){const a=i/5*6.283;g.limb([0,.04,0],[Math.sin(a)*.22,.03,Math.cos(a)*.22],.07,.015,'white',[1,.6,.36],{n:5,flatten:1})}}else for(const[x,z,r,c]of[[-.16,.1,.09,[1,.86,.76]],[.14,-.06,.07,[1,.7,.72]],[.2,.2,.06,[.86,.9,1]]])g.ellipsoid(x,r*.5,z,r,r*.6,r*1.15,'white',c,{seg:6,ring:3})},
  canopy(g,k){for(let i=0;i<6;i++){const a=i/6*6.283+k*3,x=Math.sin(a),z=Math.cos(a);g.quad([-z*.05,.02,x*.05],[z*.05,.02,-x*.05],[x*.26+z*.07,.26,z*.26-x*.07],[x*.26-z*.07,.26,z*.26+x*.07],'leaf',[.3,.72,.3],{n:[0,1,0]});g.tri([x*.26-z*.07,.26,z*.26+x*.07],[x*.26+z*.07,.26,z*.26-x*.07],[x*.5,.16,z*.5],'leaf',[.36,.8,.34],{n:[0,1,0]})}},
  glass(g){for(let i=0;i<5;i++){const x=(DR(i,1,4)-.5)*.7,z=(DR(i,2,5)-.5)*.7;g.limb([x,0,z],[x+.04,.1+DR(i,3,6)*.12,z],.05,0,'crystal',i%2?[.76,.96,1]:[1,.82,.95],{n:4})}},
  bone(g,k){if(k<.5)for(const s of[-1,1])for(let i=0;i<3;i++)g.limb([s*.04,.03,-.2+i*.2],[s*.26,.2-i*.03,-.22+i*.2],.03,.012,'white',[.97,.93,.83],{n:5});else pebbles(g,[.92,.87,.76])},
  ember(g,k){pebbles(g,[.26,.2,.22]);if(k<.5)g.ellipsoid(.05,.03,.02,.15,.05,.12,'white',[1,.46,.12],{seg:7,ring:3,s:-2})}
};
function pebbles(g,c){for(const[x,z,r]of[[-.18,.08,.11],[.1,-.1,.08],[.2,.16,.13],[-.04,.24,.06]])g.ellipsoid(x,r*.4,z,r,r*.62,r*.9,'rock',c,{seg:6,ring:3})}
function dressTile(p,b,x,y,t){if(t===G.PAVE||t===G.PATH||W.solid[W.I(x,y)])return;const k=DR(x,y,1),town=W.townAt(x,y);if(k>(town?.05:.13)||!LITTER[b])return;const X=x+.5+(DR(x,y,2)-.5)*.5,Z=y+.5+(DR(x,y,3)-.5)*.5;p.at(X,heightAt(X,Z),Z,.8+DR(x,y,4)*.5,DR(x,y,5)*6);LITTER[b](p,DR(x,y,6))}

/* ---------- towns: what people leave by the door, and flags between the roofs ---------- */
const crate=(g,x,z,s=.34,c=[.86,.62,.36])=>g.rbox?g.rbox(x-s/2,0,z-s/2,x+s/2,s,z+s/2,.03,'board',c):g.box(x-s/2,0,z-s/2,x+s/2,s,z+s/2,'board',c,{back:1}),
  barrel=(g,x,z,c=[.66,.42,.26])=>{g.limb([x,0,z],[x,.22,z],.14,.18,'board',c,{n:9});g.limb([x,.22,z],[x,.44,z],.18,.14,'board',c,{n:9,cap:1});for(const y of[.1,.34])g.limb([x,y,z],[x,y+.035,z],.172,.176,'metal',[.6,.62,.7],{n:9})},
  pot=(g,x,z,f)=>{g.limb([x,0,z],[x,.2,z],.1,.14,'rock',[.86,.46,.32],{n:8});g.ellipsoid(x,.28,z,.17,.14,.16,'leaf',[.36,.7,.32],{seg:7,ring:4});for(let i=0;i<4;i++)g.ellipsoid(x+Math.sin(i*1.7)*.11,.36+(i%2)*.04,z+Math.cos(i*1.7)*.1,.045,.045,.045,'white',f[i%f.length],{seg:5,ring:3})};
const CORNER={
  a:(g,x,z,k)=>k<.5?pot(g,x,z,[[1,.5,.6],[1,.9,.4]]):barrel(g,x,z),b:(g,x,z,k)=>k<.5?crate(g,x,z,.4):barrel(g,x,z,[.5,.36,.28]),c:(g,x,z)=>pot(g,x,z,[[1,1,1],[.7,.6,1]]),
  d(g,x,z,k){if(k<.55){g.at(g.ox,g.oy,g.oz);for(const[a,b,r]of[[0,0,.2],[.28,.06,.14]]){g.ellipsoid(x+a,r*.8,z+b,r,r*.8,r,'white',[1,.5,.12],{seg:9,ring:5});g.limb([x+a,r*1.5,z+b],[x+a+.03,r*1.5+.1,z+b],.03,.02,'bark',[.4,.5,.26],{n:4})}}else{g.box(x-.3,0,z-.16,x+.3,.34,z+.16,'hay',[1,.84,.44],{back:1})}},
  e(g,x,z,k){if(k<.35)barrel(g,x,z,[.5,.66,.76]);else if(k<.7){g.limb([x-.06,0,z],[x+.1,1.3,z-.02],.14,.05,'white',[1,.5,.4],{n:8,flatten:.35});g.limb([x-.03,.3,z+.015],[x+.07,1.1,z+.01],.05,.03,'white',[1,.95,.8],{n:6,flatten:.4})}else{g.limb([x,.06,z],[x,.13,z],.2,.2,'white',[1,1,1],{n:12});g.limb([x,.13,z],[x,.2,z],.2,.16,'white',[1,.36,.34],{n:12,cap:1})}},
  f(g,x,z){crate(g,x,z,.36,[.6,.5,.62]);for(const[a,h,c]of[[-.08,.24,[.7,.74,1]],[.08,.32,[.95,.82,.4]],[0,.2,[.6,.6,.95]]])g.limb([x+a,.3,z],[x+a*1.8,.36+h,z],.07,0,'crystal',c,{n:5})},
  g(g,x,z){for(let i=0;i<7;i++){const a=i/7*6.283,q=Math.sin(a),w=Math.cos(a);g.limb([x,.02,z],[x+q*.2,.34,z+w*.14],.04,.03,'leaf',[.3,.66,.28],{n:4});g.limb([x+q*.2,.34,z+w*.14],[x+q*.38,.22,z+w*.24],.03,0,'leaf',[.38,.78,.34],{n:4})}},
  h(g,x,z,k){const c=k<.5?[.7,.94,1]:[1,.78,.94];g.limb([x,0,z],[x,.22,z],.09,.17,'crystal',c,{n:9});g.limb([x,.22,z],[x,.4,z],.17,.07,'crystal',c,{n:9});g.limb([x,.4,z],[x,.48,z],.07,.1,'crystal',c,{n:9})},
  i(g,x,z){g.limb([x,0,z],[x,.06,z],.13,.13,'board',[.36,.24,.4],{n:8,cap:1});g.limb([x,.06,z],[x,.34,z],.11,.11,'white',[1,.74,.36],{n:8,s:-2});g.limb([x,.34,z],[x,.44,z],.15,.02,'board',[.36,.24,.4],{n:8})},
  j(g,x,z,k){if(k<.5){for(const[y,r]of[[.18,.2],[.46,.15],[.68,.1]])g.ellipsoid(x,y,z,r,r,r,'snow',[1,1.01,1.04],{seg:9,ring:6});g.limb([x,.68,z+.08],[x,.67,z+.22],.03,0,'white',[1,.55,.15],{n:5});g.limb([x,.75,z],[x,.88,z],.09,.08,'white',[.2,.2,.3],{n:8,cap:1})}else for(const[a,h]of[[-.16,.08],[0,.08],[.16,.08],[-.08,.22],[.08,.22],[0,.36]])g.limb([x+a,h,z-.14],[x+a,h,z+.14],.08,.08,'bark',[.6,.42,.3],{n:7,cap:1})}
};
const FLAGC={a:[[1,.36,.4],[1,.82,.3],[.4,.72,1]],d:[[1,.5,.15],[.86,.26,.16],[1,.84,.4]],e:[[.24,.76,.84],[1,1,1],[1,.5,.42]],f:[[.5,.5,.9],[1,.82,.3],[.76,.76,.95]],g:[[.4,.8,.36],[1,.62,.3],[1,.9,.5]],h:[[1,.72,.9],[.7,.94,1],[1,1,1]],i:[[1,.72,.34],[.72,.4,.95],[1,.5,.6]],j:[[.94,.26,.3],[1,1,1],[.3,.66,.5]]};
function dressHouse(p,b,list){
  const T=b.town,z=b.y+b.h+.1,Y=heightAt(b.dx+.5,b.dy+1.5),fn=CORNER[T]||CORNER.a;
  [b.x+.42,b.x+b.w-.42].forEach((x,i)=>{const k=DR(b.x+i,b.y,8);if(Math.abs(x-b.dx-.5)<.95||k>.72||(b.k==='stadium'))return;p.at(0,Y,0);fn(p,x,z,DR(b.x+i,b.y,9))});
  /* flags run to the next roof along the same street */
  const n=list.find(q=>q!==b&&q.town===T&&q.x>=b.x+b.w&&q.x-b.x-b.w<9&&Math.abs(q.y+q.h-b.y-b.h)<=1&&!list.some(o=>o!==b&&o!==q&&o.x>=b.x+b.w&&o.x+o.w<=q.x&&Math.abs(o.y+o.h-b.y-b.h)<=1));
  if(!n||b.k==='stadium'||n.k==='stadium')return;const A=[b.x+b.w-.25,Y+1.62,b.y+b.h-.05],B=[n.x+.25,heightAt(n.dx+.5,n.dy+1.5)+1.62,n.y+n.h-.05],N=Math.max(5,Math.round((B[0]-A[0])*2.4)),C=FLAGC[T]||FLAGC.a,at=u=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-Math.sin(u*PI)*.42,A[2]+(B[2]-A[2])*u];p.at(0,0,0);
  for(let i=0;i<N;i++){const a=at(i/N),c=at((i+1)/N);p.limb(a,c,.013,.013,'white',[.96,.94,.9],{n:3});const m=[(a[0]+c[0])/2,(a[1]+c[1])/2-.27,(a[2]+c[2])/2+.03],L=T==='i';if(L)p.ellipsoid(m[0],m[1]+.14,m[2],.07,.09,.07,'white',C[i%3],{seg:6,ring:4,s:-2});else p.tri([a[0]+.03,a[1],a[2]],[c[0]-.03,c[1],c[2]],m,'white',C[i%3],{n:[0,.3,.95]})}
}

/* ---------- life overhead and far away ---------- */
const AIR={flock:null,flies:[],giant:null,gt:0};
/* which of the great ones walks the horizon where */
const GIANTS={canopy:117,bone:119,meadow:121,amber:121,ember:120,badlands:120,frost:119,storm:118,glass:118,reef:116,gloom:117,marsh:121};
function airLife(now,dt,px,pz){
  const t=now/1000,b=W.biome(S.x,S.y);if(!AIR.flock){AIR.flock=Array.from({length:9},(_,i)=>{const o=new THREE.Group(),a=new THREE.Mesh(wL,plainMat),c=new THREE.Mesh(wR,plainMat);o.add(a,c);o.scale.setScalar(4.4);o.userData={a,c,i};worldScene.add(o);return o})}
  const fa=t*.045,cx=px+Math.sin(fa)*46,cz=pz+Math.cos(fa*1.1)*46,h=Math.atan2(Math.cos(fa),-Math.sin(fa*1.1));for(const o of AIR.flock){const{a,c,i}=o.userData,r=Math.ceil(i/2)*(i%2?1:-1),bk=Math.ceil(i/2);o.visible=nightness()<.6;o.position.set(cx+Math.cos(h)*r*1.7-Math.sin(h)*bk*1.8,17+Math.sin(t*.4+i)*.7+heightAt(px,pz),cz-Math.sin(h)*r*1.7-Math.cos(h)*bk*1.8);o.rotation.y=h;const f=Math.sin(t*5.2+i*.8)*.7;a.rotation.z=-f;c.rotation.z=f}
  /* butterflies by day */
  const want=['meadow','canopy','amber','marsh','reef'].includes(b)&&nightness()<.4&&!W.townAt(S.x,S.y)?5:0;
  while(AIR.flies.length<5){const i=AIR.flies.length,o=new THREE.Group(),mk=s=>{const g=new Geo();g.at(0,0,0);const c=[[1,.7,.25],[.5,.78,1],[1,.55,.75],[1,1,.9],[.7,.95,.5]][i];g.ellipsoid(s*.09,0,.03,.09,.01,.08,'white',c,{seg:8,ring:3});g.ellipsoid(s*.07,0,-.08,.065,.01,.06,'white',mulc(c,.86),{seg:7,ring:3});return new THREE.Mesh(g.build(),plainMat)},l=mk(-1),r=mk(1);o.add(l,r);worldScene.add(o);AIR.flies.push({o,l,r,x:px,z:pz,s:i*9.7})}
  AIR.flies.forEach((q,i)=>{q.o.visible=i<want;if(i>=want)return;if(Math.hypot(q.x-px,q.z-pz)>9){const a=DR(i,Math.floor(t),1)*6.283;q.x=px+Math.sin(a)*6;q.z=pz+Math.cos(a)*6}const vx=Math.sin(t*.7+q.s)+Math.sin(t*1.9+q.s*2)*.7,vz=Math.cos(t*.6+q.s*1.3)+Math.cos(t*2.1+q.s)*.7;q.x+=vx*dt*.8;q.z+=vz*dt*.8;q.o.position.set(q.x,heightAt(q.x,q.z)+.75+Math.sin(t*2.6+q.s)*.28,q.z);q.o.rotation.y=Math.atan2(vx,vz);const f=Math.sin(t*17+q.s)*1.05;q.l.rotation.z=-f;q.r.rotation.z=f});
  /* one of the great ones, always too far to reach */
  AIR.gt-=dt;if(AIR.gt<0&&!early()){AIR.gt=50+Math.random()*50;const id=GIANTS[b];if(AIR.giant){worldScene.remove(AIR.giant.o);freeModel(AIR.giant.m);AIR.giant=null}if(SP[id]){const m=monModel(spawn(SP[id],50,makeRng(S.seed+'giant'))),o=new THREE.Group();m.scale.setScalar(10.5);o.add(m);worldScene.add(o);AIR.giant={m,o,a:VW.yaw+PI+(Math.random()-.5)*1.1,d:Math.random()<.5?1:-1,up:0}}}
  const g=AIR.giant;if(g){g.a+=g.d*dt*.011;const x=px+Math.sin(g.a)*78,z=pz+Math.cos(g.a)*78;g.up+=(1-g.up)*Math.min(1,dt*.5);g.o.position.set(x,heightAt(clamp(x,1,WW-2),clamp(z,1,WH-2))-.6-14*(1-g.up),z);g.o.rotation.y=g.a+g.d*PI/2;g.m.userData.tick(t*.32,1);g.o.visible=!storyCast.length}
}
