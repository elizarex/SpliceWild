/* Hit sparks. Each one is a single card whose picture is worked out in the shader: white-hot stars that crack into flying needles,
   parry rings, blasts that burn out through holes, torn crescents, lightning off the floor, columns of flame.
   Time runs in 30ths of a second and holds, like drawn frames. Flying grit is real particles from the Glow pool. */
const SPK_FINE={value:1};   /* how fine the sparks are cut: 1 is the old chunky look, see picSet */
const SPK=(()=>{
  const KIND={star:0,ring:1,blast:2,slash:3,bolt:4,flare:5,splash:6,pillar:7,cloud:8,crown:9,puff:10,beam:11,comet:12,orb:13,tornado:14},LEN={star:.3,ring:.36,blast:.5,slash:.22,bolt:.34,flare:.62,splash:.38,pillar:.72,cloud:1.05,crown:.6,puff:.42,beam:.5,comet:.5,orb:.6,tornado:1.1},pool=[],G=new THREE.PlaneGeometry(2,2);
  const VSH='varying vec2 q;uniform float uR;uniform vec2 uS;uniform float uM,uB;void main(){q=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);float s=sin(uR),k=cos(uR);float z=min(1.,uM*-c.z/(projectionMatrix[1][1]*uS.y));vec2 p=position.xy*uS*z;c.y-=uB*(1.-z)*uS.y;c.xy+=vec2(p.x*k-p.y*s,p.x*s+p.y*k);gl_Position=projectionMatrix*c;}';
  const FSH=`precision highp float;varying vec2 q;uniform float t,sd,big,cl;uniform int kd;uniform float uF,uA,uT;uniform vec3 cA,cB,cC;
  float h1(float n){return fract(sin(n*127.1+sd*3.7)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+sd)*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
  float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
  /* four flat steps from white heat to the last ember, the way a sprite is painted */
  vec4 heat(float h){return h>.78?vec4(1.,1.,.97,1.):h>.56?vec4(mix(cA,vec3(1.),.35),1.):h>.34?vec4(cA,1.):h>.16?vec4(cB,1.):h>.0?vec4(cC,1.):vec4(0.);}
  /* needles: every wedge of the circle holds at most one, with its own length, width and head start */
  float needles(float r,float a,float n,float lay,float i0,float o0){float w=6.28318/n,k=floor(a/w),f=(fract(a/w)-.5-(h1(k+lay*31.)-.5)*.5)*w*r,l=h1(k*1.7+lay*13.),a0=i0*(.7+.5*l),b0=o0*(.45+.62*l);if(l<.2||r<a0||r>b0)return 0.;float u=(r-a0)/(b0-a0),wd=cl*.42*(1.-u)*step(.42,h1(k*3.1+lay))+(.014+.034*h1(k*2.3+lay))*(1.+big*.4)*(t<.2?2.3:1.)*(1.-u)*smoothstep(0.,.18,u+.05*(1.-step(.02,i0)))*(1.-t*.55);return max(0.,1.-abs(f)/max(wd,.0008));}
  vec4 look(vec2 p){float r=length(p),a=atan(p.y,p.x)+3.14159;vec4 c=vec4(0.);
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
  if(kd==7){vec2 o=p+vec2(0.,.94);float w=t<.12?.05:t<.7?.36*smoothstep(.1,.24,t)*(1.+.07*sin(t*90.)):.36*(1.-smoothstep(.7,.98,t))+.012,e=abs(o.x)/w,rg=(ns(vec2(o.y*7.-t*26.,sign(o.x)*3.+sd))-.5)*.5;
    if(o.y>0.&&e<1.+rg){float hol=fb(vec2(o.x*7.,o.y*3.2-t*13.)+sd),mid=smoothstep(.24,.4,t)*(1.-smoothstep(.62,.72,t));c=e>.86+rg?vec4(cC,1.):e>.66+rg?vec4(cB,1.):e>.5+rg*.5?vec4(cA,1.):vec4(1.);if(mid>0.&&e<.8&&o.y>.42&&hol>.62-mid*.12)c=hol>.68?vec4(cC,1.):vec4(cB,1.);}
    float dm=length(vec2(o.x/(w*1.35),o.y/.42));if(dm<1.&&t>.12)c=dm>.86?vec4(cA,1.):vec4(1.);
    float a2=atan(o.y,o.x),rr=length(o),k2=floor(a2*7.),ln=(.34+.6*h1(k2+floor(t*18.)))*smoothstep(.1,.22,t)*(1.-smoothstep(.66,.95,t));if(o.y>0.&&a2<1.1+0.||a2>2.04){if(o.y>0.&&rr<ln&&abs(fract(a2*7.)-.5)<.42*(1.-rr/ln))c=rr<ln*.6?vec4(1.):vec4(cA,1.);}}
  if(kd==8){vec2 o=p+vec2(0.,.86);float g=1.-pow(1.-min(1.,t*2.2),2.5),b=smoothstep(.45,1.,t),top=.35+1.0*g;vec2 k0=(o-vec2(0.,top))/vec2(.3+.42*g,.2+.3*g);float roll=fb(vec2(o.x*5.,o.y*5.-t*3.)+sd),cap=1.-length(k0+vec2(0.,.12*cos(k0.x*3.)))+(roll-.5)*.5;
    float st=1.-abs(o.x)/(.11+.07*(1.-g)+.1*smoothstep(.35,0.,o.y))+(roll-.5)*.5;if(o.y>top||o.y<0.)st=-1.;vec2 gr=(o-vec2(0.,.07))/vec2(.2+.8*g,.11+.03*sin(o.x*14.));float gn=1.-length(gr)+(roll-.5)*.45;if(o.y<-.02)gn=-1.;
    float m=max(cap,max(st*.75,gn*.7));if(t<.1)m=length(o-vec2(0.,.4))<.52?2.:-1.;if(m>0.&&roll>b*1.02-.1)c=heat(m*.75+.62-t*.95+(k0.y>0.?.1:-.1)+(roll-.5)*.3);}
  if(kd==9){vec2 o=p+vec2(0.,.8);float h=sin(min(1.,t*1.35)*3.14159),n=ns(vec2(o.x*9.+sd,t*5.));float pl=.11*(1.-o.y/(1.25*h+.01))+.02;if(o.y>0.&&o.y<1.25*h&&abs(o.x)<pl+(n-.5)*.05)c=abs(o.x)<pl*.45?vec4(1.):vec4(cA,1.);
    float ax=abs(o.x),ed=.16+.82*min(1.,t*2.),sh=h*(.16+.5*exp(-pow((ax-ed*.7)/.2,2.))+.3*exp(-pow(ax/.16,2.)))*(.72+.6*ns(vec2(o.x*8.,sd)))*smoothstep(ed,ed-.12,ax);if(ax<ed&&o.y>0.&&o.y<sh){float m=o.y/max(sh,.01);c=m>.84?vec4(1.):n>.6?vec4(1.):m>.45?vec4(cA,1.):vec4(cB,1.);}
    vec2 e=o;e.y*=3.6;float er=length(e),rw=.25+t*.8;if(abs(er-rw)<.07*(1.-t))c=vec4(1.);if(abs(er-rw*.66)<.05*(1.-t))c=vec4(cA,1.);
    for(int i=0;i<12;i++){float f=float(i),vx=(h1(f)-.5)*2.1,vy=1.1+1.5*h1(f+20.);vec2 dp=vec2(vx*t*1.2,vy*t*1.7-3.1*t*t);if(length(o-dp)<.055*(1.-t*.6)&&dp.y>0.)c=h1(f+5.)>.5?vec4(1.):vec4(cA,1.);}}
  if(kd==10){for(int i=0;i<13;i++){float f=float(i),g=6.283*h1(f+1.),d=.62*sqrt(h1(f+30.))*(1.-pow(1.-min(1.,t*2.4),3.))*(1.+t*.35),z=(.3+.17*h1(f+60.))*(t<.25?.5+t*2.:1.)*(1.-smoothstep(.25+.3*h1(f+9.),1.,t));vec2 s=p-vec2(cos(g),sin(g))*d;float l=length(s);if(l<z){float sd2=dot(s,vec2(-.6,.8))/z;c=sd2>.12?vec4(1.):sd2>-.4?vec4(mix(cA,vec3(1.),.5),1.):vec4(cA,1.);}}float n=needles(r,a,15.,4.,.3+t,.62+.38*min(1.,t*3.));if(n>0.&&t<.4)c=vec4(1.);}
  if(kd==11){float e=smoothstep(.34,1.,t),w=.5*(1.-e*.9),x=p.x,hd=uA-.98,sw=smoothstep(-uA,-uA+.9,x),y=abs(p.y)/max(.05,w*(.35+.65*sw)),st=ns(vec2(x*.9-uT*13.,p.y*9.+sd));
    if(x<hd+.2)c=y<.46+.2*(st-.5)?vec4(1.):y<.72+.3*(st-.5)?vec4(cA,1.):y<1.+.24*(st-.5)?vec4(cB,1.):y<1.16+.5*(st-.5)?vec4(cC,1.):c;
    float rb=length(vec2((x-hd)/.92,p.y/(.94*(1.-e*.7))));if(rb<1.){float n=fb(vec2(atan(p.y,x-hd)*1.5,rb*4.-uT*9.)+sd);c=rb<.52?vec4(1.):rb<.7+(n-.5)*.3?vec4(mix(cA,vec3(1.),.45),1.):rb<.88?vec4(cA,1.):vec4(cB,1.);}
    for(int i=0;i<3;i++){float xi=-uA+mod(float(i)*uA*.67+uT*7.,uA*2.),er=length(vec2((x-xi)/.2,p.y/(.62+.3*float(i)*.4)));if(abs(er-1.)<.16&&x<hd-.3&&e<.5)c=x<xi?vec4(cA,1.):vec4(1.);}
    vec2 mz=vec2(x+uA-.25,p.y);float ma=atan(mz.y,mz.x)+3.14159,mr=length(mz),nn=needles(mr,ma,13.,2.+floor(uT*20.),.05,.95);if(nn>0.)c=nn>.4?vec4(1.):vec4(cA,1.);if(mr<.3)c=vec4(1.);}
  if(kd==12){float hx=uA-.95,x=p.x-hx,rr=length(vec2(x,p.y)/.8),tl=clamp(-x/(uA*2.-1.1),0.,1.),wd=.8*pow(1.-tl,.8),n=fb(vec2(p.x*2.2+uT*12.,p.y*4.)+sd);float m=-1.;if(x<=0.)m=1.-abs(p.y)/max(.02,wd)-tl*.75+(n-.5)*1.1;m=max(m,1.-rr+(n-.5)*.3);if(m>0.&&(x<0.||rr<1.))c=heat(m*1.15+.08);if(length(vec2(x+.08,p.y))<.42)c=vec4(1.);}
  if(kd==13){float R=.8+.03*sin(uT*30.),sw=a*1.5+r*3.-uT*4.;if(r<R){float n=fb(vec2(cos(sw),sin(sw))*r*3.4+sd+uT*.7),lim=r/R;c=lim>.92?vec4(cB,1.):n>.6?vec4(1.):n>.5?vec4(mix(cA,vec3(1.),.4),1.):lim>.62+.3*n?vec4(cB,1.):vec4(cA,1.);float cr=abs(n-.44);if(cr<.018)c=vec4(cC,1.);if(r<.2)c=vec4(1.);}
    float n=needles(r,a,16.,floor(uT*14.),R*.96,1.);if(n>0.)c=n>.4?vec4(1.):vec4(cA,1.);}
  if(kd==14){vec2 o=p+vec2(0.,.95);float g=smoothstep(0.,.2,t),H=1.85*g,u=o.y/max(H,.01);float bend=.13*sin(o.y*3.4+uT*9.),w=(.07+.62*pow(clamp(u,0.,1.),1.25))*(.9+.1*sin(o.y*17.-uT*20.)),e=(o.x-bend*u)/w;
    if(u>0.&&u<1.&&abs(e)<1.+.16*(ns(vec2(o.y*9.,uT*14.))-.5)){float bd=fract(u*7.+e*.42-uT*3.6+.25*ns(vec2(e*2.,u*5.)));c=bd<.2?vec4(1.):bd<.45?vec4(mix(cA,vec3(1.),.35),1.):bd<.75?vec4(cA,1.):vec4(cB,1.);if(abs(e)>.84)c=vec4(cB,1.);if(u>.9&&abs(e)<.72)c=bd<.5?vec4(cC,1.):vec4(cB,1.);}
    for(int i=0;i<9;i++){float f=float(i),an=uT*(7.+h1(f)*5.)+f*2.,hh=H*h1(f+3.),ww=.2+.72*hh/1.85;vec2 dp=vec2(cos(an)*ww+.1*sin(hh*3.+uT*9.),hh);if(max(abs(o.x-dp.x),abs(o.y-dp.y))<.045&&g>.5)c=sin(an)>0.?vec4(cC,1.):vec4(1.);}}
  return c;}
  /* the picture is cut into squares. They flash like a chessboard, then half of them let go, then the other half, drifting out as they shrink */
  uniform float uCq;
  void main(){float fall=smoothstep(.34,1.,t),dr=1.+fall*fall*.42;if(kd==11||kd==12)dr=1.;vec2 p=q*vec2(uA,1.)/dr,g=p/(cl*uCq),id=floor(g),f=abs(fract(g)-.5);float par=mod(id.x+id.y,2.),jit=h2(id*.37+3.)*.16;
  float keep=par<.5?1.-smoothstep(.34+jit,.74+jit,t):1.-smoothstep(.56+jit,.98,t);if(max(f.x,f.y)>.5*mix(.0,1.02,pow(keep,.6)))discard;
  vec4 c=look((id+.5)*cl*uCq);if(c.a<.5)discard;float fl=mod(floor(t*uF)+par,2.);
  if(t<.16)c.rgb=fl<.5?vec3(1.):cA;else c.rgb=par<.5?mix(c.rgb,vec3(1.),fl<.5?.3:.12):c.rgb*(fl<.5?.8:.92);gl_FragColor=vec4(c.rgb,1.);}`;
  let root=null;
  const get=()=>{for(const s of pool)if(!s.on)return s;if(pool.length>=22){pool.sort((a,b)=>b.t/b.d-a.t/a.d);return pool[0]}const m=new THREE.ShaderMaterial({vertexShader:VSH,fragmentShader:FSH,depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,uniforms:{uCq:SPK_FINE,t:{value:0},sd:{value:0},big:{value:0},cl:{value:.08},uF:{value:10},uA:{value:1},uT:{value:0},kd:{value:0},uR:{value:0},uM:{value:.5},uB:{value:0},uS:{value:new THREE.Vector2(1,1)},cA:{value:new THREE.Vector3()},cB:{value:new THREE.Vector3()},cC:{value:new THREE.Vector3()}}}),o=new THREE.Mesh(G,m);o.frustumCulled=false;o.renderOrder=8;const s={o,u:m.uniforms};pool.push(s);return s};
  /* colours: full, deep, and the last of it */
  const PAL={Fire:[[1,.76,.2],[1,.34,.05],[.5,.06,.02]],Water:[[.45,.72,1],[.16,.34,.95],[.06,.1,.5]],Grass:[[.5,1,.35],[.12,.66,.16],[.02,.3,.1]],Earth:[[.96,.76,.44],[.66,.4,.18],[.3,.16,.08]],Wind:[[.72,1,.92],[.3,.76,.74],[.1,.4,.46]],Metal:[[.8,.88,1],[.42,.52,.74],[.18,.22,.36]],Melee:[[1,.84,.32],[1,.45,.12],[.55,.12,.06]],Mental:[[1,.6,.92],[.86,.22,.7],[.4,.05,.36]],Cyber:[[.5,.95,1],[.1,.56,1],[.04,.2,.56]],Magic:[[.8,.66,1],[.5,.26,1],[.2,.06,.5]],Dark:[[.72,.3,.95],[.36,.06,.5],[.1,.01,.16]],Normie:[[.62,.78,1],[.24,.42,1],[.1,.16,.5]],gold:[[1,.88,.4],[.96,.62,.14],[.5,.28,.05]],smoke:[[.93,.92,.88],[.72,.7,.7],[.4,.4,.44]],ice:[[.6,.96,1],[.3,.66,1],[.1,.3,.6]]};
  const MAIN={Fire:'blast',Water:'splash',Grass:'star',Earth:'blast',Wind:'slash',Metal:'star',Melee:'star',Mental:'splash',Cyber:'bolt',Magic:'star',Dark:'blast',Normie:'star'};
  /* one card */
  function put(kind,at,size,pal,o={}){if(!root)return null;const s=get(),P=PAL[pal]||PAL.Normie;s.on=true;s.t=-(o.wait||0);s.d=LEN[kind]*(o.len||1);s.o.visible=false;s.o.position.set(at.x,at.y,at.z);if(s.o.parent!==root)root.add(s.o);const u=s.u;u.kd.value=KIND[kind];u.sd.value=Math.random()*50;u.big.value=o.big?1:0;u.cl.value=clamp(.062/size,.028,.075);u.uF.value=s.d*22;u.uA.value=1;u.uB.value=['bolt','flare','pillar','cloud','crown','tornado'].includes(kind)?1:0;s.id=null;u.uR.value=o.rot??(kind==='star'||kind==='ring'||kind==='blast'?Math.random()*6.28:0);u.uM.value=kind==='pillar'||kind==='tornado'?1.05:kind==='cloud'?.78:kind==='flare'||kind==='crown'?.62:kind==='puff'?.34:kind==='ring'?.6:o.big?.5:.42;u.uS.value.set(size*(o.flip?-1:1),size*(o.tall||1));u.cA.value.set(...P[0]);u.cB.value.set(...P[1]);u.cC.value.set(...P[2]);return s}
  /* a card that stays for as long as somebody keeps asking for it: beams, comets, the ball in a monster's hands */
  const _a=new THREE.Vector3(),_b=new THREE.Vector3();
  function hold(id,kind,a,z,w,pal,t=.3){
    if(!root||!SPK.cam)return;let s=pool.find(q=>q.on&&q.id===id);if(!s){s=put(kind,a,w,pal);if(!s)return;s.id=id;s.t=0;s.d=9}s.live=2;const u=s.u,C=SPK.cam;u.kd.value=KIND[kind];s.held=t;u.uT.value+=0;
    if(!z){s.o.position.set(a.x,a.y,a.z);u.uS.value.set(w,w);u.uA.value=1;u.uM.value=.42;return}
    _a.set(a.x,a.y,a.z).applyMatrix4(C.matrixWorldInverse);_b.set(z.x,z.y,z.z).applyMatrix4(C.matrixWorldInverse);const za=Math.max(.5,-_a.z),zb=Math.max(.5,-_b.z),D=Math.min(za,zb);w=Math.min(w,D*.13);const ax=_a.x/za*D,ay=_a.y/za*D,bx=_b.x/zb*D,by=_b.y/zb*D,l=Math.max(w*2,Math.hypot(bx-ax,by-ay)+w*.9);
    u.uR.value=Math.atan2(by-ay,bx-ax);u.uS.value.set(l/2,w);u.uA.value=l/2/w;u.uM.value=9;u.cl.value=clamp(.07/w,.05,.12);_a.set((ax+bx)/2,(ay+by)/2,-D).applyMatrix4(C.matrixWorld);s.o.position.copy(_a);
  }
  /* chips: little squares of chessboard that tumble away */
  const chipMat=new THREE.ShaderMaterial({vertexShader:'attribute vec3 color;varying vec2 v;varying vec3 vC;void main(){v=uv;vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec2 v;varying vec3 vC;uniform float uT;void main(){vec2 c=fract(v*vec2(512.,320.)/'+FXS.toFixed(1)+')*2.;float k=mod(floor(c.x)+floor(c.y)+floor(uT*20.),2.);gl_FragColor=vec4(k<.5?vC:mix(vC*.32,vec3(1.),step(.92,fract(uT*3.))*.0),1.);}',uniforms:{uT:{value:0}},depthTest:true,depthWrite:false,transparent:true,side:THREE.DoubleSide}),chip=new Glow(420,chipMat);chip.mesh.renderOrder=9;
  function chips(at,n,pal,v=1){if(isStill.matches)n=Math.min(n,4);const P=PAL[pal]||PAL.Normie;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(2.2+Math.random()*4.4)*v,l=.32+Math.random()*.42,z=.09+Math.random()*.13;chip.add({x:at.x,y:at.y,z:at.z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8+1.8,vz:Math.cos(a*1.7)*s*.5,g:12,life:l,size:z,grow:-z/l*.75,spin:(Math.random()-.5)*26,rot:a,cell:'glow',col:[P[0],P[0],P[1],WHITE][i%4]})}}
  /* grit: thrown out hard, stopped by the air, then dropped */
  function grit(at,n,pal,v=1){if(isStill.matches)n=Math.min(n,4);const P=PAL[pal]||PAL.Normie;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(2.6+Math.random()*4.6)*v;arena.glow.add({x:at.x,y:at.y,z:at.z,vx:Math.cos(a)*s,vy:Math.sin(a)*s+.9,vz:Math.cos(a*1.7)*s*.5,g:11,life:.22+Math.random()*.32,size:.07+Math.random()*.1,grow:-.16,cell:'orb',col:i%3?P[0]:WHITE})}}
  function hit(at,type,k=1,o={}){
    const kind=o.sword?'slash':MAIN[type]||'star',big=k>.75,sz=.62+k*.72,low={x:at.x,y:Math.max(.02,at.y-.15),z:at.z};
    put('star',at,sz*(kind==='star'?1.12:.86),type,{big});
    if(o.sword){put('slash',at,sz*1.25,type,{rot:o.rot??Math.random()*6.28,tall:.92});}
    else if(kind==='bolt')put('bolt',{x:at.x,y:at.y+sz*.3,z:at.z},sz*1.3,type);
    else if(kind!=='star')put(kind,at,sz*(kind==='blast'?1.05:1.1),type,{wait:.034,rot:kind==='slash'?Math.random()*6.28:undefined});
    if(big){put('ring',at,sz*1.2,type==='Normie'||type==='Melee'?'gold':type,{wait:.05});
      const huge=k>=1.25,base=(h,o2)=>({x:low.x,y:h,z:low.z});
      if(type==='Fire'||type==='Earth')huge?put('cloud',base(sz*1.0),sz*1.15,type,{wait:.1}):type==='Fire'&&put('flare',base(sz*.95),sz*1.05,type,{wait:.09});
      else if(type==='Water')put('crown',base(sz*.95),sz*1.2,type,{wait:.06});
      else if(['Magic','Dark','Mental','Cyber','Electric','Mutant'].includes(type))put('pillar',base(sz*1.35),sz*1.45,type,{wait:.07});
      else put('puff',{x:at.x,y:at.y-.1,z:at.z},sz*.72,type==='Normie'||type==='Melee'?'smoke':type,{wait:.12,len:.8})}
    chips(at,Math.round(4+k*13),type,.7+k*.45);grit(at,Math.round(3+k*5),type,.7+k*.5);
  }
  /* the great moves: what the sky does when one of them lands */
  function finale(look,at,type,k=1){const y=Math.max(.3,at.y),low=h=>({x:at.x,y:h,z:at.z});
    if(look==='cloud')put('cloud',low(1.9),2.3,type,{len:1.35});if(look==='crown')put('crown',low(1.35),1.9,type,{len:1.35});if(look==='pillar'){put('pillar',low(2),2.2,type,{len:1.4});put('ring',at,1.7,type,{wait:.2})}if(look==='tornado')put('tornado',low(1.55),1.75,type,{len:1.2});
    if(look==='bolt')for(let i=0;i<3;i++)put('bolt',{x:at.x+(i-1)*.5,y:1.1,z:at.z},1.5,type,{wait:i*.08,len:1.5});if(look==='beam'||look==='comet'||look==='orb'){put('blast',at,1.5,type,{wait:.05,len:1.2});put('ring',at,1.9,type,{wait:.12});put('puff',at,1,'smoke',{wait:.3})}
    chips(at,26,type,1.35)}
  const guard=(at,perfect)=>{put('ring',at,perfect?1.9:1.25,perfect?'ice':'gold',{big:perfect});put('star',at,perfect?1.15:.7,perfect?'ice':'gold');chips(at,perfect?16:7,perfect?'ice':'gold',1.1);grit(at,perfect?6:3,perfect?'ice':'gold',1.1)};
  return{put,finale,hold,cam:null,grit,chips,chip,hit,guard,PAL,MAIN,pool,
    attach(s){root=s;chip.list.length=0;s.add(chip.mesh);for(const p of pool)if(p.o.parent!==s){p.on=false;if(p.o.parent)p.o.parent.remove(p.o)}},
    tick(dt,C){chipMat.uniforms.uT.value+=dt;if(C){SPK.cam=C;chip.update(dt,C)};for(const s of pool){if(!s.on)continue;s.u.uT.value=(s.u.uT.value+dt)%40;if(s.id){if(--s.live<0){s.on=false;s.id=null;s.o.visible=false}else{s.o.visible=true;s.u.t.value=s.held}continue}s.t+=dt;if(s.t>=s.d){s.on=false;s.o.visible=false;continue}if(s.t<0)continue;s.o.visible=true;s.u.t.value=Math.min(.999,(Math.floor(s.t*30)+.35)/30/s.d)}}};
})();
