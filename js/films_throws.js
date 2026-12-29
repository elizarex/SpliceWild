/* films: throws and counters. Seven throws, three counters.
   Places may be written as functions of h, the two bodies as measured when the film starts, so hands and backs meet whatever the sizes:
   h.k how many heights one step along the line is, h.A h.V how tall each is, h.a h.v how high their middles are (all in the unit of y). */
const kjGo=(f,free='')=>f.ev(0,'fx',q=>{
  const A=topOf(q.s)/q.H,V=topOf(q.v)/q.H,h={k:q.R/q.H,A,V,a:A/2,v:V/2},D={...q.D};
  for(const w of['A','V'])D[w]={...D[w],p:D[w].p.map(k=>k.map(x=>typeof x==='function'?x(h):x))};q.D=D;
  for(const w of['A','V'])if(!free.includes(w))kjLock(q,w)});
/* nobody turns round by himself while somebody goes over his head */
const kjLock=(q,w)=>{const v=w==='A'?Math.atan2(q.u[0],q.u[1]):Math.atan2(-q.u[0],-q.u[1]);Object.defineProperty(q,'f'+w,{get:()=>v,set(){},configurable:true})};
/* a steady path: n points of fn(u) → [a,n,y] */
const kjPath=(f,w,t0,t1,n,fn)=>{for(let i=0;i<=n;i++){const u=i/n,g=j=>h=>fn(u,h)[j];f.at(w,t0+(t1-t0)*u,g(0),g(1),g(2),'l')}};
/* two bodies locked together, turning over forwards round one middle. th(u) angle, C(u,h) → [a, height of the middle] */
const kjWheel=(f,t0,t1,n,th,C,D=.8)=>{const s=(w,sg)=>kjPath(f,w,t0,t1,n,(u,h)=>{const c=C(u,h),x=th(u),m=w==='A'?h.a:h.v;return[c[0]-sg*Math.cos(x)*D/2/h.k,0,c[1]+sg*Math.sin(x)*D/2-m*(1-.45*Math.abs(Math.sin(x)))]});s('A',1);s('V',-1);
  for(let i=0;i<=n;i++){const u=i/n,t=t0+(t1-t0)*u;f.rot('A',t,0,th(u),0,'l').rot('V',t,0,-th(u),0,'l')}};
/* down for good, on the back, out of whatever turn it was in */
const kjFall=(f,t,ms=900)=>f.rot('V',t,0,0,0,'j').act('V',t,'kjFlat',ms,{keep:1,xf:.001});
/* the rig turns about a point that is too low in a big body and too high in a small one; kjMid puts the real middle back.
   c is how upright it is, 1 on its feet, -1 on its head. low also lets a level body lie down on the ground instead of above it */
const kjMid=(r,c)=>(r.mid||.6)*((r.n||1)-1)*(1-c);
{const low=r=>{const x=r.xo;if(!x)return 0;const c=Math.cos(x.rx)*Math.cos(x.rz);return kjMid(r,c)-(r.mid||.6)*(r.n||1)*.45*(1-Math.abs(c))},C=(n,L,face,w=0)=>{CLIPS[n]=(p,o,r)=>{KP(p,o,L,face);o.y+=low(r);if(w){const q=Math.sin(r.t*w);o.aR+=q*.22;o.aL-=q*.22;o.lA+=q*.2;o.lB-=q*.2}};HITP[n]=.3};

/* the one it happens to: nothing in these turns the body, the film does that */
C('kjRag',[[0,{aR:-2.6,aL:-2.4,oR:.5,oL:.6,eR:.3,eL:.4,lA:-.25,lB:.1,kA:.4,kB:.6,hx:-.2,jaw:.9}],[1,{aR:-2.8,aL:-2.6,oR:.6,oL:.5,eR:.2,eL:.3,lA:-.1,lB:-.3,kA:.5,kB:.3,hx:.1,jaw:.9}]],'shock',26);
C('kjKick',[[0,{aR:-1.7,aL:-1.5,oR:.5,oL:.5,eR:.8,eL:.8,lA:-.2,lB:.2,kA:.7,kB:.7,hx:-.2,jaw:.7}],[1,{aR:-1.7,aL:-1.5,oR:.5,oL:.5,eR:.8,eL:.8,lA:-.2,lB:.2,kA:.7,kB:.7,hx:-.1,jaw:.7}]],'hurt',22);
C('kjBlind',[[0,{aR:-2.7,aL:-2.7,eR:1.3,eL:1.3,oR:.2,oL:.2,s:-.1,lA:-.5,lB:.4,kA:.7,kB:.4,jaw:.8}],[1,{aR:-2.7,aL:-2.7,eR:1.2,eL:1.2,oR:.3,oL:.3,s:-.12,lA:.5,lB:-.4,kA:.5,kB:.7,jaw:.8}]],'dizzy',19);
CLIPS.kjFlat=(p,o,r)=>{KP(p,o,[[0,{rx:-1.5,s:-.28,aR:-2.3,oR:.8,aL:-2.1,oL:.9,lA:-1,kA:.5,lB:-.7,kB:.9}],[.2,{rx:-1.5,s:-.1,aR:-2.6,oR:1,aL:-2.4,oL:1.1,eR:.3,eL:.4,lA:-.1,kA:.2,lB:-.25,kB:.6}],[1,{rx:-1.5,s:-.1,aR:-2.6,oR:1,aL:-2.4,oL:1.1,eR:.3,eL:.4,lA:-.05,kA:.15,lB:-.25,kB:.6}]],'dizzy');if(['trot','scuttle','creep','inch'].includes(r.gait)){o.rx*=1.95;o.y+=kjMid(r,Math.cos(o.rx))-(r.mid||.6)*(r.n||1)*.3}else o.y+=kjMid(r,Math.cos(o.rx))-(r.mid||.6)*(r.n||1)*.42};HITP.kjFlat=.1;
/* the one who does it */
C('kjHug',[[0,{aR:-1.55,aL:-1.55,eR:.9,eL:.9,oR:-.15,oL:-.15,lA:-.7,kA:1.1,lB:-.3,kB:.9,hx:.1}],[1,{aR:-1.55,aL:-1.55,eR:.9,eL:.9,oR:-.15,oL:-.15,lA:-.7,kA:1.1,lB:-.3,kB:.9}]],'angry');
C('kjBoot',[[0,{aR:-1.5,aL:-1.5,eR:.5,eL:.5,lA:-2,lB:-2,kA:2,kB:2}],[.3,{aR:.4,aL:.4,oR:.8,oL:.8,lA:-1.6,lB:-1.6,kA:0,kB:0,long:.12},'o'],[1,{aR:.3,aL:.3,oR:.8,oL:.8,lA:-1.7,lB:-1.7,kA:.3,kB:.3}]],'angry');
C('kjReel',[[0,{aR:-1.45,aL:-1.45,eR:.05,eL:.05,oR:-.2,oL:-.2,rx:-.25,s:-.24,lA:-.5,kA:1,lB:.3,kB:.9}],[1,{aR:-1.6,aL:-1.6,eR:0,eL:0,oR:-.2,oL:-.2,rx:-.5,s:-.16,lA:.4,kA:.7,lB:-.5,kB:.8,jaw:.6}]],'angry');
C('kjOver',[[0,{aR:-1.1,aL:-1.1,oR:-.15,oL:-.15,rx:.6,s:-.3,lA:-.8,kA:1.3,lB:.6,kB:.8}],[.45,{aR:-3.05,aL:-3.05,oR:.1,oL:.1,rx:-.15,s:.14,lA:-.4,kA:.3,lB:.4,kB:.1,jaw:.5}],[.85,{aR:-1.05,aL:-1.05,oR:-.15,oL:-.15,rx:.75,s:-.34,z:.1,lA:-.9,kA:1.3,lB:.7,kB:.6,jaw:.8},'i'],[1,{aR:-1.05,aL:-1.05,oR:-.15,oL:-.15,rx:.7,s:-.32,lA:-.9,kA:1.3,lB:.7,kB:.6}]],'angry');
C('kjPerch',[[0,{s:-.3,aR:-.9,aL:-.9,oR:.9,oL:.9,eR:.4,eL:.4,lA:-1.1,kA:1.8,lB:-1,kB:1.7,rx:.25}],[1,{s:-.26,aR:-1.1,aL:-.8,oR:1,oL:1,eR:.3,eL:.3,lA:-1.1,kA:1.8,lB:-1,kB:1.7,rx:.2}]],'angry',9);
C('kjCatch',[[0,ks({ry:.2,aR:-1,aL:-1})],[.25,{aR:-1.35,aL:-1.15,eR:1,eL:1.1,oR:-.25,oL:-.25,ry:.25,s:-.24,rx:.1,lA:-.6,kA:1.1,lB:.6,kB:.6},'o'],[1,{aR:-1.35,aL:-1.15,eR:1,eL:1.1,oR:-.25,oL:-.25,ry:.25,s:-.2,lA:-.6,kA:1.1,lB:.6,kB:.6}]],'angry')}
/* the first two places must be plain numbers: the measuring happens on the first frame */
const kjFilm=(id,o,fn)=>FILM(id,o,f=>{fn(f);for(const w of['A','V']){const p=f.D[w].p.sort((a,b)=>a[0]-b[0]);p.splice(1,0,[Math.min(.055,p[1][0]-.001),...p[0].slice(1)])}});
const kjArms=['anthro','biped','brute','queen'];

