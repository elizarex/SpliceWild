/* films: power. Beams, storms, waves and four elemental showpieces.
   First the effects (all of them run on film time, so slow motion and hit stops hold them too), then the films. Every name here starts with hr. */

/* ---------- a thing that lives inside one film: f(u 0..1, seconds since it began, entry) runs until film time t1 ---------- */
const hrAdd=(q,t1,m,f)=>{const t0=q.t;m.traverse(o=>{o.frustumCulled=false});return stAdd(m,30,(_,e)=>{if(ST.on!==q||q.t>=t1){e.d=0;m.visible=false;return}f(clamp01((q.t-t0)/Math.max(.001,t1-t0)),q.t-t0,e)})};
const hrW=(q,w,dy)=>Array.isArray(w)?stWorld(q,...w):typeof w==='function'?w(q):stP(q,w,dy);
const hrG={},hrGeo=(k,f)=>hrG[k]||(hrG[k]=f());
const hrV=(c)=>({value:new THREE.Vector3(...c)}),hrAim=(m,a,b)=>m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(b.x-a.x,b.y-a.y,b.z-a.z).normalize());
const HR_N3=`float h3(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,157.7)))*43758.5);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* painted solids: three flat tones, a lit edge, glowing veins if wanted, and they can crumble away (uD) */
const hrSolid=(o={})=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{cS:hrV(o.s||[.2,.14,.16]),cM:hrV(o.m||[.6,.45,.34]),cH:hrV(o.h||[1,.85,.65]),cE:hrV(o.e||[1,1,1]),uK:{value:o.k||0},uD:{value:0},uE:{value:o.rim??.6}},
  vertexShader:`varying vec3 vN,vP,vV;void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
vec4 w=M*vec4(position,1.);vN=normalize(mat3(M)*normal);vP=position;vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`precision highp float;varying vec3 vN,vP,vV;uniform vec3 cS,cM,cH,cE;uniform float uK,uD,uE;${HR_N3}void main(){float g=n3(vP*5.);if(g*.98<uD)discard;vec3 N=normalize(vN);float l=dot(N,normalize(vec3(.45,.8,.4)))+(g-.5)*.22;vec3 c=l>.62?cH:l>.05?cM:cS;float r=1.-abs(dot(N,vV));c=mix(c,cE,step(.74,r)*uE);if(uK>0.){float v=abs(n3(vP*3.4+4.)-.5);if(v<.05*uK)c=v<.022*uK?vec3(1.,1.,.9):cE;}if(uD>0.&&g<uD+.08)c=cE;gl_FragColor=vec4(c,1.);}`});
/* painted fire, water, light: flat steps eaten by noise. c: hot, body, edge. k: how much is eaten, up: thins toward the top, sc: grain, sp: how fast it runs */
const hrPaint=(c,o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{cA:hrV(c[0]),cB:hrV(c[1]),cC:hrV(c[2]),uT:{value:0},uK:{value:o.k??.3},uU:{value:o.up??.5},uX:{value:o.x??1.6},uY:{value:o.y??3},uS:{value:o.sp??3},uW:{value:o.tw??0},uA:{value:o.a??1}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;varying vec2 q;uniform vec3 cA,cB,cC;uniform float uT,uK,uU,uX,uY,uS,uW,uA;${HR_N3}void main(){float a=q.x*6.28318+uW*(q.y*3.-uT);vec3 p=vec3(cos(a)*uX,sin(a)*uX,q.y*uY-uT*uS);float n=n3(p)*.62+n3(p*2.3+5.)*.38,m=n+.32-q.y*uU-uK;if(m<0.)discard;vec3 c=m>.44?vec3(1.,1.,.96):m>.27?cA:m>.09?cB:cC;gl_FragColor=vec4(c,uA);}`});
const hrPal=q=>{const P=SPK.PAL[q.m.t[0]]||SPK.PAL.Normie;return P};
/* ---------- shapes ---------- */
const hrRock=(i=0)=>hrGeo('rock'+i,()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,r=makeRng('hrk'+i),H={};for(let k=0;k<p.count;k++){const key=[p.getX(k),p.getY(k),p.getZ(k)].map(v=>v.toFixed(2)).join();const s=H[key]=H[key]||.74+r()*.42;p.setXYZ(k,p.getX(k)*s,p.getY(k)*s,p.getZ(k)*s)}g.computeVertexNormals();return g});
const hrGem=()=>hrGeo('gem',()=>{const g=new THREE.CylinderGeometry(.0,.5,1,6,1).toNonIndexed();g.translate(0,.5,0);const h=new THREE.CylinderGeometry(.5,.36,.35,6,1).toNonIndexed();h.translate(0,-.17,0);const a=[...g.attributes.position.array,...h.attributes.position.array],G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(a,3));G.computeVertexNormals();return G});
const hrDart=()=>hrGeo('dart',()=>{const g=new THREE.OctahedronGeometry(1,0);g.scale(.2,1,.2);g.translate(0,-.45,0);return g});
/* one tube, open at both ends; bell>0 widens it upward */
const hrTube=(a=1,b=1)=>hrGeo('tube'+a+'_'+b,()=>{const g=new THREE.CylinderGeometry(b,a,1,26,8,true);g.translate(0,.5,0);return g});
/* ---------- the beam that obeys: from, to and width are asked for every frame ---------- */
function hrBeam(q,t1,o){const G=new THREE.Group(),c=o.col||q.col;for(const[r,k,A,cA]of[[.42,-1,1,[1.3,1.3,1.3]],[.74,.12,.95,mixc(c,WHITE,.6)],[1,.34,.85,c],[1.36,.52,.55,mulc(c,.8)]]){const g=hrGeo('bm'+r,()=>{const g=new THREE.CylinderGeometry(r,r*.7,1,18,6,true);g.translate(0,.5,0);return g}),m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:A},uK:{value:k},cA:hrV(cA),cB:hrV(mulc(c,.7))},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:stBeamFrag}));G.add(m)}
  const ball=new THREE.Mesh(hrGeo('sph',()=>new THREE.SphereGeometry(1,16,12)),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false}));G.add(ball);
  return hrAdd(q,t1,G,(u,t)=>{const a=hrW(q,o.from||'A',o.y??.55),z=hrW(q,o.to||'V',o.ty??.5),L=Math.hypot(z.x-a.x,z.y-a.y,z.z-a.z)||1,k=(o.fwd??.5)*q.H/L;for(const x of['x','y','z'])a[x]+=(z[x]-a[x])*k;const w=o.w(q.t)*q.H*(1+Math.sin(t*70)*.05+Math.sin(t*113)*.04),g=Math.min(1,t/.1);G.position.set(a.x,a.y,a.z);hrAim(G,a,z);G.scale.set(w,Math.max(.05,L*(1-k)*g+(o.over||0)*q.H*g),w);ball.scale.set(1.15,1.15*w/G.scale.y,1.15);for(const m of G.children)if(m!==ball)m.material.uniforms.uT.value=t;if(!isStill.matches)arena.shake=Math.max(arena.shake,.03+w*.05)})}
/* light split round somebody who will not move: sheets of it stream past both sides */
function hrSplit(q,t1,o){const P=hrPal(q),G=new THREE.Group(),ms=[];for(const[r,k]of[[1,.18],[.72,.02]]){const m=new THREE.Mesh(hrTube(.25,1.5),hrPaint([mixc(P[0],WHITE,.5),P[0],P[1]],{k,up:.75,x:2.6,y:1.4,sp:6,a:.85}));m.userData.r=r;G.add(m);ms.push(m)}
  return hrAdd(q,t1,G,(u,t)=>{const a=hrW(q,'A',.55),v=hrW(q,'V',.5),L=Math.hypot(v.x-a.x,v.z-a.z)||1,d=[(v.x-a.x)/L,(v.z-a.z)/L],w=(o.w?o.w(q.t):1)*q.H;G.position.set(v.x-d[0]*.75*q.H,v.y,v.z-d[1]*.75*q.H);hrAim(G,a,{x:v.x,y:a.y+(v.y-a.y)*1.0,z:v.z});for(const m of ms){m.scale.set(w*m.userData.r,w*1.9,w*m.userData.r);m.material.uniforms.uT.value=t}
    if(!isStill.matches&&Math.random()<.8){const s=Math.random()<.5?1:-1;arena.glow.add({x:G.position.x,y:v.y+(Math.random()-.5)*.8*q.H,z:G.position.z,vx:d[0]*7+q.n[0]*s*5,vz:d[1]*7+q.n[1]*s*5,vy:(Math.random()-.2)*5,g:5,life:.32,size:.26,cell:'spark',col:Math.random()<.4?WHITE:P[0]})}})}
/* ---------- the last picture: a dome of light that swallows the field, then is eaten from inside ---------- */
function hrDome(q,at,R,t1,pal){const P=pal||hrPal(q),p=hrW(q,at),G=new THREE.Group(),mk=(k,c,o)=>{const m=new THREE.Mesh(hrGeo('dome',()=>new THREE.SphereGeometry(1,28,14)),hrPaint(c,o));m.scale.setScalar(k);G.add(m);return m},A=mk(1,[mixc(P[0],WHITE,.4),P[0],P[1]],{k:-.3,up:.1,x:3.6,y:6.5,sp:2.2}),B_=mk(1.12,P,{k:.25,up:.2,x:4.6,y:9,sp:3,a:.9});G.position.set(p.x,Math.max(0,p.y),p.z);
  fxRing({x:p.x,y:.1,z:p.z},R*1.9*q.H,mixc(P[0],WHITE,.5),{flat:1,life:.8});fxRing({x:p.x,y:Math.max(.5,p.y),z:p.z},R*1.5*q.H,WHITE,{life:.55});if(!isStill.matches)for(let i=0;i<26;i++){const a=Math.random()*6.283,v=4+Math.random()*7;arena.sol.add({x:p.x,y:.3,z:p.z,vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:4+Math.random()*7,g:13,life:1.1,size:.12+Math.random()*.26,cell:'shard',col:P[i%2],spin:11})}
  return hrAdd(q,t1,G,(u,t)=>{const e=1-(1-Math.min(1,u*1.9))**4;G.scale.setScalar(R*q.H*(.12+.88*e+u*.12));A.material.uniforms.uT.value=B_.material.uniforms.uT.value=t;A.material.uniforms.uK.value=-.3+u*u*1.3;B_.material.uniforms.uK.value=.2+u*.9;if(!isStill.matches)arena.shake=Math.max(arena.shake,.22*(1-u))})}
/* ---------- a flock of shots. each: {t0,t1,from,to,bend:[n,y],s} waits where it is until t0 and is gone at t1 ---------- */
function hrShots(q,t1,L,o={}){const n=L.length,P=hrPal(q),g=hrDart(),core=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xffffff}),n),sh=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(...P[0]),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}),n),G=new THREE.Group();G.add(core,sh);const D=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),d=new THREE.Vector3(),S0=q.t,b=L.map((s,i)=>({born:s.b??S0+i*(o.gap??.02),p:null,z:i*2.4}));
  const pos=(s,u,i)=>{const a=hrW(q,s.from),z=hrW(q,s.to||'V',.5),k=Math.sin(u*PI),B=s.bend||[0,0];return{x:a.x+(z.x-a.x)*u+q.n[0]*B[0]*k*q.H,y:a.y+(z.y-a.y)*u+B[1]*k*q.H,z:a.z+(z.z-a.z)*u+q.n[1]*B[0]*k*q.H}};
  return hrAdd(q,t1,G,()=>{for(let i=0;i<n;i++){const s=L[i],c=b[i],on=q.t>=c.born&&q.t<s.t1,u=clamp01((q.t-s.t0)/(s.t1-s.t0)),e=u*u*(.4+.6*u);let k=0;if(on){const p=pos(s,e,i),r=pos(s,Math.min(1,e+.04),i);d.set(r.x-p.x,r.y-p.y,r.z-p.z);if(!u){const z=hrW(q,s.to||'V',.5);d.set(z.x-p.x,z.y-p.y,z.z-p.z)}if(d.lengthSq()<1e-6)d.set(0,1,0);D.quaternion.setFromUnitVectors(up,d.normalize());D.position.set(p.x,p.y+(u?0:Math.sin(q.t*5+c.z)*.05*q.H),p.z);k=(s.s||.3)*.72*q.H*Math.min(1,(q.t-c.born)*9)*(1+Math.sin(q.t*40+c.z)*.08)}
      D.scale.set(k*1.25,k*(u?2.1:1.15),k*1.25);D.updateMatrix();core.setMatrixAt(i,D.matrix);D.scale.multiplyScalar(1.75);D.updateMatrix();sh.setMatrixAt(i,D.matrix)}core.instanceMatrix.needsUpdate=sh.instanceMatrix.needsUpdate=true})}
/* ---------- a jet out of the ground: rises, roars, is gone ---------- */
function hrJet(q,at,t1,o={}){const P=o.pal||hrPal(q),p=hrW(q,at),G=new THREE.Group(),A=new THREE.Mesh(hrTube(.62,1),hrPaint([mixc(P[0],WHITE,.3),P[0],P[1]],{k:.14,up:.5,x:2,y:2.8,sp:4.6})),B_=new THREE.Mesh(hrTube(1.05,1.25),hrPaint(P,{k:.2,up:.62,x:2.2,y:2,sp:3.4,a:.92}));G.add(A,B_);G.position.set(p.x,0,p.z);const r=(o.r||.5)*q.H,h=(o.h||2.4)*q.H;fxRing({x:p.x,y:.07,z:p.z},r*4,mixc(P[0],WHITE,.5),{flat:1,life:.4});if(o.snd!==0)snd(o.snd||'thud');
  if(!isStill.matches)for(let i=0;i<9;i++){const a=Math.random()*6.283,v=1+Math.random()*2.6;arena.sol.add({x:p.x,y:.1,z:p.z,vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:4+Math.random()*4,g:13,life:.8,size:.1+Math.random()*.2,cell:'shard',col:P[1+i%2],spin:9})}
  return hrAdd(q,t1,G,(u,t)=>{const e=1-(1-Math.min(1,t/.16))**3;G.scale.set(r*(.5+.5*e)*(1+u*.25),h*(.15+.85*e)*(1-u*u*.25),r*(.5+.5*e)*(1+u*.25));for(const m of[A,B_]){m.material.uniforms.uT.value=t+p.x;m.material.uniforms.uK.value=(m===A?.14:.24)+Math.max(0,u-.5)*1.7}})}
/* ---------- the great wave: one sheet, rolled over like a C ----------
   o.x(t): where its foot is along the line, o.h(t): height, o.c(t): how far it has curled (1 upright, 1.5 thrown over), o.w: how wide */
const HR_WAVE=`precision highp float;varying vec2 q;varying float vF;uniform vec3 cA,cB,cC;uniform float uT,uD;${HR_N3}void main(){float x=q.x*22.,s=q.y;float n=n3(vec3(x*1.1,s*5.-uT*2.6,uT*.4)),f=n3(vec3(x*.7,s*14.-uT*6.,3.));float ed=abs(q.x-.5)*2.;if(n*.8+.2<smoothstep(.8,1.,ed)||n<uD)discard;float lip=smoothstep(.72,1.,s+(f-.5)*.3);float m=s*.55+(n-.5)*.7+.1;vec3 c=m>.52?cA:m>.2?cB:cC;if(!gl_FrontFacing)c=mix(c,cC,.35);if(f>.73-s*.12)c=mix(cA,vec3(1.),.6);if(lip>.42)c=vec3(1.,1.,.97);if(s<.07+n*.1)c=vec3(1.);gl_FragColor=vec4(c,1.);}`;
function hrWave(q,t1,o){const P=o.pal||hrPal(q),g=hrGeo('wave',()=>new THREE.PlaneGeometry(1,1,44,30)),m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{cA:hrV(P[0]),cB:hrV(P[1]),cC:hrV(P[2]),uT:{value:0},uD:{value:0},uH:{value:1},uC:{value:.5},uW:{value:1}},
  vertexShader:`varying vec2 q;varying float vF;uniform float uT,uH,uC,uW;void main(){q=uv;float X=(uv.x-.5),e=1.-pow(abs(X)*2.,4.)*.55,h=uH*e*(1.+.1*sin(X*9.+uT*2.)+.05*sin(X*23.-uT*3.)),a=uv.y*(uC+.12*sin(X*7.+1.))*3.14159,r=h*.5*(1.-.34*max(0.,a-3.14159)/3.14159);vec3 p=vec3(X*uW,h*.5-cos(a)*r,-sin(a)*r*1.25+max(0.,a-2.2)*h*.16);p.y=max(p.y,.02);p.z+=sin(uv.y*26.-uT*9.+X*8.)*.035*h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:HR_WAVE}));
  return hrAdd(q,t1,m,(u,t)=>{const p=stWorld(q,o.x(q.t),o.n||0),U=m.material.uniforms;m.position.set(p.x,0,p.z);m.rotation.y=Math.atan2(q.u[0],q.u[1]);U.uT.value=t;U.uH.value=Math.max(.05,o.h(q.t))*q.H;U.uC.value=o.c(q.t);U.uW.value=(o.w||11)*q.H;U.uD.value=o.d?o.d(q.t):0;
    if(!isStill.matches&&U.uH.value>.8)for(let i=0;i<3;i++){const k=(Math.random()-.5)*(o.w||11)*q.H*.7,h=U.uH.value;arena.glow.add({x:p.x+q.n[0]*k+q.u[0]*h*.4,y:h*(.8+Math.random()*.2),z:p.z+q.n[1]*k+q.u[1]*h*.4,vx:q.u[0]*(3+Math.random()*3),vz:q.u[1]*(3+Math.random()*3),vy:1+Math.random()*2,g:8,life:.6,size:.2+Math.random()*.25,cell:'orb',col:i?P[0]:WHITE})}})}
