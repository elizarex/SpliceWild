/* Impacts, built from nothing: a click, a crack, a body, and something wet. Each is computed once, sample by sample, then crushed a little. */
const SFXB={};
const SFX=(()=>{
  const R=22050,mk=(k,d,f)=>{const n=Math.floor(R*d),b=AC.createBuffer(1,n,R),o=b.getChannelData(0),r=makeRng('sfx'+k);let pk=0;f(o,n,r);for(let i=0;i<n;i++){o[i]=Math.tanh(o[i]*1.7);pk=Math.max(pk,Math.abs(o[i]))}for(let i=0;i<n;i++){const e=Math.min(1,(n-i)/400);o[i]=Math.round(o[i]/pk*96)/96*e}return b};
  /* one pole filters, kept by hand */
  const noise=(o,n,r,at,len,v,lo,hi,dk)=>{let a=0,b=0;const L=1-Math.exp(-6.283*hi/R),H=1-Math.exp(-6.283*lo/R),s=Math.floor(at*R);for(let i=0;i<len*R&&s+i<n;i++){const x=r()*2-1;a+=(x-a)*L;b+=(a-b)*H;o[s+i]+=(a-b)*v*Math.exp(-i/R/dk)}};
  const body=(o,n,at,f0,f1,sw,v,dk)=>{let p=0;const s=Math.floor(at*R);for(let i=0;s+i<n;i++){const t=i/R;p+=6.283*(f1+(f0-f1)*Math.exp(-t/sw))/R;o[s+i]+=Math.sin(p)*v*Math.exp(-t/dk)}};
  const wet=(o,n,r,at,c,v)=>{for(let k=0;k<c;k++){const s=Math.floor((at+r()*.13)*R),f=240+r()*620,d=.012+r()*.03;let p=0;for(let i=0;i<d*4*R&&s+i<n;i++){const t=i/R;p+=6.283*(f+Math.sin(t*300)*f*.5+t*3400)/R;o[s+i]+=Math.sin(p)*v*Math.exp(-t/d)*(.5+r()*.5)}}};
  const bone=(o,n,r,at,c,v)=>{for(let k=0;k<c;k++){noise(o,n,r,at+k*.011+r()*.016,.03,v*(1-k/c*.5),1500,6500,.0045);body(o,n,at+k*.011,900+r()*900,380,.004,v*.35,.008)}};
  /* a mouth: three resonances that slide from one vowel to the next. q(x,u) filters one sample */
  const mouth=(A,Z)=>{const y=[[0,0],[0,0],[0,0]];return(x,u)=>{let s=0;for(let k=0;k<3;k++){const f=A[k]+(Z[k]-A[k])*u,m=Math.exp(-3.1416*(70+k*50)/R),v=2*m*Math.cos(6.283*f/R)*y[k][0]-m*m*y[k][1]+x*(1-m);y[k][1]=y[k][0];y[k][0]=v;s+=v*[1,.7,.35][k]}return s}};
  const D={
    /* several mouths, no throat: air shaped into vowels that never become a word */
    whisper:[2.4,(o,n,r)=>{const VW=[[700,1150,2600],[320,2200,3000],[480,900,2500],[350,750,2400],[560,1800,2600]];for(let w=0;w<3;w++){let at=w*.13+r()*.1;while(at<2){const d=.1+r()*.17,s=Math.floor(at*R),N=d*R,M=mouth(VW[r()*5|0],VW[r()*5|0]),hs=r()<.4,g=(.7+r()*.5)*(1-w*.22);let l=0;for(let i=0;i<N&&s+i<n;i++){const u=i/N,x=r()*2-1,e=Math.sin(u*3.14)*g;l=x-l*.55;o[s+i]+=(M(x,u)*3.2+(hs&&u<.35?l*.28:0)+x*.03)*e*Math.min(1,(2.4-at)*1.2)}at+=d+(r()<.25?.16:.02)}}let q=0;for(let i=0;i<n;i++){const x=o[i];o[i]=(x-q*.93)*2.4;q=x}}],
    /* one, two, then the whole limb the wrong way */
    joint:[.95,(o,n,r)=>{bone(o,n,r,0,2,.7);bone(o,n,r,.15,3,.9);bone(o,n,r,.27,2,.8);let p=0;for(let i=0;i<.3*R;i++){const t=i/R;p+=(26+t*190)/R;if(p>=1){p-=1;const s=i+(.1*R|0);for(let k=0;k<60;k++)o[s+k]+=(r()*2-1)*.35*Math.exp(-k/14)}}bone(o,n,r,.43,9,1.5);body(o,n,.43,170,60,.02,1.1,.07);wet(o,n,r,.47,7,.16)}],
    /* fibres letting go one after another, faster and faster */
    rip:[.85,(o,n,r)=>{let e=0,a=0,b=0,c=1;for(let i=0;i<n;i++){const u=i/n,x=r()*2-1;c-=(60+u*u*900)/R;if(c<=0){c=.5+r();e=.5+r()*.7}e*=.9955;const h=.18+u*.5;a+=(x-a)*h;b+=(a-b)*.1;o[i]+=(a-b)*(e*1.5+.16)*Math.min(1,u*14)*(u>.86?(1-u)/.14:1)}noise(o,n,r,.7,.12,1.8,200,2500,.03);body(o,n,.7,150,55,.02,.8,.06);wet(o,n,r,.68,6,.16)}],
    /* a body turning into light: the hum it had goes out, and specks of it climb away */
    fade:[3.6,(o,n,r)=>{const SC=[293.7,370,440,493.9,587.3,740,880,987.8,1174.7,1480,1760];for(const f of[146.8,220])for(let i=0;i<n;i++){const t=i/R;o[i]+=Math.sin(6.283*f*t)*.2*Math.min(1,t*6)*Math.exp(-t*1.5)}for(let k=0;k<34;k++){const at=.05+k/34*2.5+r()*.12,f=SC[Math.min(10,(k/34*8+r()*3)|0)]*(1+(r()-.5)*.004),s=Math.floor(at*R),g=.24*(1-k/44);for(let i=0;s+i<n&&i<R*1.1;i++){const t=i/R;o[s+i]+=(Math.sin(6.283*f*(t+t*t*.012))+.25*Math.sin(6.283*f*3*t)*Math.exp(-t*12))*g*Math.min(1,t*50)*Math.exp(-t*4.2)}}let a=0,b=0;for(let i=0;i<n;i++){const u=i/n;a+=((r()*2-1)-a)*(.1+u*.5);b+=(a-b)*.22;o[i]+=(a-b)*.13*Math.sin(Math.pow(u,.7)*3.14)}for(let i=0;i<n;i++)o[i]*=Math.min(1,(n-i)/R/.7)}],
    /* two breaths that catch, then the voice gets out, then one more breath */
    sob:[2.5,(o,n,r)=>{const br=(at,d,v,A,Z)=>{const M=mouth(A,Z),s=at*R|0,N=d*R;for(let i=0;i<N&&s+i<n;i++){const u=i/N;o[s+i]+=M(r()*2-1,u)*v*Math.pow(Math.sin(u*3.14),.7)}},vo=(at,d,f0,f1,v)=>{const M=mouth([620,1250,2700],[430,1000,2500]),s=at*R|0,N=d*R;let p=0,j=0;for(let i=0;i<N&&s+i<n;i++){const u=i/N,t=i/R;if(i%90===0)j=(r()-.5)*.03;p+=(f0+(f1-f0)*Math.pow(u,.7))*(1+.022*Math.sin(t*38)+j)/R;if(p>=1)p-=1;const g=p<.45?Math.sin(p/.45*3.14):-.3*(1-p);o[s+i]+=M(g+(r()-.5)*.35,u)*v*Math.min(1,u*9)*Math.pow(1-u,.8)*(.75+.25*Math.sin(t*31))}};
      br(0,.15,2.2,[500,1700,2900],[600,1900,3000]);br(.22,.13,2.5,[500,1700,2900],[650,2000,3100]);vo(.42,.2,410,370,2.6);vo(.68,.75,430,250,3.2);br(1.5,.13,1.9,[500,1700,2900],[600,1900,3000]);vo(1.72,.55,330,215,1.9)}],
    /* the first four notes of the lullaby, very small */
    chime:[2.4,(o,n)=>{[739.99,659.26,987.77,880].forEach((f,k)=>{const s=Math.floor([0,.17,.34,.62][k]*R);for(let i=0;s+i<n;i++){const t=i/R;o[s+i]+=(Math.sin(6.2832*f*t+.5*Math.exp(-t*14)*Math.sin(6.2832*f*7*t))+.3*Math.sin(6.2832*f*4*t)*Math.exp(-t*11))*.34*Math.min(1,t*400)*Math.exp(-t*(k===3?2.4:3.6))}})}],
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
    birds:[3.4,(o,n,r)=>{for(let k=0;k<13;k++){const at=r()*2.9,f=2300+r()*1900,c=1+Math.floor(r()*4);for(let j=0;j<c;j++){let p=0;const s=Math.floor((at+j*.09)*R),L=.06*R;for(let i=0;i<L&&s+i<n;i++){const u=i/L;p+=6.283*(f+Math.sin(u*3.14)*900-u*500)/R;o[s+i]+=Math.sin(p)*Math.sin(u*3.14)*(.2+(k%3)*.15)}}}}],
    heart:[.5,(o,n,r)=>{body(o,n,0,86,38,.03,1.2,.07);body(o,n,.19,72,34,.03,.8,.07);noise(o,n,r,0,.1,.3,40,240,.03)}],
    stab:[1.3,(o,n,r)=>{for(const f of[622,659,932,988,1397,1480]){let p=0;const w=5+r()*3;for(let i=0;i<n;i++){const t=i/R;p+=6.283*f*(1+Math.sin(t*w*6.28)*.006-t*.05)/R;o[i]+=(((p/6.283)%1)*2-1)*.2*Math.min(1,t*300)*Math.exp(-t/.26)}}noise(o,n,r,0,.08,1.4,900,8000,.015);body(o,n,0,110,34,.06,1.5,.3)}],
    drone:[6,(o,n,r)=>{let a=0;for(let i=0;i<n;i++){const t=i/R,e=Math.min(1,t/2)*Math.min(1,(6-t)/2);a+=((r()*2-1)-a)*.02;o[i]+=(Math.sin(6.283*41*t)+.6*Math.sin(6.283*43.6*t)+.4*Math.sin(6.283*61.5*t+Math.sin(t*2)*2)+a*3)*.4*e}}],
    growl:[2,(o,n,r)=>{let p=0,a=0,b=0,c=0,d=0;for(let i=0;i<n;i++){const t=i/R,f=38+Math.sin(t*9)*5+r()*9;p+=f/R;if(p>=1)p-=1;const x=(1-p*2)*(.6+.4*r()),e=Math.sin(Math.min(1,t/2)*3.14);const w=6.283*(380+Math.sin(t*3)*130)/R;a+=w*(x-a-.25*b);b+=w*a;c+=.14*(x-c);o[i]+=(b*1.2+c*.6)*e}}],
    /* air first, then the throat, then the bottom of the stomach */
    burp:[2.3,(o,n,r)=>{let ph=0,j=1,g=1;const Y=[[0,0],[0,0],[0,0]];for(let i=0;i<n;i++){const t=i/R,u=t/2.3,f=(u<.12?64+u*420:114-(u-.12)*78)*j;ph+=f/R;let x=0;if(ph>=1){ph-=1;j=.8+r()*.42;g=.55+r()*.6;if(u>.7&&r()<.35)g=.1}x=(ph<.32?Math.sin(ph/.32*3.14):-.25*(1-ph))*g+(r()-.5)*.26;
      const e=Math.min(1,t/.035)*(u>.72?Math.pow((1-u)/.28,1.3):1)*(1+.3*Math.sin(t*46)),F=[[330+Math.sin(Math.min(1,u*1.7)*3.14)*430,70,1],[860+Math.sin(Math.min(1,u*1.5)*3.14)*420,110,.75],[2300,240,.24]];let s=0;for(let k=0;k<3;k++){const[q,w,v]=F[k],m=Math.exp(-3.1416*w/R),y=2*m*Math.cos(6.283*q/R)*Y[k][0]-m*m*Y[k][1]+x*(1-m);Y[k][1]=Y[k][0];Y[k][0]=y;s+=y*v}o[i]+=s*e*3+Math.sin(ph*6.283)*.35*e}wet(o,n,r,1.75,5,.12);
      for(let i=n-1,D=Math.floor(.11*R);i>=D;i--)o[i]+=o[i-D]*.22}],
    door:[.8,(o,n,r)=>{let p=0;for(let i=0;i<n;i++){const t=i/R,q=Math.max(0,Math.sin(Math.min(1,t/.55)*3.14));p+=6.283*(190+Math.sin(t*21)*60+t*120)/R;o[i]+=(((p/6.283)%1)-.5)*q*(r()<.7?.4:.05)}body(o,n,.6,110,48,.02,1.2,.07);noise(o,n,r,.6,.1,.9,100,1200,.02)}]};
  const V={whisper:.17,joint:.36,rip:.17,fade:.24,sob:.18,chime:.2,hit:.34,hit2:.38,big:.5,boom:.5,thud:.32,block:.3,ko:.5,miss:.16,dash:.16,snap:.34,lock:.26,tap:.09,blip:.05,alert:.26,fuse:.4,door:.3,heart:.42,birds:.12,stab:.3,drone:.3,growl:.32,burp:.85},N={hit:4,hit2:4,blip:5,thud:2,big:2};
  const play=k=>{const d=D[k];if(!d)return false;const i=Math.floor(Math.random()*(N[k]||1)),id=k+i;if(!SFXB[id])SFXB[id]=mk(id,d[0],d[1]);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SFXB[id];s.playbackRate.value=k==='chime'||k==='fade'?1:.94+Math.random()*.12;g.gain.value=V[k];s.connect(g).connect(AC.destination);s.start();return true};
  play.make=k=>mk(k+0,D[k][0],D[k][1]);play.V=V;return play;
})();
