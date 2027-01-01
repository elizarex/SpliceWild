/* Cartoon acting for monsters and people.
   A pose is a bag of numbers. Idles and walks fill it in according to temperament, clips push it around with
   anticipation, squash and stretch, and overshoot, and loose parts (ears, tail, jaw, head) trail behind on springs. */
const zeroPose=()=>({x:0,y:0,z:0,rx:0,ry:0,rz:0,s:0,long:0,hx:0,hy:0,hz:0,aR:0,aL:0,oR:0,oL:0,lA:0,lB:0,tail:0,jaw:0,wing:0,hip:0,eR:0,eL:0,eW:0,kA:0,kB:0,kW:0,oA:0,oB:0,face:''});
/* keyframes: K(p, t0,v0, t1,v1, ...) eases between them */
const K=(p,...a)=>{if(p<=a[0])return a[1];for(let i=2;i<a.length;i+=2)if(p<=a[i]){const u=(p-a[i-2])/(a[i]-a[i-2]),e=u*u*(3-2*u);return a[i-1]+(a[i+1]-a[i-1])*e}return a[a.length-1]};
/* a bounce that overshoots and settles */
const boing=(p,n=3)=>Math.exp(-p*5)*Math.cos(p*n*6.283);
const hopArc=(p,a,b,h)=>p<a||p>b?0:Math.sin((p-a)/(b-a)*3.1416)*h;

