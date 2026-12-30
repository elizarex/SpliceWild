/* The renderer: a late-90s cartridge console look on top of three.js.
   Small painted textures filtered until they go soft, smooth Gouraud light, coloured fog, mirror-ball metal,
   multisampled edges, a touch of bloom and a gentle blur over the whole picture. (The file keeps its old name.) */
const clamp01=v=>Math.max(0,Math.min(1,v));
function rgb(h,s,l){h=(((h%360)+360)%360)/360;s/=100;l/=100;const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[f(h+1/3),f(h),f(h-1/3)]}
const hex=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mulc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const smooth=(a,b,t)=>{t=clamp01((t-a)/(b-a));return t*t*(3-2*t)};
const WHITE=[1,1,1];

const GLC=document.getElementById('gl');
let R3=null;try{R3=new THREE.WebGLRenderer({canvas:GLC,antialias:false,alpha:false,powerPreference:'high-performance'});R3.autoClear=false;R3.info.autoReset=false}catch(e){console.warn('WebGL is not available')}
const GL2=!!(R3&&R3.capabilities.isWebGL2);
const U={uRes:{value:new THREE.Vector2(320,240)},uTime:{value:0},uSun:{value:new THREE.Vector3(-.45,.85,.6).normalize()},uAmb:{value:new THREE.Vector3(.56,.56,.66)},uSunC:{value:new THREE.Vector3(.62,.58,.48)},uFog:{value:new THREE.Vector2(30,60)},uFogC:{value:new THREE.Color(0x88bbee)},uFocus:{value:new THREE.Vector4(0,0,0,0)},uNight:{value:0},uDim:{value:new THREE.Vector3(1,1,1)},uWarp:{value:0},uSort:{value:1},uPx:{value:1},uRimC:{value:new THREE.Vector3(.5,.6,.8)},uHdr:{value:0},uEnv:{value:null},uToon:{value:0}};
const VS=`
attribute vec3 color; attribute float sway,gloss; attribute vec4 cen; uniform float uSort;
uniform vec2 uFog; uniform float uTime,uNight,uHdr; uniform vec3 uSun,uAmb,uSunC; uniform vec2 uScroll;
varying vec3 vC,vN,vP,vB,vS; varying vec2 vT; varying float vF,vD,vA,vG,vL; uniform float uToon;
void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  if(sway>0.){float q=sin(uTime*1.7+wp.x*.9+wp.z*.7)+.5*sin(uTime*2.9+wp.x*2.1); wp.x+=q*sway; wp.z+=q*sway*.35;}
  vec4 vp=viewMatrix*wp, p=projectionMatrix*vp;
  vec3 n=normalize(mat3(modelMatrix)*normal+vec3(0.,1e-5,0.));
  float d=max(0.,dot(n,uSun)*.82+.18);                                       /* light wraps a little past the edge */
  vec3 lit=color*(uAmb*mix(vec3(.4,.43,.62),vec3(.84,.92,1.08),n.y*.5+.5)+uSunC*max(0.,dot(n,uSun)*.95+.05)*1.62);      /* lit once per vertex, sky above, bounce below */
  vC=sway<-1.5?mix(lit,vec3(1.5,1.12,.5)*(1.+uHdr*1.15),uNight):sway<-.5?color*(1.+uHdr*.9*smoothstep(.95,1.35,max(color.r,max(color.g,color.b)))):lit;        /* -1 always glows, -2 glows at night. uHdr: a picture that can hold more than white gets real lamps (cinema.js) */
  /* the anime light: the colour without its light, how far it faces the sun, and the light it would have in full */
  vL=sway<-.5?9.:dot(n,uSun); vB=color; vS=uAmb*vec3(.80,.86,1.)+uSunC*1.28;
  vT=uv+uScroll; vA=clamp(1.-(-sway-1.)/.4,0.,1.);                           /* smoke fades through its sway value */
  float f=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.); vF=sway<-.5&&sway>-1.5?0.:f*f*(3.-2.*f);
  vN=normalize((viewMatrix*vec4(n,0.)).xyz); vP=vp.xyz; vG=gloss; vD=p.w;
  /* no z-buffer: every small polygon is drawn at one single depth, that of its middle, so shapes sort like cards */
  if(uSort>.5&&cen.w<.5){vec4 c=projectionMatrix*modelViewMatrix*vec4(cen.xyz,1.); if(c.w>.3&&p.w>.05) p.z=c.z/c.w*p.w;}
  gl_Position=p;
}`;
const BAYER=`float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);} float b4(vec2 a){return b2(.5*a)*.25+b2(a);}`;
const FS=`precision highp float;
uniform sampler2D map,uEnv; uniform vec3 uFogC,uRimC; uniform vec4 uFocus; uniform float uFade,uFlash,uStip,uDimK,uPx,uRim,uLum; uniform vec3 uDim; uniform vec2 uFace;
varying vec3 vC,vN,vP,vB,vS; varying vec2 vT; varying float vF,vD,vG,vL; uniform float uToon; ${BAYER}
void main(){
  vec2 q=vT; if(uFace.x+uFace.y>0.&&q.x>.25&&q.x<.5&&q.y<.3333) q=vec2(q.x-.25+uFace.x*.25,q.y+uFace.y*.3333);   /* swap the painted face */
  vec4 t=texture2D(map,q); float a=clamp((t.a-.5)/max(fwidth(t.a),.02)+.5,0.,1.);
  float k=1.-uFade;
  if(uStip>.5){vec2 o=gl_FragCoord.xy/uPx-uFocus.xy; o.y*=.8; if(vD<uFocus.w-1.1) k*=smoothstep(.42,1.,length(o)/uFocus.z)*.97+.03*clamp((vD-1.1)/3.2,0.,1.);}   /* whatever stands in front of the player goes thin */
  if(k<.999) a*=clamp(k+(b4(gl_FragCoord.xy)-.47)*.3,0.,1.);
  if(a<.06) discard;
  vec3 N=normalize(vN),V=normalize(-vP); vec3 c=t.rgb*uLum*vC;
  /* two flat tones with a clean edge; the shadow turns violet instead of black; a few printed dots where they meet; an ink line where a form turns away */
  if(uToon>.5&&vL<5.){float w=max(fwidth(vL),.012),e=smoothstep(.08-w,.08+w,vL),dp=smoothstep(-.62-w,-.62+w,vL); vec3 b=t.rgb*uLum*vB; b=mix(vec3(dot(b,vec3(.299,.587,.114))),b,1.16);
    vec3 full=b*vS*mix(1.,1.07,smoothstep(.72-w,.72+w,vL)),sh=b*vS*vec3(.60,.50,.76)+vec3(.012,.0,.035)*vS,deep=b*vS*vec3(.44,.34,.62);
    vec2 g=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/max(uPx,1.); float k2=1.-smoothstep(0.,.22,.08-vL); if(vL<.08) sh=mix(sh,full,step(length(fract(g/4.)-.5),.38*k2)*.7);
    c=mix(mix(deep,sh,dp),full,e);
    if(uStip<.5) c*=mix(vec3(.20,.13,.24),vec3(1.),smoothstep(.10,.24,abs(dot(N,V))));}
  if(vG>.01){vec3 r=reflect(-V,N); vec2 e=r.xy/(2.*sqrt(r.x*r.x+r.y*r.y+(r.z+1.)*(r.z+1.))+1e-4)+.5; vec3 m=texture2D(uEnv,e).rgb; c=mix(c,c*(.35+m*1.5)+m*m*m*.42*(.4+.6*dot(vC,vec3(.333))),min(1.,vG));}
  float rim=pow(1.-max(0.,abs(dot(N,V))),2.6)*(.55+.45*N.y); if(uToon>.5) rim=uStip>.5?rim*.5:step(.30,rim)*step(rim,.62)*.55*step(.0,vL); c+=uRimC*rim*uRim*(.45+t.rgb*.55);
  c=mix(mix(c,uFogC,vF)*mix(vec3(1.),uDim,uDimK),vec3(1.),uFlash);
  gl_FragColor=vec4(c,a);
}`;
const A2C=GL2;   /* soft cut-out edges come from the multisampled buffer */
function psMat(map,o={}){const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,extensions:{derivatives:true},uniforms:{...U,map:{value:map},uFade:{value:0},uFlash:{value:0},uDimK:{value:o.dimK??1},uStip:{value:o.stip?1:0},uRim:{value:o.rim??.35},uLum:{value:map===atlas?1.25:1},uFace:{value:new THREE.Vector2()},uScroll:{value:new THREE.Vector2()}}});m.alphaToCoverage=A2C;return m}
/* glows and shadows: additive or darkening quads */
const FXF=`precision highp float; uniform sampler2D map; uniform vec3 uFogC; uniform float uHdr; varying vec3 vC; varying vec2 vT; varying float vF,vD,vA;
void main(){vec4 t=texture2D(map,vT); gl_FragColor=MODE;}`;
const fxMat=(map,add)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FXF.replace('MODE',add==='soft'?'vec4(vC,t.a*vA)':add==='solid'?'vec4(vC*(.86+.14*t.a),smoothstep(.2,.52,t.a))':add?'vec4(t.rgb*vC*t.a*(1.-vF)*(1.+uHdr*.45),1.)':'vec4(.015,.015,.05,1.); if(t.a<.42||mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5||vF>.55) discard'),side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:add===true?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{...U,map:{value:map},uScroll:{value:new THREE.Vector2()}}});

