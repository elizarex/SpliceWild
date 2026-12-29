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
function dressBloom(p,b){const lv=turned();if(lv>1&&h2(p.ox*7|0,p.oz*7|0,6)<lv*.2)return eyeBloom(p,lv);BLOOM[b]?BLOOM[b](p):propFlower(p)}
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
function dressTile(p,b,x,y,t){if(t===G.PAVE||t===G.PATH||W.solid[W.I(x,y)])return;const k=DR(x,y,1),town=W.townAt(x,y);if(k>(town?.05:.13)||!LITTER[b])return;const X=x+.5+(DR(x,y,2)-.5)*.5,Z=y+.5+(DR(x,y,3)-.5)*.5;p.at(X,heightAt(X,Z),Z,.8+DR(x,y,4)*.5,DR(x,y,5)*6);const lv=turned();if(lv>1&&DR(x,y,7)<lv*.17)darkLitter(p,DR(x,y,6));else LITTER[b](p,DR(x,y,6))}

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
  [b.x+.42,b.x+b.w-.42].forEach((x,i)=>{const k=DR(b.x+i,b.y,8);if(Math.abs(x-b.dx-.5)<.95||k>.72||b.k==='stadium'||b.k==='flats'||b.k==='station')return;p.at(0,Y,0);fn(p,x,z,DR(b.x+i,b.y,9))});
  /* flags run to the next roof along the same street */
  const n=list.find(q=>q!==b&&q.town===T&&q.x>=b.x+b.w&&q.x-b.x-b.w<9&&Math.abs(q.y+q.h-b.y-b.h)<=1&&!list.some(o=>o!==b&&o!==q&&o.x>=b.x+b.w&&o.x+o.w<=q.x&&Math.abs(o.y+o.h-b.y-b.h)<=1));
  if(!n||['stadium','flats','station'].includes(b.k)||['stadium','flats','station'].includes(n.k))return;const A=[b.x+b.w-.25,Y+1.62,b.y+b.h-.05],B=[n.x+.25,heightAt(n.dx+.5,n.dy+1.5)+1.62,n.y+n.h-.05],N=Math.max(5,Math.round((B[0]-A[0])*2.4)),C=FLAGC[T]||FLAGC.a,at=u=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-Math.sin(u*PI)*.42,A[2]+(B[2]-A[2])*u];p.at(0,0,0);if(turned())return darkFlags(p,A,B,N,C,turned());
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
  const g=AIR.giant;if(g&&typeof CT!=='undefined'&&CT.on)g.o.visible=false;else if(g){g.a+=g.d*dt*.011;const x=px+Math.sin(g.a)*78,z=pz+Math.cos(g.a)*78;g.up+=(1-g.up)*Math.min(1,dt*.5);g.o.position.set(x,heightAt(clamp(x,1,WW-2),clamp(z,1,WH-2))-.6-14*(1-g.up),z);g.o.rotation.y=g.a+g.d*PI/2;g.m.userData.tick(t*.32,1);g.o.visible=!storyCast.length}
}

/* ================= what the ribbons do to the place =================
   turned() goes 0 warm, 1 to 4 for ribbons four to seven, 5 brutal. Nothing here is solid, and nothing here changes the seed. */
