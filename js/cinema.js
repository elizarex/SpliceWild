/* The picture: light above white, a lens, a frame, and the cut. Theo Castellanos (light), Lucian Thorne (frame), Juniper Hale (engine).

   HOW TO USE IT IN A SCENE (everything already works by itself; this is for when you want it your way)
     CN.set({grade,expo,bloom,dof:{at:[x,y,z] or distance,f},vig,grain,bars,ms})   until CN.off(). grade: day dusk night hell dream stage noir gold
     CN.frame({at:[x,y,z] or actor,h,on:'L'|'R'|'C'|'low',size:'wide|full|mid|close|eye',yaw,pitch,roll,f,look}) -> {p,q,f,r}
         yaw: from which side the camera looks, in radians round the subject (0 is from +z). pitch: how high, in radians (minus is from below). roll and f in degrees
     CN.two(a,b,o)  CN.group(list,o)    a and b: actors or points. o.over:1 looks past the shoulder of b
     CN.move(kind,from,to,o) -> u => {p,q,f,r}     push pull arc crane whip rack zolly hand settle
     CN.dutch(k) -> degrees, k from -1 to 1, 6 to 18 either way.   CN.cut(kind,{ms,at,out})   iris whip smash flash wipe match black
   In a film shot (film.js, stFilm):  cn:u=>pose  or  cn:'raw' to leave the numbers in the shot alone,  cut:'whip',  size:'close',  on:'L',  mv:'push',  tilt:.5
   In a stage direction (stage.js): ['cam',kind,a,b,{size,on,mv,tilt,cut,f,d}] */

/* ================= 1. LIGHT ================= */
const cnHas=(()=>{if(!GL2)return false;const g=R3.getContext();if(!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))return false;
  try{const t=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,generateMipmaps:false});R3.setRenderTarget(t);const ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;R3.setRenderTarget(null);t.dispose();return ok}catch(e){return false}})();
GFX.hdr=cnHas&&!window.GFX_NOHDR?1:0;GFX.depth=GL2?1:0;U.uHdr.value=GFX.hdr;
Object.assign(POST,{uTh:{value:GFX.hdr?1.08:.78},uZ:{value:null},uDof:{value:null},uLumT:{value:null},uHalf:{value:null},uPrev:{value:null},uDofK:{value:0},uFo:{value:4},uFoR:{value:0},uNF:{value:new THREE.Vector2(.05,90)},uAsp:{value:1.78},
  uExpo:{value:1},uAd:{value:0},uVig:{value:.3},uGrain:{value:0},uGt:{value:0},uSh:{value:new THREE.Vector3(.76,.9,1.12)},uHi:{value:new THREE.Vector3(1.04,1,.94)},uSat:{value:.92},uCon:{value:.5},uLift:{value:0},
  uSunP:{value:new THREE.Vector3(.5,.5,0)},uWhip:{value:new THREE.Vector2()},uMx:{value:0},uMxK:{value:0},uLumK:{value:1},uFlashK:{value:0}});
const CN_NOISE='float cnH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',CN_LIN='float cnZ(float d){float n=uNF.x,f=uNF.y;return 2.*n*f/(f+n-(2.*d-1.)*(f-n));}';
const cnMat=(fs,o={})=>new THREE.ShaderMaterial({vertexShader:PVS,fragmentShader:'precision highp float;varying vec2 q;'+fs,uniforms:POST,depthTest:false,depthWrite:false,...o});
/* half size: what is brighter than white. The alpha carries how bright everything is */
const cnBright=cnMat(`uniform sampler2D map;uniform vec2 uPix;uniform float uTh;
vec4 t(vec2 o){vec3 c=min(texture2D(map,q+o*uPix).rgb,vec3(7.));float m=max(c.r,max(c.g,c.b)),k=max(0.,m-uTh);k=k*k/(k*k+.12);return vec4(c*k/(1.+m*.12),min(1.,dot(c,vec3(.3,.59,.11))*.4));}
void main(){gl_FragColor=(t(vec2(-1.,-1.))+t(vec2(1.,-1.))+t(vec2(-1.,1.))+t(vec2(1.,1.)))*.25;}`);
/* quarter size: spread it, and pull shafts of it away from the sun */
const cnWide=cnMat(`uniform sampler2D uHalf;uniform vec2 uPix;uniform vec3 uSunP;
void main(){vec4 s=texture2D(uHalf,q)*.2;for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a),sin(a))*uPix*(mod(float(i),2.)<.5?3.2:6.4);s+=texture2D(uHalf,q+o)*.1;}
if(uSunP.z>.001){vec2 d=(uSunP.xy-q)*.075;vec3 r=vec3(0.);float w=1.;vec2 p=q;for(int i=0;i<12;i++){p+=d;r+=texture2D(uHalf,p).rgb*w;w*=.9;}s.rgb+=r*.11*uSunP.z;}gl_FragColor=s;}`);
/* one single dot that remembers how bright the picture has been */
const cnLum=cnMat(`uniform sampler2D bl;uniform float uLumK;void main(){float a=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)a+=texture2D(bl,vec2(.2+float(i)*.3,.22+float(j)*.3),3.).a;gl_FragColor=vec4(vec3(a/9.*2.5),uLumK);}`,{transparent:true});
/* half size: the lens. Discs by how far out of focus each place is; what is sharp never leaks into what is soft */
const cnDof=cnMat(`uniform sampler2D map,uZ;uniform vec2 uPix,uNF;uniform float uDofK,uFo,uFoR,uAsp;${CN_LIN}
float coc(float z){return min(.022,max(0.,uDofK*max(0.,abs(z-uFo)-uFoR)/max(z,.2)-.0016));}
void main(){float z0=cnZ(texture2D(uZ,q).r),c0=coc(z0);vec4 s=vec4(texture2D(map,q).rgb,1.)*(.05+c0*20.);float nr=0.;
for(int i=0;i<18;i++){float k=float(i)+.7,r=sqrt(k/18.)*.022,a=k*2.39996;vec2 p=q+vec2(cos(a)/uAsp,sin(a))*r;float z=cnZ(texture2D(uZ,p).r),c=coc(z);if(z>z0+.3)c=min(c,c0*1.5);float w=smoothstep(r*.72-.0012,r*.72+.0025,c);s+=vec4(min(texture2D(map,p).rgb,vec3(5.)),1.)*w;if(z<uFo*.8)nr+=w;}
gl_FragColor=vec4(s.rgb/s.a,clamp(max(c0*190.,nr/18.*2.2),0.,1.));}`);
/* the last pass keeps every hook that other files put into it (heat, gin, the curse, the painted dots) and gets a new middle */
{const a=postMat.fragmentShader,i=a.indexOf('vec3 b=texture2D(bl,q,1.)'),j=a.indexOf('{float g=dot(c,vec3(.3,.59,.11)),D=uDread;');if(i<0||j<0)console.warn('cinema: the last pass has moved');else{
  let s=a.slice(0,i)+`
if(uWhip.x!=0.||uWhip.y!=0.){vec3 w=c;for(int i=1;i<9;i++)w+=texture2D(map,q+uWhip*(float(i)/8.-.5)).rgb;c=w/9.;}
if(uDofK>.0005){float z=cnZ(texture2D(uZ,(fc+.5)*uPix).r),k=clamp((uDofK*max(0.,abs(z-uFo)-uFoR)/max(z,.2)-.0016)*190.,0.,1.);vec4 d=texture2D(uDof,q);c=mix(c,d.rgb,smoothstep(.12,.75,z<uFo*.8||d.a<k?max(k,d.a):max(k,(d.a-.35)*.6)));}
vec3 b=texture2D(uHalf,q).rgb*.34+texture2D(bl,q,2.).rgb*.34+texture2D(bl,q,3.6).rgb*.3+texture2D(bl,q,5.).rgb*.26;c+=b*uBloom*.95;
{float A=texture2D(uLumT,vec2(.5)).r;c*=uExpo*mix(1.,clamp(pow(.36/(A+.03),.34),.88,1.22),uAd);c+=uFlashK;}
c*=.93;{float m=max(c.r,max(c.g,c.b)),g=min(m,.52)+.48*(1.-exp(-max(m-.52,0.)/.48));vec3 h=max(c-.52,0.),e=min(c,vec3(.52))+.48*(1.-exp(-h/.48));c=mix(e,c*g/max(m,.001),.55);}   /* a shoulder: bright things roll off and lose their colour last */
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c*=mix(uSh,uHi,smoothstep(.1,.72,l));
{vec3 t=c*c*(3.-2.*c);c=mix(c,t,uCon*smoothstep(.0,.16,l+.03));}c=c*(1.-uLift)+uLift*vec3(.5,.46,.62);
`+a.slice(j);
  s=s.replace('(.3+D*.75)','(uVig+D*.75)').replace('c=floor(clamp(c,0.,1.)*31.',`c+=(cnH(fc+uGt)-.5)*uGrain*(1.15-l);
if(uMx>.5){vec3 o=texture2D(uPrev,q).rgb;float k=uMx<1.5?uMxK:smoothstep(-.05,.05,uMxK*1.3-.12-(q.x+q.y*.18));c=mix(o,c,k);}
c=floor(clamp(c,0.,1.)*31.`).replace('void main(){',`uniform sampler2D uZ,uDof,uLumT,uHalf,uPrev;uniform vec2 uNF,uWhip;uniform vec3 uSh,uHi;uniform float uDofK,uFo,uFoR,uExpo,uAd,uVig,uGrain,uGt,uSat,uCon,uLift,uMx,uMxK,uFlashK;${CN_NOISE}${CN_LIN}
void main(){`);
  postMat.fragmentShader=s;postMat.needsUpdate=true}}