/* ---------- textures: small, painted in code with soft brushes ---------- */
function texture(w,h,paint,repeat,o={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);paint(im.data,w,h);x.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c);const pot=(w&(w-1))===0&&(h&(h-1))===0,mip=(GL2||pot)&&!o.flat;t.magFilter=o.soft?THREE.LinearFilter:THREE.NearestFilter;t.minFilter=mip?(o.soft?THREE.LinearMipmapLinearFilter:THREE.NearestMipmapLinearFilter):o.soft?THREE.LinearFilter:THREE.NearestFilter;t.generateMipmaps=mip;t.flipY=false;t.premultiplyAlpha=false;if(R3&&o.aniso!==0)t.anisotropy=Math.min(o.aniso||4,R3.capabilities.getMaxAnisotropy());if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.cv=c;return t;
}
/* Painters work in a 32 x 32 space with fractional positions; the brush averages four samples per texel, so shapes come out rounded */
const CELL=32,TEXL=64,MG=32,COLS=8,cells={};
const put=(d,W,x,y,c,a=1)=>{const i=(y*W+x)*4;d[i]=clamp01(c[0])*255;d[i+1]=clamp01(c[1])*255;d[i+2]=clamp01(c[2])*255;d[i+3]=a*255};
/* tiling value noise: n(x,y) changes every unit, n.f(x,y,p,q) has p by q cells across the 32 units */
const noise2=(seed)=>{const r=makeRng(seed),t=Float32Array.from({length:CELL*CELL},()=>r()),at=(i,j)=>t[(((j%CELL)+CELL)%CELL)*CELL+((i%CELL)+CELL)%CELL],e=u=>u*u*(3-2*u);
  const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=e(x-i),v=e(y-j);return(at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v};
  n.f=(x,y,p,q=p)=>{const X=x/CELL*p,Y=y/CELL*q,i=Math.floor(X),j=Math.floor(Y),u=e(X-i),v=e(Y-j),w=(a,b)=>((a%p)+p)%p+(p%7),h=b=>((b%q)+q)%q+(q%5);return(at(w(i),h(j))*(1-u)+at(w(i+1),h(j))*u)*(1-v)+(at(w(i),h(j+1))*(1-u)+at(w(i+1),h(j+1))*u)*v};
  n.fbm=(x,y,p)=>n.f(x,y,p)*.55+n.f(x,y,p*2)*.29+n.f(x,y,p*4)*.16;return n};