/* the point in each strike where it arrives, so picture, sound and freeze can meet there */
const HITP={jab:.46,cross:.46,kick:.46,bite:.46,headbutt:.47,coil:.47,slashDown:.47,thrust:.47,uppercut:.48,slashUp:.48,flap:.48,tailwhip:.5,overhead:.51,slam:.54,leapSlash:.54,pounce:.56,lash:.42,bash:.42,spin:.42,hold:.3};
const isBD=m=>!!m&&m.n==='Backdraft';
const CLIPS={
  /* turning round, on purpose. It winds up over the shoulder, lets go, and is very pleased with itself */
  backup:(p,o)=>{const e=K(p,0,0,.06,1,1,1),q=Math.sin(p*160);o.ry+=e*Math.PI;o.rx+=e*.34;o.s+=e*(-.16+q*.025);o.hx+=e*-.3;o.hy+=e*.75;o.tail+=e*1.1;o.aR+=e*-1.0;o.aL+=e*-1.0;o.oR+=e*.5;o.oL+=e*.5;o.lA+=e*.22;o.lB+=e*-.22;o.hip+=e*q*.5;o.face='angry'},
  backdraft:(p,o)=>{const e=K(p,0,.6,.05,1,.8,1,.97,0,1,0),b=K(p,0,0,.1,0,.14,1,.7,1,.8,0,1,0),q=Math.sin(p*210);o.ry+=e*Math.PI;o.rx+=e*.4+b*.16;o.s+=K(p,0,-.24,.1,-.36,.16,.2,.3,.02,.7,0,.8,-.12,1,0)+b*q*.03;o.x+=b*q*.03;o.hx+=e*-.4;o.hy+=e*(.75-b*.5);o.tail+=e*1.5+b*q*.12;o.aR+=e*-1.3+b*q*.1;o.aL+=e*-1.3-b*q*.1;o.oR+=e*.7;o.oL+=e*.7;o.lA+=b*.4;o.lB+=b*-.4;o.y+=b*.05;o.face=p<.14?'angry':p<.72?'hurt':'happy'},
  /* carried by somebody else: no moves of its own */
  held:(p,o)=>{const e=K(p,0,0,.1,1,.92,1,1,0),q=Math.sin(p*30);o.aR+=e*(-2.1+q*.25);o.aL+=e*(-1.9-q*.25);o.oR+=e*.5;o.oL+=e*.5;o.lA+=e*.4*q;o.lB+=e*-.4*q;o.hx+=e*-.35;o.rx+=e*-.3;o.jaw+=e*.6;o.face='hurt'},
  floored:(p,o)=>{o.s+=K(p,0,-.5,.14,-.4,.4,-.12,1,-.05);o.rx+=K(p,0,-1.35,.6,-1.3,1,-.9);o.aR+=-1.2;o.aL+=-1.2;o.oR+=.8;o.oL+=.8;o.hx+=-.3;o.face='dizzy'},
  /* ---- strikes: wind up, smear, connect, settle ---- */
  jab:(p,o)=>{o.aR+=K(p,0,0,.3,1.1,.46,-1.75,.7,-1.6,1,0);o.ry+=K(p,0,0,.3,-.7,.46,.75,.7,.6,1,0);o.long+=K(p,0,0,.3,-.16,.44,.42,.62,-.06,1,0);o.z+=K(p,0,0,.3,-.14,.46,.34,.75,.28,1,0);o.lA+=K(p,0,0,.3,.4,.46,-.6,1,0);o.face='angry'},
  cross:(p,o)=>{o.aL+=K(p,0,0,.3,1.1,.46,-1.8,.7,-1.6,1,0);o.ry+=K(p,0,0,.3,.7,.46,-.8,.7,-.6,1,0);o.long+=K(p,0,0,.3,-.16,.44,.46,.62,-.06,1,0);o.z+=K(p,0,0,.3,-.14,.46,.38,.75,.3,1,0);o.lB+=K(p,0,0,.3,.4,.46,-.6,1,0);o.face='angry'},
  uppercut:(p,o)=>{o.s+=K(p,0,0,.3,-.34,.46,.42,.66,.2,.86,-.2,1,0);o.y+=hopArc(p,.36,.88,.62);o.aR+=K(p,0,0,.3,.9,.48,-2.95,.75,-2.6,1,0);o.rx+=K(p,0,0,.3,.35,.48,-.4,.8,-.1,1,0);o.ry+=K(p,0,0,.3,-.5,.5,.5,1,0);o.jaw+=K(p,.3,0,.45,.7,.8,0);o.face='angry'},
  overhead:(p,o)=>{o.y+=hopArc(p,.18,.52,.5);o.aR+=K(p,0,0,.34,-3,.5,-.3,.72,-.5,1,0);o.aL+=K(p,0,0,.34,-3,.5,-.3,.72,-.5,1,0);o.rx+=K(p,0,0,.34,-.4,.52,.62,.74,.45,1,0);o.s+=K(p,0,0,.14,-.22,.34,.32,.53,-.38,.7,.1,1,0);o.jaw+=K(p,.2,0,.34,.8,.6,.1,1,0);o.face='angry'},
  kick:(p,o)=>{o.lA+=K(p,0,0,.28,.9,.46,-1.9,.66,-1.7,1,0);o.rx+=K(p,0,0,.28,.2,.46,-.5,.7,-.4,1,0);o.y+=hopArc(p,.25,.8,.22);o.aR+=K(p,0,0,.4,.9,1,0);o.aL+=K(p,0,0,.4,-1.2,1,0);o.long+=K(p,0,0,.28,-.12,.44,.24,.7,0);o.z+=K(p,0,0,.3,-.1,.46,.34,1,0);o.face='angry'},
  spin:(p,o)=>{o.ry+=K(p,0,0,.24,-.9,.76,12.9,.9,12.566);o.oR+=K(p,0,0,.24,.2,.4,1.5,.7,1.4,1,0);o.oL+=K(p,0,0,.24,.2,.4,1.5,.7,1.4,1,0);o.s+=K(p,0,0,.24,-.25,.42,.18,.7,.1,.84,-.16,1,0);o.y+=hopArc(p,.26,.78,.28);o.tail+=K(p,.2,0,.5,1.2,1,0);o.face=p>.82?'dizzy':'angry'},
  headbutt:(p,o)=>{o.rx+=K(p,0,0,.32,-.55,.47,.8,.68,.55,1,0);o.hx+=K(p,0,0,.32,-.4,.47,.5,1,0);o.long+=K(p,0,0,.32,-.24,.45,.55,.6,-.14,1,0);o.z+=K(p,0,0,.32,-.24,.47,.46,.7,.3,1,0);o.y+=hopArc(p,.3,.7,.2);o.face=p<.47?'angry':'hurt'},
  bite:(p,o)=>{o.hx+=K(p,0,0,.3,-.6,.46,.25,.6,.1,1,0);o.jaw+=K(p,0,0,.3,1.05,.45,1.1,.5,0,.58,.35,.64,0);o.long+=K(p,0,0,.3,-.22,.46,.6,.6,.3,1,0);o.z+=K(p,0,0,.3,-.18,.47,.42,.72,.34,1,0);o.rz+=p>.5&&p<.8?Math.sin(p*70)*.16:0;o.rx+=K(p,0,0,.3,-.25,.46,.3,1,0);o.face='angry'},
  pounce:(p,o)=>{o.s+=K(p,0,0,.26,-.42,.38,.34,.56,.1,.66,-.4,.8,.14,1,0);o.y+=hopArc(p,.28,.64,.72);o.rx+=K(p,.24,0,.38,-.55,.6,.4,1,0);o.long+=K(p,.26,0,.42,.4,.62,0);o.z+=K(p,0,0,.26,-.2,.56,.4,1,0);o.lA+=K(p,.26,0,.42,-1.1,.62,0);o.lB+=K(p,.26,0,.42,1.1,.62,0);o.jaw+=K(p,.3,0,.42,.6,.7,0);o.face='angry'},
  tailwhip:(p,o)=>{o.ry+=K(p,0,0,.28,.6,.5,-3.3,.68,-3.1,1,-6.283);o.tail+=K(p,0,0,.3,-1,.5,1.6,.7,.8,1,0);o.s+=K(p,0,0,.28,-.2,.48,.16,1,0);o.y+=hopArc(p,.3,.6,.2);o.face='angry'},
  slam:(p,o)=>{o.s+=K(p,0,0,.2,-.42,.32,.5,.46,.3,.54,-.56,.7,.26,.84,-.1,1,0);o.y+=hopArc(p,.21,.53,1.25);o.aR+=K(p,.2,0,.34,-2.7,.54,-.4,1,0);o.aL+=K(p,.2,0,.34,-2.7,.54,-.4,1,0);o.jaw+=K(p,.2,0,.34,.8,.55,0);o.face='angry'},
  coil:(p,o)=>{o.s+=K(p,0,0,.3,-.46,.46,.5,.62,.22,.78,-.14,1,0);o.rx+=K(p,0,0,.3,-.35,.47,.95,.66,.7,1,0);o.z+=K(p,0,0,.3,-.2,.47,.3,1,0);o.jaw+=K(p,.2,0,.4,1,.52,0);o.ry+=p<.34?Math.sin(p*44)*.14:0;o.face='angry'},
  flap:(p,o)=>{o.y+=K(p,0,0,.3,.55,.46,.2,.7,.35,1,0);o.wing+=Math.sin(p*46)*.9;o.oR+=.9+Math.sin(p*46)*.8;o.oL+=.9+Math.sin(p*46)*.8;o.rx+=K(p,0,0,.3,-.5,.48,.7,1,0);o.lA+=K(p,.2,0,.46,-1.3,1,0);o.lB+=K(p,.2,0,.46,-1.3,1,0);o.z+=K(p,0,0,.3,-.2,.48,.42,1,0);o.jaw+=K(p,.3,0,.46,.6,.6,0);o.face='angry'},
  /* a guitar: one hand up the neck, the other one going like mad */
  strum:(p,o,r)=>{const e=K(p,0,0,.1,1,.86,1,1,0),q=Math.sin(p*38);o.aR+=e*(-.95+q*.34);o.oR+=e*(-.42-q*.12);o.aL+=e*-1.35;o.oL+=e*(.12+Math.sin(p*9)*.12);o.ry+=e*-.16;o.rx+=e*Math.sin(p*19)*.1;o.hx+=e*Math.sin(p*19)*.26;o.lB+=e*-.3;o.face=p<.7?'happy':'angry'},
  /* sword work */
  slashDown:(p,o)=>{o.aR+=K(p,0,0,.32,-3.1,.47,.55,.7,.4,1,0);o.oR+=K(p,0,0,.32,.4,.47,-.3,1,0);o.ry+=K(p,0,0,.32,-.6,.48,.7,.7,.5,1,0);o.rx+=K(p,0,0,.32,-.28,.48,.42,1,0);o.long+=K(p,0,0,.32,-.1,.45,.3,.65,0);o.z+=K(p,0,0,.32,-.16,.47,.34,1,0);o.y+=hopArc(p,.22,.5,.2);o.face='angry'},
  slashUp:(p,o)=>{o.aR+=K(p,0,0,.32,1.0,.48,-2.9,.72,-2.7,1,0);o.oR+=K(p,0,0,.32,.6,.48,.1,1,0);o.ry+=K(p,0,0,.32,-.9,.48,.8,1,0);o.s+=K(p,0,0,.32,-.3,.48,.3,.8,0);o.y+=hopArc(p,.36,.8,.34);o.face='angry'},
  thrust:(p,o)=>{o.aR+=K(p,0,0,.34,.5,.47,-1.62,.72,-1.6,1,0);o.long+=K(p,0,0,.34,-.26,.46,.62,.66,.1,1,0);o.z+=K(p,0,0,.34,-.26,.47,.46,.74,.4,1,0);o.ry+=K(p,0,0,.34,-.8,.47,.5,1,0);o.lA+=K(p,.3,0,.47,-.9,1,0);o.lB+=K(p,.3,0,.47,.8,1,0);o.face='angry'},
  leapSlash:(p,o)=>{o.s+=K(p,0,0,.2,-.4,.34,.36,.55,-.42,.72,.1,1,0);o.y+=hopArc(p,.21,.55,1.0);o.aR+=K(p,0,0,.36,-3.2,.53,.5,.74,.4,1,0);o.rx+=K(p,.2,0,.34,-.5,.54,.6,1,0);o.lA+=K(p,.2,0,.36,-.9,.56,0);o.lB+=K(p,.2,0,.36,.7,.56,0);o.jaw+=K(p,.2,0,.36,.7,.6,0);o.face='angry'},
  /* ---- casting ---- */
  charge:(p,o,r)=>{o.s+=K(p,0,0,.3,-.2,1,-.26);o.aR+=K(p,0,0,.35,-2.4,1,-2.7);o.aL+=K(p,0,0,.35,-2.4,1,-2.7);o.oR+=.35;o.oL+=.35;o.rx+=K(p,0,0,.5,-.2,1,-.32);o.hx+=-.15;o.x+=Math.sin(r.t*62)*.022*p;o.wing+=.6;o.face='angry'},
  release:(p,o)=>{o.s+=K(p,0,-.26,.14,.3,.4,.06,.6,-.08,1,0);o.aR+=K(p,0,-2.7,.16,-1.4,.6,-1.5,1,0);o.aL+=K(p,0,-2.7,.16,-1.4,.6,-1.5,1,0);o.rx+=K(p,0,-.32,.16,.42,.55,.25,1,0);o.long+=K(p,0,0,.15,.3,.45,0);o.jaw+=K(p,0,0,.12,1,.6,.8,.8,0);o.z+=K(p,0,-.1,.16,.2,.4,-.1,1,0);o.face='angry'},
  powerup:(p,o)=>{o.s+=K(p,0,0,.2,-.36,.4,.3,.6,-.08,.8,.05,1,0);o.y+=hopArc(p,.22,.58,.4);o.ry+=K(p,.2,0,.58,6.283)-(p>.58?6.283:0);o.aR+=K(p,0,0,.2,.4,.45,-2.9,.85,-2.4,1,0);o.aL+=K(p,0,0,.2,.4,.45,-2.9,.85,-2.4,1,0);o.oR+=.4;o.oL+=.4;o.jaw+=K(p,.4,0,.6,.5,1,0);o.face='happy'},
  /* ---- defending and getting hit ---- */
  guard:(p,o)=>{const e=K(p,0,0,.14,1,.75,1,1,0);o.aR+=-1.9*e;o.aL+=-1.9*e;o.oR+=-.55*e;o.oL+=-.55*e;o.s+=-.18*e;o.rx+=-.14*e;o.hx+=.2*e;o.lA+=-.3*e;o.lB+=.3*e;o.face='shut'},
  parry:(p,o)=>{o.aR+=K(p,0,-1.4,.2,-2.6,.45,.3,1,0);o.oR+=K(p,0,0,.2,1.2,.5,.2,1,0);o.ry+=K(p,0,0,.25,.9,.6,-.2,1,0);o.s+=K(p,0,-.1,.2,.16,.5,0);o.hx+=K(p,.4,0,.6,-.2,1,0);o.face=p>.45?'happy':'angry'},
  flinch:(p,o)=>{o.rx+=K(p,0,0,.14,-.6,.5,-.2,1,0);o.hx+=K(p,0,0,.14,-.6,.4,.2,1,0);o.s+=K(p,0,0,.1,-.3,.3,.16,.6,-.06,1,0);o.z+=K(p,0,0,.16,-.3,1,0);o.aR+=K(p,0,0,.16,-1.6,1,0);o.aL+=K(p,0,0,.16,-1.2,1,0);o.oR+=K(p,0,0,.16,1,1,0);o.oL+=K(p,0,0,.16,1,1,0);o.jaw+=K(p,0,0,.1,.9,.6,0);o.face='hurt'},
  knock:(p,o)=>{o.z+=K(p,0,0,.3,-.85,.62,-1.0,.8,-.9,1,0);o.y+=hopArc(p,0,.42,.7)+hopArc(p,.42,.6,.22);o.ry+=K(p,0,0,.42,-6.283);o.rx+=K(p,0,0,.12,-.7,.42,-.9,.6,-.3,.8,0);o.s+=K(p,0,0,.08,-.4,.2,.28,.42,-.42,.54,.18,.66,-.14,.8,0);o.aR+=K(p,0,0,.15,-2.4,.6,-1,1,0);o.aL+=K(p,0,0,.15,-2.4,.6,-1,1,0);o.oR+=K(p,.05,0,.2,1.3,.7,.3,1,0);o.oL+=K(p,.05,0,.2,1.3,.7,.3,1,0);o.lA+=K(p,0,0,.2,-1,.6,0);o.lB+=K(p,0,0,.2,-.7,.6,0);o.jaw+=K(p,0,0,.1,1,.6,.2,1,0);o.face=p<.5?'shock':'dizzy'},
  stumble:(p,o,r)=>{const m=r.low4?.5:1;o.aR+=K(p,0,0,.2,-1.7,.34,-3,.6,-2.8,.85,-.5,1,0);o.aL+=K(p,0,0,.2,1,.34,-2.6,.6,-2.8,.85,-.5,1,0);o.rx+=K(p,0,0,.18,.3,.36,1.5,.6,1.5,.8,.5,1,0)*m;o.z+=K(p,0,0,.36,.4,.7,.35,1,0);o.y+=hopArc(p,.12,.36,.25);o.s+=K(p,.34,0,.4,-.3,.5,.05,.6,0);o.lA+=K(p,.2,0,.36,1,.6,.8,.8,0);o.face=p<.3?'shock':p<.75?'hurt':'dizzy'},
  dodge:(p,o)=>{o.x+=K(p,0,0,.3,.75,.7,.7,1,0);o.rz+=K(p,0,0,.25,-.55,.7,-.3,1,0);o.s+=K(p,0,0,.2,-.26,.5,.1,1,0);o.y+=hopArc(p,.08,.4,.25);o.face=p<.4?'shock':'happy'},
  ko:(p,o,r)=>{if(r.royal&&!r.coiled)return CLIPS.swoon(p,o,r);const w=p<.42?Math.sin(p*44)*(1-p)*.34:0;o.rz+=w;o.ry+=K(p,.3,0,.52,6.283);o.x+=w*.6;o.y+=hopArc(p,.5,.68,.42)+hopArc(p,.68,.8,.12);if(r.flat){o.s+=K(p,.68,0,.8,-.5,.88,-.4,1,-.52);o.long+=K(p,.68,0,.82,.3,1,.34);o.hx+=K(p,.66,0,.8,.55);o.rx+=K(p,.42,0,.55,-.35,.68,0)}else if(r.low4){o.rz+=K(p,.5,0,.68,3.05,1,3.05);o.y+=K(p,.5,0,.68,.2);o.hx+=K(p,.5,0,.7,-.5)}else o.rx+=K(p,.5,0,.68,-1.55,1,-1.55);o.s+=K(p,.5,0,.56,.2,.68,-.3,.78,.06,.86,0);o.aR+=K(p,.4,0,.62,-2.6,1,-2.8);o.aL+=K(p,.4,0,.62,-2.6,1,-2.8);o.oR+=K(p,.4,0,.7,.9);o.oL+=K(p,.4,0,.7,.9);const k=p>.72?Math.sin(p*70)*(1-p)*1.6:0;o.lA+=K(p,.5,0,.68,-.9)+k;o.lB+=K(p,.5,0,.68,-.9)-k;o.jaw+=.5;o.face='dizzy'},
  /* ---- entrances and feelings ---- */
  enter:(p,o)=>{o.y+=K(p,0,5.5,.34,0);o.s+=K(p,0,.5,.32,.6,.38,-.58,.5,.3,.6,-.12,.7,.05,.8,0);o.aR+=K(p,.3,-2.8,.4,.3,.62,0,.74,-2.7,.92,-2.5,1,0);o.aL+=K(p,.3,-2.8,.4,.3,.62,0,.74,-2.7,.92,-2.5,1,0);o.oR+=K(p,.62,0,.74,.7,1,0);o.oL+=K(p,.62,0,.74,.7,1,0);o.hx+=K(p,.6,0,.72,-.4,.94,-.35,1,0);o.jaw+=K(p,.64,0,.72,1.05,.92,.9,1,0);o.x+=p>.7&&p<.94?Math.sin(p*160)*.02:0;o.face=p<.4?'shut':'angry'},
  roar:(p,o)=>{o.s+=K(p,0,0,.25,-.3,.42,.28,.8,.2,1,0);o.hx+=K(p,0,0,.25,.35,.42,-.5,.8,-.45,1,0);o.jaw+=K(p,.2,0,.4,1.1,.8,1,1,0);o.aR+=K(p,0,0,.25,-.8,.42,-2.4,.8,-2.3,1,0);o.aL+=K(p,0,0,.25,-.8,.42,-2.4,.8,-2.3,1,0);o.oR+=.6*K(p,.25,0,.42,1,.8,1,1,0);o.oL+=.6*K(p,.25,0,.42,1,.8,1,1,0);o.x+=p>.4&&p<.8?Math.sin(p*150)*.025:0;o.wing+=K(p,.25,0,.42,1,.8,.9,1,0);o.face='angry'},
  joy:(p,o)=>{for(const a of[0,.33,.66]){const q=(p-a)/.33;if(q>=0&&q<1){o.y+=Math.sin(q*3.14)*.42;o.s+=K(q,0,-.26,.2,.2,.8,.12,1,-.26)}}o.aR+=-2.7*K(p,0,0,.12,1,.88,1,1,0);o.aL+=-2.7*K(p,0,0,.12,1,.88,1,1,0);o.oR+=.4+Math.sin(p*38)*.3;o.oL+=.4-Math.sin(p*38)*.3;o.ry+=Math.sin(p*12.5)*.35;o.tail+=Math.sin(p*50)*.7;o.jaw+=.4;o.face='happy'},
  flip:(p,o)=>{o.s+=K(p,0,0,.2,-.42,.32,.3,.6,.1,.7,-.44,.84,.16,1,0);o.y+=hopArc(p,.21,.69,1.35);o.rx+=K(p,.24,0,.64,-6.283)+(p>.64?6.283:0);o.aR+=K(p,.2,0,.34,-2,.6,-2,.72,-2.8,.92,-2.6,1,0);o.aL+=K(p,.2,0,.34,-2,.6,-2,.72,-2.8,.92,-2.6,1,0);o.lA+=K(p,.24,0,.4,-1.3,.62,0);o.lB+=K(p,.24,0,.4,-1.3,.62,0);o.face='happy'},
  flexing:(p,o)=>{const e=K(p,0,0,.12,1,.9,1,1,0),q=p<.5?0:1;o.aR+=(q?-2.5:-1.4)*e;o.oR+=(q?.9:1.1)*e;o.aL+=(q?-1.4:-2.5)*e;o.oL+=(q?1.1:.9)*e;o.s+=(boing((p%.5)*2,2)*.18)*e;o.ry+=(q?-.35:.35)*e;o.hx+=-.2*e;o.face='happy'},
  dance:(p,o)=>{const b=p*4*6.283;o.x+=Math.sin(b*.5)*.2;o.rz+=Math.sin(b*.5)*.24;o.y+=Math.abs(Math.sin(b))*.16;o.s+=Math.cos(b*2)*.1;o.aR+=-1.4+Math.sin(b*.5)*1.3;o.aL+=-1.4-Math.sin(b*.5)*1.3;o.oR+=.6;o.oL+=.6;o.hz+=-Math.sin(b*.5)*.3;o.tail+=Math.sin(b)*.8;o.lA+=Math.sin(b*.5)*.5;o.lB+=-Math.sin(b*.5)*.5;o.face='happy'},
  surprise:(p,o)=>{o.s+=K(p,0,0,.1,-.34,.26,.42,.5,.1,.7,-.14,1,0);o.y+=hopArc(p,.12,.5,.5);o.aR+=K(p,.1,0,.24,-2.6,.6,-1.6,1,0);o.aL+=K(p,.1,0,.24,-2.6,.6,-1.6,1,0);o.oR+=K(p,.1,0,.24,1,.7,.4,1,0);o.oL+=K(p,.1,0,.24,1,.7,.4,1,0);o.jaw+=K(p,.1,0,.24,.9,.7,.4,1,0);o.lA+=K(p,.1,0,.24,-.5,.5,0);o.lB+=K(p,.1,0,.24,.5,.5,0);o.face='shock'},
  sniff:(p,o)=>{const e=K(p,0,0,.16,1,.84,1,1,0);o.hx+=(.55+Math.sin(p*60)*.09)*e;o.rx+=.22*e;o.z+=.14*e;o.hy+=Math.sin(p*14)*.4*e;o.tail+=Math.sin(p*40)*.4;o.face=p>.7?'happy':''},
  no:(p,o)=>{o.hy+=Math.sin(p*31)*.75*K(p,0,0,.12,1,.85,1,1,0);o.ry+=Math.sin(p*31)*.14;o.rx+=-.08;o.oR+=.2;o.oL+=.2;o.face='shut'},
  nod:(p,o)=>{o.hx+=(.2+Math.sin(p*25)*.3)*K(p,0,0,.1,1,.88,1,1,0);o.s+=-Math.abs(Math.sin(p*12.5))*.05;o.face='happy'},
  scratch:(p,o)=>{const e=K(p,0,0,.14,1,.86,1,1,0);o.aR+=(-2.6+Math.sin(p*66)*.22)*e;o.oR+=-.15*e;o.hz+=.3*e;o.lA+=0;o.rz+=.06*e;o.face='shut'},
  yawn:(p,o)=>{const e=K(p,0,0,.3,1,.72,1,1,0);o.s+=K(p,0,0,.35,.24,.7,.2,.86,-.1,1,0);o.aR+=-2.9*e;o.aL+=-2.9*e;o.oR+=.4*e;o.oL+=.4*e;o.hx+=-.42*e;o.jaw+=1.05*e;o.face='shut'},
  look:(p,o)=>{o.hy+=K(p,0,0,.18,-.9,.42,-.9,.58,.9,.84,.9,1,0);o.ry+=K(p,0,0,.18,-.22,.42,-.22,.58,.22,.84,.22,1,0);o.s+=K(p,0,0,.2,.1,.8,.1,1,0)},
  stomp:(p,o)=>{for(const a of[0,.33,.66]){const q=(p-a)/.33;if(q>=0&&q<1){o.s+=K(q,0,0,.35,.12,.52,-.24,.8,0);const l=K(q,0,0,.35,-1,.5,0);a===.33?o.lB+=l:o.lA+=l}}o.aR+=-.5;o.aL+=-.5;o.oR+=.3;o.oL+=.3;o.rx+=.12;o.jaw+=Math.abs(Math.sin(p*9.4))*.4;o.face='angry'},
  wiggle:(p,o)=>{const e=K(p,0,0,.15,1,.85,1,1,0);o.s+=-.2*e;o.ry+=Math.sin(p*50)*.22*e;o.rx+=.16*e;o.tail+=Math.sin(p*50)*1*e;o.face='happy'},
  hop:(p,o)=>{o.s+=K(p,0,0,.22,-.28,.42,.24,.74,.06,.84,-.22,1,0);o.y+=hopArc(p,.24,.82,.4);o.aR+=K(p,.2,0,.45,-1.2,.85,0);o.aL+=K(p,.2,0,.45,-1.2,.85,0);o.oR+=K(p,.2,0,.45,.8,.85,0);o.oL+=K(p,.2,0,.45,.8,.85,0);o.face='happy'},
  /* ---- mostly for people ---- */
  wave:(p,o)=>{const e=K(p,0,0,.14,1,.86,1,1,0);o.aR+=-2.75*e;o.oR+=(.35+Math.sin(p*32)*.42)*e;o.rz+=-.09*e;o.hz+=.16*e;o.s+=Math.abs(Math.sin(p*16))*.05*e;o.face='happy'},
  point:(p,o)=>{o.aR+=K(p,0,0,.24,.9,.4,-1.72,.84,-1.62,1,0);o.ry+=K(p,0,0,.24,-.6,.4,.42,.84,.36,1,0);o.long+=K(p,0,0,.24,-.14,.38,.26,.6,.04,1,0);o.z+=K(p,0,0,.24,-.1,.4,.2,1,0);o.lA+=K(p,.24,0,.4,-.7,.84,-.6,1,0);o.lB+=K(p,.24,0,.4,.5,.84,.4,1,0);o.aL+=K(p,0,0,.4,.5,1,0);o.face='angry'},
  cheer:(p,o)=>{for(const a of[0,.5]){const q=(p-a)*2;if(q>=0&&q<1){o.y+=Math.sin(q*3.14)*.46;o.s+=K(q,0,-.24,.2,.2,.8,.1,1,-.2)}}o.aR+=-2.9;o.aL+=-2.9;o.oR+=.3+Math.sin(p*36)*.2;o.oL+=.3+Math.sin(p*36)*.2;o.lA+=Math.sin(p*18)*.3;o.lB+=-Math.sin(p*18)*.3;o.face='happy'},
  gasp:(p,o)=>{o.s+=K(p,0,0,.12,-.2,.3,.22,.8,.12,1,0);o.rx+=K(p,0,0,.25,-.26,.8,-.2,1,0);o.aR+=K(p,0,0,.22,-2.35,.8,-2.3,1,0);o.aL+=K(p,0,0,.22,-2.35,.8,-2.3,1,0);o.oR+=-.35;o.oL+=-.35;o.x+=p>.3&&p<.8?Math.sin(p*110)*.012:0;o.face='shock'},
  facepalm:(p,o)=>{const e=K(p,0,0,.24,1,.82,1,1,0);o.aR+=-2.42*e;o.oR+=-.42*e;o.hx+=.42*e;o.rx+=.12*e;o.s+=-.08*e;o.hy+=p>.35&&p<.8?Math.sin(p*36)*.2:0;o.face='shut'},
  laugh:(p,o)=>{const e=K(p,0,0,.1,1,.9,1,1,0);o.rx+=(-.24+Math.sin(p*50)*.08)*e;o.s+=Math.sin(p*50)*.07*e;o.aR+=-.9*e;o.aL+=-.9*e;o.oR+=-.35*e;o.oL+=-.35*e;o.hx+=-.24*e;o.jaw+=(.6+Math.sin(p*50)*.3)*e;o.face='happy'},
  shrug:(p,o)=>{const e=K(p,0,0,.25,1,.75,1,1,0);o.oR+=1.05*e;o.oL+=1.05*e;o.aR+=-.75*e;o.aL+=-.75*e;o.hz+=.3*e;o.s+=.07*e},
  slump:(p,o)=>{const e=K(p,0,0,.3,1);o.rx+=.42*e;o.hx+=.6*e;o.s+=-.16*e;o.aR+=-.55*e;o.aL+=-.55*e;o.face='hurt'},
  tap:(p,o)=>{o.lA+=-Math.max(0,Math.sin(p*38))*.34;o.oR+=.5;o.oL+=.5;o.aR+=-.3;o.aL+=-.3;o.hz+=.12;o.hy+=.3},
  bow:(p,o)=>{const e=K(p,0,0,.3,1,.65,1,1,0);o.rx+=.95*e;o.hx+=.2*e;o.aR+=.4*e;o.aL+=-1.2*e;o.face='shut'},
  sneeze:(p,o)=>{o.hx+=K(p,0,0,.5,-.6,.58,.7,.75,.2,1,0);o.rx+=K(p,0,0,.5,-.3,.58,.6,.8,0);o.s+=K(p,0,0,.5,.24,.58,-.34,.75,.1,1,0);o.z+=K(p,.5,0,.58,-.16,1,0);o.aR+=K(p,0,0,.5,-1.8,1,0);o.aL+=K(p,0,0,.5,-1.8,1,0);o.jaw+=K(p,.2,0,.5,.8,.6,.2,.8,0);o.face=p<.55?'shut':'hurt'},
  startle:(p,o)=>CLIPS.surprise(p,o),
  /* ---- royalty ---- */
  /* a wide, slow gather: reach out low, sweep up and over, draw the whole field in to the chest */
  beckon:(p,o)=>{const e=K(p,0,0,.16,1,.84,1,1,0);o.aR+=K(p,0,0,.18,-.75,.42,-2.55,.6,-2.2,.76,-1.25,.88,-1.2,1,0);o.oR+=K(p,0,0,.18,1.35,.42,1.15,.6,.45,.76,-.35,.88,-.3,1,0);o.aL+=.3*e;o.oL+=.42*e;o.ry+=K(p,0,0,.18,-.42,.42,-.2,.76,.34,.88,.28,1,0);o.hy+=K(p,0,0,.18,-.35,.45,.1,.76,-.2,1,0);o.hz+=K(p,0,0,.3,-.12,.7,.2,.9,.16,1,0);o.hx+=-.16*e;o.hip+=K(p,0,0,.2,1.3,.45,.3,.74,-1.4,.9,-1.2,1,0);o.s+=K(p,0,0,.18,-.05,.45,.1,.74,-.05,1,0);o.rx+=K(p,0,0,.42,-.12,.76,.06,1,0);o.wing+=K(p,0,0,.42,.7,.76,-.2,1,0);o.jaw+=K(p,.3,0,.45,.45,.7,.25,.9,0);o.tail+=Math.sin(p*12.6)*.4*e;o.face=p<.14?'':'happy'},
  /* how a queen loses: a stagger, the back of a hand to the brow, then she sinks and folds down onto her side */
  swoon:(p,o)=>{const w=p<.4?Math.sin(p*38)*(1-p)*.2:0;o.rz+=w+K(p,.46,0,.6,.3,.76,1.5,.82,1.4,.88,1.47,1,1.47);o.ry+=K(p,.1,0,.4,.35,.7,.1,1,.1);o.rx+=K(p,.2,0,.42,-.2,.7,.08,1,.08);o.s+=K(p,.4,0,.58,-.22,.74,.05,.8,-.08,.9,0);o.aR+=K(p,.08,0,.3,-2.5,.56,-2.4,.78,-1.3,1,-1.5);o.oR+=K(p,.1,0,.3,-.4,.56,-.35,.78,.15,1,.1);o.aL+=K(p,.4,0,.62,-.9,.78,-2.3,1,-2.5);o.oL+=K(p,.3,0,.5,.7,.78,.1,1,.1);o.lA+=K(p,.44,0,.6,-.35,.78,-.5,1,-.42);o.lB+=K(p,.44,0,.6,.1,.78,-.14,1,-.1);o.hz+=K(p,.4,0,.6,.25,.8,-.3,1,-.22);o.hx+=K(p,.1,0,.35,-.35,.7,.1,1,.16);o.hip+=K(p,.1,0,.4,1.6,.8,-1.2,1,-1);o.jaw+=K(p,.05,0,.2,.6,.6,.3,1,.15);o.face=p<.2?'hurt':'dizzy'},
  /* the arm goes up, everything waits, then it falls on the target */
  command:(p,o)=>{o.aR+=K(p,0,0,.26,-2.95,.36,-3,.46,-1.1,.52,-1.38,.86,-1.32,1,0);o.oR+=K(p,0,0,.26,.35,.36,.3,.46,-.12,.86,-.1,1,0);o.aL+=K(p,0,0,.3,.25,.46,.6,.86,.5,1,0);o.oL+=K(p,0,0,.3,.25,.46,.75,.86,.65,1,0);o.ry+=K(p,0,0,.3,-.5,.46,.38,.86,.32,1,0);o.hy+=K(p,0,0,.3,.42,.46,-.3,.86,-.26,1,0);o.hx+=K(p,0,0,.3,-.26,.46,.1,.86,.05,1,0);o.s+=K(p,0,0,.28,.13,.46,-.1,.56,.05,.7,0);o.long+=K(p,.34,0,.46,.2,.6,0);o.z+=K(p,0,0,.3,-.08,.46,.16,.86,.14,1,0);o.lA+=K(p,.34,0,.46,-.42,.86,-.36,1,0);o.lB+=K(p,.34,0,.46,.26,.86,.22,1,0);o.hip+=K(p,0,0,.3,1,.46,-1.5,.86,-1.3,1,0);o.wing+=K(p,.3,0,.46,1.1,.7,.7,1,0);o.jaw+=K(p,.38,0,.46,.95,.66,.5,.8,0);o.tail+=K(p,.34,0,.46,.8,.86,.4,1,0);o.face='angry'},
  /* idle vanity: hand to the hip, weight over, a look down the nose */
  preen:(p,o)=>{const e=K(p,0,0,.18,1,.82,1,1,0);o.hip+=1.5*e;o.aL+=.35*e;o.oL+=.5*e;o.aR+=(-2.2+Math.sin(p*19)*.14)*e;o.oR+=(-.12+Math.sin(p*19)*.1)*e;o.hz+=.2*e;o.hy+=-.4*e;o.hx+=-.2*e;o.ry+=.2*e;o.face=p>.25&&p<.8?'shut':''}
};

