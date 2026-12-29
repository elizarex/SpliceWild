/* The Underneath: a second world under the first one. Seven rounds, one inside the other, each three steps lower, down to a small bed at the bottom.
   Lucian Thorne (the place), Silas Quill (saves and stitching), Fabian St. Clair (what you do next). The people and what they say: undertext.js. Memories: undermem.js. The end: underend.js.
   It opens when the story above has ended well (S.end==='hold'). S.un = {in, x, y, f deepest round, lords, mem, got, fl flags, kn times you stood still, end, n}.
   W is swapped for a world of our own with the same shape, so walking, fights, camps, wild monsters and photographs all work down here. */
const UN={on:0,W:null,IW:null,sky:null,skin:null,kt:70,kn:null},UN_X=320,UN_Y=240,UN_R=[136,118,100,82,64,46,28,0],UN_H=[21,18,15,12,9,6,3],
  /* where the way down starts, seen from the middle: 0 is east, a quarter turn is south */
  UN_A=[-1.38,1.74,-1.9,1.3,-1.57,1.57];
const UN_F=[
  {n:'The Lost Property',s:'the first round',b:'bone',lv:44,g:[.50,.44,.38],r:[.62,.52,.42],fog:[.34,.27,.24],top:[.10,.07,.07],amb:[.56,.50,.50],sun:[.74,.56,.42],sky:['#2a201e','#8a6a54'],hill:['#4a3a32','#2e2420'],gr:'bone',w:{Coatonthedoor:8,Minemine:10,Creakstair:4},d:.62,mu:'gloom'},
  {n:'The Nursery',s:'the second round',b:'gloom',lv:45,g:[.42,.15,.15],r:[.60,.32,.26],fog:[.30,.07,.08],top:[.10,.02,.04],amb:[.52,.38,.42],sun:[.86,.44,.36],sky:['#20060a','#8a2a24'],hill:['#4a1418','#2a0a0e'],gr:'badlands',w:{Lullabye:9,Nightnurse:3,Creakstair:6,Minemine:4},d:.64,mu:'gloom'},
  {n:'The Larder',s:'the third round',b:'glass',lv:46,g:[.66,.66,.70],r:[.48,.44,.46],fog:[.36,.38,.44],top:[.08,.09,.14],amb:[.50,.52,.62],sun:[.56,.58,.64],sky:['#10131c','#6a7284'],hill:['#4a505e','#2a2e3a'],gr:'frost',w:{Saltlick:10,Hungryhook:4,Dripindark:7},d:.66,mu:'frost'},
  {n:'The School of Hands',s:'the fourth round',b:'canopy',lv:47,g:[.16,.26,.22],r:[.50,.52,.46],fog:[.10,.20,.17],top:[.02,.06,.06],amb:[.42,.54,.50],sun:[.62,.70,.52],sky:['#04100e','#24584a'],hill:['#123028','#0a1c18'],gr:'canopy',w:{Chalkhand:5,Longarm:8,Copycat:8},d:.63,mu:'storm'},
  {n:'The Slaughter of Clocks',s:'the fifth round',b:'frost',lv:48,g:[.52,.50,.56],r:[.40,.36,.36],fog:[.24,.24,.32],top:[.05,.05,.12],amb:[.46,.46,.60],sun:[.60,.56,.66],sky:['#0a0a18','#54506e'],hill:['#34324a','#1c1a2c'],gr:'frost',w:{Deadclock:4,Candleout:9,Copycat:4,Coatonthedoor:4},d:.66,mu:'frost'},
  {n:'The Apology',s:'the sixth round',b:'marsh',lv:49,g:[.20,.24,.30],r:[.42,.42,.44],fog:[.12,.16,.24],top:[.02,.03,.08],amb:[.42,.46,.58],sun:[.48,.54,.70],sky:['#04060e','#2a3a5a'],hill:['#1a2438','#0c1220'],gr:'marsh',w:{Dripindark:9,Underbed:4,Lullabye:5},d:.68,mu:'marsh'},
  {n:'The Bottom Step',s:'the last round',b:'ember',lv:50,g:[.19,.14,.19],r:[.30,.24,.30],fog:[.09,.05,.08],top:[.01,.00,.02],amb:[.56,.48,.58],sun:[1.0,.72,.46],sky:['#020104','#2a1420'],hill:['#120a12','#060308'],gr:'ember',w:{Underbed:6,Candleout:5,Nightnurse:3},d:.9,mu:'badlands'}
];
const unS=()=>{const u=S.un=S.un&&typeof S.un==='object'&&!Array.isArray(S.un)?S.un:{};for(const k of['lords','mem','got','fl'])if(!u[k]||typeof u[k]!=='object')u[k]={};u.f=u.f||0;return u};
const unOpen=()=>!!(S&&S.end==='hold'),unDist=(x,y)=>Math.hypot(x-UN_X,y-UN_Y),unFloor=(x,y)=>{const d=unDist(x+.5,y+.5);for(let k=0;k<7;k++)if(d>=UN_R[k+1]+2)return k;return 6};
const unAt=(k,a,f=.5)=>{const r=k===6?f*24:UN_R[k+1]+7+f*(UN_R[k]-UN_R[k+1]-9);return[Math.round(UN_X+Math.cos(a)*r),Math.round(UN_Y+Math.sin(a)*r)]};
{const o=cleanSave;cleanSave=raw=>{const d=o(raw);if(d.un!==undefined){const g=d.un&&typeof d.un==='object'&&!Array.isArray(d.un)?d.un:{},fl=v=>{const n={};for(const k of Object.keys(v&&typeof v==='object'?v:{}).slice(0,160))n[k.slice(0,24)]=gdInt(v[k],0,9999,0);return n};d.un={in:g.in?1:0,x:gdInt(g.x,0,WW-1,UN_X),y:gdInt(g.y,0,WH-1,UN_Y+126),bx:gdInt(g.bx,0,WW-1,0),by:gdInt(g.by,0,WH-1,0),f:gdInt(g.f,0,6,0),lords:fl(g.lords),mem:fl(g.mem),got:fl(g.got),fl:fl(g.fl),kn:gdInt(g.kn,0,9999,0),end:gdInt(g.end,0,9,0),n:gdInt(g.n,0,9999,0)}}return d}}