/* ---------- lightning you could hold: a jagged ribbon with a white heart ---------- */
const hrBoltG=i=>hrGeo('bolt'+i,()=>{const r=makeRng('hb'+i),pts=[[0,0]],N=11,p=[],c=[];for(let k=1;k<N;k++)pts.push([(r()-.5)*.2,(r()-.5)*.2]);pts.push([0,0]);const quad=(k,w,ax,v)=>{const y=k/N,y2=(k+1)/N,a=pts[k],b=pts[k+1],W=ax?[0,w]:[w,0];const A=[a[0]-W[0],y,a[1]-W[1]],B_=[a[0]+W[0],y,a[1]+W[1]],C=[b[0]+W[0],y2,b[1]+W[1]],D=[b[0]-W[0],y2,b[1]-W[1]];p.push(...A,...B_,...C,...A,...C,...D);for(let j=0;j<6;j++)c.push(...v)};for(const ax of[0,1])for(let k=0;k<N;k++){quad(k,.07,ax,[.42,.42,.42]);quad(k,.022,ax,[3,3,3])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g});
function hrBolt(q,a,b,life=.2,w=1,col){const m=new THREE.Mesh(hrBoltG(0),stMat());m.material.color.setRGB(...(col||hrPal(q)[0]));return hrAdd(q,q.t+life,m,(u,t)=>{const A=hrW(q,a),B_=hrW(q,b),L=Math.hypot(B_.x-A.x,B_.y-A.y,B_.z-A.z)||.1;m.geometry=hrBoltG(Math.floor(t*28+w*7)%6);m.position.set(A.x,A.y,A.z);hrAim(m,A,B_);m.rotateY(Math.floor(t*28)*1.7);m.scale.set(w*q.H*2.2*(1-u*.6),L,w*q.H*2.2*(1-u*.6));m.material.opacity=1-u*u})}
/* loose sparks, rising or falling, where you say */
const hrMote=(q,p,n,o={})=>{if(isStill.matches)n=Math.min(n,3);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(o.v||1.5)*(.4+Math.random()*.8);arena.glow.add({x:p.x+Math.sin(a)*(o.r||.3)*q.H,y:p.y+(o.dy||0),z:p.z+Math.cos(a)*(o.r||.3)*q.H,vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:(o.up??2)*(.5+Math.random()),g:o.g??3,life:(o.life||.6)*(.6+Math.random()*.6),size:(o.s||.2)*(.6+Math.random()*.8),cell:o.cell||'spark',col:Math.random()<.3?WHITE:o.col||hrPal(q)[0]})}};
/* flames that stand off a body while it gathers itself */
function hrAura(q,w,t1,k=1){const P=hrPal(q),G=new THREE.Group(),A=new THREE.Mesh(hrTube(.8,.62),hrPaint([mixc(P[0],WHITE,.35),P[0],P[1]],{k:.34,up:.62,x:3.2,y:2,sp:4.2,a:.9}));A.material.side=THREE.BackSide;G.add(A);snd('power');return hrAdd(q,t1,G,(u,t)=>{const p=q[w],h=topOf(stWho(q,w))*1.75*k;G.position.set(p.x,p.y-.05,p.z);const r=(BW?.5+bwBig(stWho(q,w)):.8)*1.75*k*Math.min(1,t*8);G.scale.set(r,h*Math.min(1,t*6),r);A.material.uniforms.uT.value=t;A.material.uniforms.uK.value=.33+Math.max(0,u-.8)*2.5;if(!isStill.matches&&Math.random()<.5)hrMote(q,{...p},1,{r:.7,v:.3,up:4,g:-2,s:.22})})}
/* the ground rushes at them: grit under skidding feet */
const hrSkid=(f,w,t0,t1)=>{for(let t=t0;t<t1;t+=.09)f.ev(t,'fx',q=>{const p=q[w];if(!isStill.matches)for(let i=0;i<2;i++)arena.smk.add({x:p.x+q.u[0]*.2,y:.12,z:p.z+(i-.5)*.4,vx:q.u[0]*(-1.2-Math.random()),vz:q.u[1]*(-1.2-Math.random())+(i-.5),vy:.5+Math.random()*.6,life:.5,size:.34,grow:1,cell:'smoke',col:[.86,.82,.74],rot:Math.random()*6,a:.8});arena.sol.add({x:p.x,y:.08,z:p.z,vx:-q.u[0]*3*Math.random()+Math.random()-.5,vz:-q.u[1]*3*Math.random()+Math.random()-.5,vy:2+Math.random()*2,g:12,life:.5,size:.1,cell:'shard',col:[.6,.5,.42],spin:9})})};
/* everybody's first breath: the world darkens, one is lit */
const hrOpen=(f,d,o={})=>{f.at('A',0,0).at('V',0,o.v??1.6).act('A',0,'power',d*1000).act('V',0,'guard',d*700);f.ev(0,'dark',.16,'col').ev(0,'title').ev(.05,'cry','A').ev(.02,'fx',q=>hrAura(q,'A',d,1)).ev(.3,'ring','A',2.6,{flat:1,c:'col'}).ev(.3,'dust','A',1.1).ev(.3,'shake',.18).ev(d-.02,'untitle').ev(d-.2,'glint','A',.5,{y:.82});f.shot(0,{at:'A',yaw:o.yaw??56,r:3.2,h:-.4,ly:.1,fov:46,to:{r:1.9,yaw:(o.yaw??56)-16}});if(d>.6)f.shot(d-.26,{at:'A',yaw:o.yaw2??70,r:1.3,h:.02,ly:.3,fov:30,to:{r:1.1}})};
/* down and staying down */
const hrFall=(f,t,a,o={})=>{f.act('V',t,'floored',2500,{keep:1}).ev(t,'crater',[a,0,0],o.k||1).ev(t,'snd','fall')};