let cnHalfRT=null,cnQuartRT=null,cnDofRT=null,cnLumRT=null,cnPrevRT=null,cnFresh=1;
function cnFit(w,h){
  for(const t of[cnHalfRT,cnQuartRT,cnDofRT,cnPrevRT])if(t)t.dispose();const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,generateMipmaps:false,depthBuffer:false,stencilBuffer:false,type:GFX.hdr?THREE.HalfFloatType:THREE.UnsignedByteType},R=(k,q={})=>new THREE.WebGLRenderTarget(Math.max(4,Math.round(w*k)),Math.max(4,Math.round(h*k)),{...o,...q});
  cnHalfRT=R(.5);cnQuartRT=R(.25,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});cnDofRT=R(.5);cnPrevRT=R(1,{type:THREE.UnsignedByteType});if(!cnLumRT)cnLumRT=new THREE.WebGLRenderTarget(1,1,{...o,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
  POST.uHalf.value=cnHalfRT.texture;POST.uDof.value=cnDofRT.texture;POST.uLumT.value=cnLumRT.texture;POST.uPrev.value=cnPrevRT.texture;POST.uAsp.value=w/h;cnFresh=1}
const cnPass=(m,t)=>{postMesh.material=m;R3.setRenderTarget(t);if(!t)R3.setViewport(0,0,glW,glH);R3.render(postScene,postCam)};
const cnV=new THREE.Vector3();
glPost=function(cam){
  cnTick(cam);POST.map.value=sceneRT.texture;POST.uPix.value.set(1/glW,1/glH);POST.uSoft.value=GFX.blur;if(cam&&cam.isPerspectiveCamera)POST.uNF.value.set(cam.near,cam.far);
  cnPass(cnBright,cnHalfRT);cnPass(cnWide,cnQuartRT);POST.bl.value=cnQuartRT.texture;
  if(GFX.hdr){if(cnFresh)POST.uLumK.value=1;cnPass(cnLum,cnLumRT);cnFresh=0}
  if(sceneRT.depthTexture)POST.uZ.value=sceneRT.depthTexture;else POST.uDofK.value=0;if(POST.uDofK.value>.0005)cnPass(cnDof,cnDofRT);
  cnPass(postMat,null)};
/* portraits are taken in an ordinary room */
{const o=snap;snap=function(...a){const k=U.uHdr.value;U.uHdr.value=0;try{return o(...a)}finally{U.uHdr.value=k}}}

/* ---------- grades ---------- */
const CN_G0={sh:[.76,.9,1.12],hi:[1.05,1,.93],sat:1,con:.62,lift:0,expo:1,bloom:1,vig:.3};
const CN_GRADE={
  day:{sh:[.8,.92,1.12],hi:[1.05,1.02,.97],sat:1.08,con:.64,expo:1.05,vig:.24},dusk:{sh:[.84,.78,1.14],hi:[1.12,.98,.82],sat:1.04,con:.5,expo:1.08,bloom:1.15,vig:.36},night:{sh:[.66,.84,1.24],hi:[1.04,1,.94],sat:.96,con:.42,expo:1.16,bloom:1.3,vig:.4},
  hell:{sh:[1,.66,.74],hi:[1.16,.92,.76],sat:1.02,con:.6,expo:1.08,bloom:1.3,vig:.5},dream:{sh:[.95,.88,1.15],hi:[1.05,1,1.02],sat:.92,con:.28,lift:.05,bloom:1.8,vig:.34},stage:{sh:[.74,.7,1.2],hi:[1.12,1.02,.88],sat:1.08,con:.6,expo:1.06,bloom:1.45,vig:.48},
  noir:{sh:[.86,.92,1.08],hi:[1.04,1,.94],sat:.34,con:.62,expo:1.04,bloom:1.1,vig:.5},gold:{sh:[.92,.82,.94],hi:[1.11,1.02,.86],sat:1.06,con:.56,expo:1.1,bloom:1.35,vig:.32}};
/* dark, but not because of the hour: caves, cellars, whatever is underneath. More light through the lens, and the place keeps its own colours */
const CN_DIM={...CN_G0,con:.42,expo:1.14,bloom:1.25,vig:.38};
const cnDark=()=>{const a=U.uAmb.value,s=U.uSunC.value;return clamp01(1-((a.x+a.y+a.z)/3+(s.x+s.y+s.z)/6-.3)/.35)};
const CN_NUM=['expo','bloom','vig','grain','sat','con','lift','dof'];
const cnS={now:{sh:[...CN_G0.sh],hi:[...CN_G0.hi],sat:.94,con:.5,lift:0,expo:1,bloom:1,vig:.3,grain:0,dof:0},man:null,plan:null,ms:500,t:0,fo:4,foT:4,rack:0,whip:0,whipD:1,kick:0,flash:0,flashAt:0,mx:0,mxT:0,mxD:200,cutAt:0};
const cnMixG=(a,b,k)=>{const o={};for(const q of['sh','hi'])o[q]=a[q].map((v,i)=>v+(b[q][i]-v)*k);for(const q of['sat','con','lift','expo','bloom','vig'])o[q]=(a[q]??CN_G0[q])+((b[q]??CN_G0[q])-(a[q]??CN_G0[q]))*k;return o};
/* what the scene in front of us asks for, if nobody has said anything */
function cnWant(){
  const n=U.uNight.value||0,pl=cnS.plan&&(film||RS&&!arena.on)?cnS.plan:null/* a scene that waits for a fight to end does not lend it its close-up */,m=cnS.man;let w;
  if(pl&&pl.grade)w=cnMixG(CN_G0,CN_GRADE[pl.grade]||CN_G0,.85);else{w=cnMixG(cnMixG(CN_G0,CN_DIM,cnDark()),CN_GRADE.night,n*.55);const g=U.uGold?U.uGold.value*(1-n):0;if(g>.02)w=cnMixG(w,CN_GRADE.dusk,g*.6)}
  w.grain=pl?.02:0;if(pl)w.expo*=1+.22*cnDark()+.4*(U.uDread.value||0);   /* a face must stay a face, even at the bottom of the stairs */w.dof=pl?pl.dof||0:cnS.fight?.016:0;if(pl)w.vig+=.03;if(pl&&pl.expo)w.expo*=pl.expo;
  if(m){if(CN_GRADE[m.grade])w={...w,...cnMixG(CN_G0,CN_GRADE[m.grade],1)};if(m.expo!=null)w.expo*=m.expo;if(m.bloom!=null)w.bloom*=m.bloom;for(const k of['vig','grain','sat','con','lift'])if(m[k]!=null)w[k]=m[k];if(m.dof!==undefined)w.dof=m.dof?m.dof.f??.04:0}
  return w}
const cnStill=()=>isStill.matches;
/* a flash only now and then, and never for those who asked for none */
const cnMayFlash=()=>{const n=performance.now();if(cnStill()||n-cnS.flashAt<420)return false;cnS.flashAt=n;return true};
/* in a fight everything from the nearest fighter to the farthest one is sharp, and the lens only softens what lies outside that */
function cnFight(C){
  let a=1e9,b=0;const take=M=>{if(!M||!M.g||!M.m||!M.g.visible||!M.m.visible)return;const e=M.m.matrixWorld.elements,h=M.top||1.3,r=.7+h*.4;cnV.set(e[12],e[13]+h*.5,e[14]).applyMatrix4(C.matrixWorldInverse);const z=-cnV.z;if(z<.3)return;cnV.applyMatrix4(C.projectionMatrix);if(Math.abs(cnV.x)>1.3||Math.abs(cnV.y)>1.6)return;a=Math.min(a,z-r);b=Math.max(b,z+r)};
  for(const M of arena.mon)take(M);if(!b||cam.k==='crew')for(const M of arena.crew)take(M);
  if(!b){const z=Math.max(.6,-cnV.copy(cam.look).applyMatrix4(C.matrixWorldInverse).z);a=z-1.3;b=z+1.3}
  a=Math.max(.2,a);POST.uFo.value=(a+b)/2;POST.uFoR.value=(b-a)/2}
function cnTick(cam){
  const n=performance.now(),dt=Math.min(.1,(n-cnS.t)/1000);cnS.t=n;const w=cnWant(),N=cnS.now,k=cnS.ms<=0?1:1-Math.exp(-dt*2600/Math.max(60,cnS.ms));for(const q of['sh','hi'])for(let i=0;i<3;i++)N[q][i]+=(w[q][i]-N[q][i])*k;for(const q of CN_NUM)N[q]+=((w[q]||0)-N[q])*k;
  const cut=cnS.cutAt;if(cut){cnS.cutAt=0;N.dof=w.dof;N.grain=w.grain}
  const V=POST;V.uSh.value.set(...N.sh);V.uHi.value.set(...N.hi);V.uSat.value=N.sat;V.uCon.value=N.con;V.uLift.value=N.lift;V.uVig.value=N.vig;V.uGrain.value=cnStill()?N.grain*.5:N.grain;V.uGt.value=cnStill()?0:Math.floor(n/62)%97;V.uBloom.value=(arena.on?1.15:.85)*N.bloom;
  cnS.flash*=Math.exp(-dt*11);if(cnS.flash<.01)cnS.flash=0;V.uFlashK.value=cnS.flash;V.uExpo.value=N.expo;V.uAd.value=GFX.hdr?film||RS?1:.55:0;V.uLumK.value=1-Math.exp(-dt*(cut?9:2.4));
  /* focus: it goes to where it is told, and takes its time when it is a rack */
  {let to=cnS.foT;const m=cnS.man&&cnS.man.dof;if(m&&cam)to=typeof m.at==='number'?m.at:m.at?-cnV.set(...m.at).applyMatrix4(cam.matrixWorldInverse).z:to;cnS.fo+=(to-cnS.fo)*(cut&&!cnS.rack?1:1-Math.exp(-dt*(cnS.rack?5:9)));V.uFo.value=Math.max(.2,cnS.fo);V.uDofK.value=GFX.lines<220&&!window.GFX_LOW?0:N.dof;if(cnS.fight&&cam)cnFight(cam);else V.uFoR.value=0}
  /* the picture smears sideways for a moment */
  if(cnS.whip>0){cnS.whip=Math.max(0,cnS.whip-dt/.24);V.uWhip.value.set(cnS.whipD*.2*Math.pow(cnS.whip,1.6),0)}else V.uWhip.value.set(0,0);
  cnS.kick*=Math.exp(-dt*7.5);if(cnS.kick<.01)cnS.kick=0;
  if(cnS.mx){const u=(n-cnS.mxT)/cnS.mxD;if(u>=1){cnS.mx=0;V.uMx.value=0}else{V.uMx.value=cnS.mx;V.uMxK.value=cnEase.io(Math.max(.02,u))}}
  /* the sun over the open world, when it is in the picture */
  V.uSunP.value.z=0;if(cam===cam3&&!room&&!arena.on&&GFX.hdr&&!(typeof CT!=='undefined'&&CT.on)){const nk=U.uNight.value||0,g=U.uGold.value||0;cnV.set(-.42,.2+.12*(1-g),-1).normalize().multiplyScalar(60).add(cam.position).project(cam);if(cnV.z<1&&Math.abs(cnV.x)<1.5&&Math.abs(cnV.y)<1.5&&nk<.8&&cnDark()<.6)V.uSunP.value.set(cnV.x*.5+.5,cnV.y*.5+.5,(1-nk)*(.6+g*.6))}
  cnBars();cnIris(n);
}

/* ================= 2. THE FRAME ================= */
const CN_G=.382,CN_RAD=PI/180;
/* what can be seen: between the bars, above the words. In parts of the height, from the top */
const cnVw={tt:0,tb:0,at:0,hf:0};
const cnIsCamp=()=>!!film&&typeof CP!=='undefined'&&CP===film;
const cnBarH=()=>film&&!cnIsCamp()?(!film.box||film.box.classList.contains('telling')?.07:.11):RS?.07:0;
function cnLook(force){
  const n=performance.now();if(!force&&n-cnVw.at<120)return;cnVw.at=n;const m=cnS.man&&cnS.man.bars!=null?cnS.man.bars:1,b=cnBarH()*m;let lo=b;
  if(film&&film.box&&film.cap&&film.cap.textContent&&film.cap.isConnected&&film.cap.classList.contains('fcap')){const h=film.cap.getBoundingClientRect().height/innerHeight;lo=Math.max(lo,h-.032)}
  const T=$('talk'),told=RS||film&&(!film.box||cnIsCamp()||film.box.classList.contains('telling'));if(told){if(!T.hidden){const r=T.getBoundingClientRect();if(r.height>20)cnVw.hf=clamp(1-(r.top-6)/innerHeight,0,.62)}if(RS?RS.words!==0:!T.hidden)lo=Math.max(lo,cnVw.hf||(cnVw.hf=.36))}
  cnVw.tt=b;cnVw.tb=lo}
/* rotation of a camera that stands at azimuth az and height el round the subject and looks at it, tilted by r degrees */
const cnQ=new THREE.Quaternion(),cnE_=new THREE.Euler(0,0,0,'YXZ'),cnA=new THREE.Vector3(),cnB_=new THREE.Vector3();
const cnRot=(az,el,r)=>cnQ.setFromEuler(cnE_.set(-el,az,r*CN_RAD,'YXZ'));
/* where the camera has to be so that point E lands exactly at (x,y) of the picture, d in front of the lens */
function cnPose(s,E,vw=cnVw){
  const asp=lowW/lowH,tn=Math.tan(s.f*CN_RAD/2),Y=vw.tt+s.y*(1-vw.tt-vw.tb),nx=(s.x*2-1)*tn*asp,ny=(1-2*Y)*tn;cnRot(s.az,s.el,s.r||0);cnA.set(nx,ny,-1).multiplyScalar(s.d).applyQuaternion(cnQ);const p=[E[0]-cnA.x,E[1]-cnA.y,E[2]-cnA.z];cnB_.set(0,0,-s.d).applyQuaternion(cnQ);return{p,q:[p[0]+cnB_.x,p[1]+cnB_.y,p[2]+cnB_.z],f:s.f,r:s.r||0}}
/* and the other way round: where points land for a pose. 0..1 from the left and from the top of the WHOLE picture, z in front of the lens */
const cnCam=new THREE.PerspectiveCamera(38,1.7,.05,90);
function cnSee(P,o){const c=cnCam;c.fov=P.f;c.aspect=lowW/lowH;c.updateProjectionMatrix();c.position.set(...P.p);c.up.set(0,1,0);c.lookAt(...P.q);c.rotateZ((P.r||0)*CN_RAD);c.updateMatrixWorld();return o.map(E=>{cnA.set(...E).applyMatrix4(c.matrixWorldInverse);const z=-cnA.z;cnA.applyMatrix4(c.projectionMatrix);return z>.05?{x:cnA.x*.5+.5,y:.5-cnA.y*.5,z}:{x:9,y:9,z}})}
const cnStrip=y=>(y-cnVw.tt)/(1-cnVw.tt-cnVw.tb);

/* ---------- where the eyes are ---------- */
/* a point on the face, kept in the space of whatever carries the face, so that it nods when the head nods */
function cnFace(m){
  const u=m.userData;if(u.cnE)return u.cnE;const R=u.rig;let e=null;if(!u.f&&R&&R.head)e={o:R.head,v:new THREE.Vector3(0,.172,.13),h:.31};
  else if(u.f)m.traverse(o=>{if(e&&e.n>40||o===u.body||o.userData.cast||!o.geometry||!o.geometry.attributes.uv||o.material&&u.mat&&o.material!==u.mat)return;/* a monster of one mesh (monmesh.js) still has its joints, and each keeps its own shape: look there, not in the whole body */const t=o.geometry.attributes.uv,p=o.geometry.attributes.position,s=[0,0,0],q=[9,-9];let n=0;for(let i=0;i<t.count;i++){const a=t.getX(i),b=t.getY(i);if(a>.252&&a<.499&&b<.333){n++;s[0]+=p.getX(i);s[1]+=p.getY(i);s[2]+=p.getZ(i);q[0]=Math.min(q[0],p.getY(i));q[1]=Math.max(q[1],p.getY(i))}}if(n>12&&(!e||n>e.n))e={o,n,v:new THREE.Vector3(s[0]/n,s[1]/n+(q[1]-q[0])*.06,s[2]/n),h:(q[1]-q[0])*1.3}});
  return u.cnE=e||{o:null,h:.3}}
const cnScale=m=>m.getWorldScale(cnB_).y;
/* a: a film actor {g,m}, a stage actor (RS.act), or a point. -> {e:[x,y,z], h: height, hd: head, yaw} */
function cnWho(a,h){
  if(Array.isArray(a))return{e:a,h:h||1.3,hd:.31,yaw:null,pt:1};
  const st=a.x!=null&&a.key!=null,m=st?a.e&&RS&&RS.act[a.id]===a?a.e.m:null:a.m;
  if(st&&!m){const y=raGY(a)+(a.lift||0);return{e:[a.x,y+a.h*.87,a.z],h:a.h,hd:a.h*.24,yaw:a.yaw,g:y}}
  const F=cnFace(m),s=cnScale(m),top=st?a.h:(m.userData.top||1.3)*s;m.updateWorldMatrix(true,true);if(F.o)cnA.copy(F.v).applyMatrix4(F.o.matrixWorld);else{m.getWorldPosition(cnA);cnA.y+=top*.8}
  const E=[cnA.x,cnA.y,cnA.z];let hd=F.h*s;m.getWorldPosition(cnA);/* some small round ones wear the colour of an eye all over: then guess where the face is */if(st&&a.c&&hd>top*.6){E[0]=cnA.x+Math.sin(a.yaw)*top*.3;E[1]=cnA.y+top*.6;E[2]=cnA.z+Math.cos(a.yaw)*top*.3;hd=top*.36}return{e:E,h:Math.max(top,.35),hd,yaw:st?a.yaw:m.rotation.y,g:cnA.y}}

/* ---------- sizes: how much of the world the free part of the picture is high ---------- */
const CN_SIZE=['wide','full','mid','close','eye'],cnTall=(z,w)=>z==='wide'?Math.max(w.h*2.05,1.7):z==='full'?w.h*1.5:z==='mid'?Math.max(w.h*.9,w.hd*2.9):z==='close'?Math.max(w.h*.6,w.hd*2.35):Math.max(w.h*.3,w.hd*1.12);
const cnLens={wide:38,full:36,mid:33,close:29,eye:24};
const cnWrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
/* one subject. The spec that comes back holds for every moment: move the subject and solve it again */
function cnSpec(w,o={}){
  const z=o.size||'mid',f=o.f||cnLens[z],vh=1-cnVw.tt-cnVw.tb,face=w.yaw!=null?w.yaw:0;let on=o.on,az=o.yaw;
  if(az==null)az=face+(on==='L'?-.44:on==='C'?0:.44);
  if(!on||on==='low'){let k=Math.sin(face-az);if(o.look){const L=Array.isArray(o.look)?o.look:cnWho(o.look).e;k=(L[0]-w.e[0])*Math.cos(az)-(L[2]-w.e[2])*Math.sin(az)}on=k>=0?'L':'R'}
  const x=on==='L'?CN_G:on==='R'?1-CN_G:on==='C'?.5:on,H=cnTall(z,w);let y=o.y!=null?o.y:o.on==='low'?1-CN_G:z==='full'?.32:CN_G;
  return{az,el:o.pitch!=null?o.pitch:z==='wide'?.16:.03,x,y,d:o.d||H/(vh*2*Math.tan(f*CN_RAD/2)),f,r:o.roll||0,size:z,on}}

/* ---------- moving ---------- */
const cnEase={io:u=>u*u*(3-2*u),out:u=>1-(1-u)*(1-u),soft:u=>u<.12?u*u*4.735:u>.88?1-(1-u)*(1-u)*4.735:.0682+(u-.12)*1.1364,back:u=>{const v=u-1;return 1+2.2*v*v*v+1.2*v*v}};
const cnLerp=(a,b,k)=>{const o={...a};for(const q of['az','el','x','y','d','f','r'])o[q]=a[q]+((b[q]??a[q])-a[q])*k;return o};
/* the second half of a move, from the first */
function cnMoveTo(s,kind,k=1){const o={...s},sd=s.x<.5?-1:1;
  if(kind==='push')o.d*=1-.15*k;else if(kind==='pull')o.d*=1+.22*k;else if(kind==='arc')o.az+=sd*.2*k;else if(kind==='crane'){o.el=Math.max(.05,s.el-.12*k);o.d*=1-.07*k}else if(kind==='rise')o.el+=.35*k;
  else if(kind==='zolly'){o.f=Math.min(70,s.f*(1+.75*k));o.d=s.d*Math.tan(s.f*CN_RAD/2)/Math.tan(o.f*CN_RAD/2)}else if(kind==='settle')o.d*=.95;return o}

const CN={
  G:CN_G,GRADE:CN_GRADE,S:cnS,hist:[],
  set(o={}){cnS.man={...(cnS.man||{}),...o};cnS.ms=o.ms??600;return CN},
  off(){cnS.man=null;cnS.ms=600;return CN},
  frame(o){const w=Array.isArray(o.at)?{...cnWho(o.at,o.h),yaw:o.face??null}:cnWho(o.at);cnLook();if(o.h)w.h=o.h;const s=cnSpec(w,o);return{...cnPose(s,w.e),s,e:w.e}},
  two(a,b,o={}){cnLook();const A=cnWho(a),s=cnTwo(A,cnWho(b),o);return{...cnPose(s,A.e),s,e:A.e}},
  group(L,o={}){cnLook();const w=L.map(a=>cnWho(a)),s=cnCrowd(w,o);return{...cnPose(s,w[0].e),s,e:w[0].e}},
  /* from, to: poses of ours or plain {p,q,f,r}. Without a second one the move is made for you */
  move(kind,from,to,o={}){
    if(!to&&from.s){const s2=cnMoveTo(from.s,kind,o.k||1);to={...cnPose(s2,from.e),s:s2,e:from.e}}to=to||from;const ez=kind==='whip'?cnEase.out:cnEase[o.ease]||cnEase.soft,L=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),j0=Math.random()*9;
    return u=>{const k=cnStill()?(kind==='whip'?1:0):kind==='settle'?cnEase.back(Math.min(1,u/(o.in||.35))):ez(clamp01(kind==='whip'?u*3:u));let P;if(from.s&&to.s)P=cnPose(cnLerp(from.s,to.s,k),L(from.e,to.e,k));else P={p:L(from.p,to.p,k),q:L(from.q,to.q,k),f:from.f+((to.f||from.f)-from.f)*k,r:(from.r||0)+((to.r||0)-(from.r||0))*k};
      if(kind==='hand'&&!cnStill()){const t=performance.now()/1000+j0,a=.012*(o.k||1);P.p=[P.p[0]+Math.sin(t*1.9)*a+Math.sin(t*4.7)*a*.4,P.p[1]+Math.sin(t*2.3+1)*a,P.p[2]];P.r=(P.r||0)+Math.sin(t*1.3)*.5}
      if(kind==='rack')cnS.rack=1;return P}},
  dutch(k=1){return k?Math.sign(k)*(6+12*Math.min(1,Math.abs(k))):0},
  cut(kind,o={}){cnCut(kind,o);return CN},
  /* where somebody's eyes are in the picture that was drawn last: for tests, and for the vain */
  measure:()=>cnMeasure()
};
/* two people: a on one golden line, b on the other if there is room, or past the shoulder of b */
function cnTwo(A,B,o={}){
  const dx=B.e[0]-A.e[0],dz=B.e[2]-A.e[2],L=Math.hypot(dx,dz)||.01,to=Math.atan2(dx,dz),vh=1-cnVw.tt-cnVw.tb,asp=lowW/lowH;
  /* which side of the line between them the camera stays on: the side nearest to o.side (an azimuth), so nobody ever swaps places */
  const sd=o.sd||(Math.cos(cnWrap(to+PI/2-(o.side||0)))>=0?1:-1);
  if(o.over){/* past a shoulder: a sharp and far, b big and soft in front. Try angles until b stands where he should */
    const z=o.size||'mid',H=cnTall(z,A),x=sd>0?1-CN_G:CN_G;let best=null,bc=1e9;for(const dl of[.05,.09,.14,.2,.26,.33,.4,.48,.57,.66])for(const back of[.75,1.05,1.4]){const d=L*Math.cos(dl)+back,f=clamp(2*Math.atan(H/(vh*2*d))/CN_RAD,17,o.f||40),s={az:to+sd*dl,el:o.pitch??Math.max(.02,(B.e[1]-A.e[1])*.12+.05),x,y:CN_G,d,f,r:o.roll||0,size:z,over:1},b=cnSee(cnPose(s,A.e),[B.e])[0];if(b.z<.35)continue;const hb=B.hd/(2*b.z*Math.tan(f*CN_RAD/2)),wb=hb/asp*.6,c=Math.abs(b.x-(x<.5?.87:.13))*2.4+(b.x<0||b.x>1?1.5:0)+Math.max(0,.17+wb-Math.abs(b.x-x))*6+Math.max(0,hb-.62)*2;if(c<bc){bc=c;best=s}}
    if(best){best.cost=bc;return best}}
  const z=o.size||'mid',f=o.f||36,x=sd>0?1-CN_G:CN_G;let d=cnTall(z,A)/(vh*2*Math.tan(f*CN_RAD/2)),s;
  for(let i=0;i<30;i++){s={az:to+sd*(PI/2-(o.rake??.32)),el:o.pitch??.07,x,y:z==='full'?.34:CN_G,d,f,r:o.roll||0,size:z,two:1};const[b,t]=cnSee(cnPose(s,A.e),[B.e,[B.e[0],B.e[1]+B.hd*.62,B.e[2]]]);if(Math.abs(b.x-x)>(o.gap||.36)||b.x<.1||b.x>.9||cnStrip(t.y)<.02||b.z<.6){d*=1.06;continue}break}
  /* close enough that the second pair of eyes can have the other line */
  {const b=cnSee(cnPose(s,A.e),[B.e])[0],w=1-2*CN_G,far=Math.abs(b.x-x);if(far>w&&far<w*1.45&&!o.gap)s.d*=far/w}
  return s}