/* round and round by the feet, into the far wall, and somebody is already on the way to meet it */
kjFilm('kjCarousel',{d:3.5,tag:['throw'],by:kjArms,max:1.5,name:'CAROUSEL'},f=>{
  kjGo(f,'AV');const fi=u=>17.28*u**1.5,ro=h=>.42+h.v*1.05;
  f.at('A',0,0).at('A',.3,.1).at('A',.44,0).at('A',1.84,0).at('A',2.02,.3).at('A',2.52,2.5,0,.5,'l').at('A',2.7,3,0,.7).at('A',2.95,3.4,0,0,'i').at('A',3.5,3.4);
  f.at('V',0,1).at('V',.16,1,0,.1);kjPath(f,'V',.44,1.8,34,(u,h)=>[Math.cos(fi(u))*ro(h)/h.k,Math.sin(fi(u))*ro(h),.05+.75*u]);
  f.at('V',2.14,5,-.1,1.15,'l').at('V',2.24,4.95,0,1.1).at('V',2.68,4,0,1,'l').at('V',2.92,5.2,0,0,'i').at('V',3.06,5.5,0,.25,'o').at('V',3.2,5.8,0,0,'i').at('V',3.5,5.9);
  f.hit(.16,'sweep',2,{v:'kjRag',vms:500}).rot('V',.1).rot('V',.32,0,-1.5,0,'o').rot('V',2.1,0,-1.5).rot('V',2.2,0,-3.1,0,'o').rot('V',2.62,0,-6.6,0,'l').rot('V',2.9,0,-7.85,0,'l').rot('V',3.05,0,-10.9,0,'l').rot('V',3.19,0,-14.13,0,'l');
  f.act('A',.32,'kjReel',1500,{keep:1}).act('A',1.82,'kToss',300,{at:.4}).act('A',2.04,'run',420).act('V',.44,'kjRag',2700,{keep:1});
  f.hit(2.68,'fly',3,{ms:560,v:'kjRag',vms:600}).act('A',2.96,'kCool',560,{keep:1});kjFall(f,3.2,500);
  f.ev(.44,'snd','snap');for(const t of[.75,1.02,1.24,1.42,1.57,1.7])f.ev(t,'snd','whirl').ev(t,'ring','A',2.1,{flat:1,life:.3}).ev(t,'dust','A',.45);
  f.trail('V',1.0,1.8,[.7,.85,1]).trail('V',1.8,2.12).ev(1.8,'snd','dash').ev(1.8,'lines',.2,4,18).ev(2.14,'hit',3,{r:0,w:4}).ev(2.14,'ring',[5.3,0,1.6],2.6,{along:1,life:.4}).ev(2.14,'shake',.3).ev(2.92,'crater','V',.8).ev(3.2,'dust','V',.8).ev(3.2,'snd','fall');
  f.shot(0,{yaw:-22,r:3.1,h:-.2,fov:42,to:{yaw:-4,r:2.8}}).shot(.4,{at:'A',yaw:-10,r:4.4,h:2.3,fov:48,to:{yaw:35,h:1.7}}).shot(1.14,{at:'A',yaw:20,r:4.3,h:-.45,ly:.35,fov:50,roll:-8,to:{yaw:-15,roll:9}}).shot(1.8,{at:'V',yaw:-62,r:3.4,h:.5,fov:52,to:{yaw:-50,r:3.2}}).shot(2.14,{at:[4.6,0,1.1],yaw:16,r:4,h:-.3,fov:48,roll:6,to:{yaw:4,r:3.7,at:[4,0,1.1]}}).shot(2.54,{yaw:-26,r:3.7,h:-.4,ly:.1,fov:50,roll:-8,to:{yaw:-8,roll:0}}).shot(2.98,{at:[4.7,0,.6],yaw:-24,r:4.7,h:.1,fov:43,to:{r:4.4,yaw:-14}});
  f.slow(2.58,2.68,.4)});