/* ================================================ 1. beams and bolts ================================================ */
/* off the ground, and then the light goes up after them */
FILM('hrSkyward',{d:4.1,tag:['super'],tier:1,dl:['beam','bolt'],hook:.72,name:''},f=>{
  hrOpen(f,.72,{yaw:48});
  f.at('A',.72,0).at('A',.86,.7,0,0,'i').at('A',1.2,.95).at('V',.72,1.6).at('V',1.12,1.85).trail('A',.72,.88,'col').act('A',.72,'dash',140).ev(.74,'snd','dash').ev(.74,'light');
  f.hit(.88,'palm',2,{v:'hurtB'}).hit(1.2,'upper',3,{v:'launched',vms:1000});
  f.at('V',1.2,1.9).at('V',1.55,2.7,0,2.5,'o').at('V',2.1,3.0,0,2.75,'l').trail('V',1.22,1.5);
  f.shot(.72,{yaw:-14,r:3.3,h:0,fov:46,to:{yaw:10,r:2.8}}).shot(1.14,{at:[1.7,0,1.1],yaw:26,r:4.6,h:-.7,fov:56,roll:-8,to:{ly:1.0,r:5.6,roll:4}});
  /* down on one knee, everything drawn in */
  f.at('A',1.35,.95).at('A',1.5,.5).act('A',1.36,'gather',160).act('A',1.4,'charge',900,{keep:1}).ev(1.44,'dark',.12,'col').ev(1.42,'orb','A',{life:.8,r:.5,fwd:.1,y:.45}).ev(1.44,'snd','charge').ev(1.94,'glint','A',.9,{y:.5});
  f.shot(1.5,{at:'A',yaw:38,r:2.1,h:-.25,ly:.1,fov:40,roll:-5,to:{r:1.45,roll:3}});
  const w=t=>K(t,2.08,.15,2.18,.62,2.75,.5,2.95,.02);
  f.act('A',2.06,'fire',1200).ev(2.08,'flash',.9,110).ev(2.1,'dark',.3,'col').ev(2.86,'light').ev(2.1,'snd','bigbeam').ev(2.1,'fx',q=>hrBeam(q,2.95,{w,over:3,y:.5})).ev(2.1,'crater','A',.8).ev(2.12,'lines',.7,48,18);
  f.at('V',2.1,3.0,0,2.75).at('V',2.86,4.6,0,4.6,'l').act('V',2.1,'launched',900);for(let i=0;i<4;i++)f.ev(2.16+i*.16,'hit',i%2?1:2,{r:0,stop:0,snd:'hit2'});
  f.shot(2.1,{at:[1.7,0,1.4],yaw:-34,r:5.2,h:-1.2,fov:58,roll:-10,to:{yaw:-14,roll:-4,r:5.8}}).shot(2.56,{at:'V',yaw:-128,r:3.1,h:1.5,fov:56,roll:8,to:{r:3.6}});
  f.ev(2.86,'hit',4,{r:'tumble',ms:560}).ev(2.86,'fx',q=>hrDome(q,'V',1.9,3.6)).ev(2.86,'snd','boom');
  f.at('V',2.96,4.6,0,4.6).at('V',3.42,5.0,0,0,'i');hrFall(f,3.42,5.0);f.act('A',3.02,'cool',1100);
  f.shot(2.9,{at:[2.8,0,3.0],yaw:10,r:9.6,h:-2.2,fov:56,to:{r:9}}).shot(3.36,{at:'A',yaw:42,r:2.6,h:-.3,ly:.15,fov:46,to:{r:3.1,yaw:32}});
  f.slow(1.12,1.2,.45).slow(1.94,2.08,.5);
});

/* they do not fall over. They hold it. They even walk. And then the other one opens up */
FILM('hrStandGround',{d:10,tag:['super'],tier:3,dl:['beam','bolt'],hook:.8,name:''},f=>{
  hrOpen(f,.8,{yaw:60});
  /* a flurry that is all answered, and a push apart */
  f.at('A',.8,0).at('A',.92,.75,0,0,'i').at('A',1.5,.9).at('V',.8,1.6).at('V',1.0,1.72).at('V',1.5,1.9).act('A',.8,'dash',130).trail('A',.8,.94,'col').ev(.82,'snd','dash').ev(.82,'light');
  f.hit(.98,'cross',2,{v:'hurtH'}).clash(1.14,'jab','parryR').clash(1.27,'hook','parryL').clash(1.4,'knee','shin',{w:'V'}).clash(1.58,'palm','palm',{ms:320,vms:320,k:1.5}).ev(1.58,'ring','M',2.6,{life:.4}).ev(1.58,'flash',.5,60);
  f.at('A',1.6,.9).at('A',1.98,-.9,0,.5,'o').at('A',2.12,-1.0).act('A',1.64,'backflip',430).at('V',1.6,1.9).at('V',2.0,2.7,0,0,'o').act('V',1.82,'stance',2200);hrSkid(f,'V',1.62,1.95);
  f.shot(.8,{yaw:-16,r:3.4,h:0,fov:46,to:{yaw:6,r:2.8}}).shot(1.24,{yaw:30,r:2.4,h:-.25,ly:.1,fov:42,roll:-6,to:{yaw:8,roll:5}}).shot(1.6,{yaw:-6,r:4.4,h:.1,fov:50,to:{r:5.2}});
  /* face to face */
  f.act('A',2.14,'charge',800,{keep:1}).ev(2.14,'dark',.14,'col').ev(2.16,'orb','A',{life:.75,r:.4,fwd:.1,y:.45}).ev(2.18,'snd','charge').ev(2.5,'cry','V');
  f.shot(2.08,{at:'A',yaw:44,r:1.9,h:-.15,ly:.05,fov:38,to:{r:1.4}}).shot(2.48,{at:'V',yaw:-46,r:1.7,h:-.1,ly:.15,fov:36,to:{r:1.4}});
  /* the first beam, and somebody standing in it */
  const w=t=>K(t,2.86,.1,2.96,.32,5.2,.32,5.75,.22,5.9,.6,7.2,.8,7.7,.05),sh=t=>K(t,2.95,.7,5.1,.8,5.8,.65,5.98,1.6);
  f.act('A',2.84,'fire',3200,{keep:1}).act('V',2.8,'guard',3400,{keep:1}).ev(2.86,'dark',.36,'col').ev(2.86,'flash',.7,60).ev(2.88,'snd','bigbeam').ev(2.88,'fx',q=>hrBeam(q,7.7,{w,to:q=>{const v=stP(q,'V',.5),k=q.t>6.05?.15:.62;return{x:v.x-q.u[0]*k*q.H,y:v.y,z:v.z-q.u[1]*k*q.H}}})).ev(2.96,'fx',q=>hrSplit(q,6.05,{w:sh})).ev(2.96,'clash',{k:1.6,snd:'clang'}).ev(2.96,'fx',q=>fxRing(stP(q,'V'),2.4*q.H,WHITE,{dir:q.u,life:.4}));
  f.at('V',2.96,2.7).at('V',3.9,4.1,0,0,'o').rot('V',2.96,0).rot('V',3.1,0,.3).rot('V',4.0,0,.42).rot('V',5.7,0,.35).rot('V',6.0,0,0);hrSkid(f,'V',2.96,3.8);
  f.shot(2.86,{at:[1.4,0,.7],yaw:-10,r:6,h:-.1,fov:50,roll:3,to:{yaw:6,at:[2,0,.7]}}).shot(3.3,{at:'V',yaw:42,r:2.7,h:-.42,ly:-.05,fov:50,roll:-6,to:{r:2.2,roll:-2}});
  /* one step. Another. */
  for(const[i,t]of[4.0,4.32,4.64,4.94].entries()){f.at('V',t,4.1-i*.32).at('V',t+.16,4.1-(i+1)*.32,0,0,'o').ev(t+.15,'snd','thud').ev(t+.15,'dust','V',.5).ev(t+.15,'shake',.14).ev(t+.15,'fx',q=>fxRing({...q.V,y:.08},1.3*q.H,[1,.95,.85],{flat:1,life:.3}))}
  f.ev(4.3,'cry','V');
  f.shot(3.95,{at:'V',yaw:108,r:2.9,h:.35,ly:.1,fov:52,roll:4,to:{r:2.5,yaw:118}}).shot(4.58,{at:'V',yaw:74,r:2.5,h:-.45,ly:-.12,fov:52,roll:-7,to:{r:2.0,yaw:66}}).shot(5.0,{at:'A',yaw:-24,r:2.3,h:-.1,ly:.12,fov:40,to:{r:1.8,roll:-4}});
  /* everything */
  f.at('V',5.12,2.82).at('V',5.9,2.9).ev(5.3,'dark',.08,'col').ev(5.3,'cry','A').ev(5.32,'fx',q=>hrAura(q,'A',5.88,1.35)).ev(5.35,'crater','A',.9).ev(5.6,'glint','A',1.1,{y:.5});
  f.shot(5.36,{at:'A',yaw:-26,r:3.3,h:-.5,ly:.2,fov:50,to:{r:2.3,roll:6}});
  f.ev(5.88,'flash',1,160).ev(5.9,'world',{a:'col',b:'col',sp:3,cut:1}).ev(5.9,'light').ev(5.9,'snd','bigbeam').ev(5.92,'lines',1.6,3,22).ev(5.9,'fx',q=>fxRing(stP(q,'A'),4*q.H,WHITE,{dir:q.u,life:.5}));
  f.act('A',5.88,'fire',1900).at('V',6.06,3.0).at('V',7.5,7.0,0,.7,'l').act('V',6.05,'hurtB',160).act('V',6.2,'launched',1400).ev(6.04,'snd','smash');for(let i=0;i<8;i++)f.ev(6.08+i*.17,'hit',i%3?1:2,{r:0,stop:0,snd:i%2?'hit2':'hit'});
  f.shot(5.92,{at:'A',yaw:-146,r:3.3,h:.6,fov:58,to:{r:3.9}}).shot(6.36,{at:[2.6,0,.8],yaw:-6,r:6.8,h:-.35,fov:54,roll:7,to:{yaw:5,roll:11,at:[3.4,0,.8]}}).shot(6.94,{at:'V',yaw:38,r:3.8,h:-.35,fov:56,roll:-9,to:{r:3.2}});
  f.ev(7.5,'hit',4,{r:'tumble',ms:900}).ev(7.5,'world',0).ev(7.5,'fx',q=>hrDome(q,[7.0,0,0],3.7,8.42)).ev(7.52,'crater',[7,0,0],1.7).ev(7.7,'snd','thunder');
  f.at('V',7.52,7.0,0,.7).at('V',7.95,7.4,0,3.0,'o').at('V',8.5,7.7,0,0,'i');hrFall(f,8.5,7.7);
  f.shot(7.52,{at:[4.6,0,1.1],yaw:-30,r:10.5,h:.5,fov:50,to:{r:11.5,yaw:-22}}).shot(8.34,{at:'V',yaw:-60,r:3.6,h:.25,ly:-.1,fov:46,to:{r:3.1}}).shot(8.98,{at:'A',yaw:154,r:2.4,h:-.3,ly:.2,fov:44,to:{r:3.1}});
  f.act('A',7.8,'stance',1100).act('A',8.95,'cool',1100);
  f.slow(1.5,1.58,.5).slow(5.62,5.88,.5).slow(7.52,7.8,.5);
});