/* a crowd: the first one on the line, everybody's head in the picture */
function cnCrowd(W_,o={}){
  const A=W_[0],vh=1-cnVw.tt-cnVw.tb;let cx=0,cz=0;for(const w of W_){cx+=w.e[0]/W_.length;cz+=w.e[2]/W_.length}const z=o.size||'wide',f=o.f||cnLens.wide,az=o.yaw??0,k=(cx-A.e[0])*Math.cos(az)-(cz-A.e[2])*Math.sin(az),x=W_.length>1&&Math.abs(k)>.12?k>=0?CN_G:1-CN_G:o.on==='R'?1-CN_G:CN_G;let d=o.d||cnTall(z,A)/(vh*2*Math.tan(f*CN_RAD/2)),s;
  for(let i=0;i<34;i++){s={az,el:o.pitch??.16,x,y:o.y??(z==='wide'?CN_G:.34),d,f,r:o.roll||0,size:z};const v=cnSee(cnPose(s,A.e),W_.flatMap(w=>[w.e,[w.e[0],w.e[1]+w.hd*.62,w.e[2]]]));if(v.some((q,j)=>j%2?cnStrip(q.y)<.03:q.x<.07||q.x>.93||cnStrip(q.y)>.94||q.z<.5)){d*=1.07;continue}break}
  return s}

