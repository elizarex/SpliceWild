/* The look of the open world: blended ground, transparent water with foam, sky, fog, the far country on the horizon and the camera.
   scene.js streams chunks and calls in here: landOpen() once per world, landGround(cx,cy) per chunk, landCam and landFrame per frame. */

/* ---------- moods: horizon, light, sky and water for each biome ---------- */
const MOOD={
  meadow:{fog:[.68,.86,.97],amb:[.54,.56,.68],sun:[.66,.6,.44],top:[.16,.46,.92],sea:[.08,.42,.78],shoal:[.36,.86,.9]},
  marsh:{fog:[.62,.84,.8],amb:[.46,.56,.6],sun:[.54,.58,.42],top:[.2,.56,.66],sea:[.08,.38,.46],shoal:[.36,.72,.58]},
  badlands:{fog:[1,.8,.56],amb:[.58,.48,.52],sun:[.76,.58,.36],top:[.3,.5,.84],sea:[.12,.4,.62],shoal:[.5,.8,.74]},
  storm:{fog:[.56,.58,.78],amb:[.46,.48,.66],sun:[.5,.48,.52],top:[.2,.2,.42],sea:[.12,.2,.46],shoal:[.4,.5,.76]},
  gloom:{fog:[.44,.3,.6],amb:[.5,.44,.66],sun:[.52,.4,.54],top:[.13,.07,.3],sea:[.16,.12,.42],shoal:[.42,.34,.72]},
  frost:{fog:[.88,.95,1],amb:[.56,.62,.78],sun:[.5,.48,.46],top:[.36,.62,.92],sea:[.16,.42,.7],shoal:[.6,.88,.96]},
  amber:{fog:[1,.84,.62],amb:[.56,.48,.54],sun:[.8,.58,.34],top:[.34,.5,.86],sea:[.1,.34,.6],shoal:[.46,.72,.72]},
  reef:{fog:[.72,.94,.97],amb:[.56,.6,.68],sun:[.74,.64,.46],top:[.08,.5,.96],sea:[.02,.48,.82],shoal:[.36,.96,.88]},
  canopy:{fog:[.6,.86,.66],amb:[.44,.56,.52],sun:[.66,.64,.38],top:[.18,.56,.74],sea:[.06,.4,.48],shoal:[.32,.78,.62]},
  glass:{fog:[.9,.93,1],amb:[.58,.6,.74],sun:[.62,.56,.5],top:[.42,.5,.92],sea:[.2,.46,.76],shoal:[.62,.9,.96]},
  bone:{fog:[.96,.88,.74],amb:[.56,.52,.56],sun:[.68,.58,.44],top:[.42,.54,.8],sea:[.16,.4,.58],shoal:[.6,.8,.74]},
  ember:{fog:[.42,.2,.2],amb:[.5,.4,.48],sun:[.66,.4,.3],top:[.12,.07,.14],sea:[.14,.16,.3],shoal:[.4,.36,.44]}
};
for(const k in MOOD){const m=MOOD[k];m.fog=[m.fog[0]*.8,m.fog[1]*.83,m.fog[2]*.9];m.amb=[m.amb[0]*.66,m.amb[1]*.72,m.amb[2]*.92];m.sun=m.sun.map(v=>v*1.25);m.top=[m.top[0]*.72,m.top[1]*.72,m.top[2]*.78]}
const moodOf=b=>MOOD[b]||MOOD.meadow,MKEYS=['fog','amb','sun','top','sea','shoal'];
const mood={};for(const q of MKEYS)mood[q]=MOOD.meadow[q].slice();
const FOGV=[44,150];
function setMood(b,k=1){const m=moodOf(b);for(const q of MKEYS)mood[q]=mixc(mood[q],m[q],k);applyMood(FOGV[0],FOGV[1],nightness())}
/* one island day takes ten minutes of walking around */
let duskK=0;   /* the second city never gets past evening */
const dayT=()=>((S&&S.clock||0)/600+.18)%1,nightness=()=>typeof UN!=='undefined'&&UN.on?arena.on||film?0:.9:Math.max(duskK*.62,clamp01((-Math.sin(dayT()*2*PI)+.12)*2.2)),dayName=()=>{const d=dayT();return d<.08?'dawn':d<.42?'day':d<.54?'dusk':'night'};
/* how golden the hour is: 1 at sunrise and sunset */
const goldness=()=>{if(typeof UN!=='undefined'&&UN.on)return 0;const d=dayT();return Math.max(smooth(.12,.03,Math.abs(d-.02)),smooth(.1,.02,Math.abs(d-.47)))};
const _f=[0,0,0];
/* uRot: how far the land has turned, 0 to 1, eased. uPool: pools of lamp light on the ground, x z radius strength */
U.uRot={value:0};U.uPool={value:Array.from({length:10},()=>new THREE.Vector4(0,0,1,0))};
const turned=()=>mode==='title'?(themeDark?4:0):typeof isBrutal==='function'&&isBrutal()?5:typeof dread==='function'?dread():0;
function applyMood(near=15,far=28,n=0,gold=0){
  U.uNight.value=n;const mx=(o,a,b,t)=>o.set?o.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t):0;
  for(let i=0;i<3;i++)_f[i]=mood.fog[i]+([1.02,.68,.46][i]-mood.fog[i])*gold*.62;const rt=mode==='world'&&!room||mode==='title'?U.uRot.value:0,bl=rt>.9?(rt-.9)*10:0;for(let i=0;i<3;i++)_f[i]+=([.74,.72,.66][i]*(1-bl)+[.42,.1,.08][i]*bl-_f[i])*Math.min(1,rt*1.15);const nf=[.09,.13,.27];for(let i=0;i<3;i++)_f[i]+=(nf[i]-_f[i])*n*.9;
  U.uFogC.value.setRGB(_f[0],_f[1],_f[2]);mx(U.uAmb.value,mood.amb,[.23,.3,.5],n);mx(U.uSunC.value,mood.sun,[.2,.25,.38],n);if(rt){U.uAmb.value.lerp(_rA,rt*.7*(1-n));U.uSunC.value.multiplyScalar(1-rt*.3)}if(gold){U.uSunC.value.x+=gold*.16;U.uSunC.value.z-=gold*.14}
  U.uFog.value.set(near,far);U.uTop.value.set(mood.top[0]*(1-n)+.02*n,mood.top[1]*(1-n)+.03*n,mood.top[2]*(1-n)+.13*n);if(rt)U.uTop.value.lerp(_rT,rt*.9*(1-n*.7));U.uSea.value.set(...mood.sea).multiplyScalar(1-n*.7);U.uShoal.value.set(...mood.shoal).multiplyScalar(1-n*.62);U.uGold.value=gold;if(R3)R3.setClearColor(U.uFogC.value,1)}
