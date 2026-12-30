/* The hard look: bodies for the void species, armour and light on everyone else, people with proper legs,
   and projected shadows with a single translucent layer per depth. */

/* ---------- shadows: every model is drawn a second time, squashed onto the land along the sun ---------- */
U.uHgt={value:null};U.uHs={value:new THREE.Vector2(1,1)};
const castMat=new THREE.ShaderMaterial({uniforms:{...U,map:{value:atlas},uFlat:{value:0},uKeep:{value:0}},side:THREE.DoubleSide,
  vertexShader:`uniform sampler2D uHgt; uniform vec2 uHs,uFog; uniform vec3 uSun; uniform float uFlat; attribute float sway; varying vec2 vT; varying float vF,vS;
float hx(vec2 p){return texture2D(uHgt,(clamp(p,vec2(0.),uHs-1.)+.5)/uHs).r;}
float land(vec2 p){if(uFlat>-900.) return uFlat; vec2 i=floor(p),f=p-i; return mix(mix(hx(i),hx(i+vec2(1.,0.)),f.x),mix(hx(i+vec2(0.,1.)),hx(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec4 w=modelMatrix*vec4(position,1.); float g=land(w.xz),h=max(0.,w.y-g); w.xz-=uSun.xz/uSun.y*min(h,9.)*.72; w.y=land(w.xz)+.045; vT=uv; vS=sway; vec4 p=projectionMatrix*viewMatrix*w; vF=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.); if(uFlat>900.) p=vec4(2.,2.,2.,1.); gl_Position=p;}`,
  fragmentShader:`precision highp float; uniform sampler2D map; uniform float uKeep,uNight; varying vec2 vT; varying float vF,vS;
void main(){if(vF>.55) discard; if(uKeep>.5&&(vS>.0005||texture2D(map,vT).a<.5)) discard; gl_FragColor=vec4(.015,.02,.08,mix(.25,.095,uNight)*(1.-smoothstep(.3,.55,vF)));}`,
  transparent:true,depthWrite:true,depthFunc:THREE.LessDepth});
castMat.polygonOffset=true;castMat.polygonOffsetFactor=-3;castMat.polygonOffsetUnits=-6;
const castProps=castMat.clone();castProps.uniforms={...castMat.uniforms,uKeep:{value:1}};
function castTick(r,scene){const v=scene===worldScene?-999:scene===snapScene||scene===titleScene&&0?999:0;if(this.material.uniforms.uFlat.value!==v){this.material.uniforms.uFlat.value=v}this.material.uniformsNeedUpdate=true}
/* gives every mesh under g a shadow of its own, moving as it moves */
function castAll(g,mat=castMat,skip){const L=[];g.traverse(m=>{if(m.isMesh&&!m.userData.aura&&m.visible&&!(skip&&skip(m)))L.push(m)});for(const m of L){const c=new THREE.Mesh(m.geometry,mat);c.onBeforeRender=castTick;c.renderOrder=.5;c.userData.cast=1;c.frustumCulled=false;m.add(c)}return g}
/* the land as a picture of heights, so a shadow climbs the steps it falls on */
function castLand(){const w=WW+1,h=WH+1,d=new Float32Array(w*h*4);for(let i=0;i<w*h;i++)d[i*4]=HG[i];const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.needsUpdate=true;if(U.uHgt.value)U.uHgt.value.dispose();U.uHgt.value=t;U.uHs.value.set(w,h)}

/* ---------- hardware for everyone: shoulder plates, back fins, a lit core, a brow that means it ---------- */
const lit=(c,k=1.25)=>mixc(c,WHITE,.28).map(v=>v*k);
function kitOut(X){
  const{f,C,out,M,B,H,F,hx,hy,hz,rx,ry,rz,mg,w}=X,s0=hashStr(f.torso+f.head+f.arms+f.pat+f.tail),qn=f.torso==='queen',nu=VOID_NEW.has('torso'+f.torso),fm=f.form|0,met=f.met,dark=mixc(C.accD,[.12,.13,.18],.55),glow_=lit(C.iris),pl='plate',hd={hard:1};
  if(nu)return;if(fm<2)furCoat(X);if(fm>1)warpOut(X);
  const[ax,ay,az,al,at]=M.arm,tk=Math.sqrt(at||1);
  if(met&&!['none','wings','fins','flippers','branches','sleeves'].includes(f.arms)&&f.wear!=='pauldron')for(const s of[-1,1]){const g=out[s<0?'armR':'armL'];if(!g)continue;const G=g.g,q=al*tk*(qn?.72:1);
    slab(G,[s*(ax+.045*q),ay+.045*q,az],[0,0,1],[s*.62,-.55,0],[[-.1*q,-.085*q],[.1*q,-.085*q],[.12*q,.04*q],[0,.12*q],[-.12*q,.04*q]],.018*q,pl,dark,{puff:2.4,mid:mixc(dark,WHITE,.18)});
    G.limb([s*(ax+.02*q),ay+.1*q,az-.02],[s*(ax+.17*q),ay+.19*q,az-.07],.036*q,0,pl,dark,{n:4,...hd});G.box(Math.min(s*(ax+.1*q),s*(ax+.112*q)),ay-.015*q,az-.055*q,Math.max(s*(ax+.1*q),s*(ax+.112*q)),ay+.005*q,az+.055*q,F,glow_,{s:-1})}
  /* put together by somebody in a hurry: a seam down the front, held with staples */
  if(fm&&!mg&&!qn&&s0%5<3){const[cx,cy,cz]=M.chest,[wx,wy,wa,wb]=M.waist,A=[.03,cy+.05,cz+.004],Z=[-.02,wy,(M.waist[3]||.15)+.004],up=M.upright;if(up){for(let i=0;i<7;i++){const p=v3(A,Z,i/6),q=v3(A,Z,Math.min(1,(i+1)/6));if(i<6)B.limb(p,q,.011,.011,F,[.3,.03,.05],{n:4});if(i%2===0)B.limb([p[0]-.05,p[1]-.008,p[2]+.004],[p[0]+.05,p[1]+.008,p[2]+.004],.008,.008,'plate',[.6,.62,.66],{n:3})}}}
  if(0){const y=M.back.y,z=M.back.z*.4;for(let i=0;i<3;i++){const s=s0%8?1:-1,x=s*(M.waist[2]||.18)*1.02;B.ellipsoid(x,y-.04-i*.06,z+i*.02,.02,.03+i*.004,.05,F,[.42,.05,.07],{seg:6,ring:4});B.limb([x,y-.04-i*.06,z-.05],[x+s*.03,y-.03-i*.06,z+.07],.011,.006,F,[.86,.8,.66],{n:5})}}
  const bk=M.back;
  if((met||fm>1)&&f.back==='none'&&!mg&&!qn){const n=4;for(let i=0;i<n;i++){const u=i/(n-1)-.5,p=bk.up?[0,bk.y-u*.34,bk.z+.05]:[0,bk.y-.05-Math.abs(u)*.05,bk.z-u*bk.l*.95],k=1-Math.abs(u)*.7,e=bk.up?[0,p[1]+.09*k,p[2]-.17*k]:[0,p[1]+.17*k,p[2]-.1*k];B.limb(p,e,.055*k,0,pl,dark,{n:3,...hd,col2:mixc(C.acc,WHITE,.2)})}}
  if(met&&s0%3!==1){const[cx,cy,cz]=M.chest,q=mg?.75:1,z=cz+(mg?.0:.012);B.limb([0,cy,z-.05],[0,cy,z+.02],.062*q,.05*q,pl,dark,{n:6,cap:1,...hd});B.ellipsoid(0,cy,z+.022,.03*q,.03*q,.016,F,glow_,{seg:6,ring:4,s:-1})}
  if(fm&&!qn&&!['robot','helm','insect','hammer','shark','moon'].includes(f.head)&&!['cyclops','button','sleepy','dot'].includes(f.eye))for(const s of[-1,1])H.limb([hx+s*.1*rx,hy+.3*ry,hz+rz*1.02],[hx+s*.86*rx,hy+.7*ry,hz+rz*.52],.05*rx/.25,.012,F,mixc(C.far,C.ink,.35),{n:4,...hd});
}