/* ================= 3. WHAT KIND OF MOMENT IS IT ================= */
const CN_WORDS={threat:/\b(blood|bleed|teeth|scream|knife|dead|died?|dying|kill|bury|buried|grave|shadow|under the (floor|ground|bed|road)|behind you|watching|do not (look|turn|talk|move)|feet are|not moving|hunt|curse|devil|bone|claw|growl|whisper|gone cold|candle|goat|nobody touched|wrong with)\b/i,lie:/\b(there you are|i am so sorry|i only work|of course not|gravy boat|it is nothing|no reason|perfectly|trust me|i would never|pulling at (her|his|their) (left )?ear)\b/i,drink:/\b(drunk|gin|whisk|beer|ale|wine|bottle|hic|tipsy|cider|round of)\b/i,sad:/\b(cry|crying|cried|tears?|sorry|miss(ed)? (you|him|her|them)|goodbye|farewell|never came back|alone|funeral|empty (chair|plate|bed)|last time|lost)\b/i,love:/\b(kiss|darling|hold(s|ing)? (your|her|his|their) hand|love you|blush)\b/i,comic:/\b(duck|sandwich|sock|pie|trousers|goose|soup|custard|bucket|hat|sneeze|ridiculous|bugger|gravy|cheese|pudding|sausage|gherkin|parrot|biscuit|dinner|burp|allergic|leaf in my ear)\b/i};
/* what is playing. A film says so itself, so this works with the sound off */
const cnSong=()=>{if(film&&film.song)return film.song;try{return MUSIC.state.song||''}catch(e){return''}};
function cnTone(t,o={}){const r={threat:0,lie:0,drink:0,sad:0,love:0,comic:0};t=String(t||'');for(const k in CN_WORDS)if(CN_WORDS[k].test(t))r[k]+=k==='threat'?.5:1;/* a word alone is not a threat: people do say teeth */if(/!/.test(t))r.comic+=.3;const D=typeof dread==='function'?dread():0,cnMus=cnSong();if(D>2)r.threat+=.4;if(['rite','night','storm','cellar'].includes(o.lk))r.threat+=.25;if(o.lk==='rite')r.threat+=.4;if(cnMus==='curse')r.threat+=.5;if(cnMus==='under')r.threat+=.3;if(cnMus==='lullaby'||cnMus==='farewell')r.sad+=.6;if(o.who==='van'||o.who==='man'||o.who==='vane')r.lie+=.8;for(const s of[].concat(o.snd||[]))if(/stab|growl|joint|whisper|drone/.test(s))r.threat+=.6;if(typeof nlLi==='function'&&S&&S.nl&&nlLi()>2)r.drink+=.6;return r}
/* a tilt needs a reason */
const cnTilt=(t,sd)=>{const k=Math.max(t.threat>=.6?t.threat-.35:0,t.lie>=.8?.12+(t.lie-.8)*.4:0,t.drink>=1?.25:0);return k>0&&t.love<1&&!(t.sad>=1&&t.threat<1)?CN.dutch(sd*Math.min(1,k*.8)):0};
/* never the same size three times */
const cnH={sz:[],on:null,who:null,n:0,side:{},whip:0};
function cnSize(z){const h=cnH.sz;if(h.length>1&&h[h.length-1]===z&&h[h.length-2]===z){const i=CN_SIZE.indexOf(z);z=i>=3?'mid':i===2?(cnH.n%2?'close':'full'):CN_SIZE[i+1]}h.push(z);if(h.length>12)h.shift();cnH.n++;return z}
const cnNewScene=()=>{cnH.sz=[];cnH.on=null;cnH.who=null;cnH.side={};cnH.whip=0;CN.hist=[]};
/* a light that knows how sharp each size of shot should be */
const CN_FOC={eye:.07,close:.052,mid:.038,full:.019,wide:.008};

