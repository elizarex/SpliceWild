/* A small PlayStation-style renderer on top of three.js.
   Low resolution, vertices snapped to the pixel grid, textures warped without perspective, 15-bit color with ordered dithering, fog. */
const clamp01=v=>Math.max(0,Math.min(1,v));
function rgb(h,s,l){h=(((h%360)+360)%360)/360;s/=100;l/=100;const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[f(h+1/3),f(h),f(h-1/3)]}
const hex=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mulc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const WHITE=[1,1,1];

const GLC=document.getElementById('gl');
let R3=null;try{R3=new THREE.WebGLRenderer({canvas:GLC,antialias:false,alpha:false,powerPreference:'high-performance'});R3.autoClear=false}catch(e){console.warn('WebGL is not available')}
const U={uRes:{value:new THREE.Vector2(320,240)},uTime:{value:0},uSun:{value:new THREE.Vector3(-.45,.85,.6)},uAmb:{value:new THREE.Vector3(.56,.56,.66)},uSunC:{value:new THREE.Vector3(.62,.58,.48)},uFog:{value:new THREE.Vector2(30,60)},uFogC:{value:new THREE.Color(0x88bbee)},uFocus:{value:new THREE.Vector4(0,0,0,0)},uNight:{value:0},uDim:{value:new THREE.Vector3(1,1,1)},uWarp:{value:1}};
const VS=`
attribute vec3 color; attribute float sway;
uniform vec2 uRes,uFog; uniform float uTime,uNight,uWarp; uniform vec3 uSun,uAmb,uSunC; uniform vec2 uScroll;
varying vec3 vC,vT; varying float vF,vD,vA;
void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  if(sway>0.) wp.x+=sin(uTime*2.2+wp.x*1.7+wp.z)*sway;
  vec4 p=projectionMatrix*viewMatrix*wp;
  vec2 g=uRes*.5; if(p.w>0.) p.xy=floor(p.xy/p.w*g+.5)/g*p.w;          /* vertex wobble */
  vec3 n=normalize(mat3(modelMatrix)*normal);
  vec3 lit=color*(uAmb+uSunC*max(dot(n,normalize(uSun)),0.));                /* lit once per vertex */
  vC=sway<-1.5?mix(lit,vec3(1.35,1.1,.62),uNight):sway<-.5?color:lit;       /* -1 always glows, -2 glows at night */
  float w=mix(1.,p.w,uWarp); vT=vec3((uv+uScroll)*w,w);                    /* affine texture mapping, switched off in battle */
  vA=clamp(1.-(-sway-1.)/.4,0.,1.);                                       /* smoke fades through its sway value */
  vF=sway<-.5&&sway>-1.5?0.:clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.); vD=p.w; gl_Position=p;
}`;
const BAYER=`float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);} float b4(vec2 a){return b2(.5*a)*.25+b2(a);}`;
const FS=`precision highp float;
uniform sampler2D map; uniform vec3 uFogC; uniform vec4 uFocus; uniform float uFade,uFlash,uStip,uDimK; uniform vec3 uDim; uniform vec2 uFace; varying vec3 vC,vT; varying float vF,vD; ${BAYER}
void main(){
  vec2 q=vT.xy/vT.z; if(uFace.x+uFace.y>0.&&q.x>.25&&q.x<.5&&q.y<.3333) q=vec2(q.x-.25+uFace.x*.25,q.y+uFace.y*.3333);   /* swap the painted face */
  vec4 t=texture2D(map,q); if(t.a<.5) discard; float b=b4(gl_FragCoord.xy);
  if(uFade>b+.001) discard;
  if(uStip>.5&&vD<uFocus.w-1.1&&distance(gl_FragCoord.xy,uFocus.xy)<uFocus.z&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.) discard;
  vec3 c=mix(mix(t.rgb*vC,uFogC,vF)*mix(vec3(1.),uDim,uDimK),vec3(1.),uFlash);
  gl_FragColor=vec4(floor(clamp(c,0.,1.)*31.+b)/31.,1.);
}`;
function psMat(map,o={}){return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,uniforms:{...U,map:{value:map},uFade:{value:0},uFlash:{value:0},uDimK:{value:o.dimK??1},uStip:{value:o.stip?1:0},uFace:{value:new THREE.Vector2()},uScroll:{value:new THREE.Vector2()}}})}
/* glows and shadows: additive or darkening quads */
const FXF=`precision highp float; uniform sampler2D map; varying vec3 vC,vT; varying float vF,vD,vA; ${BAYER}
void main(){vec4 t=texture2D(map,vT.xy/vT.z); float b=b4(gl_FragCoord.xy); gl_FragColor=MODE;}`;
const fxMat=(map,add)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FXF.replace('MODE',add==='soft'?'vec4(vC,t.a*vA)':add==='solid'?'vec4(floor(vC*31.+b)/31.,step(.35,t.a))':add?'vec4(floor(t.rgb*vC*t.a*(1.-vF)*31.+b)/31.,1.)':'vec4(vC*t.rgb,step(b+.04,t.a*.6)*.75)'),side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:add===true?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{...U,map:{value:map},uScroll:{value:new THREE.Vector2()}}});