/* one rounded block of a wall: 0 in the joint, 1 on the face, lit from the top left */
const block=(x,y,w,h,off=0,j=.9)=>{const r=Math.floor(y/h),X=x+(r&1?off:0),fx=((X%w)+w)%w,fy=((y%h)+h)%h,e=Math.min(fx,w-fx,fy,h-fy),k=smooth(.1,j,e);return{k,id:Math.floor(X/w),r,s:(.62+.38*k)*(1+.13*smooth(h*.55,0,fy)*k-.1*smooth(h*.55,h,fy))}};
const dot2=(x,y,a,b,r,s=.8)=>smooth(r+s,r-s,Math.hypot(x-a,y-b));
const FI=[.15,.11,.2];                                     /* ink for faces */
const eyes=(fn)=>(x,y)=>{for(const a of[10,22]){const c=fn(x-a,y,a<16?1:-1);if(c)return c}return null};
const pface=(eye,mouth)=>(x,y)=>{const c=eyes(eye)(x,y);if(c)return c;return mouth(x-16,y)};
const oval=(x,y,a,b)=>(x/a)**2+(y/b)**2<1;
const eyeOpen=(x,y,s=1)=>Math.abs(x)<4&&Math.abs(y-(7.4+x*x*.09+x*s*.05))<.75?[.3,.2,.2]:Math.abs(x)<4.2&&Math.abs(y-(10.7+x*x*.17))<.8?FI:oval(x,y-14.8,3.4,4)?(oval(x+.9,y-13.2,.95,1.1)?[1,1,1]:oval(x,y-15,2.3,3.3)?(oval(x,y-15.2,1.2,1.9)?FI:[.4,.26,.2]):[1,1,1]):null,smileM=(x,y)=>Math.abs(x)<4.6&&Math.abs(y-(25-x*x*.11))<.85?[.5,.18,.2]:null;
const PAINT={
  white:()=>()=>WHITE,
  grass:n=>(x,y)=>{const v=.8+n.fbm(x,y,4)*.3+n.f(x+Math.sin(y*.39)*.8,y,16,5)*.12;return[v*.95,v,v*.84]},
  sand:n=>(x,y)=>{const v=.87+n.fbm(x,y,4)*.16+Math.sin((y+Math.sin(x/32*6.283)*2)*.785)*.035;return[v*1.02,v,v*.95]},
  dirt:n=>(x,y)=>{const v=.8+n.fbm(x,y,4)*.3,p=smooth(.8,.9,n.f(x,y,9));return mulc([v*1.02,v,v*.94],1-p*.16)},
  crack:n=>(x,y)=>{const a=Math.abs((x+n.f(x,y,4)*12)%16-8),b=Math.abs((y+n.f(x+9,y+5,4)*12)%16-8);const e=Math.min(a,b);return mulc(WHITE,(.66+.3*smooth(.1,1.7,e))*(.94+n.fbm(x,y,4)*.14))},
  crag:n=>(x,y)=>{const s=n.f(x,y,3,9),q=n.fbm(x,y,4),v=.66+s*.34+q*.2-smooth(.12,0,Math.abs(n.f(x+7,y,2,6)-.5))*.2;return[v*1.02,v*.99,v*.98]},
  snow:n=>(x,y)=>{const v=.92+n.fbm(x,y,3)*.12;return[v*.97,v*.99,v*1.03]},
  pave:n=>(x,y)=>{const b=block(x,y,16,16,8,1.2);return mulc([1.01,1,.98],b.s*(.9+n(b.id+3,b.r+5)*.14)*(.94+n.fbm(x,y,4)*.12))},
  plank:n=>(x,y)=>{const i=Math.floor(x/8),f=x-i*8,e=Math.min(f,8-f),g=n.f(x*2.0,y,16,2);return mulc([.8,.55,.32],(.55+.45*smooth(0,.9,e))*(.86+n(i*3,3)*.2+g*.16)*(1+.08*smooth(3,0,f)))},
  leaf:n=>(x,y)=>{let v=.74+n.f(x,y,5)*.26+n.f(x,y,10)*.24;const h=smooth(.62,.86,n.f(x+3,y+2,9));v+=h*.16;return[v*(.96+h*.12),v,v*.84]},
  pine:n=>(x,y)=>{const z=(y+Math.abs(((x%8)+8)%8-4)*.9)%8,v=.7+.34*smooth(7.5,1,z)+n.f(x,y,8)*.14;return[v*.96,v,v*.97]},
  bark:n=>(x,y)=>{const g=n.f(x+Math.sin(y*.39)*1.2,y,9,2);return mulc([1.02,1,.95],.64+g*.44+n.f(x,y,8)*.1)},
  rock:n=>(x,y)=>{const v=.72+n.fbm(x,y,3)*.42;return[v,v,v*1.02]},
  shingle:n=>(x,y)=>{const r=Math.floor(y/8),X=x+(r&1)*4,i=Math.floor(X/8),fx=X-i*8-4,fy=y-r*8,lip=7.2-fx*fx*.16;return mulc(WHITE,(fy>lip?.58:.84+n(i,r)*.16+.12*smooth(6,1,fy)-.12*smooth(2.4,4,Math.abs(fx)))*1)},
  plaster:n=>(x,y)=>mulc(WHITE,(.94+n.fbm(x,y,3)*.1)*(1-.24*smooth(24,31,y))*(1+.03*smooth(8,0,y))),
  board:n=>(x,y)=>{const i=Math.floor(x/8),f=x-i*8,e=Math.min(f,8-f);return mulc(WHITE,(.6+.4*smooth(0,1,e))*(.88+n(i,4)*.14+n.f(x*2,y,16,2)*.1))},
  brick:n=>(x,y)=>{const b=block(x,y,16,8,8,1.1);return mulc([1.02,.99,.97],b.s*(.86+n(b.id,b.r)*.2)*(.95+n.f(x,y,8)*.1))},
  metal:n=>(x,y)=>{const f=((y%16)+16)%16,e=Math.min(f,16-f),r=dot2(x%8,f,4,3,.9,.6);return mulc(WHITE,(.66+.34*smooth(0,1.1,e))*(.9+.14*Math.sin(x/32*6.283+1)+.05*n.f(x,y,2,12))+r*.2)},
  window:()=>(x,y)=>{const e=Math.min(x,32-x,y,32-y);if(e<3.4)return mulc([1,.96,.88],.72+.28*smooth(0,1.6,e));if(Math.abs(x-16)<1.3||Math.abs(y-16)<1.3)return[.96,.92,.84];const g=y/32;let c=mixc([.62,.86,1],[.24,.5,.82],g);const s=smooth(3.4,1.2,Math.abs(((x+y*.8)%26)-9));c=mixc(c,[1,1,1],s*.5);return mulc(c,.8+.2*smooth(3.2,6,e))},
  door:()=>(x,y)=>{const e=Math.min(x,32-x,y);if(e<2.6)return mulc([.42,.27,.2],.7+.3*smooth(0,1.4,e));const d=dot2(x,y,25,18,1.9);if(d>.02)return mixc([.5,.36,.2],[1.05,.88,.42],d);const p=Math.min(Math.abs(x-16)-1,Math.abs(y-17)-1.1);const in_=smooth(0,1.4,Math.min(p,e-4.6));return mulc(WHITE,.68+.3*in_+.06*smooth(20,4,y))},
  arch:()=>(x,y)=>{const d=Math.hypot(x-16,Math.max(0,14.5-y));return d<10.4?mixc([.2,.16,.36],[.34,.26,.5],y/32):mulc(WHITE,.72+.26*smooth(10.4,13,d)-.06*smooth(25,32,y))},
  crowd:n=>(x,y)=>{const ry=Math.floor(y/8),X=x+(ry&1)*4,k=n(Math.floor(X/8)+ry*3,ry+9),c=[[1,.4,.4],[1,.84,.3],[.45,.8,.4],[.35,.7,.95],[.95,.8,.65],[.9,.4,.65]][Math.floor(k*5.99)],px=((X%8)+8)%8-4,py=((y%8)+8)%8,h=Math.hypot(px,py-2.7);if(h<2.35)return mulc([.98,.8,.63],1.05-h*.09);if(py>3.4&&oval(px,py-8,3.7,4))return mulc(c,1.02-Math.abs(px)*.06);return[.24,.19,.4]},
  hay:n=>(x,y)=>mulc([.95,.78,.38],.72+n.f(x+Math.sin(y*.6)*1.4,y,14,4)*.34+n.f(x,y,6,14)*.14),
  crystal:n=>(x,y)=>{const v=.82+.22*Math.sin((x*.6+y)/32*6.283)+n.f(x,y,3)*.16;return[v*.96,v,v*1.06]},
  cactus:n=>(x,y)=>{const f=((x%8)+8)%8-4,v=.76+.24*Math.cos(f*.78);return mixc([v*.97,v,v*.9],[1.1,1.08,.8],dot2(f,((y%8)+8)%8,0,4,.5,.7)*.8)},
  tuft:n=>(x,y)=>{let best=null;for(let i=0;i<6;i++){const X=(i*5.6+3+n(i,1)*2)%32,h=16+n(i,4)*14,w=(32-y)/h;if(w>1||w<0)continue;const c=X+Math.sin(w*1.8+i)*w*3.4*(i&1?1:-1);if(Math.abs(x-c)<(1-w)*2.5+.35)best=mulc([.96+.12*w,1,.9-.1*w],.6+w*.6+(i%3)*.05)}return best},
  flower:()=>(x,y)=>{for(const[a,b,c]of[[8,9,0],[23,13,1],[15,20,2]]){const d=Math.hypot(x-a,y-b),t=Math.atan2(y-b,x-a),R=4.2+.9*Math.cos(t*5);if(d<1.7)return[1,.8,.2];if(d<R)return mulc([[1,1,1],[1,.52,.7],[1,.86,.36]][c],.8+d*.05);if(Math.abs(x-a-Math.sin((y-b)*.2))<.7&&y>b)return[.32,.62,.3]}for(const[a,b,s]of[[10,27,1],[20,28,-1]])if(oval((x-a)+(y-b)*s*.6,(y-b),1.6,4))return[.36,.68,.32];return null},
  cap:n=>(x,y)=>{let k=0;for(const[a,b,r]of[[8,8,3.6],[22,14,4.6],[10,23,3.8],[27,27,2.6],[28,3,2]])k=Math.max(k,dot2(x,y,a,b,r,1));return mixc(mulc(WHITE,.86+n.f(x,y,4)*.16),[1.25,1.18,1.06],k)},
  face:()=>pface(eyeOpen,smileM),
  face_shut:()=>pface((x,y)=>Math.abs(x)<4.4&&Math.abs(y-15.4+x*x*.14)<1.05?FI:null,smileM),
  face_happy:()=>pface((x,y)=>Math.abs(x)<4.4&&Math.abs(y-(11.6+x*x*.24))<1.35?FI:null,(x,y)=>y>=20.4&&oval(x,y-20.4,6.2,6.4)?(y>24.2-Math.abs(x)*.1?[1,.46,.5]:[.45,.12,.16]):null),
  face_shock:()=>pface((x,y)=>{const d=Math.hypot(x/4.5,(y-13)/5.6);return d<1?(Math.hypot(x,y-13)<1.7?FI:d<.76?[1,1,1]:FI):null},(x,y)=>oval(x,y-24.6,3.2,4.2)?(y>25.4?[.9,.36,.42]:[.4,.1,.14]):null),
  face_angry:()=>pface((x,y,s)=>{if(Math.abs(x)<5&&Math.abs(y-(9+x*s*.6))<1.5)return FI;return y>9.6+x*s*.6&&oval(x,y-14.4,3,4.2)?(oval(x+1,y-13.4,.9,1)?[1,1,1]:FI):null},(x,y)=>{if(Math.abs(x)<5.8&&Math.abs(y-23.8)<2.6)return Math.abs(y-23.8)>1.7||Math.abs(x)>4.9||Math.abs(((x+18)%4)-2)<.36?[.24,.1,.12]:[1,1,1];return null}),
  face_talk:()=>pface(eyeOpen,(x,y)=>oval(x,y-23.6,4.3,3.7)?(y>24.8?[1,.46,.5]:[.45,.12,.16]):null),
  face_sad:()=>pface((x,y,s=1)=>Math.abs(x)<4.4&&Math.abs(y-(8.6-x*s*.42))<.95?FI:Math.abs(x)<4.3&&Math.abs(y-(12.6+x*x*.05))<.8?FI:y>12.6&&oval(x,y-15,3.2,3.4)?(oval(x+.8,y-14,.9,1)?[1,1,1]:oval(x,y-15.6,2.1,2.7)?FI:[1,1,1]):null,(x,y)=>Math.abs(x)<4.2&&Math.abs(y-(23.4+x*x*.12))<.85?[.45,.16,.18]:null),
  bark2:n=>(x,y)=>mulc(WHITE,.74+n.f(x,y,8,3)*.32),
  fabric:n=>(x,y)=>{const s=Math.floor(x/8)&1,f=((x%8)+8)%8-4;return mulc(s?[1,.99,.96]:[.95,.3,.33],.9+.12*Math.cos(f*.7)+n.f(x,y,8)*.04)},
  s_rest:()=>sign((x,y)=>{const a=Math.abs(x-16),k=y<15?Math.hypot(a-4.5,y-12.4)<5.4:a+(y-13)<10.6&&y<25;return k?(Math.hypot(a-6,y-10.5)<1.7&&x<16?[1,.8,.84]:[1,.3,.42]):null}),
  s_shop:()=>sign((x,y)=>y>12&&y<25&&Math.abs(x-16)<7.4+(y-12)*.08?[1,.68-.012*(y-12),.2]:Math.abs(Math.hypot(x-16,y-12.4)-4.4)<1.2&&y<13?[.4,.26,.36]:null),
  s_ranch:()=>sign((x,y)=>Math.hypot((x-16)/7.2,(y-17)/(y<17?10:8))<1?(Math.hypot(x-13,y-14)<2||Math.hypot(x-19.6,y-19)<2.2||Math.hypot(x-13.6,y-21.6)<1.4?[.4,.74,.36]:[1,.97,.88]):null,[1,.8,.25]),
  s_fusion:()=>sign((x,y)=>{const a=Math.hypot(x-12.4,y-16)<6.6,b=Math.hypot(x-19.6,y-16)<6.6;return a&&b?[1,1,1]:a?[1,.35,.55]:b?[.2,.62,1]:null}),
  s_factory:()=>sign((x,y)=>{const d=Math.hypot(x-16,y-16),a=Math.atan2(y-16,x-16);return d<3?null:d<7.8+2.6*smooth(-.3,.4,Math.cos(a*8))?[.38,.3,.58]:null},[1,.8,.25]),
  s_smith:()=>sign((x,y)=>{const a=(x-y),b=x+y-32;return Math.abs(a)<2.8&&b>-17&&b<9?(a<0?[.72,.8,.95]:[.92,.96,1]):Math.abs(b-10)<2.2&&Math.abs(a)<9?[.98,.74,.24]:Math.abs(a)<2.2&&b>11&&b<18?[.55,.33,.22]:null},[.36,.3,.44]),
  s_arcade:()=>sign((x,y)=>{const X=x-7,Y=y-9;if(X<0||Y<0||X>18||Y>14)return null;for(const[a,b]of[[4,3.4],[14,3.4],[4,10.6],[14,10.6],[9,7]])if(Math.hypot(X-a,Y-b)<2)return[.22,.12,.32];return[1,1,1]},[.95,.25,.45]),
  tile:n=>(x,y)=>{const b=block(x,y,16,16,0,1.1),k=(Math.floor(x/16)+Math.floor(y/16))&1;return mulc(WHITE,b.s*(k?1.02:.84)*(.96+n.fbm(x,y,3)*.07))},
  carpet:n=>(x,y)=>{const d=Math.abs((x%16)-8)+Math.abs((y%16)-8);return mulc(WHITE,(d<3?1.2:d<5?.84:.96)*(.92+n.f(x,y,16)*.14))},
  paper:n=>(x,y)=>{const f=((x%8)+8)%8;return mulc(WHITE,.92+.08*smooth(1,2.4,Math.abs(f-1))+.1*dot2(f,y%8,5,4,.7,.9)-.12*smooth(27,32,y))},
  books:n=>(x,y)=>{const r=Math.floor(y/8),k=Math.floor(x/2.667),fx=x/2.667-k,h=n(k,r),fy=y-r*8;if(fy>6.8)return[.42,.26,.16];if(fy<.6+h*2.2)return[.16,.1,.1];return mulc([[.78,.27,.27],[.27,.47,.74],[.88,.72,.36],[.32,.58,.37],[.57,.37,.68],[.88,.84,.77]][Math.floor(n(k+9,r+3)*5.99)],.72+.4*Math.sin(fx*3.14)+(Math.abs(fy-3.4)<.5?.16:0))},
  screen:n=>(x,y)=>{const e=Math.min(x,32-x,y,32-y);if(e<2.4)return mulc([.2,.2,.27],.6+.4*smooth(0,1.6,e));const k=n.f(x,y,6);return mixc([.08,.2,.42],[.4,1,.88],smooth(.35,.75,k))},
  slots:()=>(x,y)=>{if(x<3||x>29||y<4||y>21)return mulc([.88,.22,.34],.8+.2*smooth(0,3,Math.min(x,32-x,y,32-y)));const c=x<11.6?0:x<20.4?1:2,X=x-[7.3,16,24.7][c],Y=y-12.5;if(Math.abs(X)>4)return[.24,.12,.24];return Math.hypot(X,Y)<3.2?[[1,.3,.3],[1,.82,.2],[.3,.7,1]][c]:mulc([1,.98,.92],1-.1*Math.abs(Y)/8)},
  cardfelt:n=>(x,y)=>mulc([.17,.52,.33],.88+n.fbm(x,y,6)*.22),
  painting:n=>(x,y)=>{const e=Math.min(x,32-x,y,32-y);if(e<3.2)return mulc([.88,.68,.28],.65+.45*smooth(0,1.6,e)*smooth(3.6,2,e));const h=19+Math.sin(x*.4)*2.4;return y>h?mixc([.45,.72,.38],[.24,.48,.3],smooth(h,30,y)):mixc(mixc([.45,.7,.98],[.95,.9,.8],y/20),[1,.92,.55],dot2(x,y,22,9.5,3.6,1.2))},
  steel:()=>(x,y)=>mulc([.98,1,1.03],.84+.42*Math.exp(-(((x-14)/4)**2))+(x<14?.16:0)),
  wrap:()=>(x,y)=>{const a=Math.abs(((x+y)%8+8)%8-4),b=Math.abs(((x-y)%8+8)%8-4);return mulc(WHITE,.6+.5*smooth(.4,2.2,Math.min(a,b)))},
  bed:n=>(x,y)=>{const fx=x%16-8,fy=y%16-8;return mulc(WHITE,((Math.floor(x/16)+Math.floor(y/16))&1?.86:1.04)*(1-.0016*(fx*fx+fy*fy)))},
  brickfire:n=>(x,y)=>{const f=y>10-Math.cos((x-16)*.2)*2&&x>6.5&&x<25.5;if(f){const u=n.f(x,y,8,4)*9+(y-10)*.95-Math.abs(x-16)*.35;return y>28?[.3,.17,.14]:u>17?[1.1,.98,.5]:u>12?[1.1,.62,.16]:u>8.4?[.86,.24,.1]:[.2,.1,.12]}const b=block(x,y,16,8,8,1.1);return mulc([.74,.44,.37],b.s*(.9+n(b.id,b.r)*.16))},
  water:n=>(x,y)=>{const a=n.f(x+3*Math.sin(y/32*6.283),y,5),b=n.f(x,y+3*Math.sin(x/32*6.283),6),v=1-Math.min(1,Math.abs(a-b)*5);return mixc([.2,.52,.86],[.72,.94,1],v*v*.8)},
  fur:n=>(x,y)=>mulc(WHITE,.92+n.f(x,y,6)*.08+n.f(x,y,14,7)*.07),
  gold:n=>(x,y)=>mulc([1,.82,.28],.92+n.f(x,y,3)*.14)
};
function sign(fn,bg=[1,1,1]){return(x,y)=>{const d=Math.hypot(x-16,y-16);if(d>15.8)return null;if(d>13)return mulc([.98,.8,.32],.7+.35*smooth(16,13.4,d)+(y<16?.1:-.1));return fn(x,y)||mulc(bg,1.02-.012*d)}}
const CLAMPED=k=>/^(face|s_|window|door|arch|painting|screen|slots|brickfire|steel|tuft|flower)/.test(k);
let ATW=0,ATH=0;
/* paints one cell with its margin, stored at 80% so painters can go brighter than white (uLum puts it back); see-through texels borrow the colour next to them so edges stay clean */
function paintCell(d,W,cx,cy,f,wrap){
  const N=TEXL,q=CELL/N,o=new Float32Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let r=0,g=0,b=0,a=0;for(let s=0;s<4;s++){const c=f((x+.25+(s&1)*.5)*q,(y+.25+(s>>1)*.5)*q);if(c){r+=clamp01(c[0]*.8);g+=clamp01(c[1]*.8);b+=clamp01(c[2]*.8);a++}}const i=(y*N+x)*4;if(a){o[i]=r/a;o[i+1]=g/a;o[i+2]=b/a}o[i+3]=a/4}
  /* two texels wide, a little dirty, and only so many shades */
  if(wrap)for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){const q=[0,4,N*4,N*4+4],b=(y*N+x)*4,z=(((Math.imul(x*7349+y*9151+cx,2654435761)>>>0)%1000)/1000-.5)*.2;for(let c=0;c<3;c++){let v=0;for(const i of q)v+=o[b+i+c];v=v/4;v=Math.round((v+(v-.62)*.4)*(1+z)*26)/26;for(const i of q)o[b+i+c]=Math.max(0,Math.min(1,v))}}
  for(let k=0;k<10;k++){const m=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;if(o[i]+o[i+1]+o[i+2]+o[i+3]>0)continue;let r=0,g=0,b=0,n=0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v;if(X<0||Y<0||X>=N||Y>=N)continue;const j=(Y*N+X)*4;if(o[j]+o[j+1]+o[j+2]>0){r+=o[j];g+=o[j+1];b+=o[j+2];n++}}if(n)m.push(i,r/n,g/n,b/n)}if(!m.length)break;for(let j=0;j<m.length;j+=4){o[m[j]]=m[j+1];o[m[j]+1]=m[j+2];o[m[j]+2]=m[j+3]}}
  for(let y=-MG;y<N+MG;y++)for(let x=-MG;x<N+MG;x++){const X=wrap?(x+N)%N:Math.max(0,Math.min(N-1,x)),Y=wrap?(y+N)%N:Math.max(0,Math.min(N-1,y)),i=(Y*N+X)*4,j=((cy+MG+y)*W+cx+MG+x)*4;d[j]=o[i]*255;d[j+1]=o[i+1]*255;d[j+2]=o[i+2]*255;d[j+3]=o[i+3]*255}
}
const STR=TEXL+MG*2;
/* the sheet is made on first use, so any file loaded later can still add painters to PAINT */
const atlas=(()=>{const names=Object.keys(PAINT),spare=40;ATW=COLS*STR;let rows=Math.ceil((names.length+spare)/COLS);ATH=1;while(ATH<rows*STR)ATH*=2;
  const t=texture(ATW,ATH,(d,W)=>{names.forEach((k,i)=>{const cx=(i%COLS)*STR,cy=Math.floor(i/COLS)*STR;cells[k]=[cx,cy];paintCell(d,W,cx,cy,PAINT[k](noise2('tx'+k)),!CLAMPED(k))})});t.used=names.length;return t})();