/* ================================================ 2. swarms and bursts ================================================ */
const hrBall=(n,seed,f)=>{const r=makeRng(seed);return Array.from({length:n},(_,i)=>f(i,i/n*6.283+r()*.5,r))};
/* kept up by nothing but the next shot */
FILM('hrHailstorm',{d:4.3,tag:['super'],tier:1,dl:['swarm','burst'],hook:.7,name:''},f=>{
  hrOpen(f,.7,{yaw:44,yaw2:-60});
  f.at('A',.7,0).at('A',.84,.75,0,0,'i').at('A',1.1,.9).at('V',.7,1.6).at('V',1.05,1.8).act('A',.7,'dash',130).trail('A',.7,.86,'col').ev(.72,'light').ev(.72,'snd','dash');
  f.hit(.86,'elbow',2,{v:'hurtH'}).hit(1.08,'launch',3,{v:'launched',vms:700});
  f.at('V',1.08,1.85).at('V',1.42,2.4,0,2.1,'o').at('V',1.72,2.5,0,2.2,'l').trail('V',1.1,1.4).at('A',1.16,.9).at('A',1.55,-.5,0,0,'o').act('A',1.18,'backflip',380).act('A',1.58,'sky',900,{keep:1});
  f.shot(.7,{yaw:16,r:3.2,h:0,fov:46,to:{yaw:-8,r:2.7}}).shot(1.04,{at:[1.7,0,1],yaw:-22,r:4.2,h:-.7,fov:54,roll:7,to:{ly:.5,r:4.6}});
  /* a cage of light, all of it pointing in */
  f.ev(1.34,'dark',.32,'col').ev(1.34,'snd','charge').ev(1.36,'fx',q=>hrShots(q,3.3,hrBall(26,'hail',(i,a,r)=>{const T=i<20?1.84+i*.056:3.06+(i-20)*.012,y=2.2+Math.sin(a*2.6)*1.7,R=2.2+r()*.8;return{from:[2.5+Math.cos(a)*R*.95,Math.sin(a)*R*(Math.sin(a)>0?.35:1),Math.max(.4,y)],t0:T,t1:T+.16,s:i<20?.42:.62,bend:[(r()-.5)*1.4,(r()-.5)*1.2]}}),{gap:.012})).ev(3.22,'light');
  f.shot(1.46,{at:[2.4,0,2.0],yaw:-34,r:6.4,h:-1.1,fov:54,to:{yaw:-6,r:5.6}});
  let k=0;const J=[[2.75,2.5],[2.3,2.9],[2.65,2.3],[2.2,2.6],[2.8,3.0],[2.4,2.5],[2.6,3.1]];
  J.forEach(([a,y],i)=>{const t=2.0+i*.155;f.at('V',t,...(i?[J[i-1][0],(i%2?.12:-.12),J[i-1][1]]:[2.5,0,2.2])).at('V',t+.12,a,i%2?-.2:.2,y,'o').ev(t,'hit',i%3===2?2:1,{r:['tumble','launched','spun','limp'][i%4],ms:320,stop:.012});if(i<6)f.ev(t+.07,'hit',1,{r:0,stop:0,dy:.3})});
  f.shot(1.98,{at:'V',yaw:28,r:3.2,h:-.7,fov:50,roll:-9,to:{yaw:4,roll:6}}).shot(2.44,{at:'V',yaw:-150,r:3.4,h:1.1,fov:52,roll:8,to:{yaw:-120}}).shot(2.8,{at:'A',yaw:52,r:1.9,h:-.2,ly:.25,fov:42,to:{r:1.6}});
  f.act('A',2.96,'hurl',460).at('V',3.05,2.6,0,3.1);
  f.ev(3.22,'hit',4,{r:'limp',ms:500}).ev(3.22,'fx',q=>hrDome(q,'V',1.7,3.95)).at('V',3.26,2.6,0,3.1).at('V',3.62,3.1,0,0,'i');hrFall(f,3.62,3.1);
  f.shot(3.06,{at:[2,0,2.3],yaw:12,r:8.2,h:-1.6,fov:56,roll:-5,to:{r:7.8,roll:0}}).shot(3.6,{at:'A',yaw:128,r:2.8,h:-.3,ly:.15,fov:46,to:{r:3.2}});f.act('A',3.5,'cool',800);
  f.slow(1.0,1.08,.45).slow(1.72,1.9,.55).slow(3.08,3.2,.5);
});

/* every blow leaves a few behind, hanging. Then the clock starts again */
FILM('hrFrozenRain',{d:6.4,tag:['super'],tier:2,dl:['swarm','burst'],hook:.7,name:''},f=>{
  hrOpen(f,.7,{yaw:62});
  const L=[];const hang=(i,t,T)=>hrBall(7,'fz'+i,(j,a,r)=>{const R=1.3+r()*1.5,y=.7+r()*2.3,k=L.length+j;return{from:[2.0+Math.cos(a)*R,Math.sin(a)*R*(Math.sin(a)>0?.5:1.05),y],t0:T(j),t1:T(j)+.17,s:.38,b:t+j*.012}});
  /* back and forth through them */
  const H=[[.86,.98,0,'elbow','hurtB'],[1.2,2.95,.12,'knee','hurtH'],[1.54,1.02,-.12,'spinkick','hurtH2'],[1.86,2.98,.1,'cross','spun']];
  f.at('V',.7,1.6).at('V',.84,2.0).at('V',2.2,2.0).act('A',.7,'dash',150).ev(.72,'light');f.at('A',.7,0);
  H.forEach(([t,a,n,r,v],i)=>{const from=i?H[i-1]:null;if(from)f.at('A',t-.13,from[1],from[2]);f.at('A',t-.02,a,n,0,'i').trail('A',t-.14,t,'col').ev(t-.14,'snd','dash').hit(t,r,2,{v,vms:i===3?420:280}).ev(t+.02,'ghost','A');const S=hang(i,t,j=>[3.36,3.62,3.86,4.08][i]+j*.03);L.push(...S);f.ev(t,'fx',q=>hrShots(q,4.6,S,{}))});
  f.shot(.7,{yaw:-12,r:3.7,h:.05,fov:48,to:{yaw:8,r:3.3}}).shot(1.14,{at:'V',yaw:34,r:3.2,h:-.35,ly:.1,fov:50,roll:-7,to:{yaw:14,roll:5}}).shot(1.5,{at:'V',yaw:-30,r:3.2,h:.9,fov:48,roll:6,to:{yaw:-52}});
  /* silence, and only then do they look up */
  f.at('A',1.98,2.98,.1).at('A',2.2,3.5,0,0,'o').at('A',2.24,-.6,0,0,'j').see('A',2.12,0).see('A',2.4,1).ev(2.12,'snd','warp').ev(2.12,'ghost','A').act('A',2.38,'cool',1000).ev(2.06,'dark',.24,'col').act('V',2.28,'stance',1000).act('V',2.98,'guard',420).ev(2.3,'snd','whisper').ev(2.7,'snd','ding');
  f.shot(2.06,{at:[2,0,1.1],yaw:-70,r:5.2,h:.9,fov:50,to:{yaw:10,r:4.6,h:-.5},ease:'l'}).shot(2.78,{at:'A',yaw:38,r:1.9,h:-.05,ly:.2,fov:36,to:{r:1.55}});
  f.act('A',3.12,'hurl',420).ev(3.24,'snd','snap').ev(3.24,'dark',.5,'col').ev(3.25,'ring','A',2.2,{c:'col'}).ev(3.24,'glint','A',.7,{y:.8});
  const J=[[2.1,.2,.3],[1.85,-.2,.7],[2.2,.1,1.3],[1.9,-.2,1.7],[2.2,.2,2.2],[1.9,0,2.5],[2.1,0,2.9]];
  J.forEach(([a,n,y],i)=>{const t=3.52+i*.145;f.at('V',t,...(i?J[i-1]:[2,0,0])).at('V',t+.11,a,n,y,'o').ev(t,'hit',i%2?1:2,{r:['hurtH','hurtB','tumble','launched','spun','limp','tumble'][i],ms:300,stop:.012}).ev(t+.07,'hit',1,{r:0,stop:0,dy:-.3})});
  f.shot(3.2,{at:[2,0,1.2],yaw:24,r:5,h:-.8,fov:54,roll:-6,to:{yaw:4,r:4.4}}).shot(3.76,{at:'V',yaw:-26,r:3.2,h:-.8,fov:52,roll:9,to:{yaw:-2,roll:-4}}).shot(4.2,{at:'V',yaw:120,r:3.6,h:1.2,fov:52,roll:-8,to:{yaw:146}});
  /* what is left makes one sun */
  f.at('A',4.3,-.6).at('A',4.52,.3,0,4.4,'j').at('A',4.96,.3,0,4.6).see('A',4.34,0).see('A',4.53,1).ev(4.34,'snd','warp').ev(4.54,'burst','A',1,{c:'col'}).act('A',4.52,'sky',560,{keep:1}).ev(4.52,'dark',.1,'col').ev(4.54,'orb','A',{life:.62,r:1.15,fwd:0,up:1.15,y:.8,from:.15}).ev(4.56,'snd','charge');
  f.at('V',4.52,2.1,0,2.9).at('V',4.95,2.2,0,1.6,'l').act('V',4.56,'limp',600);
  f.shot(4.52,{at:'A',yaw:26,r:3.4,h:-1.5,ly:.5,fov:52,roll:5,to:{r:2.7}});
  f.act('A',4.98,'hurl',480).ev(5.16,'light').ev(5.02,'fx',q=>hrBeam(q,5.42,{w:t=>K(t,5.02,.4,5.1,.8,5.3,.7,5.42,.05),to:[2.4,0,0],fwd:.7})).ev(5.02,'snd','bigbeam').ev(5.02,'flash',.8,80);
  f.at('V',5.04,2.2,0,1.6).at('V',5.16,2.4,0,0,'i').ev(5.16,'hit',4,{r:'floored',ms:300}).ev(5.16,'fx',q=>hrDome(q,[2.4,0,0],2.7,5.72)).ev(5.16,'crater',[2.4,0,0],1.5);hrFall(f,5.5,2.4,{k:.4});
  f.shot(5.0,{at:[1.6,0,1.8],yaw:-14,r:8.6,h:-.9,fov:50,to:{r:9.2,yaw:-8}}).shot(5.68,{at:'A',yaw:36,r:2.8,h:-.35,ly:.12,fov:46,to:{r:3.4,yaw:24}});
  f.at('A',5.2,.3,0,4.4).at('A',5.6,-.6,0,0,'i').act('A',5.36,'land',300).act('A',5.72,'stance',700).ev(5.6,'dust','A',.8);
  f.slow(3.0,3.24,.55).slow(4.8,4.98,.6);
});

/* ================================================ 3. waves ================================================ */
/* it comes along the ground, one mouth after another */
FILM('hrGeyserRun',{d:4.4,tag:['super'],tier:1,dl:['wave'],hook:.7,name:''},f=>{
  hrOpen(f,.7,{v:3.2,yaw:52});
  f.at('V',.7,3.2).act('A',.7,'slam',420).at('A',.7,0).at('A',.84,.1,0,.7,'o').at('A',.98,.25,0,0,'i').at('A',2.3,.25).ev(.98,'crater','A',1.1).ev(.98,'light').act('A',1.14,'stance',900).act('V',.72,'stance',600);
  f.shot(.7,{at:'A',yaw:34,r:3,h:-.5,ly:.1,fov:50,to:{r:3.3,ly:-.1}});
  /* four, and the fourth is under their feet */
  const G=[[1.06,.95,.5,1.6],[1.18,1.55,.55,2.0],[1.3,2.2,.6,2.4],[1.44,2.95,.7,2.9]];G.forEach(([t,a,r,h],i)=>f.ev(t,'fx',q=>hrJet(q,[a,(i%2-.5)*.3,0],t+.75,{r,h})).ev(t,'shake',.12+i*.04));
  f.act('V',1.24,'backflip',460).at('V',1.26,3.2).at('V',1.48,3.9,0,1.3,'o').at('V',1.7,4.4,0,0,'i').ev(1.5,'snd','whirl').act('V',1.72,'stance',300);
  f.shot(1.02,{at:[1,0,.7],yaw:-52,r:4.6,h:.4,fov:54,to:{at:[3,0,.8],yaw:-24},lag:20}).shot(1.5,{at:'V',yaw:-30,r:3.4,h:-.4,fov:48,roll:-6,to:{r:3.0,roll:3}});
  /* they thought that was all */
  f.ev(1.82,'shake',.2).ev(1.84,'emote','V','star').ev(1.96,'fx',q=>hrJet(q,[4.4,0,0],3.0,{r:.95,h:3.7,snd:'boom'})).ev(1.96,'crater',[4.4,0,0],1.1).ev(1.96,'hit',3,{r:'launched',ms:900,w:3});
  f.at('V',1.96,4.4).at('V',2.4,4.3,0,4.0,'o').at('V',2.72,4.2,0,4.3,'l').trail('V',2,2.4);for(let i=0;i<4;i++)f.ev(2.08+i*.14,'hit',1,{r:i===1?'tumble':0,ms:600,stop:0});
  f.shot(1.88,{at:[4.3,0,1.2],yaw:22,r:5.6,h:-.8,fov:58,roll:8,to:{ly:2.0,r:7.2,roll:-3}});
  /* down the inside of it */
  f.act('A',2.3,'dash',220).at('A',2.32,.25).at('A',2.5,2.9,0,1.6,'i').at('A',2.74,3.4,0,5.3,'o').trail('A',2.32,2.72,'col').ev(2.34,'snd','leap').act('A',2.62,'axe',520,{at:.1});
  f.shot(2.5,{at:'V',yaw:-28,r:3.8,h:1.2,fov:50,roll:-8,to:{r:3.2}});
  f.ev(2.86,'arc','A',{r:1.5,tilt:1.5}).ev(2.88,'hit',3,{r:'limp',ms:400,w:3}).at('A',2.86,3.45,0,4.9).at('V',2.88,4.2,0,4.3).at('V',3.08,4.5,0,0,'i').trail('V',2.9,3.06);
  f.ev(3.08,'hit',4,{r:'floored',ms:300}).ev(3.08,'crater',[4.5,0,0],1.5).ev(3.09,'fx',q=>{for(let i=0;i<6;i++){const a=i/6*6.283+.5;hrJet(q,[4.5+Math.cos(a)*1.9,Math.sin(a)*1.9,0],q.t+.5,{r:.62,h:3.4+(i%2)*1.2,snd:0})}snd('boom')});hrFall(f,3.4,4.5,{k:.3});
  f.at('A',3.1,3.0,0,3.8).at('A',3.4,1.6,0,0,'i').act('A',3.16,'land',300).act('A',3.62,'cool',800).ev(3.4,'dust','A',.8);
  f.shot(3.05,{at:[3.6,0,1.2],yaw:-10,r:8,h:-.4,fov:50,to:{r:8.8}}).shot(3.64,{at:'A',yaw:48,r:2.7,h:-.35,ly:.15,fov:46,to:{r:3.3,yaw:38}});
  f.slow(1.8,1.94,.5).slow(2.76,2.86,.4);
});