/* ---------- textures: tiny, painted pixel by pixel ---------- */
function texture(w,h,paint,repeat){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);paint(im.data,w,h);x.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.flipY=false;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.cv=c;return t;
}
const CELL=32,COLS=8,cells={};
const put=(d,W,x,y,c,a=1)=>{const i=(y*W+x)*4;d[i]=clamp01(c[0])*255;d[i+1]=clamp01(c[1])*255;d[i+2]=clamp01(c[2])*255;d[i+3]=a*255};
const noise2=(seed)=>{const r=makeRng(seed),t=Array.from({length:CELL*CELL},()=>r());return(x,y)=>t[((y+CELL)%CELL)*CELL+(x+CELL)%CELL]};
const PAINT={
  white:()=>()=>WHITE,
  grass:n=>(x,y)=>{const v=n(x,y);return mulc(WHITE,v>.86?1.12:v<.16?.8:n(x>>1,y>>1)>.5?.98:.91)},
  sand:n=>(x,y)=>mulc(WHITE,.93+(n(x,y)>.8?.09:n(x,y)<.12?-.1:0)+Math.sin((y+Math.sin(x/5)*2)*.8)*.03),
  dirt:n=>(x,y)=>mulc(WHITE,n(x>>1,y>>1)>.82?.8:n(x,y)<.1?.86:.97+n(x>>2,y>>2)*.05),
  crack:n=>(x,y)=>{const a=Math.abs((x+Math.sin(y*.5)*4)%16-8),b=Math.abs((y+Math.sin(x*.4)*4)%16-8);return mulc(WHITE,a<.8||b<.7?.74:.93+n(x,y)*.09)},
  crag:n=>(x,y)=>mulc(WHITE,((x+y*2+Math.floor(n(x>>3,y>>3)*9))%13)<1?.76:.9+n(x>>1,y>>1)*.14),
  snow:n=>(x,y)=>mulc(WHITE,n(x,y)>.93?.88:.97+n(x>>2,y>>2)*.05),
  pave:n=>(x,y)=>{const o=(y>>4)&1?8:0,e=(y%16)<1||((x+o)%16)<1;return mulc(WHITE,e?.7:.92+n(((x+o)>>4)+3,(y>>4)+5)*.12+(n(x,y)>.9?-.07:0))},
  plank:n=>(x,y)=>{const e=(x%8)<1;return mulc([.76,.52,.3],e?.55:.9+n(x>>3,3)*.2+(n(x,y>>2)>.8?-.12:0))},
  leaf:n=>(x,y)=>{const v=n(x>>1,y>>1);return mulc(WHITE,v>.75?1.18:v<.3?.72:.94)},
  pine:n=>(x,y)=>mulc(WHITE,((y+(x%6<3?x%6:6-x%6))%8)<2?.7:.9+n(x>>1,y)*.2),
  bark:n=>(x,y)=>mulc(WHITE,(x+Math.floor(n(0,y>>2)*3))%6<2?.72:.92+n(x,y>>1)*.14),
  rock:n=>(x,y)=>mulc(WHITE,.8+n(x>>2,y>>2)*.2+n(x,y)*.12),
  shingle:n=>(x,y)=>{const o=(y>>3)&1?4:0;return mulc(WHITE,(y%8)===7?.6:((x+o)%8)===0?.72:.88+n((x+o)>>3,y>>3)*.2)},
  plaster:n=>(x,y)=>mulc(WHITE,y>28?.74:.94+n(x>>1,y>>1)*.07),
  board:n=>(x,y)=>mulc(WHITE,(x%8)<1?.6:.88+n(x>>3,y>>4)*.16+(n(x,y>>3)>.85?-.1:0)),
  brick:n=>(x,y)=>{const o=(y>>3)&1?8:0;return mulc(WHITE,(y%8)<1||((x+o)%16)<1?.62:.86+n((x+o)>>4,y>>3)*.2)},
  metal:n=>(x,y)=>mulc(WHITE,(y%16)<1?.6:(y%16)===2&&(x%8)===3?1.2:.82+(x%32)/32*.24),
  window:()=>(x,y)=>x<3||x>28||y<3||y>28?[.24,.18,.32]:x===15||x===16||y===15||y===16?[.95,.9,.8]:mixc([.42,.75,.95],[.85,.96,1],((x+y)%16)/16),
  door:()=>(x,y)=>x<3||x>28||y<3?[.26,.17,.2]:(x>22&&x<26&&y>15&&y<19)?[1,.85,.35]:mulc([1,1,1],(x%7)<1?.62:.88),
  arch:()=>(x,y)=>{const d=Math.hypot(x-15.5,Math.max(0,14-y));return d<11?[.2,.16,.36]:d<13?mulc(WHITE,.7):mulc(WHITE,.95)},
  crowd:n=>(x,y)=>{const ry=y>>3,X=x+(ry&1)*4,k=n((X>>3)+ry*3,ry),c=[[1,.4,.4],[1,.84,.3],[.45,.8,.4],[.35,.7,.95],[.95,.8,.65],[.9,.4,.65]][Math.floor(k*5.99)],px=X%8,py=y%8;return py<4&&px>1&&px<6?[.95,.78,.62]:py>=4&&px>0&&px<7?c:[.2,.16,.36]},
  hay:n=>(x,y)=>mulc([.93,.76,.35],.8+n(x,y>>1)*.3),
  crystal:()=>(x,y)=>mulc(WHITE,(x+y)%32<5?1.3:x>16?.78:.98),
  cactus:n=>(x,y)=>(x%6)===3&&(y%6)===2?[1,1,.8]:mulc(WHITE,(x%6)<1?.72:.95),
  tuft:n=>(x,y)=>{const k=x%8,h=10+n(x>>3,4)*18,w=(32-y)/h;if(w>1)return null;return Math.abs(k-4+Math.sin(w*2+(x>>3))*1.6)<(1-w)*3.6+.5?mulc(WHITE,.68+w*.55):null},
  flower:()=>(x,y)=>{for(const[a,b,c]of[[8,9,0],[23,13,1],[15,20,2]]){const d=Math.hypot(x-a,y-b);if(d<1.8)return[1,.8,.2];if(d<4.4)return[[1,1,1],[1,.55,.7],[1,.88,.4]][c];if(x===a&&y>b)return[.3,.6,.3]}return null},
  cap:n=>(x,y)=>{for(const[a,b,r]of[[8,8,4],[22,14,5],[10,23,4],[27,27,3]])if(Math.hypot(x-a,y-b)<r)return[1.2,1.15,1];return mulc(WHITE,.95)},
  face:()=>(x,y)=>{for(const a of[10,22]){if(Math.abs(x-a)<2.5&&Math.abs(y-14)<4)return x===a-1&&y<13?[1,1,1]:[.13,.1,.2]}if(y===23&&x>12&&x<20)return[.55,.25,.25];return null},
  face_shut:()=>(x,y)=>{for(const a of[10,22])if(Math.abs(x-a)<4&&Math.abs(y-15-Math.abs(x-a)*-.3)<1)return[.13,.1,.2];if(y===23&&x>12&&x<20)return[.55,.25,.25];return null},
  face_happy:()=>(x,y)=>{for(const a of[10,22])if(Math.abs(x-a)<4&&Math.abs(y-(11+Math.abs(x-a)*1.1))<1.3)return[.13,.1,.2];const q=Math.hypot((x-16)/6,(y-20)/5.4);if(q<1&&y>=20)return y>23?[1,.45,.5]:[.45,.12,.16];return null},
  face_shock:()=>(x,y)=>{for(const a of[10,22]){const d=Math.hypot((x-a)/4.4,(y-13)/5.4);if(d<1)return Math.hypot(x-a,y-13)<1.6?[.1,.08,.16]:d<.78?[1,1,1]:[.13,.1,.2]}return Math.hypot((x-16)/3.4,(y-24)/4.4)<1?[.4,.1,.14]:null},
  face_angry:()=>(x,y)=>{for(const a of[10,22]){const s=a<16?1:-1;if(Math.abs(x-a)<4.5&&Math.abs(y-(9+(x-a)*s*.55))<1.4)return[.2,.1,.12];if(Math.abs(x-a)<2.5&&y>11&&y<18)return[.13,.1,.2]}if(y>21&&y<26&&x>10&&x<22)return y===22||y===25||x%4===0?[.2,.08,.1]:[1,1,1];return null},
  face_talk:()=>(x,y)=>{for(const a of[10,22])if(Math.abs(x-a)<2.5&&Math.abs(y-14)<4)return x===a-1&&y<13?[1,1,1]:[.13,.1,.2];const q=Math.hypot((x-16)/4.4,(y-23)/3.6);return q<1?(y>24?[1,.45,.5]:[.45,.12,.16]):null},
  bark2:n=>(x,y)=>mulc(WHITE,.8+n(x>>1,y>>2)*.25),
  fabric:()=>(x,y)=>((x>>3)&1)?[1,1,1]:[.92,.3,.32],
  s_rest:()=>sign((x,y)=>{const a=Math.abs(x-15.5),k=y<15?Math.hypot(a-4.5,y-12)<5.6:a+(y-13)<11&&y<25;return k?[1,.3,.42]:null}),
  s_shop:()=>sign((x,y)=>y>12&&y<25&&Math.abs(x-15.5)<8?[1,.68,.2]:Math.abs(Math.hypot(x-15.5,y-12)-4.5)<1.2&&y<13?[.3,.2,.3]:null),
  s_ranch:()=>sign((x,y)=>Math.hypot((x-15.5)/7.4,(y-16.5)/9)<1?((x*3+y*5)%17<3?[.4,.72,.3]:[1,.96,.86]):null,[1,.8,.25]),
  s_fusion:()=>sign((x,y)=>{const a=Math.hypot(x-12,y-16)<6.6,b=Math.hypot(x-19,y-16)<6.6;return a&&b?[1,1,1]:a?[1,.35,.55]:b?[.2,.62,1]:null}),
  s_factory:()=>sign((x,y)=>{const d=Math.hypot(x-15.5,y-15.5),a=Math.atan2(y-15.5,x-15.5);return d<3?null:d<(Math.cos(a*8)>0?10.5:7.5)?[.36,.28,.55]:null},[1,.8,.25]),
  s_smith:()=>sign((x,y)=>{const a=x-y,b=x+y-31;return Math.abs(a)<2.6&&b>-17&&b<9?[.8,.88,1]:Math.abs(b-10)<2&&Math.abs(a)<9?[.95,.7,.2]:Math.abs(a)<2&&b>11&&b<18?[.5,.3,.2]:null},[.36,.3,.44]),
  s_arcade:()=>sign((x,y)=>{const X=x-7,Y=y-9;if(X<0||Y<0||X>17||Y>13)return null;for(const[a,b]of[[4,3],[13,3],[4,10],[13,10],[8.5,6.5]])if(Math.hypot(X-a,Y-b)<2)return[.2,.1,.3];return[1,1,1]},[.95,.25,.45]),
  tile:n=>(x,y)=>{const e=(x%16)<1||(y%16)<1,k=((x>>4)+(y>>4))&1;return mulc(WHITE,e?.7:k?1:.82)},
  carpet:n=>(x,y)=>{const d=Math.abs((x%16)-8)+Math.abs((y%16)-8);return mulc(WHITE,d<3?1.25:d<5?.8:.94+n(x,y)*.1)},
  paper:n=>(x,y)=>mulc(WHITE,(x%8)<2?.88:((x%8)===5&&(y%8)===3)?1.12:1),
  books:n=>(x,y)=>{const r=y>>3,k=x>>1,h=n(k,r);if((y%8)===7)return[.36,.22,.14];if((y%8)<h*2.2)return[.14,.09,.08];return[[.75,.25,.25],[.25,.45,.7],[.85,.7,.35],[.3,.55,.35],[.55,.35,.65],[.85,.82,.75]][Math.floor(n(k+9,r+3)*5.99)].map(v=>v*((x&1)?1:.86))},
  screen:n=>(x,y)=>{if(x<2||x>29||y<2||y>29)return[.12,.12,.16];const k=n(x>>2,y>>2);return y%2?mulc(k>.6?[.3,1,.8]:k>.3?[.2,.5,.9]:[.1,.2,.4],1):[.06,.1,.2]},
  slots:()=>(x,y)=>{if(x<3||x>28||y<4||y>20)return[.85,.2,.32];if(x===11||x===20)return[.2,.1,.2];const c=x<11?0:x<20?1:2,X=x-[7,15.5,24][c],Y=y-12;return Math.hypot(X,Y)<3.4?[[1,.3,.3],[1,.82,.2],[.3,.7,1]][c]:[1,.98,.92]},
  cardfelt:n=>(x,y)=>mulc([.16,.5,.32],.9+n(x,y)*.18),
  painting:n=>(x,y)=>x<3||x>28||y<3||y>28?[.8,.62,.25]:y>19+Math.sin(x*.4)*3?[.35,.62,.35]:Math.hypot(x-22,y-9)<4?[1,.9,.5]:[.55,.78,.95],
  steel:()=>(x,y)=>mulc(WHITE,x<14?1.06:x<17?1.28:.84),
  wrap:()=>(x,y)=>mulc(WHITE,((x+y)%8<4)!==((x-y+64)%8<4)?1.1:.62),
  bed:()=>(x,y)=>mulc(WHITE,((x>>3)+(y>>3))&1?.82:1.05),
  brickfire:n=>(x,y)=>{const f=y>10&&x>7&&x<24;return f?(y>26?[.25,.14,.12]:n(x>>1,y>>1)>.45?[1,.6,.15]:[.9,.25,.08]):mulc([.7,.42,.36],(y%8)<1||((x+((y>>3)&1)*8)%16)<1?.6:.95)},
  water:n=>(x,y)=>{const v=Math.sin(x*.39+Math.sin(y*.39)*1.6)+Math.sin(y*.59+x*.2);return v>1.35?[.72,.93,1]:v>.5?[.32,.68,.92]:[.24,.6,.88]},
  fur:n=>(x,y)=>mulc(WHITE,.92+n(x>>1,y>>1)*.13),
  gold:()=>(x,y)=>mulc([1,.82,.25],(x+y)%16<4?1.2:.95)
};
function sign(fn,bg=[1,1,1]){return(x,y)=>{const d=Math.hypot(x-15.5,y-15.5);if(d>15.8)return null;if(d>13.6)return[.16,.12,.26];return fn(x,y)||bg}}
const atlas=texture(256,256,(d,W)=>{Object.keys(PAINT).forEach((k,i)=>{const cx=(i%COLS)*CELL,cy=Math.floor(i/COLS)*CELL;cells[k]=[cx,cy];const f=PAINT[k](noise2('tx'+k));for(let y=0;y<CELL;y++)for(let x=0;x<CELL;x++){const c=f(x,y);c?put(d,W,cx+x,cy+y,c):put(d,W,cx+x,cy+y,[.5,.5,.5],0)}})});
const uvOf=(cell,u,v)=>{const c=cells[cell];return[(c[0]+.5+clamp01(u)*(CELL-1))/256,(c[1]+.5+clamp01(v)*(CELL-1))/256]};
const waterTex=texture(32,32,(d,W)=>{const f=PAINT.water();for(let y=0;y<32;y++)for(let x=0;x<32;x++)put(d,W,x,y,f(x,y))},true);
/* glow shapes for effects, 32px each */
const FXC={};const fxTex=texture(256,128,(d,W)=>{const S={
  glow:(x,y,r)=>Math.max(0,1-r)**1.6,ring:(x,y,r)=>r>.62&&r<.95?1:0,flame:(x,y)=>Math.abs(x)<(y<-.1?(y+1)*.62:.56*Math.sqrt(Math.max(0,1-((y+.1)/1.02)**2)))?.7+.3*y:0,drop:(x,y)=>Math.hypot(x,(y-.25))<.55||(y<.25&&Math.abs(x)<(y+.95)*.42)?1:0,
  leaf:(x,y)=>{const a=(x+y)*.7,b=(x-y)*.7;return Math.hypot(a/.92,b/.42)<1?(Math.abs(b)<.06?.5:1):0},spark:(x,y)=>Math.abs(x)*Math.abs(y)<.02&&Math.abs(x)+Math.abs(y)<.98?1:0,rock:(x,y,r)=>r<.7+.16*Math.sin(Math.atan2(y,x)*3)?.65+.35*(x<0||y<0):0,
  flake:(x,y,r)=>r<.95&&[0,1,2].some(i=>{const a=i*Math.PI/3;return Math.abs(x*Math.sin(a)-y*Math.cos(a))<.09})?1:0,swirl:(x,y,r)=>r<.95&&((Math.atan2(y,x)/6.283+r*1.4+2)%1)<.36?1:0,orb:(x,y,r)=>r<.9?(r>.6?1:.45):0,heart:(x,y)=>{const a=Math.abs(x);return(y<.05?Math.hypot(a-.38,y+.2)<.46:a+y<.86)?1:0},star:(x,y,r)=>r<.42+.5*Math.max(0,Math.cos(Math.atan2(y,x)*5+Math.PI/2))?1:0,shadow:(x,y,r)=>r<.96?1:0,slash:(x,y)=>{const a=Math.hypot(x,y+.1),b=Math.hypot(x+.0,y+.42);return a<.97&&b>.92?1:0},shard:(x,y)=>Math.abs(x)*2.6+Math.abs(y)<.95?(x>0?.7:1):0,fist:(x,y,r)=>{const a=Math.atan2(y,x);return r<.5+.4*Math.abs(Math.cos(a*4))?1:0},eye:(x,y)=>{const e=Math.abs(y)<.5*(1-x*x);return e&&Math.hypot(x,y)>.26||Math.hypot(x,y)<.13?1:0},bit:(x,y)=>Math.max(Math.abs(x),Math.abs(y))<.8&&((Math.floor((x+1)*3)+Math.floor((y+1)*3))%2===0)?1:0,puff:(x,y,r)=>r<.62||Math.hypot(Math.abs(x)-.5,y-.15)<.42?1:0,wand:(x,y)=>Math.abs(x)*Math.abs(y)<.035&&Math.abs(x)+Math.abs(y)<.98||Math.hypot(x,y)<.2?1:0,beam:(x,y)=>Math.max(0,1-Math.abs(y)*1.2),note:(x,y)=>Math.hypot((x+.3)/1.2,y-.55)<.34||(x>-.02&&x<.16&&y>-.8&&y<.6)||(x>0&&x<.6&&y>-.85&&y<-.5+x*.3)?1:0,zed:(x,y)=>Math.abs(x)<.7&&(y<-.45&&y>-.8||y>.45&&y<.8||Math.abs(x+y)<.24&&Math.abs(y)<.8)?1:0,vein:(x,y)=>{const a=Math.abs(x),b=Math.abs(y);return a<.85&&b<.85&&(Math.abs(a-.32)<.13&&b>.24||Math.abs(b-.32)<.13&&a>.24)?1:0},
  blast:(x,y,r)=>{const a=Math.atan2(y,x);return r<.5+.2*Math.abs(Math.sin(a*4.5+.4))+.26*Math.pow(Math.abs(Math.cos(a*3.5)),6)?1:0},
  smoke:(x,y,r)=>{const a=Math.atan2(y,x),q=r/(.74+.13*Math.sin(a*3+1)+.09*Math.sin(a*5));return Math.pow(Math.max(0,1-q*q),1.1)*.85},
  streak:(x,y)=>Math.pow(Math.max(0,1-Math.abs(x)),.7)*Math.max(0,1-Math.abs(y)*5),halo:(x,y,r)=>Math.max(0,1-Math.abs(r-.78)*6)
 };Object.entries(S).forEach(([k,f],i)=>{const cx=(i%8)*32,cy=(i>>3)*32;FXC[k]=[cx,cy];for(let y=0;y<32;y++)for(let x=0;x<32;x++){const X=(x-15.5)/15.5,Y=(y-15.5)/15.5;put(d,W,cx+x,cy+y,WHITE,clamp01(f(X,Y,Math.hypot(X,Y))))}})});