/* add a painter later: addCell('lava',n=>(x,y)=>[r,g,b],{clamp:0}); returns the name */
function addCell(k,f,o={}){if(cells[k])return k;const i=atlas.used++;if((Math.floor(i/COLS)+1)*STR>ATH){console.warn('texture sheet is full',k);atlas.used--;cells[k]=cells.white;return k}const cx=(i%COLS)*STR,cy=Math.floor(i/COLS)*STR,x=atlas.cv.getContext('2d'),im=x.createImageData(STR,STR);PAINT[k]=f;cells[k]=[cx,cy];paintCell(im.data,STR,0,0,f(noise2('tx'+k)),!(o.clamp||CLAMPED(k)));x.putImageData(im,cx,cy);atlas.needsUpdate=true;return k}
const uvOf=(cell,u,v)=>{const c=cells[cell]||cells.white;return[(c[0]+MG+clamp01(u)*TEXL)/ATW,(c[1]+MG+clamp01(v)*TEXL)/ATH]};
const waterTex=texture(64,64,(d,W)=>{const f=PAINT.water(noise2('sea'));for(let y=0;y<64;y++)for(let x=0;x<64;x++)put(d,W,x,y,f(x/2,y/2))},true);
/* the room a mirror ball would see: bright sky, dark horizon, warm floor. Metal looks itself up in here by its normal */
U.uEnv.value=texture(64,64,(d,W)=>{for(let y=0;y<64;y++)for(let x=0;x<64;x++){const X=(x-31.5)/32,Y=(y-31.5)/32,w=Y+Math.sin(X*3)*.07;let c=w>.1?mixc([.95,.97,1],[.3,.5,.86],smooth(.1,1,w)):mixc([.2,.15,.18],[.78,.62,.46],smooth(.08,-1,w));c=mixc(c,[1,1,1],smooth(.24,.05,Math.hypot((X+.36)*1.1,Y-.55))*.95);c=mixc(c,[.75,.9,1],smooth(.12,0,Math.abs(X-.62+Y*.25))*smooth(-.4,.3,Y)*.6);put(d,W,x,y,c)}},false,{aniso:0,soft:1});
/* glow shapes for effects, 64px each with soft edges */
const FXC={},FXS=64;const fxTex=texture(512,320,(d,W)=>{const S={
  glow:(x,y,r)=>Math.max(0,1-r)**1.7,ring:(x,y,r)=>smooth(.56,.68,r)*smooth(.98,.86,r),flame:(x,y)=>smooth(.04,-.16,Math.abs(x)-(y<-.1?(y+1)*.62:.56*Math.sqrt(Math.max(0,1-((y+.1)/1.02)**2))))*(.75+.25*y),drop:(x,y)=>smooth(.06,-.08,Math.min(Math.hypot(x,(y-.25))-.55,y<.25?Math.max(Math.abs(x)-(y+.95)*.42,-1):9)),
  leaf:(x,y)=>{const a=(x+y)*.7,b=(x-y)*.7;return smooth(1.06,.86,Math.hypot(a/.92,b/.42))*(Math.abs(b)<.06?.6:1)},spark:(x,y)=>Math.max(0,1-Math.pow(Math.abs(x*y)*30,.7))*Math.max(0,1-Math.hypot(x,y))**.6,rock:(x,y,r)=>smooth(.06,-.06,r-.7-.14*Math.sin(Math.atan2(y,x)*3))*(.75-.25*(x+y)*.7),
  flake:(x,y,r)=>smooth(1,.85,r)*Math.max(...[0,1,2].map(i=>{const a=i*Math.PI/3;return smooth(.14,.04,Math.abs(x*Math.sin(a)-y*Math.cos(a)))})),swirl:(x,y,r)=>{const q=(Math.atan2(y,x)/6.283+r*1.4+2)%1;return smooth(.98,.8,r)*smooth(.02,.12,q)*smooth(.42,.3,q)},orb:(x,y,r)=>smooth(.95,.84,r)*(.4+.6*smooth(.4,.86,r)+.5*smooth(.3,0,Math.hypot(x+.3,y+.36))),heart:(x,y)=>{const a=Math.abs(x);return smooth(.05,-.07,y<.05?Math.hypot(a-.38,y+.2)-.46:(a+y-.86)*.8)},star:(x,y,r)=>smooth(.05,-.06,r-.42-.5*Math.max(0,Math.cos(Math.atan2(y,x)*5+Math.PI/2))),shadow:(x,y,r)=>Math.pow(smooth(1,.1,r),1.15),slash:(x,y)=>smooth(1,.9,Math.hypot(x,y+.1))*smooth(.88,1.02,Math.hypot(x,y+.42)),shard:(x,y)=>smooth(1,.84,Math.abs(x)*2.6+Math.abs(y))*(x>0?.72:1),fist:(x,y,r)=>smooth(.06,-.06,r-.5-.4*Math.abs(Math.cos(Math.atan2(y,x)*4))),eye:(x,y)=>smooth(.05,-.05,Math.abs(y)-.5*(1-x*x))*Math.max(smooth(.22,.3,Math.hypot(x,y)),smooth(.16,.09,Math.hypot(x,y))),bit:(x,y)=>Math.max(Math.abs(x),Math.abs(y))<.84?smooth(.02,.2,Math.sin((x+1)*4.7)*Math.sin((y+1)*4.7)):0,puff:(x,y,r)=>smooth(.1,-.18,Math.min(r-.62,Math.hypot(Math.abs(x)-.5,y-.15)-.42)),wand:(x,y)=>Math.max(Math.max(0,1-Math.pow(Math.abs(x*y)*18,.8))*Math.max(0,1-Math.hypot(x,y))**.5,smooth(.3,.1,Math.hypot(x,y))),beam:(x,y)=>Math.max(0,1-Math.abs(y)*1.2),note:(x,y)=>smooth(.05,-.05,Math.min(Math.hypot((x+.3)/1.2,y-.55)-.32,Math.max(Math.abs(x-.07)-.09,Math.abs(y+.1)-.7),Math.max(Math.abs(x-.3)-.3,Math.abs(y+.68-x*.3)-.15))),zed:(x,y)=>smooth(.05,-.05,Math.min(Math.max(Math.abs(x)-.68,Math.abs(Math.abs(y)-.62)-.17),Math.max(Math.abs(x+y)*.7-.16,Math.abs(y)-.75))),vein:(x,y)=>{const a=Math.abs(x),b=Math.abs(y);return smooth(.05,-.05,Math.min(Math.max(Math.abs(a-.32)-.12,.24-b,b-.84),Math.max(Math.abs(b-.32)-.12,.24-a,a-.84)))},
  blast:(x,y,r)=>{const a=Math.atan2(y,x);return smooth(.06,-.06,r-.5-.2*Math.abs(Math.sin(a*4.5+.4))-.26*Math.pow(Math.abs(Math.cos(a*3.5)),6))},
  smoke:(x,y,r)=>{const a=Math.atan2(y,x),q=r/(.74+.13*Math.sin(a*3+1)+.09*Math.sin(a*5));return Math.pow(Math.max(0,1-q*q),1.1)*.85},
  streak:(x,y)=>Math.pow(Math.max(0,1-Math.abs(x)),.7)*Math.max(0,1-Math.abs(y)*5),halo:(x,y,r)=>Math.max(0,1-Math.abs(r-.78)*6)
 };Object.entries(S).forEach(([k,f],i)=>{const cx=(i%8)*FXS,cy=(i>>3)*FXS;FXC[k]=[cx,cy];for(let y=0;y<FXS;y++)for(let x=0;x<FXS;x++){const X=(x-31.5)/31,Y=(y-31.5)/31;put(d,W,cx+x,cy+y,WHITE,clamp01(f(X,Y,Math.hypot(X,Y))))}})},false,{flat:1,aniso:0});