/* ---------- fur, for the friendly ones: loose tufts laid over each other, so the outline is soft and never quite still ---------- */
const NOFUR=new Set(['jelly','turtle','crab','jar','clock','snail','totem','shroom','urchin','starfish','ghost','cloud','tree','beetle','mantis','bug','ray']),own_=(g,i,fn)=>{const a=g.p.length/9;fn();(g.own=g.own||[]).push([a,g.p.length/9,i])};
const tuft_=(g,p,d,l,r,c,tip)=>{const k=l/(Math.hypot(...d)||1);const q=g.q;g.q=1;k&&g.limb(p,[p[0]+d[0]*k*.86,p[1]+d[1]*k*.86,p[2]+d[2]*k*.86],r*.8,0,'fur',c,{n:5,flatten:1.75,col2:tip||mixc(c,WHITE,.12)});g.q=q};
function furCoat(X){
  const{f,C,out,M,B,H,Q,hx,hy,hz,rx,ry,rz,mg,k,w}=X,T=f.torso;if(f.met||NOFUR.has(T))return;
  const fm=f.form|0,pale=mixc(C.pale,C.main,.28),main=C.main,lite=C.lite,sock=['mask','patch','galaxy','socks'].includes(f.pat)?C.acc:C.main,up=M.upright,bare=['none','scarf','belt','shorts','tie','bowtie'].includes(f.wear),dn=fm?.8:1;
  if(!mg){
    const[cx,cy,cz]=M.chest,cw=Math.min(1.25,Math.max(.7,(M.waist[2]||.18)/.19));
    if(bare&&T!=='queen')for(let r=0;r<3;r++)for(let i=0,n=5-r;i<n;i++){const x=(i-(n-1)/2)*.062*cw,y=cy+.1-r*.07;tuft_(B,[cx+x,y,cz-.045],[x*1.3,-.8,.42],.135*dn,.05,mixc(pale,main,.3-r*.12),pale)}
    /* a collar of fur where the head meets the shoulders */
    const n=M.neck;if(n&&T!=='queen'&&f.fluff!=='mane'&&f.wear!=='scarf')for(let i=0;i<11;i++){const a=i/11*6.283,s=Math.sin(a),c=Math.cos(a),R=M.nr*1.0;tuft_(B,[n[0]+s*R,n[1]+.035,n[2]+c*R],[s,-.75,c],.12*dn,.055,c>.2?pale:i%2?main:lite)}
    /* cheeks, and a lock between the ears */
    if(H&&!['robot','helm','insect','skull','frog','duck','avian','shark','croc','squid','hammer','moon','pumpkin','owl','hippo','tyrant','tricera','pterohead'].includes(f.head)){for(const s of[-1,1])for(let i=0;i<4;i++)tuft_(H,[hx+s*rx*(.8-i*.04),hy-ry*(.0+i*.2),hz+rz*(.34-i*.05)],[s*(1-i*.12),-.35-i*.28,-.35],(.17-i*.016)*k*dn,.062*k,i%2?main:mixc(pale,main,.15));
      if(f.fluff!=='hair'&&T!=='queen')for(const x of[-.35,0,.35])tuft_(H,[hx+x*rx*.5,hy+ry*.88,hz+rz*.3],[x,.9,.45],.13*k,.045*k,x?main:lite)}
    /* loose fur over the hips, or along a long back */
    if(up&&T!=='queen'){const[qx,qy,a,b]=M.waist;if(f.wear!=='shorts')for(let i=0;i<13;i++){const u=i/13*6.283,s=Math.sin(u),c=Math.cos(u);tuft_(B,[qx+s*a*.93,qy+.03,c*b*.93],[s*.5,-1,c*.5],.13*dn,.05,c>.6?pale:i%2?main:C.far)}}
    else if(!up&&f.back==='none'&&T!=='snake'&&T!=='worm')for(let i=0;i<6;i++){const z=M.back.z+M.back.l*(.5-i/5);tuft_(B,[0,M.back.y-.075,z],[0,.55,-.9],.17*dn,.06,i%2?C.acc:C.accD)}
  }else for(const s of[-1,0,1])tuft_(B,[hx+s*.06,(M.cy??hy+ry)-.03,hz+(M.cz||0)],[s*.5,1,.25],.16,.055,s?main:lite);
  for(const k1 of['armR','armL']){const g=out[k1]&&out[k1].g;if(!g||!g.J||!['paws','claws','fists','mitts'].includes(f.arms))continue;const s=k1==='armR'?-1:1,A=out[k1].pv,al=M.arm[3],q=al*Math.sqrt(M.arm[4]||1)*(T==='queen'?.7:1),e=g.J[0],W=g.J[g.J.length-1];
    own_(g,0,()=>{for(let i=0;i<5;i++){const a=(i/4-.5)*2.6;tuft_(g,[A[0]+s*Math.cos(a)*.03*q,A[1]+.02*q,A[2]+Math.sin(a)*.05*q],[s*Math.cos(a)*.7,-.9,Math.sin(a)*.6],.13*q*dn,.05*q,i%2?lite:main)}});
    own_(g,1,()=>{for(let i=0;i<5;i++){const a=i/5*6.283+.5;tuft_(g,[W[0]+Math.sin(a)*.022*q,W[1]+.075*q,W[2]-.02*q+Math.cos(a)*.022*q],[Math.sin(a)*.8,-1,Math.cos(a)*.8+.2],.1*q*dn,.036*q,sock===main?lite:sock)}tuft_(g,[e[0],e[1]-.01,e[2]-.03*q],[s*.2,-.6,-.9],.12*q,.045*q,main)})}
  if(['paws','hooves'].includes(f.legs)&&T!=='queen')M.legs.forEach(([x,z],i)=>{const o=out['leg'+i];if(!o||!o.g.J)return;const g=o.g,s=Math.sign(x)||1,q=M.th,K=g.J[0],h=g.J[1];
    own_(g,0,()=>{if(f.wear!=='shorts')for(let j=0;j<3;j++)tuft_(g,[K[0]+s*.035*q,K[1]+.07,K[2]-.02*q-j*.035*q+.03],[s*.5,-1,-.35-j*.2],.12*q*dn,.05*q,j%2?lite:main)});
    if(h)own_(g,1,()=>{for(let j=0;j<4;j++){const a=j/4*6.283+.78;tuft_(g,[h[0]+Math.sin(a)*.02*q,h[1]+.055,h[2]+Math.cos(a)*.02*q],[Math.sin(a)*.6,-1,Math.cos(a)*.6-.2],.1*q*dn,.036*q,sock===main?lite:sock)}})});
}
/* ---------- what the curse does. Teeth and eyes have to go somewhere ---------- */
const MEAT=[.36,.05,.07],HOLE=[.05,.005,.012],BONEY=[.9,.83,.66];
/* a mouth lying on a surface: c center, a which way it faces around y, o.v upright, w and h half sizes */
function gob_(g,c,a,w,h,o={}){const S=Math.sin(a),K=Math.cos(a),U=[K,0,-S],V=[0,1,0],n=[S,0,K],P=(x,y,z=0)=>{const[u,v]=o.v?[y,x]:[x,y];return[0,1,2].map(i=>c[i]+U[i]*u+V[i]*v+n[i]*z)},N=12,rim=i=>{const q=i/N*6.283;return[Math.sin(q)*w,Math.cos(q)*h*(1-.35*Math.abs(Math.sin(q)))]};
  g.fan(Array.from({length:N},(_,i)=>P(...rim(i),.004)),'fur',HOLE,{n});for(let i=0;i<N;i++)g.limb(P(...rim(i)),P(...rim(i+1)),h*.17,h*.17,'fur',i%3?MEAT:mulc(MEAT,1.4),{n:4});
  const m=o.n||8;for(const s of[1,-1])for(let i=0;i<m;i++){const x=(i+.5+(s>0?0:.35))/m*2-1.05,y=h*(1-.35*Math.abs(x))*Math.sqrt(Math.max(.05,1-x*x)),l=h*(.75+((i*7+(s>0?0:3))%5)*.14);g.limb(P(x*w*.95,s*y,.01),P(x*w*.9,s*(y-l),.03+h*.2),h*.13,0,'fur',i%4?BONEY:mulc(BONEY,.75),{n:3})}}