const ELFX={Fire:'flame',Water:'drop',Grass:'leaf',Earth:'rock',Wind:'swirl',Metal:'shard',Melee:'fist',Mental:'eye',Cyber:'bit',Magic:'wand',Dark:'orb',Normie:'puff'};

/* ---------- geometry builder ---------- */
class Geo{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.s=[];this.ox=0;this.oy=0;this.oz=0;this.k=1;this.ry=0;this.map=uvOf}
  at(x,y,z,k=1,ry=0){this.ox=x;this.oy=y;this.oz=z;this.k=k;this.ry=ry;this.cs=Math.cos(ry);this.sn=Math.sin(ry);return this}
  v(a,n,u,c,s=0){let[x,y,z]=a,[i,j,l]=n;if(this.ry){[x,z]=[x*this.cs+z*this.sn,z*this.cs-x*this.sn];[i,l]=[i*this.cs+l*this.sn,l*this.cs-i*this.sn]}this.p.push(this.ox+x*this.k,this.oy+y*this.k,this.oz+z*this.k);this.n.push(i,j,l);this.u.push(u[0],u[1]);this.c.push(c[0],c[1],c[2]);this.s.push(s)}
  norm(a,b,c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(q=>q/l)}
  tri(a,b,c,cell,col,o={}){let n=o.n||this.norm(a,b,c);if(o.out){const m=[(a[0]+b[0]+c[0])/3-o.out[0],(a[1]+b[1]+c[1])/3-o.out[1],(a[2]+b[2]+c[2])/3-o.out[2]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(q=>-q)}const t=o.uv||[[0,1],[1,1],[.5,0]];this.v(a,n,this.map(cell,...t[0]),col,o.s);this.v(b,n,this.map(cell,...t[1]),col,o.s);this.v(c,n,this.map(cell,...t[2]),col,o.s)}
  /* corners: bottom left, bottom right, top right, top left */
  quad(a,b,c,d,cell,col,o={}){const t=o.uv||[0,0,1,1];const cs=Array.isArray(col[0])?col:[col,col,col,col],ss=o.sway?[0,0,o.sway,o.sway]:[o.s,o.s,o.s,o.s],n=o.n||this.norm(a,b,c),A=[t[0],t[3]],B=[t[2],t[3]],C=[t[2],t[1]],D=[t[0],t[1]];
    for(const[q,w,i]of[[a,A,0],[b,B,1],[c,C,2],[a,A,0],[c,C,2],[d,D,3]])this.v(q,o.ns?o.ns[i]:n,this.map(cell,w[0],w[1]),cs[i],ss[i])}
  /* flat outline as a fan, visible from both sides */
  fan(pts,cell,col,o={}){for(let i=1;i<pts.length-1;i++)this.tri(pts[0],pts[i],pts[i+1],cell,col,{...o,n:o.n||[0,.75,.66]})}
  ellipsoid(x,y,z,rx,ry,rz,cell,col,o={}){
    const S=o.seg||8,Q=o.ring||5,a0=o.a0??-Math.PI,a1=o.a1??Math.PI,vr=o.vr||[0,1],rot=o.rot||0,cr=Math.cos(rot),sr=Math.sin(rot),lo=o.lo??-1.5708,hi=o.hi??1.5708;
    const P=(i,j)=>{const a=a0+(a1-a0)*i/S,b=lo+(hi-lo)*j/Q,X=Math.sin(a)*Math.cos(b),Y=Math.sin(b),Z=Math.cos(a)*Math.cos(b);let py=Y*ry,pz=Z*rz,ny=Y/ry,nz=Z/rz;if(rot){[py,pz]=[py*cr-pz*sr,py*sr+pz*cr];[ny,nz]=[ny*cr-nz*sr,ny*sr+nz*cr]}const n=[X/rx,ny,nz],l=Math.hypot(...n)||1;return{p:[x+X*rx,y+py,z+pz],n:n.map(q=>q/l),u:[(a+Math.PI)/6.28318,vr[0]+(vr[1]-vr[0])*(1-(b+1.5708)/3.1416)]}};
    for(let j=0;j<Q;j++)for(let i=0;i<S;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);const t=(A,B,C)=>{const f=o.flat?this.norm(A.p,B.p,C.p):null;for(const V of[A,B,C])this.v(V.p,f||V.n,this.map(cell,...V.u),typeof col==='function'?col(V):col,o.s)};if(j>0||lo>-1.5)t(a,b,c);if(j<Q-1||hi<1.5)t(a,c,d)}
  }
  /* tapered prism between two points; r1 = 0 gives a cone */
  limb(A,B,r0,r1,cell,col,o={}){
    const N=o.n||5,d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d)||1,w=d.map(q=>q/L),h=Math.abs(w[1])>.9?[1,0,0]:[0,1,0];let e=[w[1]*h[2]-w[2]*h[1],w[2]*h[0]-w[0]*h[2],w[0]*h[1]-w[1]*h[0]];const el_=Math.hypot(...e);e=e.map(q=>q/el_);const f=[w[1]*e[2]-w[2]*e[1],w[2]*e[0]-w[0]*e[2],w[0]*e[1]-w[1]*e[0]];
    const at=(C,r,i)=>{const a=i/N*6.28318+(o.tw||0),c=Math.cos(a)*r*(o.flatten||1),s=Math.sin(a)*r;return[C[0]+e[0]*c+f[0]*s,C[1]+e[1]*c+f[1]*s,C[2]+e[2]*c+f[2]*s]};const mid=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];const c2=o.col2||col;
    for(let i=0;i<N;i++){const a=at(A,r0,i),b=at(A,r0,i+1),c=at(B,r1,i+1),q=at(B,r1,i),u0=i/N,u1=(i+1)/N;let n=this.norm(a,b,r1>0?c:B);const m=[(a[0]+b[0])/2-A[0],(a[1]+b[1])/2-A[1],(a[2]+b[2])/2-A[2]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(x=>-x);
      if(r1>0){for(const[P,U1,C]of[[a,[u0,1],col],[b,[u1,1],col],[c,[u1,0],c2],[a,[u0,1],col],[c,[u1,0],c2],[q,[u0,0],c2]])this.v(P,n,this.map(cell,...U1),C,o.s)}
      else for(const[P,U1,C]of[[a,[u0,1],col],[b,[u1,1],col],[B,[(u0+u1)/2,0],c2]])this.v(P,n,this.map(cell,...U1),C,o.s);
      if(o.cap&&r1>0)this.tri(q,c,B,cell,c2,{out:mid,s:o.s});if(o.cap)this.tri(a,b,A,cell,col,{out:mid,s:o.s})}
  }
  box(x0,y0,z0,x1,y1,z1,cell,col,o={}){
    const step=o.step||1,face=(P,w,h)=>{const nu=Math.max(1,Math.round(w/step)),nv=Math.max(1,Math.round(h/step));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)this.quad(P(i/nu,j/nv),P((i+1)/nu,j/nv),P((i+1)/nu,(j+1)/nv),P(i/nu,(j+1)/nv),cell,col,o)};
    const X=x1-x0,Y=y1-y0,Z=z1-z0;face((u,v)=>[x0+u*X,y0+v*Y,z1],X,Y);face((u,v)=>[x1,y0+v*Y,z1-u*Z],Z,Y);face((u,v)=>[x0,y0+v*Y,z0+u*Z],Z,Y);if(o.back)face((u,v)=>[x1-u*X,y0+v*Y,z0],X,Y);if(!o.open)face((u,v)=>[x0+u*X,y1,z1-v*Z],X,Z)
  }
  build(){const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));A('position',this.p,3);A('normal',this.n,3);A('uv',this.u,2);A('color',this.c,3);A('sway',this.s.map(x=>x||0),1);g.computeBoundingSphere();return g}
}
const worldMat=psMat(atlas,{stip:true}),plainMat=psMat(atlas),waterMat=psMat(waterTex),shadowMat=fxMat(fxTex,false),glowMat=fxMat(fxTex,true),solidMat=fxMat(fxTex,'solid'),softMat=fxMat(fxTex,'soft');
const fxUv=(cell,u,v)=>{const c=FXC[cell];return[(c[0]+.5+u*31)/256,(c[1]+.5+v*31)/128]};
const shadowGeo=(()=>{const g=new Geo();g.map=fxUv;g.quad([-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5],'shadow',[.08,.06,.2],{s:-1});return g.build()})();
const shadowMesh=s=>{const m=new THREE.Mesh(shadowGeo,shadowMat);m.scale.set(s,1,s*.7);m.position.y=.03;m.renderOrder=1;return m};