/* first the shadow, then the wall, and someone standing on top of it */
FILM('hrGreatWave',{d:6.5,tag:['super'],tier:2,dl:['wave'],hook:.8,name:''},f=>{
  hrOpen(f,.8,{v:2.8,yaw:58});
  const x=t=>K(t,.9,-1.6,2.6,-1.0,3.5,.9,4.0,3.4,4.7,4.6),h=t=>K(t,.9,.1,1.7,1.7,2.6,4.6,3.4,4.9,3.85,3.6,4.25,.7,4.8,.1),c=t=>K(t,.9,.55,2.2,.95,3.2,1.2,3.75,1.55,4.1,1.75);
  f.act('A',.82,'sky',1400,{keep:1}).at('A',.8,0).at('A',1.3,0).at('V',.8,2.8).act('V',.82,'stance',1500).ev(.84,'fx',q=>hrWave(q,4.75,{x,h,c,w:13,d:t=>K(t,4.1,0,4.75,.95)})).ev(.86,'snd','drone').ev(.9,'shake',.2).ev(1.3,'shake',.25).ev(1.3,'snd','thunder');
  f.shot(.8,{at:'A',yaw:62,r:3.6,h:-.5,ly:.3,fov:54,to:{r:5.2,ly:.9}});
  /* up it goes, and up they go with it: standing on the crest */
  f.see('A',1.72,0).ev(1.72,'snd','leap').ev(1.72,'ghost','A').at('A',1.74,0).at('A',1.78,-1.1,0,2.0,'j').at('A',2.6,-1.0,0,4.62).at('A',3.4,.95,0,4.95).see('A',1.8,1).act('A',1.8,'stance',800).act('A',2.6,'taunt',800);
  f.shot(1.74,{at:'V',yaw:78,r:2.3,h:-.35,ly:.35,fov:58,to:{ly:.95,r:3.0}}).shot(2.36,{at:'A',yaw:40,r:3.0,h:-.5,ly:.15,fov:46,roll:-5,to:{r:2.4,roll:3}});
  f.act('V',2.3,'hurtB',300).act('V',2.7,'run',700).rot('V',2.62,0).rot('V',2.76,3.14).at('V',2.7,2.8).at('V',3.62,4.5,0,0,'l').ev(2.5,'dark',.55,'col').ev(2.72,'cry','V','hurt');
  f.shot(2.84,{at:[1.6,0,2.7],yaw:8,r:10.4,h:-1.6,fov:56,roll:4,to:{yaw:-4,at:[2.4,0,2.6],r:9.8}}).shot(3.36,{at:'V',yaw:112,r:3.0,h:.1,ly:.35,fov:60,to:{r:3.6}});
  /* over */
  f.ev(3.7,'light').ev(3.72,'hit',3,{r:'tumble',ms:800,w:3}).ev(3.72,'snd','boom').ev(3.74,'crater','V',1.3).ev(3.74,'flash',.8,90).rot('V',3.7,3.14).rot('V',3.74,0,0,0,'j');
  f.at('V',3.72,4.55,0,.2).at('V',3.95,4.9,.3,1.6,'o').at('V',4.3,5.4,-.2,.8).at('V',4.62,5.5,0,2.4,'o').act('V',4.4,'launched',600);for(let i=0;i<5;i++)f.ev(3.86+i*.13,'hit',1,{r:i%2?0:'tumble',ms:500,stop:0,snd:'hit2'}).ev(3.82+i*.13,'fx',q=>SPK.put('splash',{...q.V,y:q.V.y+.4},1.4*q.H,q.m.t[0]));
  f.see('A',3.76,0).at('A',3.76,1.6,0,4.2);
  f.shot(3.74,{at:[4.6,0,.9],yaw:-14,r:5.6,h:-.35,fov:56,roll:-10,to:{yaw:4,roll:8,r:5.2}});
  /* through the spray, feet first */
  f.at('A',4.46,3.2,0,5.4,'j').see('A',4.47,1).at('A',4.6,3.4,0,5.2).at('A',4.86,4.7,0,2.9,'i').act('A',4.47,'fly',640,{at:.12}).trail('A',4.5,4.88,'col').ev(4.47,'snd','warp').ev(4.7,'glint','A',1.6);
  f.shot(4.4,{at:'V',yaw:-52,r:4.6,h:-1.0,ly:.6,fov:54,roll:7,to:{r:3.6}});
  f.ev(4.88,'hit',4,{r:'limp',ms:300}).at('V',4.88,5.6,0,2.4).at('V',5.04,6.1,0,0,'i').at('A',5.04,5.2,0,.9,'i').at('A',5.4,3.9,0,0,'o').act('A',5.08,'backflip',340).act('A',5.5,'cool',900);
  f.ev(5.04,'crater',[6.1,0,0],1.6).ev(5.04,'fx',q=>{hrDome(q,[6.1,0,0],2.3,5.62);SPK.put('crown',stWorld(q,6.1,0,1.3),2.6*q.H,q.m.t[0],{len:1.3})});hrFall(f,5.2,6.1,{k:.3});
  f.shot(4.98,{at:[5.2,0,1.2],yaw:16,r:7.6,h:-.5,fov:50,to:{r:8.4}}).shot(5.62,{at:'A',yaw:34,r:2.7,h:-.35,ly:.15,fov:46,to:{r:3.5,yaw:22}});
  f.slow(2.56,2.76,.6).slow(3.6,3.7,.45).slow(4.72,4.86,.45);
});

/* ================================================ 4. the four elements ================================================ */
/* FIRE. A ring, then a chimney, and the lid comes down on it. Everything turns */
function hrRingFire(q,t1,at,R){const P=hrPal(q),p=hrW(q,at),G=new THREE.Group(),ms=[[1,1.7,.2],[1.1,1.15,.02]].map(([r,h,k])=>{const m=new THREE.Mesh(hrTube(1,1.02),hrPaint([mixc(P[0],WHITE,.2),P[0],P[1]],{k,up:.8,x:4.6,y:1.5,sp:2.4}));m.userData.b=[r,h,k];G.add(m);return m});G.position.set(p.x,0,p.z);return hrAdd(q,t1,G,(u,t)=>{const c=K(q.t,1.8,1,2.45,.4);G.rotation.y=t*2.6;for(const m of ms){const[r,h,k]=m.userData.b;m.scale.set(R*r*c*q.H,h*q.H*Math.min(1,t*3),R*r*c*q.H);m.material.uniforms.uT.value=t*1.1+r;m.material.uniforms.uK.value=k+Math.max(0,u-.85)*5}})}
function hrChimney(q,t1,at,H){const P=hrPal(q),p=hrW(q,at),G=new THREE.Group(),ms=[[.55,1.15,.2,0],[.72,1.35,.3,1],[.95,1.6,.42,2]].map(([r,s,k,i])=>{const m=new THREE.Mesh(hrTube(.55,1.6),hrPaint(i?P:[mixc(P[0],WHITE,.4),P[0],P[1]],{k,up:.15,x:1.7+i*.5,y:3.4,sp:3+i*.6,tw:3.2-i*.4,a:i?.92:.75}));m.userData.b=[r,k];G.add(m);return m});G.position.set(p.x,0,p.z);
  return hrAdd(q,t1,G,(u,t)=>{const g=1-(1-Math.min(1,t/.4))**3;ms.forEach((m,i)=>{const[r,k]=m.userData.b;m.scale.set(r*q.H*(1.15+Math.sin(t*9+i)*.06),H*q.H*g,r*q.H*(1.15+Math.cos(t*8+i)*.06));m.position.set(Math.sin(t*5+i)*.08,0,Math.cos(t*4+i)*.08);m.material.uniforms.uT.value=t;m.material.uniforms.uK.value=k+Math.max(0,u-.82)*4});if(!isStill.matches)for(let i=0;i<3;i++){const a=t*14+i*2.1,y=Math.random()*H*g,r=(.6+y/H)*q.H;arena.glow.add({x:p.x+Math.sin(a)*r,y:y*q.H,z:p.z+Math.cos(a)*r,vx:Math.cos(a)*5,vz:-Math.sin(a)*5,vy:4,life:.4,size:.24,cell:'spark',col:i?P[0]:P[1]})}arena.shake=Math.max(arena.shake,isStill.matches?0:.05)})}