const _rA=new THREE.Vector3(.4,.42,.48),_rT=new THREE.Vector3(.24,.23,.25);
U.uTop={value:new THREE.Vector3(.16,.46,.92)};U.uSea={value:new THREE.Vector3(.08,.42,.78)};U.uShoal={value:new THREE.Vector3(.36,.86,.9)};U.uGold={value:0};U.uMap={value:null};U.uWorld={value:new THREE.Vector2(1,1)};U.uNear={value:new THREE.Vector4(0,0,0,0)};U.uDet={value:null};U.uDet2={value:null};

/* ---------- ground: eight painted patterns in two sheets, blended per corner ---------- */
/* first sheet: grass, sand, cracked earth, rock. second: snow, paving, trodden path, big soft blotches */
{const N=128,nA=noise2('landA'),nB=noise2('landB'),nC=noise2('landC'),f=(n,x,y,p,q)=>n.f(x/4,y/4,p,q);
  const P=[
    (x,y)=>{let v=.34+f(nA,x,y,8)*.26+f(nA,x+3*Math.sin(y*.147),y,22,9)*.24;v+=.2*smooth(.66,.88,f(nB,x,y,20,12));return v},
    (x,y)=>.42+f(nA,x,y,6)*.2+f(nB,x,y,18)*.1+Math.sin((y+5*Math.sin(x/64*3.1416))*.294)*.045,
    (x,y)=>{const a=Math.abs(f(nA,x,y,7)-f(nB,x,y,7)),b=Math.abs(f(nC,x+40,y,6)-f(nA,x,y+30,6));return .6+f(nC,x,y,5)*.12-.44*smooth(.075,.005,Math.min(a,b))},
    (x,y)=>.24+f(nB,x,y,5,8)*.34+f(nA,x,y,12)*.24-.18*smooth(.05,0,Math.abs(f(nC,x,y,6)-.5)),
    (x,y)=>.6+f(nB,x,y,4)*.2-f(nA,x,y,14)*.05,
    (x,y)=>{const b=block(x/4,y/4,8,8,4,.8);return .5*b.s*(.88+nA(b.id+3,b.r+5)*.24)+f(nB,x,y,12)*.08},
    (x,y)=>{let v=.42+f(nB,x,y,5)*.22+f(nA,x,y,13)*.1;v+=.16*smooth(.78,.9,f(nC,x,y,17))-.12*smooth(.76,.86,f(nA,x+9,y,19));return v},
    (x,y)=>nC.fbm(x/4,y/4,2)];
  const sheet=o=>texture(N,N,(d,W)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*W+x)*4;for(let k=0;k<4;k++)d[i+k]=clamp01(P[o+k](x+.5,y+.5))*255}},true,{aniso:8});
  /* canvases drop colour where alpha is low, so these two go up as raw data */
  const raw=o=>{const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(let k=0;k<4;k++)d[(y*N+x)*4+k]=clamp01(P[o+k](x+.5,y+.5))*255;const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;if(R3)t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
  U.uDet.value=raw(0);U.uDet2.value=raw(4)}
const LVS=`
attribute vec3 color,road; attribute vec4 mixa,mixb; uniform vec2 uFog; uniform vec3 uSun,uAmb,uSunC;
varying vec3 vC,vR,vW,vL; varying vec4 vA,vB; varying float vF;
void main(){vec4 wp=modelMatrix*vec4(position,1.); vec4 p=projectionMatrix*viewMatrix*wp; vec3 n=normalize(normal);
  float d=max(0.,dot(n,uSun)*.82+.18); vL=uAmb*mix(vec3(.5,.52,.66),vec3(.96,1.,1.1),n.y*.5+.5)+uSunC*max(0.,dot(n,uSun)*1.02)*1.3;
  vC=color; vR=road; vA=mixa; vB=mixb; vW=wp.xyz; float f=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.); vF=f*f*(3.-2.*f); gl_Position=p;}`;
