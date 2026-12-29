/* What each place sounds like when nobody is talking. Two beds of filtered noise and low tones that cross over when you walk
   from one country into the next, and short calls on top, by day and by night. No files, only numbers. It sits well under the music. */
const BI_BED={   /* noise layers: [kind, filter, freq, q, day, night, wobble rate, wobble depth]   tones: ['tone', wave, freq, day, night, rate, depth] */
  meadow:[['pink','lowpass',620,.4,.05,.03,.09,.5],['white','highpass',5200,.5,.006,.012,.17,.6]],
  marsh:[['brown','lowpass',420,.6,.09,.1,.07,.4],['white','bandpass',3100,1.4,.008,.016,.31,.7]],
  badlands:[['pink','bandpass',480,1.1,.05,.055,.06,.8],['white','bandpass',6600,3,.007,.001,.9,.5],['tone','sine',98,.012,.016,.05,.5]],
  storm:[['pink','lowpass',900,.5,.09,.1,.11,.5],['white','highpass',2600,.4,.024,.028,.23,.4],['brown','lowpass',150,.7,.12,.14,.05,.6]],
  gloom:[['brown','lowpass',240,.8,.09,.11,.04,.5],['tone','sine',73.4,.018,.024,.06,.6],['tone','sine',77.8,.009,.02,.045,.8]],
  frost:[['pink','bandpass',760,2.4,.045,.055,.08,.85],['white','bandpass',2900,4,.01,.014,.13,.9]],
  amber:[['pink','bandpass',1500,.7,.034,.02,.12,.8],['white','bandpass',4200,1.2,.014,.007,.37,.9]],
  reef:[['pink','lowpass',760,.4,.11,.12,.11,.85],['white','highpass',2400,.5,.02,.018,.11,.95]],
  canopy:[['pink','lowpass',520,.4,.05,.05,.08,.4],['white','bandpass',5100,2.6,.014,.024,1.7,.35],['white','bandpass',7300,4,.006,.016,2.6,.5]],
  glass:[['white','bandpass',2300,9,.012,.014,.07,.9],['tone','sine',523.3,.005,.007,.09,.9],['tone','sine',784.9,.0035,.005,.06,.95],['pink','lowpass',500,.4,.03,.026,.1,.6]],
  bone:[['pink','bandpass',330,3.2,.08,.08,.09,.85],['white','bandpass',1900,1,.014,.012,.21,.9],['tone','triangle',146.8,.008,.012,.07,.95]],
  ember:[['brown','lowpass',190,.8,.16,.18,.09,.5],['pink','bandpass',900,.8,.02,.024,.33,.7],['tone','sine',55,.022,.026,.11,.7]]};
const biAu={n:null,out:null,bed:null,b:'',old:[],vol:-1,next:0,t:0,noise:{},under:null};
const biVol=()=>S&&!S.mute?({off:0,low:.45,normal:1})[S.music||'normal']??1:0;
function biNoise(k){const N=biAu.noise;if(N[k])return N[k];const n=Math.floor(AC.sampleRate*3.1),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let a=0,p=[0,0,0],q=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(k==='white')q=w*.6;else if(k==='brown'){a=(a+.02*w)/1.02;q=a*3.4}else{p[0]=.997*p[0]+w*.029;p[1]=.985*p[1]+w*.032;p[2]=.95*p[2]+w*.048;q=(p[0]+p[1]+p[2]+w*.05)*1.5}d[i]=q}for(let i=0,m=2400;i<m;i++){const u=i/m;d[i]=d[i]*u+d[n-m+i]*(1-u)}return N[k]=b}
function biBedOpen(b){
  const g=AC.createGain(),L=[],stop=[];g.gain.value=0;g.connect(biAu.out);
  for(const q of BI_BED[b]){const v=AC.createGain(),w=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain();let s,day,ngt,rate,dep;v.gain.value=0;
    if(q[0]==='tone'){s=AC.createOscillator();s.type=q[1];s.frequency.value=q[2];[,,,day,ngt,rate,dep]=q;s.connect(w)}
    else{s=AC.createBufferSource();s.buffer=biNoise(q[0]);s.loop=true;s.loopEnd=3.1-2400/AC.sampleRate;const f=AC.createBiquadFilter();f.type=q[1];f.frequency.value=q[2];f.Q.value=q[3];[,,,,day,ngt,rate,dep]=q;s.connect(f);f.connect(w)}
    w.gain.value=1-dep*.5;lf.frequency.value=rate;lg.gain.value=dep*.5;lf.connect(lg);lg.connect(w.gain);w.connect(v);v.connect(g);s.start();lf.start(AC.currentTime+Math.random());stop.push(s,lf);L.push([v,day,ngt])}
  return{b,g,L,stop,k:-1}}