/* tackled, rolled along the ground like a lost tyre, booted into the sky and surfed back down */
kjFilm('kjRunaway',{d:3.85,tag:['throw'],by:kjArms,max:1.6,name:'RUNAWAY WHEEL'},f=>{
  kjGo(f);f.at('A',0,0).at('V',0,1).at('A',.16,.3);f.at('V',.16,1);f.rot('A',0).rot('V',0).rot('A',.22).rot('V',.22);
  kjWheel(f,.3,1.6,30,u=>10.996*(u*.75+u*u*.25),(u,h)=>[.65+2.9*u,Math.max(h.a,h.v)*(1+.22*Math.sin(u*PI))],.85);
  f.act('A',.02,'kHold',300).act('A',.24,'kjHug',1500,{keep:1}).act('V',.05,'kjKick',1700,{keep:1});
  /* the boot */
  f.act('A',1.56,'kjBoot',360).ev(1.64,'hit',3,{r:'kjRag',ms:1500,w:3}).at('A',1.66,3.55).at('V',1.64,3.55,0,h=>h.a*.9).at('V',2.2,3.7,0,3.5,'o').at('V',2.42,3.7,0,3.5,'l');
  f.rot('A',1.72,0,10.996).rot('A',1.92,0,12.566,0,'o').act('A',1.9,'kUpper',300).at('A',1.98,3.55);
  f.rot('V',1.64,0,-10.996).rot('V',2.3,0,-21.99,0,'l');
  /* up after it, on to the soles of its feet, and down */
  f.at('A',2.3,3.6,0,h=>3.5+h.V+.3,'o').at('A',2.42,3.7,0,h=>3.5+h.V*.93).at('A',2.8,3.7,0,h=>h.V*.9,'i').act('A',2.02,'kFlip',420).act('A',2.38,'kjPerch',700,{keep:1});
  f.at('V',2.8,3.7,0,0,'i').at('V',3.02,3.7).at('V',3.3,h=>3.7+h.v/h.k,0,0,'i').at('V',3.85,h=>3.75+h.v/h.k);
  f.rot('V',2.42,0,-21.99).rot('V',2.8,12.566,-21.99,0,'i').rot('V',3.02,12.566,-21.99).rot('V',3.29,12.566,-20.42,0,'i').rot('A',2.42,0,12.566).rot('A',2.8,12.566,12.566,0,'i');kjFall(f,3.3,700);
  f.at('A',2.9,3.65,0,h=>h.V*.86).at('A',3.12,3.1,0,h=>h.V*.9+.45,'o').at('A',3.38,2.4,0,0,'i').at('A',3.85,2.4).act('A',2.9,'kBack',480).act('A',3.38,'kCool',600,{keep:1});
  f.ev(.1,'snd','snap').ev(.6,'dust',[1.6,0,0],.7).ev(.6,'hit',1,{r:0}).ev(.95,'dust',[2.4,0,0],.7).ev(.95,'hit',1,{r:0}).ev(1.25,'hit',1,{r:0}).ev(1.28,'dust',[3,0,0],.8).ev(.45,'snd','whirl').ev(.85,'snd','whirl').ev(1.2,'snd','whirl');
  f.ev(1.64,'crater',[3.55,0,0],.7).trail('V',1.66,2.1).trail('A',2.0,2.3,'col').ev(2.0,'ring',[3.55,0,0],1.8,{flat:1}).ev(2.0,'snd','zip').ev(2.42,'clash',{k:.8}).ev(2.44,'lines',.34,86,18).trail('V',2.5,2.8).ev(2.8,'hit',3,{r:0,w:5}).ev(2.8,'crater','V',1.3).ev(2.8,'flash',.6,60).ev(3.3,'dust','V',1).ev(3.3,'snd','fall');
  f.shot(0,{yaw:-24,r:3.2,h:.1,fov:40,to:{yaw:-6,r:3}}).shot(.34,{yaw:14,r:3.6,h:-.3,ly:.1,fov:48,roll:-5,to:{yaw:-10,roll:6}}).shot(1.0,{yaw:-48,r:3.6,h:.7,fov:46,to:{yaw:-30,r:3.3,h:-.2}}).shot(1.62,{at:'V',yaw:14,r:3.9,h:-1.5,fov:54,roll:10,to:{r:4.4,roll:-4}}).shot(2.24,{at:'M',yaw:-14,r:4.1,h:.5,fov:46,roll:-10,to:{roll:4,yaw:4}}).shot(2.56,{at:[3.7,0,2.6],yaw:30,r:5.2,h:-1.2,fov:56,ease:'o',dur:.34,to:{at:[3.7,0,1.2],r:4.4,h:-.6}}).shot(3.0,{at:'M',yaw:-20,r:4.7,h:-.25,ly:.2,fov:44,to:{yaw:-34,r:4.1,ly:.1}});
  f.slow(1.54,1.64,.45).slow(2.34,2.46,.45)});