const LFS=`precision highp float;
uniform sampler2D uDet,uDet2; uniform vec3 uFogC,uDim,uSea; uniform float uTime,uNight,uRot; uniform vec4 uPool[10]; varying vec3 vC,vR,vW,vL; varying vec4 vA,vB; varying float vF;
vec3 paint(vec3 c,float v){return c*mix(vec3(.6,.64,.82),vec3(1.36,1.3,1.08),v);}       /* shade goes cool, light goes warm */
void main(){
  vec2 u=floor(vW.xz*8.)/32.+.004; vec4 a=texture2D(uDet,u),b=texture2D(uDet2,u); float big=texture2D(uDet2,vW.xz*.031).a;
  vec4 w=max(vec4(0.),vA+(a-.45)*.5*step(.001,vA)); float s=max(0.,1.-dot(vA,vec4(1.))); float nat=(dot(a,w)+b.r*s)/max(.001,dot(w,vec4(1.))+s);
  vec3 c=paint(vC*(.86+big*.3),nat);
  /* wide sweeps of warm and cool turf, a mown sheen, and flecks of clover and daisies where the grass is thick */
  float hv=texture2D(uDet2,vW.xz*.0085+.3).a; c*=mix(vec3(1.14,1.05,.78),vec3(.8,.96,1.08),smoothstep(.36,.64,hv));
  vec2 fc=floor(vW.xz*7.); float fh=fract(sin(dot(fc,vec2(12.9898,78.233)))*43758.5453),fp=smoothstep(.5,.62,texture2D(uDet2,vW.xz*.045+.6).a)*step(.6,vA.x); float fl=step(1.-.075*fp,fh); c=mix(c,fract(fh*917.)>.45?vec3(1.05,1.02,.92):fract(fh*917.)>.2?vec3(1.05,.86,.3):vec3(1.,.55,.66),fl*.85*(1.-uRot)*(1.-uNight*.6));
  if(uRot>.01){float g=dot(c,vec3(.3,.59,.11)),bl=smoothstep(.62-.3*uRot,.74,texture2D(uDet2,vW.xz*.05+.13).a*.6+texture2D(uDet2,vW.xz*.17).a*.4); c=mix(c,vec3(g)*vec3(.92,.86,.76),uRot*.86); c*=1.-bl*uRot*.72;}
  float r=smoothstep(.36,.62,vB.x+(a.r-.5)*.34); c*=1.-.2*r*(1.-r)*4.*(1.-vB.y);
  c=mix(c,paint(vR*(.92+big*.16),mix(b.b,b.g,vB.y)),r);
  if(vB.z>.02){float k=smoothstep(.25,.7,vB.z+(a.a-.4)*.5); vec2 q=vec2(vW.x+vW.z,vW.y*1.3)*.22; float v=texture2D(uDet,q).a*.62+texture2D(uDet,q*2.3).a*.4; c=mix(c,paint(vC*vec3(.82,.76,.74),v*1.05),k);}
  vec3 raw=c; c*=vL; for(int i=0;i<10;i++){vec4 q=uPool[i]; if(q.w<=0.) continue; float k=max(0.,1.-length(vW.xz-q.xy)/q.z); k=floor(k*k*(3.-2.*k)*6.+.5)/6.; c+=raw*vec3(1.25,.86,.42)*k*q.w;}
  float sh=texture2D(uDet2,vW.xz*.0105+vec2(uTime*.0032,uTime*.0014)).a; c*=mix(1.,.8,smoothstep(.5,.66,sh)*(1.-uNight));   /* cloud shadows drift over the land */
  if(vB.w>.01){float g=smoothstep(.5,.2,a.b)*vB.w; c+=vec3(1.5,.5,.1)*g*(.75+.25*sin(uTime*1.3+vW.x*.7+vW.z*.5));}
  float wet=smoothstep(.02,-.16,vW.y)*step(vW.y,.3); c*=mix(vec3(1.),vec3(.72,.76,.8),wet); c=mix(c,uSea*1.1,smoothstep(-.3,-1.2,vW.y)*.75);
  gl_FragColor=vec4(mix(c,uFogC,vF)*uDim,1.);
}`;
const landMat=new THREE.ShaderMaterial({vertexShader:LVS,fragmentShader:LFS,uniforms:U,side:THREE.DoubleSide});
/* pattern weights by ground number: grass, sand, cracks, rock; what is missing from 1 is snow (or ash, or salt) */
const GMIX={1:[0,1,0,0],2:[1,0,0,0],3:[.85,.15,0,0],4:[0,.3,.7,0],5:[.1,0,.2,.7],6:[.55,.3,0,.15],7:[0,0,0,0],11:[.7,.3,0,0],12:[.1,.9,0,0],13:[1,0,0,0],14:[0,.45,.25,0],15:[0,.45,.55,0],16:[0,.1,.55,.35]};
/* richer than the map colours, the way a painted texture would be */
const rich=(c,k=1)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(v=>clamp01(Math.pow(Math.max(0,l+(v-l)*1.32),1.22)*1.02*k))};
const _tc={};const gcol=g=>_tc[g]||(_tc[g]=g===G.PAVE?[.8,.76,.72]:g===G.PATH?[.86,.7,.44]:g===G.WATER?[.78,.72,.52]:g===G.BRIDGE?[.78,.72,.52]:rich(hex(GCOL[g]||GCOL[2])));
let LD=null;   /* tiles from land, for water tiles */
const isWet=g=>g===G.WATER||g===G.BRIDGE;
function landGround(cx,cy){
  const x0=cx*CS,y0=cy*CS,x1=Math.min(WW,x0+CS),y1=Math.min(WH,y0+CS),nx=(x1-x0)*2,ny=(y1-y0)*2,w=nx+1,m=w*(ny+1);if(nx<=0||ny<=0)return null;
  const footway=[.57,.71,.79];
  const pos=new Float32Array(m*3),nor=new Float32Array(m*3),col=new Float32Array(m*3),rod=new Float32Array(m*3),mA=new Float32Array(m*4),mB=new Float32Array(m*4),idx=[];
  const Hc=(a,b)=>HG[Math.max(0,Math.min(WH,b))*(WW+1)+Math.max(0,Math.min(WW,a))],Hh=(i,j)=>{const a=i>>1,b=j>>1;if(!(i&1)&&!(j&1))return Hc(a,b);if(!(j&1))return(Hc(a,b)+Hc(a+1,b))/2;if(!(i&1))return(Hc(a,b)+Hc(a,b+1))/2;return(Hc(a,b)+Hc(a+1,b)+Hc(a,b+1)+Hc(a+1,b+1))/4};
  const t=[0,0,0,0],dirt=W.solid,town=(a,b)=>W.inb(a,b)&&W.solid[W.I(a,b)]&&!W.obj[W.I(a,b)]&&W.ground[W.I(a,b)];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const I=x0*2+i,J=y0*2+j,k=j*w+i,X=I/2,Y=J/2;
    /* the tiles this corner touches: one at a centre, two on an edge, four at a corner */
    let n=0;for(let b=(J-1)>>1;b<=(J>>1);b++)for(let a=(I-1)>>1;a<=(I>>1);a++)if(W.inb(a,b))t[n++]=W.I(a,b);
    let na=0,ro=0,pv=0,cl=0,lv=0,sh=0,deep=0;const o=k*3,q=k*4;for(let s=0;s<n;s++){const T=t[s],g=W.ground[T],ob=W.obj[T];if(isWet(g))deep=Math.max(deep,LD?LD[T]:1);if(g===G.PAVE||g===G.PATH){ro++;if(g===G.PAVE)pv++;const c=g===G.PAVE&&W.sidewalk?.[T]?footway:gcol(g);rod[o]+=c[0];rod[o+1]+=c[1];rod[o+2]+=c[2]}else{na++;const c=gcol(g),W_=GMIX[g]||GMIX[isWet(g)?1:2];col[o]+=c[0];col[o+1]+=c[1];col[o+2]+=c[2];for(let z=0;z<4;z++)mA[q+z]+=W_[z];if(g===16)lv++}if(ob===9)cl++;if(ob>=1&&ob<=3||ob===7||ob===8)sh+=.3}
    if(na){const z=1/na*(.93+h2(I,J,5)*.12);col[o]*=z;col[o+1]*=z;col[o+2]*=z;for(let s=0;s<4;s++)mA[q+s]/=na}else{const c=gcol(2+(n?W.bio[t[0]]:0));col[o]=c[0];col[o+1]=c[1];col[o+2]=c[2];mA[q]=1}
    if(ro){rod[o]/=ro;rod[o+1]/=ro;rod[o+2]/=ro}else{const c=gcol(G.PATH);rod[o]=c[0];rod[o+1]=c[1];rod[o+2]=c[2]}
    /* soft contact shade under trees and along walls */
    const wl=town((I-1)>>1,(J-1)>>1)||town(I>>1,(J-1)>>1)||town((I-1)>>1,J>>1)||town(I>>1,J>>1)?.34:0,sd=1-Math.min(.42,Math.max(sh/Math.max(1,n)*1.5,wl));for(let s=0;s<3;s++){col[o+s]*=sd;rod[o+s]*=sd}
    mB[q]=ro/n;mB[q+1]=ro?pv/ro:0;mB[q+2]=cl/n;mB[q+3]=lv/n;
    pos[o]=X;pos[o+1]=Hh(I,J)-(deep>1?Math.min(1.5,(deep-1)*.32):0);pos[o+2]=Y;const gx=Hh(I-1,J)-Hh(I+1,J),gz=Hh(I,J-1)-Hh(I,J+1),l=Math.hypot(gx,1,gz);nor[o]=gx/l;nor[o+1]=1/l;nor[o+2]=gz/l}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const T=W.I(x0+(i>>1),y0+(j>>1));if(isWet(W.ground[T])&&LD&&LD[T]>5)continue;const a=j*w+i,b=a+1,c=a+w,d=c+1;if((i+j)&1)idx.push(a,c,b,b,c,d);else idx.push(a,c,d,a,d,b)}
  if(!idx.length)return null;const g=new THREE.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new THREE.BufferAttribute(v,s));A('position',pos,3);A('normal',nor,3);A('color',col,3);A('road',rod,3);A('mixa',mA,4);A('mixb',mB,4);g.setIndex(idx);g.computeBoundingSphere();const M=new THREE.Mesh(g,landMat);M.renderOrder=-2;return M;
}