const biBedShut=(B,f=1.6)=>{B.g.gain.setTargetAtTime(0,AC.currentTime,f/3);setTimeout(()=>{for(const s of B.stop)try{s.stop()}catch(e){}B.g.disconnect()},f*1000+400)};
/* one short sound: from, to, how long, how loud. o: wave, attack, filter, how many, how far apart, vibrato */
function biBeep(f,to,d,v,o={}){
  const t0=AC.currentTime+.02+(o.at||0),n=o.n||1,p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();if(p.pan)p.pan.value=o.pan??(Math.random()*1.5-.75);let e=p;if(o.lp){e=AC.createBiquadFilter();e.type='lowpass';e.frequency.value=o.lp;e.connect(p)}p.connect(biAu.out);let last=null;
  for(let i=0;i<n;i++){const t=t0+i*(o.gap||d*1.3),s=AC.createOscillator(),g=AC.createGain(),k=o.step?Math.pow(o.step,i):1;s.type=o.w||'sine';s.frequency.setValueAtTime(f*k,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,to*k),t+d);if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=f*(o.vd||.03);l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(e);s.start(t);s.stop(t+d+.02);last=s}
  if(last)last.onended=()=>p.disconnect()}
function biPuff(f,q,d,v,o={}){const t=AC.currentTime+.02+(o.at||0),s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain();s.buffer=biNoise('white');l.type='bandpass';l.Q.value=q;l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(o.to||f,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.02));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l);l.connect(g);g.connect(biAu.out);s.start(t,Math.random()*2);s.stop(t+d+.05);s.onended=()=>g.disconnect()}
const biR=(a,b)=>a+Math.random()*(b-a);
/* [day or night (0 day, 1 night, 2 both), seconds between, the sound] */
const BI_CALLS={
  meadow:[[0,5,()=>{const f=biR(2400,3400);biBeep(f,f*1.25,.09,.035,{n:2+Math.floor(biR(0,4)),gap:.13})}],[0,11,()=>{biBeep(1240,1230,.2,.03);biBeep(990,980,.34,.03,{at:.26})}],[0,17,()=>biBeep(170,150,1.3,.02,{w:'sawtooth',lp:600,vib:24,a:.4})],[1,1.6,()=>biBeep(4300,4300,.05,.014,{n:4,gap:.07})],[1,15,()=>{biBeep(430,410,.4,.035,{vib:5});biBeep(410,380,.8,.035,{at:.6,vib:9,vd:.02})}]],
  marsh:[[2,3,()=>biBeep(biR(95,150),biR(70,90),.28,.06,{w:'sawtooth',lp:560,vib:34,vd:.2})],[1,1.5,()=>biBeep(biR(700,1100),biR(1100,1500),.09,.03,{w:'triangle',n:2+Math.floor(biR(0,3)),gap:.16})],[2,5,()=>biBeep(biR(260,420),biR(700,900),.12,.045,{n:3,gap:.1,step:1.16})],[0,14,()=>biBeep(620,300,.5,.03,{w:'triangle'})]],
  badlands:[[0,4,()=>biPuff(6200,8,1.7,.03,{a:.5})],[0,15,()=>biBeep(1500,880,1.1,.03,{vib:7,vd:.02,a:.1})],[2,12,()=>biBeep(210,150,.5,.03,{w:'sawtooth',lp:700,n:2,gap:.7})],[1,14,()=>{biBeep(330,560,.5,.03,{a:.15});biBeep(560,430,1.6,.034,{at:.45,vib:5,a:.05})}]],
  storm:[[2,9,()=>{biPuff(140,.7,2.6,.34,{to:60,a:.2})}],[2,6,()=>biPuff(3400,2,.1,.05)],[2,8,()=>biBeep(118,121,1.7,.02,{w:'sawtooth',lp:900,a:.5})],[2,13,()=>biBeep(180,130,.9,.03,{w:'triangle',a:.3,vib:3})]],
  gloom:[[2,6,()=>biBeep(biR(500,620),biR(300,360),1.5,.028,{a:.5,vib:4})],[2,8,()=>{for(let i=0;i<4;i++)biPuff(420,3,.09,.12,{at:i*.42})}],[1,10,()=>biPuff(1100,5,1.4,.05,{to:700,a:.6})],[0,7,()=>biBeep(1900,2500,.5,.012,{a:.2})],[1,16,()=>biBeep(230,210,.7,.03,{w:'triangle',n:2,gap:.95})]],
  frost:[[2,4,()=>biBeep(biR(2100,3900),biR(2000,3800),1.2,.012,{a:.005})],[2,10,()=>{biBeep(300,72,.35,.05,{w:'triangle'});biBeep(1500,210,.16,.02)}],[1,12,()=>biBeep(392,392,2.6,.014,{a:1})],[1,13,()=>biBeep(466,440,2.6,.012,{a:1.2})],[0,9,()=>biPuff(900,4,2.2,.06,{to:500,a:.9})]],
  amber:[[0,3.4,()=>biPuff(4600,1.6,.4,.045,{a:.06})],[0,8,()=>biBeep(2700,1900,.12,.028,{n:3,gap:.2})],[2,9,()=>{biPuff(700,2,.05,.14);biBeep(240,120,.1,.05)}],[2,6,()=>{biBeep(880,875,.05,.014);biBeep(660,655,.05,.014,{at:1})}],[1,12,()=>biBeep(350,330,.8,.032,{vib:6,n:2,gap:1})]],
  reef:[[2,6,()=>biPuff(700,.5,3.4,.11,{to:1700,a:1.3})],[0,7,()=>biBeep(1300,900,.28,.034,{w:'triangle',n:3,gap:.34})],[0,13,()=>biBeep(1050,1500,.4,.03,{w:'triangle',vib:11})],[1,8,()=>biBeep(1180,1180,1.4,.012,{a:.002})],[1,16,()=>biBeep(130,96,2.6,.04,{a:.8,vib:2})]],
  canopy:[[0,4,()=>biBeep(biR(900,1500),biR(1800,2600),.12,.034,{n:3,gap:.15})],[0,9,()=>biBeep(420,760,.22,.036,{w:'triangle',n:5,gap:.24,step:1.07})],[2,7,()=>biBeep(1900,1880,.06,.03,{n:5,gap:.09})],[2,3,()=>biBeep(biR(900,1300),biR(500,700),.05,.03)],[1,5,()=>biBeep(640,700,.09,.032,{w:'triangle',n:6,gap:.12})]],
  glass:[[2,2.6,()=>{const f=[1046.5,1174.7,1396.9,1568,1864.7,2093][Math.floor(Math.random()*6)];biBeep(f,f,2.4,.017,{a:.003});biBeep(f*2.76,f*2.76,1,.005,{a:.003})}],[2,14,()=>{for(let i=0;i<5;i++)biBeep(2093*Math.pow(1.06,-i*2),2093*Math.pow(1.06,-i*2),.7,.012,{at:i*.09})}],[1,10,()=>biBeep(587,587,3,.012,{a:1.2,vib:3,vd:.004})]],
  bone:[[2,5,()=>{const f=[146.8,164.8,196,220][Math.floor(Math.random()*4)];biBeep(f,f*.98,2.2,.036,{a:.6,w:'triangle',lp:600})}],[2,3.4,()=>{for(let i=0;i<2+biR(0,3);i++)biBeep(biR(520,900),biR(420,560),.07,.032,{w:'triangle',at:i*biR(.08,.2)})}],[1,15,()=>biBeep(330,300,1.6,.03,{a:.2,vib:4})],[0,16,()=>biBeep(700,560,.5,.022,{w:'sawtooth',lp:1300,n:2,gap:.8})]],
  ember:[[2,1.3,()=>biPuff(biR(1600,3600),3,.04,.09)],[2,7,()=>biPuff(260,1,2.2,.2,{to:120,a:.8})],[2,11,()=>{biPuff(2600,1,1.8,.05,{to:5200,a:.9})}],[1,14,()=>biBeep(82,62,2.4,.06,{a:.6})],[2,17,()=>{for(let i=0;i<3;i++)biBeep(1240,1236,.3,.014,{at:i*.45,w:'triangle'})}]]};