/* for the small one: run up the big one, sit on its head, and let its own height do the rest */
kjFilm('kjTimber',{d:3.35,tag:['throw'],by:kjArms,name:'TIMBER'},f=>{
  kjGo(f);const Y=k=>h=>h.V*k,SH=.76;
  f.at('A',0,0).at('A',.18,h=>1-.62/h.k,0,Y(.12)).at('A',.4,h=>1-.55/h.k,0,Y(.42)).at('A',.5,h=>1-.5/h.k,0,Y(.5)).at('A',.68,.85,0,h=>h.V*1.15+.4,'o').at('A',.84,1,0,Y(SH),'i');
  f.at('V',0,1).at('V',.4,1.08).at('V',.84,1.05);const ST_=[[1.02,1.3,.12],[1.2,1.0,-.14],[1.38,1.45,.1],[1.58,1.2,0]];for(const[t,a,n]of ST_)f.at('V',t,a,n).at('A',t,a,n,h=>h.V*SH+.04);
  f.hit(.2,'knee',2,{v:'vBody'}).hit(.42,'kick',2,{v:'vHead'}).act('A',.52,'kFlip',330).act('A',.82,'kjPerch',260).act('V',.84,'kjBlind',900,{keep:1});
  f.rot('A',.84).rot('A',1.0,3.14).rot('A',1.7,3.14).rot('V',.84).rot('V',1.02,.5,0,.1).rot('V',1.2,-.5,0,-.1).rot('V',1.38,.6,0,.08).rot('V',1.6);
  f.act('A',1.02,'kHammer',190).act('A',1.2,'kHammer',190).act('A',1.38,'kHammer',190);for(const t of[1.12,1.29,1.47])f.ev(t,'hit',1,{r:0,dy:.75}).ev(t,'emote','V','star',[1,.9,.4]);
  /* it leans, it leans, it goes */
  const be=u=>.12*Math.sin(Math.min(1,u*3)*PI/2)+1.45*Math.max(0,(u-.25)/.75)**2.4;f.act('A',1.56,'kjPerch',800,{keep:1}).act('V',1.7,'kjRag',800,{keep:1});
  kjPath(f,'V',1.68,2.2,14,(u,h)=>[1.2-Math.sin(be(u))*h.v/h.k,0,0]);kjPath(f,'A',1.68,2.2,14,(u,h)=>[1.2-Math.sin(be(u))*h.V*SH/h.k,0,h.V*SH*Math.cos(be(u))+.28*Math.sin(be(u))]);
  for(let i=0;i<=14;i++)f.rot('V',1.68+.52*i/14,0,be(i/14),0,'l');
  f.ev(2.2,'hit',3,{r:0,w:4}).ev(2.2,'crater','V',1.5).ev(2.2,'shake',.35).ev(1.68,'cry','A').ev(1.95,'snd','whirl');
  /* thrown up by the fall, and down again elbow first */
  f.at('A',2.52,h=>.3-.2/h.k,0,h=>h.V*.5+1.7,'o').at('A',2.62,.2,0,h=>h.V*.5+1.7).at('A',2.84,.3,0,.55,'i').at('A',2.92,.2,0,.5).at('A',3.1,-.55,0,.6,'o').at('A',3.24,-.8,0,0,'i').at('A',3.35,-.8);
  f.rot('A',2.24,3.14).rot('A',2.56,6.283,0,0).act('A',2.22,'kFlip',380).act('A',2.6,'kElbow',420,{at:.1}).act('A',2.92,'kBack',300).act('A',3.24,'kCool',600,{at:.3,keep:1});
  f.at('V',2.24,h=>1.2-h.v/h.k).at('V',2.4,.7,0,.6,'o').at('V',2.58,.8,0,0,'i').at('V',2.84,.8).at('V',2.95,.95,0,.3,'o').at('V',3.08,1.1,0,0,'i').at('V',3.35,1.1).rot('V',2.24,0,1.57).rot('V',2.57,0,4.78,0,'l');kjFall(f,2.58,700);
  f.ev(2.58,'dust','V',.8).ev(2.58,'snd','fall').hit(2.84,null,3,{v:0}).ev(2.84,'crater','V',.8).trail('A',2.62,2.84).ev(.52,'snd','zip');
  f.shot(0,{yaw:-34,r:3.7,h:.1,fov:44,to:{yaw:-14}}).shot(.48,{at:'V',yaw:24,r:4.2,h:-.5,ly:.55,fov:52,roll:-7,to:{yaw:12,ly:.75}}).shot(.98,{at:'V',yaw:-122,r:4.1,h:.2,ly:.65,fov:44,to:{yaw:-104,r:3.8}}).shot(1.62,{at:[.6,0,.9],yaw:-6,r:4.9,h:-.6,fov:50,roll:5,to:{yaw:6,roll:-4,r:4.6}}).shot(2.24,{at:'M',yaw:26,r:4.7,h:-.3,fov:52,to:{yaw:8}}).shot(2.6,{at:[.5,0,1.2],yaw:-32,r:4.9,h:.1,fov:48,roll:8,to:{roll:0,yaw:-20}}).shot(3.0,{yaw:18,r:4.6,h:-.1,fov:44,to:{r:4.3}});
  f.slow(1.72,1.84,.55).slow(2.56,2.64,.5)});

/* left, right, left. Then up */
kjFilm('kjMetronome',{d:3.2,tag:['throw'],by:kjArms,max:1.35,name:'METRONOME'},f=>{
  kjGo(f);const go=(t0,t1,p0,p1,e=1.7)=>{const g=u=>p0+(p1-p0)*u**e;kjPath(f,'V',t0,t1,12,(u,h)=>{const p=g(u);return[.3+Math.cos(p)*(.42+h.v)/h.k,0,Math.max(0,Math.sin(p))*h.A*.98]});for(let i=0;i<=12;i++)f.rot('V',t0+(t1-t0)*i/12,0,g(i/12)-PI/2,0,'l')};
  f.at('A',0,0).at('A',.2,.3).at('A',1.9,.3);f.at('V',0,1).at('V',.2,1).at('V',.42,.35,0,h=>h.A*.98,'o').at('V',.5,.3,0,h=>h.A*.98).rot('V',0).rot('V',.5);
  f.act('A',0,'kHold',260).act('A',.22,'kHoist',340).act('V',.04,'kjKick',420).act('V',.44,'kjRag',1700,{keep:1});
  go(.52,.74,PI/2,PI,2);go(.84,1.16,PI,0);go(1.24,1.52,0,PI);
  f.act('A',.5,'kjOver',260,{at:.42,keep:1}).act('A',.84,'kjOver',350,{keep:1}).act('A',1.24,'kjOver',310,{keep:1});
  f.rot('A',.5).rot('A',.66,3.14).rot('A',.86,3.14).rot('A',1.06,6.283).rot('A',1.26,6.283).rot('A',1.44,9.425).rot('A',1.6,9.425).rot('A',1.8,12.566);
  for(const[t,k,lv]of[[.74,.8,2],[1.16,.95,2],[1.52,1.15,3]])f.ev(t,'hit',lv,{r:0,w:2.2,stop:.07}).ev(t,'crater','V',k);for(const t of[.55,.9,1.28,1.64])f.ev(t,'snd','whirl');
  /* the last beat goes straight up, and it comes down on a fist */
  kjPath(f,'V',1.6,1.84,8,(u,h)=>{const p=PI-u*PI*.62;return[.3+Math.cos(p)*(.42+h.v)/h.k,0,Math.sin(p)*h.A]});f.at('V',2.12,1.05,0,2.7,'o').at('V',2.38,1.15,0,h=>h.A*.8,'i').at('V',2.44,1.15,0,h=>h.A*.8);
  f.rot('V',1.6,0,PI/2).rot('V',1.84,0,-.35,0,'l').rot('V',2.38,0,-1.45-6.283,0,'l').rot('V',2.44,0,-1.45-6.283);
  f.act('A',1.58,'kjOver',300).act('A',1.9,'kGather',420).at('A',2.2,.35).at('A',2.4,.75,0,.0).at('A',2.6,1.2,0,.7,'o').at('A',2.86,1.3,0,0,'i').at('A',3.2,1.3);
  f.hit(2.4,'upper',3,{ms:560,v:'kjRag',vms:900}).ev(2.4,'burst','V',1.3).at('V',2.62,2.6,0,2.5,'o').at('V',2.92,3.5,0,0,'i').at('V',3.02,3.75,0,.18,'o').at('V',3.12,3.9,0,0,'i').at('V',3.2,3.9).rot('V',2.91,0,-20.42,0,'l');kjFall(f,2.92,600);
  f.ev(2.92,'crater','V',.9).ev(2.92,'snd','fall').trail('V',.52,.72).trail('V',.88,1.14).trail('V',1.28,1.5).trail('V',2.42,2.7).act('A',2.86,'kCool',700,{at:.2,keep:1});
  f.shot(0,{yaw:-26,r:3.2,h:-.1,fov:42,to:{yaw:-14}}).shot(.24,{at:[.3,0,1.3],yaw:8,r:4.8,h:-.5,fov:50,to:{yaw:-6,r:4.3}}).shot(.84,{at:[.4,0,1.15],yaw:42,r:4.3,h:.5,fov:48,roll:-6,to:{yaw:24,roll:6}}).shot(1.22,{at:[.2,0,.8],yaw:-28,r:4.3,h:-.45,fov:52,roll:6,to:{yaw:-44,roll:-5}}).shot(1.62,{at:'V',yaw:10,r:4.6,h:-.9,fov:52,to:{yaw:-8}}).shot(2.2,{at:[.8,0,1.4],yaw:30,r:4.6,h:-.8,fov:52,roll:-6,to:{r:4.3,yaw:16}}).shot(2.5,{at:'V',yaw:-42,r:4,h:.3,fov:50,roll:8,to:{roll:0,yaw:-52}}).shot(2.94,{at:'M',yaw:-20,r:5,h:-.1,fov:44,to:{r:4.7}});
  f.slow(2.28,2.4,.4)});