/* ---------- water ---------- */
const WVS=`uniform float uTime; uniform vec2 uFog; varying vec3 vW; varying float vF,vD; varying vec3 vV; attribute vec3 color; varying vec3 vC;
void main(){vec4 wp=modelMatrix*vec4(position,1.); wp.y+=(sin(uTime*1.1+wp.x*.8+wp.z*.35)+sin(uTime*.8-wp.z*.9+wp.x*.3))*.022; vW=wp.xyz; vC=color; vV=cameraPosition-wp.xyz; vec4 p=projectionMatrix*viewMatrix*wp; vD=p.w; float f=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.); vF=f*f*(3.-2.*f); gl_Position=p;}`;
const WFS=`precision highp float; uniform sampler2D uDet2,uRip,uMap; uniform vec2 uWorld; uniform vec3 uSea,uShoal,uFogC,uTop,uSun,uSunC,uDim; uniform float uTime,uNight; varying vec3 vW,vV,vC; varying float vF,vD;
void main(){
  vec2 u=vW.xz; float a=texture2D(uRip,u*.11+vec2(uTime*.016,uTime*.022)).r,b=texture2D(uRip,u*.077+vec2(-uTime*.02,uTime*.011)+.37).g; float v=a*b*1.7, e=min(1.,24./max(vD,1.));
#ifdef SEA
  vec2 m=u/uWorld; float d=texture2D(uMap,clamp(m,.002,.998)).a; if(m.x<0.||m.y<0.||m.x>1.||m.y>1.) d=1.; d*=8.;   /* tiles from the shore */
#else
  float d=1.6;
#endif
  vec3 V=normalize(vV); float up=clamp(V.y,0.,1.),fr=pow(1.-up,3.);
  vec3 c=mix(uShoal,uSea,smoothstep(.2,4.6,d+(a-.5)*1.1)); c*=.86+.5*v; c+=uShoal*smoothstep(.52,.95,v)*.34*e;
  c=mix(c,mix(uFogC,uTop,.35)*1.05,fr*.62+.06);                                        /* the sky, more of it toward the horizon */
  vec3 n=normalize(vec3((a-.5)*.55,1.,(b-.5)*.55)); float sp=pow(max(0.,dot(reflect(-V,n),uSun)),60.); c+=uSunC*sp*1.6*e;
  float al=mix(.5,.94,smoothstep(.1,3.4,d));
#ifdef SEA
  float w=d+(a-.5)*.7; float foam=smoothstep(.5,.1,w)+smoothstep(.2,.0,abs(w-1.05-.5*sin(uTime*.7+u.x*.22+u.y*.16)))*smoothstep(1.9,.7,w)*.75; foam*=smoothstep(.12,.42,v+.2); c=mix(c,vec3(.97,1.,1.)*(1.-uNight*.55),clamp(foam,0.,.9)); al=max(al,clamp(foam,0.,1.));
#endif
  gl_FragColor=vec4(mix(c,uFogC,vF)*uDim,mix(al,1.,vF));
}`;
/* ripple sheet: thin bright cells of light, two patterns */
U.uRip={value:(()=>{const N=128,a=noise2('ripA'),b=noise2('ripB'),d=new Uint8Array(N*N*4),q=(n,m,x,y,p)=>1-Math.min(1,Math.abs(n.f(x,y,p)-m.f(x+7,y+3,p))*4.2);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,X=x/4,Y=y/4;d[i]=(q(a,b,X+1.6*Math.sin(Y*.196),Y,8)**1.6*.75+a.f(X,Y,5)*.25)*255;d[i+1]=(q(b,a,X,Y+1.6*Math.sin(X*.196),7)**1.6*.75+b.f(X,Y,6)*.25)*255;d[i+2]=128;d[i+3]=255}const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})()};
const mkWater=def=>new THREE.ShaderMaterial({vertexShader:WVS,fragmentShader:WFS,defines:def,uniforms:{...U,uScroll:{value:new THREE.Vector2()}},transparent:true,depthWrite:false,side:THREE.DoubleSide});
const seaMat=mkWater({SEA:1}),waterMat=mkWater({LAKE:1});
const seaMesh=(()=>{const g=new THREE.PlaneGeometry(1,1,1,1),p=[],ix=[];const R=[0,2,4,6,8,11,14,18,23,29,37,48,64,88,130,200,300],L=[...R.slice(1).reverse().map(v=>-v),...R];for(const z of L)for(const x of L)p.push(x,0,z);const n=L.length;for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+n,a+1,a+1,a+n,a+n+1)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(p.length).fill(1),3));q.setIndex(ix);g.dispose();const m=new THREE.Mesh(q,seaMat);m.frustumCulled=false;m.renderOrder=-1;return m})();