/* called a few times a second */
function biSound(){
  if(!AC||AC.state!=='running')return;const A=biAu,on=S&&W&&mode==='world'&&!room&&!film&&!arena.on&&!document.hidden&&!(typeof rl!=='undefined'&&rl)?1:mode==='talk'&&!room&&W&&S&&!film?.5:0,v=biVol()*on;
  if(!A.out){if(!v)return;A.out=AC.createGain();A.out.gain.value=0;A.out.connect(aOut())}
  const tn=v&&W.townAt(S.x,S.y),V=v*(tn?.35:1)*.8,ct=AC.currentTime;if(V!==A.vol){A.vol=V;A.out.gain.setTargetAtTime(V,ct,V?.6:.18);A.q=performance.now()}
  if(!V){if(A.bed&&performance.now()-A.q>1500){biBedShut(A.bed,.2);A.bed=null;A.b=''}if(A.under&&performance.now()-A.q>1500){for(const s of A.under.s)s.stop();A.under=null}return}
  const b=W.biome(S.x,S.y),n=clamp01(nightness()*1.4),lv=turned();
  if(b!==A.b){if(b!==A.w){A.w=b;A.wt=performance.now()}if(!A.bed||performance.now()-A.wt>900){if(A.bed)biBedShut(A.bed,2.6);A.bed=biBedOpen(b);A.b=b;A.bed.g.gain.setTargetAtTime(1,ct,.9);A.bed.k=-1}}else A.w=b;
  const B=A.bed,key=Math.round(n*12)+lv*100;if(B&&key!==B.k){const f=B.k<0?.05:1.2;B.k=key;for(const[g,d,q]of B.L)g.gain.setTargetAtTime((d+(q-d)*n)*(1+lv*.1),ct,f);for(const s of B.stop)if(s.playbackRate)s.playbackRate.setTargetAtTime(1-lv*.07,ct,.6)}
  /* under the fourth ribbon there is something else, very low, everywhere */
  if(lv>0&&!A.under){const g=AC.createGain(),s=[41.2,43.1].map(f=>{const o=AC.createOscillator();o.frequency.value=f;o.connect(g);o.start();return o});g.gain.value=0;g.connect(A.out);A.under={g,s}}if(A.under)A.under.g.gain.setTargetAtTime(lv*.011,ct,1.5);
  /* and the birds stop, a few more each time */
  for(const[k,gap,f]of BI_CALLS[b]){if(k===0&&n>.6||k===1&&n<.4)continue;if(Math.random()<.35/gap*(1-lv*.16)*(tn?.4:1))try{f()}catch(e){}}
  if(lv>2&&Math.random()<.02)biBeep(220,196,2.8,.03,{w:'triangle',a:1,vib:4.5,vd:.03,lp:700});
}
setInterval(()=>{try{biSound()}catch(e){if(!biSound.e){biSound.e=1;console.error(e)}}},350);