/* ---------- digging it ---------- */
function unBuild(){
  const seed=S.seed+'|under',r=makeRng(seed),N=WW*WH,HW=WW+1,I=(x,y)=>y*WW+x,inb=(x,y)=>x>=0&&y>=0&&x<WW&&y<WH,A=()=>new Uint8Array(N),ground=A(),bio=A(),obj=A(),tall=A(),solid=A(),lock=A(),zero=A(),dist=new Int32Array(N).fill(20),hgt=new Float32Array(HW*(WH+1));
  const nA=makeNoise(seed+'a'),nB=makeNoise(seed+'b'),nD=makeNoise(seed+'d'),st=UN_A.map(a=>[Math.cos(a),Math.sin(a)]);
  /* how far along and beside a flight of stairs a point is */
  const flight=(k,x,y)=>{const dx=x-UN_X-.5,dy=y-UN_Y-.5,al=dx*st[k][0]+dy*st[k][1];return al>0?Math.abs(dx*st[k][1]-dy*st[k][0]):99};
  const near=(x,y)=>{const d=unDist(x,y);for(let k=0;k<6;k++)if(Math.abs(d-UN_R[k+1])<13){const f=flight(k,x,y);if(f<9)return 1-smooth01((f-3.6)/5)}return 0};
  const DD=(x,y)=>{const d=unDist(x,y);if(d>175||d<26)return d;return d+(nA(x*.055,y*.055)-.5)*7*(1-near(x,y))};
  const H=(x,y)=>{const d=DD(x,y);let h=UN_H[0];for(let k=0;k<6;k++){const b=UN_R[k+1],f=Math.abs(d-b)<14?flight(k,x,y):99,w=1-smooth01((f-3.2)/2),c=smooth01((b+5-d)/6),s=clamp((b+7-d)/11,0,1);h-=3*(c+(s-c)*w)}if(d>UN_R[0]-2)h+=smooth01((d-UN_R[0]+2)/12)*15+Math.max(0,nB(x*.05,y*.05)-.4)*9*smooth01((d-UN_R[0])/12);return h+(nB(x*.08,y*.08)-.5)*.7*(1-near(x,y))*(d<24?0:1)};
  const y0=UN_Y-176,y1=UN_Y+176,x0=UN_X-176,x1=UN_X+176;hgt.fill(38);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)hgt[y*HW+x]=H(x,y);
  /* ground rising towards the camera hides whoever stands in front of it */
  for(let y=y0+1;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=y*HW+x,l=unDist(x,y)>UN_R[0]?.8:.55;if(hgt[c]>hgt[c-HW]+l)hgt[c]=hgt[c-HW]+l}
  solid.fill(1);ground.fill(BIOMES.ember.g);bio.fill(BIO_KEYS.indexOf('ember'));obj.fill(0);
  const mid=k=>(UN_R[k]+UN_R[k+1])/2+1;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=I(x,y),X=x+.5,Y=y+.5,d=DD(X,Y);let k=0;while(k<6&&d<UN_R[k+1]+2)k++;const F=UN_F[k];bio[i]=BIO_KEYS.indexOf(F.b);ground[i]=BIOMES[F.b].g;if(d>UN_R[0]-1){obj[i]=9;continue}solid[i]=0;
    const c=y*HW+x,sl=Math.max(hgt[c],hgt[c+1],hgt[c+HW],hgt[c+HW+1])-Math.min(hgt[c],hgt[c+1],hgt[c+HW],hgt[c+HW+1]);let stair=0;
    for(let q=0;q<6;q++){const f=flight(q,X,Y);if(d<UN_R[q+1]+8&&d>UN_R[q+1]-5&&f<2.6)stair=1}
    if(stair){ground[i]=G.PAVE;lock[i]=2;continue}
    let cliff=0;for(let q=0;q<6;q++)if(d<UN_R[q+1]+5.5&&d>UN_R[q+1]-1)cliff=1;
    if(cliff||sl>.62){obj[i]=9;solid[i]=1;lock[i]=1;continue}
    if(k<6&&Math.abs(d-mid(k)-Math.sin(Math.atan2(Y-UN_Y,X-UN_X)*7+k)*1.6)<1.5){ground[i]=G.PATH;lock[i]=1;continue}
    if(k===5&&nD(x*.11,y*.11)>.56){ground[i]=G.WATER;solid[i]=1;lock[i]=1;continue}
    if(k===6&&d<20&&d>13&&!(Math.abs(X-UN_X-.5)<2.2&&Y>UN_Y)){ground[i]=G.WATER;solid[i]=1;lock[i]=1;continue}}
  for(let k=0;k<6;k++)for(let t=UN_R[k+1]-4;t<mid(k)+1;t+=.5)for(let q=-1.5;q<=1.5;q+=.5){const x=Math.floor(UN_X+.5+st[k][0]*t-st[k][1]*q),y=Math.floor(UN_Y+.5+st[k][1]*t+st[k][0]*q),i=I(x,y);if(ground[i]!==G.PAVE&&t>UN_R[k+1]+7){ground[i]=G.PATH;solid[i]=0;obj[i]=0;lock[i]=1}}
  /* from the foot of each flight to the road round the next */
  for(let k=0;k<6;k++)for(let t=UN_R[k+1]-4;t>(k===5?21:mid(k+1)-1);t-=.5)for(let q=-1.5;q<=1.5;q+=.5){const x=Math.floor(UN_X+.5+st[k][0]*t-st[k][1]*q),y=Math.floor(UN_Y+.5+st[k][1]*t+st[k][0]*q),i=I(x,y);if(ground[i]===G.WATER||obj[i]===9||ground[i]!==G.PAVE){if(ground[i]!==G.PAVE)ground[i]=G.PATH;solid[i]=0;obj[i]=0;lock[i]=1}}
  /* water lies level, a little under its banks */
  for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++)if(ground[I(x,y)]===G.WATER)for(const c of[y*HW+x,y*HW+x+1,(y+1)*HW+x,(y+1)*HW+x+1])hgt[c]=Math.min(hgt[c],UN_H[unFloor(x,y)]-.55);
  const decor=[],npcs=[],items=[],signs=[],marks=[],buildings=[],keep=new Set;
  const clear=(x,y,R)=>{for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const i=I(x+a,y+b);if(lock[i]===2||ground[i]===G.WATER||obj[i]===9&&ground[i]!==G.PAVE)continue;obj[i]=0;solid[i]=0;tall[i]=0;lock[i]=Math.max(lock[i],1)}};
  /* somewhere to stand near a wish */
  const spot=(x,y,R=0,o=0)=>{for(let q=0;q<14;q++)for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++){if(Math.max(Math.abs(a),Math.abs(b))!==q)continue;let ok=1;for(let v=-R;v<=R&&ok;v++)for(let u=-R;u<=R;u++){const i=I(x+a+u,y+b+v);if(solid[i]||keep.has(i)||ground[i]===G.PAVE||!o&&ground[i]===G.PATH){ok=0;break}}if(ok)return[x+a,y+b]}return[x,y]};
  const K={r,I,ground,obj,solid,tall,lock,decor,npcs,items,signs,keep,clear,spot,at:unAt,
    /* a thing: k is the drawing, act what happens. w and h are the tiles that it stands on */
    thing(id,k,x,y,w,h,act,n){[x,y]=spot(x,y,Math.max(w,h)>1?2:1);clear(x,y,2);decor.push({k,x,y,w,h,id});for(let b=0;b<h;b++)for(let a=0;a<w;a++){const i=I(x+a,y+b);solid[i]=1;keep.add(i);if(act)signs.push({x:x+a,y:y+b,act,n,id,lines:[]})}for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++)keep.add(I(x+a,y+b));return[x,y]},
    man(o,x,y){[x,y]=spot(x,y,1);clear(x,y,1);const i=I(x,y);solid[i]=1;keep.add(i);npcs.push({dir:0,lines:['...'],...o,x,y,hx:x,hy:y});return[x,y]},
    drop(id,x,y,it,n,mv){[x,y]=spot(x,y,0);keep.add(I(x,y));obj[I(x,y)]=0;tall[I(x,y)]=0;items.push({id,x,y,it,n,mv:mv||null})}};
  /* what grows, before what lives */
  for(let y=y0+1;y<y1-1;y++)for(let x=x0+1;x<x1-1;x++){const i=I(x,y);if(solid[i]||lock[i]||obj[i])continue;const k=unFloor(x,y),F=UN_F[k],v=nB(x*.13+k*9,y*.13);if(k===6)continue;if(v>F.d&&r()<.6)obj[i]=1+r.int(0,2);else if(r()<.028)obj[i]=1+r.int(0,2);else if(r()<.012)obj[i]=4;else if(nA(x*.2+30+k,y*.2)>.545)tall[i]=1}
  /* lamps along the road */
  for(let k=0;k<6;k++){const n=Math.floor(mid(k)*2*PI/19);for(let j=0;j<n;j++){const a=j/n*2*PI,x=Math.floor(UN_X+Math.cos(a)*(mid(k)+3.6)),y=Math.floor(UN_Y+Math.sin(a)*(mid(k)+3.6)),i=I(x,y);if(solid[i]||lock[i]||ground[i]===G.PAVE)continue;obj[i]=7;tall[i]=0;solid[i]=1}}
  if(typeof unPeople==='function')unPeople(K);
  for(let i=0;i<N;i++)if(obj[i]>0&&obj[i]<5||obj[i]>6){if(keep.has(i)&&obj[i]!==9)obj[i]=0;else solid[i]=1}
  /* only what can be walked to counts */
  {const s=I(...unAt(0,1.57,.5)),Q=[];dist.fill(-1);let q=s;if(solid[q])q=I(...spot(...unAt(0,1.57,.5)));dist[q]=20;Q.push(q);for(let h=0;h<Q.length;h++){const i=Q[h];for(const o of[1,-1,WW,-WW]){const j=i+o;if(j<0||j>=N||dist[j]>=0||solid[j]&&!UN.gate)continue;dist[j]=20;Q.push(j)}}UN.reach=Q.length;for(let i=0;i<N;i++)if(dist[i]<0&&!solid[i])dist[i]=20}
  const grid=new Map(),into=(k,o)=>{const c=Math.floor(o.y/CS)*1000+Math.floor(o.x/CS);let g=grid.get(c);if(!g)grid.set(c,g={decor:[],buildings:[],nests:[]});g[k].push(o)},none={decor:[],buildings:[],nests:[]};decor.forEach((d,i)=>{d.i=i;into('decor',d)});
  const w=Object.create(UN.IW);Object.assign(w,{seed,name:'the Underneath',league:null,ground,bio,obj,tall,solid,lava:zero,high:zero,deck:new Float32Array(N),hgt,dist,buildings,decor,signs,npcs,items,nests:[],glades:[],marks,spars:[],gone:[],nb:null,questNight:[],questGlint:null,questWant:null,routes:[],roads:[],start:{x:-1,y:-1},
    towns:UN.IW.towns.map(t=>({...t,x:-900,y:-900})),I,inb,cell:(x,y)=>grid.get(y*1000+x)||none,mark:()=>null,townAt:()=>null,biome:(x,y)=>BIO_KEYS[bio[I(clamp(x|0,0,WW-1),clamp(y|0,0,WH-1))]],lvAt:(x,y)=>UN_F[unFloor(x,y)].lv+(S.un&&S.un.end?2:0)});
  return w;
}
/* the gates: shut until whoever keeps them has been dealt with */
const unGateTiles=k=>{const L=[],c=Math.cos(UN_A[k]),s=Math.sin(UN_A[k]),t=UN_R[k+1]+3;for(let q=-3.4;q<=3.4;q+=.4)for(const e of[0,.5,1])L.push([Math.floor(UN_X+.5+c*(t+e)-s*q),Math.floor(UN_Y+.5+s*(t+e)+c*q)]);return[...new Set(L.map(q=>q.join()))].map(q=>q.split(',').map(Number))};
function unGates(w=UN.W){for(let k=0;k<6;k++){const shut=!unS().lords[k];for(const[x,y]of unGateTiles(k)){const i=w.I(x,y);if(w.obj[i]!==9)w.solid[i]=shut?1:0}}}