/* four legs: by the scruff. Shaken, dragged, thrown up and caught like a stick */
kjFilm('kjScruff',{d:3.3,tag:['throw'],by:['quad'],max:1.8,name:'BAD DOG'},f=>{
  kjGo(f);const M=h=>.62*(.4+h.v)/h.k+.12;f.at('A',0,0).at('A',.16,.25,0,.02,'o').at('A',.9,.35);f.at('V',0,1).at('V',.16,.95);
  f.act('A',.02,'pounce',300).act('A',.26,'kjGnaw',700,{keep:1}).act('V',.12,'kjRag',2200,{keep:1}).ev(.16,'hit',2,{r:0}).rot('V',.12).rot('A',.2);
  for(let i=0;i<5;i++){const t=.3+i*.13,s=i%2?1:-1;f.at('V',t,h=>.32+M(h),s*.42,.22).rot('V',t,s*.7,-1.15,s*.5).rot('A',t,-s*.42,0,s*.22).ev(t,'hit',1,{r:0,stop:.02,w:.7}).ev(t,'snd','whirl')}
  /* the drag */
  f.at('A',.98,.35).at('A',1.55,3,0,0,'i').at('V',.98,h=>.35+M(h),0,0).at('V',1.55,h=>3+M(h),0,0,'i').rot('A',.94).rot('V',.96,0,-1.5).rot('V',1.55,0,-1.5).act('A',.94,'run',640,{keep:1});for(let i=0;i<5;i++)f.ev(1.08+i*.1,'dust','V',.5).ev(1.08+i*.1,'shards','V',4);f.ev(1.2,'hit',1,{r:0}).ev(1.4,'hit',1,{r:0}).ev(1.0,'snd','dash');
  /* up, and up after it */
  f.at('A',1.66,3.1).at('A',1.76,3.1).act('A',1.52,'headbutt',300).hit(1.6,null,2,{v:0}).at('V',1.6,h=>3+M(h)).at('V',2.02,3.95,0,2.9,'o').at('V',2.1,3.95,0,2.9).rot('V',2.1,0,-6.283-1.3,0,'l').rot('A',1.6).rot('A',1.7,0,-.5).act('A',1.78,'pounce',420).at('A',2.1,h=>3.95-M(h),0,2.7,'o').rot('A',2.1);
  f.ev(2.1,'hit',2,{r:0,w:1.2}).ev(2.1,'snd','snap').act('A',2.12,'kjGnaw',700,{keep:1});
  const th=u=>u*6.283;kjPath(f,'A',2.14,2.6,14,(u,h)=>{const c=2.95*(1-u**2.2)+.05;return[3.95-Math.cos(th(u))*M(h)*.5+.3*u-M(h)*.5,0,c+Math.sin(th(u))*.3]});kjPath(f,'V',2.14,2.6,14,(u,h)=>{const c=2.95*(1-u**2.2);return[3.95+Math.cos(th(u))*M(h)*.5+.3*u-M(h)*.5,0,c-Math.sin(th(u))*.3]});
  for(let i=0;i<=14;i++){const u=i/14,t=2.14+.46*u;f.rot('A',t,0,th(u),0,'l').rot('V',t,0,-7.85-th(u),0,'l')}
  f.ev(2.6,'hit',3,{r:0,w:4}).ev(2.6,'crater','V',1.2).ev(2.6,'flash',.5,50).trail('V',2.2,2.58).trail('A',1.8,2.08,'col').rot('V',2.62,0,-14.13);kjFall(f,2.66,700);
  f.at('V',2.74,4.35,0,.25,'o').at('V',2.86,4.6,0,0,'i').at('V',3.3,4.7).at('A',2.84,3.3,0,.7,'o').at('A',3.02,2.9,0,0,'i').at('A',3.3,2.9).act('A',2.66,'kFlip',360).act('A',3.02,'roar',700);f.rot('A',2.61,0,6.283);
  f.shot(0,{yaw:-20,r:3.6,h:-.1,ly:.1,fov:44,to:{r:3.2}}).shot(.26,{yaw:30,r:3.2,h:-.15,fov:44,roll:-6,to:{yaw:18,roll:6}}).shot(.92,{yaw:-34,r:3.7,h:-.35,fov:52,to:{yaw:-12,r:3.4}}).shot(1.56,{at:'V',yaw:16,r:4.2,h:-1.3,fov:54,roll:8,to:{roll:-4}}).shot(2.06,{at:'M',yaw:-16,r:4,h:.3,fov:48,roll:-8,to:{yaw:6,roll:4}}).shot(2.44,{at:[4.1,0,.8],yaw:34,r:4,h:-.45,fov:50,to:{r:3.7}}).shot(2.8,{yaw:-34,r:4.6,h:-.15,fov:42,to:{yaw:-24,r:4.3}});
  f.slow(2.0,2.12,.45)});
CLIPS.kjGnaw=(p,o,r)=>{o.rx=-.12;o.hx=-.25;o.jaw=.35;o.s=-.08;o.lA=-.25;o.lB=.3;o.hz=Math.sin(r.t*24)*.35;o.tail=Math.sin(r.t*20)*.5;o.face='angry'};HITP.kjGnaw=.2;