FILM('hrFireChimney',{d:6.8,tag:['super'],tier:2,t:['Fire'],hook:.75,name:''},f=>{
  hrOpen(f,.75,{v:2.4,yaw:40});
  /* it runs round them before they can turn */
  f.at('A',.75,0).at('A',.9,.1).at('V',.75,2.4).act('A',.76,'sweep',520).act('V',.78,'stance',800).ev(.78,'light').ev(1.0,'dark',.45,[1,.62,.45]).ev(.98,'snd','whirl').ev(1.0,'fx',q=>hrRingFire(q,2.6,[2.4,0,0],2.1)).ev(1.0,'snd','flash').ev(.98,'arc','A',{r:1.5,y:.15});
  for(let i=0;i<9;i++)f.ev(1.0+i*.045,'fx',q=>{const a=i/9*6.283-1.57;SPK.put('flare',stWorld(q,2.4+Math.sin(a)*1.7,Math.cos(a)*2.1,.6),.75*q.H,'Fire')});
  f.shot(.75,{at:'A',yaw:-30,r:3.2,h:-.45,fov:50,to:{r:3.6,yaw:-14}}).shot(1.02,{at:[2.4,0,.7],yaw:-60,r:6,h:2.3,fov:50,to:{yaw:30,r:5.4},ease:'l'});
  f.act('V',1.45,'hurtB',300).act('V',1.72,'evade',340).act('V',2.02,'guard',500).ev(1.44,'hit',1,{r:0}).ev(1.72,'hit',1,{r:0});
  f.shot(1.62,{at:'V',yaw:50,r:1.75,h:.1,ly:.05,fov:54,roll:-6,to:{yaw:20,r:1.6}}).shot(1.92,{at:'A',yaw:-150,r:2.6,h:.35,ly:.1,fov:48,to:{r:2.9}});
  /* one gesture upward */
  f.act('A',2.08,'charge',240).act('A',2.32,'sky',1200,{keep:1}).ev(2.36,'snd','boom').ev(2.36,'fx',q=>hrChimney(q,4.75,[2.4,0,0],7.2)).ev(2.36,'hit',3,{r:'spun',ms:900,w:3}).ev(2.36,'crater',[2.4,0,0],1.1);
  f.at('V',2.36,2.4);for(let i=1;i<=12;i++){const a=i*1.25,y=i*.4;f.at('V',2.36+i*.14,2.4+Math.sin(a)*(.6+y*.1),Math.cos(a)*(1.05+y*.08),y,'l')}for(let i=0;i<9;i++)f.ev(2.52+i*.16,'hit',1,{r:i%4===3?'tumble':i%4===1?'spun':0,ms:700,stop:0,snd:i%2?'hit2':0});
  f.shot(2.34,{at:[2.2,0,1.5],yaw:14,r:7,h:-1.2,fov:58,roll:6,to:{ly:1.2,roll:-4,yaw:28}}).shot(3.0,{at:[2.4,0,2.1],yaw:-30,r:6,h:-1.3,fov:52,roll:-8,to:{at:[2.4,0,4.2],yaw:50,roll:7},ease:'l'});
  /* and someone is already above it */
  f.act('A',3.5,'dash',200).at('A',3.5,.1).at('A',3.62,.4,0,2.2,'i').trail('A',3.5,3.66,'col').see('A',3.64,0).ev(3.5,'snd','leap').at('A',3.72,2.3,0,8.9,'j').see('A',3.73,1).at('A',4.24,2.4,0,8.6).act('A',3.76,'charge',480,{keep:1}).ev(3.78,'orb','A',{life:.5,r:.7,fwd:.1,y:.4}).ev(3.78,'snd','charge').ev(4.12,'glint','A',.9,{y:.6});
  f.at('V',4.05,2.4,0,5.1).at('V',4.38,2.4,0,5.4,'l').act('V',4.0,'limp',600);
  f.shot(3.74,{at:'A',yaw:44,r:2.9,h:-1.0,fov:48,roll:6,to:{r:2.1,roll:-3}}).shot(4.2,{at:'V',yaw:-20,r:3.8,h:-1.5,ly:1.0,fov:62,to:{r:4.2}});
  /* straight down the pipe */
  f.act('A',4.24,'dive',900,{at:.4}).at('A',4.4,2.4,0,6.3,'i').trail('A',4.24,4.66,'col').ev(4.26,'snd','jet').ev(4.4,'hit',3,{r:'limp',ms:500,w:3}).ev(4.26,'fx',q=>{for(let i=0;i<3;i++)SPK.put('comet',stP(q,'A'),1,'Fire',{rot:-1.57,wait:i*.05})});
  f.at('V',4.4,2.4,0,5.4).at('V',4.62,2.4,0,0,'i').at('A',4.62,2.4,.05,.9,'i').at('A',4.66,2.4,.05,.9).at('A',5.1,.2,0,0,'o').act('A',4.68,'backflip',440);
  f.shot(4.42,{at:[2.4,0,2.2],yaw:8,r:7,h:-1.2,fov:54,to:{at:[2.4,0,1],r:7.4}});
  f.ev(4.62,'hit',4,{r:'floored',ms:300}).ev(4.62,'light').ev(4.62,'crater',[2.4,0,0],1.8).ev(4.62,'fx',q=>{hrDome(q,[2.4,0,0],3.1,5.56);SPK.put('cloud',stWorld(q,2.4,0,2.6),3.2*q.H,'Fire',{wait:.25,len:1.6})}).ev(4.8,'snd','thunder');hrFall(f,5.0,2.4,{k:.3});
  f.shot(4.64,{at:[1.8,0,1.6],yaw:-22,r:9.4,h:.1,fov:50,to:{r:10,yaw:-14}}).shot(5.54,{at:'A',yaw:46,r:2.4,h:-.35,ly:.2,fov:46,to:{r:3.4,yaw:30}});
  f.act('A',5.2,'stance',400).act('A',5.58,'cool',1200);for(let i=0;i<8;i++)f.ev(5.3+i*.16,'fx',q=>hrMote(q,stWorld(q,2.4,0,0),4,{r:1.6,up:2.4,g:-.5,life:1.2,s:.16}));
  f.slow(4.12,4.24,.5).slow(4.62,4.7,.4);
});

/* WATER, or MAGIC. Hardly anybody moves. A drop, a sphere, a frost, one finger */
function hrSphere(q,t1,R){const P=q.m.t.includes('Magic')&&!q.m.t.includes('Water')?SPK.PAL.Magic:SPK.PAL.Water,G=new THREE.Group(),g=hrGeo('dome',()=>new THREE.SphereGeometry(1,28,14)),
  w=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uA:{value:1},cA:hrV(P[0]),cB:hrV(P[1])},vertexShader:'varying vec3 vN,vV,vP;uniform float uT;void main(){vP=position;vec3 p=position*(1.+.05*sin(position.y*6.+uT*5.)+.04*sin(position.x*7.-uT*6.));vec4 w=modelMatrix*vec4(p,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`precision highp float;varying vec3 vN,vV,vP;uniform vec3 cA,cB;uniform float uT,uA;${HR_N3}void main(){float r=1.-abs(dot(normalize(vN),vV)),n=n3(vP*3.+vec3(0.,-uT*1.6,uT*.6));float a=.2;vec3 c=cB;if(r>.5+n*.2){c=cA;a=.55;}if(r>.76){c=vec3(1.);a=.9;}if(abs(n-.5)<.025){c=vec3(1.);a=max(a,.6);}if(dot(normalize(vN),normalize(vec3(-.3,.8,.5)))>.95){c=vec3(1.);a=.95;}gl_FragColor=vec4(c,a*uA);}`}));
  const N=34,ice=new THREE.InstancedMesh(hrGem(),hrSolid({s:mulc(P[1],.75),m:mixc(P[0],P[1],.35),h:mixc(P[0],WHITE,.7),e:WHITE,rim:.85}),N),D=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),r=makeRng('ice7'),dir=Array.from({length:N},(_,i)=>{const y=1-(i+.5)/N*2,a=i*2.39996,s=Math.sqrt(1-y*y);return{d:new THREE.Vector3(Math.cos(a)*s,y,Math.sin(a)*s),k:.62+r()*.7,t:r()*.4,v:3.5+r()*6,sp:(r()-.5)*14}});ice.visible=false;G.add(w,ice);
  return hrAdd(q,t1,G,(u,t)=>{const c=stP(q,'V',.5),T=q.t,grow=K(T,1.5,.05,1.95,1.05,2.1,1),fz=clamp01((T-2.95)/.6),br=T-4.86;if(br<0||!G.userData.p)G.userData.p=c;const p=G.userData.p;G.position.set(p.x,p.y,p.z);w.scale.setScalar(R*q.H*grow*(1-fz*.12));w.material.uniforms.uT.value=t*(1-fz*.9);w.material.uniforms.uA.value=br>0?0:1-fz*.35;ice.visible=fz>0;
    if(fz>0){for(let i=0;i<N;i++){const s=dir[i],k=clamp01((fz-s.t)/.5),e=1-(1-k)**3,b=Math.max(0,br),f=b?1.0+(1-Math.exp(-b*3))*s.v*.55:1;D.position.copy(s.d).multiplyScalar(R*q.H*(.62)*f);if(b)D.position.y=Math.max(-p.y+.1,D.position.y-b*b*5*q.H);D.quaternion.setFromUnitVectors(up,s.d);if(b)D.rotateX(s.sp*b);const z=R*q.H*e*(b?Math.max(.0,1-b/1.7):1);D.scale.set(z*.75,z*s.k*.85,z*.75);D.updateMatrix();ice.setMatrixAt(i,D.matrix)}ice.instanceMatrix.needsUpdate=true}})}
/* frost, or a drawn circle, spreading over the ground */
function hrSeal(q,t1,at,R){const P=hrPal(q),p=hrW(q,at),g=hrGeo('seal',()=>{const P_=[],I=(r0,r1,n,o=0,gap=1)=>{for(let i=0;i<n;i++){const a=(i+o)/n*6.283,b=(i+o+gap)/n*6.283,v=(t,r)=>[Math.sin(t)*r,0,Math.cos(t)*r];P_.push(...v(a,r0),...v(b,r0),...v(b,r1),...v(a,r0),...v(b,r1),...v(a,r1))}};I(.97,1,48);I(.9,.92,48);I(.5,.52,40);I(.92,.97,24,0,.4);for(let i=0;i<12;i++){const a=i/12*6.283,w=.035,L=i%2?.88:.7;P_.push(Math.sin(a)*L,0,Math.cos(a)*L,Math.sin(a+w*2)*.53,0,Math.cos(a+w*2)*.53,Math.sin(a-w*2)*.53,0,Math.cos(a-w*2)*.53)}for(let k=0;k<2;k++)for(let i=0;i<3;i++){const a=(i/3+k/6)*6.283,b=a+2.094,o=.965;P_.push(Math.sin(a)*.5,0,Math.cos(a)*.5,Math.sin(b)*.5,0,Math.cos(b)*.5,Math.sin(b)*.5*o,0,Math.cos(b)*.5*o,Math.sin(a)*.5,0,Math.cos(a)*.5,Math.sin(b)*.5*o,0,Math.cos(b)*.5*o,Math.sin(a)*.5*o,0,Math.cos(a)*.5*o)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));return g}),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(...mixc(P[0],WHITE,.35)),transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.position.set(p.x,.06,p.z);return hrAdd(q,t1,m,(u,t)=>{m.scale.setScalar(R*q.H*(1-(1-Math.min(1,t*2.2))**3));m.rotation.y=t*.7;m.material.opacity=.9*Math.min(1,(1-u)*5)})}
FILM('hrStillWater',{d:7,tag:['super'],tier:2,t:['Water','Magic'],hook:.8,name:''},f=>{
  hrOpen(f,.8,{v:2.6,yaw:-52,yaw2:-68});
  f.at('A',.8,0).at('A',1.4,0).at('V',.8,2.6).act('A',.82,'charge',700).act('V',.82,'dash',420).at('V',1.1,1.35,0,0,'i').ev(.84,'light').ev(.84,'snd','dash');
  /* they rush in, and one drop stops them */
  f.shot(.8,{yaw:-12,r:4,h:-.1,fov:48,to:{yaw:4,r:3.3}});
  f.act('A',1.08,'palm',420).at('V',1.18,1.2).at('V',1.5,2.3,0,.5,'o').ev(1.18,'hit',2,{r:'hurtB',ms:380}).ev(1.18,'spk','splash','V',1.2).ev(1.2,'fx',q=>hrSeal(q,5.4,[2.3,0,0],2.6)).ev(1.2,'snd','cast');
  f.ev(1.5,'fx',q=>hrSphere(q,6.4,1.35)).ev(1.5,'snd','bubble').ev(1.5,'dark',.34,'col').ev(1.75,'snd','bubble');
  f.at('V',2.1,2.3,0,1.5,'o').at('V',2.9,2.3,0,1.75).at('V',4.84,2.3,0,1.75).act('V',1.52,'held',1500).rot('V',1.6,0).rot('V',2.9,.5,-.25,.2);for(let i=0;i<5;i++)f.ev(1.9+i*.2,'hit',1,{r:0,stop:0,snd:i%2?'bubble':0});
  for(let i=0;i<10;i++)f.ev(1.6+i*.13,'fx',q=>hrMote(q,stP(q,'V',.4),2,{r:.4,v:.3,up:1.4,g:-2,s:.16,cell:'ring',life:.6}));
  f.shot(1.16,{at:'V',yaw:26,r:3.3,h:-.35,fov:50,roll:-6,to:{r:4,roll:0}}).shot(1.86,{at:'V',yaw:-44,r:3.8,h:-.6,fov:44,to:{yaw:-6,r:3.4},ease:'l'});
  /* cold. The camera hardly dares */
  f.act('A',1.6,'stance',900).act('A',2.5,'charge',1000,{keep:1}).ev(2.72,'glint','A',.6,{y:.75}).ev(2.9,'snd','whisper').ev(3.0,'snd','creak').ev(3.3,'snd','creak').ev(3.5,'snd','ding').ev(3.0,'hit',2,{r:0,snd:'block',stop:.02}).ev(3.5,'ring','V',2.6,{c:[.9,1,1]});
  for(let i=0;i<9;i++)f.ev(3+i*.18,'fx',q=>hrMote(q,stWorld(q,2.3,0,3),2,{r:2,v:.2,up:-.6,g:.1,life:1.4,s:.13,cell:'flake'}));
  f.shot(2.52,{at:'A',yaw:52,r:2.0,h:-.1,ly:.15,fov:38,to:{r:1.6}}).shot(2.98,{at:'V',yaw:14,r:4.6,h:-.8,fov:50,to:{yaw:-6,r:4.3},ease:'l'});
  /* a walk, right up to it. No hurry at all */
  f.act('A',3.6,'stance',900).at('A',3.62,0).at('A',4.3,1.0,.0,0,'l').ev(3.8,'snd','step').ev(4.05,'snd','step').ev(4.28,'snd','step');
  f.shot(3.62,{at:[1.4,0,1.45],yaw:-6,r:7,h:-.9,fov:48,to:{r:6.4}}).shot(4.24,{at:'A',yaw:-62,r:2.3,h:-.1,ly:.35,fov:42,to:{r:1.8}});
  f.act('A',4.5,'jab',620,{by:.36}).ev(4.74,'snd','snap').ev(4.74,'burst',[1.9,0,1.1],.5).ev(4.76,'black',.55).ev(4.86,'black',0);
  f.ev(4.86,'hit',4,{r:'launched',ms:900}).ev(4.86,'light').ev(4.86,'fx',q=>{const p=stP(q,'V');for(const[s,w]of[[2.6,0],[4.6,.08]])fxRing(p,s*q.H,WHITE,{life:.6+w});SPK.put('crown',{...p,y:1.6*q.H},2.8*q.H,q.m.t[0],{len:1.4});hrMote(q,p,40,{r:.6,v:7,up:4,g:8,life:.8,s:.26})}).ev(4.88,'snd','clang');
  f.shot(4.8,{at:[2.2,0,1.5],yaw:10,r:7,h:-.9,fov:54,roll:-4,to:{r:7.8,roll:2}});
  f.at('V',4.88,2.3,0,1.75).at('V',5.2,3.3,0,2.5,'o').at('V',5.7,4.3,0,0,'i');hrFall(f,5.7,4.3,{k:.8});
  f.at('A',4.86,1.0).at('A',5.4,.8).act('A',5.16,'cool',1700).ev(5.75,'fx',q=>hrMote(q,stWorld(q,2.2,0,3.4),26,{r:2.6,v:.3,up:-.8,g:.4,life:1.6,s:.14,cell:'flake'}));
  f.shot(5.56,{at:'A',yaw:38,r:2.7,h:-.3,ly:.1,fov:44,to:{r:3.4,yaw:28}});
  f.slow(2.5,2.6,.7).slow(4.6,4.74,.5).slow(4.88,5.12,.35);
});

