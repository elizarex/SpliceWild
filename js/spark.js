/* Hit sparks. Each one is a single card whose picture is worked out in the shader: white-hot stars that crack into flying needles,
   parry rings, blasts that burn out through holes, torn crescents, lightning off the floor, columns of flame.
   Time runs in 30ths of a second and holds, like drawn frames. Flying grit is real particles from the Glow pool. */
const SPK=(()=>{
  const KIND={star:0,ring:1,blast:2,slash:3,bolt:4,flare:5,splash:6},LEN={star:.3,ring:.36,blast:.5,slash:.22,bolt:.34,flare:.62,splash:.38},pool=[],G=new THREE.PlaneGeometry(2,2);
  const VSH='varying vec2 q;uniform float uR;uniform vec2 uS;void main(){q=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);float s=sin(uR),k=cos(uR);vec2 p=position.xy*uS;c.xy+=vec2(p.x*k-p.y*s,p.x*s+p.y*k);gl_Position=projectionMatrix*c;}';
  const FSH=`precision highp float;varying vec2 q;uniform float t,sd,big;uniform int kd;uniform vec3 cA,cB,cC;
  float h1(float n){return fract(sin(n*127.1+sd*3.7)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+sd)*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
  float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
  /* four flat steps from white heat to the last ember, the way a sprite is painted */
  vec4 heat(float h){return h>.78?vec4(1.,1.,.97,1.):h>.56?vec4(mix(cA,vec3(1.),.35),1.):h>.34?vec4(cA,1.):h>.16?vec4(cB,1.):h>.0?vec4(cC,1.):vec4(0.);}
  /* needles: every wedge of the circle holds at most one, with its own length, width and head start */
  float needles(float r,float a,float n,float lay,float i0,float o0){float w=6.28318/n,k=floor(a/w),f=(fract(a/w)-.5-(h1(k+lay*31.)-.5)*.5)*w*r,l=h1(k*1.7+lay*13.),a0=i0*(.7+.5*l),b0=o0*(.45+.62*l);if(l<.2||r<a0||r>b0)return 0.;float u=(r-a0)/(b0-a0),wd=(.014+.034*h1(k*2.3+lay))*(1.+big*.4)*(t<.2?2.3:1.)*(1.-u)*smoothstep(0.,.18,u+.05*(1.-step(.02,i0)))*(1.-t*.55);return max(0.,1.-abs(f)/max(wd,.0008));}
  void main(){vec2 p=q;float r=length(p),a=atan(p.y,p.x)+3.14159;vec4 c=vec4(0.);
  if(kd==0){float o=t<.2?.9:1.-pow(1.-min(1.,t*2.6),3.),in_=smoothstep(.14,.95,t)*.86;float n=max(needles(r,a,26.,1.,in_,.35+o*.65),max(needles(r,a,17.,2.,in_*.8,.5+o*.5),needles(r,a,41.,3.,in_*1.05,.25+o*.5)));
    float core=t<.12?.17+.06*big:t<.26?.44:.46*(1.-smoothstep(.26,.55,t));float edge=core*(1.+.22*(ns(vec2(a*4.,2.))-.5));
    if(n>0.)c=n>.55&&t<.6?vec4(1.):n>.2?vec4(cA,1.):vec4(cB,1.);
    if(r<edge){float hair=needles(max(r,.03),a,34.,5.,.12,.62);if(t<.12)c=vec4(1.);else if(t<.26)c=hair>.1&&r>.12?vec4(cA,1.):vec4(1.,1.,1.,1.);else{float g=ns(p*9.+sd);c=g>.18+smoothstep(.26,.5,t)*.8?vec4(mix(cA,cB,smoothstep(.3,.55,t)),1.):c;}}
    else if(t<.26&&t>.12&&r<edge+.04)c=vec4(cA,1.);}
  if(kd==1){float R=.3+.62*(1.-pow(1.-t,3.)),th=mix(.13,.012,smoothstep(0.,.5,t)),br=ns(vec2(a*2.2,sd)),d=abs(r-R);float gone=smoothstep(.25,1.,t);if(d<th&&br>gone)c=d<th*.45?vec4(1.):vec4(cA,1.);
    float n=needles(r,a,22.,1.,R*.96,R+.38*(1.-t));if(n>0.&&br>gone*.8)c=n>.5?vec4(1.):vec4(cA,1.);if(t<.17&&r<.34)c=vec4(1.);
    for(int i=0;i<5;i++){float f=float(i),g=6.283*h1(f+4.);vec2 s=p-vec2(cos(g),sin(g))*R*(.82+.3*h1(f+9.));float z=(.05+.11*h1(f+2.))*(1.-abs(t*2.-.5-h1(f)*.8));if(z>0.&&abs(s.x)*abs(s.y)<z*z*.035&&max(abs(s.x),abs(s.y))<z)c=vec4(1.);}}
  if(kd==2){float g=1.-pow(1.-min(1.,t*2.1),3.),lob=.8+.16*cos(a*4.+sd)+.1*(ns(vec2(a*3.,sd))-.5),R=(.3+.66*g)*lob;float sw=a*1.2-r*3.2-t*1.6;vec2 z=vec2(cos(sw),sin(sw))*r*4.6;float n=fb(z+p*2.+sd);
    float b=smoothstep(.12,.95,t);if(r<R&&n>b*.92-.04){float m=(n-b*.92)*1.5+(1.-r/R)*.34+.62*(1.-smoothstep(0.,.38,t));c=heat(m);}
    float n2=needles(r,a,20.,1.,R*.95,R+.3*(1.-t));if(t<.35&&n2>.1)c=vec4(cA,1.);}
  if(kd==3){float s=smoothstep(0.,.3,t),d2=length(p-vec2(-.3-.05*(1.-t),0.));float in2=1.0;float sweep=step(a-.2,6.6*min(1.,t*5.)+.4);if(r<.96&&d2>in2-.0+smoothstep(.2,1.,t)*.36*(.5+fb(p*7.+sd))&&sweep>0.&&p.x>-.4){float m=(d2-in2)*1.4+.5-t*.7+(fb(p*8.)-.5)*.35;c=heat(max(.02,m));}}
  if(kd==4){float st=floor(t*9.),f=0.;for(int i=0;i<9;i++){float k=float(i),b=(k+.5)/9.*3.14159+(h1(k+st*7.)-.5)*.3,L=(.45+.55*h1(k*3.+st))*(1.-t*.25);vec2 o=p+vec2(0.,.86),dir=vec2(cos(b),sin(b));float u=dot(o,dir),v=dot(o,vec2(-dir.y,dir.x));v+=(ns(vec2(u*9.,k+st*5.))-.5)*.3*smoothstep(0.,.25,u)+(ns(vec2(u*27.,k))-.5)*.08;L*=1.75;if(u>0.&&u<L&&h1(k*5.+st)>t*1.05-.1){float w=.032*(1.-u/L)+.006;f=max(f,1.-abs(v)/w);}}
    if(f>0.)c=f>.45?vec4(1.):vec4(cA,1.);vec2 e=p+vec2(0.,.86);e.y*=2.6;float er=length(e);if(t<.35&&er<.34*(1.-t))c=vec4(1.);if(abs(er-t*1.1)<.035*(1.-t)&&e.y>-.2)c=vec4(cA,1.);}
  if(kd==5){vec2 o=p+vec2(0.,.9);float up=1.-pow(1.-min(1.,t*3.4),3.),H=(1.25+.5*ns(vec2(o.x*5.+sd,t*6.)))*up,w=(.62-.18*o.y)*(.75+.25*up);float n=fb(vec2(o.x*5.,o.y*2.6-t*9.)+sd);float b=smoothstep(.4,1.,t);
    if(o.y>0.&&o.y<H&&abs(o.x)<w){float m=(1.-abs(o.x)/w)*.75+(1.-o.y/max(H,.01))*.55-.35+(n-.5)*.95-b*1.15;c=heat(m);}vec2 e=o;e.y*=3.4;float er=length(e);if(abs(er-(.35+t*.62))<.05*(1.-t)&&ns(vec2(a*3.,sd))>b)c=vec4(mix(cA,vec3(1.),.5),1.);}
  if(kd==6){float R=.26+.6*(1.-pow(1.-min(1.,t*1.7),3.)),hole=smoothstep(.12,.8,t)*R*1.02;float k=floor(a*5.4),spk=.09*abs(fract(a*5.4)-.5)*2.*(.5+h1(k))+.2*(.5-abs(fract(a*2.7+.3)-.5))*h1(floor(a*2.7+.3));float rr=R+spk*(1.-t*.4);if(r<rr&&r>hole){float m=(r-hole)/max(.001,rr-hole),n=ns(vec2(a*14.,r*3.-t*4.));c=t<.12?vec4(1.):n>.62?vec4(1.):m>.82?vec4(1.):n>.36?vec4(cA,1.):vec4(cB,1.);if(ns(vec2(a*4.,sd))<smoothstep(.45,1.,t))c=vec4(0.);}
    float n=needles(r,a,24.,2.,.1+t*.85,.5+.5*min(1.,t*2.2));if(n>.2)c=vec4(mix(cA,vec3(1.),.6),1.);}
  if(c.a<.5)discard;gl_FragColor=vec4(c.rgb,1.);}`;
  let root=null;
  const get=()=>{for(const s of pool)if(!s.on)return s;if(pool.length>=22){pool.sort((a,b)=>b.t/b.d-a.t/a.d);return pool[0]}const m=new THREE.ShaderMaterial({vertexShader:VSH,fragmentShader:FSH,depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,uniforms:{t:{value:0},sd:{value:0},big:{value:0},kd:{value:0},uR:{value:0},uS:{value:new THREE.Vector2(1,1)},cA:{value:new THREE.Vector3()},cB:{value:new THREE.Vector3()},cC:{value:new THREE.Vector3()}}}),o=new THREE.Mesh(G,m);o.frustumCulled=false;o.renderOrder=8;const s={o,u:m.uniforms};pool.push(s);return s};
  /* colours: full, deep, and the last of it */
  const PAL={Fire:[[1,.76,.2],[1,.34,.05],[.5,.06,.02]],Water:[[.45,.72,1],[.16,.34,.95],[.06,.1,.5]],Grass:[[.5,1,.35],[.12,.66,.16],[.02,.3,.1]],Earth:[[.96,.76,.44],[.66,.4,.18],[.3,.16,.08]],Wind:[[.72,1,.92],[.3,.76,.74],[.1,.4,.46]],Metal:[[.8,.88,1],[.42,.52,.74],[.18,.22,.36]],Melee:[[1,.84,.32],[1,.45,.12],[.55,.12,.06]],Mental:[[1,.6,.92],[.86,.22,.7],[.4,.05,.36]],Cyber:[[.5,.95,1],[.1,.56,1],[.04,.2,.56]],Magic:[[.8,.66,1],[.5,.26,1],[.2,.06,.5]],Dark:[[.72,.3,.95],[.36,.06,.5],[.1,.01,.16]],Normie:[[.62,.78,1],[.24,.42,1],[.1,.16,.5]],gold:[[1,.88,.4],[.96,.62,.14],[.5,.28,.05]],ice:[[.6,.96,1],[.3,.66,1],[.1,.3,.6]]};
  const MAIN={Fire:'blast',Water:'splash',Grass:'star',Earth:'blast',Wind:'slash',Metal:'star',Melee:'star',Mental:'splash',Cyber:'bolt',Magic:'star',Dark:'blast',Normie:'star'};
  /* one card */
  function put(kind,at,size,pal,o={}){if(!root)return null;const s=get(),P=PAL[pal]||PAL.Normie;s.on=true;s.t=-(o.wait||0);s.d=LEN[kind]*(o.len||1);s.o.visible=false;s.o.position.set(at.x,at.y,at.z);if(s.o.parent!==root)root.add(s.o);const u=s.u;u.kd.value=KIND[kind];u.sd.value=Math.random()*50;u.big.value=o.big?1:0;u.uR.value=o.rot??(kind==='star'||kind==='ring'||kind==='blast'?Math.random()*6.28:0);u.uS.value.set(size*(o.flip?-1:1),size*(o.tall||1));u.cA.value.set(...P[0]);u.cB.value.set(...P[1]);u.cC.value.set(...P[2]);return s}
  /* grit: thrown out hard, stopped by the air, then dropped */
  function grit(at,n,pal,v=1){if(isStill.matches)n=Math.min(n,4);const P=PAL[pal]||PAL.Normie;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(2.6+Math.random()*4.6)*v;arena.glow.add({x:at.x,y:at.y,z:at.z,vx:Math.cos(a)*s,vy:Math.sin(a)*s+.9,vz:Math.cos(a*1.7)*s*.5,g:11,life:.22+Math.random()*.32,size:.07+Math.random()*.1,grow:-.16,cell:'orb',col:i%3?P[0]:WHITE})}}
  function hit(at,type,k=1,o={}){
    const kind=o.sword?'slash':MAIN[type]||'star',big=k>.75,sz=.62+k*.72,low={x:at.x,y:Math.max(.02,at.y-.15),z:at.z};
    put('star',at,sz*(kind==='star'?1.12:.86),type,{big});
    if(o.sword){put('slash',at,sz*1.25,type,{rot:o.rot??Math.random()*6.28,tall:.92});}
    else if(kind==='bolt')put('bolt',{x:at.x,y:at.y+sz*.3,z:at.z},sz*1.3,type);
    else if(kind!=='star')put(kind,at,sz*(kind==='blast'?1.05:1.1),type,{wait:.034,rot:kind==='slash'?Math.random()*6.28:undefined});
    if(big){put('ring',at,sz*1.2,type==='Normie'||type==='Melee'?'gold':type,{wait:.05});if(type==='Fire'||type==='Dark'||type==='Magic')put('flare',{x:low.x,y:sz*.95,z:low.z},sz*1.05,type,{wait:.09})}
    grit(at,Math.round(5+k*13),type,.7+k*.5);
  }
  const guard=(at,perfect)=>{put('ring',at,perfect?1.9:1.25,perfect?'ice':'gold',{big:perfect});put('star',at,perfect?1.15:.7,perfect?'ice':'gold');grit(at,perfect?14:7,perfect?'ice':'gold',1.1)};
  return{put,grit,hit,guard,PAL,pool,
    attach(s){root=s;for(const p of pool)if(p.o.parent!==s){p.on=false;if(p.o.parent)p.o.parent.remove(p.o)}},
    tick(dt){for(const s of pool){if(!s.on)continue;s.t+=dt;if(s.t>=s.d){s.on=false;s.o.visible=false;continue}if(s.t<0)continue;s.o.visible=true;s.u.t.value=Math.min(.999,(Math.floor(s.t*30)+.35)/30/s.d)}}};
})();