const THREAD=[.62,.06,.09],ASH=[.2,.17,.17];
/* a tree that has died. one in three has grown the wrong way: a wrist, a palm, five long fingers */
function deadTree(g,v,k,lv){
  const c=mulc(ASH,.8+k*.5),br=(p,a,t,l,r,d)=>{const q=[p[0]+Math.sin(a)*Math.sin(t)*l,p[1]+Math.cos(t)*l,p[2]+Math.cos(a)*Math.sin(t)*l];g.limb(p,q,r,d?r*.62:0,'bark',c,{n:d>1?5:3});if(d)for(const s of[-1,1])br(q,a+s*(.9+k),Math.min(1.9,t+.24+s*.3+k*.2),l*(.72-k*.1),r*.62,d-1);return q};
  if(v===1&&lv>1){const L=.2-k*.4,W_=[L*.7,.92,0];g.limb([0,-.05,0],[L*.3,.5,0],.15,.1,'bark',c,{n:6});g.limb([L*.3,.5,0],W_,.1,.15,'bark',c,{n:6});for(let i=0;i<5;i++){const u=(i-2)*.36;let p=[W_[0]+Math.sin(u)*.12,W_[1]+(i?.1:-.06),0],a=u*1.15,r=.062;const n=i?[.34,.3,.26]:[.24,.2];n.forEach((l,j)=>{const q=[p[0]+Math.sin(a)*l,p[1]+Math.cos(a)*l*(i%2?1:.92),p[2]+j*j*.09+.02];g.limb(p,q,r,j===n.length-1?.012:r*.8,'bark',c,{n:4});g.ellipsoid(q[0],q[1],q[2],r*.8,r*.8,r*.8,'bark',c,{seg:4,ring:3});p=q;r*=.8;a*=.62})}return}
  const top=[.1-k*.2,.8,.04];g.limb([0,-.05,0],top,.13,.075,'bark',c,{n:5});br(top,k*6,.5,.5,.062,2);br(top,k*6+PI,.42,.46,.058,2);
  if(k<.2+lv*.05){/* somebody has hung something here, and it is about the size of a toy */const x=.42,z=.3,y=.5+k;g.limb([x,y+.72,z],[x,y,z],.009,.009,'white',THREAD,{n:3,s:0});g.ellipsoid(x,y-.09,z,.085,.12,.075,'fur',[.46,.4,.36],{seg:6,ring:4});g.ellipsoid(x+.03,y+.05,z,.08,.075,.075,'fur',[.52,.45,.4],{seg:6,ring:4});for(const s of[-1,1])g.limb([x+s*.04,y+.1,z],[x+s*.06,y+.18,z],.02,.012,'fur',[.52,.45,.4],{n:3})}
  else if(k>.66)g.ellipsoid(top[0]*.6,.52,.1,.06,.085,.03,'white',[.02,.01,.02],{seg:6,ring:4})}
const _liveTree=propTree;
propTree=function(g,b,v){const lv=turned();if(!lv)return _liveTree(g,b,v);const k=h2(Math.round(g.ox*9),Math.round(g.oz*9),21),at0=!g.ox&&!g.oz;if(at0?v<(lv>3?3:lv>1?2:1):k<[0,.3,.55,.8,.95,1][lv])deadTree(g,v,h2(Math.round(g.ox*9),Math.round(g.oz*9),22),lv);else _liveTree(g,b,v)};
/* a flower that opens on you */
function eyeBloom(g,lv){for(const[x,z,h,r]of[[-.16,.08,.44,.1],[.18,-.08,.3,.075],[.1,.24,.2,.055]]){g.limb([x,0,z],[x*1.2,h,z],.018,.014,'leaf',[.18,.17,.14],{n:4});for(let i=0;i<6;i++){const a=i/6*6.283;g.tri([x*1.2+Math.sin(a-.4)*r,h+Math.cos(a-.4)*r,z],[x*1.2+Math.sin(a+.4)*r,h+Math.cos(a+.4)*r,z],[x*1.2+Math.sin(a)*r*2.1,h+Math.cos(a)*r*2.1,z-.03],'white',[.34,.1,.12],{n:[0,.4,.9]})}g.ellipsoid(x*1.2,h,z+.01,r,r,r*.6,'white',[.86,.82,.72],{seg:8,ring:5});g.ellipsoid(x*1.2,h,z+r*.5,r*.42,r*.5,r*.24,'white',[.03,.01,.02],{seg:6,ring:4})}}
/* little things in the grass: a ring of teeth, a cairn, a buried stitch, a lost shoe */
function darkLitter(g,k){
  if(k<.3)for(let i=0;i<11;i++){const a=i/11*6.283;g.limb([Math.sin(a)*.26,-.02,Math.cos(a)*.2],[Math.sin(a)*.22,.1+(i%3)*.02,Math.cos(a)*.17],.036,.012,'white',[.86,.8,.66],{n:5})}
  else if(k<.55)for(const[y,r]of[[.06,.17],[.17,.13],[.27,.1],[.35,.07]])g.ellipsoid((k-.4)*.1,y,0,r,r*.42,r*.86,'rock',[.3,.28,.28],{seg:6,ring:3});
  else if(k<.8)for(let i=-2;i<3;i++)g.limb([i*.15,.0,-.1],[i*.15+.04,.03,.12],.016,.016,'white',THREAD,{n:3});
  else{g.ellipsoid(0,.05,0,.08,.06,.17,'fur',[.55,.16,.18],{seg:7,ring:4});g.ellipsoid(0,.1,-.08,.06,.07,.07,'fur',[.5,.14,.16],{seg:6,ring:4,hi:.6});g.ellipsoid(0,.05,.13,.07,.045,.06,'white',[.8,.76,.68],{seg:6,ring:3})}}
