function ixRecord(key,frames,data){
  const tag=document.currentScript;
  if(tag&&tag.src.endsWith('/'+key+'.js'))tag.take=[frames,data];
}
/* Music. Battle records and overworld sequencer: a small step sequencer plays original tunes on instruments that are synthesized once
   into short looping samples, the way late-1990s consoles did it.
     music(name)   switch song and stay on it (nothing happens if it is already playing), or play a stinger
                   once: win, lose, seal, hatch. music('auto') hands the choice back to musicTick
     musicStop()   fade out and stay quiet until music(name) or music('auto') is called
     musicTick()   once per frame: picks the song from where the player is
     musicCue(k)   told about every snd(), so wins, losses and seals get their stinger
   Tunes are written in scale degrees, so one melody can change key and mode.
     melody  "5:4" degree 5 for 4 sixteenths, "." rest, ' and , octave up and down, # and b alter, | bar line
     chords  one token per bar, "1,5" splits it; M m s force major, minor, suspended; a trailing 7 adds the seventh */
const{music,musicStop,musicTick,musicCue,MUSIC}=(()=>{
const SR=22050,LOOP=.8,TAU=Math.PI*2;
const MODE={major:[0,2,4,5,7,9,11],mixo:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11],dorian:[0,2,3,5,7,9,10],minor:[0,2,3,5,7,8,10],phrygian:[0,1,3,5,7,8,10],harmonic:[0,2,3,5,7,8,11]};

/* ---------- instruments ----------
   o: oscillators. w = wavetable name, or FM with m (modulator ratio), x (index start, end, decay seconds)
      r ratio, a level, d detune in loop cycles, k level decay [seconds, floor]
   A attack part in seconds, v vibrato [cycles per loop, cents], n breath noise, dr drive, q bits, e envelope [attack, decay, sustain, release] */
const WAVE={
  saw:h=>1/h, soft:h=>1/Math.pow(h,1.6), pulse:h=>Math.sin(Math.PI*h*.25)/h, thin:h=>Math.sin(Math.PI*h*.125)/h*1.2, square:h=>h%2/h, tri:h=>h%2/(h*h)*(h%4===1?1:-1),
  organ:h=>({1:1,2:.7,3:.45,4:.4,6:.2,8:.22})[h]||0, reed:h=>h%2?1/Math.pow(h,.9):.25/h,
  choir:(h,f)=>{const q=h*f,b=(c,w)=>Math.exp(-(((q-c)/w)**2));return(b(620,260)+.6*b(1080,240)+.28*b(2650,420)+.3*b(280,200))/Math.sqrt(h)}
};
const INS={
  lead:   {o:[{w:'pulse',a:1},{w:'pulse',a:.55,d:1}],A:.35,v:[5,16],q:7,e:[.008,.5,.72,.07]},
  whistle:{o:[{w:'tri',a:1},{r:2,a:.12,m:1,x:[1,.3,.1]}],A:.4,v:[5,18],n:.05,q:7,e:[.03,.6,.8,.09]},
  brass:  {o:[{m:1,x:[.4,2.1,.05],a:1},{m:1,x:[.3,1.6,.07],a:.6,d:1}],A:.3,v:[4,7],q:7,e:[.018,.35,.75,.08]},
  strings:{o:[{w:'soft',a:1},{w:'soft',a:.8,d:1},{w:'soft',a:.7,d:-1}],A:.3,v:[4,6],q:8,e:[.09,1,.9,.22]},
  choir:  {o:[{w:'choir',a:1},{w:'choir',a:.8,d:1}],A:.35,v:[4,14],n:.02,q:7,e:[.08,1,.92,.2]},
  reed:   {o:[{w:'reed',a:1}],A:.35,v:[4,14],q:6,e:[.02,.5,.8,.08]},
  ep:     {o:[{m:1,x:[1.5,.35,.18],a:1},{r:1,m:14,x:[.5,.02,.08],a:.4}],A:.8,q:8,e:[.003,.55,.28,.13]},
  bell:   {o:[{m:3.5,x:[2.4,.25,.3],a:1},{r:2,m:1.5,x:[1,.1,.2],a:.3,k:[.3,0]}],A:1.2,q:8,e:[.002,.5,.1,.3]},
  box:    {o:[{m:7,x:[.9,0,.07],a:1},{r:4,m:1,x:[0,0,1],a:.35,k:[.09,0]}],A:.5,q:8,e:[.002,.32,.06,.25]},
  marimba:{o:[{m:4,x:[1.3,.05,.035],a:1},{r:2,m:1,x:[0,0,1],a:.2,k:[.05,0]}],A:.4,q:7,e:[.002,.16,.02,.09]},
  pluck:  {o:[{m:2,x:[3,.3,.07],a:1},{m:3,x:[1.6,.1,.04],a:.4,d:1}],A:.5,q:7,e:[.002,.24,.12,.1]},
  harpsi: {o:[{w:'thin',a:1},{r:2,w:'saw',a:.4,k:[.35,.4]}],A:.6,q:7,e:[.002,.3,.12,.07]},
  piano:  {o:[{m:1,x:[1.7,.12,.22],a:1},{r:2,m:1,x:[.6,.05,.1],a:.3,k:[.5,.15]},{r:1,m:7,x:[.5,0,.03],a:.25,d:1,k:[.6,.3]}],A:.9,q:9,e:[.004,1.15,.1,.4]},
  organ:  {o:[{w:'organ',a:1}],A:.2,v:[5,5],q:6,e:[.005,1,.9,.05]},
  glass:  {o:[{r:1,m:2,x:[.6,.3,.3],a:1},{r:3,m:1,x:[0,0,1],a:.16,d:1}],A:.6,v:[3,6],q:8,e:[.12,1.2,.75,.4]},
  gtr:    {o:[{w:'saw',a:1},{w:'saw',a:.8,d:1},{r:1.5,w:'saw',a:.6}],A:.2,dr:2.6,q:6,lp:.42,e:[.004,.4,.75,.05]},
  bass:   {o:[{m:1,x:[2.4,.8,.12],a:1},{r:1,m:2,x:[.8,.2,.06],a:.35}],A:.5,q:7,e:[.003,.4,.6,.05]},
  slap:   {o:[{m:1,x:[4.2,.9,.06],a:1},{r:2,m:3,x:[2,.1,.03],a:.5,k:[.06,.05]}],A:.4,q:6,e:[.002,.25,.4,.04]},
  round:  {o:[{w:'tri',a:1},{m:1,x:[1.5,.5,.14],a:.7}],A:.4,q:7,e:[.006,.5,.6,.07]},
  growl:  {o:[{m:.5,x:[2.6,1.5,.15],a:1},{w:'saw',a:.45,d:1}],A:.5,dr:1.6,q:6,lp:.5,e:[.004,.5,.75,.05]}
};
const waveCache=new Map();
function waveOf(n,f,r){
  const H=Math.max(1,Math.floor(9500/(f*r))),key=n+H+(n==='choir'?Math.round(f):'');let t=waveCache.get(key);if(t)return t;
  t=new Float32Array(2050);for(let h=1;h<=Math.min(H,64);h++){const a=WAVE[n](h,f*r)*(H>3?1-.5*(h/H)**2:1);if(Math.abs(a)>.002)for(let i=0;i<2050;i++)t[i]+=a*Math.sin(TAU*h*i/2048)}
  waveCache.set(key,t);return t;
}
const SIN=new Float32Array(4098);for(let i=0;i<4098;i++)SIN[i]=Math.sin(TAU*i/4096);
const sine=p=>{p=(p-Math.floor(p))*4096;const i=p|0;return SIN[i]+(SIN[i+1]-SIN[i])*(p-i)};
function rnd(s){return()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296)}
/* one note of one instrument: an attack, then a loop that joins up exactly because every frequency fits it a whole number of times */
function sample(name,root){
  const d=INS[name],nA=Math.round(d.A*SR),nL=Math.round(LOOP*SR),N=nA+nL,out=new Float32Array(N),cyc=Math.round(440*Math.pow(2,(root-69)/12)*LOOP/2)*2,f=cyc/LOOP;
  const vc=d.v?d.v[0]:0,vd=d.v?f*d.v[1]/1200*Math.LN2*LOOP/(TAU*vc):0;
  for(const o of d.o){
    const c=cyc*(o.r||1)+(o.d||0),W=o.w&&waveOf(o.w,f,o.r||1),m=(o.m||0)*cyc/nL,[x0,x1,xd]=o.x||[0,0,1],cx=c/nL,ks=o.k?Math.exp(-1/(o.k[0]*SR)):1,kf=o.k?o.k[1]:1,is=Math.exp(-1/(xd*SR)),a=o.a;let ke=1,ie=1;
    for(let i=0;i<N;i++){
      const j=i-nA,ph=vc?vd*(j<0?i/nA:1)*sine(j*vc/nL):0,lev=o.k?a*(kf+(1-kf)*ke):a;ke*=ks;
      if(W){let p=cx*j+ph;p=(p-Math.floor(p))*2048;const k=p|0;out[i]+=lev*(W[k]+(W[k+1]-W[k])*(p-k))}
      else{const ix=(x1+(x0-x1)*ie)/TAU;ie*=is;out[i]+=lev*sine(cx*j+ph+ix*sine(m*j))}
    }
  }
  if(d.n){const r=rnd(77),z=new Float32Array(nL);let l=0;for(let i=0;i<nL;i++){l+=(r()*2-1-l)*.35;z[i]=l}for(let i=0;i<N;i++)out[i]+=z[((i-nA)%nL+nL)%nL]*d.n*(1+3*Math.exp(-i/900))}
  let s=0;const M=Math.min(N,SR>>1);for(let i=0;i<M;i++)s+=out[i]*out[i];let g=1/Math.sqrt(s/M);
  if(d.dr){for(let i=0;i<N;i++)out[i]=Math.tanh(out[i]*g*d.dr*.5);g=1.25}
  /* the filter runs through the loop once first, so the seam stays clean */
  if(d.lp){let y=0;for(let i=nA;i<N;i++)y+=(out[i]-y)*d.lp;y*=0;for(let i=0;i<N;i++){y+=(out[i]-y)*d.lp;out[i]=y}}
  let dc=0;for(let i=nA;i<N;i++)dc+=out[i]/nL;for(let i=0;i<N;i++)out[i]-=dc;
  const lv=Math.pow(2,d.q-1);let pk=0;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(out[i]));g=Math.min(g*.24,.98/pk);
  for(let i=0;i<N;i++)out[i]=Math.round(out[i]*g*lv*2)/(lv*2);
  for(let i=0;i<24;i++)out[i]*=i/24;
  return{d:out,f,a:nA/SR,b:N/SR};
}
/* ---------- drums ---------- */
const DRUM={
  k:[.26,(t,r,s)=>Math.sin(TAU*(46*t+3.9*(1-Math.exp(-t*34))))*Math.exp(-t*13)*1.1+(t<.006?r()*.6:0)],
  s:[.24,(t,r)=>r()*Math.exp(-t*19)*.75+Math.sin(TAU*(178*t+1.1*(1-Math.exp(-t*50))))*Math.exp(-t*22)*.65],
  g:[.3,(t,r)=>(r()*Math.exp(-t*12)*.9+Math.sin(TAU*(150*t+1.6*(1-Math.exp(-t*40))))*Math.exp(-t*15)*.8)*(t<.2?1:Math.max(0,1-(t-.2)*10))],
  c:[.22,(t,r)=>r()*(t<.03?(t*100%1<.45?.9:.12):Math.exp(-(t-.03)*24)*.8)],
  r:[.06,(t,r)=>(Math.sin(TAU*1720*t)*.6+Math.sin(TAU*1130*t)*.4+r()*.2)*Math.exp(-t*95)],
  h:[.05,(t,r,s)=>s.hp(r())*Math.exp(-t*75)*.8],
  o:[.26,(t,r,s)=>s.hp(r())*Math.exp(-t*13)*.7],
  z:[.09,(t,r,s)=>s.hp(r())*Math.min(1,t*60)*Math.exp(-t*42)*.6],
  y:[1.3,(t,r,s)=>(s.hp(r())*.75+Math.sin(TAU*3170*t+3*Math.sin(TAU*2210*t))*.12)*Math.exp(-t*3.6)*.8],
  t:[.34,(t,r)=>Math.sin(TAU*(98*t+2.4*(1-Math.exp(-t*24))))*Math.exp(-t*9)+(t<.008?r()*.35:0)],
  T:[.28,(t,r)=>Math.sin(TAU*(152*t+2.4*(1-Math.exp(-t*26))))*Math.exp(-t*11)+(t<.008?r()*.35:0)],
  b:[.9,(t,r)=>(Math.sin(TAU*65.4*t)+.5*Math.sin(TAU*98.6*t)*Math.exp(-t*4)+.25*Math.sin(TAU*131*t)*Math.exp(-t*7))*Math.exp(-t*4.2)*.8+(t<.012?r()*.3:0)]
};
function drum(k){
  const[d,f]=DRUM[k],N=Math.floor(d*SR),out=new Float32Array(N),R=rnd(k.charCodeAt(0)*977),hold='oyz'.includes(k)?1:2;let px=0,py=0,h=0;
  const s={hp:x=>{py=.72*(py+x-px);px=x;return py}},r=()=>R()*2-1;
  for(let i=0;i<N;i++){const x=Math.max(-1,Math.min(1,f(i/SR,r,s)));if(i%hold===0)h=Math.round(x*40)/40;out[i]=h*Math.min(1,(N-i)/200)}
  return{d:out,f:0};
}
const DV={k:.95,s:.66,g:.74,c:.52,r:.4,h:.42,o:.4,z:.55,y:.44,t:.6,T:.55,b:.8},DP={h:.4,o:.4,z:-.5,y:-.3,t:-.5,T:.5,r:.5};