/* ================= 4. THE FILMS (film.js, tales.js) ================= */
const cnKey=l=>{if(typeof l==='string')return l;for(const T of[SG_LT,STL])for(const k in T)if(T[k]===l)return k;return''};
const CN_LKG={night:'night',moon:'night',lamp:'stage',stage:'stage',sea:'night',dawn:'gold',dusk:'dusk',day:'day',storm:'noir',rite:'hell',fire:'hell',eve:'dusk',grey:'noir',dream:'dream',warm:'gold',close:'gold'};
const cnName=(F,a)=>{if(F.A)for(const k in F.A)if(F.A[k]===a)return k;return''};
const cnFront=(az,k=1.05)=>clamp(cnWrap(az),-k,k);
/* the plan for one shot: who it is about, from where, how it moves */
function cnPlan(F,s,base){
  const vis=F.cast.filter(a=>a.g.visible&&a.m&&a.m.userData),key=s.lt?cnKey(s.lt):s.l||F.lk||'',pl={grade:CN_LKG[key]||(F.heart&&!F.calm?'hell':F.warm?'gold':null),dof:.02,expo:1};cnLook(1);if(!vis.length)return pl;
  const at=(s.pos||[]).map(a=>F.A&&F.A[a[0]]).filter(a=>a&&a.g.visible),kind=s.c,tk=(s.talk||[]).map(k=>F.A&&F.A[k]).filter(a=>a&&a.g.visible);
  if(!kind||s.cn==='raw'||!at.length||STC[kind]&&s.p!==STC[kind].p)return cnOperate(F,s,base,pl,vis);
  const A=kind==='lead'&&at.includes(F.A.lead)?F.A.lead:tk[0]||at[0],oth=at.filter(a=>a!==A),Bt=oth.find(a=>a!==F.A.lead)||oth[0],w=cnWho(A),nm=cnName(F,A),tn=cnTone(s.say,{lk:key,who:nm,snd:s.snd}),say=/["“]/.test(s.say||'');pl.tone=tn;
  /* the side: they keep the one they were given, unless it is the same person again */
  let on=s.on;const face=w.yaw??0;if(!on)on=cnH.who===nm&&cnH.on?(cnH.on==='L'?'R':'L'):Math.abs(cnWrap(face))>.25&&Math.abs(cnWrap(face))<2.4?(face>0?'L':'R'):kind==='facer'?'R':cnH.side[nm]||(cnH.on==='L'?'R':'L');
  const sd=on==='L'?-1:1,roll=s.tilt!=null?CN.dutch(s.tilt):s.r!=null&&STC[kind]&&s.r!==STC[kind].r?s.r:cnTilt(tn,sd),back=Math.abs(cnWrap(face))>1.9,az0=back?-sd*.3:cnFront(face+sd*.42);let sp,z,mv=s.mv,sub=A,nr=null;
  const props=(s.pr||[]).length?(F.junk||[]).filter(m=>m.geometry).map(m=>{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;return b.max.y-b.min.y<3.2&&b.max.x-b.min.x<4?{e:[(b.min.x+b.max.x)/2,b.max.y*.8,(b.min.z+b.max.z)/2],h:b.max.y,hd:.2,yaw:null}:null}).filter(Boolean):[];
  if(kind==='face'||kind==='facer'||kind==='lead'){z=cnSize(s.size||(tn.threat>=1&&cnH.sz[cnH.sz.length-1]==='close'?'eye':kind==='lead'?'mid':'close'));const Bw=Bt&&cnWho(Bt);if(Bw&&say&&Math.hypot(Bw.e[0]-w.e[0],Bw.e[2]-w.e[2])<2.6&&Bw.e[2]>w.e[2]+.3){sp=cnTwo(w,Bw,{over:1,size:z,roll});nr=Bt}else sp=cnSpec(w,{size:z,on,yaw:az0,roll,pitch:tn.threat>=1?-.1:.03});mv=mv||(kind==='lead'?'arc':tn.sad>=1?'pull':'push')}
  else if(kind==='low'){z=cnSize(s.size||(oth.length?'full':'mid'));sp=oth.length>1?cnCrowd([w,...oth.map(a=>cnWho(a))],{size:'full',yaw:az0*.6,on,pitch:-.06,roll}):cnSpec(w,{size:z,on,yaw:az0,pitch:-.2,roll,f:40});mv=mv||'push'}
  else if(kind==='high'){z=cnSize(s.size||'wide');sp=cnCrowd([w,...oth.map(a=>cnWho(a)),...props],{size:z,yaw:az0*.5,on,pitch:.8,roll,y:.44});mv=mv||'crane'}
  else if(kind==='back'&&Bt){/* the one with his back to us in front, the other one is what it is about */const[n_,f_]=[A,Bt].sort((a,b)=>b.g.position.z-a.g.position.z);nr=n_;sub=f_;z=cnSize(s.size||'full');sp=cnTwo(cnWho(f_),cnWho(n_),{over:1,size:z,roll});mv=mv||'push';pl.rack=1}
  else{z=cnSize(s.size||'wide');const all=[w,...oth.map(a=>cnWho(a)),...props];if(all.length===1)sp=cnSpec(w,{size:z,on,yaw:az0,pitch:.1,roll});else{sp=null;if(all.length===2&&Bt){z=cnH.sz[cnH.sz.length-1]='full';sp=cnTwo(w,all[1],{size:z,side:0,roll,rake:.2,f:36});if(Math.abs(cnWrap(sp.az))>1.1)sp=null}sp=sp||cnCrowd(all,{size:z,yaw:az0*.4,on,pitch:.13,roll})}mv=mv||(cnH.n%2?'arc':'crane')}
  /* out of the cellar wall, off the floor, and out of everybody's hair */
  const sw=cnWho(sub);sp=cnClear(sp,sw,vis.filter(a=>a!==sub&&!(sp.over&&a===nr)).map(a=>cnWho(a)));
  cnH.on=sp.x<.5?'L':'R';cnH.who=cnName(F,sub);cnH.side[cnH.who]=cnH.on;
  const s1=mv==='pull'?{...sp,d:sp.d*.84}:{...sp},s2=mv==='pull'?{...sp}:cnMoveTo(sp,mv,tn.threat>=1?1.3:1);/* nobody may lose his head by the end of the move */if(kind!=='face'&&kind!=='facer'){const W_=vis.filter(a=>a!==nr).map(a=>cnWho(a)),cutOff=x=>cnSee(cnPose(x,sw.e),W_.map(w=>[w.e[0],w.e[1]+w.hd*.55,w.e[2]])).filter(q=>q.z>.3&&q.x>-.02&&q.x<1.02&&(cnStrip(q.y)<.01||q.x<.04||q.x>.96)).length;if(cutOff(s2)>cutOff(s1))Object.assign(s2,{...s1,d:s1.d*1.06})}if(roll){s1.r=roll*.55;s2.r=roll}
  Object.assign(pl,{s1,s2,mv,sub,E:sw.e.slice(),kind,size:sp.size,near:pl.rack&&cnWho(nr).e,dof:CN_FOC[sp.size]||.02,jit:tn.threat>=1.3||tn.drink>=1?1:0,drink:tn.drink>=1});
  CN.hist.push([kind,sp.size,cnH.on,mv,Math.round(roll)]);return pl}
/* swing round, or lift, until nothing is in the way of the eyes. The set of a film is a disc with its trees at the back */
function cnClear(sp,w,O){
  let best=sp,bc=1e9;for(const m of[1,.86])for(const a of[0,.16,-.16,.32,-.32,.5,-.5,.75,-.75])for(const e of[0,.1,.24]){const s={...sp,az:sp.az+a,el:sp.el+e,d:sp.d*m},P=cnPose(s,w.e),[x,y,z]=P.p,v=O.length?cnSee(P,O.map(b=>b.e)):[],me=cnSee(P,[w.e])[0];let c=Math.abs(a)*(sp.over||sp.two?1.6:.8)+e*1.4+(1-m)*2+(y<.16?4:0)+(Math.hypot(x,z)>6.4?3:0)+(z<w.e[2]+.6?2.5:0);
    O.forEach((b,i)=>{const q=v[i],hb=b.hd/(2*Math.max(.1,q.z)*Math.tan(s.f*CN_RAD/2)),dx=Math.abs(q.x-me.x)*lowW/lowH,cl=hb*.75+.07;if(Math.hypot(x-b.e[0],z-b.e[2])<.75)c+=5;else if(q.z>0&&q.z<me.z-.15&&dx<cl)c+=5.2-4*dx/cl;/* half a face at the edge */if(q.z>.3&&(q.x>-.03&&q.x<.05||q.x<1.03&&q.x>.95)&&cnStrip(q.y)>0&&cnStrip(q.y)<1)c+=.5});if(c<bc-1e-6){bc=c;best=s}if(bc<.01)return best}return best}
/* a shot with its own numbers keeps them; an operator only pans, until the one it is about stands on a line, and steps back if that costs somebody the top of his head */
const cnBack=(b,k)=>k===1?b:{...b,p:b.p.map((c,i)=>b.q[i]+(c-b.q[i])*k)};
/* how far the picture has to slide. Eyes e of the one it is about, o of the other one */
function cnSlide(pl,b,e,o){
  const y0=cnVw.tt+CN_G*(1-cnVw.tt-cnVw.tb);if(o){const[a,c]=cnSee(b,[e,o]);if(a.x>5||c.x>5)return[0,0,a.z];return[clamp(.5-(a.x+c.x)/2,-.22,.22),clamp(y0-(a.y+Math.min(a.y,c.y))/2,-.22,.22),a.z]}
  const a=cnSee(b,[e])[0];if(a.x>5)return[0,0,2];return[pl.line!=null?clamp(pl.line-a.x,-.36,.36):0,pl.small?0:clamp(y0-a.y,-.3,.3),a.z]}
function cnOperate(F,s,base,pl,vis){
  if(s.cn==='raw'||s.track||Math.abs(base.r)>40||(s.f2||0)-(s.f||0)>30||F.box&&F.box.classList.contains('open')||s.id==='go'&&F.skip==='go'&&F.junk&&F.warm)return pl;
  const end={...base,p:s.p2||s.p,q:s.q2||s.q,f:s.f2||base.f},W_=vis.map(a=>({a,w:cnWho(a)})),strip=1-cnVw.tt-cnVw.tb,bx=new Map;let out=null,bs=1e9,who=null,tw=null;
  const inside=(p,m)=>W_.some(({a,w})=>{if(a!==m.a&&Math.hypot(p[0]-w.e[0],p[2]-w.e[2])>Math.hypot(p[0]-m.w.e[0],p[2]-m.w.e[2])||Math.hypot(p[0]-w.e[0],p[2]-w.e[2])>2.2*Math.max(1,w.h/1.4))return false;let b=bx.get(a);if(!b){b=new THREE.Box3().setFromObject(a.m).expandByScalar(.06);bx.set(a,b)}return b.containsPoint(cnA.set(...p))});
  for(const back of[1,1.14,1.3,1.48,1.7,2,2.4]){const Q=cnBack(base,back),tn=Math.tan(Q.f*CN_RAD/2),v=cnSee(Q,W_.map(q=>q.w.e)),L=W_.map((q,i)=>({...q,v:v[i],big:v[i].z>.2?q.w.hd/(2*v[i].z*tn):0}));let best=null;
    for(const q of L)if((!who||q.a===who)&&q.v.x>-.02&&q.v.x<1.02&&q.v.y>-.12&&q.v.y<1.05){q.fc=q.w.yaw!=null?cnWrap(q.w.yaw-Math.atan2(Q.p[0]-q.w.e[0],Q.p[2]-q.w.e[2])):0;q.k=Math.min(.7,q.big)*(1.3-Math.abs(q.v.x-.5)-Math.abs(q.v.y-.42))*(Math.abs(q.fc)>1.75?.3:1);if(!best||q.k>best.k)best=q}
    if(!best||best.big<.05){if(out||!best)return out||pl;return{...pl,sub0:best.a}}who=best.a;for(const q of L)if(q.k==null&&q.v.x>.02&&q.v.x<.98&&q.v.y>0&&q.v.y<1)q.k=Math.min(.7,q.big)*(1.3-Math.abs(q.v.x-.5)-Math.abs(q.v.y-.42))*(q.w.yaw!=null&&Math.abs(cnWrap(q.w.yaw-Math.atan2(Q.p[0]-q.w.e[0],Q.p[2]-q.w.e[2])))>1.75?.3:1);const two=L.filter(q=>q!==best&&q.k&&(tw?tw.includes(q.a):q.k>best.k*.55&&Math.abs(q.v.x-best.v.x)>.14));tw=tw||two.map(q=>q.a);if(cnIsCamp()&&two.length||L.length>6)return pl;
    const g=Math.sin(best.fc),o={...pl,sub0:best.a,small:best.big<=.1,dof:best.big>.3?.05:best.big>.16?.036:.014,back,why:best.big>.3?'close':best.big>.16?'mid':'full',E0:best.w.e.slice(),line:null,oth:null};
    if(two.length===1){o.oth=two[0].a;o.E1=two[0].w.e.slice()}else if(!two.length&&best.big>.08){o.line=o.lineX=Math.abs(g)>.35?g>0?CN_G:1-CN_G:Math.abs(best.v.x-.5)<.03?(cnH.on==='L'?1-CN_G:CN_G):best.v.x<.5?CN_G:1-CN_G;o.sub=best.a}
    /* is every head whole, at the beginning and at the end, and are we standing in somebody? */
    let bad=(back-1)*.5;for(const b of[Q,cnBack(end,back)]){if(inside(b.p,best))bad+=10;const[dx,dy]=cnSlide(o,b,o.E0,o.E1),t2=Math.tan(b.f*CN_RAD/2),u=cnSee(b,W_.map(q=>q.w.e));bad+=u.filter((c,i)=>{if(c.z<.2||c.x+dx<-.05||c.x+dx>1.05)return false;const big=W_[i].w.hd/(2*c.z*t2),main=W_[i].a===o.sub0||W_[i].a===o.oth;if(!main&&big<.14)return false;/* a real close-up may cut the hair */if(big<.33&&cnStrip(c.y+dy)-big*(main?.62:.5)/strip<-.03)return true;return main&&cnStrip(c.y+dy)>.93}).length}
    if(bad<bs-1e-6){bs=bad;out=o}if(bad<1)break}
  if(out.line!=null)cnH.on=out.line<.5?'L':'R';CN.hist.push([s.c||'own',out.why,out.line!=null?cnH.on:'2',out.back>1?'back':'op',Math.round(base.r)]);return out}

const cnFocus=d=>{cnS.foT=d};
/* called by drawFilm for every frame of every film */
function cnFilm(F,s,u,base){
  const still=cnStill(),far=P=>Math.hypot(P.p[0]-P.q[0],P.p[1]-P.q[1],P.p[2]-P.q[2]);
  if(F.cnI!==F.i){F.cnI=F.i;if(!F.cnNew){F.cnNew=1;if(!RS)cnNewScene();else cnH.sz=[]}try{F.cnP=cnPlan(F,typeof s.cn==='function'?{...s,cn:'raw'}:s,base)}catch(e){console.warn('cinema: a shot kept its old frame',e);F.cnP={dof:0}}cnS.plan=F.cnP;cnShotCut(F,s)}
  if(typeof s.cn==='function'){const P=s.cn(u,F)||base;cnFocus(P.foc||far(P));return cnKicks(P)}
  const pl=F.cnP;cnLook();
  if(pl.s1){const w=cnWho(pl.sub),dt=F.dt||.016,E=pl.E,j=Math.hypot(w.e[0]-E[0],w.e[2]-E[2])>.9;for(let i=0;i<3;i++)E[i]+=(w.e[i]-E[i])*(1-Math.exp(-dt*(j?12:7)));const k=still?0:pl.mv==='settle'?cnEase.back(Math.min(1,u*2.4)):cnEase.soft(u),sp=cnLerp(pl.s1,pl.s2,k);if(still)sp.r=pl.s2.r;if(pl.drink&&!still)sp.r+=Math.sin(F.t*.9)*3;const P=cnPose(sp,E);if(pl.jit&&!still){const t=F.t;P.p[0]+=Math.sin(t*1.9)*.008+Math.sin(t*5.1)*.003;P.p[1]+=Math.sin(t*2.6+1)*.007}
    if(pl.near&&u<.22){cnS.rack=1;cnFocus(cnSee(P,[pl.near])[0].z)}else cnFocus(sp.d);return cnKicks(P)}
  if(pl.E0){const dt=F.dt||.016,fol=(a,E)=>{if(!a||!a.g.visible)return;const e=cnWho(a).e,j=Math.hypot(e[0]-E[0],e[2]-E[2]);for(let i=0;i<3;i++)E[i]+=(e[i]-E[i])*(1-Math.exp(-dt*(j>.6?3:7)))};fol(pl.sub0,pl.E0);fol(pl.oth,pl.E1);const b0=cnBack(base,pl.back),[dx,dy,z]=cnSlide(pl,b0,pl.E0,pl.E1),asp=lowW/lowH,tn=Math.tan(b0.f*CN_RAD/2),b=cnB_.set(b0.p[0]-b0.q[0],b0.p[1]-b0.q[1],b0.p[2]-b0.q[2]),d=b.length()||1;cnRot(Math.atan2(b.x,b.z),Math.asin(clamp(b.y/d,-1,1)),b0.r||0);cnA.set(-dx*2*tn*asp*z,dy*2*tn*z,0).applyQuaternion(cnQ);const o=[cnA.x,b0.p[1]+cnA.y<.12?.12-b0.p[1]:cnA.y,cnA.z];cnFocus(z>.2&&z<30?z:d);return cnKicks({p:b0.p.map((v,i)=>v+o[i]),q:b0.q.map((v,i)=>v+o[i]),f:b0.f,r:b0.r})}
  cnFocus(far(base));return cnKicks(base)}
/* what a cut leaves in the hands: a smash lands too close and springs back, a whip is still swinging */
function cnKicks(P){if(cnS.kick>0){const k=cnS.kick;P={...P,f:P.f*(1+.3*k),r:(P.r||0)+k*5}}if(cnS.whip>0){const k=Math.pow(cnS.whip,2.2)*.5*cnS.whipD,c=Math.cos(k),s=Math.sin(k),x=P.q[0]-P.p[0],z=P.q[2]-P.p[2];P={...P,q:[P.p[0]+x*c+z*s,P.q[1],P.p[2]-x*s+z*c]}}return P}
/* every cut: focus and light jump with it; now and then it is a special one */
function cnShotCut(F,s){cnS.cutAt=1;cnS.rack=0;const pl=F.cnP||{},first=!F.cnSeen;F.cnSeen=1;if(F.end>=1e8)return;if(first){const a=cnTone(F.shots.map(q=>q.say||'').join(' '),{lk:F.lk});F.feel=a.comic>=1&&a.threat<.8&&a.sad<1?'comic':a.sad>=1||a.threat>=1?'dark':''}
  if(s.cut){cnCut(s.cut,{at:pl.E});F.cnLast=pl.sub;return}
  if(first){if(!F.heart&&!(F.warm&&F.junk)&&F.A)cnCut(F.feel==='comic'?'iris':'black',{at:pl.E,ms:F.feel==='comic'?720:480});F.cnLast=pl.sub;return}
  const sn=[].concat(s.snd||[]);if(sn.includes('stab')||sn.includes('smash'))cnCut('smash');else if(sn.includes('thunder'))cnCut('flash');else if(F.feel==='comic'&&!cnH.whip&&pl.sub&&F.cnLast&&pl.sub!==F.cnLast&&(pl.size==='close'||pl.size==='mid')){cnH.whip=1;cnCut('whip')}F.cnLast=pl.sub}

/* light you could put your hand in: only where a scene has one strong light */
const CN_RAY={stage:[[.5,.4,.26],3,.9,-.6],lamp:[[.42,.27,.12],2,.8,-.9],rite:[[.4,.12,.05],2,1.2,-1.6],dawn:[[.34,.22,.13],4,2.2,-2.2],dusk:[[.3,.15,.08],4,2.2,-2.2],moon:[[.12,.16,.28],3,2,-2],eve:[[.34,.2,.1],4,2.2,-2.4],dream:[[.2,.17,.3],4,2.4,-2.4]},cnRayG={};
const cnRayMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uTime:U.uTime},vertexShader:'attribute vec3 color;varying vec2 v;varying vec3 vC;varying float vZ;void main(){v=uv;vC=color;vec4 p=modelViewMatrix*vec4(position,1.);vZ=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'precision highp float;varying vec2 v;varying vec3 vC;varying float vZ;uniform float uTime;void main(){float a=pow(max(0.,1.-abs(v.x*2.-1.)),1.6)*smoothstep(0.,.2,v.y)*smoothstep(1.,.55,v.y);a*=.8+.2*sin(v.x*17.+uTime*.35+vC.r*9.);gl_FragColor=vec4(vC*a*smoothstep(.6,2.4,vZ),1.);}'});
function cnRays(F,k){const R=CN_RAY[k];if(!R||GFX.lines<220&&!window.GFX_LOW)return;if(!cnRayG[k]){const[c,n,w,z]=R,p=[],u=[],col=[],r=makeRng('ray'+k),one=k==='stage'||k==='lamp';for(let i=0;i<n;i++){const x=one?(i-(n-1)/2)*1.7:-3+i*1.9+r()*.6,z0=z-(one?0:i*.35),t=[x+(one?0:-3.4),5.6,z0-1.2],b=[x+(one?(r()-.5)*.5:1.0),-.05,z0+.6],a=w*(one?.25:.6),q=w*(one?1.5:1.1),A=[t[0]-a,t[1],t[2]],B=[t[0]+a,t[1],t[2]],C=[b[0]+q,b[1],b[2]],D=[b[0]-q,b[1],b[2]];for(const[P,U1]of[[D,[0,0]],[C,[1,0]],[B,[1,1]],[D,[0,0]],[B,[1,1]],[A,[0,1]]]){p.push(...P);u.push(...U1);col.push(...c.map(v=>v*(.75+.4*((i*7)%3)/2)))}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));cnRayG[k]=g}
  const m=new THREE.Mesh(cnRayG[k],cnRayMat);m.renderOrder=6;m.frustumCulled=false;F.scene.add(m);return m}
{const o=rollFilm;rollFilm=function(F){if(F.lk===undefined&&F.shots){const s=F.shots.find(q=>!q.black);F.lk=s&&s.l||(F.shots.some(q=>q.l)?'eve':'')}if(F.lk&&!F.warm)cnRays(F,F.lk);const pr=o(F);cnLook(1);return pr.then(v=>{cnS.plan=null;return v})}}
const CN_SUN={eve:.8,warm:.35,close:.35};
/* a rim of light on everybody, so that they stand off the background */
const cnRim=new THREE.Vector3();
{const o=draw;draw=function(sc,cam){cnS.fight=arena.on&&!film&&sc===stage.scene;if(!(film||RS&&!RS.paused))return o(sc,cam);const r=U.uRimC.value;cnRim.copy(r);r.multiplyScalar(1.75);const g=U.uGold.value,k=film&&film.shots&&film.i>=0?CN_SUN[film.shots[film.i].l||film.lk]||0:0;if(k&&!film.A)U.uGold.value=Math.max(g,k);try{o(sc,cam)}finally{r.copy(cnRim);U.uGold.value=g}}}