/* the party flags nobody took down */
function darkFlags(p,A,B,N,C,lv){
  const cut=lv>1?.5+DR(A[0]|0,A[2]|0,3)*.24:9,sag=.5+lv*.12,at=u=>u<cut?[A[0]+(B[0]-A[0])*u,A[1]-Math.sin(Math.min(1,u)*PI)*sag-(lv>1?u*u*1.1:0),A[2]+(B[2]-A[2])*u]:[A[0]+(B[0]-A[0])*cut+(u-cut)*.7,Math.max(A[1]-1.58,A[1]-Math.sin(cut*PI)*sag-cut*cut*1.1-(u-cut)*4.4),A[2]+(B[2]-A[2])*cut+.2*(u-cut)];
  for(let i=0;i<N;i++){const a=at(i/N),c=at((i+1)/N),k=DR(i,A[0]|0,4);p.limb(a,c,.013,.013,'white',lv>2?THREAD:[.5,.46,.42],{n:3});if(k<lv*.12)continue;const m=[(a[0]+c[0])/2+(k-.5)*.12,(a[1]+c[1])/2-.2-k*.12,(a[2]+c[2])/2+.03],g_=C[i%3][0]*.3+C[i%3][1]*.5+C[i%3][2]*.2;
    if(lv>2&&i%5===2){/* a bundle, tied by the feet */p.limb(m,[m[0],m[1]-.1,m[2]],.008,.008,'white',THREAD,{n:3});p.ellipsoid(m[0],m[1]-.22,m[2],.07,.13,.06,'fur',[.4,.34,.31],{seg:6,ring:4});p.ellipsoid(m[0]+.01,m[1]-.38,m[2],.07,.065,.065,'fur',[.45,.38,.35],{seg:6,ring:4})}
    else p.tri([a[0]+.03,a[1],a[2]],[c[0]-.03-k*.05,c[1],c[2]],m,'white',mixc(C[i%3],[g_*.55,g_*.5,g_*.46],.5+lv*.1),{n:[0,.3,.95]})}}