/* ---------- the songs ----------
   k midi note of degree 1, m mode, t tempo, n steps in a bar, w swing, g mix level, f family (songs in one family keep their place when they cross over)
   parts: ld lead, hm harmony found under the lead, bs bass, cp chords, ar broken chords, pd held chords, dr drums
     i instrument, v level, o octave shift, p pan, e echo, l pattern (one or more bars, | between), y lowest note of the voicing
   s: sections, each with c chords, l melody, and parts that differ there. ord: order of play. in: played once before the loop
   ec   a second player who shadows the lead: lag in sixteenths, d cents out of tune (d works on every part)
   pure stays in tune whatever dread() says; wob [rate, cents] sways on purpose
   once plays to its end and then leaves silence; free hands the choice back to pickSong a moment after that */
const BEAT={
  soft:{k:'x.......x.......',z:'..o...o...o...o.',r:'............x...'},
  walk:{k:'x.....x.x.......',s:'....o.......o...',h:'x.o.x.o.x.o.x.oo'},
  pop: {k:'x.....x.x.x.....',s:'....x.......x..-',h:'x-o-x-o-x-o-x-o-'},
  funk:{k:'x..x..x...x..x..',s:'....x..-.-..x...',h:'x-xox-o-x-xox-o-',c:'............x...'},
  bossa:{k:'x..xx..xx..xx..x',r:'x..x..x...x..x..|..x...x...x.x...',z:'x-o-x-o-x-o-x-o-'},
  rag: {k:'x.......x.......',s:'....x..o....x..o',h:'..x...x...x...x.'},
  gallop:{k:'x..xx...x..xx...',s:'....x.......x...',z:'x-xox-xox-xox-xo',t:'..............x.'},
  storm:{k:'x..x..x.x..x..x.',s:'....x.......x..o',h:'x-o-x-o-x-o-x-o-',T:'..........o..o..'},
  marsh:{k:'x.........x.....',r:'...o..o....o..o.',z:'x...o...x...o.o.',T:'......x.......o.'},
  drive:{k:'x.x...x.x.x...x.',g:'....x.......x...',h:'x-o-x-o-x-o-x-o-'},
  hard:{k:'x..x..x.x..x..x.|x..x..x.x.x.x.x.',g:'....x.......x..o',h:'xoxoxoxoxoxoxoxo'},
  half:{k:'x.........x.....',g:'........x.......',h:'x.o.x.o.x.o.x.o.',t:'.............oxx'},
  crowd:{b:'x.......x.......',c:'....x.x.....x.x.',k:'x.......x.......'},
  waltz:{k:'x.....o.....',g:'......x.....',h:'x.o.o.x.o.o.',b:'x...........'},
  maul:{k:'x.xx.xx.xx.x|x.xx.xx.xxxx',g:'......x.....|......x...x.',h:'x.o.x.o.x.o.',t:'...........x'},
  pulse:{b:'x..o........'},
  doom:{b:'x.....x..x..',r:'..o.o.o.o.o.'}
};
const FIELD={
  A:'1:3 3:1 5:6 4:2 3:4|2:6 3:2 2:4 7,:4|4:3 5:1 6:6 5:2 4:4|5:10 .:2 5:2 7:2|1\':6 7:2 6:4 1\':4|7:6 6:2 5:8|6:3 5:1 4:4 2:4 4:4|2:10 .:2 5,:2 7,:2',
  Z:'1:3 3:1 5:6 4:2 3:4|2:6 3:2 2:4 7,:4|4:3 5:1 6:6 5:2 4:4|5:10 .:2 5:2 7:2|1\':6 7:2 6:4 1\':4|7:6 6:2 5:8|2:3 3:1 5:4 2:4 7,:4|1:12 .:4',
  B:'6:4 1\':8 6:4|5:4 3:8 5:4|4:4 6:8 4:4|2:4 7:8 2\':4|1\':3 2\':1 1\':4 6:4 1\':4|5:3 6:1 5:4 3:4 5:4|4:3 5:1 6:6 .:2 4:4|2:6 3:2 7,:8'
};
const field=(k,m,t,c,parts,o={})=>({k,m,t,g:1,f:'field',...o,parts,s:{A:{c:c[0],l:FIELD.A},Z:{c:c[1],l:FIELD.Z,...o.Z},B:{c:c[2],l:FIELD.B,...o.B}},ord:['A','Z','B']});
const LUL_C='1 3 5s 2 6 4 5 1',LUL="3:4 2:4 6:4|5:8 3:4|2:4 1:4 5:4|4:8 2:4|3:4 2:4 6:4|1':8 7:4|6:4 5:4 2:4|1:12",LUL_X="3:4 2:4 6:4|5:8 3:4|2:4 1:4 b5:4|4:8 b2:4|3:4 2:4 6:4|#7:8 7:4|6:4 b5:4 b2:4|1:12";
const SONGS={
  title:{k:62,m:'major',t:98,g:1,parts:{ld:{i:'whistle',v:.5,e:.4},bs:{i:'round',v:.53,l:'R-----R-5---R---'},pd:{i:'strings',v:.17,p:-.36},ar:{i:'bell',v:.204,p:.63,e:.5,l:'0.2.4.2.5.4.2.1.'},dr:{b:'soft',v:.396}},
    in:'M',ord:['A','B','M','C'],s:{
    M:{c:'1 3 5s 2,5',l:"3:4 2:4 6:8|5:12 3:4|2:4 1:4 5:8|4:12 2:4",ld:{i:'box',v:.4,o:1,e:.5},ar:0,dr:0,bs:{v:.3,l:'R---------------'},pd:{i:'glass',v:.15}},
    A:{c:'1 3 4 5 6 3 4 5',l:"5,:2 1:2 2:2 3:6 5:4|5:6 3:2 2:2 7,:6|6,:2 1:2 2:2 4:6 6:4|5:6 4:2 2:8|1:2 2:2 3:2 6:6 5:4|5:6 3:2 5:4 7:4|1':6 7:2 6:4 4:4|5:12 .:4",dr:0},
    B:{c:'1 3 4 5 6 4 5s,5 1',l:"5,:2 1:2 2:2 3:6 5:4|5:6 3:2 2:2 7,:6|6,:2 1:2 2:2 4:6 6:4|5:6 6:2 7:8|1':6 7:2 6:4 3:4|4:4 6:4 1':4 6:4|5:4 1':4 7:4 5:4|1':12 .:4",ld:{i:'lead',v:.4},hm:{i:'whistle',v:.2,p:-.54},dr:{b:'pop',v:.576},cr:1},
    C:{c:'4 5 3 6 2 4 5 5',l:"6:8 1':4 6:4|5:8 7:4 2':4|7:6 5:2 3:8|3:2 5:2 6:8 1':4|6:8 4:4 2:4|4:4 6:4 1':8|2':8 7:4 5:4|5:4 6:2 7:2 5:8",ld:{i:'brass',v:.4},hm:{i:'strings',v:.24,p:.54},dr:{b:'pop',v:.576},cr:1}}},
  town:{k:65,m:'major',t:106,w:.34,g:1,f:'town',parts:{ld:{i:'reed',v:.4,e:.25},bs:{i:'round',v:.49,l:'R---5---R---5-A-'},cp:{i:'ep',v:.24,p:-.45,l:'....x-......x-x-'},ar:{i:'marimba',v:.23,p:.63,l:'0.1.2.3.2.1.3.2.'},dr:{b:'walk',v:.62}},
    ord:['A','M','Z','B'],s:{
    M:{c:'1 3 5s 2,5',l:"3:4 2:4 6:8|5:12 3:4|2:4 1:4 5:8|4:12 2:4",ld:{i:'box',v:.42,o:1,e:.45},cp:0,ar:{v:.12},dr:{b:'soft',v:.35}},
    A:{c:'1 4 3 6 2 5 1 5',l:"3:3 4:1 5:4 1':2 6:2 5:4|6:3 5:1 4:4 1:4 .:4|5:3 4:1 3:4 7:2 6:2 5:4|3:3 2:1 1:4 6,:4 .:4|2:3 3:1 4:4 6:2 5:2 4:4|5:3 4:1 2:4 7,:4 2:4|3:3 2:1 1:2 3:2 5:4 3:4|2:12 .:4"},
    Z:{c:'1 4 3 6 2 5 4,5 1',l:"3:3 4:1 5:4 1':2 6:2 5:4|6:3 5:1 4:4 1:4 .:4|5:3 4:1 3:4 7:2 6:2 5:4|3:3 2:1 1:4 6,:4 .:4|2:3 3:1 4:4 6:2 5:2 4:4|5:3 4:1 2:4 7,:4 2:4|4:3 5:1 6:4 5:3 4:1 2:4|1:10 .:6",ld:{i:'whistle',v:.44},hm:{i:'reed',v:.16,p:-.54}},
    B:{c:'4 5 3 6 4 5 2 5',l:"1':6 7:2 6:4 4:4|7:6 6:2 5:4 2:4|5:2 .:2 5:2 7:2 5:2 3:6|6:2 .:2 6:2 1':2 6:2 3:6|1':6 2':2 1':4 6:4|7:4 5:4 2':8|4:2 6:2 1':2 6:2 4:4 2:4|5:6 4:2 2:4 7,:4",pd:{i:'strings',v:.13},ld:{i:'ep',v:.46}}}},
  city:{k:67,m:'mixo',t:122,g:1,f:'city',parts:{ld:{i:'lead',v:.36,e:.25},bs:{i:'slap',v:.42,l:'R..R..O.R..5.OA.|R..R..O...RO5.A.'},cp:{i:'ep',v:.24,p:-.54,l:'..x...x...x..x..'},pd:{i:'strings',v:.115,p:.36},dr:{b:'funk',v:.446}},
    ord:['A','B','C'],s:{
    A:{c:'1 7 4 1 1 7 4 5',l:"5:2 .:1 5:1 6:2 5:2 3:2 5:4 .:2|4:2 .:1 4:1 5:2 4:2 2:2 7,:4 .:2|1:2 .:1 1:1 2:2 4:2 6:2 1':4 .:2|5:3 6:1 5:2 3:2 1:6 .:2|5:2 .:1 5:1 6:2 5:2 3:2 5:4 .:2|4:2 .:1 4:1 5:2 4:2 7:4 2':4|1':3 6:1 4:4 6:2 5:2 4:4|5:10 .:6",cr:1},
    B:{c:'1 7 4 1 1 7 4 1',l:"5:2 .:1 5:1 6:2 5:2 3:2 5:4 .:2|4:2 .:1 4:1 5:2 4:2 2:2 7,:4 .:2|1:2 .:1 1:1 2:2 4:2 6:2 1':4 .:2|5:3 6:1 5:2 3:2 1:6 .:2|5:2 .:1 5:1 6:2 5:2 3:2 5:4 .:2|4:2 .:1 4:1 5:2 4:2 7:4 2':4|1':3 6:1 4:4 6:2 5:2 4:2 2:2|1:10 .:6",ld:{i:'brass',v:.38},hm:{i:'reed',v:.2,p:.54},ar:{i:'pluck',v:.221,p:.72,l:'0..1..2...3..2..'}},
    C:{c:'6 2 4 5 6 2 4 7',l:"3:4 6:4 1':6 6:2|6:4 4:4 2:8|4:4 6:4 1':6 2':2|2':4 7:4 5:8|3':4 1':4 6:6 1':2|2':4 1':2 6:2 4:8|6:2 .:2 6:2 .:2 1':2 .:2 6:4|7:2 .:2 7:2 .:2 2':4 4':4",ld:{i:'whistle',v:.46},hm:{i:'strings',v:.22,p:-.36},ar:{i:'pluck',v:.255,p:.72,l:'0.2.1.3.2.4.3.1.'},cr:1}}},
  'field-meadow':field(67,'major',112,['1 5 4 5 6 3 4 5','1 5 4 5 6 3 5 1','4 1 2 5 4 1 2 5'],{ld:{i:'whistle',v:.46,e:.35},bs:{i:'round',v:.5,l:'R--R--5-R--R--A-'},ar:{i:'pluck',v:.255,p:.63,e:.2,l:'0.2.3.2.4.3.2.1.'},pd:{i:'strings',v:.14,p:-.36},dr:{b:'walk',v:.6}},{Z:{hm:{i:'reed',v:.16,p:-.54}},B:{ld:{i:'lead',v:.33},hm:{i:'whistle',v:.2,p:.54},cr:1}}),
  'field-marsh':field(62,'dorian',90,['1 7 4 5 4 3 2 7','1 7 4 5 4 3 7 1','4 3 2 7 4 3 4 7'],{ld:{i:'reed',v:.38,e:.45},bs:{i:'round',v:.53,l:'R-----5-....R-A-'},ar:{i:'marimba',v:.336,p:-.63,e:.3,l:'0..2..1...3..2..'},pd:{i:'glass',v:.15,p:.36},dr:{b:'marsh',v:.683}},{w:.24,B:{ld:{i:'whistle',v:.44},hm:{i:'reed',v:.16,p:-.54}}}),
  'field-badlands':field(64,'phrygian',118,['1 7 2 3 6 3 2 7','1 7 2 3 6 3 7 1','6 3 2 7 6 1 4 7'],{ld:{i:'pluck',v:.5,e:.4},bs:{i:'bass',v:.43,l:'R..RR.5.R..RR.O.'},cp:{i:'harpsi',v:.13,p:-.63,l:'x..xx...x..xx.x.'},pd:{i:'choir',v:.1,p:.36},dr:{b:'gallop',v:.37}},{Z:{ld:{i:'reed',v:.38}},B:{ld:{i:'brass',v:.36},hm:{i:'reed',v:.18,p:.54},cr:1}}),
  'field-storm':field(66,'minor',134,['1 7 4 5 6 3 4 7','1 7 4 5 6 3 7 1','6 3 4 7 6 1 4 7'],{ld:{i:'lead',v:.36,e:.3},bs:{i:'growl',v:.42,l:'R.RRR.RRR.RRO.5.'},ar:{i:'harpsi',v:.132,p:.63,e:.2,l:'0123210343212101'},pd:{i:'strings',v:.17,p:-.36},dr:{b:'storm',v:.409}},{Z:{hm:{i:'brass',v:.17,p:-.54}},B:{ld:{i:'brass',v:.4},hm:{i:'strings',v:.24,p:.54},cr:1}}),
  'field-gloom':field(59,'harmonic',78,['1 5 4 5 6 5 4 5','1 5 4 5 6 5 5 1','4 1 4 5 6 1 4 5'],{ld:{i:'box',v:.56,o:1,e:.55},bs:{i:'round',v:.47,l:'R-------....5---'},ar:{i:'glass',v:.13,p:.63,l:'0---2---1---2---'},pd:{i:'choir',v:.136,p:-.27},dr:{b:'marsh',v:.42}},{Z:{hm:{i:'glass',v:.2,p:-.54}},B:{ld:{i:'choir',v:.4},ar:{i:'box',v:.2,p:.72,e:.5,l:'0.2.4.2.3.2.4.2.'}}}),
  'field-frost':field(68,'lydian',86,['1 5 2 5 6 3 2 5','1 5 2 5 6 3 5 1','6 1 2 5 6 3 2 5'],{ld:{i:'bell',v:.44,e:.5},bs:{i:'round',v:.46,l:'R-------5---R---'},ar:{i:'box',v:.2,p:.72,e:.45,l:'0.2.4.5.4.2.5.4.'},pd:{i:'glass',v:.17,p:-.36},dr:{b:'soft',v:.5}},{Z:{hm:{i:'glass',v:.22,p:.36}},B:{ld:{i:'whistle',v:.42},hm:{i:'bell',v:.14,p:-.54}}}),
  indoor:{k:58,m:'major',t:92,g:1,parts:{ld:{i:'ep',v:.52,o:1,e:.2},bs:{i:'round',v:.52,l:'R-----5-R-----5-'},cp:{i:'organ',v:.115,p:-.54,l:'x-.x-..x-..x-...'},dr:{b:'bossa',v:.368}},
    ord:['A','M','Z','B'],s:{
    M:{c:'1 37 5s 27,57',l:"3:4 2:4 6:8|5:12 3:4|2:4 1:4 5:8|4:12 2:4",ld:{i:'box',v:.46,o:1,e:.45},dr:0},
    A:{c:'1 67 27 57 37 67 27 57',l:"5:3 3:3 5:2 .:2 6:2 5:4|3:3 1:3 3:2 .:2 5:2 3:4|4:3 2:3 4:2 .:2 5:2 6:4|5:3 4:3 2:6 .:4|7:3 5:3 7:2 .:2 2':2 7:4|1':3 6:3 5:2 3:4 .:4|4:2 5:2 6:2 1':2 6:4 4:4|2:10 .:6"},
    Z:{c:'1 67 27 57 37 67 27,57 1',l:"5:3 3:3 5:2 .:2 6:2 5:4|3:3 1:3 3:2 .:2 5:2 3:4|4:3 2:3 4:2 .:2 5:2 6:4|5:3 4:3 2:6 .:4|7:3 5:3 7:2 .:2 2':2 7:4|1':3 6:3 5:2 3:4 .:4|4:3 6:3 4:2 5:2 4:2 2:4|1:3 3:3 5:6 .:4",ld:{i:'marimba',v:.6,o:1},hm:{i:'ep',v:.24,o:1,p:.54}},
    B:{c:'4 5 3 6 27 57 3 27,57',l:"1':6 6:2 4:4 6:4|7:6 5:2 2:8|5:6 7:2 5:4 3:4|3:6 5:2 1:8|2:2 4:2 6:2 1':2 2':4 1':4|7:4 5:4 4:4 2:4|3:3 5:3 7:2 5:4 3:4|4:3 6:3 4:2 2:4 7,:4",ld:{i:'whistle',v:.44,o:1},ar:{i:'marimba',v:.288,p:.63,l:'0..2..3...2..1..'}}}},
  corner:{k:63,m:'major',t:138,w:.5,g:1,parts:{ld:{i:'lead',v:.374,e:.15},bs:{i:'slap',v:.47,l:'R...5...R...5.A.'},cp:{i:'harpsi',v:.16,p:-.54,l:'....x..x....x..x'},ar:{i:'marimba',v:.18,p:.63,l:'0.2.3.4.3.2.3.1.'},dr:{b:'rag',v:.462}},
    ord:['A','Z','B'],s:{
    A:{c:'1 6M 2M 57 1 6M 2M,57 1',l:"3:2 5:2 .:1 3:1 5:2 1':2 .:2 5:4|6:2 3:2 .:1 6:1 3:2 #1':4 .:4|2':2 6:2 .:1 2':1 6:2 #4:4 6:4|5:2 7:2 .:1 2':1 7:2 5:4 .:4|3:2 5:2 .:1 3:1 5:2 1':2 .:2 3':4|#1':2 3':2 .:1 #1':1 6:2 3:4 .:4|#4:2 6:2 2':2 6:2 7:2 5:2 4:2 2:2|1:2 .:2 5:2 .:2 1':2 .:6",cr:1},
    Z:{c:'1 6M 2M 57 1 6M 2M,57 1',l:"3:2 5:2 .:1 3:1 5:2 1':2 .:2 5:4|6:2 3:2 .:1 6:1 3:2 #1':4 .:4|2':2 6:2 .:1 2':1 6:2 #4:4 6:4|5:2 7:2 .:1 2':1 7:2 5:4 .:4|3:2 5:2 .:1 3:1 5:2 1':2 .:2 3':4|#1':2 3':2 .:1 #1':1 6:2 3:4 .:4|2':2 6:2 #4:2 6:2 7:2 2':2 7:2 5:2|1':2 .:2 5:2 .:2 1:2 .:6",ld:{i:'pluck',v:.55},hm:{i:'reed',v:.16,p:.54}},
    B:{c:'4 4m 1 6M 2M 2M 57 57',l:"6:4 4:2 6:2 1':4 6:4|b6:4 4:2 b6:2 1':4 .:4|5:4 3:2 5:2 1':4 5:4|3:4 #1':4 6:8|#4:1 .:1 #4:1 .:1 6:2 2':2 .:2 6:6|#4:1 .:1 #4:1 .:1 6:2 #4:2 .:2 2':6|7:2 2':2 5:2 7:2 4:2 5:2 2:2 4:2|5:2 .:2 5:2 .:2 5:2 6:2 7:2 .:2",ld:{i:'reed',v:.44},pd:{i:'organ',v:.06}}}},
  wild:{k:64,m:'minor',t:160,g:1,parts:{ld:{i:'lead',v:.36,e:.22},bs:{i:'bass',v:.45,l:'R.RRO.RRR.RRO.5.'},cp:{i:'gtr',v:.12,p:-.54,l:'x..x..x.x..x..x.'},pd:{i:'strings',v:.13,p:.45},dr:{b:'drive',v:.396}},
    in:'I',ord:['A','Z','B'],s:{
    I:{c:'1 5M',l:"1':1 7:1 5:1 4:1 3:1 4:1 5:1 7:1 1':1 7:1 5:1 4:1 3:1 2:1 1:2|5:1 .:1 5:1 .:1 #7:1 .:1 #7:1 .:1 2':1 .:1 2':1 .:1 4':4",cr:1,pd:{i:'choir',v:.2}},
    A:{c:'1 1 6 7 1 1 4 5M',l:"1:3 1:1 3:2 1:2 5:4 4:2 3:2|2:2 3:2 1:8 .:4|6:3 6:1 1':2 6:2 3:4 4:2 3:2|2:2 4:2 7:8 .:4|5:3 5:1 1':2 7:2 5:4 4:2 3:2|3:2 5:2 1':6 .:2 3':2 2':2|1':3 1':1 6:2 4:2 6:4 1':4|2':4 #7:4 5:4 .:4",cr:1},
    Z:{c:'1 1 6 7 1 1 4,5M 1',l:"1:3 1:1 3:2 1:2 5:4 4:2 3:2|2:2 3:2 1:8 .:4|6:3 6:1 1':2 6:2 3:4 4:2 3:2|2:2 4:2 7:8 .:4|5:3 5:1 1':2 7:2 5:4 4:2 3:2|3:2 5:2 1':6 .:2 3':2 2':2|1':3 1':1 6:4 #7:4 2':4|1':10 .:6",hm:{i:'reed',v:.22,p:.54},ar:{i:'harpsi',v:.144,p:.72,l:'0121012101210121'}},
    B:{c:'6 7 5 1 4 b2M 5M 5M',l:"1':6 6:2 3:8|2':6 7:2 4:8|7:4 2':4 5:6 7:2|1':6 5:2 3:4 5:4|6:4 4:4 1':4 6:4|b2':8 6:4 4:4|2':2 .:1 2':1 #7:2 .:2 5:2 #7:2 2':4|5:2 .:1 5:1 #7:2 2':2 4':4 .:4",ld:{i:'brass',v:.42},hm:{i:'strings',v:.26,p:.54},cr:1}}},
  trainer:{k:67,m:'minor',t:150,g:1,parts:{ld:{i:'brass',v:.42,e:.2},bs:{i:'slap',v:.44,l:'R..R..R.O..R.5A.|R..R..R.O.O.R.5.'},cp:{i:'organ',v:.156,p:-.54,l:'..x..x....x..x..'},pd:{i:'strings',v:.1,p:.45},dr:{b:'funk',v:.44}},
    in:'I',ord:['A','Z','B'],s:{
    I:{c:'1 5M',l:"5:1 .:1 5:1 .:3 5:1 .:1 1':2 .:2 3':4|2':1 .:1 2':1 .:3 #7:1 .:1 5:2 6:2 #7:4",cr:1},
    A:{c:'1 7 6 7 1 7 6 5M',l:"5:2 .:1 5:1 .:2 5:2 3:2 4:2 5:4|4:2 .:1 4:1 .:2 4:2 2:2 3:2 4:4|3:2 .:1 3:1 .:2 3:2 1:2 2:2 3:4|2:4 4:4 7:6 .:2|1':2 .:1 1':1 .:2 7:2 1':2 5:2 3:4|7:2 .:1 7:1 .:2 6:2 7:2 4:2 2:4|6:3 6:1 1':4 3':6 1':2|2':6 #7:2 5:6 .:2",cr:1},
    Z:{c:'1 7 6 7 1 7 6,5M 1',l:"5:2 .:1 5:1 .:2 5:2 3:2 4:2 5:4|4:2 .:1 4:1 .:2 4:2 2:2 3:2 4:4|3:2 .:1 3:1 .:2 3:2 1:2 2:2 3:4|2:4 4:4 7:6 .:2|1':2 .:1 1':1 .:2 7:2 1':2 5:2 3:4|7:2 .:1 7:1 .:2 6:2 7:2 4:2 2:4|6:3 6:1 1':4 #7:4 2':4|1':10 .:6",ld:{i:'lead',v:.36},hm:{i:'brass',v:.24,p:.54},ar:{i:'pluck',v:.238,p:.72,l:'0..1..2..3..2.1.'}},
    B:{c:'3 7 4 1 3 7 4 5M',l:"5:4 7:8 3':4|2':6 7:2 4:8|4:4 6:8 1':4|5:10 .:2 3:2 4:2|5:4 7:4 3':8|4':6 2':2 7:8|1':3 6:1 4:4 1':3 2':1 1':4|#7:4 2':4 5:8",ld:{i:'lead',v:.38},hm:{i:'strings',v:.28,p:.54},pd:{i:'choir',v:.14,p:-.36},cr:1}}},
  rails:{k:62,m:'major',t:126,g:1,parts:{ld:{i:'ep',v:.4,o:1,e:.24},bs:{i:'round',v:.46,l:'R.R.5.R.R.R.5.6.'},cp:{i:'pluck',v:.14,p:-.5,l:'x..x..x.x..x..x.'},ar:{i:'pluck',v:.12,p:.6,l:'0.1.2.1.3.2.1.2.'},pd:{i:'strings',v:.09,p:.3},dr:{b:'bossa',v:.34}},ord:['A','B'],s:{
    A:{c:'1 6 4 5 1 6 2 5',l:"3:3 5:1 1':4 .:8|7:3 1':1 6:4 .:8|4:3 6:1 1':4 7:2 6:2 5:4|2:4 5:4 .:8|3:3 5:1 1':4 .:4 2':4|3':3 1':1 6:4 .:8|4:2 6:2 1':2 2':2 1':4 6:4|5:12 .:4"},
    B:{c:'4 3 2 1 4 3 2 5',l:"6:4 1':4 .:8|5:4 7:4 .:8|4:2 5:2 6:4 1':8|5:8 3:4 .:4|6:4 1':2 2':2 3':8|2':4 7:4 5:8|4:2 6:2 1':4 2':4 4':4|2':8 .:8",ld:{i:'lead',v:.24}}}},
  rally:{k:64,m:'major',t:172,g:1,parts:{ld:{i:'lead',v:.4,e:.2},bs:{i:'slap',v:.48,l:'R.RRR.R5R.RR5.O.'},cp:{i:'gtr',v:.17,p:-.55,l:'x.xx.x.xx.xx.x.x'},ar:{i:'pluck',v:.17,p:.62,l:'0.2.4.2.0.2.4.3.'},dr:{b:'hard',v:.44}},ord:['A','B'],s:{
    A:{c:'1 1 b7M 4 1 1 b7M,4 1',l:"5:2 5:1 5:1 1':4 7:2 5:2 .:4|3':3 2':1 1':4 5:4 .:4|b7:2 b7:1 b7:1 2':4 1':2 b7:2 .:4|1':3 6:1 4:4 6:4 .:4|5:2 5:1 5:1 1':4 3':2 1':2 .:4|5':3 4':1 3':4 1':4 .:4|2':4 b7:4 1':4 6:4|1':10 .:6",cr:1},
    B:{c:'6 4 1 5 6 4 5 5',l:"1':4 1':2 7:2 6:4 3:4|4:4 6:4 1':8|3':4 2':2 1':2 5:8|7:4 2':4 5:8|1':4 1':2 7:2 6:4 3':4|4':4 3':4 1':8|2':3 2':3 2':2 7:4 5:4|5:2 6:2 7:2 1':2 2':4 .:4",ld:{i:'brass',v:.36},cr:1}}},
  chase:{k:59,m:'minor',t:178,g:1,parts:{ld:{i:'lead',v:.38,e:.2},bs:{i:'growl',v:.5,l:'RRRRRRRRRROR5RR5'},cp:{i:'gtr',v:.17,p:-.6,l:'x.x.xx.x.x.xx.xx'},pd:{i:'choir',v:.2,p:.4},dr:{b:'hard',v:.48}},ord:['A','B'],s:{
    A:{c:'1 1 6 7 1 1 4 5M',l:"1:2 1:1 1:1 3:2 1:2 5:4 .:4|1:2 1:1 1:1 3:2 5:2 7:4 .:4|6:3 5:1 3:4 1':4 .:4|7:3 6:1 4:4 2':4 .:4|1':2 1':1 1':1 7:2 5:2 3:4 .:4|1':2 1':1 1':1 3':2 1':2 5:4 .:4|4':4 3':4 1':4 6:4|#7:4 2':4 5:4 #7:4",cr:1},
    B:{c:'6 7 1 1 6 7 5M 5M',l:"3':6 1':2 6:8|2':6 7:2 4:8|1':4 3':4 5':8|3':2 2':2 1':2 5:2 3:8|3':6 1':2 6:8|4':6 2':2 7:8|#7:3 #7:3 #7:2 2':4 4':4|5':12 .:4",hm:{i:'brass',v:.22,p:.5},cr:1}}},
  cup:{k:62,m:'minor',t:158,g:1,parts:{ld:{i:'brass',v:.44,e:.25},bs:{i:'growl',v:.49,l:'R.RRR.RRR.RRO.5.|R.RRR.RRR.OOR.5.'},cp:{i:'gtr',v:.156,p:-.63,l:'x..x..x-..x.x.x-'},pd:{i:'strings',v:.18,p:.45},dr:{b:'hard',v:.448}},
    in:'I',ord:['A','Z','B','C'],s:{
    I:{c:'1 6 7 5M',l:"1:2 .:1 1:1 5:8 .:4|3:2 .:1 3:1 6:8 .:4|4:2 .:1 4:1 7:8 .:4|5:2 .:1 5:1 #7:2 .:1 #7:1 2':2 .:2 5':4",hm:{i:'brass',v:.3,p:.54},pd:{i:'choir',v:.24},dr:{b:'crowd',v:.504},bs:{l:'R--RR-------R.R.'},cp:0,cr:2},
    A:{c:'1 6 7 1 1 6 4 5M',l:"1:3 1:1 5:6 4:2 3:2 2:2|3:6 1:2 6,:4 1:4|2:3 2:1 4:6 3:2 2:2 7,:2|1:4 3:4 5:6 .:2|1':3 1':1 5:6 4:2 3:2 5:2|6:6 3:2 1':8|6:3 6:1 4:4 1':4 6:4|5:4 #7:4 2':6 .:2",cr:1},
    Z:{c:'1 6 7 1 1 6 4,5M 1',l:"1:3 1:1 5:6 4:2 3:2 2:2|3:6 1:2 6,:4 1:4|2:3 2:1 4:6 3:2 2:2 7,:2|1:4 3:4 5:6 .:2|1':3 1':1 5:6 4:2 3:2 5:2|6:6 3:2 1':8|6:4 1':4 2':4 #7:4|1':12 .:4",hm:{i:'lead',v:.2,p:.54},ar:{i:'harpsi',v:.15,p:.72,l:'0123432101234321'},cr:1},
    B:{c:'3 7 1 6 4 1 b2M 5M',l:"7:6 5:2 3':8|2':6 7:2 4:8|5:4 1':4 3':6 2':2|1':6 3:2 6:8|4:4 6:4 1':4 4':4|3':6 1':2 5:8|b2':6 6:2 4:4 6:4|5:2 .:2 #7:2 .:2 2':2 .:2 4':2 .:2",ld:{i:'lead',v:.38},hm:{i:'brass',v:.26,p:.54},pd:{i:'choir',v:.22,p:-.36},cr:1},
    C:{c:'1 1 7 7 6 6 5M 5M',l:"1':2 .:2 1':2 .:2 5:4 .:4|3:2 4:2 5:4 .:8|7:2 .:2 7:2 .:2 4:4 .:4|2:2 3:2 4:4 .:8|6:2 .:2 6:2 .:2 3:4 .:4|1:2 2:2 3:4 6:8|2:4 5:4 #7:4 2':4|5:2 5:2 #7:2 #7:2 2':2 2':2 4':4",hm:{i:'gtr',v:.13,p:.54},dr:{b:'crowd',v:.504},cp:0,ar:{i:'pluck',v:.21,p:.72,e:.3,l:'0..2..1.0..2..3.'},cr:1}}},
  /* three in a bar: a court dance with teeth */
  queen:{k:61,m:'harmonic',t:144,n:12,g:1,parts:{ld:{i:'choir',v:.44,e:.35},bs:{i:'growl',v:.45,l:'R-----R-5-R-'},cp:{i:'harpsi',v:.17,p:-.54,l:'x...x.x.x.x.'},ar:{i:'harpsi',v:.12,p:.72,l:'012321012321'},dr:{b:'waltz',v:.555}},
    in:'I',ord:['A','Z','B','C'],s:{
    I:{c:'1 b2M 1 5M',l:"1':2 5:2 3:2 1':2 5:2 3:2|b2':2 6:2 4:2 b2':2 6:2 4:2|3':2 1':2 5:2 3':2 1':2 5:2|2':2 7:2 5:2 7:2 2':2 4':2",ld:{i:'harpsi',v:.4},dr:{b:'doom',v:.6},ar:0,cr:1,pd:{i:'choir',v:.26}},
    A:{c:'1 1 4 1 6 b2M 5 5',l:"1:6 5:4 #4:2|5:6 3:4 1:2|6:6 4:4 1:2|5:6 3:6|1':6 6:4 3:2|b2':6 6:4 4:2|2':4 7:4 5:4|5:8 .:4",cr:1},
    Z:{c:'1 1 4 1 6 b2M 5 1',l:"1:6 5:4 #4:2|5:6 3:4 1:2|6:6 4:4 1:2|5:6 3:6|1':6 6:4 3:2|b2':6 6:4 4:2|2':4 7:4 2':4|1':8 .:4",ld:{i:'strings',v:.46},hm:{i:'choir',v:.24,p:.45},cr:1},
    B:{c:'3M b7M 1 5 6 1 b2M 5',l:"b7:6 5:6|2':6 b7:4 4:2|3':6 1':4 5:2|2':8 7:4|1':6 3:4 6:2|5:6 3':6|4':4 b2':4 6:4|5:4 7:4 2':4",ld:{i:'brass',v:.42},hm:{i:'strings',v:.3,p:.54},pd:{i:'choir',v:.2,p:-.36},cr:1},
    C:{c:'1 b2M 1 b2M 4 1 b2M 5',l:"1:2 .:2 1:2 .:2 3:2 .:2|b2:2 .:2 b2:2 .:2 4:2 .:2|3:4 1:2 5:6|6:4 4:2 b2':6|1':4 6:2 4:6|5:4 3:2 1:6|4:4 6:4 b2':4|2':4 7:4 5:4",ld:{i:'bell',v:.44,e:.5},dr:{b:'doom',v:.637},bs:{l:'R-----------'},cp:0,pd:{i:'choir',v:.24,p:-.27}}}},
  /* Linnet's lullaby. Three notes that step down and reach up, answered lower, then the same again and home.
     Everything after this is the same tune: bent (curse, under), let go (farewell), given back (dawn). */
  lullaby:{k:62,m:'major',t:84,n:12,g:1,pure:1,parts:{ld:{i:'box',v:.55,o:1,e:.5},ar:{i:'box',v:.15,p:.4,e:.4,y:62,l:'0...1...2...'}},ord:['A','V'],s:{
    A:{c:LUL_C,l:LUL},
    V:{c:LUL_C,l:LUL,ld:{i:'choir',v:.4,o:0,e:.4},ec:{i:'box',v:.24,o:1,p:-.35},bs:{i:'round',v:.3,l:'R-----------'},pd:{i:'glass',v:.1}}}},
  curse:{k:62,m:'minor',t:50,n:12,g:1,pure:1,wob:[.7,16],parts:{ld:{i:'box',v:.46,o:1,e:.7},ec:{i:'box',v:.26,o:1,d:-46,lag:1,p:.5,e:.5},bs:{i:'growl',v:.3,y:26,l:'R-----------'},pd:{i:'choir',v:.13,y:43,d:-18}},ord:['A','H','V'],s:{
    A:{c:'1 1 b2M 4 1 1 b2M 1',l:LUL_X},
    H:{c:'1 b2M 1 b5M 1 b2M',l:".:12|.:8 b2:4|3:4 2:4 6:4|.:12|b5:12|.:12",ld:{i:'glass',v:.4,o:0,e:.6},ec:{i:'choir',v:.18,o:-1,d:35,lag:2},dr:{b:'pulse',v:.5}},
    V:{c:'1 1 b2M 4 1 1 b2M 1',l:LUL_X,ld:{i:'choir',v:.36,o:-1,d:-12,e:.6},ec:{i:'glass',v:.2,o:1,d:40,lag:1,p:-.5},dr:{b:'pulse',v:.4}}}},
  farewell:{k:62,m:'major',t:66,n:12,g:1,pure:1,once:1,parts:{ld:{i:'piano',v:.6,e:.35}},ord:['A','B','C','D','E'],s:{
    A:{c:'1 3 3 5s 2 2 6 4',l:"3:4 2:4 6:4|5:12|.:12|2:4 1:4 5:4|4:12|.:12|3:4 2:4 6:4|1':12",bs:{i:'piano',v:.26,y:38,l:'............|R-----------|............|............|R-----------|............|............|R-----------'}},
    B:{c:LUL_C,l:"3:4 2:4 6:4|5:8 3:4|2:4 1:4 5:4|4:8 2:4|3:4 2:4 6:4|1':8 7:4|6:4 5:4 2:4|3:12",bs:{i:'piano',v:.3,y:38,l:'R-----------'},ar:{i:'piano',v:.12,y:57,l:'....1...2...'},pd:{i:'strings',v:.07}},
    C:{c:'4 5 3 6 4 5 6 4,5',l:"6:4 1':4 2':4|2':8 7:4|1':4 7:4 5:4|6:12|6:4 1':4 3':4|2':4 7:4 5:4|1':8 6:4|6:6 2':6",hm:{i:'strings',v:.17,p:.4},bs:{i:'piano',v:.38,y:38,l:'R-----5-----'},ar:{i:'piano',v:.17,y:57,l:'0.1.2.3.2.1.'},pd:{i:'strings',v:.13}},
    D:{c:'6 4 5',l:"3:4 2:4 6:4|1':8 7:4|6:4 5:4 2:4",bs:{i:'piano',v:.24,y:38,l:'R-----------'}},
    E:{c:'5 5',l:'.:12|.:12'}}},
  dawn:{k:62,m:'major',t:80,n:12,g:1,pure:1,once:1,free:1,parts:{ld:{i:'box',v:.5,o:1,e:.5},bs:{i:'round',v:.4,l:'R-----5-----'},pd:{i:'strings',v:.12}},ord:['A','B','C','D'],s:{
    A:{c:LUL_C,l:LUL,ec:{i:'ep',v:.22},bs:{v:.3,l:'R-----------'},ar:{i:'glass',v:.09,p:.4,l:'0---1---2---'}},
    B:{c:'4 5 3 6 4 5 6 4,5',l:"6:4 1':4 2':4|2':8 7:4|1':4 7:4 5:4|6:12|6:4 1':4 3':4|2':4 7:4 5:4|1':8 6:4|6:6 2':6",ld:{i:'whistle',v:.44,o:0},ec:{i:'ep',v:.2},ar:{i:'pluck',v:.2,p:.5,e:.3,l:'0.1.2.3.2.1.'},hm:{i:'reed',v:.12,p:-.5}},
    C:{c:LUL_C,l:LUL,ld:{i:'strings',v:.4,o:0},ec:{i:'bell',v:.2,o:1,p:-.3},hm:{i:'choir',v:.2,p:.4},ar:{i:'pluck',v:.18,p:.5,e:.3,l:'0.1.2.3.2.1.'},pd:{i:'choir',v:.1}},
    D:{c:'6 4 5 5 1 1',l:"3:4 2:4 6:4|1':8 7:4|6:4 5:4 2:4|.:12|1:12|.:12",ld:{i:'piano',v:.6,o:0,e:.4},bs:{i:'piano',v:.3,y:38,l:'R-----------|R-----------|R-----------|............|R-----------|............'},pd:0}}},
  /* what is under the arena: the lullaby with its mouth open. Halfway it nearly remembers itself (D), and cannot */
  under:{k:62,m:'minor',t:176,n:12,g:1,pure:1,wob:[.9,6],parts:{ld:{i:'brass',v:.42,e:.2},ec:{i:'gtr',v:.13,o:-1,p:.35},bs:{i:'growl',v:.46,y:30,l:'R.RR.RR.RR.R|R.RR.RR.O.5.'},cp:{i:'gtr',v:.11,p:-.55,y:50,l:'x-....x-....'},pd:{i:'choir',v:.14,p:.3},dr:{b:'maul',v:.5}},
    in:'I',ord:['A','R','B','C','D','R'],s:{
    I:{c:'1 1 b2M 5M',l:"3:4 2:4 6:4|5:8 3:4|2:4 1:4 b5:4|4:4 b2:4 #7,:4",ld:{i:'box',v:.5,o:1,e:.5},ec:{i:'box',v:.26,o:1,d:-40,lag:1},bs:{l:'R-----------'},cp:0,dr:{b:'doom',v:.6}},
    A:{c:'1 1 b2M 4 6 1 b2M 1',l:LUL_X,hm:{i:'lead',v:.17,p:.5},cr:1},
    R:{c:'1 1 b2M b2M 1 1 b5M 5M',l:"3:2 2:2 6:2 5:6|.:12|3:2 2:2 6:2 4:6|.:12|1':2 #7:2 3':2 2':6|.:6 b5:2 5:2 b5:2|b5:4 1':4 b3':4|2':4 #7:4 5:4",ld:{i:'lead',v:.36},ar:{i:'harpsi',v:.12,p:.7,l:'012321012321'},cr:1},
    B:{c:'1 5 6 1 5 6 b5M 4',l:"3:12|2:12|6:12|5:12|2:12|1:12|b5:12|4:12",ld:{i:'choir',v:.46,o:0,e:.4},ec:{i:'brass',v:.3,o:-1,d:0,p:-.3},ar:{i:'harpsi',v:.14,p:.7,l:'012321012321'},cr:1},
    C:{c:'1 1 b2M 4 1 1 b2M 1',l:LUL_X,ld:{i:'box',v:.55,o:1,e:.6},ec:{i:'choir',v:.24,o:-1,d:30,lag:1},bs:{l:'R-----------'},cp:0,dr:{b:'doom',v:.62}},
    D:{c:'1M 1M 5s 4M 4M 4M b2M 5M',l:"#3:4 2:4 #6:4|5:8 #3:4|2:4 1:4 5:4|4:8 2:4|#3:4 2:4 #6:4|1':8 #7:4|6:4 b5:4 b2:4|#7,:12",ld:{i:'strings',v:.46},ec:{i:'choir',v:.3,o:0,d:0},hm:{i:'brass',v:.18,p:.5},cr:1}}},
  /* stingers: played once */
  win:{k:60,m:'major',t:150,g:1,one:.78,parts:{ld:{i:'brass',v:.42,e:.3},hm:{i:'lead',v:.2,p:.54},bs:{i:'bass',v:.43,l:'R.R.R.R.R.R.R.R.'},pd:{i:'strings',v:.2,p:-.36},dr:{b:'pop',v:.525}},ord:['A'],s:{A:{c:'1 4,5 1',l:"5:3 5:1 1':4 7:2 1':2 3':4|1':3 6:1 4:4 5:2 7:2 2':4|1':10 .:6",cr:1}}},
  /* what the fanfare turns into, for as long as you stand there enjoying it */
  spoils:{k:60,m:'major',t:116,w:.3,g:1,parts:{ld:{i:'ep',v:.46,o:1,e:.3},bs:{i:'bass',v:.42,l:'R...R.5.R...5.R.'},cp:{i:'organ',v:.11,p:-.5,l:'..x...x...x...x.'},ar:{i:'marimba',v:.2,p:.6,l:'0.2.3.2.4.2.3.2.'},pd:{i:'strings',v:.13,p:-.36},dr:{b:'pop',v:.36}},ord:['A','B'],s:{
    A:{c:'1 6 4 5 1 6 4,5 1',l:"5:3 5:1 1':4 7:2 5:2 .:4|6:3 1':3 6:2 5:4 .:4|4:3 4:1 6:4 1':2 6:2 .:4|5:3 7:3 2':2 7:4 .:4|5:3 5:1 1':4 3':2 1':2 .:4|6:3 1':3 3':2 1':4 .:4|6:4 5:4 4:4 2:4|1:10 .:6"},
    B:{c:'4 5 3 6 4 5 1 1',l:"6:4 1':4 6:2 4:2 .:4|7:4 5:4 7:2 2':2 .:4|5:6 3:2 5:4 .:4|1':6 6:2 3:4 .:4|4:2 6:2 1':4 6:4 .:4|2':4 7:4 5:4 .:4|1':8 5:4 .:4|1':4 .:12",ld:{i:'whistle',v:.36,o:1}}}},
  lose:{k:57,m:'minor',t:84,g:1,one:.8,parts:{ld:{i:'reed',v:.4,e:.5},bs:{i:'round',v:.4,l:'R-------R-------'},pd:{i:'strings',v:.192}},ord:['A'],s:{A:{c:'6,4 1',l:"3:4 1:4 6:4 4:2 2:2|1:12 .:4"}}},
  seal:{k:60,m:'major',t:138,g:1,one:.95,parts:{ld:{i:'bell',v:.5,e:.5},ar:{i:'box',v:.24,p:.63,l:'0.1.2.3.4.3.4.5.'},bs:{i:'round',v:.47,l:'R-------R-------'},pd:{i:'glass',v:.192}},ord:['A'],s:{A:{c:'4 5 1',l:"6:2 1':2 4':6 1':2 6:4|2':2 7:2 5:4 7:4 2':4|3':3 5':1 1':10 .:2"}}},
  hatch:{k:65,m:'major',t:122,w:.3,g:1,one:.95,parts:{ld:{i:'box',v:.58,o:1,e:.45},hm:{i:'whistle',v:.22,o:1,p:.54},bs:{i:'round',v:.43,l:'R---5---R---5---'},cp:{i:'ep',v:.2,p:-.54,l:'....x-......x-..'},dr:{b:'soft',v:.5}},ord:['A'],s:{A:{c:'1 4,5 1',l:"1:2 .:2 3:2 .:2 5:3 6:1 5:4|6:2 .:2 1':2 .:2 7:2 2':2 7:4|1':10 .:6"}}}
};
/* after dark: the same tune, slower, on softer instruments and nearly without drums */
const DARK={lead:'whistle',brass:'glass',reed:'ep',pluck:'box',whistle:'ep',bell:'box',harpsi:'box',growl:'round',bass:'round',slap:'round',gtr:'glass',organ:'glass',marimba:'box',box:'box',choir:'choir'};
for(const n of Object.keys(SONGS))if(n==='town'||n==='city'||n.startsWith('field-')){
  const q=SONGS[n],soft=p=>{const o={};for(const k in p){const x=p[k];o[k]=k==='dr'?(x?{b:'soft',v:.34}:x):x&&x.i?{...x,i:DARK[x.i]||x.i,v:x.v*(k==='ld'?1:k==='bs'?.9:.85),e:Math.max(x.e||0,k==='ld'||k==='ar'?.5:0)}:x}return o};
  const s={};for(const k in q.s)s[k]={...soft(q.s[k]),cr:0};const P=soft(q.parts);if(P.bs)P.bs.l='R-------5-------';if(!P.pd)P.pd={i:'glass',v:.14};
  SONGS[n+'-night']={...q,t:Math.round(q.t*.84),parts:P,s};
}
/* mix levels, measured from offline renders so that every song sits where it should */
const LEVEL={title:.94,town:.75,city:.82,'field-meadow':.76,'field-marsh':.75,'field-badlands':.91,'field-storm':.91,'field-gloom':.89,'field-frost':.83,spoils:.8,rally:.8,rails:.74,chase:.85,indoor:.78,lullaby:1.2,curse:1.18,farewell:1.05,dawn:1,under:.88,corner:.9,wild:1.01,trainer:1.05,cup:1.08,queen:1.02,win:1.15,lose:1.15,seal:1.05,hatch:1.06,
  'town-night':.73,'city-night':.71,'field-meadow-night':.76,'field-marsh-night':.81,'field-badlands-night':.81,'field-storm-night':.72,'field-gloom-night':.79,'field-frost-night':.87};