const ELFX={Fire:'flame',Water:'drop',Grass:'leaf',Earth:'rock',Wind:'swirl',Metal:'shard',Melee:'fist',Mental:'eye',Cyber:'bit',Magic:'wand',Dark:'orb',Normie:'puff'};

/* ---------- geometry builder ----------
   Everything comes out smooth: round parts carry round normals, and build() blends the normals of corners that meet
   at less than about 55 degrees. Pass {hard:1} to any builder call to keep its edges, {gloss:0..1} to set the shine. */
const GLOSS={metal:.72,plate:.6,gold:.85,steel:.95,crystal:.6,window:.45,water:.4,slots:.2,screen:.15};
class Geo{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.s=[];this.g=[];this.h=[];this.skip=[];this.ox=0;this.oy=0;this.oz=0;this.k=1;this.ry=0;this.map=uvOf;this.q=Geo.Q;this.gl=0;this.hd=0}
  at(x,y,z,k=1,ry=0){this.ox=x;this.oy=y;this.oz=z;this.k=k;this.ry=ry;this.cs=Math.cos(ry);this.sn=Math.sin(ry);return this}
  style(cell,o){this.gl=o&&o.gloss!=null?o.gloss:GLOSS[cell]||0;this.hd=o&&o.hard?1:0}
  v(a,n,u,c,s=0){let x=a[0],y=a[1],z=a[2],i=n[0],l=n[2];if(this.ry){const X=x*this.cs+z*this.sn,I=i*this.cs+l*this.sn;z=z*this.cs-x*this.sn;x=X;l=l*this.cs-i*this.sn;i=I}this.p.push(this.ox+x*this.k,this.oy+y*this.k,this.oz+z*this.k);this.n.push(i,n[1],l);this.u.push(u[0],u[1]);this.c.push(c[0],c[1],c[2]);this.s.push(s||0);this.g.push(this.gl);this.h.push(this.hd)}
  norm(a,b,c){const u0=b[0]-a[0],u1=b[1]-a[1],u2=b[2]-a[2],v0=c[0]-a[0],v1=c[1]-a[1],v2=c[2]-a[2],x=u1*v2-u2*v1,y=u2*v0-u0*v2,z=u0*v1-u1*v0,l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]}
  tri(a,b,c,cell,col,o={}){this.style(cell,o);let n=o.n||this.norm(a,b,c);if(o.out){const m=[(a[0]+b[0]+c[0])/3-o.out[0],(a[1]+b[1]+c[1])/3-o.out[1],(a[2]+b[2]+c[2])/3-o.out[2]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(q=>-q)}const t=o.uv||[[0,1],[1,1],[.5,0]];this.v(a,n,this.map(cell,...t[0]),col,o.s);this.v(b,n,this.map(cell,...t[1]),col,o.s);this.v(c,n,this.map(cell,...t[2]),col,o.s)}
  /* corners: bottom left, bottom right, top right, top left */
  quad(a,b,c,d,cell,col,o={}){this.style(cell,o);const t=o.uv||[0,0,1,1];const cs=Array.isArray(col[0])?col:[col,col,col,col],ss=o.sway?[0,0,o.sway,o.sway]:[o.s,o.s,o.s,o.s],n=o.n||this.norm(a,b,c),A=[t[0],t[3]],B=[t[2],t[3]],C=[t[2],t[1]],D=[t[0],t[1]];
    for(const[q,w,i]of[[a,A,0],[b,B,1],[c,C,2],[a,A,0],[c,C,2],[d,D,3]])this.v(q,o.ns?o.ns[i]:n,this.map(cell,w[0],w[1]),cs[i],ss[i])}
  /* flat outline as a fan, visible from both sides */
  fan(pts,cell,col,o={}){for(let i=1;i<pts.length-1;i++)this.tri(pts[0],pts[i],pts[i+1],cell,col,{...o,n:o.n||[0,.75,.66]})}
  ellipsoid(x,y,z,rx,ry,rz,cell,col,o={}){this.style(cell,o);
    const S=Math.max(4,Math.round((o.seg||8)*(o.hard?1:this.q))),Q=Math.max(2,Math.round((o.ring||5)*(o.hard?1:this.q))),a0=o.a0??-Math.PI,a1=o.a1??Math.PI,vr=o.vr||[0,1],rot=o.rot||0,cr=Math.cos(rot),sr=Math.sin(rot),lo=o.lo??-1.5708,hi=o.hi??1.5708;
    const P=(i,j)=>{const a=a0+(a1-a0)*i/S,b=lo+(hi-lo)*j/Q,X=Math.sin(a)*Math.cos(b),Y=Math.sin(b),Z=Math.cos(a)*Math.cos(b);let py=Y*ry,pz=Z*rz,ny=Y/ry,nz=Z/rz;if(rot){[py,pz]=[py*cr-pz*sr,py*sr+pz*cr];[ny,nz]=[ny*cr-nz*sr,ny*sr+nz*cr]}const nx=X/rx,l=Math.hypot(nx,ny,nz)||1;return{p:[x+X*rx,y+py,z+pz],n:[nx/l,ny/l,nz/l],u:[(a+Math.PI)/6.28318,vr[0]+(vr[1]-vr[0])*(1-(b+1.5708)/3.1416)]}};
    let R0=Array.from({length:S+1},(_,i)=>P(i,0));
    for(let j=0;j<Q;j++){const R1=Array.from({length:S+1},(_,i)=>P(i,j+1));for(let i=0;i<S;i++){const a=R0[i],b=R0[i+1],c=R1[i+1],d=R1[i];const t=(A,B,C)=>{const f=o.hard?this.norm(A.p,B.p,C.p):null;for(const V of[A,B,C])this.v(V.p,f||V.n,this.map(cell,...V.u),typeof col==='function'?col(V):col,o.s)};if(j>0||lo>-1.5)t(a,b,c);if(j<Q-1||hi<1.5)t(a,c,d)}R0=R1}
  }
  /* tapered tube between two points; r1 = 0 gives a cone; three or four sides stay a prism */
  limb(A,B,r0,r1,cell,col,o={}){this.style(cell,o);
    const n0=o.n||5,rd=n0>4&&!o.hard,N=rd?Math.max(6,Math.round(n0*this.q)):n0,d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d)||1,w=d.map(q=>q/L),h=Math.abs(w[1])>.9?[1,0,0]:[0,1,0];let e=[w[1]*h[2]-w[2]*h[1],w[2]*h[0]-w[0]*h[2],w[0]*h[1]-w[1]*h[0]];const el_=Math.hypot(...e);e=e.map(q=>q/el_);const f=[w[1]*e[2]-w[2]*e[1],w[2]*e[0]-w[0]*e[2],w[0]*e[1]-w[1]*e[0]];
    const F=o.flatten||1,at=(C,r,i)=>{const a=i/N*6.28318+(o.tw||0),c=Math.cos(a)*r*F,s=Math.sin(a)*r;return[C[0]+e[0]*c+f[0]*s,C[1]+e[1]*c+f[1]*s,C[2]+e[2]*c+f[2]*s]},sl=(r0-r1)/L,nr=i=>{const a=i/N*6.28318+(o.tw||0),c=Math.cos(a)/F,s=Math.sin(a),x=e[0]*c+f[0]*s+w[0]*sl,y=e[1]*c+f[1]*s+w[1]*sl,z=e[2]*c+f[2]*s+w[2]*sl,l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};const mid=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];const c2=o.col2||col;
    for(let i=0;i<N;i++){const a=at(A,r0,i),b=at(A,r0,i+1),c=at(B,r1,i+1),q=at(B,r1,i),u0=i/N,u1=(i+1)/N;let n=null,na,nb;
      if(rd){na=nr(i);nb=nr(i+1)}else{n=this.norm(a,b,r1>0?c:B);const m=[(a[0]+b[0])/2-A[0],(a[1]+b[1])/2-A[1],(a[2]+b[2])/2-A[2]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(x=>-x);na=nb=n}
      if(r1>0){for(const[P,U1,C,M]of[[a,[u0,1],col,na],[b,[u1,1],col,nb],[c,[u1,0],c2,nb],[a,[u0,1],col,na],[c,[u1,0],c2,nb],[q,[u0,0],c2,na]])this.v(P,M,this.map(cell,...U1),C,o.s)}
      else for(const[P,U1,C,M]of[[a,[u0,1],col,na],[b,[u1,1],col,nb],[B,[(u0+u1)/2,0],c2,rd?nr(i+.5):n]])this.v(P,M,this.map(cell,...U1),C,o.s);
      if(o.cap&&r1>0)this.tri(q,c,B,cell,c2,{...o,n:0,uv:0,out:mid});if(o.cap)this.tri(a,b,A,cell,col,{...o,n:0,uv:0,out:mid});if(o.cap)this.style(cell,o)}
  }
  box(x0,y0,z0,x1,y1,z1,cell,col,o={}){
    const step=o.step||1,face=(P,w,h)=>{const nu=Math.max(1,Math.round(w/step)),nv=Math.max(1,Math.round(h/step));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)this.quad(P(i/nu,j/nv),P((i+1)/nu,j/nv),P((i+1)/nu,(j+1)/nv),P(i/nu,(j+1)/nv),cell,col,o)};
    const X=x1-x0,Y=y1-y0,Z=z1-z0;face((u,v)=>[x0+u*X,y0+v*Y,z1],X,Y);face((u,v)=>[x1,y0+v*Y,z1-u*Z],Z,Y);face((u,v)=>[x0,y0+v*Y,z0+u*Z],Z,Y);if(o.back)face((u,v)=>[x1-u*X,y0+v*Y,z0],X,Y);if(!o.open)face((u,v)=>[x0+u*X,y1,z1-v*Z],X,Z)
  }
  /* a box with rounded edges: r is the rounding, faces carry the texture, colours may be a function of height 0..1 */
  rbox(x0,y0,z0,x1,y1,z1,r,cell,col,o={}){this.style(cell,o);
    r=Math.min(r,(x1-x0)/2-.001,(y1-y0)/2-.001,(z1-z0)/2-.001);const K=o.k||2,sp=o.step||1.2,C=typeof col==='function'?col:()=>col;
    const loop=[],corner=(cx,cz,a0)=>{for(let i=0;i<=K;i++){const a=a0+i/K*1.5708;loop.push([cx+Math.sin(a)*r,cz+Math.cos(a)*r,Math.sin(a),Math.cos(a)])}};corner(x0+r,z1-r,-1.5708);corner(x1-r,z1-r,0);corner(x1-r,z0+r,1.5708);corner(x0+r,z0+r,3.1416);loop.push(loop[0]);
    const V=[],nv=Math.max(1,Math.round((y1-y0-2*r)/sp));if(o.foot)V.push([y0,1,0]);else for(let i=0;i<=K;i++){const t=i/K*1.5708;V.push([y0+r-Math.cos(t)*r,Math.sin(t),-Math.cos(t)])}for(let i=1;i<nv;i++)V.push([y0+r+(y1-y0-2*r)*i/nv,1,0]);for(let i=0;i<=K;i++){const t=i/K*1.5708;V.push([y1-r+Math.sin(t)*r,Math.cos(t),Math.sin(t)])}
    let per=0;const S=loop.map((q,i)=>{if(i)per+=Math.hypot(q[0]-loop[i-1][0],q[1]-loop[i-1][1]);return per}),H=y1-y0,mx=(x0+x1)/2,mz=(z0+z1)/2;
    const P=(i,j)=>{const[lx,lz,nx,nz]=loop[i],[y,k,ny]=V[j],w=1-k;return{p:[lx-nx*r*w,y,lz-nz*r*w],n:[nx*k,ny,nz*k],y:(y-y0)/H}};
    for(let j=0;j<V.length-1;j++)for(let i=0;i<loop.length-1;i++){const L=S[i+1]-S[i];if(L<1e-5)continue;const n=L>r*2.2?Math.max(1,Math.round(L/sp)):1;for(let q=0;q<n;q++){const u0=q/n,u1=(q+1)/n,a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1),l=(A,B,t)=>({p:A.p.map((v,k)=>v+(B.p[k]-v)*t),n:A.n,y:A.y}),W4=n>1?[l(a,b,u0),l(a,b,u1),l(d,c,u1),l(d,c,u0)]:[a,b,c,d],s0=S[i]+L*u0,s1=S[i]+L*u1,f0=Math.floor(s0/sp+1e-4),uv=[[s0/sp-f0,1-a.y],[Math.min(1,s1/sp-f0),1-a.y],[Math.min(1,s1/sp-f0),1-c.y],[s0/sp-f0,1-c.y]];for(const k of[0,1,2,0,2,3])this.v(W4[k].p,W4[k].n,this.map(cell,uv[k][0],uv[k][1]),C(W4[k].y),o.s)}}
    const cap=(y,ny,j)=>{const top=loop.map((_,i)=>P(i,j));for(let i=0;i<top.length-1;i++)for(const q of[top[i],top[i+1],{p:[mx,y,mz]}])this.v(q.p,[0,ny,0],this.map(cell,(q.p[0]-x0)/(x1-x0),(q.p[2]-z0)/(z1-z0)),C(ny>0?1:0),o.s)};cap(y1,1,V.length-1);if(o.back)cap(y0,-1,0)
  }
  /* copy a finished template (from Geo.done) in here at the current place; cheap, already smooth */
  stamp(T,tint){const m=T.p.length/3,b=this.p.length/3,cs=this.ry?this.cs:1,sn=this.ry?this.sn:0;this.skip.push(b,b+m);
    for(let i=0;i<m;i++){const x=T.p[i*3],z=T.p[i*3+2],a=T.n[i*3],c=T.n[i*3+2];this.p.push(this.ox+(x*cs+z*sn)*this.k,this.oy+T.p[i*3+1]*this.k,this.oz+(z*cs-x*sn)*this.k);this.n.push(a*cs+c*sn,T.n[i*3+1],c*cs-a*sn);this.u.push(T.u[i*2],T.u[i*2+1]);if(tint)this.c.push(T.c[i*3]*tint[0],T.c[i*3+1]*tint[1],T.c[i*3+2]*tint[2]);else this.c.push(T.c[i*3],T.c[i*3+1],T.c[i*3+2]);this.s.push(T.s[i]);this.g.push(T.g[i]);this.h.push(1)}return this}
  /* blend the normals of corners that share a spot */
  weld(min=.57){
    const P=this.p,N=this.n,H=this.h,m=P.length/3,on=new Uint8Array(m).fill(1);for(let i=0;i<this.skip.length;i+=2)on.fill(0,this.skip[i],this.skip[i+1]);
    let sz=1;while(sz<m*2)sz*=2;const head=new Int32Array(sz).fill(-1),next=new Int32Array(m),Q=new Int32Array(m*3),out=[];
    for(let i=0;i<m;i++){if(!on[i])continue;const a=Q[i*3]=Math.round(P[i*3]*900),b=Q[i*3+1]=Math.round(P[i*3+1]*900),c=Q[i*3+2]=Math.round(P[i*3+2]*900),h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&(sz-1);next[i]=head[h];head[h]=i}
    for(let i=0;i<m;i++){if(!on[i]||H[i])continue;const a=Q[i*3],b=Q[i*3+1],c=Q[i*3+2],h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&(sz-1),x=N[i*3],y=N[i*3+1],z=N[i*3+2];let X=0,Y=0,Z=0,k=0;for(let j=head[h];j>=0;j=next[j]){if(H[j]||Q[j*3]!==a||Q[j*3+1]!==b||Q[j*3+2]!==c)continue;const u=N[j*3],v=N[j*3+1],w=N[j*3+2];if(u*x+v*y+w*z>min){X+=u;Y+=v;Z+=w;k++}}if(k>1){const l=Math.hypot(X,Y,Z)||1;out.push(i,X/l,Y/l,Z/l)}}
    for(let q=0;q<out.length;q+=4){const i=out[q]*3;N[i]=out[q+1];N[i+1]=out[q+2];N[i+2]=out[q+3]}this.skip=[0,m];return this
  }
  /* the middle of each triangle; big ones (walls, floors) keep true depth, marked by a 1 at the end */
  mids(){const p=this.p,o=new Float32Array(p.length/3*4);for(let i=0;i<p.length;i+=9){const x=(p[i]+p[i+3]+p[i+6])/3,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3,e=(a,b)=>Math.hypot(p[i+a]-p[i+b],p[i+a+1]-p[i+b+1],p[i+a+2]-p[i+b+2]),f=this.exact||Math.max(e(0,3),e(3,6),e(6,0))>.62?1:0;for(let k=0;k<3;k++){const j=(i/3+k)*4;o[j]=x;o[j+1]=y;o[j+2]=z;o[j+3]=f}}return o}
  build(){if(this.p.length)this.weld();const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));A('position',this.p,3);A('normal',this.n,3);A('uv',this.u,2);A('color',this.c,3);A('sway',this.s,1);A('gloss',this.g,1);A('cen',this.mids(),4);g.computeBoundingSphere();return g}
}
Geo.Q=1;
/* build a model once, smooth it, keep it for stamping */
const TPL={};Geo.done=(key,fn)=>{let t=TPL[key];if(!t){t=new Geo();t.at(0,0,0);fn(t);t.weld();TPL[key]=t}return t};
const worldMat=psMat(atlas,{stip:true}),plainMat=psMat(atlas),shadowMat=fxMat(fxTex,false),glowMat=fxMat(fxTex,true),solidMat=fxMat(fxTex,'solid'),softMat=fxMat(fxTex,'soft');
shadowMat.polygonOffset=true;shadowMat.polygonOffsetFactor=-2;shadowMat.polygonOffsetUnits=-4;
const fxUv=(cell,u,v)=>{const c=FXC[cell]||FXC.glow;return[(c[0]+.5+u*(FXS-1))/512,(c[1]+.5+v*(FXS-1))/320]};
const shadowGeo=(()=>{const g=new Geo();g.map=fxUv;g.quad([-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5],'shadow',[.05,.05,.16],{s:-1});return g.build()})();
const shadowMesh=s=>{const m=new THREE.Mesh(shadowGeo,shadowMat);m.scale.set(s*1.15,1,s*.86);m.position.y=.035;m.renderOrder=1;return m};