function orb_(g,p,r,d,C){const l=Math.hypot(...d)||1,q=k=>p.map((v,i)=>v+d[i]/l*r*k);g.ellipsoid(...p,r*1.22,r*1.12,r*1.22,'fur',MEAT,{seg:5,ring:3});g.ellipsoid(...q(.3),r,r,r,'fur',[.93,.87,.7],{seg:6,ring:4});g.ellipsoid(...q(.82),r*.56,r*.56,r*.56,'fur',mixc(C.iris,[1,.25,.1],.45),{seg:5,ring:3,s:-1});g.ellipsoid(...q(1.14),r*.29,r*.29,r*.29,'fur',[.01,.01,.02],{seg:4,ring:3})}
function warpOut(X){
  const{f,C,out,M,B,H,J,Q,hx,hy,hz,rx,ry,rz,mg,k,w,L}=X,fm=f.form,T=f.torso,s0=hashStr(f.torso+f.head+f.arms+f.pat+f.tail),bot=f.head==='robot';
  /* ribs through the coat */
  if(!mg){const[cx,cy,cz]=M.chest,a=(M.waist[2]||.17)*.94;B.ellipsoid(cx,cy-.04,cz-.035,a*.62,.13,.045,'fur',MEAT,{seg:8,ring:5});
    for(let i=0;i<4;i++)for(const s of[-1,1]){const y=cy+.055-i*.058,r=a*(1-Math.abs(i-1.2)*.09);tube(B,[[cx+s*.012,y-.018,cz+.014,.013],[cx+s*r*.6,y,cz-.012,.017],[cx+s*r*1.0,y+.03,cz-.1,.009]],'fur',BONEY,{n:4})}}
  /* a jaw that opens in two halves, and more teeth than fit */
  if(!mg&&!bot){H.ellipsoid(...Q(0,-.13,.17),.1*k,.06*k,.1*k,'fur',HOLE,{seg:7,ring:4});for(const s of[-1,1]){const a=Q(s*.09,-.1,.02),b=Q(s*.17,-.23,.2),c=Q(s*.1,-.26-(fm>2?.07:0),.39);J.limb(a,b,.05*k,.04*k,'fur',mixc(C.far,MEAT,.45),{n:5});J.limb(b,c,.04*k,.012*k,'fur',mixc(C.far,MEAT,.6),{n:5});for(let i=0;i<5;i++){const p=v3(b,c,i/5);J.limb(p,[p[0]-s*.07*k,p[1]+(.03+.035*(i%2))*k,p[2]+.01],.014*k,0,'fur',BONEY,{n:3})}for(let i=0;i<4;i++)H.limb(Q(s*(.03+i*.034),-.09+i*.012,.3-i*.055),Q(s*(.035+i*.036),-.17-((i*5)%3)*.025,.31-i*.05),.015*k,0,'fur',i%3?BONEY:mulc(BONEY,.8),{n:3})}}
  else if(mg&&!bot)gob_(X.M.faceIn?H:B,[hx,hy-ry*.42,hz+rz*.915],0,rx*.55,ry*(fm>2?.26:.17),{n:10});
  if(fm<3)return;
  /* brutal: a second mouth, eyes where there should not be any, and bone out through the elbows */
  if(!mg){const[wx,wy,wa,wb]=M.waist;gob_(B,M.upright?[0,wy+.03,wb*1.04]:[M.chest[0],M.chest[1]-.03,M.chest[2]+.012],0,.15,.062,{v:M.upright,n:8})}
  const ax=M.arm[0],ay=M.arm[1],az=M.arm[2],spots=[[ax*.8,ay+.05,az+.06],[-ax*.72,ay-.05,az+.09],[M.waist[2]*.9,M.waist[1]+.09,.05],[-M.waist[2]*.93,M.waist[1]-.0,.03]];spots.forEach((p,i)=>{if((s0>>i)%4!==3)orb_(B,p,.034+((s0>>i)%3)*.01,[p[0]*3,.25,.75],C)});
  for(const[x,y,z,r]of[[-.1,.17,.17,.036],[.19,.03,.1,.028],[.05,.215,.13,.024]])orb_(H,mg?[hx+x/.25*rx*.9,hy+y/.25*ry*.85,hz+rz*.72]:Q(x,y,z),r*k,[x*3,y,.8],C);
  for(const k1 of['armR','armL']){const g=out[k1]&&out[k1].g;if(!g||!g.J)continue;const s=k1==='armR'?-1:1,e=g.J[0],q=Math.min(1.5,M.arm[3]);own_(g,0,()=>{g.limb([e[0]-s*.01,e[1]+.03,e[2]],[e[0]+s*.05*q,e[1]-.07*q,e[2]-.15*q],.024,0,'fur',BONEY,{n:4});g.limb([e[0],e[1]+.05,e[2]],[e[0]+s*.0,e[1],e[2]-.02],.05*q,.045*q,'fur',MEAT,{n:5})})}
}