/* ================= 5. THE STAGE (stage.js) ================= */
const CN_KIND={two:'full',ots:'mid',face:'close',lead:'mid',side:'mid',low:'mid',wide:'wide',high:'wide',back:'full'};
/* the same questions raShot always asked: is there a wall, a roof or a head in the way? */
function cnCost(P,e,O,over,e2){
  let c=0;const[px,py,pz]=P.p;for(let i=1;i<=12;i++){const u=i/12,x=e[0]+(px-e[0])*u,y=e[1]+(py-e[1])*u,z=e[2]+(pz-e[2])*u;if(Math.hypot(x-e[0],z-e[2])>.3&&y<raTall(x,z)+(i>10?.35:.05))c+=i>9?3:2;if(!room&&y<heightAt(x,z)+.2)c+=2}
  const v=cnSee(P,[e,...O.map(b=>b.w.e)]),me=v[0],tn=Math.tan(P.f*CN_RAD/2);O.forEach((b,i)=>{const q=v[i+1],hb=b.w.hd/(2*Math.max(.1,q.z)*tn),dx=Math.abs(q.x-me.x)*lowW/lowH,ov=over===b.a;if(!ov&&Math.hypot(px-b.w.e[0],pz-b.w.e[2])<(b.a.c?.95:.72))c+=6;if(q.z>0&&q.z<me.z-.12&&dx<hb*.62+.1)c+=ov?2.5:3.2;if(!ov&&q.z>0&&q.z<me.z*.62&&q.x>-.05&&q.x<1.05)c+=.9;if(q.z>.3&&cnStrip(q.y)<-.02&&q.x>0&&q.x<1&&!ov)c+=.35});
    /* a wall that fills half of the picture is in the way as well, even if it hides nobody */
  if(c<3){const d=[e[0]-px,e[1]-py,e[2]-pz],l=Math.hypot(d[0],d[2])||1,h=l*Math.tan(P.f*CN_RAD/2)*lowW/lowH*.8;for(const k of[-1,1])for(const u of[.35,.65]){const x=px+d[0]*u+d[2]/l*h*u*k,z=pz+d[2]*u-d[0]/l*h*u*k;if(py+d[1]*u<raTall(x,z)-.1)c+=.55}}
  if(e2){const b=cnSee(P,[e2])[0];O.forEach((o,i)=>{const q=v[i+1];if(over!==o.a&&q.z>0&&q.z<b.z-.2&&(Math.abs(q.x-b.x)<.07||(q.x-me.x)*(q.x-b.x)<0))c+=2.2});
    /* a post in front of the other one, or between the two, spoils a picture of two people */
    for(const T of[e2,[(e[0]+e2[0])/2,(e[1]+e2[1])/2-.2,(e[2]+e2[2])/2]])for(let i=3;i<12;i++){const u=i/12;if(T[1]+(py-T[1])*u<raTall(T[0]+(px-T[0])*u,T[2]+(pz-T[2])*u)){c+=.7;break}}}
  if(room&&(px<1.1||px>room.w+.9||pz<1.4||pz>room.h+7))c+=5;return c}