/* ---------- its colours, borrowed by seven of the island's own biomes while you are down here ---------- */
function unSkin(on){
  if(on&&!UN.skin){UN.skin=[];for(const F of UN_F){const b=F.b,B=BIOMES[b],m=MOOD[b];gcol(B.g);UN.skin.push([b,{mu:undefined,...B},{...m},_tc[B.g]]);Object.assign(B,{mu:F.mu,n:F.n,sky:F.sky,hill:F.hill,map:F.hill[0]});Object.assign(m,{fog:F.fog,top:F.top,amb:F.amb,sun:F.sun,sea:mulc(F.fog,.35),shoal:mulc(F.fog,.7)});_tc[B.g]=F.g}UN.path=[gcol(G.PATH),gcol(G.PAVE),gcol(G.WATER)]}
  else if(!on&&UN.skin){for(const[b,B,m,c]of UN.skin){Object.assign(BIOMES[b],B);Object.assign(MOOD[b],m);_tc[B.g]=c}UN.skin=null;_tc[G.PATH]=UN.path[0];_tc[G.PAVE]=UN.path[1];_tc[G.WATER]=UN.path[2]}
  if(on){_tc[G.PATH]=[.52,.42,.38];_tc[G.PAVE]=[.60,.52,.50];_tc[G.WATER]=[.10,.09,.13]}if(typeof far!=='undefined')far.lv=-9;
}
{const o=applyMood;applyMood=function(a,b,n,g){if(!UN.on||arena.on||mode==='title')return o(a,b,n,g);o(room?a:Math.min(a,30),room?b:215,0,0);U.uNight.value=.85}}
{const o=landFrame;landFrame=function(px,pz,y,t,dt){o(px,pz,y,t,dt);if(UN.on&&UN.sky){UN.sky.beam.rotation.y=Math.atan2(cam3.position.x-UN_X,cam3.position.z-UN_Y);UN.sky.beam.material.opacity=.5+.08*Math.sin(t*1.1)+.05*Math.sin(t*2.7);if(typeof mist!=='undefined'&&mist)mist.visible=false}}}