/* ---------- painting: new eyes, mouths and hides ---------- */
const LITFACE=new Set(['rift','slash','many','cross']);
const redEye=C=>mixc(C.iris,[1,1,1],.22);
Object.assign(BEAST.eye,{
  rift(x,y,s,side,p){if(side<0)return;const o=p.mode==='shut'?.25:1,c=redEye(p.C),X=32;for(let j=-17;j<=17;j++){const w=(1-Math.abs(j/17))*5.2*o,q=Math.sin(j*.9)*1.6;p.rect(X-w-1.6+q,y+j,w*2+3.2,1.4,p.K)}for(let j=-14;j<=14;j++){const w=(1-Math.abs(j/14))*3.4*o,q=Math.sin(j*.9)*1.6;p.rect(X-w+q,y+j,w*2,1.4,Math.abs(j)<5?[1,1,1]:c)}},
  slash(x,y,s,side,p){const c=redEye(p.C),d=side||1,a=p.mode==='angry'?.5:.34;for(let i=-9;i<=9;i++){const h=(1-Math.abs(i/9.6))*4.6;p.rect(x+i,y+i*d*-a*-1-h/2-1.4,1.3,h+2.8,p.K)}for(let i=-7;i<=7;i++){const h=(1-Math.abs(i/8))*2.9;p.rect(x+i,y+i*d*a-h/2,1.3,h,Math.abs(i)<3?[1,1,1]:c)}},
  many(x,y,s,side,p){const c=redEye(p.C),L=side<0?[[-3,1,4.6],[5,-7,2.7],[-9,-6,2.2],[3,9,2.4],[-9,8,1.7]]:[[4,2,3.6],[-4,-6,3],[9,-7,1.9],[-3,10,2],[10,9,2.5]];for(const[a,b,r]of L){p.disc(x+a,y+b,r+1.5,r+1.5,p.K);p.disc(x+a,y+b,r,r*(p.mode==='shut'?.2:.86),c);p.disc(x+a,y+b,r*.34,r*.62,p.K);}},
  cross(x,y,s,side,p){const c=redEye(p.C);for(let i=-8;i<=8;i++)for(const d of[1,-1])p.rect(x+i-1.8,y+i*d-1.8,3.6,3.6,p.K);for(let i=-6.4;i<=6.4;i+=.8)for(const d of[1,-1])p.rect(x+i-.9,y+i*d-.9,1.9,1.9,Math.abs(i)<2?[1,1,1]:c)}
});
Object.assign(BEAST.mouth,{
  abyss(p){const{rect,K,my}=p,y=my-1;for(let i=-24;i<=24;i++){const u=i/24,t=y-Math.abs(u)**1.5*7,h=11*(1-u*u*.7);rect(32+i,t,1.3,h,K)}for(let i=-5;i<=5;i++){const x=32+i*4.2,u=i/5.7,t=y-Math.abs(u)**1.5*7,h=11*(1-u*u*.7);for(let j=0;j<5;j++){const w=3.4*(1-j/5);rect(x-w/2,t+j*h*.09,w,h*.1,[.94,.9,.82]);rect(x+2.1-w/2,t+h-j*h*.09-1,w,h*.1,[.8,.76,.7])}}},
  seam(){}
});
Object.assign(BEAST.pat,{
  veins:(x,y,C)=>{const a=Math.abs(Math.sin(x*.196+Math.sin(y*.19)*1.7)*8+Math.sin(y*.37+x*.098)*3),b=Math.abs(Math.sin(y*.12+Math.sin(x*.196)*1.4)*9);return Math.min(a,b)<.8?mixc(C.acc,[1,1,1],.4):Math.min(a,b)<1.9?C.accD:null},
  static:(x,y,C)=>{const r=(Math.imul((y>>1)*7919+13,2654435761)>>>0)%100;if(r<16)return mixc(C.acc,[1,1,1],.2);if(r<30&&((x>>2)*31+(y>>1)*17)%5<2)return C.accD;return y%4<1?mulc(C.main,.7):null},
  carapace:(x,y,C)=>{const r=Math.floor(y/9.2),q=y-r*9.2,d=bdist(x,32),e=q-d*.12;return e<1.3?C.ink:e<2.6?mixc(C.main,[1,1,1],.32):d<1?C.ink:q>7.4?mulc(C.main,.72):null}
});
const TONE_SOFT={...TONE};
Object.assign(TONE,{vivid:[60,43],deep:[46,29],earth:[34,43],pale:[34,66],steel:[16,51],neon:[80,48],pastel:[44,62],ash:[7,35],snow:[24,76],candy:[58,52],ink:[42,22],void:[34,15],blood:[72,27],toxic:[72,32],chrome:[12,56]});

