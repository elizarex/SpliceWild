/* Monster cries. No recordings: every cry is synthesized from the monster's genes, so children and fusions
   sound like the parts they are made of.
     torso and size  how deep the voice is           head   how many syllables, and their rhythm
     mouth           the vowel the throat makes      type   FM ratio, grit, noise and how hard it is crushed */
const VT={
  /*        ratio  index noise  bend  vibrato      hold bits  extra */
  Fire:  {r:1.41, i:4.6, z:.34, b:-.28, v:[0,0],     h:2, q:5, growl:38},
  Water: {r:2,    i:1.7, z:.03, b:.34,  v:[11,.13],  h:1, q:6, bubble:1},
  Grass: {r:3,    i:1.3, z:.1,  b:.22,  v:[7,.03],   h:2, q:6},
  Earth: {r:.5,   i:5.4, z:.26, b:-.2,  v:[0,0],     h:3, q:4, sub:.5, low:.72},
  Wind:  {r:1,    i:.9,  z:.55, b:.3,   v:[5,.05],   h:1, q:6, airy:1},
  Metal: {r:3.53, i:3.4, z:.04, b:-.06, v:[0,0],     h:2, q:5, ringy:1},
  Melee: {r:1,    i:6.2, z:.16, b:-.16, v:[0,0],     h:2, q:4, growl:55, sub:.25},
  Mental:{r:2.76, i:2.2, z:.02, b:.16,  v:[6.5,.09], h:1, q:7, glide:1},
  Cyber: {r:4,    i:5,   z:.08, b:0,    v:[0,0],     h:5, q:3, step:1},
  Magic: {r:5.07, i:1.7, z:.02, b:.4,   v:[8,.03],   h:1, q:7, ringy:1, high:1.18},
  Dark:  {r:.707, i:6.6, z:.2,  b:-.42, v:[3,.05],   h:4, q:4, sub:.6, low:.7, growl:24},
  Normie:{r:2,    i:2,   z:.05, b:.06,  v:[5,.02],   h:2, q:5}
};
const V_SIZE={anthro:1.05,biped:1.2,quad:1,snake:.92,worm:.8,blob:.86,bird:.5,bug:.46,floater:.68,brute:1.75,queen:1.32};
/* [syllables, seconds each, gap, contour: a rise, f fall, h hill, v valley] */
const V_HEAD={round:[2,.17,.05,'ha'],canine:[2,.15,.06,'ff'],feline:[1,.5,0,'v'],dragon:[2,.34,.03,'hf'],avian:[4,.075,.035,'afaf'],deer:[1,.46,0,'h'],frog:[2,.13,.07,'aa'],insect:[7,.038,.022,'aaaaaaf'],robot:[4,.085,.02,'afha'],maw:[1,.62,0,'f'],rodent:[5,.055,.028,'aafaf']};
Object.assign(V_HEAD,{shark:[1,.5,0,'v'],trunk:[1,.72,0,'a'],owl:[2,.26,.09,'hf'],skull:[5,.06,.05,'afaff'],croc:[1,.58,0,'f'],boar:[3,.11,.05,'fvf'],squid:[3,.16,.03,'vhv'],pumpkin:[2,.22,.05,'vf'],hammer:[2,.12,.12,'ff'],duck:[3,.1,.06,'fff'],moon:[1,.6,0,'h'],helm:[2,.18,.04,'ha']});
/* mouth shapes: two resonances, start and end */
const V_MOUTH={smile:[[420,2300],[340,2500]],fang:[[620,1150],[480,980]],cat:[[380,1900],[760,1150]],open:[[520,950],[840,1250]],grin:[[560,1800],[430,2050]]};
Object.assign(V_MOUTH,{tache:[[480,1300],[430,1200]],tongue:[[700,1500],[560,1350]],stitch:[[300,900],[290,850]],zig:[[640,2100],[520,1700]]});
const V_MOOD={
  call: {p:1,   t:1},
  hurt: {p:1.42,t:.75,one:1,bend:-.45,z:.16,i:1.25},
  faint:{p:1,   t:1.7,fall:.62,i:1.1,h:2},
  angry:{p:.84, t:1.12,z:.14,i:1.45,growl:1,h:1},
  love: {p:1.22,t:1.05,bend:.32,z:-.3,i:.45,soft:1,v:.05,max:2},
  ask:  {p:1.12,t:.8,bend:.4,i:.8,max:2},
  baby: {p:1.75,t:.62,i:.6,max:3},
  sleep:{p:.6,  t:2.1,one:1,i:.25,z:.1,soft:1}
};
function voiceOf(c){
  const k=n=>show(n,c.g[n]),types=typesOf(c),torso=k('torso'),head=k('head'),mouth=k('mouth'),body=Math.pow((c.g.bw[0]||1)*(c.g.bh[0]||1),.6);
  return{torso,head,mouth,types,body,seed:hashStr([torso,head,mouth,types.join(),Math.round(c.g.hue[0]/12),k('ear'),k('tail')].join('|'))};
}
/* the raw samples, between -1 and 1 */
function cryData(c,mood='call',sr=22050){
  const v=voiceOf(c),r=makeRng('cry'+v.seed),A=VT[v.types[0]]||VT.Normie,B=VT[v.types[1]]||A,mix=(a,b)=>(a??0)*.68+(b??0)*.32,M=V_MOOD[mood]||V_MOOD.call;
  const H=V_HEAD[v.head]||V_HEAD.round,low=(A.low||1)*(A.high||1),semis=r.range(-2.5,2.5);
  let f0=292/((V_SIZE[v.torso]||V_SIZE_NEW[v.torso]||1)*v.body)*low*Math.pow(2,semis/12)*M.p;f0=clamp(f0,70,1250);
  const ratio=A.r*(r.chance(.3)?r.pick([.5,1.5,2]):1),idx=mix(A.i,B.i)*(M.i||1),nz=clamp(mix(A.z,B.z)+(M.z||0),0,.8),bend=mix(A.b,B.b)+(M.bend||0),vib=[A.v[0]||6,A.v[1]+(M.v||0)];
  const hold=Math.max(1,Math.round(mix(A.h,B.h)+(M.h||0))),lev=Math.pow(2,Math.round(mix(A.q,B.q))),growl=A.growl||B.growl||(M.growl?46:0),F=V_MOUTH[v.mouth]||V_MOUTH.smile;
  let n=H[0]+(H[0]>2?r.int(-1,1):0);if(M.one)n=1;if(M.max)n=Math.min(n,M.max);n=Math.max(1,n);
  const syl=[];let len=0;for(let i=0;i<n;i++){const d=(M.one?Math.max(H[1],.2):H[1])*M.t*r.range(.85,1.18)*(i===n-1&&n>1?1.45:1);syl.push({at:len,d,p:Math.pow(2,r.range(-3.2,3.2)/12)*(M.fall?Math.pow(1-M.fall,i/Math.max(1,n)):1),shape:H[3][i%H[3].length],k:r.range(.7,1.2)});len+=d+H[2]*M.t}
  const tail=A.ringy?.16:.05,N=Math.ceil((len+tail)*sr),out=new Float32Array(N);
  /* two resonant filters, tuned to the mouth */
  let cp=0,mp=0,sp=0,fb=0,nv=0,np=0,lp=0,gp=0;const R1=band(),R2=band();
  function band(){let lo=0,bd=0;return(x,f,q)=>{const w=2*Math.sin(Math.PI*Math.min(f,sr*.2)/sr);lo+=w*bd;const hi=x-lo-q*bd;bd+=w*hi;return bd}}
  const noise=makeRng('nz'+v.seed),TAU=6.283185;
  for(const s of syl){
    const i0=Math.floor(s.at*sr),L=Math.floor(s.d*sr),T=Math.floor(tail*sr);
    for(let j=0;j<L+T&&i0+j<N;j++){
      const u=Math.min(1,j/L),t=(i0+j)/sr;
      let c1=s.shape==='a'?-.22+.44*u:s.shape==='f'?.24-.5*u:s.shape==='h'?.3*Math.sin(u*3.1416)-.08:.22-.34*Math.sin(u*3.1416);
      c1+=bend*(u-.35);if(M.fall)c1-=M.fall*u*1.3;if(A.step)c1=Math.round(c1*7)/7+((Math.floor(u*6)%3)*.16);
      const f=f0*s.p*Math.pow(2,c1)*(1+vib[1]*Math.sin(TAU*vib[0]*t))*(A.bubble?1+.22*Math.sin(TAU*23*t)*(1-u):1);
      const mouth=Math.sin(Math.min(1,u*1.06)*3.1416),env=Math.min(1,j/(sr*.006))*(j<L?(M.soft?.35+.65*mouth:Math.pow(1-u*.72,1.1)):.3*Math.pow(1-(j-L)/T,2));
      cp+=f/sr;mp+=f*ratio/sr;sp+=f*.5/sr;np+=f*(A.airy?9:6)/sr;gp+=growl/sr;
      if(np>=1){np-=Math.floor(np);nv=noise()*2-1}
      const mod=Math.sin(TAU*mp+fb*.5),car=Math.sin(TAU*cp+idx*s.k*(.22+.78*mouth)*mod);fb=car;
      let x=car*(1-nz*.7)+nv*nz*(A.airy?.5+.5*mouth:1.1)+(A.sub||0)*.5*(sp%1<.5?1:-1);
      if(growl)x*=1-.55*(gp%1<.5?1:0)*(.4+.6*u);
      lp+=(x-lp)*.62;x=lp;
      const m1=F[0][0]+(F[1][0]-F[0][0])*u,m2=F[0][1]+(F[1][1]-F[0][1])*u,k=1/Math.sqrt(Math.max(.6,v.body));
      x=x*.52+R1(x,m1*k,.32)*.62+R2(x,m2*k,.36)*.4;
      out[i0+j]+=x*env;
    }
  }
  /* crush: hold samples, then round them to a few levels */
  let held=0,mx=0,dc=0;for(let i=0;i<N;i++){dc+=(out[i]-dc)*.002;out[i]-=dc;mx=Math.max(mx,Math.abs(out[i]))}
  const g=1.35/(mx||1);for(let i=0;i<N;i++){if(i%hold===0)held=Math.round(Math.tanh(out[i]*g)*lev)/lev;out[i]=held*.86*Math.min(1,(N-i)/(sr*.012))}
  return out;
}
/* ---------- playing them ---------- */
const cryCache=new Map();let cryLast=0;
function cry(c,mood='call',o={}){
  if(!c||S&&S.mute)return;const now=performance.now();if(o.far&&now-cryLast<260)return;cryLast=now;
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const key=voiceOf(c).seed+mood;let b=cryCache.get(key);
    if(!b){const d=cryData(c,mood);b=AC.createBuffer(1,d.length,22050);b.getChannelData(0).set(d);cryCache.set(key,b);if(cryCache.size>70)cryCache.delete(cryCache.keys().next().value)}
    const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=.97+Math.random()*.06;g.gain.value=.2*(o.vol??1);s.connect(g);
    if(o.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(o.pan,-.8,.8);g.connect(p).connect(AC.destination)}else g.connect(AC.destination);s.start();
  }catch(e){}
}
/* quieter and to one side when it comes from across the field */
function cryAt(c,mood,x,y){const dx=x-P.fx,d=Math.hypot(dx,y-P.fy);if(d<13)cry(c,mood,{far:1,vol:clamp(1.05-d/13,.12,.9)*.8,pan:dx/9})}