/* drain a finished mesh: anything bright goes to ash, except red, and light that is still on */
function drain(geo,lv){if(!lv)return geo;const c=geo.attributes.color.array,s=geo.attributes.sway.array,k=[0,.26,.48,.68,.82,.9][lv],d=1-lv*.05;for(let i=0;i<s.length;i++){if(s[i]<0)continue;const j=i*3,r=c[j],g=c[j+1],b=c[j+2],l=(r*.3+g*.59+b*.11)*d,q=r>.45&&g<r*.5&&b<r*.6?.35:1;c[j]+=(l*.98-r)*k*q;c[j+1]+=(l*.92-g)*k*q;c[j+2]+=(l*.88-b)*k*q}geo.attributes.color.needsUpdate=true;return geo}
/* the same house after nobody opens the shutters. one drained copy per kind, plus where its front windows are */
const houseGone=new Map(),WINUV=(()=>{const a=uvOf('window',.02,.02),b=uvOf('window',.98,.98);return[Math.min(a[0],b[0])-1e-3,Math.min(a[1],b[1])-1e-3,Math.max(a[0],b[0])+1e-3,Math.max(a[1],b[1])+1e-3]})();
function winsOf(m,key){let w=houseGone.get('w'+key);if(w)return w;w=[];const p=m.geometry.attributes.position.array,n=m.geometry.attributes.normal.array,u=m.geometry.attributes.uv.array;for(let i=0;i+5<u.length/2;i+=3){const on=j=>u[j*2]>=WINUV[0]&&u[j*2]<=WINUV[2]&&u[j*2+1]>=WINUV[1]&&u[j*2+1]<=WINUV[3];let ok=n[i*3+2]>.6;for(let j=0;j<6&&ok;j++)ok=on(i+j);if(!ok)continue;let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9,z=-9e9;for(let j=i;j<i+6;j++){x0=Math.min(x0,p[j*3]);x1=Math.max(x1,p[j*3]);y0=Math.min(y0,p[j*3+1]);y1=Math.max(y1,p[j*3+1]);z=Math.max(z,p[j*3+2])}if(x1-x0>.2&&x1-x0<1.4&&y1-y0>.2)w.push([x0,x1,y0,y1,z]);i+=3}houseGone.set('w'+key,w);return w}
function turnHouse(b,m,p,Y){
  const lv=turned();if(!lv)return;const key=b.k+(b.role||'')+b.theme,wins=winsOf(m,key),K=key+lv;let g=houseGone.get(K);if(!g){g=drain(m.geometry.clone(),lv);houseGone.set(K,g)}m.geometry=g;
  p.at(0,0,0);b.eyes=[];wins.forEach(([x0,x1,y0,y1,z],i)=>{const k=DR(b.x+i*3,b.y,30+i);if(k>[0,.35,.6,.82,.92,1][lv])return;const X=b.x+x0,X1=b.x+x1,y=Y+y0,t=Y+y1,Z=b.y+z+.025,h=t-y;
    p.quad([X-.02,y-.02,Z],[X1+.02,y-.02,Z],[X1+.02,t+.02,Z],[X-.02,t+.02,Z],'white',[.02,.015,.02],{n:[0,0,1]});
    const eye=k<.13*lv+.12;if(eye)b.eyes.push([(X+X1)/2+(k-.2)*.3,y+h*.52,Z+.03,k]);
    for(const[u,a]of eye?[[.2,.1],[.84,-.07]]:[[.2,.12],[.52,-.1],[.82,.07]])p.limb([X-.09,y+h*u-a*.6,Z+.045],[X1+.09,y+h*u+a*.6,Z+.05],.062,.062,'board',mulc([.34,.29,.26],.8+k*.6),{n:4,flatten:.4})});
  /* a cross of red thread over the doors that will not open again */
  if(lv>1&&b.k==='house'&&DR(b.x,b.y,44)<lv*.18){const x=b.dx+.5,z=b.y+b.h-.02,q=[[-.42,.12,.42,1.12],[.42,.12,-.42,1.12]];for(const[a,c,d,e]of q)p.limb([x+a,Y+c,z+.12],[x+d,Y+e,z+.12],.022,.022,'white',THREAD,{n:4});for(const[a,c]of[[-.42,.12],[.42,.12],[-.42,1.12],[.42,1.12]])p.ellipsoid(x+a,Y+c,z+.12,.035,.035,.03,'metal',[.2,.18,.18],{seg:5,ring:3})}}