const cnShot0=raShot;
raShot=function(kind,A,B,o={}){try{return cnStage(kind,A,B,o)}catch(e){if(!cnStage.err){cnStage.err=1;console.warn('cinema: the stage kept its old camera',e)}return cnShot0(kind,A,B,o)}};
function cnStage(kind,A,B,o){
  const R=RS,L=Object.values(R.act).filter(a=>!a.gone&&!a.leave);if(!A||A.gone)A=R.act.me;if(!B||B.gone||B===A||B.id===A.id)B=A===R.act.me?L.find(a=>a!==A&&!a.c)||null:R.act.me;if(o.own)B=null;cnLook(1);if(!R.cnNew){R.cnNew=1;cnNewScene()}
  const w=cnWho(A),bw=B&&cnWho(B),front=R.th,to=bw?Math.atan2(bw.e[0]-w.e[0],bw.e[2]-w.e[2]):A.yaw,far=bw?Math.hypot(bw.e[0]-w.e[0],bw.e[2]-w.e[2]):9,tn=cnTone(R.cnTx,{who:A.id});
  /* one side of the line, for the whole scene */
  const sd=bw?(Math.cos(cnWrap(to+PI/2-front))>=0?1:-1):Math.sin(front-A.yaw)>=0?1:-1,face=bw&&!A.leave?to:A.yaw,roll=o.tilt!=null?CN.dutch(o.tilt):o.r!=null?o.r:cnTilt(tn,-sd);let z=o.again?o.size:cnSize(o.size||(kind==='face'&&A.c?'mid':CN_KIND[kind]||'mid')),sp,mv=o.mv,over=null,sub=A;
  if(kind==='wide'||kind==='high'){const all=[w,...L.filter(a=>a!==A&&a.id!==A.id&&Math.hypot(a.x-A.x,a.z-A.z)<5.5).map(a=>cnWho(a))];sp=cnCrowd(all,{size:z,yaw:front+(cnH.n%2?.22:-.22),pitch:kind==='high'?.85:.17,roll,y:kind==='high'?.42:undefined,f:o.f});mv=mv||'crane'}
  else if((kind==='ots'||kind==='back')&&bw&&far<4.5){const bk=kind==='back';sub=bk?B:A;sp=cnTwo(bk?bw:w,bk?w:bw,{over:1,size:z,sd:bk?-sd:sd,roll,f:o.f});if(sp.over)over=bk?A:B;mv=mv||'push'}
  else if(kind==='two'&&bw&&far<4.2){sp=cnTwo(w,bw,{size:z,sd,roll,f:o.f});mv=mv||(cnH.n%2?'arc':'push')}
  else{sp=cnSpec(w,{size:z,on:o.on,yaw:face+(kind==='back'?PI:0)+sd*(kind==='side'||kind==='lead'?.62:.46),pitch:kind==='low'?-.2:.03,roll,f:o.f||(kind==='low'?38:0)});if(!o.on)sp.x=Math.sin(face-sp.az)>=0?CN_G:1-CN_G;mv=mv||(tn.sad>=1?'pull':cnH.n%3?'push':'arc')}
  const sw=sub===A?w:bw,O=L.filter(a=>a!==sub&&a.id!==sub.id).map(a=>({a,w:cnWho(a)})),bk=!['wide','high','two','back'].includes(kind);let best=null,bc=1e9;
  for(const m of[1,.84,.7])for(const q of[0,.18,-.18,.36,-.36,.6,-.6,.9,-.9,1.3,-1.3,1.9,-1.9,2.6]){for(const e of[0,.12,.3]){const s={...sp,az:sp.az+q,el:sp.el+e,d:sp.d*m};
      /* round to the other cheek: change lines too, so that there is still room in front of the nose */
      if(bk&&!sp.over&&!o.on){const g=Math.sin(face-s.az);if(Math.abs(g)>.12)s.x=g>0?CN_G:1-CN_G}
      const P=cnPose(s,sw.e);let k=cnCost(P,sw.e,O,over,sp.two&&bw?bw.e:null)+Math.abs(q)*(sp.over||sp.two?1.3:.75)+e*2+(1-m)*1.8;if(bk)k+=Math.max(0,.1-Math.cos(s.az-sw.yaw))*3;if(room&&P.p[2]<sw.e[2]+.3)k+=3;if(k<bc-1e-6){bc=k;best=s}}if(bc<.01)break}
  /* past the shoulder and nothing but shoulder: then no shoulder */
  if(over&&bc>3)return cnStage(kind==='back'?'wide':'face',A,B,{...o,again:1,size:o.size||(kind==='back'?'wide':'mid')});
  sp=best;cnH.on=sp.x<.5?'L':'R';const s1=mv==='pull'?{...sp,d:sp.d*.86}:{...sp},s2=mv==='pull'?{...sp}:cnMoveTo(sp,mv,1);
  /* the move must not end inside something the first picture missed */
  if(cnCost(cnPose(s2,sw.e),sw.e,O,over)>cnCost(cnPose(s1,sw.e),sw.e,O,over)+1.5)Object.assign(s2,s1);if(roll){s1.r=roll*.55;s2.r=roll}
  const E=sw.e.slice(),P=cnPose(s1,E),q=cnPose(s2,E),nx={p:P.p,q:P.q,p2:q.p,q2:q.q,f:sp.f,t:0,d:o.d||7,r:sp.r||0,k:kind,ax:A.x,az:A.z,cn:{s1,s2,mv,sub,E,fr:0,size:sp.size,kind,rack:over&&cnH.n%3===0?over:null,cost:bc},trk:o.trk?A:null,cut:o.cut};
  CN.hist.push([kind,sp.size,cnH.on,mv,Math.round(roll),+bc.toFixed(1)]);
  /* cut on action: the gesture starts, and a moment later we are somewhere else */
  R.cnNext=nx;R.cnT=.1;if(!R.cam||!R.cam.cn||R.skip||cnStill())cnTake(R)}