/* ---------- temperaments ---------- */
const PERSONA={
  bouncy:{idle:(o,t)=>{const b=t*4.6;o.y+=Math.abs(Math.sin(b))*.07;o.s+=-Math.cos(b*2)*.055;o.aR+=-.25+Math.sin(b)*.2;o.aL+=-.25-Math.sin(b)*.2;o.oR+=.22;o.oL+=.22;o.hz+=Math.sin(b)*.1},fid:['hop','wiggle','joy','look']},
  cocky:{idle:(o,t)=>{const b=t*1.7;o.rz+=Math.sin(b)*.055;o.x+=Math.sin(b)*.035;o.hx+=-.15;o.hz+=Math.sin(b+.7)*.11;o.oR+=.55;o.oL+=.34;o.aR+=.28;o.aL+=.1+Math.sin(b*2)*.06;o.s+=Math.sin(b*2)*.025},fid:['flexing','laugh','tap','look']},
  fierce:{idle:(o,t)=>{const b=t*5.4;o.rx+=.13;o.hx+=-.08;o.y+=Math.abs(Math.sin(b))*.035;o.s+=-.05-Math.cos(b*2)*.03;o.aR+=-1.25+Math.sin(b)*.12;o.aL+=-1.05-Math.sin(b)*.12;o.oR+=.12;o.oL+=.12;o.lA+=-.16;o.lB+=.16;o.x+=Math.sin(b*.5)*.03},fid:['stomp','roar','look']},
  sleepy:{idle:(o,t)=>{const c=(t*.23)%1,n=c<.8?c/.8:0;o.hx+=n*n*.62-(c>.8&&c<.9?.25:0);o.rx+=n*.09;o.s+=Math.sin(t*1.5)*.05-n*.06;o.rz+=Math.sin(t*.8)*.05;o.aR+=.05;o.aL+=.05;if(n>.55)o.face='shut'},fid:['yawn','scratch']},
  shy:{idle:(o,t)=>{const b=Math.sin(t*.9);o.hy+=b>.35?.5:b<-.35?-.5:0;o.hx+=.16;o.aR+=-.95;o.aL+=-.95;o.oR+=-.34;o.oL+=-.34;o.s+=-.05+Math.sin(t*3)*.02;o.x+=Math.sin(t*31)*.006;o.ry+=b*.1},fid:['look','sneeze','nod']},
  goofy:{idle:(o,t)=>{const b=t*2.5;o.rz+=Math.sin(b)*.12;o.x+=Math.sin(b)*.06;o.hz+=-Math.sin(b+.5)*.26;o.aR+=Math.sin(b)*.7;o.aL+=-Math.sin(b)*.7;o.oR+=.18;o.oL+=.18;o.s+=-Math.cos(b*2)*.045;o.y+=Math.abs(Math.cos(b))*.03},fid:['dance','laugh','scratch','flip']}
};
const PERSONAS=Object.keys(PERSONA);
/* the queens' own manner: weight rolling slowly from hip to hip, chin level. Kept out of PERSONAS so nobody else gets it */
PERSONA.regal={idle:(o,t)=>{const b=t*1.25,s=Math.sin(b);o.hip+=s*1.15;o.rz+=-s*.022;o.hz+=s*.07;o.hx+=-.07;o.hy+=Math.sin(t*.47)*.18;o.aR+=.06+Math.sin(b+.6)*.07;o.aL+=.06-Math.sin(b+.6)*.07;o.oR+=.2+s*.05;o.oL+=.2-s*.05;o.s+=Math.sin(b*2)*.016;o.tail+=Math.sin(b-.7)*.25;o.lA+=-s*.05;o.lB+=s*.05},fid:['preen','look','nod']};
const personaOf=(seed,eye)=>eye==='fierce'?'fierce':eye==='sleepy'?'sleepy':eye==='dot'?'shy':['bouncy','cocky','goofy','bouncy','goofy','shy'][seed%6];
/* what each body does when a combo connects */
const STRIKES={anthro:['jab','cross','kick','uppercut','spin','overhead'],biped:['jab','cross','headbutt','uppercut','spin'],quad:['pounce','bite','headbutt','tailwhip'],snake:['bite','coil','tailwhip'],worm:['coil','bite','slam'],blob:['slam','headbutt','spin'],bird:['flap','bite','kick','spin'],bug:['headbutt','bite','pounce'],floater:['spin','coil','slam'],brute:['overhead','jab','cross','slam'],queen:['cross','spin','jab','uppercut','tailwhip']};
const BLADE=['slashDown','slashUp','thrust','spin','leapSlash'];