/* ---------- the roof: the same island, seen from below, with its roots hanging down ---------- */
function unSky(){
  if(UN.sky)return UN.sky;const g=new THREE.Group(),n=72,P_=[],C_=[],ix=[],w=UN.IW,Sz=460,q=makeNoise(S.seed+'roof');
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,x=UN_X+(u-.5)*Sz,z=UN_Y+(v-.5)*Sz,a=clamp(Math.floor(u*WW),0,WW-1),b=clamp(Math.floor(v*WH),0,WH-1),k=w.I(a,b),wet=!w.ground[k],c=wet?[.10,.16,.24]:mulc(gcol(w.ground[k]),.26),d=Math.hypot(u-.5,v-.5)*2;
    P_.push(x,58-(wet?0:3+q(u*24,v*24)*11)-d*d*8,z);const f=.75+q(u*40,v*40)*.6;C_.push(...mixc(mulc(c,f),[.10,.05,.06],clamp01(d*.6)))}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
  const G_=new THREE.BufferGeometry();G_.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));G_.setAttribute('color',new THREE.Float32BufferAttribute(C_,3));G_.setIndex(ix);const roof=new THREE.Mesh(G_,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}));roof.renderOrder=-19;roof.frustumCulled=false;g.add(roof);
  /* roots */
  {const R=makeRng(S.seed+'roots'),T=new Geo();T.at(0,0,0);for(let i=0;i<90;i++){const a=R()*6.283,d=30+R()*150,x=UN_X+Math.cos(a)*d,z=UN_Y+Math.sin(a)*d;let p=[x,56,z],L=5+R()*17;for(let s=0;s<4;s++){const e=[p[0]+(R()-.5)*4,p[1]-L/4,p[2]+(R()-.5)*4];T.limb(p,e,.7*(1-s*.22),.7*(1-(s+1)*.22),'bark',[.20,.13,.12],{n:5});p=e}}const m=new THREE.Mesh(T.build(),plainMat);m.frustumCulled=false;g.add(m)}
  /* the light at the bottom */
  const c=document.createElement('canvas');c.width=64;c.height=128;{const x=c.getContext('2d'),im=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const u=Math.abs(i/63-.5)*2,v=j/127,w=.42+.58*(1-v),a=Math.pow(Math.max(0,1-u/w),1.7)*Math.pow(v,1.25)*smooth01((1-v)*9+.35);im.data.set([255,178+50*v,110+70*v,a*255],(j*64+i)*4)}x.putImageData(im,0,0)}
  const beam=new THREE.Mesh(new THREE.PlaneGeometry(26,52),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.set(UN_X+.5,UN_H[6]+25,UN_Y+.5);beam.renderOrder=6;g.add(beam);g.beam=beam;return UN.sky=g;
}
{const o=landOpen;landOpen=()=>{o();if(UN.sky&&UN.sky.parent)UN.sky.parent.remove(UN.sky);if(UN.on)worldScene.add(unSky())}}