/* ---------- glowing particles, rewritten in place every frame ---------- */
const QUADX=[-1,1,1,-1,1,-1],QUADY=[-1,-1,1,-1,1,1];
class Glow{
  constructor(n=700,mat=glowMat){this.n=n;this.solid=mat!==glowMat;this.soft=mat===softMat;this.list=[];const g=this.g=new THREE.BufferGeometry();for(const[k,s]of[['position',3],['normal',3],['uv',2],['color',3],['sway',1]]){const a=new THREE.BufferAttribute(new Float32Array(n*6*s).fill(k==='sway'?-1:0),s);a.usage=THREE.DynamicDrawUsage;g.setAttribute(k,a)}this.mesh=new THREE.Mesh(g,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=5}
  add(o){if(this.list.length<this.n-1)this.list.push({vx:0,vy:0,vz:0,g:0,life:.6,max:o.life||.6,size:.3,grow:0,cell:'glow',col:WHITE,rot:0,spin:0,...o})}
  update(dt,cam){
    const e=cam.matrixWorld.elements,ax=e[0],ay=e[1],az=e[2],bx=e[4],by=e[5],bz=e[6],A=this.g.attributes,P=A.position.array,T=A.uv.array,C=A.color.array,W=A.sway.array,L=this.list;let i=0,k=0;
    for(let j=0;j<L.length;j++){const q=L[j];q.life-=dt;if(q.life<=0)continue;L[k++]=q;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.size=Math.max(0,q.size+q.grow*dt);q.rot+=q.spin*dt;
      const f=this.solid?1:Math.min(1,q.life/q.max*2.2),c=Math.cos(q.rot),s=Math.sin(q.rot),w=q.size*.5,h=w*(q.tall||1),cc=FXC[q.cell]||FXC.glow,sw=this.soft?-1-.4*(1-Math.min(1,q.life/q.max*1.5)*(q.a??1)):-1,r=q.col[0]*f,gg=q.col[1]*f,b_=q.col[2]*f;
      for(let v=0;v<6;v++){const a=QUADX[v],b=QUADY[v],X=(a*c-b*s)*w,Y=(a*s+b*c)*h;P[i*3]=q.x+ax*X+bx*Y;P[i*3+1]=q.y+ay*X+by*Y;P[i*3+2]=q.z+az*X+bz*Y;W[i]=sw;T[i*2]=(cc[0]+.5+(a+1)*.5*(FXS-1))/512;T[i*2+1]=(cc[1]+.5+(1-b)*.5*(FXS-1))/320;C[i*3]=r;C[i*3+1]=gg;C[i*3+2]=b_;i++}}
    L.length=k;this.g.setDrawRange(0,i);A.position.needsUpdate=A.uv.needsUpdate=A.color.needsUpdate=true;if(this.soft)A.sway.needsUpdate=true;
  }
}

/* ---------- output: scene into a multisampled picture, bloom from a small copy, then one soft pass to the page ----------
   lowW x lowH is the coordinate system of the label overlay (about 248 units high); the 3D picture has GLK pixels per unit. */
const GFX={lines:300,aa:0,bloom:1,blur:1,auto:true};
const POST={map:{value:null},bl:{value:null},uPix:{value:new THREE.Vector2()},uBloom:{value:.85},uSoft:{value:1}};
if(window.GFX_LOW)Object.assign(GFX,{lines:200,aa:0,auto:false});
let lowW=320,lowH=240,PXS=3,GLK=1,glW=0,glH=0,sceneRT=null,bloomRT=null;
function setGfx(o={}){Object.assign(GFX,o);fitGL(true)}
function fitGL(force){if(!R3)return;const h=Math.round(Math.min(innerHeight*Math.min(2,devicePixelRatio||1),GFX.lines)),w=Math.round(h*lowW/lowH);if(w===glW&&h===glH&&!force)return;glW=w;glH=h;GLK=h/lowH;R3.setPixelRatio(1);R3.setSize(w,h,false);
  for(const t of[sceneRT,bloomRT])if(t)t.dispose();const o={minFilter:THREE.LinearFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,generateMipmaps:false};if(GFX.hdr)o.type=THREE.HalfFloatType;   /* more than white: see cinema.js */
  sceneRT=GL2&&GFX.aa?new THREE.WebGLMultisampleRenderTarget(w,h,o):new THREE.WebGLRenderTarget(w,h,o);if(GL2&&GFX.aa)sceneRT.samples=Math.min(GFX.aa,R3.capabilities.maxSamples||4);if(GFX.depth&&!(GL2&&GFX.aa))sceneRT.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
  bloomRT=new THREE.WebGLRenderTarget(256,128,{...o,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,depthBuffer:false});if(window.cnFit)cnFit(w,h)}
/* battles: colour dimming on, a slightly stronger glow */
function sharp(on){POST.uBloom.value=on?1.15:.85;if(!on)U.uDim.value.set(1,1,1)}
function sizeGL(vw,vh){PXS=Math.max(1.35,Math.min(vw,vh)/248);lowW=Math.round(vw/PXS);lowH=Math.round(vh/PXS);fitGL()}
/* the label canvas has every real pixel; its drawing code keeps using lowW x lowH units */
function sizeView(cv,cx){const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);cx.setTransform(cv.width/lowW,0,0,cv.height/lowH,0,0);cx.lineJoin='round'}
const postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),postMesh=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const m=new THREE.Mesh(g);m.frustumCulled=false;return m})(),postScene=new THREE.Scene();postScene.add(postMesh);
const PVS='varying vec2 q; void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const brightMat=new THREE.ShaderMaterial({vertexShader:PVS,fragmentShader:`precision highp float;uniform sampler2D map;uniform vec2 uPix;varying vec2 q;
vec3 t(vec2 o){vec3 c=min(texture2D(map,q+o*uPix).rgb,vec3(1.));float m=max(c.r,max(c.g,c.b));return c*smoothstep(.72,1.05,m);}
void main(){gl_FragColor=vec4((t(vec2(-1.5,-1.5))+t(vec2(1.5,-1.5))+t(vec2(-1.5,1.5))+t(vec2(1.5,1.5)))*.25,1.);}`,uniforms:POST,depthTest:false,depthWrite:false});
const postMat=new THREE.ShaderMaterial({vertexShader:PVS,fragmentShader:`precision highp float;uniform sampler2D map,bl;uniform vec2 uPix;uniform float uBloom,uSoft,uDread;varying vec2 q;
${BAYER}
void main(){vec2 fc=floor(q/uPix);vec3 c=texture2D(map,(fc+.5)*uPix).rgb;
vec3 b=texture2D(bl,q,1.).rgb*.5+texture2D(bl,q,2.6).rgb*.5;c=1.-(1.-min(c,1.))*(1.-b*.3*uBloom);
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.84);c*=mix(vec3(.7,.88,1.12),vec3(1.03,1.,.94),smoothstep(.12,.75,l));c*=.84;c=min(c,vec3(.8)+(c-.8)*.45);   /* cold in the dark, warm in the light */
c=mix(c,c*c*(3.-2.*c),.55);
{float g=dot(c,vec3(.3,.59,.11)),D=uDread;vec3 r=vec3(g)*mix(vec3(1.06,.98,.9),vec3(.92,.86,.98),step(.5,D)*.4);c=mix(c,mix(r,c*vec3(1.12,.7,.66),smoothstep(.02,.22,c.r-max(c.g,c.b))),D*.86);c=mix(c,c*vec3(1.05,.86,.8)+vec3(.05,.0,.0)*q.y,smoothstep(.55,1.,D));c*=1.-D*.46;vec2 v=q-.5;c*=1.-smoothstep(.22,.82,length(v))*(.3+D*.75);}
c=floor(clamp(c,0.,1.)*31.+b4(fc)*.94)/31.;gl_FragColor=vec4(c,1.);}`,uniforms:POST,depthTest:false,depthWrite:false});
/* a slow computer gets a smaller picture. window.GFX_LOCK keeps the size */
let slowT=0,lastDraw=0;
function pace(){const n=performance.now(),d=n-lastDraw;lastDraw=n;if(!GFX.auto||window.GFX_LOCK||d>400||d<=0)return;if(d>27)slowT+=d;else slowT=Math.max(0,slowT-d*1.5);if(slowT>2600&&GFX.lines>220){slowT=0;setGfx({lines:GFX.lines>260?240:200})}}
function draw(scene,cam){if(!R3||!glW)return;pace();U.uRes.value.set(glW,glH);U.uPx.value=GLK;R3.info.reset();R3.setScissorTest(false);
  R3.setRenderTarget(sceneRT);R3.clear();R3.render(scene,cam);glPost(cam)}
/* everything after the scene. cinema.js puts its own in the place of this one */
function glPost(cam){
  POST.map.value=sceneRT.texture;POST.uPix.value.set(1/glW,1/glH);POST.uSoft.value=GFX.blur;
  postMesh.material=brightMat;R3.setRenderTarget(bloomRT);R3.render(postScene,postCam);
  POST.bl.value=bloomRT.texture;postMesh.material=postMat;R3.setRenderTarget(null);R3.setViewport(0,0,glW,glH);R3.render(postScene,postCam)}
const snapScene=new THREE.Scene(),snapCam=new THREE.PerspectiveCamera(24,1,.1,40);let snapRT=null,snapCv=null;
/* renders a model to a small transparent canvas, twice as large and then shrunk so the edges are smooth */
function snap(obj,size,o={}){
  const c=document.createElement('canvas');c.width=c.height=size;if(!R3)return c;const Z=size*2;
  if(!snapRT||snapRT.width!==Z){if(snapRT)snapRT.dispose();snapRT=new THREE.WebGLRenderTarget(Z,Z,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});snapCv=document.createElement('canvas');snapCv.width=snapCv.height=Z}
  const dim=U.uDim.value.clone(),keep=[U.uFog.value.x,U.uFog.value.y,U.uNight.value],amb=U.uAmb.value.clone(),sun=U.uSunC.value.clone(),par=obj.parent;U.uDim.value.set(1,1,1);U.uFog.value.set(900,999);U.uNight.value=0;U.uAmb.value.set(.34,.36,.5);U.uSunC.value.set(1.02,.94,.8);
  snapScene.add(obj);const y=o.y??.62,d=o.d??4.4;snapCam.position.set(0,y+(o.up??.75),d);snapCam.lookAt(0,y,0);const cc=new THREE.Color();R3.getClearColor(cc);const ca=R3.getClearAlpha();
  R3.setRenderTarget(snapRT);R3.setScissorTest(false);R3.setClearColor(0,0);R3.clear();R3.render(snapScene,snapCam);
  const b=new Uint8Array(Z*Z*4);R3.readRenderTargetPixels(snapRT,0,0,Z,Z,b);R3.setRenderTarget(null);R3.setClearColor(cc,ca);snapScene.remove(obj);if(par)par.add(obj);U.uFog.value.set(keep[0],keep[1]);U.uNight.value=keep[2];U.uDim.value.copy(dim);U.uAmb.value.copy(amb);U.uSunC.value.copy(sun);
  const x=snapCv.getContext('2d'),im=x.createImageData(Z,Z);for(let r=0;r<Z;r++)im.data.set(b.subarray((Z-1-r)*Z*4,(Z-r)*Z*4),r*Z*4);x.putImageData(im,0,0);const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(snapCv,0,0,size,size);return c;
}