/* ---------- sky: a painted bowl that follows the camera ---------- */
const SKF=`precision highp float; uniform sampler2D uDet2; uniform vec3 uTop,uFogC,uSunC,uDim; uniform float uTime,uNight,uGold,uCloud,uRot; varying vec3 vP;
void main(){vec3 d=normalize(vP); float y=max(d.y,0.); vec3 c=mix(uFogC,uTop,pow(smoothstep(-.01,.62,y),.72));
  vec3 sd=normalize(vec3(-.42,.2+.12*(1.-uGold),-1.)); float s=max(0.,dot(d,sd)); c+=mix(vec3(1.,.92,.7),vec3(1.,.5,.2),uGold)*(pow(s,9.)*.3+pow(s,700.)*2.)*(1.-uNight);
  if(uNight>.01){vec3 md=normalize(vec3(.38,.34,-1.)); float m=dot(d,md); c+=uNight*(vec3(.95,.95,.85)*smoothstep(.9986,.9990,m)*1.1+vec3(.3,.38,.6)*pow(max(0.,m),40.)*.5); vec2 g=d.xy/(1.2-d.z)*46.; vec2 id=floor(g); float h=fract(sin(dot(id,vec2(41.3,289.1)))*4758.5); vec2 o=fract(g)-.5; c+=uNight*step(.93,h)*smoothstep(.16,.02,length(o))*(.5+.5*sin(uTime*2.+h*90.))*smoothstep(.02,.2,y);}
  if(d.y>0.){vec2 u=d.xz/(d.y+.13); float a=texture2D(uDet2,u*.085+vec2(uTime*.0022,0.)).a*.62+texture2D(uDet2,u*.21+vec2(uTime*.0034,.3)).a*.38; float k=smoothstep(uCloud,uCloud+.13,a)*smoothstep(.0,.16,d.y);
    float lit=texture2D(uDet2,u*.085+vec2(uTime*.0022+.012,.018)).a; vec3 cc=mix(mix(vec3(1.02),vec3(1.05,.78,.62),uGold),mix(uFogC,uTop,.35)*.92,smoothstep(.5,.72,lit)*.55); cc=mix(cc,uTop*2.2+.07,uNight*.85); c=mix(c,cc,k*.9);}
  /* the sky was mended once. from the fifth ribbon you can see where, and it is pulling apart */
  if(uRot>.3){float a=atan(d.x,-d.z),k=smoothstep(.3,.9,uRot),v=y-.2-.05*sin(a*3.+.6)-.018*sin(a*11.)-.006*sin(a*43.),w=(.0025+.03*pow(k,3.)*(.55+.45*sin(a*2.2+uTime*.25)))*(1.-smoothstep(2.2,2.9,abs(a)));
    float e=abs(v); c=mix(c,c*.55,smoothstep(w+.055,w,e)*k); if(e<w) c=mix(vec3(.03,.0,.01),vec3(.62,.05,.03)*(.7+.3*sin(uTime*.9+a*5.)),smoothstep(w,.0,e)*smoothstep(.6,1.,uRot));
    float n=a*15.,f=fract(n)-.5,h=fract(sin(floor(n)*71.7)*4375.5),t=smoothstep(.1,.04,abs(f+v*(h-.5)*7.))*step(e,w+.02+.012*h)*step(.14*k,h); c=mix(c,vec3(.52,.07,.09),t*k);}
  gl_FragColor=vec4(c*uDim,1.);}`;
const skyMat=new THREE.ShaderMaterial({vertexShader:'varying vec3 vP;void main(){vP=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}',fragmentShader:SKF,uniforms:{...U,uCloud:{value:.5}},side:THREE.BackSide,depthWrite:false,depthTest:false});
const skyMesh=()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),skyMat);m.frustumCulled=false;m.renderOrder=-20;return m};
const worldSky=skyMesh();