/* no hands: wind round it, take it up as a whirlwind, and screw it into the floor */
kjFilm('kjCorkscrew',{d:3.35,tag:['throw'],by:['snake','worm','blob','floater'],max:2.3,name:'CORKSCREW'},f=>{
  kjGo(f,'A');const ph=u=>PI+23.56*u**1.3,ro=.62;f.at('A',0,0).at('A',.16,h=>1-.9/h.k).act('A',.0,'jab',300).act('V',.1,'kjKick',2100,{keep:1}).ev(.16,'hit',1,{r:0});
  f.at('V',0,1).at('V',.24,1).at('V',.7,1,0,.1);f.at('V',1.45,1.5,0,2.4,'s').at('V',1.62,1.5,0,2.6).at('V',1.72,1.5,0,2.6);
  const vy=t=>{const L=[[.24,0,1],[.7,.1,1],[1.45,2.4,1.5]];if(t<=.24)return[0,1];for(let i=1;i<3;i++)if(t<L[i][0]){const e=stE.s((t-L[i-1][0])/(L[i][0]-L[i-1][0]));return[L[i-1][1]+(L[i][1]-L[i-1][1])*e,L[i-1][2]+(L[i][2]-L[i-1][2])*e]}return[2.4,1.5]};
  kjPath(f,'A',.24,1.5,40,(u,h)=>{const[y,a]=vy(.24+1.26*u),p=ph(u);return[a+Math.cos(p)*ro/h.k,Math.sin(p)*ro,y+Math.max(0,h.V-h.A)*.6*u+.12+.12*Math.sin(p*.5)]});
  f.act('A',.24,'coil',420).act('A',.66,'spin',420).act('A',1.08,'spin',420).rot('V',.24).rot('V',1.5,-18.85,0,.1,'i').rot('V',1.72,-21.99,3.1416,0).rot('V',2.06,-40.84,3.1416,0,'l');
  for(const t of[.45,.7,.92,1.1,1.26,1.4])f.ev(t,'hit',1,{r:0,stop:.012,w:.6}).ev(t,'arc','V',{r:1.1,tilt:.3,sweep:4,c:'col',life:.26});f.ev(.5,'dust','V',1).ev(.8,'dust',[1.1,0,0],1.2).ev(1.1,'dust',[1.3,0,0],1.1).ev(.4,'snd','whirl').ev(.8,'snd','whirl').ev(1.15,'snd','whirl');
  /* over, and down like a screw */
  f.at('A',1.7,h=>1.5-.2/h.k,0,h=>2.75+h.V*.55).at('A',1.76,h=>1.5-.2/h.k,0,h=>2.75+h.V*.55).at('A',2.06,h=>1.5-.2/h.k,0,h=>h.V*.62,'i').at('V',2.06,1.5,0,0,'i').act('A',1.6,'slam',520,{at:.1}).act('V',1.6,'kjRag',1400,{keep:1});
  for(let i=0;i<5;i++)f.ev(1.78+i*.055,'arc','V',{r:1.25,tilt:.15*(i%2?1:-1),sweep:5,c:'col',life:.2});f.ev(1.76,'lines',.3,86,18).ev(1.76,'snd','dash').ev(2.06,'hit',3,{r:0,w:4}).ev(2.06,'crater','V',1.3).ev(2.06,'flash',.5,50);
  f.rot('V',2.2,-40.84,3.1416).at('V',2.2,1.5).rot('V',2.44,-40.84,4.712,0,'i').at('V',2.45,h=>1.5+h.v*.8/h.k,0,0,'i');kjFall(f,2.45,900);f.ev(2.45,'dust','V',.6);
  /* and it bounces */
  f.at('A',2.16,1.4,0,h=>h.V*.6).at('A',2.5,h=>1.5+h.v*.7/h.k,0,2.4,'o').at('A',2.6,h=>1.5+h.v*.8/h.k,0,2.4).at('A',2.8,h=>1.5+h.v*.8/h.k,0,.42,'i').at('A',2.88,h=>1.5+h.v*.8/h.k,0,.4).at('A',3.06,1.05,0,.6,'o').at('A',3.22,.8,0,0,'i').at('A',3.35,.8);
  f.act('A',2.14,'kFlip',440).act('A',2.58,'slam',440,{at:.12}).act('A',2.9,'hop',320).ev(2.16,'snd','zip').ev(2.8,'hit',3,{r:0,w:3}).ev(2.8,'crater','V',.8).trail('A',2.6,2.8).at('V',2.8,h=>1.5+h.v*.8/h.k).at('V',2.92,h=>1.6+h.v*.8/h.k,0,.28,'o').at('V',3.06,h=>1.7+h.v*.8/h.k,0,0,'i').at('V',3.35,h=>1.75+h.v*.8/h.k);f.act('A',3.2,'taunt',500);
  f.shot(0,{yaw:-26,r:3.2,h:0,fov:42,to:{yaw:-8}}).shot(.3,{at:'V',yaw:0,r:3.7,h:.9,fov:46,to:{yaw:50,h:.1}}).shot(1.02,{at:'V',yaw:10,r:4.4,h:-1.2,fov:52,roll:8,to:{yaw:-24,roll:-8}}).shot(1.6,{at:'M',yaw:-20,r:4.6,h:.3,fov:46,roll:-10,to:{roll:4}}).shot(1.84,{at:[1.5,0,2.6],yaw:28,r:5,h:-1.2,fov:54,ease:'o',dur:.24,to:{at:[1.5,0,1.2],r:4.4,h:-.6}}).shot(2.3,{at:'A',yaw:-16,r:4.3,h:-.5,ly:-.3,fov:50,to:{yaw:4}}).shot(2.7,{at:'M',yaw:-34,r:4.4,h:.1,ly:.15,fov:46,roll:6,to:{yaw:-24,roll:0,r:3.7}});
  f.slow(1.6,1.74,.5).slow(2.5,2.6,.5)});