/* the ground was sewn shut a long time ago. each square of country may carry one length of the seam */
function dressSeam(p,cx,cy){
  const lv=turned();if(lv<2||DR(cx,cy,50)>.2+lv*.12)return;let x=cx*CS+CS*(.2+DR(cx,cy,51)*.6),z=cy*CS+CS*(.2+DR(cx,cy,52)*.6),a=DR(cx,cy,53)*6.283;const n=14+lv*3,w=.035+lv*lv*.009,ok=(x,z)=>{const X=Math.floor(x),Z=Math.floor(z);if(!W.inb(X,Z))return 0;const i=W.I(X,Z),t=W.ground[i];return t&&t!==G.WATER&&t!==G.BRIDGE&&!W.solid[i]};p.at(0,0,0);
  let L=null;for(let i=0;i<=n;i++){const s=Math.sin(i/n*PI),q=w*(.25+s),nx=Math.cos(a),nz=-Math.sin(a),y=heightAt(x,z)+.055,A=[x-nx*q,heightAt(x-nx*q,z-nz*q)+.055,z-nz*q],B=[x+nx*q,heightAt(x+nx*q,z+nz*q)+.055,z+nz*q];
    if(!ok(x,z))break;if(L){p.quad(L[0],L[1],B,A,'white',lv>4?[.34,.03,.02]:[.025,.01,.015],{n:[0,1,0],s:lv>4?-1:0});const e=q+.13,m=.05+DR(i,cx,54)*.05,hx=x-Math.sin(a)*.12,hz=z-Math.cos(a)*.12;if(DR(i,cy,55)>lv*.07){p.limb([hx-nx*e,y-.02,hz-nz*e],[hx,y+m,hz],.02,.022,'white',THREAD,{n:4});p.limb([hx,y+m,hz],[hx+nx*e,y-.02,hz+nz*e],.022,.02,'white',THREAD,{n:4})}}
    L=[A,B];x+=Math.sin(a)*.42;z+=Math.cos(a)*.42;a+=(DR(i+cx,cy,56)-.5)*.9}}
/* eyes behind the boards. they are only there while you are far enough away */
function windowEyes(t){for(const b of nearBy().buildings){if(!b.eyes||!b.eyes.length||Math.abs(b.x-S.x)>16||Math.abs(b.y-S.y)>16)continue;for(const[x,y,z,k]of b.eyes){const d=Math.hypot(x-P.fx-.5,z-P.fy-.6);if(d<3.4||Math.sin(t*(.5+k*3)+k*40)>.93)continue;const f=Math.min(1,(d-3.4)/1.5),dx=clamp((P.fx+.5-x)*.012,-.05,.05);for(const s of[-1,1])glow.add({x:x+dx+s*.07,y:y+(s*(k-.15)*.06),z,life:.05,max:.02,size:.1,cell:'orb',col:[.95*f,.86*f,.62*f]})}}}
/* lamps and lit doorways put real light on the ground: the ten nearest */
const poolL=[];
function lightPools(t,dk){
  poolL.length=0;const lv=turned();if(dk>.08){for(let y=Math.max(0,S.y-15);y<Math.min(WH,S.y+10);y++)for(let x=Math.max(0,S.x-14);x<Math.min(WW,S.x+15);x++)if(W.obj[W.I(x,y)]===7){const k=DR(x,y,60);if(lv>1&&k<lv*.13)continue;const fl=lv&&Math.sin(t*23+k*50)+Math.sin(t*7.3+k*20)>1.75?.25:1;poolL.push([x+.5,y+.7,3.5,.95*fl])}
    for(const b of nearBy().buildings)if(lv<3&&b.k!=='league')poolL.push([b.dx+.5,b.dy+1.5,2.7,.62])}
  const e=(q)=>Math.hypot(q[0]-P.fx,q[1]-P.fy);poolL.sort((a,b)=>e(a)-e(b));for(let i=0;i<10;i++){const q=poolL[i],u=U.uPool.value[i];if(q)u.set(q[0],q[1],q[2],q[3]*dk);else u.w=0}}