function cnTake(R){const c=R.cam=R.cnNext;R.cnNext=null;cnS.cutAt=1;cnS.rack=0;const g=room||cnDark()>.5&&U.uNight.value<.3?null:U.uNight.value>.45?'night':U.uGold.value>.4?'dusk':'day';cnS.plan={grade:g,dof:CN_FOC[c.cn.size]||.02,expo:1.04};if(c.cut)cnCut(c.cut,{at:c.cn.E})}
{const o=raCam;raCam=function(dt){
  const R=RS;if(R&&R.cnNext&&(R.cnT-=dt)<=0)cnTake(R);const c=R&&R.cam;if(!c||!c.cn)return o(dt);c.t+=dt;cnLook();const n=c.cn,still=cnStill(),u=clamp01(c.t/c.d),A=n.sub,w=cnWho(A),E=n.E;
  /* the words come and go: the frame breathes with them, it does not jump */
  const V=n.V||(n.V={tt:cnVw.tt,tb:cnVw.tb}),kv=1-Math.exp(-dt*6);V.tt+=(cnVw.tt-V.tt)*kv;V.tb+=(cnVw.tb-V.tb)*kv;
  /* somebody who walks away walks out of the picture; somebody who only shifts is followed, gently */
  const go=A.path&&A.path.length&&!c.trk&&(A.leave||R.sp!==A),near=Math.hypot(w.e[0]-E[0],w.e[2]-E[2]),lp=n.lp||w.e,hop=Math.hypot(w.e[0]-lp[0],w.e[2]-lp[2])>.45;n.lp=w.e;if(R.act[A.id]===A&&!A.gone){if(n.fr++<4&&near<.6||hop)for(let i=0;i<3;i++)E[i]=w.e[i];else for(let i=go?1:0;i<(go?2:3);i++)E[i]+=(w.e[i]-E[i])*(1-Math.exp(-dt*(near>1?2.4:6)))}
  const k=still?0:n.mv==='settle'?cnEase.back(Math.min(1,u*2.4)):u*(2-u),sp=cnLerp(n.s1,n.s2,k);if(still)sp.r=n.s2.r;const P=cnKicks(cnPose(sp,E,V)),j=still?0:R.jolt||0;R.jolt=j>.004?j*Math.exp(-dt*7):0;
  cam3.fov=P.f;cam3.updateProjectionMatrix();cam3.position.set(P.p[0]+(Math.random()-.5)*j,P.p[1]+(Math.random()-.5)*j,P.p[2]);cam3.lookAt(...P.q);if(P.r)cam3.rotateZ(P.r*CN_RAD);cam3.updateMatrixWorld();R.dist=sp.d;c.q=P.q;c.p=P.p;
  if(n.rack&&c.t<.75&&!n.rack.gone){cnS.rack=1;cnFocus(Math.max(.4,cnSee(P,[cnWho(n.rack).e])[0].z))}else cnFocus(sp.d)}}
/* the camera hears what is being said, and a comic exchange gets one whip */
{const o=raAuto;raAuto=function(A,w,raw){const R=RS,n=R.cam;R.cnTx=raw;try{o(A,w,raw)}finally{R.cnTx=''}if(R.cnNext&&n&&n.cn&&!cnH.whip&&R.turn>4&&A&&n.cn.sub!==R.cnNext.cn.sub&&R.cnNext.cn.size==='close'&&cnTone(raw).comic>=1.2&&!dread()){cnH.whip=1;R.cnNext.cut='whip'}}}
{const o=raClose;raClose=async function(){try{return await o()}finally{if(!RS)cnS.plan=null}}}
/* the first picture of a funny scene opens like an eye */
{const o=raOpen;raOpen=async function(ev){const R=await o(ev);if(!R)return R;const t=cnTone(JSON.stringify(ev&&ev.do||'').slice(0,1400));if(t.comic>=1&&dread()<2&&t.threat<1&&!cnStill()){R.black.style.transition='none';R.black.style.opacity=0;cnCut('iris',{ms:760})}return R}}

/* ================= 6. THE CUT ================= */
document.head.append(el('style',`#cnbars i{position:fixed;left:0;right:0;height:var(--h,7vh);background:#000;z-index:3;pointer-events:none;transition:transform .62s cubic-bezier(.22,.8,.24,1),height .5s cubic-bezier(.3,.7,.3,1)}#cnbars i:first-child{top:0;transform:translateY(-101%)}#cnbars i:last-child{bottom:0;transform:translateY(101%)}#cnbars.on i,#cnbars.on.film i{transform:none}#cnbars.film i{z-index:59}
#film u{display:none}#cnov{position:fixed;inset:0;z-index:58;pointer-events:none;display:none}@media (prefers-reduced-motion:reduce){#cnbars i{transition:none}}`));
const cnBarE=el('div',{id:'cnbars','aria-hidden':'true'},el('i'),el('i')),cnOv=el('div',{id:'cnov','aria-hidden':'true'}),cnIr={on:0};document.body.append(cnBarE,cnOv);let cnBarC='',cnBarHt=7;
function cnBars(){const b=film&&!cnIsCamp()?film.box||1:null,open=b&&b.classList&&b.classList.contains('open'),on=b?!open:!!(RS&&!RS.paused);if(on)cnBarHt=Math.round(cnBarH()*(cnS.man&&cnS.man.bars!=null?cnS.man.bars:1)*1000)/10;const c=(on?'on':'')+(b&&b.classList&&!b.classList.contains('telling')?' film':'')+'|'+cnBarHt;if(c===cnBarC)return;cnBarC=c;cnBarE.className=c.split('|')[0];cnBarE.style.setProperty('--h',cnBarHt+'vh')}
/* bars must also go away when nothing is being drawn */
setInterval(()=>{if(cnBarC.startsWith('on')&&!film&&!RS)cnBars()},400);
function cnIris(n){
  const I=cnIr;if(!I.on)return;let u=clamp01((n-I.t0)/I.ms);if(u>=1){I.on=0;if(I.out){/* shut: it stays shut until the next cut opens it, but never for long */cnOv.style.background='#000';cnOv.style.opacity=1;clearTimeout(I.hold);I.hold=setTimeout(()=>{if(!I.on)cnCut('black',{ms:300})},900)}else cnOv.style.display='none';return}
  if(I.kind==='black'){cnOv.style.background='#000';cnOv.style.opacity=I.out?u:1-u*u*(3-2*u);return}
  /* it opens onto the eyes, waits half a breath, and goes the rest of the way */
  let x=.5,y=.42;const pl=film&&film.cnP,E=I.at||(pl&&pl.sub?cnWho(pl.sub).e:RS&&RS.cam&&RS.cam.cn?RS.cam.cn.E:null),cam=film?film.cam:cam3;if(E&&cam){cnA.set(...E).project(cam);if(cnA.z<1&&Math.abs(cnA.x)<1.1&&Math.abs(cnA.y)<1.1){x=cnA.x*.5+.5;y=.5-cnA.y*.5}}
  if(I.out)u=1-u;const r=(u<.42?.16*cnEase.back(u/.42):u<.58?.16:.16+1.25*Math.pow((u-.58)/.42,2.2))*Math.max(innerWidth,innerHeight);cnOv.style.opacity=1;cnOv.style.background=`radial-gradient(circle at ${(x*100).toFixed(1)}% ${(y*100).toFixed(1)}%,transparent ${Math.max(0,r-1.5).toFixed(1)}px,#000 ${Math.max(.1,r+1.5).toFixed(1)}px)`}
function cnCut(kind,o={}){
  cnS.cutAt=1;if(cnStill()&&kind!=='black')return;
  if(kind==='iris'||kind==='black'){clearTimeout(cnIr.hold);Object.assign(cnIr,{on:1,kind,out:o.out?1:0,ms:o.ms||(kind==='iris'?720:420),t0:performance.now(),at:o.at});cnOv.style.display='block';cnOv.style.opacity=o.out?0:1;cnOv.style.background='#000'}
  else if(kind==='whip'){cnS.whip=1;cnS.whipD=o.dir||(cnH.on==='L'?1:-1);snd('whirl')}else if(kind==='smash'){cnS.kick=1;if(cnMayFlash())cnS.flash=.16}else if(kind==='flash'){if(cnMayFlash())cnS.flash=.55}
  else if(kind==='match'||kind==='wipe'){/* the picture that is still in the scene buffer, finished once more and kept */if(!R3||!sceneRT||!cnPrevRT)return;POST.uMx.value=0;POST.map.value=sceneRT.texture;cnPass(postMat,cnPrevRT);R3.setRenderTarget(null);cnS.mx=kind==='match'?1:2;cnS.mxT=performance.now();cnS.mxD=o.ms||(kind==='match'?260:520)}
}
/* the overlay must not wait for a picture that never comes */
setInterval(()=>{if(cnIr.on&&performance.now()-cnIr.t0>cnIr.ms+250)cnIris(performance.now())},250);

/* ---------- where did the eyes land? ---------- */
function cnMeasure(){
  const n=film?film.cnP:RS&&RS.cam&&RS.cam.cn,cam=film?film.cam:cam3;if(!n||!n.sub)return null;const a=n.sub;cnA.set(...cnWho(a).e).project(cam);const x=cnA.x*.5+.5,y=cnStrip(.5-cnA.y*.5),sx=n.s1?n.s1.x:n.lineX;return{who:film?cnName(film,a):a.id,kind:n.kind||'own',size:n.size||'',x:+x.toFixed(3),y:+y.toFixed(3),line:sx,ex:+Math.abs(x-sx).toFixed(4),gold:+Math.min(Math.abs(x-CN_G),Math.abs(x-1+CN_G)).toFixed(4)}}
window.CN=CN;if(glW)fitGL(true);
