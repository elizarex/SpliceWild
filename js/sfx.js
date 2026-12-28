/* Impacts, built from nothing: a click, a crack, a body, and something wet. Each is computed once, sample by sample, then crushed a little. */
const SFXB={};
const SFX=(()=>{
  const R=22050,mk=(k,d,f)=>{const n=Math.floor(R*d),b=AC.createBuffer(1,n,R),o=b.getChannelData(0),r=makeRng('sfx'+k);let pk=0;f(o,n,r);for(let i=0;i<n;i++){o[i]=Math.tanh(o[i]*1.7);pk=Math.max(pk,Math.abs(o[i]))}for(let i=0;i<n;i++){const e=Math.min(1,(n-i)/400);o[i]=Math.round(o[i]/pk*96)/96*e}return b};
  /* one pole filters, kept by hand */
  const noise=(o,n,r,at,len,v,lo,hi,dk)=>{let a=0,b=0;const L=1-Math.exp(-6.283*hi/R),H=1-Math.exp(-6.283*lo/R),s=Math.floor(at*R);for(let i=0;i<len*R&&s+i<n;i++){const x=r()*2-1;a+=(x-a)*L;b+=(a-b)*H;o[s+i]+=(a-b)*v*Math.exp(-i/R/dk)}};
  const body=(o,n,at,f0,f1,sw,v,dk)=>{let p=0;const s=Math.floor(at*R);for(let i=0;s+i<n;i++){const t=i/R;p+=6.283*(f1+(f0-f1)*Math.exp(-t/sw))/R;o[s+i]+=Math.sin(p)*v*Math.exp(-t/dk)}};
  const wet=(o,n,r,at,c,v)=>{for(let k=0;k<c;k++){const s=Math.floor((at+r()*.13)*R),f=240+r()*620,d=.012+r()*.03;let p=0;for(let i=0;i<d*4*R&&s+i<n;i++){const t=i/R;p+=6.283*(f+Math.sin(t*300)*f*.5+t*3400)/R;o[s+i]+=Math.sin(p)*v*Math.exp(-t/d)*(.5+r()*.5)}}};
  const bone=(o,n,r,at,c,v)=>{for(let k=0;k<c;k++){noise(o,n,r,at+k*.011+r()*.016,.03,v*(1-k/c*.5),1500,6500,.0045);body(o,n,at+k*.011,900+r()*900,380,.004,v*.35,.008)}};
  const D={
    hit:[.42,(o,n,r)=>{noise(o,n,r,0,.05,2.6,900,7000,.009);body(o,n,.002,210,58,.022,1.1,.085);noise(o,n,r,.008,.2,.8,120,900,.05);wet(o,n,r,.02,5,.16)}],
    hit2:[.5,(o,n,r)=>{noise(o,n,r,0,.05,3,1200,8000,.008);body(o,n,.002,180,46,.03,1.3,.11);bone(o,n,r,.012,3,.9);wet(o,n,r,.03,8,.2);noise(o,n,r,.02,.24,.7,90,700,.07)}],
    big:[.95,(o,n,r)=>{noise(o,n,r,0,.07,3.4,700,8000,.013);body(o,n,.0,150,33,.05,1.7,.26);bone(o,n,r,.02,7,1);wet(o,n,r,.05,14,.22);noise(o,n,r,.02,.7,.9,50,420,.2)}],
    boom:[1.5,(o,n,r)=>{body(o,n,0,120,24,.09,1.8,.5);noise(o,n,r,0,1.3,1.5,30,340,.36);noise(o,n,r,0,.1,1.6,500,5000,.02)}],
    thud:[.4,(o,n,r)=>{body(o,n,0,130,42,.03,1.4,.1);noise(o,n,r,0,.16,1,60,600,.04)}],
    block:[.6,(o,n,r)=>{noise(o,n,r,0,.03,2,2200,9000,.006);for(const f of[412,867,1391,2130,3277])body(o,n,.001,f*1.02,f,.01,.3,.16*(600/f+.35));body(o,n,0,190,70,.02,.8,.06)}],
    ko:[1.2,(o,n,r)=>{body(o,n,0,170,30,.07,1.7,.3);bone(o,n,r,.01,9,1);wet(o,n,r,.06,18,.24);noise(o,n,r,.36,.5,.8,60,500,.12);body(o,n,.36,90,36,.03,1.1,.14)}],
    miss:[.3,(o,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/n,h=.06+.4*Math.sin(t*3.14);a+=((r()*2-1)-a)*h;b+=(a-b)*.08;o[i]+=(a-b)*Math.sin(t*3.14)*1.4}}],
    dash:[.26,(o,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/n;a+=((r()*2-1)-a)*(.1+t*.5);b+=(a-b)*.1;o[i]+=(a-b)*t*(1-t)*5}}],
    snap:[.6,(o,n,r)=>{bone(o,n,r,0,5,1.3);noise(o,n,r,.05,.4,1.1,300,2400,.11);wet(o,n,r,.08,9,.2)}],
    lock:[.34,(o,n,r)=>{noise(o,n,r,0,.02,2,1800,8000,.004);body(o,n,.0,320,120,.01,1,.05);for(const f of[618,1239])body(o,n,.012,f,f,.01,.35,.09)}],
    tap:[.07,(o,n,r)=>{noise(o,n,r,0,.02,1.2,900,4200,.004);body(o,n,0,210,120,.006,.8,.014)}],
    blip:[.06,(o,n,r)=>{let p=0;const f=74+r()*20;for(let i=0;i<n;i++){p+=6.283*f/R;const t=i/n;o[i]+=(Math.sin(p)+.5*Math.sin(p*2.02)+.3*Math.sin(p*3.9+1))*Math.sin(t*3.14)*.6}}],
    alert:[.7,(o,n,r)=>{for(const f of[233,247,349,370])body(o,n,0,f*1.05,f,.03,.42,.24);noise(o,n,r,0,.1,1,400,3000,.02);body(o,n,0,80,40,.05,1,.2)}],
    fuse:[1.7,(o,n,r)=>{wet(o,n,r,.0,14,.26);wet(o,n,r,.4,18,.3);wet(o,n,r,.9,16,.3);bone(o,n,r,.3,6,.9);bone(o,n,r,.95,8,1);let p=0;for(let i=0;i<n;i++){const t=i/R;p+=6.283*(46+t*30+Math.sin(t*37)*6)/R;o[i]+=(Math.sin(p)+.4*Math.sin(p*3.01))*.5*Math.sin(Math.min(1,t/1.6)*3.14)}}],
    door:[.8,(o,n,r)=>{let p=0;for(let i=0;i<n;i++){const t=i/R,q=Math.max(0,Math.sin(Math.min(1,t/.55)*3.14));p+=6.283*(190+Math.sin(t*21)*60+t*120)/R;o[i]+=(((p/6.283)%1)-.5)*q*(r()<.7?.4:.05)}body(o,n,.6,110,48,.02,1.2,.07);noise(o,n,r,.6,.1,.9,100,1200,.02)}]};
  const V={hit:.34,hit2:.38,big:.5,boom:.5,thud:.32,block:.3,ko:.5,miss:.16,dash:.16,snap:.34,lock:.26,tap:.09,blip:.05,alert:.26,fuse:.4,door:.2},N={hit:4,hit2:4,blip:5,thud:2,big:2};
  return k=>{const d=D[k];if(!d)return false;const i=Math.floor(Math.random()*(N[k]||1)),id=k+i;if(!SFXB[id])SFXB[id]=mk(id,d[0],d[1]);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SFXB[id];s.playbackRate.value=.94+Math.random()*.12;g.gain.value=V[k];s.connect(g).connect(AC.destination);s.start();return true};
})();