/* ---------- the rig ---------- */
const _pv=new THREE.Vector3(),_eu=new THREE.Euler(0,0,0,'YXZ');
class Rig{
  constructor(o){Object.assign(this,{jaw:null,ears:null,head:null,legA:[],legB:[],tails:[],wingL:null,wingR:null,armR:null,armL:null,segs:[],tent:[],hover:0,n:1,mid:.5,gait:'walk',persona:'bouncy',seed:0,face:()=>{}},o);this.low4=['trot','scuttle','inch','hop','glide','plod','creep','sidle','soar','swim','roll','strut'].includes(this.gait);this.flat=['slither','hop','pulse','drift','bob'].includes(this.gait)||!!this.coiled;this.royal=this.gait==='sway';this.t=0;this.w=0;this.clip=null;this.calm=0;this.next=2+Math.random()*4;this.vy=this.py=0;this.sp={};this.look=null;this.status=null;this.low=false;this.talk=0;this.hold=null;if(this.inner)this.inner.rotation.order='YXZ'}
  /* ms is how long the clip lasts; held clips stay on their last pose */
  play(n,ms=600,o={}){if(!CLIPS[n])return this;{const d=Math.max(.05,ms/1000);this.clip={n,s:(this.rt??this.t)-(o.at||0)*d,d,...o}}this.next=this.t+2.5+Math.random()*4;return this}
  /* a face to keep until the next shot, whatever the body is doing */
  wear(n){this.hf=n&&n!=='normal'?n:null;this.face(n||'')}
  busy(){return this.clip&&!this.clip.fid}
  stop(){this.clip=null}
  spring(k,target,dt,st=120,dm=11){const s=this.sp[k]=this.sp[k]||{x:0,v:0};s.v+=((target-s.x)*st-s.v*dm)*dt;s.x+=s.v*dt;return s.x}
  tick(t,walk=0,quiet=false){
    /* the worst of them move like something on wires: a pose, a gap, the next pose */
    this.rt=t;if(this.form>2&&!(typeof BW!=='undefined'&&BW)){const f=this.clip?15:9;t=Math.floor(t*f)/f}
    let dt=t-this.t;if(!(dt>0))dt=0;dt=Math.min(.05,dt);this.t=t;this.w+=((walk?1:0)-this.w)*Math.min(1,dt*12);const o=zeroPose(),q=t+this.seed%9,W=this.w,P=PERSONA[this.persona];
    let env=0,c=this.clip,p=0;if(c){p=(t-c.s)/c.d;if(p>=1&&!c.keep){this.clip=null;c=null}else{p=Math.min(1,p);env=Math.min(1,Math.max(0,p)*7)*(c.keep?1:Math.min(1,(1-p)*7))}}
    /* idle, softened while walking or acting */
    const a=zeroPose();P.idle(a,q);if(this.form>2){a.aR*=.3;a.aL*=.3;a.oR*=.4;a.oL*=.4}if(this.low){a.rx+=.2;a.hx+=.24;a.s+=Math.sin(q*7)*.06-.06;a.aR*=.4;a.aL*=.4;a.jaw+=.3+Math.sin(q*7)*.2;a.face=a.face||'hurt'}
    const st=this.status;if(st==='chill'){a.x+=Math.sin(t*58)*.022;a.s-=.1;a.aR+=-1.1;a.aL+=-1.1;a.oR-=.4;a.oL-=.4}if(st==='shock'&&Math.sin(t*2.3)>.72){a.x+=Math.sin(t*90)*.05;a.s+=Math.sin(t*70)*.12;a.face='hurt'}if(st==='venom'){a.rz+=Math.sin(t*1.6)*.2;a.hz+=Math.sin(t*1.6+1)*.25;a.face=a.face||'dizzy'}if(st==='burn'&&Math.sin(t*2.1)>.6){a.y+=Math.abs(Math.sin(t*13))*.14;a.aR+=Math.sin(t*30)*.8;a.aL-=Math.sin(t*30)*.8;a.face='hurt'}
    const k=(1-env*.92)*(1-W*.85);for(const i in a)if(i!=='face')o[i]+=a[i]*k;if(!env&&W<.5)o.face=a.face;
    if(W>.02)this.walkPose(o,q,W);
    /* running for dear life, and the one doing the chasing */
    if(this.panic){const m=t*17,k=this.panic;o.aR+=(-2.5+Math.sin(m)*.5)*k;o.aL+=(-2.5-Math.sin(m+.6)*.5)*k;o.oR+=.35*k;o.oL+=.35*k;o.jaw+=(.7+Math.sin(m*.9)*.2)*k;o.hz+=Math.sin(m*.5)*.1*k;o.face='shock'}
    if(this.rage){o.rx+=.16*this.rage;if(this.rage>1){o.x+=Math.sin(t*55)*.02;o.jaw+=.4}o.jaw+=.5+Math.sin(t*9)*.25;o.aR+=-1.5+Math.sin(t*12)*.4;o.aL+=-1.5-Math.sin(t*12)*.4;o.face='angry'}
    if(this.talk&&!env){const m=t*9;o.jaw+=Math.max(0,Math.sin(m*1.7))*.7;o.aR+=-.8+Math.sin(m*.43)*.7;o.oR+=.3;o.aL+=-.4+Math.sin(m*.31+2)*.5;o.oL+=.25;o.hx+=Math.sin(m*.6)*.1;o.hz+=Math.sin(m*.27)*.14;o.s+=Math.sin(m*.8)*.025;o.face=Math.sin(m*1.7)>0?'talk':''}
    if(this.hold==='tray'){o.aL=-1.42+Math.sin(t*2.2)*.03;o.oL=.12}if(this.hold==='read'){o.hx+=.5;o.aR+=-1.15;o.aL+=-1.15;o.oR-=.2;o.oL-=.2}if(this.hold==='reach'){o.aR+=-2.3+Math.sin(t*4)*.3;o.aL+=-2-Math.sin(t*4)*.3}
    if(c){CLIPS[c.n](p,o,this);if(c.motionKind&&!isStill.matches)maPose(p,o,c)}if(this.royal&&o.rx<-.3){const u=1-.7*clamp01((-o.rx-.3)/.5);o.lA*=u;o.lB*=u}if(this.coiled){o.rx*=.45;o.hip*=.4}
    if(!c&&!walk&&!quiet&&t>this.next){this.next=t+3+Math.random()*5;const f=(this.fids||P.fid);const n=f[Math.floor(Math.random()*f.length)];if(!this.low&&!this.talk&&!this.hold)this.play(n,{dance:1900,flexing:1500,laugh:1100,yawn:2100,look:1700,scratch:1300,preen:2600,joy:1000,tap:1800,sneeze:1200,roar:1000,flip:1000,stomp:1100}[n]||800,{fid:1})}
    if(this.form)this.curse(o,t,1-env*.8);this.bdt=dt;
    /* loose parts trail behind */
    const vy=dt?(o.y-this.py)/dt:0;this.py=o.y;const turn=dt?clamp((o.ry-(this.pry||0))/dt,-9,9):0;this.pry=o.ry;
    const ear=this.spring('e',clamp(-vy*.11+o.rx*.4+o.long*.9-o.s*.8,-1,1),dt,150,8),tl=this.spring('t',clamp(-turn*.12,-1.2,1.2),dt,70,7),tu=this.spring('u',clamp(-vy*.12+o.s*.7,-1,1),dt,90,8),hd=this.spring('h',clamp(-vy*.035,-.35,.35),dt,170,12);
    this.apply(o,q,{ear,tl,tu,hd,W});
  }
  /* the curse pulling at it: the head hangs wrong, the back bows, and now and then a joint goes on its own */
  curse(o,t,k){
    const f=this.form,q=Math.floor(t*9),R=i=>{const v=Math.sin(q*12.9898+i*78.233+this.seed)*43758.5453;return v-Math.floor(v)},sd=this.seed%2?1:-1;
    o.hz+=[0,.1,.2,.34][f]*sd*k;if(f<2)return;if(this.up){o.rx+=(f>2?.2:.1)*k;o.hx-=(f>2?.16:.08)*k}o.jaw+=(f>2?.42:.24)+Math.sin(t*3.1)*.06;
    const r=R(1);if(r<(f>2?.13:.035)){o.hz+=(R(2)-.5)*1.7*k;o.hy+=(R(3)-.5)*1.3*k}if(f>2){if(r>.9)o.aR+=(R(4)-.7)*1.5*k;if(r>.82&&r<.9)o.aL+=(R(5)-.7)*1.5*k;if(r>.45&&r<.5)o.rz+=(R(6)-.5)*.3*k}
  }
  /* elbows and knees. They read what the shoulder and the hip are already doing, so every clip gets them for nothing */
  bend(o,L){
    const dt=this.bdt||0,to=(m,k,v,sp)=>{const u=m.userData;return u[k]=u[k]==null||!dt?(u[k]??v):u[k]+(v-u[k])*Math.min(1,dt*sp)},ln=clamp01(o.long*2.6);
    [[this.armR,o.aR,o.oR],[this.armL,o.aL,o.oL]].forEach(([m,a,out],i)=>{const j=m&&m.userData.j;if(!j||!j.length)return;const n=j.length;
      if(this.hold==='tray'&&i){j[0].rotation.x=0;return}
      let e=.14+Math.max(0,a)*.9+(a<0?Math.sin(clamp01(-a/2.7)*3.1416)*.42:0)+Math.max(0,-out)*1.3+L.W*.32;e=e*(1-ln)-(this.person?0:.32*ln);e=to(m,'e',clamp(e,-.35,2.1),20);
      if(n>2){const bk=this.form>2&&i?-.75:1;j[0].rotation.x=-e*.8*bk;j[1].rotation.x=e*.35*bk;j[2].rotation.x=e*.2}else{j[0].rotation.x=-e;if(j[1])j[1].rotation.x=e*.3}});
    const under=this.skirts&&this.skirts[0]?.3:1,cr=clamp(-o.s,0,.5)*.7,tk=this.hover?0:clamp(o.y-.06,0,.8)*.75;
    for(const[L_,a0]of[[this.legA,o.lA*under],[this.legB,o.lB*under]])for(const m of L_){const j=m.userData.j;if(!j||!j.length)continue;const one=j.length<2,u=m.userData,v=dt?(a0-(u.a??a0))/dt:0;u.a=a0;const sw=to(m,'w',clamp(-v*.12,0,1.2),18)*under,kk=one?.45:1,kn=(.05+sw+Math.max(0,a0)*.32+cr*1.3+tk+(this.hover?.25+Math.sin((this.t||0)*2.3+m.position.x*9)*.12:0))*kk,th=a0-(.025+sw*.3+cr*.62+tk*.42)*kk;
      m.rotation.x=th;j[0].rotation.x=kn;if(j[1])j[1].rotation.x=clamp(-(th+kn)*.8,-1,.75)+sw*.3}
  }
  walkPose(o,t,W){
    const g=this.gait;let f=10.5;
    if(g==='walk'){const b=t*f,s=Math.sin(b);o.y+=Math.abs(s)*.085*W;o.s+=(-Math.cos(b*2)*.075)*W;o.rz+=s*.085*W;o.rx+=.13*W;o.ry+=s*.12*W;o.lA+=s*.95*W;o.lB+=-s*.95*W;o.aR+=-s*1.0*W;o.aL+=s*1.0*W;o.oR+=.16*W;o.oL+=.16*W;o.hz+=-s*.09*W;o.hx+=-.05*W}
    /* one foot in front of the other: the hips lead, the shoulders answer, the head stays level */
    if(g==='sway'){const b=t*7.4,s=Math.sin(b);o.hip+=s*1.7*W;o.x+=s*.022*W;o.rz+=-s*.035*W;o.ry+=-s*.07*W;o.y+=Math.abs(Math.cos(b))*.03*W;o.s+=Math.cos(b*2)*.018*W;o.lA+=s*.6*W;o.lB+=-s*.6*W;o.aR+=-s*.42*W;o.aL+=s*.42*W;o.oR+=(.2+Math.cos(b)*.05)*W;o.oL+=(.2-Math.cos(b)*.05)*W;o.hx+=-.06*W;o.hy+=s*.06*W;o.hz+=s*.03*W;o.tail+=-s*.35*W}
    if(g==='trot'){const b=t*12,s=Math.sin(b);o.y+=Math.abs(s)*.075*W;o.rx+=Math.sin(b*2)*.06*W;o.s+=-Math.cos(b*2)*.055*W;o.lA+=s*.95*W;o.lB+=-s*.95*W;o.hx+=Math.sin(b*2+.8)*.1*W;o.rz+=s*.04*W}
    if(g==='hop'){const b=(t*2.7)%1;o.y+=hopArc(b,.18,.82,.34)*W;o.s+=K(b,0,-.22,.2,.22,.6,.1,.84,-.3,1,-.22)*W;o.rx+=K(b,0,.05,.3,-.14,.7,.16,1,.05)*W}
    if(g==='waddle'){const b=t*11,s=Math.sin(b);o.rz+=s*.2*W;o.y+=Math.abs(s)*.05*W;o.lA+=s*.8*W;o.lB+=-s*.8*W;o.hx+=Math.sin(b*2)*.13*W;o.oR+=.4*W;o.oL+=.4*W;o.s+=-Math.cos(b*2)*.04*W}
    if(g==='slither'){const b=t*8;o.ry+=Math.sin(b)*.2*W;o.rz+=Math.sin(b+1)*.1*W;o.s+=Math.sin(b*2)*.06*W;o.hy+=-Math.sin(b)*.25*W;o.rx+=.12*W}
    if(g==='inch'){const b=t*7;o.long+=Math.sin(b)*.16*W;o.s+=-Math.sin(b)*.12*W;o.hx+=Math.sin(b+1)*.12*W}
    if(g==='scuttle'){const b=t*24;o.lA+=Math.sin(b)*.6*W;o.lB+=-Math.sin(b)*.6*W;o.rz+=Math.sin(b)*.05*W;o.y+=Math.abs(Math.sin(b))*.025*W;o.ry+=Math.sin(t*6)*.08*W}
    if(g==='stomp'){const b=t*7.6,s=Math.sin(b);o.rz+=s*.15*W;o.y+=Math.abs(s)*.09*W;o.s+=(Math.abs(s)<.25?-.12:.03)*W;o.lA+=s*.8*W;o.lB+=-s*.8*W;o.aR+=-s*.7*W;o.aL+=s*.7*W;o.ry+=s*.16*W}
    if(typeof beastWalk==='function')beastWalk(g,o,t,W);
    if(g==='glide'){o.rx+=.32*W;o.rz+=Math.sin(t*4)*.08*W;o.y+=Math.sin(t*6)*.05*W}
  }
  apply(o,t,L){
    const n=this.n,s=clamp(o.s,-.6,.8),l=clamp(o.long,-.4,.9),I=this.inner,sy=1+s,sx=(1-s*.55)*(1-l*.24),sz=(1-s*.55)*(1+l);I.scale.set(n*sx,n*sy*(1-l*.14),n*sz);
    /* turn around the middle of the body, squash from the feet */
    _eu.set(o.rx,o.ry,o.rz);const m=this.mid*(1+s),big=Math.abs(o.rx)>.7||Math.abs(o.rz)>.7?1:Math.max(Math.abs(o.rx),Math.abs(o.rz))/.7;_pv.set(0,m*big,0).applyEuler(_eu);I.rotation.copy(_eu);
    const hv=this.hover*(this.clip&&this.clip.n==='ko'?1-clamp01(((t-this.clip.s)/this.clip.d-.45)/.23):1),lay=Math.abs(o.rx)>1.2?-this.mid*.55*clamp01((Math.abs(o.rx)-1.2)/.35)*(this.clip&&!this.low4&&(this.clip.n==='ko'||this.clip.n==='stumble')?1:0):this.royal&&!this.coiled&&Math.abs(o.rz)>.3&&this.clip?-this.mid*.62*clamp01((Math.abs(o.rz)-.3)/1.1):0;
    I.position.set(o.x-_pv.x,Math.max(-.05,o.y+(this.hover?hv+Math.sin(t*2.1)*.06*(hv/this.hover):0)+m*big-_pv.y+lay),o.z-_pv.z);
    if(this.head){const lk=this.look==null?0:this.look;this.lk=(this.lk||0)+(lk-(this.lk||0))*.12;this.head.rotation.set(o.hx+L.hd+(this.tilt||0),o.hy+this.lk,o.hz)}
    if(this.ears)this.ears.rotation.set(L.ear,0,Math.sin(t*2.7)*.03);if(this.jaw)this.jaw.rotation.x=clamp01(o.jaw)*.62+(this.head?0:0);
    const F=this.armWings?Math.abs(Math.sin(t*3.1))*.3+L.W*.5:0;if(this.armR)this.armR.rotation.set(o.aR+(this.armed&&!this.clip?-.3:0),0,-(o.oR+F));if(this.armL)this.armL.rotation.set(o.aL,0,o.oL+F);
    const under=this.skirts&&this.skirts[0]?.3:1;for(const m of this.legA)m.rotation.x=o.lA*under;for(const m of this.legB)m.rotation.x=o.lB*under;this.bend(o,L);
    if(this.hips){const q=clamp(o.hip,-2.4,2.4),z=q*.1;this.hips.rotation.set(0,q*.09,z);for(const m of[...this.legA,...this.legB]){const u=m.userData;if(u.x==null){u.x=m.position.x;u.y=m.position.y}m.position.x=u.x+q*.024;m.position.y=u.y+u.x*Math.sin(z)}}
    if(this.skirts&&this.skirts[0]){const q=clamp(o.hip,-2.4,2.4),[a,b,c]=this.skirts,k=L.tu*.12;a.rotation.set((o.lA+o.lB)*.3,q*.06,q*.075);b.rotation.set(clamp(o.lA*.32,-.6,.5),q*.05,q*.075-Math.max(0,k)-.015);c.rotation.set(clamp(o.lB*.32,-.6,.5),q*.05,q*.075+Math.max(0,k)+.015)}
    for(const m of this.tails)m.rotation.set(Math.sin(t*2)*.08+L.tu,Math.sin(t*3.3)*.34*(1+L.W)+o.tail+L.tl,0);
    const w=Math.sin(t*(this.hover||this.gait==='waddle'?7:3.6))*.36+o.wing;if(this.wingL){this.wingL.rotation.set(0,w*.5-.1,-w+.1);this.wingR.rotation.set(0,-w*.5+.1,w-.1)}
    for(const m of this.tent){m.rotation.x=Math.sin(t*2.4)*.16+o.rx*-.5+L.tu*.6;m.rotation.z=Math.cos(t*1.8)*.12}
    for(const[m,pv,i]of this.segs){const v=L.W>.3?7:2.6,am=(i<7?1:.4);m.position.x=pv[0]+Math.sin(t*(v*.8)-i*.75)*.05*am;m.position.y=pv[1]+Math.max(0,Math.sin(t*v-i*.8))*(.03+L.W*.07)*am;m.position.z=pv[2]}
    if(this.arm&&this.arm.fists){const c=this.clip&&!this.clip.fid,p=c?clamp((t-this.clip.s)/this.clip.d,0,1):0,q=c?Math.sin(clamp(p*1.6,0,1)*3.14):0,z=Math.sin(t*2.4)*.04;this.arm.m.position.y=this.arm.y+z;this.arm.m2.position.y=this.arm.y-z;this.arm.m.position.z=.4+q*.5;this.arm.m2.position.z=.4+(c&&p>.4?.35:0)}else if(this.arm&&this.arm.hov){this.free.position.y=this.freeY+Math.sin(t*2.6)*.07;this.free.position.x=-.5+Math.sin(t*1.3)*.05;this.free.rotation.set(0,Math.sin(t*1.1)*.3,Math.sin(t*1.9)*.08)}else if(this.arm&&this.arm.gun&&this.free){const c=this.clip&&!this.clip.fid;this.free.position.y=this.freeY+Math.sin(t*2.3)*.05;this.free.rotation.set(Math.PI/2+(c?clamp(o.rx,-.6,.6):Math.sin(t*1.4)*.06),0,0)}else if(this.free){const b=this.free,c=this.clip,sw=c&&BLADE.concat(STRIKES.worm,STRIKES.floater).includes(c.n)?o.aR+o.rx*2.2+(o.ry||0):0;b.position.y=this.freeY+Math.sin(t*2.3)*.06;b.rotation.set(.35+(c?clamp(sw,-3,2):Math.sin(t*1.4)*.1),c?0:t*.6,0)}
    if(this.beast)beastAnim(this,this.beast,o,t,L);
    /* faces */
    const bl=(t*.31+this.seed*.13)%1>.962;this.face(this.faceNow=this.hf||o.face||(bl?'shut':this.mood||''));
  }
}