/* ---------- glowing particles, redrawn every frame ---------- */
class Glow{
  constructor(n=700,mat=glowMat){this.n=n;this.solid=mat!==glowMat;this.soft=mat===softMat;this.list=[];const g=this.g=new THREE.BufferGeometry();for(const[k,s]of[['position',3],['normal',3],['uv',2],['color',3],['sway',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*6*s).fill(k==='sway'?-1:0),s));this.mesh=new THREE.Mesh(g,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=5}
  add(o){if(this.list.length<this.n-1)this.list.push({vx:0,vy:0,vz:0,g:0,life:.6,max:o.life||.6,size:.3,grow:0,cell:'glow',col:WHITE,rot:0,spin:0,...o})}
  update(dt,cam){
    const e=cam.matrixWorld.elements,rx=[e[0],e[1],e[2]],uy=[e[4],e[5],e[6]],P=this.g.attributes.position.array,T=this.g.attributes.uv.array,C=this.g.attributes.color.array;let i=0;
    this.list=this.list.filter(q=>{q.life-=dt;if(q.life<=0)return false;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.size=Math.max(0,q.size+q.grow*dt);q.rot+=q.spin*dt;return true});
    for(const q of this.list){const f=this.solid?1:Math.min(1,q.life/q.max*2.2),c=Math.cos(q.rot),s=Math.sin(q.rot),w=q.size*.5,h=w*(q.tall||1);
      for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const X=(a*c-b*s)*w,Y=(a*s+b*c)*h;P[i*3]=q.x+rx[0]*X+uy[0]*Y;P[i*3+1]=q.y+rx[1]*X+uy[1]*Y;P[i*3+2]=q.z+rx[2]*X+uy[2]*Y;if(this.soft)this.g.attributes.sway.array[i]=-1-.4*(1-Math.min(1,q.life/q.max*1.5)*(q.a??1));const u=fxUv(q.cell,(a+1)/2,(1-b)/2);T[i*2]=u[0];T[i*2+1]=u[1];C[i*3]=q.col[0]*f;C[i*3+1]=q.col[1]*f;C[i*3+2]=q.col[2]*f;i++}}
    this.g.setDrawRange(0,i);for(const k of this.soft?['position','uv','color','sway']:['position','uv','color'])this.g.attributes[k].needsUpdate=true;
  }
}