/* ---------- going down and coming up ---------- */
function unEnter(k=0,x,y){
  if(UN.on||!unOpen())return false;if(CT.on)CT.leave();if(room)closeRoom(false);const u=unS();u.bx=S.x;u.by=S.y;u.in=1;UN.IW=W;if(!UN.W||UN.W.seed!==S.seed+'|under'){UN.sky=null;UN.W=unBuild()}UN.on=1;unSkin(1);W=UN.W;unGates();
  if(x==null)[x,y]=unDoor(k);unStand(x,y);return true;
}
/* where the lift lets you out on each round */
const unDoor=k=>{const L=UN.W.decor.find(d=>d.id==='lift'+k);return L?[L.x,L.y+2]:unAt(k,1.57,.5)};
function unStand(x,y){
  for(let q=0;q<12;q++){let f=null;for(let b=-q;b<=q&&!f;b++)for(let a=-q;a<=q;a++)if(Math.max(Math.abs(a),Math.abs(b))===q&&W.inb(x+a,y+b)&&!W.solid[W.I(x+a,y+b)]){f=[x+a,y+b];break}if(f){[x,y]=f;break}}
  riding=false;S.x=x;S.y=y;Object.assign(P,{fx:x,fy:y,t:1,path:[]});P.trail={x,y,fx:x,fy:y,ox:x,oy:y};after=null;W.nb=null;resetWilds();UN.kt=60;camY=heightAt_(x,y);for(const q of birds||[])worldScene.remove(q.o);birds=null;openWorldScene();unSeen(1);hud();
}
function unLeave(x,y){
  if(!UN.on)return;if(room)closeRoom(false);const u=unS();UN.on=0;u.in=0;unSkin(0);W=UN.IW;if(UN.sky&&UN.sky.parent)UN.sky.parent.remove(UN.sky);if(x==null){x=u.bx;y=u.by}
  if(!(W.dist[W.I(x,y)]>=0)||W.solid[W.I(x,y)]){const t=W.towns.find(t=>t.id===S.rest)||W.towns[0],b=W.buildings.find(b=>b.town===t.id&&b.k==='rest');x=b.dx;y=b.dy+1}
  riding=false;S.x=x;S.y=y;Object.assign(P,{fx:x,fy:y,t:1,path:[]});P.trail={x,y,fx:x,fy:y,ox:x,oy:y};after=null;W.nb=null;resetWilds();camY=heightAt_(x,y);openWorldScene();music('auto');hud();save(true);
}
function unSeen(quiet){const k=unFloor(S.x,S.y),u=unS();if(UN.fl!==k){UN.fl=k;music('auto');if(k>u.f)u.f=k;if(!u.fl['seen'+k]){u.fl['seen'+k]=1;unTitle(k)}else if(!quiet)unTitle(k,1)}}
function unTitle(k,small){const F=UN_F[k],e=el('div',{id:'untitle',className:small?'sm':''},el('small',F.s),el('b',F.n));const o=$('untitle');if(o)o.remove();document.body.append(e);snd(small?'whisper':'boom');setTimeout(()=>e.remove(),small?2600:5200)}
document.head.append(el('style',`#untitle{position:fixed;left:0;right:0;top:26%;text-align:center;pointer-events:none;z-index:30;color:#f4e6d0;animation:unt 5.2s both;text-shadow:0 0 24px #000,0 2px 0 #000}#untitle small{display:block;font:italic 500 17px var(--body,serif);letter-spacing:.34em;opacity:.8;margin-bottom:6px}#untitle b{font:italic 900 clamp(34px,6vw,76px)/1 var(--slant,serif);letter-spacing:.01em}#untitle.sm{animation-duration:2.6s;top:16%}#untitle.sm b{font-size:30px}@keyframes unt{0%{opacity:0;letter-spacing:.1em}18%{opacity:1}76%{opacity:1}100%{opacity:0;letter-spacing:.02em}}`));