/* ---------- the far country: one colour map of the whole island, a coarse mesh, tree cards and town silhouettes ---------- */
const far={g:null,sheet:null};
const FARN=`uniform vec4 uNear; float nearK(vec2 p){return step(length(p-uNear.xy),uNear.z);}`;
const farMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:`uniform vec2 uFog; uniform vec3 uSun,uAmb,uSunC; varying vec3 vW,vL; varying float vF; ${FARN}
void main(){vec3 q=position; q.y-=nearK(q.xz)*3.+.12; vW=q; vec3 n=normal; vL=uAmb*mix(vec3(.72,.68,.7),vec3(1.02,1.04,1.1),n.y*.5+.5)+uSunC*max(0.,dot(n,uSun)*.82+.18)*1.04; vec4 p=projectionMatrix*viewMatrix*vec4(q,1.); float f=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.); vF=f*f*(3.-2.*f); gl_Position=p;}`,
  fragmentShader:`precision highp float; uniform sampler2D uMap,uDet2; uniform vec2 uWorld; uniform vec3 uFogC,uDim; uniform float uTime,uNight,uRot; varying vec3 vW,vL; varying float vF;
void main(){vec2 u=vW.xz/uWorld; vec4 m=texture2D(uMap,u); float b=texture2D(uDet2,vW.xz*.031).a,b2=texture2D(uDet2,vW.xz*.12).a; vec3 c=m.rgb*(.62+b*.45+b2*.36)*vL; c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.8,.74,.68),uRot*.85); float sh=texture2D(uDet2,vW.xz*.0105+vec2(uTime*.0032,uTime*.0014)).a; c*=mix(1.,.8,smoothstep(.5,.66,sh)*(1.-uNight)); gl_FragColor=vec4(mix(c,uFogC,vF)*uDim,1.);}`,side:THREE.DoubleSide});
const cardMat=()=>new THREE.ShaderMaterial({uniforms:{...U,map:{value:far.sheet}},vertexShader:`attribute vec3 tip; attribute vec2 uv2; uniform vec2 uFog; uniform vec3 uAmb,uSunC; uniform float uTime; varying vec2 q; varying vec3 vL; varying float vF; ${FARN}
void main(){vec3 w=position; float k=1.-nearK(w.xz); w.x+=tip.x*k; w.y+=tip.y*k-(1.-k)*9.; vL=(uAmb+uSunC*.72)*tip.z*(.8+.2*uv2.y); q=uv2; q.y=uv.y; q.x=uv.x; vec4 p=projectionMatrix*viewMatrix*vec4(w,1.); float f=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.); vF=f*f*(3.-2.*f); gl_Position=p;}`,
  fragmentShader:`precision highp float; uniform sampler2D map; uniform vec3 uFogC,uDim; uniform float uRot; varying vec2 q; varying vec3 vL; varying float vF; void main(){vec4 t=texture2D(map,q); if(t.a<.42) discard; vec3 k=t.rgb/max(t.a,.4)*vL; k=mix(k,vec3(dot(k,vec3(.3,.59,.11)))*vec3(.74,.68,.64),uRot*.8); gl_FragColor=vec4(mix(k,uFogC,vF)*uDim,1.);}`,side:THREE.DoubleSide});