/* ---------- output size and pictures for the menus ---------- */
let lowW=320,lowH=240,PXS=3,GLK=1;   /* GLK: how much sharper than the pixel overlay the 3D picture is */
function sharp(on){const k=on?Math.max(1,Math.min(2.2,PXS/1.6)):1;U.uWarp.value=on?0:1;if(k!==GLK){GLK=k;if(R3)R3.setSize(Math.round(lowW*k),Math.round(lowH*k),false)}if(!on)U.uDim.value.set(1,1,1)}
function sizeGL(vw,vh){PXS=Math.max(1.35,Math.min(vw,vh)/248);lowW=Math.round(vw/PXS);lowH=Math.round(vh/PXS);if(R3){R3.setPixelRatio(1);R3.setSize(Math.round(lowW*GLK),Math.round(lowH*GLK),false)}}
function draw(scene,cam,x=0,y=0,w=lowW,h=lowH){if(!R3)return;x*=GLK;y*=GLK;w=Math.round(w*GLK);h=Math.round(h*GLK);U.uRes.value.set(w,h);R3.setRenderTarget(null);R3.setViewport(x,y,w,h);R3.setScissor(x,y,w,h);R3.setScissorTest(true);R3.clear();R3.render(scene,cam)}
const snapScene=new THREE.Scene(),snapCam=new THREE.PerspectiveCamera(24,1,.1,40);let snapRT=null;
/* renders a model to a small transparent canvas */
function snap(obj,size,o={}){
  const c=document.createElement('canvas');c.width=c.height=size;if(!R3)return c;
  if(!snapRT||snapRT.width!==size){if(snapRT)snapRT.dispose();snapRT=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})}
  const dim=U.uDim.value.clone(),warp=U.uWarp.value;U.uDim.value.set(1,1,1);U.uWarp.value=1;const keep=[U.uRes.value.x,U.uRes.value.y,U.uFog.value.x,U.uFog.value.y],par=obj.parent;U.uRes.value.set(size,size);U.uFog.value.set(900,999);
  snapScene.add(obj);const y=o.y??.62,d=o.d??4.4;snapCam.position.set(0,y+(o.up??.75),d);snapCam.lookAt(0,y,0);const cc=new THREE.Color();R3.getClearColor(cc);const ca=R3.getClearAlpha();
  R3.setRenderTarget(snapRT);R3.setScissorTest(false);R3.setViewport(0,0,size,size);R3.setClearColor(0,0);R3.clear();R3.render(snapScene,snapCam);
  const b=new Uint8Array(size*size*4);R3.readRenderTargetPixels(snapRT,0,0,size,size,b);R3.setRenderTarget(null);R3.setClearColor(cc,ca);snapScene.remove(obj);if(par)par.add(obj);U.uRes.value.set(keep[0],keep[1]);U.uFog.value.set(keep[2],keep[3]);U.uDim.value.copy(dim);U.uWarp.value=warp;
  const x=c.getContext('2d'),im=x.createImageData(size,size);for(let r=0;r<size;r++)im.data.set(b.subarray((size-1-r)*size*4,(size-r)*size*4),r*size*4);x.putImageData(im,0,0);return c;
}