/* wings: picked up, taken for the ride of its life, let go at the wrong moment */
kjFilm('kjTalon',{d:3.5,tag:['throw'],by:['bird','bug'],max:2.2,name:'NO REFUNDS'},f=>{
  kjGo(f);const on=h=>h.V*.72,up=x=>h=>x+on(h);f.at('A',0,0,0,.3).at('A',.16,.5,0,up(.5)).at('A',.3,.95,0,up(0)).at('V',0,1).at('V',.34,1).act('A',0,'kjFlap',1500,{keep:1}).act('V',.28,'kjRag',1600,{keep:1}).ev(.3,'hit',2,{r:0}).ev(.3,'snd','snap');
  f.at('V',.4,1.05,0,.1).at('A',.4,1.05,0,up(.1)).at('V',.86,2,0,2.2,'s').at('A',.86,2,0,up(2.2),'s');
  /* one loop, both of them */
  const L=u=>6.283*u,rad=1.15;
  const pt=(u,h,d)=>{const x=L(u),r=rad+d;return[2+.9*u+Math.sin(x)*r/h.k,0,2.2+rad-Math.cos(x)*r]};
  kjPath(f,'V',.88,1.52,20,(u,h)=>pt(u,h,0));kjPath(f,'A',.88,1.52,20,(u,h)=>pt(u,h,-on(h)));for(let i=0;i<=20;i++){const t=.88+.64*i/20;f.rot('A',t,0,-L(i/20),0,'l').rot('V',t,0,L(i/20),0,'l')}
  f.trail('V',.95,1.5,[.8,.9,1]).ev(.42,'dust','V',1.1).ev(.42,'ring','V',2,{flat:1}).ev(.45,'snd','whirl').ev(.95,'snd','whirl').ev(1.25,'snd','whirl').ev(.9,'cry','V','shock');
  /* and a long low one along the floor */
  f.at('V',1.74,3.5,0,0,'i').at('A',1.74,3.5,0,up(-.12),'i').rot('A',1.54,0,.5-6.283).rot('A',1.74,0,.35-6.283).rot('V',1.6,0,6.283).rot('V',1.74,0,6.283+.75).rot('V',2.02,0,6.283+.9).ev(1.74,'hit',2,{r:0}).ev(1.74,'crater','V',.7).act('A',1.5,'kjFlap',900,{keep:1}).act('V',1.7,'kjKick',340,{keep:1});
  f.at('V',2.02,5.2,0,0,'l').at('A',2.02,5.1,0,up(-.12),'l');for(let i=0;i<5;i++)f.ev(1.79+i*.05,'dust','V',.6).ev(1.79+i*.05,'shards','V',4);f.ev(1.86,'hit',1,{r:0}).ev(1.96,'hit',1,{r:0});
  /* the wall */
  f.at('V',2.14,6.3,0,.7,'l').act('V',2.04,'kjRag',1000,{keep:1}).rot('V',2.14,0,6.283+PI*.5,0,'l').rot('V',2.2,0,6.283+PI*.5).ev(2.14,'hit',3,{r:0,w:3}).ev(2.14,'ring',[6.5,0,1.2],2.6,{along:1,life:.4}).ev(2.14,'shake',.3).at('V',2.24,6.25,0,.7).at('V',2.5,5.9,0,0,'i').rot('V',2.49,0,6.283+PI*1.5,0,'l');kjFall(f,2.5,900);
  f.at('A',2.34,4.6,0,3,'o').at('A',2.56,4.4,0,3.3).at('A',2.8,5.8,0,.5,'i').at('A',2.88,5.8,0,.5).at('A',3.1,4.9,0,1.3,'o').at('A',3.34,4.2,0,0).at('A',3.5,4.2).rot('A',.36).rot('A',.6,0,.3,.16).rot('A',.84).rot('V',.4).rot('V',.6,0,-.3,-.2).rot('V',.84).rot('A',2.1,0,-.9-6.283).rot('A',2.34,0,-6.283).rot('A',2.6,0,1.1-6.283).rot('A',2.82,0,1.2-6.283).rot('A',3.05,0,-6.283);
  f.act('A',2.3,'kjFlap',360).act('A',2.6,'headbutt',440,{at:.15}).act('A',2.9,'kjFlap',480).act('A',3.34,'taunt',500).ev(2.5,'dust','V',.7).ev(2.58,'glint','A',1).trail('A',2.6,2.8,'col').ev(2.62,'snd','dash').ev(2.8,'hit',3,{r:0,w:4}).ev(2.8,'crater','V',1.2).ev(2.8,'flash',.5,50);
  f.at('V',2.8,5.9).at('V',2.92,6,0,.35,'o').at('V',3.08,6.1,0,0,'i').at('V',3.5,6.1);
  f.shot(0,{yaw:-26,r:3.4,h:.1,ly:.2,fov:44,to:{yaw:-10}}).shot(.38,{at:'V',yaw:22,r:4.2,h:-1.1,ly:.3,fov:54,roll:7,to:{roll:-3}}).shot(.86,{at:[2.45,0,3.5],yaw:-8,r:6,h:-.4,fov:54,roll:-6,to:{yaw:8,roll:8}}).shot(1.54,{at:'V',yaw:-36,r:4.1,h:.3,ly:.3,fov:54,to:{yaw:-14,h:-.2,r:3.7}}).shot(2.06,{at:[5.7,0,.9],yaw:18,r:4.3,h:-.35,fov:48,roll:6,to:{r:4}}).shot(2.34,{at:'A',yaw:-128,r:3.4,h:.8,fov:52,roll:-8,to:{r:3}}).shot(2.72,{at:'V',yaw:24,r:4.2,h:-.35,ly:.25,fov:50,to:{yaw:12,r:3.9}}).shot(3.08,{yaw:-26,r:4,h:0,fov:44,to:{r:3.8}});
  f.slow(2.48,2.6,.5)});
CLIPS.kjFlap=(p,o,r)=>{const a=Math.sin(r.t*38);o.wing=a*1.1;o.oR=.9+a*.8;o.oL=.9+a*.8;o.aR=-.3;o.aL=-.3;o.y=-a*.05;o.lA=-.5;o.lB=-.5;o.rx=.15;o.hx=.15;o.tail=a*.1;o.face='angry'};HITP.kjFlap=.2;

/* ---------- counters: the blow is already on its way ---------- */
/* in one side of the arm and out of the other */
kjFilm('kjDoor',{d:2.15,tag:['counter'],by:kjArms,name:'REVOLVING DOOR'},f=>{
  kjGo(f);f.clash(.17,'hook','parryL',{w:'V',ms:280,vms:260,k:1.2});f.ev(.17,'flash',.35,50).ev(.17,'ring','M',1.5);
  /* round the back */
  f.at('A',0,0).at('A',.17,.1).at('A',.3,.45,.5).at('A',.44,1.05,.62).at('A',.56,1.5,.1).at('A',.9,1.2).at('A',1.0,1.25).at('V',0,1).at('V',.17,.9).at('V',.44,.62).at('V',.6,.62).at('V',.74,.2,0,0,'o').at('V',.86,.2);
  f.rot('A',.2).rot('A',.56,-3.1416,0,0,'l').rot('A',1.02,-3.1416).act('A',.26,'evade',300).rot('V',.2).rot('V',.44,-.5).act('V',.3,'vBody',300,{at:.2}).trail('A',.24,.54,'col').ev(.28,'snd','whirl');
  f.hit(.6,'elbow',2,{v:'vHead',vms:300,ms:260});
  /* back by the arm, over the hip, down */
  f.act('A',.82,'kHold',240).ev(.86,'snd','snap').at('V',1.04,.75,0,.15).at('V',1.24,1.3,0,h=>h.A*.85+.15).at('V',1.46,2.25,0,0,'i').rot('V',.84,-.5).rot('V',.86,0).rot('V',1.04,0,-.5,0).rot('V',1.45,0,-4.712-3.1416,0,'l').act('V',.88,'kjRag',800,{keep:1});
  f.at('A',1.24,1.3).at('A',1.46,1.45).at('A',2.15,1.4).rot('A',1.1,-3.1416).rot('A',1.4,-6.283).act('A',1.06,'kjOver',420).act('A',1.6,'cool',700,{keep:1}).trail('V',1.1,1.44);kjFall(f,1.46,900);
  f.ev(1.46,'hit',3,{r:0,w:4}).ev(1.46,'crater','V',1.1).ev(1.46,'flash',.45,50).at('V',1.58,2.5,0,.25,'o').at('V',1.72,2.75,0,0,'i').at('V',2.15,2.85).ev(1.72,'dust','V',.6);
  f.shot(0,{yaw:-38,r:2.8,h:.15,fov:40,to:{yaw:-26,r:2.5}}).shot(.24,{yaw:26,r:3,h:.5,fov:46,roll:-6,to:{yaw:-4,h:.1}}).shot(.8,{yaw:-14,r:3.5,h:-.4,ly:.2,fov:48,roll:5,to:{yaw:14,roll:-5}}).shot(1.4,{at:[1.9,0,.6],yaw:-34,r:3.6,h:-.2,fov:46,to:{yaw:-44,r:3.8}});
  f.slow(.15,.24,.4).slow(1.18,1.28,.5)});