/* pictures of every kind of tree, painted by rendering the real ones once */
function treeSheet(){
  const C=128,cols=8,n=BIO_KEYS.length*3,cv=document.createElement('canvas');cv.width=C*cols;cv.height=C*Math.ceil(n/cols);const x=cv.getContext('2d');
  BIO_KEYS.forEach((b,i)=>{for(let v=0;v<3;v++){const g=new Geo();g.at(0,0,0);propTree(g,b,v);const m=new THREE.Mesh(g.build(),plainMat),s=snap(m,C,{y:1.2,d:7,up:.9}),k=i*3+v;m.geometry.dispose();x.drawImage(s,(k%cols)*C,Math.floor(k/cols)*C)}});
  const t=new THREE.CanvasTexture(cv);t.flipY=false;t.premultiplyAlpha=true;t.generateMipmaps=GL2;t.minFilter=GL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.rows=cv.height/C;return t;
}
function landOpen(){
  castLand();if(far.g){worldScene.remove(far.g);far.g.traverse(m=>{if(m.geometry)m.geometry.dispose()})}worldScene.add(seaMesh,worldSky);if(typeof sea!=='undefined')sea.visible=false;
  const N=WW*WH,g0=W.ground,ob=W.obj;
  /* steps from water to the nearest land */
  LD=new Uint8Array(N).fill(255);let q=new Int32Array(N),a=0,b=0;for(let i=0;i<N;i++)if(!isWet(g0[i])){LD[i]=0;q[b++]=i}while(a<b){const i=q[a++],x=i%WW,d=LD[i]+1;if(d>12)continue;if(x>0&&LD[i-1]>d){LD[i-1]=d;q[b++]=i-1}if(x<WW-1&&LD[i+1]>d){LD[i+1]=d;q[b++]=i+1}if(i>=WW&&LD[i-WW]>d){LD[i-WW]=d;q[b++]=i-WW}if(i<N-WW&&LD[i+WW]>d){LD[i+WW]=d;q[b++]=i+WW}}
  /* colour map; alpha is the distance from the shore in eighths, softened */
  const px=new Uint8Array(N*4),hi=W.high,sh=(x,y)=>{let s=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=Math.max(0,Math.min(WW-1,x+i)),Y=Math.max(0,Math.min(WH-1,y+j)),k=Y*WW+X;s+=Math.min(8,Math.max(0,LD[k]-.4))}return s/9};
  for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){const i=y*WW+x,g=g0[i];let c=gcol(g),k=1;if(ob[i]>=1&&ob[i]<=3)k=.66;if(ob[i]===9)k=.72;if(g===0&&hi&&hi[i]>0)c=[.2,.6,.82];if(W.lava&&W.lava[i])c=[1,.42,.1];if(W.solid[i]&&!ob[i]&&g)c=[.62,.42,.4];const o=i*4;for(let z=0;z<3;z++)px[o+z]=c[z]*k*255;px[o+3]=LD[i]?Math.min(255,sh(x,y)/8*255):0}
  if(U.uMap.value)U.uMap.value.dispose();const T=new THREE.DataTexture(px,WW,WH,THREE.RGBAFormat);T.magFilter=THREE.LinearFilter;T.minFilter=GL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;T.generateMipmaps=GL2;T.needsUpdate=true;U.uMap.value=T;U.uWorld.value.set(WW,WH);
  if(!R3)return;const grp=far.g=new THREE.Group();worldScene.add(grp);if(!far.sheet||far.lv!==turned()){if(far.sheet)far.sheet.dispose();far.lv=turned();far.sheet=treeSheet();if(far.cm)far.cm.uniforms.map.value=far.sheet}const cm=far.cm||(far.cm=cardMat()),SEC=48,ST=3,rows=far.sheet.rows,hh=(x,y)=>HG[Math.min(WH,Math.max(0,y))*(WW+1)+Math.min(WW,Math.max(0,x))];
  for(let sy=0;sy<WH;sy+=SEC)for(let sx=0;sx<WW;sx+=SEC){const ex=Math.min(WW,sx+SEC),ey=Math.min(WH,sy+SEC),nx=Math.ceil((ex-sx)/ST),ny=Math.ceil((ey-sy)/ST),P=[],Nn=[],ix=[];let land=0;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(ex,sx+i*ST),y=Math.min(ey,sy+j*ST),gx=hh(x-2,y)-hh(x+2,y),gz=hh(x,y-2)-hh(x,y+2),l=Math.hypot(gx,4,gz),h=hh(x,y),I=Math.min(WH-1,y)*WW+Math.min(WW-1,x);if(LD[I]<3)land=1;P.push(x,h-(LD[I]>1?.8:0)-(underStairs(x,y)?1.6:0),y);Nn.push(gx/l,4/l,gz/l)}
    if(!land)continue;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setIndex(ix);const m=new THREE.Mesh(g,farMat);m.renderOrder=-3;grp.add(m);
    /* tree cards, at most two from every two by two tiles */
    const cp=[],ct=[],cu=[],cv=[],ci=[];for(let y=sy;y<ey;y+=2)for(let x=sx;x<ex;x+=2){let n=0;for(let j=0;j<2&&n<2;j++)for(let i=0;i<2&&n<2;i++){const X=x+i,Y=y+j;if(X>=WW||Y>=WH)continue;const I=Y*WW+X,o=ob[I];if(!(o>=1&&o<=3))continue;n++;const k=W.bio[I]*3+o-1,c=k%8,r=Math.floor(k/8),e=1.25+h2(X,Y,3)*.35,hw=1.49*e,b0=cp.length/3,yy=hh(X,Y)-.28*e,sd=.82+h2(X,Y,7)*.3;for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){cp.push(X+.5,yy,Y+.5);ct.push((u-.5)*2*hw,v*2*hw,sd);cu.push((c+.02+u*.96)/8,(r+.98-v*.96)/rows);cv.push(u,v)}ci.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}}
    if(ci.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));g.setAttribute('tip',new THREE.Float32BufferAttribute(ct,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(cu,2));g.setAttribute('uv2',new THREE.Float32BufferAttribute(cv,2));g.setIndex(ci);g.computeBoundingSphere();const m=new THREE.Mesh(g,cm);m.renderOrder=-1.5;grp.add(m)}}
  /* a plain little block for every building; the real one, once loaded, swallows it */
  const cw={rest:[[.95,.88,.8],[.86,.34,.36]],shop:[[.95,.9,.78],[.2,.55,.78]],ranch:[[.8,.3,.24],[.5,.34,.24]],fusion:[[.86,.84,.95],[.5,.38,.82]],factory:[[.8,.7,.6],[.84,.46,.2]],smith:[[.6,.57,.62],[.34,.32,.4]],arcade:[[.42,.26,.62],[.9,.26,.5]],stadium:[[.95,.9,.82],[.92,.34,.36]],flats:[[.9,.76,.64],[.6,.4,.36]],station:[[.8,.52,.42],[.2,.42,.6]],house:[[.95,.89,.8],[.34,.62,.42]]};
  leagueScene(grp);
  for(const t of W.towns){const g=new Geo();for(const b of W.buildings)if(b.town===t.id){const[c,r]=cw[b.k]||cw.house,y=b.by??heightAt(b.x+b.w/2,b.y+b.h),w=b.w-.7,d=b.h-(b.k==='flats'?1.2:.8),h=b.k==='stadium'?2:b.k==='flats'?4.6:1.15;g.at(b.x+.35,y,b.y+.4);g.box(0,0,0,w,h,d,'plaster',c,{step:9});if(b.k==='stadium')continue;const R=h+.85,m=d/2;g.quad([-.1,h,d+.1],[w+.1,h,d+.1],[w-.6,R,m],[.6,R,m],'shingle',r);g.tri([-.1,h,0],[-.1,h,d+.1],[.6,R,m],'shingle',r,{n:[-.7,.7,0]});g.tri([w+.1,h,d+.1],[w+.1,h,0],[w-.6,R,m],'shingle',r,{n:[.7,.7,0]});for(let i=.5;i<w-.4;i+=1)g.quad([i,.4,d+.01],[i+.4,.4,d+.01],[i+.4,.85,d+.01],[i,.85,d+.01],'window',WHITE,{s:-2,n:[0,.3,.95]})}
    if(g.p.length)grp.add(new THREE.Mesh(g.build(),plainMat))}
}
function landFrame(px,pz,y,t,dt){
  let fk={gloom:.62,storm:.8,canopy:.75,ember:.7,marsh:.85}[W.biome(S.x,S.y)]||1;fk*=1-dread()*.12;landTurn(dt);dreadTick(dt);landFrame.k=(landFrame.k||1)+(fk-(landFrame.k||1))*Math.min(1,dt*1.2);applyMood(FOGV[0]*landFrame.k,FOGV[1]*landFrame.k,nightness(),goldness()*(1-nightness()*.6));
  landAir(px,pz,y,t);
  U.uNear.value.set(px,pz,NEAR_R-3,0);seaMesh.position.set(Math.round(px/8)*8,-.17,Math.round(pz/8)*8);
}