/* ---------- bodies ---------- */
/* a long crystal, sharp at both ends */
const shard=(g,c,d,len,r,cell,col,o={})=>{const l=Math.hypot(...d)||1,u=d.map(q=>q/l),P=k=>[c[0]+u[0]*k,c[1]+u[1]*k,c[2]+u[2]*k],m=o.m??.3;g.limb(P(len*m),P(-len*(1-m)*(o.b??.6)),r,0,cell,col,{n:4,hard:1,s:o.s,col2:o.col2});g.limb(P(len*m),P(len),r,0,cell,o.top||mixc(col,WHITE,.14),{n:4,hard:1,s:o.s})};
const hoop=(g,c,R,r,n,cell,col,ax=0,o={})=>{const p=a=>ax===0?[c[0]+Math.sin(a)*R,c[1]+Math.cos(a)*R,c[2]]:ax===1?[c[0]+Math.sin(a)*R,c[1],c[2]+Math.cos(a)*R]:[c[0],c[1]+Math.sin(a)*R,c[2]+Math.cos(a)*R];for(let i=0;i<n;i++)g.limb(p(i/n*6.2832),p((i+1)/n*6.2832),r,r,cell,typeof col==='function'?col(i):col,{n:4,hard:1,s:o.s})};
const VBODY={
  monolith(X){const{B,C,E,part,w,h,F}=X,y=.72*h,a=.27*w,d=.17,dk=mixc(C.main,[.05,.05,.08],.25),G=lit(C.acc,1.3);
    const blk=(g,y0,y1,k0,k1,ox=0)=>{const P=(s,z,t)=>{const k=t?k1:k0;return[ox+s*a*k,t?y1:y0,z*d*k]},q=[[-1,1],[1,1],[1.12,0],[1,-1],[-1,-1],[-1.12,0]];for(let i=0;i<6;i++){const A=q[i],Z=q[(i+1)%6];g.quad(P(...A,0),P(...Z,0),P(...Z,1),P(...A,1),'body',[.9,.9,.9],{hard:1,uv:[i/6,.1,(i+1)/6,.95]})}g.fan(q.map(v=>P(...v,1)),F,mulc(dk,1.5),{n:[0,1,0],hard:1});g.fan(q.map(v=>P(...v,0)),F,mulc(dk,.5),{n:[0,-1,0],hard:1})};
    blk(B,y-.3*h,y+.34*h,1,.92);const t=part('cr0',[0,y+.4*h,0],'float',0);blk(t,y+.4*h,y+.72*h,.88,.62,.03);shard(t,[.03,y+.72*h,0],[.15,1,0],.2,.08,F,dk);const u=part('cr1',[0,y-.4*h,0],'float',1);blk(u,y-.56*h,y-.36*h,.55,.94,-.02);shard(u,[-.02,y-.56*h,0],[0,-1,0],.24,.1,F,dk);
    for(const yy of[y+.37*h,y-.33*h])E(B,0,yy,0,a*.7,.022,d*.7,F,G,{seg:8,ring:4,s:-1});for(let i=0;i<5;i++){const q=i*1.257+.4,g=part('orb'+i,[0,y,0],'orbit',i%2);shard(g,[Math.sin(q)*.44*w,y+(i-2)*.16*h,Math.cos(q)*.34],[.2,1,.1],.12,.035,F,mulc(dk,1.3),{top:G,s:0})}
    return{hover:.16,legs:[],arm:[a*1.1,y,.02,.9],head:[0,y,0],hr:.3,merged:[a*.86,.33*h,d*1.6],cy:y+.7*h,cz:0,tail:[0,y-.2,-d],ts:.9,back:{y,z:-d,l:.5,up:1,x:.2},chest:[0,y-.26*h,d],waist:[0,y-.3*h,a,d]}},
  swarm(X){const{B,C,E,part,w,h,F}=X,y=.62*h,G=lit(C.acc,1.3);E(B,0,y,0,.21*w,.21*h,.2*w,'body',WHITE,{seg:8,ring:5,hard:1});hoop(B,[0,y,-.02],.25*w,.012,12,F,G,0,{s:-1});
    for(let k=0;k<3;k++){const g=part('sw'+k,[0,y,0],'orbit',k);for(let i=0;i<9;i++){const p=fib(27,i*3+k),R=(.36+((i*5+k)%4)*.055)*w,c=[p[0]*R,y+p[1]*R*1.05,p[2]*R];if(p[2]>.86)continue;const tn=[p[2]*.8+p[0]*.5,p[1]*.4+.55,-p[0]*.8+p[2]*.4];shard(g,c,tn,.17+((i*3)%4)*.03,.034,i%3?'plate':F,i%3?C.main:C.accD,{top:i%4===0?G:mixc(C.main,WHITE,.35)})}}
    return{hover:.2,legs:[],arm:[.4*w,y,.02,.8],head:[0,y,0],hr:.25,merged:[.21*w,.21*h,.2*w],tail:[0,y-.1,-.2],ts:.8,back:{y,z:-.2,l:.4,up:1,x:.2},chest:[0,y-.16*h,.17*w],waist:[0,y-.2*h,.2*w,.2*w],disc:[0,y,-.24,.5]}},
  gyre(X){const{B,C,E,part,w,h,F}=X,y=.68*h,G=lit(C.acc,1.3);E(B,0,y,0,.23*w,.23*h,.22*w,'body',WHITE,{seg:14,ring:9});
    [[.34,.032,0],[.44,.026,1],[.54,.034,2]].forEach(([R,r,ax],k)=>{const g=part('ring'+k,[0,y,0],'gyro',k);hoop(g,[0,y,0],R*w,r,20,'plate',i=>i%5===0?C.accD:mixc(C.main,[.6,.62,.7],.3),ax);const n=k===2?10:6;for(let i=0;i<n;i++){const a=i/n*6.2832,s=Math.sin(a),c=Math.cos(a),q=ax===0?[s,c,0]:ax===1?[s,0,c]:[0,s,c],p=q.map((v,j)=>v*R*w+(j===1?y:0));if(k===1)E(g,...p,.042,.042,.042,F,G,{seg:6,ring:4,s:-1});else shard(g,p,q,.13,.03,'plate',C.accD,{b:.3})}});
    return{hover:.18,legs:[],arm:[.5*w,y,.02,.8],head:[0,y,0],hr:.27,merged:[.23*w,.23*h,.22*w],tail:[0,y-.1,-.22],ts:.8,back:{y,z:-.22,l:.4,up:1,x:.2},chest:[0,y-.18*h,.18*w],waist:[0,y-.2*h,.2*w,.2*w]}},
  stalker(X){const{B,C,E,w,h,F}=X,y=.98*h,dk=mixc(C.main,C.ink,.4);loft(B,[[y-.2*h,.02,.02,-.1],[y-.1*h,.1*w,.13,-.05],[y+.02*h,.15*w,.2,0],[y+.12*h,.1*w,.15,.03],[y+.17*h,.04,.05,.05]],'body',WHITE,{seg:8,ring:8});for(let i=0;i<5;i++)B.limb([0,y+.12*h-i*.02,.05-i*.09],[0,y+.3*h-i*.03,-.08-i*.12],.035,0,'plate',dk,{n:3,hard:1});
    B.limb([0,y-.12*h,-.04],[0,y-.42*h,.0],.05,0,'plate',C.accD,{n:4,hard:1});
    return{legs:[[-.12*w,.1],[.12*w,-.14],[.12*w,.1],[-.12*w,-.14]],th:1,lt:.5,arm:[.13*w,y+.02,.1,.95,.8],neck:[0,y+.06*h,.12],nr:.055,head:[0,y+.04*h,.31],hr:.2,tail:[0,y-.02,-.2],ts:.8,back:{y:y+.13*h,z:-.05,l:.4,x:.1},chest:[0,y-.05*h,.17],waist:[0,y,.14*w,.17]}},
  gullet(X){const{B,C,E,part,w,h,F}=X,y=.56*h,G=lit(C.acc,1.25),R=[.42*w,.44*h,.36*w];E(B,0,y,-.1,R[0]*.72,R[1]*.78,R[2]*.6,F,[.09,.02,.05],{seg:12,ring:7});
    for(const s of[1,-1]){const g=part(s>0?'jawT':'jawB',[0,y,-R[2]*.55],'gnash',s>0?0:1);E(g,0,y,0,...R,'body',WHITE,{seg:16,ring:6,lo:s>0?.3:-1.57,hi:s>0?1.57:-.3});E(g,0,y,0,R[0]*.93,R[1]*.93,R[2]*.93,F,[.24,.04,.09],{seg:14,ring:4,lo:s>0?.3:-1.2,hi:s>0?1.2:-.3});
      for(let q=0;q<2;q++)for(let i=0;i<15;i++){const a=(i-7)*.29+(q?.14:0),k=q?.8:.95,p=[Math.sin(a)*R[0]*k,y+s*R[1]*.3*k,Math.cos(a)*R[2]*k],l=(q?.13:.2)*(i%2?.8:1.15)*h;g.limb(p,[p[0]*.93,p[1]-s*l,p[2]*.95+.02],.032,0,F,q?[.78,.72,.64]:[.96,.92,.84],{n:4,hard:1})}
      for(let i=0;i<7;i++){const a=(i-3)*.5,b=s>0?.95:.85;const p=[Math.sin(a)*Math.cos(b)*R[0],y+s*Math.sin(b)*R[1],Math.cos(a)*Math.cos(b)*R[2]-.05];g.limb(p,[p[0]*1.3,p[1]+s*.14,p[2]-.12],.04,0,'plate',C.accD,{n:4,hard:1})}}
    E(B,0,y-.02,-.02,.07,.07,.07,F,G,{seg:8,ring:6,s:-1});for(let i=0;i<4;i++){const g=part('lk'+i,[0,y,-.05],'tent',i),a=(i-1.5)*.35;tube(g,[[a*.2,y-.05,.0,.035],[a*.5,y-.02,.24,.028],[a*.9,y-.1+(i%2)*.1,.44,.018],[a*1.2,y-.02+(i%2)*.12,.56,.006]],F,t=>mixc([.6,.08,.16],C.acc,t),{n:5})}
    return{hover:.12,legs:[],arm:[R[0],y,.02,.8],head:[0,y+R[1]*.42,-.0],hr:.24,merged:[R[0]*.8,R[1]*.52,R[2]*1.0],faceIn:'jawT',cy:y+R[1],cz:-.05,tail:[0,y-.1,-R[2]],ts:.9,back:{y:y+.1,z:-R[2],l:.4,up:1,x:.24},chest:[0,y-R[1]*.8,.1],waist:[0,y-.2,R[0],R[2]],disc:[0,y,-R[2]-.02,.62]}},
  cage(X){const{B,C,E,part,w,h,L,F}=X,y=L+.04,bn=mixc(C.pale,[.9,.86,.76],.4),G=lit(C.acc,1.35),sp=[];for(let i=0;i<=8;i++){const t=i/8;sp.push([0,y+t*.62*h,-.1-Math.sin(t*2.6)*.13+t*.12,.05-.012*t])}tube(B,sp,'plate',bn,{n:6});for(let i=1;i<8;i++){const p=sp[i];B.limb([0,p[1],p[2]-.02],[0,p[1]+.05,p[2]-.14],.032,0,'plate',C.accD,{n:4,hard:1})}
    for(let i=0;i<5;i++){const yy=y+(.2+i*.095)*h,R=(.17+Math.sin((i+.6)/5*3)*.09)*w,p0=sp[Math.min(8,3+i)];for(const s of[-1,1]){const q=[[0,yy+.03,p0[2],.024],[s*R*.85,yy+.03,p0[2]+.05,.026],[s*R*1.12,yy-.03,.05,.024],[s*R*.75,yy-.09,.2,.018],[s*.045,yy-.11,.24,.008]];tube(B,q,F,bn,{n:5})}}
    E(B,0,y,-.06,.13*w,.075,.1,'body',WHITE,{seg:8,ring:5});const g=part('heart',[0,y+.36*h,.03],'beat');E(g,0,y+.36*h,.03,.1*w,.12*h,.09,F,G,{seg:7,ring:5,hard:1,s:-1});for(let i=0;i<4;i++)shard(g,[0,y+.36*h,.03],[[-1,.4],[1,.5],[-.5,-1],[.6,-.9]][i].concat([.1]),.17,.02,F,C.accD);
    return{legs:[[-.12*w,0],[.12*w,0]],th:.95,arm:[.25*w,y+.56*h,-.02,1.3,.85],neck:[0,y+.6*h,-.1],nr:.05,head:[0,y+.78*h,.08],hr:.21,tail:[0,y,-.12],ts:1.1,back:{y:y+.42*h,z:-.22,l:.4,up:1,x:.14},chest:[0,y+.1,.2],waist:[0,y,.14*w,.1],upright:1}},
  seraph(X){const{B,C,E,part,w,h,F}=X,y=.74*h,G=lit(C.acc,1.3);E(B,0,y,0,.18*w,.22*h,.16*w,'body',WHITE,{seg:10,ring:7});shard(B,[0,y-.18*h,0],[0,-1,0],.5*h,.1*w,'plate',C.main,{m:.1,top:C.accD});
    [[1.0,.62,0],[.25,.78,1],[-.5,.6,2]].forEach(([a,l,i])=>{for(const s of[-1,1]){const p=[s*.13*w,y+(1-i)*.1*h,-.09],g=part('bl'+i+(s<0?'R':'L'),p,s<0?'bladeR':'bladeL',i),d=[s*Math.cos(a),Math.sin(a)];for(let k=0;k<4;k++){const L_=l*h*(1-k*.17),o=k*.085,b=[p[0]-s*0+d[0]*o*.4,p[1]-o*.9+d[1]*o*.4,p[2]-k*.012],e=[b[0]+d[0]*L_,b[1]+d[1]*L_-.03*k,b[2]-.05],n=[-d[1]*.045,Math.abs(d[0])*.045+.01],m=v3(b,e,.32);
      g.fan([b,[m[0]+n[0]*s,m[1]+n[1],m[2]+.006],e,[m[0]-n[0]*s,m[1]-n[1],m[2]+.006]],'plate',k===0?mixc(C.main,WHITE,.35):k%2?C.main:C.acc,{n:[0,.35,.93]});if(k===0)g.limb(b,v3(b,e,.8),.012,.004,F,G,{n:4,s:-1})}}});
    hoop(B,[0,y+.02,-.12],.27*w,.014,14,F,G,0,{s:-1});
    return{hover:.34,legs:[],arm:[.2*w,y,.02,.8],head:[0,y+.02,0],hr:.24,merged:[.18*w,.22*h,.16*w],cy:y+.22*h,cz:0,tail:[0,y-.16,-.12],ts:.9,back:{y,z:-.14,l:.4,up:1,x:.14},chest:[0,y-.17*h,.13],waist:[0,y-.18*h,.16*w,.14*w],disc:[0,y+.05,-.2,.46]}},
  centi(X){const{B,C,E,part,w,h,F}=X,N=11,P=i=>{const t=i/(N-1);return[Math.sin(t*4.4)*.05,.07+Math.pow(t,1.35)*1.0*h,-.62+Math.sin(Math.min(1,t*1.25)*1.75)*.72-(t>.7?(t-.7)*.3:0),(.1+Math.sin(t*2.7)*.07)*w]};
    for(let i=0;i<N;i++){const p=P(i),q=P(Math.min(N-1,i+1)),g=i%3===0?part('seg_'+i,p.slice(0,3),'wave',i*.4):out_(X,i);E(g,p[0],p[1],p[2],p[3],p[3]*.7,p[3]*.95,'body',WHITE,{seg:9,ring:5});E(g,p[0],p[1]+p[3]*.12,p[2]-p[3]*.3,p[3]*1.08,p[3]*.75,p[3]*.85,'plate',i%2?C.main:mixc(C.main,C.accD,.5),{seg:8,ring:3,lo:-.2,hard:1});
      for(const s of[-1,1]){const k=.24+.1*Math.sin(i*.5),e=[p[0]+s*(p[3]+k*.7),p[1]+.12,p[2]+.1],t=[p[0]+s*(p[3]+k),p[1]-.1,p[2]+.22];g.limb([p[0]+s*p[3]*.8,p[1],p[2]],e,.024,.018,'plate',C.accD,{n:4,hard:1});g.limb(e,t,.018,0,'plate',C.acc,{n:4,hard:1})}if(i%2)E(g,p[0],p[1]+p[3]*.05,p[2]+p[3]*.92,p[3]*.3,.022,.02,F,lit(C.acc),{seg:6,ring:3,s:-1})}
    const e=P(N-1);return{legs:[],arm:[.17*w,e[1]-.16*h,e[2]+.02,1.25,1],neck:[e[0],e[1]+.02,e[2]],nr:.08,head:[e[0],e[1]+.19,e[2]+.12],hr:.22,tail:[0,.09,-.68],ts:.8,back:{y:.62*h,z:-.1,l:.4,up:1,x:.12},chest:[0,e[1]-.16*h,e[2]+.15],waist:[0,.4*h,.14,.14]}},
  wraith(X){const{B,C,E,part,w,h,F}=X,y=.86*h,dk=mixc(C.main,C.ink,.35);loft(B,[[y-.3*h,.2*w,.15*w,-.02],[y-.1*h,.17*w,.12*w],[y+.06*h,.24*w,.14*w,-.01],[y+.14*h,.13*w,.1*w,-.01]],'body',WHITE,{seg:12,ring:8});
    const g=part('sheet',[0,y-.2*h,0],'sheet');for(let i=0;i<13;i++){const a=i/13*6.2832,s=Math.sin(a),c=Math.cos(a),l=(.42+((i*7)%5)*.075)*h;petal(g,0,-.02,a,[[.15*w,y-.16*h,.05],[.2*w,y-.34*h,.07],[.25*w,y-.2*h-l*.6,.055],[.23*w+((i*3)%4)*.03,y-.2*h-l,0]],F,i%2?C.main:dk,C.ink)}
    const g2=part('cape2',[0,y+.08*h,-.1],'sheet');for(let i=0;i<5;i++){const u=(i-2)/2,l=(.7+((i*3)%4)*.1)*h;g2.quad([u*.3*w-.07,y-l*.55,-.24],[u*.3*w+.07,y-l*.55,-.24],[u*.2*w+.05,y+.1*h,-.1],[u*.2*w-.05,y+.1*h,-.1],F,i%2?dk:C.accD,{n:[0,.3,-.95]});g2.tri([u*.3*w-.07,y-l*.55,-.24],[u*.3*w+.07,y-l*.55,-.24],[u*.36*w,y-l,-.32],F,dk,{n:[0,.3,-.95]})}
    for(const s of[-1,1]){shard(B,[s*.23*w,y+.1*h,-.02],[s*.7,.75,-.1],.24,.05,'plate',C.accD)}
    return{hover:.2,legs:[],arm:[.23*w,y+.05*h,.0,1.5,.72],neck:[0,y+.12*h,-.01],nr:.07,head:[0,y+.29*h,.05],hr:.2,tail:[0,y-.3*h,-.14],ts:.9,back:{y,z:-.15,l:.36,up:1,x:.14},chest:[0,y+.02*h,.14*w],waist:[0,y-.2*h,.18*w,.14*w],upright:1}},
  lance(X){const{B,C,E,part,w,h,F}=X,y=.86*h,G=lit(C.acc,1.3);E(B,0,y,0,.22*w,.2*h,.2*w,'body',WHITE,{seg:10,ring:6});
    const g=part('bit',[0,y-.1*h,0],'prop');for(let i=0;i<5;i++){const t=i/5,r=(.24-t*.2)*w,r2=(.24-(t+.2)*.2)*w,Y=y-.14*h-t*.62*h,Y2=Y-.125*h;g.limb([0,Y,0],[0,Y2,0],r,i===4?0:r2*.72,'plate',i%2?C.accD:C.main,{n:6,hard:1});for(let k=0;k<3;k++){const a=k/3*6.2832+i*.7;shard(g,[Math.sin(a)*r*.9,Y-.02,Math.cos(a)*r*.9],[Math.sin(a),-.7,Math.cos(a)],.11*(1-t*.5),.03,'plate',mixc(C.main,WHITE,.3),{b:.2})}}
    hoop(g,[0,y-.16*h,0],.25*w,.014,12,F,G,1,{s:-1});for(let i=0;i<6;i++){const a=i/6*6.2832+.52,q=part('crn'+i,[0,y+.1*h,0],'orbit',2);shard(q,[Math.sin(a)*.2*w,y+.2*h,Math.cos(a)*.18*w],[Math.sin(a)*.6,1,Math.cos(a)*.6],.3*h*(i%2?.7:1),.045,'plate',i%2?C.acc:C.main,{b:.3})}
    return{hover:.12,legs:[],arm:[.22*w,y,.02,.9],head:[0,y,0],hr:.25,merged:[.22*w,.2*h,.2*w],cy:y+.2*h,cz:0,tail:[0,y-.02,-.2],ts:.8,back:{y:y+.05,z:-.18,l:.3,up:1,x:.18},chest:[0,y-.15*h,.17*w],waist:[0,y-.14*h,.2*w,.2*w],disc:[0,y+.1,-.22,.5]}}
};
const out_=(X,i)=>X.out['seg_'+(i-i%3)].g;
Object.assign(BEAST.torso,VBODY);
Object.assign(BEAST.L,{monolith:0,swarm:0,gyre:0,stalker:.5,gullet:0,cage:.4,seraph:0,centi:0,wraith:0,lance:0});
Object.assign(NORM,{monolith:.92,swarm:1.08,gyre:1,stalker:.92,gullet:1.02,cage:.94,seraph:.98,centi:.92,wraith:.92,lance:.98});
const VG={monolith:'drift',swarm:'bob',gyre:'drift',stalker:'scuttle',gullet:'bob',cage:'strut',seraph:'soar',centi:'swim',wraith:'drift',lance:'bob'};Object.assign(BEAST.gait,VG);Object.assign(GAIT,VG);
Object.assign(STRIKES,{monolith:['slam','spin','headbutt'],swarm:['spin','slam','headbutt'],gyre:['spin','slam'],stalker:['cross','jab','bite'],gullet:['bite','slam','headbutt'],cage:['cross','bite','overhead'],seraph:['spin','headbutt','slam'],centi:['cross','bite','overhead'],wraith:['cross','overhead','spin'],lance:['headbutt','spin','slam']});
BEAST.jaws.push('mandible');MUZZLE.push('wedge','mandible');BEAST.armGrip.push('blades');
Object.assign(BEAST.headS,{wedge:[.8,.78,1.12],mandible:[.92,.84,1],hollow:[.96,1.12,.98]});
Object.assign(BEAST.head,{
  wedge(X){const{H,Q,C,k,F,mz}=X;H.limb(Q(0,.02,.06),Q(0,-.12,.52),.17*k,.02,'plate',C.main,{n:4,hard:1,flatten:1.2});H.limb(Q(0,.1,.1),Q(0,.34,-.42),.11*k,0,'plate',C.accD,{n:4,hard:1});for(const s of[-1,1]){H.limb(Q(s*.14,.06,.02),Q(s*.3,.2,-.4),.06*k,0,'plate',C.acc,{n:4,hard:1});for(let i=0;i<3;i++)H.limb(Q(s*(.09-i*.02),-.09-i*.012,.2+i*.09),Q(s*(.09-i*.02),-.17-i*.01,.22+i*.09),.014*k,0,F,[.95,.92,.84],{n:3})}},
  mandible(X){const{H,J,Q,C,k,F}=X;H.limb(Q(0,.0,.08),Q(0,-.02,.3),.15*k,.08*k,'plate',C.main,{n:6,cap:1,hard:1});for(const s of[-1,1]){J.limb(Q(s*.13,-.12,.04),Q(s*.25,-.2,.26),.055*k,.045*k,'plate',C.accD,{n:5,hard:1});J.limb(Q(s*.25,-.2,.26),Q(s*.05,-.22,.5),.045*k,0,'plate',C.acc,{n:5,hard:1});for(let i=0;i<3;i++)J.limb(Q(s*(.22-i*.05),-.19,.29+i*.05),Q(s*(.12-i*.04),-.16,.31+i*.05),.016*k,0,F,[.95,.92,.84],{n:3});H.limb(Q(s*.1,.14,.02),Q(s*.24,.38,-.16),.045*k,0,'plate',C.accD,{n:4,hard:1})}},
  hollow(X){const{H,hx,hy,hz,rx,ry,rz,C,F}=X,E=(...a)=>H.ellipsoid(...a);E(hx,hy-.01,hz+rz*.3,rx*.84,ry*.86,rz*.6,F,[.02,.02,.04],{seg:10,ring:7});for(let i=0;i<9;i++){const a=(i/8-.5)*3.9,s=Math.sin(a),c=Math.cos(a),p=[hx+s*rx*1.02,hy+c*ry*1.02,hz+rz*.55];H.limb([p[0],p[1],p[2]-.08],[hx+s*rx*1.12,hy+c*ry*1.2,hz+rz*1.12],.05,.018,F,i%2?C.main:C.far,{n:4})}H.limb([hx,hy+ry*.7,hz-.02],[hx,hy+ry*1.75,hz-rz*1.1],rx*.6,0,F,C.main,{n:7})}
});
BEAST.arms.blades=X=>{const{g,s,A,al,tk,C}=X,e=[A[0]+s*.17*al,A[1]+.05*al,A[2]-.03],w=[A[0]+s*.24*al,A[1]-.12*al,A[2]+.14*al],t=[A[0]+s*.13*al,A[1]-.52*al,A[2]+.46*al];g.limb(A,e,.05*al*tk,.036*al*tk,X.F,C.main,{n:6});g.limb(e,w,.036*al*tk,.05*al*tk,X.F,C.main,{n:6});const m=v3(w,t,.4);for(const q of[-1,1])g.fan([w,[m[0]+q*.012+s*.05*al,m[1]+.05*al,m[2]+.05*al],t,[m[0]+q*.012-s*.03*al,m[1]-.03*al,m[2]-.05*al]],'plate',q>0?mixc(C.acc,WHITE,.4):C.acc,{n:[q*.8,.4,.45]});g.limb(e,[e[0]+s*.08*al,e[1]+.24*al,e[2]-.16*al],.034*al,0,'plate',C.accD,{n:4,hard:1})};
BEAST.legs.needle=X=>{const{g,x,z,s,H,C,L}=X,o=.34+Math.abs(z)*.5,k=[x+s*o*.75,L+.86,z*2.4],f=[x+s*o*1.55,0,z*4.3],a=v3(k,f,.42);g.J=[[...k,.032]];g.tip=f;g.limb([x*.7,L+.46,z*.8],k,.04,.03,'plate',C.main,{n:5,hard:1});g.limb(k,a,.034,.028,'plate',C.main,{n:5,hard:1});g.limb(a,f,.03,.004,'plate',C.accD,{n:5,hard:1});g.limb(k,[k[0]+s*.03,k[1]+.2,k[2]],.028,0,'plate',C.acc,{n:4,hard:1});g.ellipsoid(...a,.03,.03,.03,X.F,lit(C.acc),{seg:5,ring:4,s:-1})};
/* how the loose pieces move */
function voidAnim(R,P,o,t,L){
  const W=L.W,each=(k,f)=>{for(const[m,pv,i]of P[k]||[])f(m,pv,i)},hit=Math.abs(o.ry)+Math.max(0,-o.s)*2;
  each('orbit',(m,pv,i)=>{m.rotation.y=(i%2?-1:1)*(t*(.55+i*.25)+W*Math.sin(t)*.6)+o.ry;m.rotation.x=Math.sin(t*.7+i*2)*.16;m.position.y=pv[1]+Math.sin(t*1.5+i*1.9)*.035;m.scale.setScalar(1+Math.sin(t*2.3+i)*.03+hit*.12)});
  each('gyro',(m,pv,i)=>{const a=t*(.75+i*.28)*(i%2?-1:1)*(1+W);m.rotation.set(i===0?a:Math.sin(t*.6)*.5,i===1?a*.7:i===0?a*.4:0,i===2?a:Math.cos(t*.5+i)*.3)});
  each('float',(m,pv,i)=>{m.position.set(pv[0]+Math.sin(t*1.1+i*2)*.02,pv[1]+Math.sin(t*1.7+i*2.4)*.035+(i?-1:1)*Math.max(0,o.s)*.1,pv[2]);m.rotation.y=Math.sin(t*.8+i*3)*.14*(i?1:-1)+o.ry*.5});
  each('gnash',(m,pv,i)=>{const a=.13+Math.max(0,Math.sin(t*2.2))*.13+Math.max(0,Math.abs(o.rx))*.5;m.rotation.x=(i?1:-1)*a});
  each('beat',m=>{const b=(t*1.25)%1,k=1+(b<.12?b/.12:b<.3?1-(b-.12)/.18:0)*.22;m.scale.set(k,k,k)});
  for(const s of[1,-1])each(s>0?'bladeL':'bladeR',(m,pv,i)=>{const a=Math.sin(t*(2+W*3)-i*.8)*(.14+W*.2)+o.wing*.6+(1-i)*.04;m.rotation.set(0,s*(Math.sin(t*1.3+i)*.12-o.wing*.3),s*a)});
}
for(const[a,b]of[['wedge','dragon'],['mandible','insect'],['hollow','skull']])if(typeof V_KIND!=='undefined'&&V_KIND[b])V_KIND[a]=V_KIND[b];
for(const k in VBODY)if(typeof V_BODY!=='undefined'&&!V_BODY[k])V_BODY[k]=V_BODY.wyrm||V_BODY.ghost||V_KIND.dragon;