/* thank you, I will take that leg */
kjFilm('kjSender',{d:2.15,tag:['counter'],by:kjArms,name:'RETURN TO SENDER'},f=>{
  kjGo(f);f.blow('V',.17,'kick',420).act('A',.06,'kjCatch',700,{keep:1}).ev(.17,'clash',{k:1.2}).ev(.17,'snd','snap').ev(.17,'ring','M',1.5).ev(.17,'flash',.35,50);
  f.at('A',0,0).at('A',.17,.06).at('A',.34,.1).at('V',0,1.05).at('V',.17,h=>.12+1.0/h.k).at('V',.34,h=>.1+1.0/h.k);
  /* wound up like a top */
  f.act('A',.4,'kSwing',560,{at:.2}).act('V',.36,'kjRag',560,{keep:1}).rot('V',.32).rot('V',.44,0,-.9).at('V',.44,h=>.1+1.05/h.k,0,.3);f.rot('V',.92,0,-1.45,12.566,'l').at('V',.92,h=>.2+1.05/h.k,0,.75).rot('A',.34).rot('A',.44,.4).rot('A',.92,-.3);
  for(const t of[.5,.64,.78])f.ev(t,'snd','whirl').ev(t,'arc','V',{r:1,tilt:1.3,c:'col',life:.22}).ev(t,'hit',1,{r:0,stop:.015,w:.6});f.trail('V',.46,.9);
  /* and a heel, straight down through the middle of it */
  f.rot('V',1.0,0,-1.5,12.566).rot('V',1.24,0,-1.5,12.566).at('V',1.06,h=>.3+1.1/h.k,0,1.05,'o').at('V',1.22,h=>.35+1.1/h.k,0,1.0).at('V',1.34,h=>.4+1.1/h.k,0,0,'i').rot('A',1.0).at('A',.95,.15).at('A',1.12,.35,0,.55,'o').at('A',1.22,.42,0,.6).at('A',1.34,.48,0,0,'i').at('A',2.15,.45);
  f.hit(1.24,'axe',3,{ms:620,v:0,w:3,stop:.09}).ev(1.36,'crater','V',1.3).ev(1.36,'hit',2,{r:0,w:3}).ev(1.36,'flash',.5,50).trail('A',1.05,1.24,'col').act('A',1.64,'cool',600,{keep:1}).act('V',.94,'kjRag',500,{keep:1});
  f.rot('V',1.35,0,-1.57,12.566);kjFall(f,1.36,900);f.at('V',1.5,1.6,0,.4,'o').at('V',1.68,2.1,0,0,'i').at('V',2.15,2.25).ev(1.68,'dust','V',.7).ev(1.68,'snd','fall');
  f.shot(0,{yaw:-30,r:2.9,h:-.15,fov:40,to:{yaw:-14,r:2.6}}).shot(.36,{yaw:20,r:3.4,h:.55,fov:46,roll:-6,to:{yaw:-8,roll:6}}).shot(.96,{yaw:-22,r:3.7,h:-.55,ly:.3,fov:50,roll:7,to:{yaw:-6,roll:0}}).shot(1.44,{yaw:34,r:4.2,h:-.1,fov:44,to:{yaw:24,r:4}});
  f.slow(.16,.24,.4).slow(1.1,1.22,.45)});

/* anybody at all: it hits the place where you were */
kjFilm('kjEmpty',{d:2.0,tag:['counter'],name:'NOBODY HOME'},f=>{
  kjGo(f,'AV');f.blow('V',.17,'cross',360).act('A',.03,'duck',420).ev(.17,'arc','V',{r:1.2}).ev(.17,'snd','whirl').ev(.1,'ghost','A','col',.45);
  /* round the outside while it is still leaning on air */
  f.at('A',0,0).at('A',.1,.05,.2).at('A',.26,.45,.95).at('A',.42,1.35,.9).at('A',.54,1.62,.1).at('V',0,1).at('V',.17,.72).at('V',.4,.55).at('V',.6,.6).trail('A',.08,.52,'col').ev(.3,'snd','dash').act('V',.42,'startle',240);
  f.hit(.62,'jab',2,{v:'kjKick',vms:300}).at('V',.64,.6).at('V',.8,.15,0,.12,'o').at('A',.62,1.5).at('A',.8,1.05);
  f.hit(.92,'upper',3,{ms:440,v:'kjRag',vms:900}).at('V',.92,.15).at('V',1.22,-.25,0,1.9,'o').at('V',1.34,-.3,0,1.9).at('A',.94,1.0).at('A',1.06,.95).ev(.94,'dust','A',.8);
  f.rot('V',.92).rot('V',1.34,0,-4.6,0,'l').at('A',1.26,.45,0,2.35,'o').at('A',1.34,.42,0,2.3).act('A',1.08,'flip',260).act('A',1.3,'slam',440,{at:.25}).trail('A',1.08,1.26,'col').ev(1.08,'snd','zip');
  f.ev(1.4,'hit',3,{r:0,w:4}).ev(1.38,'arc','A',{r:1.3,tilt:1.5}).at('V',1.4,-.32,0,1.8).at('V',1.54,-.5,0,0,'i').rot('V',1.53,0,-7.854,0,'l');kjFall(f,1.54,900);f.ev(1.54,'crater','V',1.2).ev(1.54,'flash',.45,50);
  f.at('V',1.66,-.55,0,.25,'o').at('V',1.78,-.6,0,0,'i').at('V',2,-.62).at('A',1.44,.42,0,1.9).at('A',1.72,.6,0,0,'i').at('A',2,.6).act('A',1.74,'stance',500);
  f.shot(0,{yaw:26,r:3.6,h:.05,ly:.1,fov:43,to:{yaw:8,r:3.3}}).shot(.24,{yaw:-6,r:3.8,h:1.5,fov:46,to:{yaw:-34,h:.9}}).shot(.58,{yaw:14,r:3.3,h:-.35,ly:.15,fov:48,roll:6,to:{yaw:0,roll:-4}}).shot(1.0,{at:'M',yaw:-20,r:4.5,h:-.9,ly:.1,fov:52,roll:-8,to:{yaw:-6}}).shot(1.42,{at:[-.2,0,1.05],yaw:30,r:4.7,h:-.3,fov:48,to:{yaw:22,r:4.4,at:'M'}});
  f.slow(.14,.24,.35).slow(1.28,1.4,.45)});