for(const n in LEVEL)if(SONGS[n])SONGS[n].g=LEVEL[n];

/* ---------- turning a song into a list of notes ---------- */
const degree=(m,d)=>{const i=d-1;return MODE[m][(i%7+7)%7]+12*Math.floor(i/7)};
function chordOf(q,s){
  const x=/^([b#]?)([1-7])([Mms]?)(7?)$/.exec(s);if(!x)throw Error('chord '+s);
  const d=+x[2],r=degree(q.m,d)+(x[1]==='b'?-1:x[1]==='#'?1:0)-(x[1]==='b'&&MODE[q.m][d-1]<(MODE.major[d-1])?-1:0),up=k=>degree(q.m,d+k)-degree(q.m,d);
  const t=x[3]==='M'?[0,4,7]:x[3]==='m'?[0,3,7]:x[3]==='s'?[0,5,7]:[0,up(2),up(4)];if(x[4])t.push(x[3]==='M'?10:up(6));return{r,t};
}
function noteOf(q,s){const x=/^([b#]?)([1-7])([',]*)$/.exec(s);if(!x)throw Error('note '+s);let p=degree(q.m,+x[2])+(x[1]==='b'?(MODE[q.m][x[2]-1]<MODE.major[x[2]-1]?0:-1):x[1]==='#'?1:0);for(const c of x[3])p+=c==="'"?12:-12;return p}
const VEL={x:1,o:.6,'-':.32};
/* each pattern step: how long the note that starts there lasts */
const held=(l,i)=>{let n=1;while(i+n<l.length&&l[i+n]==='-')n++;return n};
const compiled=new Map();
function compile(name){
  let C=compiled.get(name);if(C)return C;const q=SONGS[name],n=q.n||16,order=[...(q.in?[q.in]:[]),...q.ord],ev=[],names=[],strips={};let bar=0,loopFrom=0;
  const strip=(sec,k,p)=>{const id=k+'|'+p.i+'|'+(p.b||'')+'|'+p.v+'|'+(p.d||0);if(!strips[id]){strips[id]={d:p.d||0,v:p.v,p:p.p||0,e:p.e||0,i:names.length,top:k==='ld'||k==='bs'};names.push(id)}return strips[id].i};
  const add=(at,i,m,v,d,s)=>{(ev[at]||(ev[at]=[])).push({i,m,v,d,s})};
  order.forEach((sn,oi)=>{
    const s=q.s[sn],P={};for(const k of['ld','ec','hm','bs','cp','ar','pd','dr']){const a=q.parts[k],b=s[k];P[k]=b===0?null:b?{...(a||{}),...b}:a||null}
    if(oi===(q.in?1:0))loopFrom=bar*n;
    const ch=s.c.split(' ').map(b=>b.split(',').map(c=>chordOf(q,c))),B=ch.length,at0=bar*n,at=(b,i)=>at0+b*n+i,cAt=(b,i)=>ch[b][Math.min(ch[b].length-1,Math.floor(i/n*ch[b].length))];
    const next=b=>b+1<B?ch[b+1][0]:chordOf(q,(q.s[order[oi+1]]||q.s[q.ord[0]]).c.split(' ')[0].split(',')[0]);
    const tones=(c,lo,cnt)=>{const out=[];for(let m=lo;out.length<cnt;m++)if(c.t.some(t=>((q.k+c.r+t-m)%12+12)%12===0))out.push(m);return out};
    /* lead, and a harmony on chord notes below its longer notes */
    const bars=s.l.split('|');if(bars.length!==B)throw Error(name+sn+' bars '+bars.length+'/'+B);
    bars.forEach((b,bi)=>{let i=0;for(const tk of b.trim().split(/\s+/)){const[a,l]=tk.split(':'),d=+l;if(!d)throw Error(name+sn+bi+tk);
      if(a!=='.'){const m=q.k+noteOf(q,a);if(P.ld)add(at(bi,i),P.ld.i,m+12*(P.ld.o||0),(i%4===0?1:.88)*(d===1?.85:1),d*.94,strip(sn,'ld',P.ld));
        if(P.ec)add(at(bi,i)+(P.ec.lag||0),P.ec.i,m+12*(P.ec.o||0),i%4===0?1:.88,d*.94,strip(sn,'ec',P.ec));
        if(P.hm&&d>=2){const c=cAt(bi,i),w=c.t.map(t=>q.k+c.r+t);let h=null;for(let x=m-3;x>m-10;x--)if(w.some(t=>((t-x)%12+12)%12===0)){h=x;break}if(h!==null)add(at(bi,i),P.hm.i,h+12*(P.hm.o||0),.9,d*.94,strip(sn,'hm',P.hm))}}
      i+=d}if(i!==n)throw Error(name+' '+sn+' bar '+(bi+1)+' has '+i)});
    const pat=(p,b)=>{const l=p.l.split('|');return l[b%l.length]};
    for(let b=0;b<B;b++){
      if(P.bs){const l=pat(P.bs,b);for(let i=0;i<n;i++){const c=l[i];if(c==='.'||c==='-'||!c)continue;const h=cAt(b,i),lo=P.bs.y||34;let r=q.k+h.r;while(r>=lo+12)r-=12;while(r<lo)r+=12;
          let m=r;if(c==='O')m=r+12;else if(c==='5')m=r+h.t[2]>lo+16?r+h.t[2]-12:r+h.t[2];else if(c==='A'){let t=q.k+next(b).r;while(t>=lo+12)t-=12;while(t<lo)t+=12;const sc=MODE[q.m].map(x=>(x+q.k)%12);m=t-1;while(!sc.includes(m%12))m--;if(Math.abs(m-r)<1||h.t.some(x=>{const z=Math.abs((h.r+q.k+x-m)%12);return z===1||z===11}))m=r}
          add(at(b,i),P.bs.i,m,i%8===0?1:.86,held(l,i)*.92,strip(sn,'bs',P.bs))}}
      if(P.cp){const l=pat(P.cp,b);for(let i=0;i<n;i++)if(l[i]==='x'){const h=cAt(b,i);for(const m of tones(h,P.cp.y||55,h.t.length))add(at(b,i),P.cp.i,m,i%4===0?1:.85,held(l,i)*.85,strip(sn,'cp',P.cp))}}
      if(P.ar){const l=pat(P.ar,b);for(let i=0;i<n;i++)if(l[i]>='0'&&l[i]<='7'){const t=tones(cAt(b,i),P.ar.y||64,8);add(at(b,i),P.ar.i,t[+l[i]],i%4===0?1:.8,held(l,i)+.6,strip(sn,'ar',P.ar))}}
      if(P.pd){const k=ch[b].length;ch[b].forEach((h,j)=>{for(const m of tones(h,P.pd.y||57,h.t.length))add(at(b,Math.floor(j*n/k)),P.pd.i,m,1,n/k*.98,strip(sn,'pd',P.pd))})}
      if(P.dr){const D=BEAT[P.dr.b],id=k=>strip(sn,'dr',{i:'',b:DP[k]||0,v:P.dr.v,p:DP[k]||0}),last=b===B-1&&B>3&&!q.one&&P.dr.b!=='soft',cut=last?n-4:n;
        for(const k in D){const l=pat({l:D[k]},b);for(let i=0;i<n;i++)if(VEL[l[i]]&&(i<cut||k==='k'||k==='h'))add(at(b,i),k,0,VEL[l[i]],0,id(k))}
        if(last)[['s',0],['s',1],['T',2],['t',3]].forEach(([k,j])=>add(at(b,cut+j),k,0,.7+j*.1,0,id(k)));
        if(s.cr&&b===0||s.cr===2)add(at(b,0),'y',0,1,0,id('y'))}
    }
    bar+=B;
  });
  C={name,q,n,ev,len:bar*n,from:loopFrom,strips:Object.values(strips),ids:names,sd:60/q.t/4};compiled.set(name,C);return C;
}
/* swing pushes the off-beats later without moving the beat */
const warp=(q,i)=>{const w=q.w||0,b=i&3;return i+(b===2?w*1.3:b?w*.65:0)};

/* ---------- playing: works the same on a live or an offline AudioContext ---------- */
let bank=new Map(),bankCtx=null;
const rootOf=m=>Math.max(36,Math.min(84,Math.round(m/12)*12));
function bufOf(ctx,i,m){
  if(bankCtx!==ctx){bank=new Map();bankCtx=ctx}
  const isD=!INS[i],r=isD?0:rootOf(m),key=i+r;let b=bank.get(key);if(b)return b;
  const s=isD?drum(i):sample(i,r),a=ctx.createBuffer(1,s.d.length,SR);a.getChannelData(0).set(s.d);b={a,f:s.f,la:s.a,lb:s.b};bank.set(key,b);return b;
}
const MAXV=60;   /* counts notes already queued; past this only lead, bass and kick get in */
function open(ctx,dest,name,o={}){
  const C=compile(name),out=ctx.createGain(),t=o.at??ctx.currentTime+.04;
  const I={C,ctx,out,t0:t,i:0,ends:[],live:new Set(),dead:0,nodes:[out]};
  const dl=ctx.createDelay(1.2),fb=ctx.createGain(),lp=ctx.createBiquadFilter();dl.delayTime.value=Math.min(1.1,C.sd*3);fb.gain.value=.34;lp.type='lowpass';lp.frequency.value=2600;dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(out);I.nodes.push(dl,fb,lp);
  I.st=C.strips.map(s=>{const g=ctx.createGain();g.gain.value=s.v*C.q.g;let end=g;if(s.p&&ctx.createStereoPanner){end=ctx.createStereoPanner();end.pan.value=s.p;g.connect(end);I.nodes.push(end)}end.connect(out);if(s.e){const e=ctx.createGain();e.gain.value=s.e*.55;g.connect(e);e.connect(dl);I.nodes.push(e)}I.nodes.push(g);return g});
  if(o.bar&&!C.q.one){const k=C.from+(o.bar*C.n)%(C.len-C.from);I.i=k;I.t0=t-k*C.sd}
  const g=out.gain;if(o.fade){g.setValueAtTime(0,t);g.linearRampToValueAtTime(1,t+o.fade)}else g.setValueAtTime(1,t);
  out.connect(dest);return I;
}
function play1(I,e,t){
  const{ctx,C}=I,b=bufOf(ctx,e.i,e.m),s=ctx.createBufferSource(),st=I.st[e.s];s.buffer=b.a;const g=ctx.createGain();let end;
  if(b.f){
    const E=INS[e.i].e,d=e.d*C.sd,a=Math.min(E[0],d*.6);s.loop=true;s.loopStart=b.la;s.loopEnd=b.lb;const dr=C.q.pure||typeof dread!=='function'?0:dread(),sw=C.q.wob;s.playbackRate.value=440*Math.pow(2,(e.m-69-dr*.5+((C.strips[e.s].d||0)+(sw?Math.sin(t*sw[0]+e.s)*sw[1]:0))/100)/12)/b.f*(dr>1?1+Math.sin(t*.9)*.0035*dr:1);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.v,t+a);g.gain.setTargetAtTime(e.v*E[2],t+a,E[1]);g.gain.setTargetAtTime(0,t+d,E[3]);end=t+d+E[3]*4;
  }else{g.gain.setValueAtTime(e.v*DV[e.i],t);end=t+b.a.duration}
  s.connect(g);g.connect(st);I.live.add(s);s.onended=()=>{I.live.delete(s);g.disconnect()};s.start(t);s.stop(end);I.ends.push(end);
}
/* schedule everything that starts before a given time */
function pump(I,until){
  const{C}=I;if(I.dead||I.record)return;
  const now=I.ctx.currentTime;let k=0;for(const x of I.ends)if(x>now)I.ends[k++]=x;I.ends.length=k;
  for(;;){
    if(I.i>=C.len){if(C.q.one){I.done=I.t0+C.len*C.sd;return}if(C.q.once){I.fin=I.fin||I.t0+C.len*C.sd;return}I.i=C.from;I.t0+=(C.len-C.from)*C.sd}
    let t=I.t0+warp(C.q,I.i)*C.sd;if(t>=until)return;
    /* the page was busy: slip the whole tune later instead of rushing to catch up */
    if(t<now-.01&&!I.off){I.t0+=now+.03-t;t=now+.03}
    const E=C.ev[I.i];if(E)for(const e of E)if(I.off||I.ends.length<MAXV||C.strips[e.s].top||e.i==='k')play1(I,e,t);
    I.i++;
  }
}
function close(I,f=.5){
  if(!I||I.dead)return;I.dead=1;const t=I.ctx.currentTime,g=I.out.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{const v=g.value;g.cancelScheduledValues(t);g.setValueAtTime(v,t)}
  g.linearRampToValueAtTime(0,t+f);for(const s of I.live)try{s.stop(t+f+.02)}catch(e){}
  setTimeout(()=>{for(const s of I.live){s.onended=null;try{s.disconnect()}catch(e){}}I.live.clear();for(const n of I.nodes)n.disconnect()},f*1000+400);
}

/* ---------- the live side ---------- */
const VOL={off:0,low:.42,normal:1},MASTER=.13;
let bus=null,duck=null,cur=null,curName='',sting=null,stingEnd=0,timer=0,want='',since=0,hold=0,crySeen=0,ducked=0,pin=false,hidden=false,places={},lastVol=-1,warm=null;
const prefs=()=>S||(typeof pending!=='undefined'&&pending)||null;
const volume=()=>{const p=prefs();return p&&p.mute?0:VOL[p&&p.music]??1};
const barOf=I=>{const C=I.C,k=Math.round((I.ctx.currentTime-I.t0)/C.sd);let q=k<C.from?0:(k-C.from)%(C.len-C.from);if(q<0)q=0;return Math.floor(q/C.n)};
const remember=()=>{if(cur&&!cur.C.q.one&&!cur.C.q.once)places[cur.C.q.f||curName]={b:barOf(cur),t:bpMusicTime()}};
function ready(){
  if(!AC||AC.state!=='running')return false;
  if(!bus){bus=AC.createGain();duck=AC.createGain();bus.gain.value=0;duck.connect(bus);bus.connect(aOut());lastVol=-1}
  return true;
}
/* everything is quiet: no nodes, no timer */
function rest(f){remember();close(cur,f);cur=null;curName='';if(sting){close(sting,f);sting=null}if(timer){clearInterval(timer);timer=0}}
const beat=()=>{if(bpPaused())return;const u=AC.currentTime+.4;if(cur)pump(cur,u);if(sting)pump(sting,u);if(!warm){warm=[];const seen=new Set();for(const n of['wild','trainer','field-meadow','town','win','lose','seal','hatch',...Object.keys(SONGS)])for(const E of compile(n).ev)for(const e of E||[]){const k=e.i+(INS[e.i]?rootOf(e.m):'');if(!seen.has(k)){seen.add(k);warm.push(e)}}}else if(warm.length){let e;while(warm.length&&bank.has((e=warm.shift()).i+(INS[e.i]?rootOf(e.m):0)));if(e)bufOf(AC,e.i,e.m)}};
// Local record scripts allow double-clicking index.html without a fetch server.
// Decoded loops share the game's volume, pause, ducking and release graph.
// Measured means: Breakaway -17.6 dB and RedlineTitle -17.9 dB, these four about -7 dB. This brings them level.
const RECORD_LEVEL={Afterlight:.28,IronTide:.3,Redline:.3,Skywire:.29};
const records=new Map();
function recordFor(name){
  if(name==='title')return 'RedlineTitle';
  if(name==='wild'||name==='trainer')return 'Breakaway';
  return name==='cup'?'Afterlight':'IronTide';
}
function recordLoad(ctx,key){
  if(!records.has(key))records.set(key,new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='music/'+key+'.js';
    script.onerror=()=>reject(new Error(key));
    script.onload=()=>{script.remove();if(!script.take)return reject(new Error(key));
      const [n,data]=script.take;
      ctx.decodeAudioData(Uint8Array.from(atob(data),ch=>ch.charCodeAt(0)).buffer)
        .then(buffer=>resolve({buffer,duration:n/48000})).catch(reject)};
    document.head.append(script);
  }));
  return records.get(key);
}
function recordStart(I,name){
  const key=recordFor(name);I.record=key;
  recordLoad(I.ctx,key).then(({buffer,duration})=>{
    if(I.dead)return;
    const source=I.ctx.createBufferSource();
    source.buffer=buffer;source.loop=true;
    source.loopStart=Math.max(0,Math.min(1105/48000,buffer.duration-duration));
    source.loopEnd=Math.min(buffer.duration,source.loopStart+duration);
    const level=I.ctx.createGain();level.gain.value=RECORD_LEVEL[key]||1;source.connect(level);level.connect(I.out);I.live.add(source);I.nodes.push(source,level);
    source.start(I.ctx.currentTime,source.loopStart);
  }).catch(()=>{I.record=null;I.t0=I.ctx.currentTime+.03});
}
const HARD=/^(wild|trainer|cup|queen|under)$/;
function start(name){
  const hard=HARD.test(name),fam=SONGS[name].f||name,same=cur&&(cur.C.q.f||curName)===fam,p=places[fam],from=curName;remember();
  close(cur,hard?.05:.5);const bar=hard?0:same?places[fam].b+1:p&&bpMusicTime()-p.t<180000?p.b:0;
  cur=open(AC,duck,name,{fade:hard?0:from||p?.5:.12,bar});if(hard||name==='title')recordStart(cur,name);curName=name;since=bpMusicTime();if(!timer)timer=setInterval(beat,90);pump(cur,AC.currentTime+.25);
}
/* a short tune of its own; the song steps aside and comes back after it */
function stinger(name){
  if(!ready()||!volume()||hidden)return;const C=compile(name);if(sting)close(sting,.05);remember();close(cur,.3);cur=null;curName='';
  sting=open(AC,duck,name,{at:AC.currentTime+C.q.one});stingEnd=bpMusicTime()+(C.q.one+C.len*C.sd)*1000-250;if(!timer)timer=setInterval(beat,90);
}
function go(name){
  if(sting){if(bpMusicTime()<stingEnd&&!HARD.test(name))return;close(sting,HARD.test(name)?.05:.6);sting=null}
  if(name!==curName)start(name);
}
function music(name){
  if(!name||name==='auto'){pin=false;return}
  if(!SONGS[name])return;if(SONGS[name].one){stinger(name);return}
  pin=true;want=name;if(ready()&&volume()&&!hidden)go(name);
}
function musicStop(){pin=true;want='';if(AC)rest(.5)}
let night=false,ended=null,after=null;   /* after: {win, steps, t} from the end of a battle until the player walks on */   /* ended: the battle whose closing tune has already played */
function pickSong(){
  if(typeof B!=='undefined'&&B&&B!==ended){const o=B.opt||{};return o.under||o.story&&o.boss?'under':o.queen?'queen':o.stadium||o.boss?'cup':o.trainer?'trainer':'wild'}
  if(!S||!W||mode==='title'){after=null;return'title'}
  if(after){
    if(typeof B!=='undefined'&&B&&B===ended&&!after.win)return'';   /* beaten: let it be quiet until the picture changes */
    if(after.win&&!after.story&&S.steps===after.steps&&bpMusicTime()-after.t<60000)return'spoils';
    if(!(typeof B!=='undefined'&&B&&B===ended))after=null;else return'';
  }
  if(S.made&&S.made.brutal&&S.end!=='hold')return'curse';
  if(room){const k=room.b&&room.b.k;if(k==='gstreet'||k==='gflat'||room.b&&room.b.gh)return'under';if(k==='tale'){const c=room.b.city,h=S.tale&&S.tale[c]&&!room.b.again;return h?'town':c==='u'?'corner':room.hu&&!room.hu.on?'':'field-gloom-night'}if(k==='plat'||k==='car')return'rails';if(k==='dist'){const n=nightness();night=(night?n>.35:n>.6)||dread()>=3;return'city'+(night?'-night':'')}return k==='arcade'?'corner':'indoor'}
  const n=nightness();night=(night?n>.35:n>.6)||typeof dread==='function'&&dread()>=3;const t=W.townAt(S.x,S.y);
  return(t?t.city?'city':'town':'field-'+(BIOMES[W.biome(S.x,S.y)].mu||W.biome(S.x,S.y)))+(night?'-night':'');
}
function musicTick(){
  if(!AC)return;const now=bpMusicTime(),v=volume();
  if(!v||hidden){if(cur||sting)rest(.15);return}
  if(!ready())return;
  if(v!==lastVol){lastVol=v;bus.gain.setTargetAtTime(v*MASTER,AC.currentTime,.05)}
  /* step back while a monster is calling */
  if(cryLast!==crySeen){crySeen=cryLast;ducked=now+800;duck.gain.cancelScheduledValues(AC.currentTime);duck.gain.setTargetAtTime(.7,AC.currentTime,.03)}
  else if(ducked&&now>ducked){ducked=0;duck.gain.setTargetAtTime(1,AC.currentTime,.14)}
  if(pin){if(want&&cur&&curName===want&&cur.fin&&cur.C.q.free&&AC.currentTime>cur.fin+2.5)pin=false;else{if(want)go(want);return}}
  const n=pickSong();if(!n){want='';return}if(n===curName){want=n;return}
  if(n!==want){want=n;hold=now}
  if(n==='spoils'&&sting&&now<stingEnd)return;
  /* walking along a border should not flip the tune back and forth */
  const out=/^(field|town|city)/;if(out.test(n)&&out.test(curName)&&(now-hold<900||now-since<5000))return;
  go(n);
}
function musicCue(k,x){
  const n=k==='lock'?x===3&&arena.hoop&&'seal':(k==='win'||k==='lose')&&k;if(!n||!B||B===ended||!arena.on)return;if(n!=='seal'&&B.b.over!==n)return;   /* only when the whole battle is decided */
  if(n==='seal'){ended=B;after={win:1,steps:S.steps,t:bpMusicTime()};stinger(n);return}
  const o=B.opt||{};ended=B;after={win:n==='win',steps:S.steps,t:bpMusicTime(),story:o.story};if(o.story&&o.boss&&n==='win'){rest(1.2);return}   /* nobody cheers under the dome */
  stinger(n);
}
if(typeof document!=='undefined'){
  /* browsers only allow sound after a tap or a key */
  const wake=()=>{if(bpPaused()||!volume())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();THR.load(),CLP.load()}catch(e){}};
  for(const k of['pointerdown','keydown','touchend'])addEventListener(k,wake,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{hidden=document.hidden;if(hidden&&AC)rest(.12)});
}
return{music,musicStop,musicTick,musicCue,MUSIC:{recordFor,recordLoad,SONGS,INS,DRUM,DV,MODE,LEVEL,SR,MASTER,compile,sample,drum,rootOf,warp,open,pump,close,pick:pickSong,auto(){music('auto')},get state(){return{song:curName,sting:!!sting,voices:cur?cur.live.size:0,bank:bank.size,warm:warm?warm.length:-1,timer:!!timer,duck:duck?duck.gain.value:1,vol:bus?bus.gain.value:0,places}}}};
})();