/* the land turns with the ribbons: when the stage changes, everything standing on it is built again in its new state */
let landLv=-1;
function landTurn(dt){
  const lv=turned(),to=lv/5;U.uRot.value=landLv<0?to:U.uRot.value+(to-U.uRot.value)*Math.min(1,dt*.7);if(lv===landLv)return;const first=landLv<0;landLv=lv;if(first&&lv===0||!far.g)return;
  if(far.lv!==lv&&far.cm&&R3){far.lv=lv;const o=far.sheet;far.sheet=treeSheet();far.cm.uniforms.map.value=far.sheet;o.dispose()}
  for(const c of chunkMesh.values())dropChunk(c);chunkMesh.clear();streamChunks(999)}
/* low mist in two sheets that drift past each other, and something close to the lens at the edges of the picture */
const mistMat=new THREE.ShaderMaterial({uniforms:{...U,uMist:{value:0}},vertexShader:'varying vec3 vW;uniform vec4 uNear;varying float vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=length(w.xz-uNear.xy);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`precision highp float;uniform sampler2D uDet2;uniform vec3 uFogC,uDim;uniform float uMist,uTime,uNight;varying vec3 vW;varying float vR;void main(){vec2 u=vW.xz;float n=texture2D(uDet2,u*.026+vec2(uTime*.004+vW.y*.2,uTime*.002)).a*.6+texture2D(uDet2,u*.07+vec2(-uTime*.006,vW.y*.3)).a*.4;float a=smoothstep(.42,.68,n)*uMist*smoothstep(1.2,7.,vR)*smoothstep(40.,18.,vR);a=floor(a*7.+.5)/7.;if(a<.01)discard;gl_FragColor=vec4(mix(uFogC,vec3(.36,.46,.62),uNight*.5)*uDim,a);}`,transparent:true,depthWrite:false,side:THREE.DoubleSide});
const mist=(()=>{const g=new THREE.Group(),q=new THREE.PlaneGeometry(84,84);q.rotateX(-PI/2);for(const y of[.28,.85]){const m=new THREE.Mesh(q,mistMat);m.position.y=y;m.renderOrder=1;g.add(m)}return g})();
const lensEdge={g:null,k:''};
/* what leans into the picture: long grass and leaves, then roots like fingers */
function frameGeo(b,lv){const g=new Geo();g.at(0,0,0);const c=lv>=2?[.07,.055,.06]:mulc(rich(hex(GCOL[2+BIO_KEYS.indexOf(b)]||GCOL[2])),b==='frost'||b==='bone'||b==='glass'?.5:.34);
  for(const s of[-1,1]){if(lv>=2)for(let i=0;i<4;i++){let p=[s*(1.42-i*.04),-.86+i*.13,0],a=.5+i*.24,r=.05-i*.005;for(let j=0;j<4;j++){const l=.15-j*.018,n=[p[0]-s*Math.cos(a)*l*(.75+h2(i,j,3)*.4),p[1]+Math.sin(a)*l,p[2]-.01];g.limb(p,n,r,j===3?0:r*.76,'bark',c,{n:5});p=n;r*=.76;a-=.52-i*.05}}
    else for(let i=0;i<15;i++){const x=s*(1.34-h2(i,s+2,1)*.42),h=.2+h2(i,s+2,2)*.34*(1.25-Math.abs(s*1.3-x)),l=(h2(i,s+2,3)-.62)*.26*s,w=.016+h2(i,s+2,4)*.014,y=-.82;g.quad([x-w,y,0],[x+w,y,0],[x+l*.5+w*.7,y+h*.62,0],[x+l*.5-w*.7,y+h*.62,0],'white',c,{n:[0,.6,.8]});g.tri([x+l*.5-w*.7,y+h*.62,0],[x+l*.5+w*.7,y+h*.62,0],[x+l*1.4,y+h,0],'white',mulc(c,1.5),{n:[0,.6,.8]});if(i%5===2)g.ellipsoid(x+l*1.4,y+h,0,.03,.03,.012,'white',i%2?[.9,.8,.6]:[.9,.42,.42],{seg:7,ring:4})}}
  return g.build()}
function landAir(px,pz,y,t){
  if(!mist.parent)worldScene.add(mist);const b=W.biome(S.x,S.y),n=nightness(),tn=W.townAt(S.x,S.y);let m=Math.max(n*.5,goldness()*.36,{gloom:.55,marsh:.5,storm:.3,canopy:.22}[b]||0,U.uRot.value*.85);if(tn&&!landLv)m*=.4;mistMat.uniforms.uMist.value=m;mist.visible=m>.03&&!storyCast.length;mist.position.set(px,y,pz);
  const k=b+(landLv>=2?'x':''),on=!tn&&!snapM&&!storyCast.length;if(on&&lensEdge.k!==k){if(lensEdge.g){worldScene.remove(lensEdge.g);lensEdge.g.geometry.dispose()}lensEdge.k=k;lensEdge.g=new THREE.Mesh(frameGeo(b,landLv),plainMat);lensEdge.g.frustumCulled=false;worldScene.add(lensEdge.g)}
  if(lensEdge.g){lensEdge.g.visible=on;if(on){const f=lensEdge.g,z=1.7,w=Math.tan(cam3.fov*PI/360)*z;f.quaternion.copy(cam3.quaternion);f.position.set(0,0,-z).applyQuaternion(cam3.quaternion).add(cam3.position);f.scale.set(w*cam3.aspect/1.24,w/.8,1);if(!isStill.matches){f.rotateZ(Math.sin(t*.9)*.008);f.position.y+=Math.sin(t*1.3)*.008}}}
}