/* ---------- stitching: everything above that would trip over a second world ---------- */
{const o=save;save=(...a)=>{if(!UN.on||!S)return o(...a);const u=unS(),x=S.x,y=S.y;u.x=x;u.y=y;S.x=u.bx;S.y=u.by;try{return o(...a)}finally{S.x=x;S.y=y}}}
{const o=bootWorld;bootWorld=w=>{UN.on=0;UN.fl=-1;unSkin(0);if(UN.sky&&UN.sky.parent)UN.sky.parent.remove(UN.sky);UN.sky=null;UN.W=null;const u=S.un&&S.un.in?{...S.un}:null;o(w);if(u&&unOpen())unEnter(0,u.x,u.y);else if(S.un)S.un.in=0}}
{const o=wildPool;wildPool=function(sp,b){if(!UN.on)return o(sp,b);const F=UN_F.find(f=>f.b===b)||UN_F[0],r={};for(const n in F.w)r[UN_ID[n]]=F.w[n];return r}}
{const o=fogSee;fogSee=function(...a){if(!UN.on)return o(...a)}}
{const o=travel;travel=t=>{if(UN.on)unLeave();return o(t)}}{const o=mtFoot;mtFoot=c=>{if(UN.on)unLeave();return o(c)}}
{const o=arrive;arrive=()=>{if(UN.on&&!room)unSeen();o()}}
{const o=settle;settle=async r=>{if(!UN.on||r.over!=='lose')return o(r);mode='world';$('hud').hidden=false;const c=Math.floor(S.coins*.05);S.coins-=c;healAll();const k=unFloor(S.x,S.y);unStand(...unDoor(k));save(true);await say('Mr Rusk',[r1(UN_FELL),...(c?[`(There is a charge of ${c} coins. He is sorry about it. There is a form.)`]:[])],LOOKS.un_rusk);mode='world';return false}}
{const o=hud;hud=()=>{o();if(!UN.on||room||!S)return;const F=UN_F[unFloor(S.x,S.y)];$('place').textContent=F.n;$('coins').textContent=`${S.coins} coins · ${F.s} · wild level ${F.lv-1} to ${F.lv+1}`;const g=unGoal();if(g)$('goal').replaceChildren(el('b',g[0]),g[1])}}
/* the player's head is the only thing up there that knows the time */
{const o=propTree;propTree=function(g,b,v){if(!UN.on||arena.on&&false)return o(g,b,v);const k=UN_F.findIndex(f=>f.b===b);return k<0||!UN_TREE[k]?o(g,b,v):UN_TREE[k](g,v)}}
{const o=propGrass;propGrass=function(g,b,k){if(!UN.on)return o(g,b,k);const F=UN_F.find(f=>f.b===b);return o(g,F?F.gr:b,k)}}
{const o=propRock;propRock=function(g,b){if(!UN.on)return o(g,b);return o(g,'ember')}}
/* the lift, the map and the Mark on the wall */
{const o=mapPanel;mapPanel=function(){return UN.on?unMap():o()}}
function unMap(){
  const cv=el('canvas',{width:640,height:640,style:'width:min(100%,62vh);display:block;margin:auto;border-radius:12px'}),u=unS(),x=cv.getContext('2d'),k=320/146,at=(X,Y)=>[320+(X-UN_X)*k,320+(Y-UN_Y)*k];x.fillStyle='#0b0508';x.fillRect(0,0,640,640);
  for(let f=0;f<7;f++){const F=UN_F[f],s=f<=u.f;x.beginPath();x.arc(320,320,UN_R[f]*k,0,7);x.fillStyle=s?`rgb(${F.g.map(v=>Math.round(clamp01(v*1.1)*255)).join()})`:'#1a1014';x.fill();x.lineWidth=5;x.strokeStyle='#0b0508';x.stroke();if(s&&f<6){x.beginPath();x.arc(320,320,(UN_R[f]+UN_R[f+1])/2*k,0,7);x.lineWidth=3;x.strokeStyle='#ffffff30';x.stroke()}}
  const dot=(X,Y,c,t,r=7)=>{const[a,b]=at(X,Y);x.fillStyle='#000';x.beginPath();x.arc(a,b,r+2,0,7);x.fill();x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill();if(t){x.font='700 15px "Chakra Petch",sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='#000';x.strokeText(t,a,b-12);x.fillStyle='#fff';x.fillText(t,a,b-12)}};
  for(let f=0;f<6;f++)if(f<=u.f){const r=UN_R[f+1]+3;dot(UN_X+Math.cos(UN_A[f])*r,UN_Y+Math.sin(UN_A[f])*r,u.lords[f]?'#7dff9a':'#ff5a4a',u.lords[f]?'down':'shut')}
  for(const d of UN.W.decor){const f=unFloor(d.x,d.y);if(f>u.f)continue;if(/^lift/.test(d.id))dot(d.x,d.y,'#ffd84a','lift',6);if(/^mem/.test(d.id))dot(d.x,d.y,u.mem[+d.id.slice(3)]?'#8a7a9a':'#c08aff',u.mem[+d.id.slice(3)]?'':'a door',6)}
  dot(S.x,S.y,'#ff9a1f','you',8);const g=unGoal();SKM.next='map';openPanel('The Underneath','#5a1a14',()=>[cv,el('p',{style:'text-align:center;margin-top:10px'},g?g[1]:'All of it, down to the bottom step.')]);
}
async function unLift(k){
  const u=unS(),L=[];for(let i=0;i<=u.f;i++)if(i!==k)L.push(i);const T=[...L.map(i=>`${UN_F[i].n}`),'Up. All the way up','Stay here'],q=await say('The lift',[r1(['It is the sort that never stops. There are no doors. You step on when it comes past, and you step off, and you do not think about it.','It goes past. There is somebody in it already. They are holding on with both hands. It goes past again, and they are not there.','A brass plate: NO MORE THAN ONE REGRET AT A TIME.'])],null,T);
  if(q===T.length-1||q==null)return;snd('door');if(q===T.length-2){unLeave();toast('Warm air behind you, cold air in front. Then it is only an ordinary evening.',4200);return}unStand(...unDoor(L[q]));save(true);
}
/* ---------- Seven Knocks. After the third round, now and then. You stand still until it has finished ---------- */
function unKnock(dt){
  const k=unFloor(S.x,S.y);if(k<2||k>5||unS().fl.door||mode!=='world'||room||!isFree()&&!UN.kn)return;
  if(!UN.kn){if((UN.kt-=dt)>0)return;UN.kn={n:0,t:0,x:0,y:0};P.path=[];stHint('Something is knocking','Count. After the fourth, do not move.')}
  const q=UN.kn;q.t-=dt;if(q.n>=4&&(S.x!==q.x||S.y!==q.y)){UN.kn=null;UN.kt=90;stHint('');return void unCaught()}
  if(q.t<=0){if(q.n>=7){UN.kn=null;UN.kt=75+Math.random()*70;stHint('');const u=unS();u.kn=(u.kn||0)+1;snd('whisper');toast(UN_STILL[Math.min(UN_STILL.length-1,u.kn-1)],5200);save();return}
    q.n++;q.t=q.n<4?.95:1.25;snd('thud');if(!isStill.matches)camKick=.12+q.n*.05;if(q.n===4){q.x=S.x;q.y=S.y}$('hint')&&0;stHint(`${['','One','Two','Three','Four. DO NOT MOVE','Five','Six','Seven'][q.n]}`,'•'.repeat(q.n)+'◦'.repeat(7-q.n))}
}
async function unCaught(){
  mode='talk';snd('growl');shakeRoom&&0;await say('',[r1(['It heard your shoe.','It was not behind you. It was on the ceiling, being polite about it.'])],null);const c=spawn(SP[UN_ID.Sevenknocks],Math.min(56,unTop()+1),live,{special:1});c.id=uid();c.hp=maxHp(c);
  const r=await startBattle(S.party,[c],{biome:UN_F[unFloor(S.x,S.y)].b,boss:1,smart:1,noScar:1,story:1});if(await settle(r)){mode='talk';await say('',['It goes over backwards, slowly, with its hand still up to knock.','When you look again there is only a door shape, in the dust.'],null);S.coins+=120}mode='world';hud()
}
/* the floor of the world is also a ceiling: it lifts when you have been down there */
const unTop=()=>Math.max(...S.party.map(c=>c.lv),40);
{const o=landAir;landAir=function(px,pz,y,t){o(px,pz,y,t);if(!UN.on||room||arena.on)return;const n=performance.now(),dt=Math.min(.06,(n-(UN.lt||n))/1000);UN.lt=n;unKnock(dt);if(!isStill.matches)unAir(px,pz,dt)}}
/* what is in the air on each round */
function unAir(px,pz,dt){
  const k=unFloor(S.x,S.y),R=Math.random,p=(q,f)=>{if(R()<dt*q)f(px+(R()-.5)*22,pz+(R()-.62)*20)};const h=heightAt(px,pz);
  if(k===4)p(26,(x,z)=>glow.add({x,y:h+R()*1.2,z,vy:.5+R()*.7,vx:(R()-.5)*.2,life:4,size:.05,cell:'orb',col:[.8,.8,.95]}));
  else if(k===6)p(16,(x,z)=>glow.add({x,y:h+R()*3,z,vy:.25,life:3.4,size:.04,cell:'orb',col:[1,.62,.3]}));
  else if(k===1)p(9,(x,z)=>glow.add({x,y:h+3+R()*2,z,vy:-.3,vx:(R()-.5)*.3,life:4,size:.06,cell:'star',col:[1,.55,.4]}));
  else p(9,(x,z)=>glow.add({x,y:h+R()*3,z,vy:.12,vx:(R()-.5)*.25,life:4,size:.045,cell:'orb',col:mulc(UN_F[k].sun,.9)}));
}
/* names over the things that you can touch */
{const o=storyLabels;storyLabels=function(px,pz,py){o(px,pz,py);if(!UN.on||!isFree())return;const seen=new Set;for(const s of nearBy().signs){if(!s.n||seen.has(s.id)||Math.hypot(s.x-px,s.y-pz)>5.5)continue;seen.add(s.id);const d=W.decor.find(q=>q.id===s.id)||s,q=project(cam3,d.x+(d.w||1)/2,heightAt(d.x+.5,d.y+1)+(d.lh||2.1),d.y+.5);label(typeof s.n==='function'?s.n():s.n,q.x,q.y,'#1c2f9c')}for(const n of nearBy().npcs)if(n.un&&Math.hypot(n.x-px,n.y-pz)<5){const q=project(cam3,n.x+.5,heightAt(n.x+.5,n.y+.6)+1.5,n.y+.6);label(n.n,q.x,q.y-10,'#1c2f9c')}}}

/* the island's own plants, beasts and swings stay on the island */
{const L={biPlan:[],biNear:null,biTick:undefined,biLifeTick:undefined,biStep:undefined,biLifeLabels:undefined,dressTile:undefined,dressBloom:undefined,airLife:undefined};
 const w=(o,v)=>function(...a){return UN.on?Array.isArray(v)?[]:v:o.apply(this,a)};biPlan=w(biPlan,L.biPlan);biNear=w(biNear,null);biTick=w(biTick);biLifeTick=w(biLifeTick);biStep=w(biStep);biLifeLabels=w(biLifeLabels);dressTile=w(dressTile);dressBloom=w(dressBloom);airLife=w(airLife)}
{const o=landAir;landAir=function(px,pz,y,t){o(px,pz,y,t);if(UN.on&&lensEdge.g)lensEdge.g.visible=false}}
/* the round map in the corner */
{const o=fogMap;fogMap=function(){if(!UN.on)return o();if(!UN.fm){UN.fm=document.createElement('canvas');UN.fm.width=FW;UN.fm.height=FH}return UN.fm}}
{const o=worldMap;worldMap=function(w){if(!UN.on)return o(w);if(UN.mm&&UN.mmk===w.seed)return UN.mm;const c=document.createElement('canvas');c.width=WW*MK;c.height=WH*MK;const x=c.getContext('2d'),im=x.createImageData(c.width,c.height),d=im.data;for(let y=0;y<WH;y++)for(let a=0;a<WW;a++){const i=y*WW+a,r=unDist(a+.5,y+.5),F=UN_F[unFloor(a,y)],g=w.ground[i];let q=r>UN_R[0]?[.05,.03,.04]:g===G.WATER?[.05,.06,.12]:g===G.PATH?F.r:g===G.PAVE?[.9,.7,.4]:w.obj[i]===9?mulc(F.g,.4):w.obj[i]>0&&w.obj[i]<4?mulc(F.g,.7):mulc(F.g,1.1);for(let v=0;v<MK;v++)for(let u=0;u<MK;u++){const p=((y*MK+v)*c.width+a*MK+u)*4;d[p]=q[0]*255;d[p+1]=q[1]*255;d[p+2]=q[2]*255;d[p+3]=255}}x.putImageData(im,0,0);UN.mmk=w.seed;return UN.mm=c}}