/* CYBER. Straight lines, hard cuts: nothing takes longer than a blink, and then a rail */
function hrGates(q,t1,L){const n=L.length,g=hrGeo('gate',()=>{const s=new THREE.Shape([[-1,-1],[1,-1],[1,1],[-1,1]].map(v=>new THREE.Vector2(...v)));s.holes.push(new THREE.Path([[-.92,-.92],[-.92,.92],[.92,.92],[.92,-.92]].map(v=>new THREE.Vector2(...v))));return new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false})}),P=hrPal(q),m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(...mixc(P[0],P[1],.45)),transparent:true,opacity:.92,depthWrite:false,side:THREE.DoubleSide}),n),D=new THREE.Object3D(),r0=Math.atan2(q.u[0],q.u[1]);
  return hrAdd(q,t1,m,(u,t)=>{L.forEach((s,i)=>{const k=clamp01((q.t-s.t)/.14),e=1-(1-k)**3,pop=s.pop&&q.t>s.pop?clamp01((q.t-s.pop)/.22):0,p=stWorld(q,s.a,0,s.y??.95);D.position.set(p.x,p.y,p.z);D.rotation.set(0,r0,0,'YXZ');D.rotation.z=(1-e)*2.4+(s.rz||0)+(i%2?1:-1)*t*.35;D.scale.setScalar((s.r||1.3)*q.H*e*(1+(1-e)*2+pop*1.6)*(pop>=1?0:1));D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.instanceMatrix.needsUpdate=true;m.material.opacity=(.7+.3*Math.sin(t*50))*.95})}
FILM('hrRailgun',{d:6.2,tag:['super'],tier:2,t:['Cyber'],hook:.7,name:''},f=>{
  hrOpen(f,.7,{yaw:64});for(let i=0;i<4;i++)f.ev(.12+i*.14,'fx',q=>hrBolt(q,[Math.random()*.8-.4,Math.random()*1.4-.7,3.6],[Math.random()*.4-.2,0,.2],.12,.6));
  /* seven places at once */
  const Z=[[.8,.98,0,0,'jab','hurtH',-24,3],[1.02,3.0,-.1,0,'elbow','hurtB',30,2.8],[1.22,1.3,1.0,.2,'knee','hurtH2',-50,3],[1.4,2.7,-.95,.1,'hook','hurtH',16,2.8],[1.56,1.05,0,.6,'axe','hurtB',-10,3.4]];
  f.at('A',.7,0).at('V',.7,1.6).at('V',.8,2.0).at('V',1.8,2.0);let P=[0,0,0];
  Z.forEach(([t,a,n,y,r,v,yaw,R],i)=>{f.see('A',t-.07,0).at('A',t-.05,...P).at('A',t-.045,a,n,y,'j').see('A',t-.03,1).ev(t-.05,'fx',(p=>q=>{hrBolt(q,[p[0],p[1],p[2]+.6],[a,n,y+.6],.22,.9);snd('zip')})(P)).act('A',t-.05,r,300,{by:.1}).ev(t,'hit',2,{r:v,ms:220}).ev(t,'light');if(i<4)f.shot(t-.045,{at:'V',yaw,r:R,h:i%2?-.35:.25,fov:48,roll:i%2?7:-7,to:{yaw:yaw+8,r:R*.92}});P=[a,n,y]});
  f.hit(1.86,'launch',3,{v:'launched',vms:700}).at('A',1.7,1.05,0,.6).at('A',1.82,1.1).at('V',1.86,2.0).at('V',2.16,2.5,0,1.5,'o').shot(1.66,{at:[1.7,0,1],yaw:20,r:4.2,h:-.6,fov:54,roll:-8,to:{r:4.6,ly:.3}});
  /* pinned in the air by a frame that shuts */
  f.ev(2.04,'fx',q=>hrGates(q,4.75,[{t:2.05,a:2.5,y:1.95,r:1.25,pop:4.3},{t:2.12,a:2.5,y:1.95,r:.95,rz:.78,pop:4.3}])).ev(2.08,'snd','lock').at('V',2.2,2.5,0,1.5).at('V',4.28,2.5,0,1.5).act('V',2.1,'held',2300,{keep:1}).ev(2.1,'dark',.14,'col');
  for(let i=0;i<6;i++)f.ev(2.14+i*.32,'fx',q=>{const c=q.V;for(let k=0;k<2;k++){const a=Math.random()*6.283,p=stWorld(q,2.5+Math.sin(a)*.6,Math.cos(a)*1.1,1.95+(k-.5)*1.4);hrBolt(q,()=>p,'V',.14,.45)}});for(let i=0;i<4;i++)f.ev(2.3+i*.25,'hit',1,{r:0,stop:0});
  f.see('A',2.2,0).at('A',2.21,1.1).at('A',2.24,-2.6,0,1.5,'j').see('A',2.4,1).ev(2.21,'fx',q=>hrBolt(q,'A',[-2.6,0,2],.25,1)).ev(2.21,'snd','warp').act('A',2.4,'charge',1550,{keep:1});
  f.shot(2.08,{at:'V',yaw:-32,r:3.7,h:-.3,fov:46,to:{r:3.2,yaw:-20}});
  /* the rail builds itself, clack clack clack */
  const T=[2.62,2.76,2.9,3.02,3.13,3.23,3.32];f.ev(2.6,'fx',q=>hrGates(q,4.75,T.map((t,i)=>({t,a:-1.25+i*.5,y:1.95,r:1.35-i*.03,rz:i*.26,pop:4.04+i*.03}))));T.forEach((t,i)=>f.ev(t,'snd','block').ev(t,'shake',.06));
  f.shot(2.56,{at:[-.6,0,1.9],yaw:-58,r:5.4,h:.7,fov:52,to:{yaw:-34,at:[.6,0,1.9]}}).shot(3.36,{at:'A',yaw:8,r:2.7,h:-.35,ly:.05,fov:42,roll:-5,to:{r:1.9,roll:0,yaw:2}});
  f.ev(2.9,'orb','A',{life:1.05,r:.55,fwd:.2,y:.5}).ev(3.0,'snd','charge').ev(3.4,'snd','gain').ev(3.5,'cry','A').ev(3.82,'glint','A',1,{y:.5});
  f.shot(3.8,{at:[.4,0,1.95],yaw:-80,r:8.8,h:.9,fov:36,to:{r:8}});
  /* they are the bullet */
  f.act('A',3.98,'fly',900,{at:.3}).at('A',4.02,-2.6,0,1.5).at('A',4.22,1.55,0,1.5,'i').ev(4.0,'light').ev(4.0,'flash',.9,60).ev(4.02,'snd','thunder').ev(4.02,'world',{a:'col',b:'col',sp:4,cut:1}).trail('A',4.02,4.4,'col').ev(4.03,'fx',q=>hrBeam(q,4.62,{from:[-2.8,0,1.95],to:'A',ty:.5,fwd:0,w:t=>K(t,4.02,.7,4.25,.7,4.6,.03),over:.2}));
  f.shot(4.04,{at:[.2,0,1.9],yaw:-4,r:6.2,h:0,fov:52,roll:4,to:{at:[2.2,0,1.9],roll:-3}});
  f.ev(4.24,'hit',4,{r:'launched',ms:900}).at('V',4.3,2.55,0,1.5).at('V',4.62,5.6,0,.9,'l').at('V',4.85,6.3,0,0,'l').at('A',4.3,1.6,0,1.5).at('A',4.6,3.3,0,0,'o').at('A',4.8,3.7,0,0,'o').act('A',4.5,'slide',460).act('A',5.02,'stance',240).act('A',5.26,'cool',1000);hrSkid(f,'A',4.56,4.84);
  f.ev(4.6,'world',0).ev(4.26,'fx',q=>{for(let i=0;i<5;i++){const a=i/5*6.283;hrBolt(q,[2.5,0,2],[2.5+Math.cos(a)*2.8,Math.sin(a)*2.8,.1+i%2*3.5],.4,1.3)}});
  f.shot(4.32,{at:'V',yaw:-40,r:4,h:-.2,fov:56,roll:9,to:{r:3.4,roll:2}});hrFall(f,4.85,6.3);
  /* the bill arrives from above, a beat late */
  f.shot(4.92,{at:[4.9,0,1.8],yaw:-18,r:8.4,h:-.9,fov:52,to:{r:8.8}});f.ev(4.92,'dark',.3,'col').ev(5.36,'light').ev(5.0,'fx',q=>{for(let i=0;i<4;i++)hrBolt(q,[6.3+(i-1.5)*.5,(i-1.5)*.7,8],[6.3+(i-1.5)*.16,(i-1.5)*.2,0],.3+i*.05,1.9);SPK.put('bolt',stWorld(q,6.3,0,1.2),2.4*q.H,'Cyber',{len:1.4});fxRing({...stWorld(q,6.3,0,0),y:.1},6*q.H,hrPal(q)[0],{flat:1,life:.6})}).ev(5.0,'flash',.8,80).ev(5.0,'snd','boom').ev(5.0,'crater',[6.3,0,0],1.3);
  f.shot(5.46,{at:'A',yaw:44,r:2.5,h:-.35,ly:.15,fov:46,to:{r:3.1,yaw:34}});
  f.slow(3.84,4.0,.5).slow(4.24,4.32,.35);
});

/* EARTH, or GRASS. A tower under them, a staircase for you, and the hill comes home last */
function hrSlabs(q,t1,L,o={}){const gr=q.m.t[0]==='Grass',n=L.length,g=hrGeo('slab',()=>{const g=new THREE.BoxGeometry(1,1,1,2,4,2).toNonIndexed(),p=g.attributes.position,r=makeRng('slab'),M={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),d=M[k]=M[k]||[(r()-.5)*.2,(r()-.5)*.03,(r()-.5)*.2],top=p.getY(i)>.49;p.setXYZ(i,p.getX(i)*(top?1.05:.95)+d[0],p.getY(i)+(top?0:d[1]),p.getZ(i)*(top?1.05:.95)+d[2])}g.translate(0,-.5,0);g.computeVertexNormals();return g}),
  mt=hrSolid(gr?{s:[.24,.38,.2],m:[.44,.62,.3],h:[.68,.94,.42],e:[.85,1,.6],rim:.35}:{s:[.42,.27,.2],m:[.68,.48,.32],h:[.97,.79,.52],e:[1,.9,.66],rim:.35}),m=new THREE.InstancedMesh(g,mt,n),D=new THREE.Object3D(),r0=Math.atan2(q.u[0],q.u[1]);
  return hrAdd(q,t1,m,()=>{L.forEach((s,i)=>{const e=1-(1-clamp01((q.t-s.t)/(s.d||.16)))**3,ov=1+Math.sin(clamp01((q.t-s.t)/.3)*PI)*.06,dn=s.off?clamp01((q.t-s.off)/.35)**2:0,h=(s.y1?s.y1(q.t):s.y*e*ov)*(1-dn),p=stWorld(q,s.a,s.n||0,h);D.position.set(p.x,Math.max(-.02,p.y),p.z);D.rotation.set((s.rx||0)*e,r0+(s.ry||0),(s.rz||0)*e+dn*(i%2?.5:-.5));const H=Math.max(.02,s.H||h+.6);D.scale.set((s.w||1)*q.H,H*q.H,(s.w||1)*q.H);D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.instanceMatrix.needsUpdate=true;mt.uniforms.uD.value=o.end&&q.t>o.end?clamp01((q.t-o.end)/(t1-o.end)):0})}
function hrMoon(q,t1,o){const gr=q.m.t[0]==='Grass',m=new THREE.Mesh(hrRock(3),hrSolid(gr?{s:[.2,.36,.16],m:[.34,.56,.24],h:[.66,.94,.4],e:[.9,1,.5],k:1,rim:.5}:{s:[.38,.23,.18],m:[.58,.38,.26],h:[.95,.72,.46],e:[1,.72,.3],k:1,rim:.5}));return hrAdd(q,t1,m,(u,t)=>{const p=stWorld(q,...o.p(q.t));m.position.set(p.x,p.y,p.z);const r=o.r(q.t)*q.H;m.scale.setScalar(Math.max(.01,r));m.rotation.set(t*1.3,t*.7,t*.4);m.material.uniforms.uD.value=o.d?o.d(q.t):0;if(!isStill.matches&&Math.random()<.7){const a=Math.random()*6.283;arena.sol.add({x:p.x+Math.sin(a)*r,y:p.y,z:p.z+Math.cos(a)*r,vx:0,vz:0,vy:-1,g:9,life:.7,size:.12+Math.random()*.2,cell:gr?'leaf':'shard',col:gr?[.6,.9,.35]:[.7,.5,.34],spin:8})}})}
FILM('hrStoneStair',{d:7,tag:['super'],tier:2,t:['Earth','Grass'],hook:.75,name:''},f=>{
  hrOpen(f,.75,{v:2.2,yaw:-46,yaw2:66});
  /* two walls that clap */
  f.at('A',.75,0).at('A',1.6,0).at('V',.75,2.2).act('A',.76,'slam',460).ev(.94,'crater','A',.9).ev(.94,'light').act('V',.78,'stance',500);
  f.ev(1.0,'fx',q=>{const y=t=>K(t,1.0,0,1.14,2.1),z=t=>K(t,1.22,1,1.36,0);hrSlabs(q,2.1,[{t:1,a:2.2,n:-1.5,y1:y,H:2.6,w:1.5},{t:1,a:2.2,n:1.5,y1:y,H:2.6,w:1.5}].map(s=>{const n0=s.n;Object.defineProperty(s,'n',{get:()=>Math.sign(n0)*(.92+.75*z(q.t))});return s}),{end:1.62})}).ev(1.0,'snd','boom').ev(1.0,'shake',.3);
  f.act('V',1.16,'guard',260).ev(1.34,'hit',3,{r:'held',ms:300,w:2,snd:'smash'}).ev(1.36,'dust','V',1.2);
  f.shot(.75,{at:'A',yaw:-26,r:3,h:-.45,fov:48,to:{r:3.3,ly:-.15}}).shot(.99,{at:'V',yaw:64,r:4.4,h:.7,fov:50,to:{r:3.7,yaw:76}});
  /* the tower */
  const V=t=>K(t,1.62,0,1.95,3.2,2.3,3.35);f.ev(1.6,'fx',q=>hrSlabs(q,4.7,[{t:1.6,a:2.2,y1:t=>V(t)*(t>3.62?1:1),w:1.35,H:4.2}],{end:4.2})).ev(1.62,'hit',2,{r:'hurtB',ms:360}).ev(1.62,'crater','V',1.3).ev(1.62,'snd','boom');
  for(let i=0;i<=8;i++){const t=1.62+i*.085;f.at('V',t,2.2,0,V(t)+.02,'l')}f.act('V',2.0,'stance',1300);
  f.shot(1.56,{at:[2,0,1],yaw:18,r:5.6,h:-.7,fov:56,roll:-6,to:{ly:1.4,r:6.4,roll:3}});
  /* stairs, made one footfall ahead */
  const S=[[2.2,-.45,.45],[2.33,.05,.95],[2.46,.5,1.5],[2.59,.9,2.1],[2.72,1.25,2.75]].map(([t,a,y])=>({t:t-.12,a:a-.35,y,w:.85}));f.at('A',2.0,-1.3,0,0,'o').act('A',1.7,'run',1240).ev(2.05,'fx',q=>hrSlabs(q,4.9,S,{end:4.4}));
  S.forEach((s,i)=>{f.at('A',s.t+.12,s.a,0,s.y+.03,'l').at('A',s.t+.18,s.a+.2,0,s.y+.3,'l').ev(s.t+.02,'snd','thud').ev(s.t+.12,'fx',q=>hrMote(q,stWorld(q,s.a,0,s.y),5,{r:.4,v:1.6,up:2,g:7,s:.14}))});
  f.shot(2.06,{at:'A',yaw:-34,r:4,h:.1,ly:.3,fov:50,roll:-5,to:{yaw:-14,ly:.6}}).shot(2.5,{at:'A',yaw:-110,r:3.6,h:.7,ly:.4,fov:54,to:{r:3.2}});
  f.at('A',3.0,1.15,0,4.2,'o').at('A',3.16,1.35,0,3.6,'i').act('A',2.86,'fly',560,{at:.05}).ev(2.86,'snd','leap').trail('A',2.84,3.16,'col').ev(3.14,'hit',3,{r:'hurtH',ms:300,w:3}).ev(3.12,'arc','A',{r:1.3,tilt:.4});
  f.shot(2.86,{at:'V',yaw:24,r:3.4,h:-.7,ly:.2,fov:50,roll:8,to:{r:3.0}});
  /* a short argument on a very small roof */
  f.at('A',3.26,1.35,0,3.38).at('V',3.14,2.2,0,3.37).at('V',3.7,2.38,0,3.37).clash(3.34,'jab','parryR').hit(3.46,'hook',2,{v:'hurtH2'}).clash(3.58,'knee','shin',{w:'V'}).hit(3.78,'launch',3,{v:'launched',vms:700}).at('A',3.78,1.5,0,3.38);
  f.ev(3.18,'fx',q=>hrSlabs(q,4.9,[{t:3.18,a:1.3,y:3.35,d:.1,w:.95}],{end:4.4}));
  f.shot(3.2,{yaw:-18,r:3.0,h:.1,fov:46,to:{yaw:14,r:2.7}}).shot(3.74,{at:'V',yaw:-26,r:4.4,h:-1.2,fov:54,roll:-9,to:{r:5}});
  f.at('V',3.8,2.4,0,3.4).at('V',4.1,2.8,0,5.4,'o').at('V',4.5,2.9,0,5.3,'l').trail('V',3.8,4.05);
  /* and the hill */
  f.act('A',3.98,'sky',900,{keep:1}).at('A',4.1,1.5,0,3.38).ev(4.0,'dark',.3,'col').ev(4.0,'snd','drone').ev(4.02,'fx',q=>hrMoon(q,5.6,{r:t=>K(t,4.02,.2,4.45,2.0,5.6,2.1),p:t=>[K(t,4.0,2.9,5.6,3.3),0,t<4.6?K(t,4.0,8,4.6,8.4):8.4-6.9*clamp01((t-4.6)/.36)**2],d:t=>K(t,5.0,0,5.55,.98)}));
  f.shot(4.1,{at:'A',yaw:-150,r:3.4,h:-.7,ly:1.5,fov:62,to:{r:4,ly:2.1}});
  f.act('A',4.52,'slam',560).ev(4.62,'light').ev(4.62,'snd','jet').act('V',4.5,'limp',500).at('V',4.72,2.9,0,5.1).at('V',4.95,3.2,0,0,'i').ev(4.74,'hit',2,{r:'limp',ms:400});
  f.shot(4.6,{at:[2.4,0,3.4],yaw:-6,r:10,h:-1.6,fov:54,roll:5,to:{at:[2.4,0,2],roll:0}});
  f.ev(4.96,'hit',4,{r:'floored',ms:400}).ev(4.96,'crater',[3.2,0,0],2.2).ev(4.96,'snd','thunder').ev(4.97,'fx',q=>{const g=q.m.t[0]==='Grass';for(let i=0;i<34&&!isStill.matches;i++){const a=Math.random()*6.283,v=3+Math.random()*7,p=stWorld(q,3.2,0,.6);arena.sol.add({x:p.x,y:p.y,z:p.z,vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:4+Math.random()*7,g:12,life:1.2,size:.2+Math.random()*.4,cell:i%3&&g?'leaf':'shard',col:g?[.5+Math.random()*.3,.85,.3]:[.72,.52,.36],spin:9})}SPK.put('cloud',stWorld(q,3.2,0,2.4),2.8*q.H,q.m.t[0],{len:1.5,wait:.05})});
  hrFall(f,5.2,3.2,{k:.2});
  /* the stairs crumble; they step off the last one */
  f.at('A',4.8,1.5,0,3.38).at('A',5.0,1.2,0,3.6,'o').at('A',5.44,-.2,0,0,'i').act('A',5.02,'land',420).ev(5.44,'dust','A',1).ev(5.44,'snd','thud').act('A',5.5,'stance',420).act('A',5.94,'cool',1000);
  f.shot(5.3,{at:[1.4,0,.8],yaw:-24,r:6.4,h:-.2,fov:48,to:{r:6}}).shot(5.92,{at:'A',yaw:40,r:2.6,h:-.35,ly:.15,fov:46,to:{r:3.3,yaw:28}});
  f.slow(3.7,3.78,.4).slow(4.48,4.6,.6);
});
