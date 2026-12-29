/* The actors. Marisol Okafor (poses), Aiko Tanabe (timing, hands, feet), Kenji Morita (weight, falls).
   Everybody who stands in a cutscene (a staged scene, a story film) gets this for nothing: planted feet and real steps, a wind-up before a
   move and a settle after it, hair, pack, ears and tail that come along late, breath, blinks, eyes that go before the head, a mouth that
   shapes the letters being typed, hands that hit the stressed words, and listeners who listen. In sad and frightening scenes all of it gets
   smaller and slower by itself.

   The global is ACT. (The brief calls it AC, but AC is the sound card, and has been since ui.js.)
     ACT.do(actor, clip, ms, o)    actor: anything with .g and .m, a body of stage.js, 'ash' (by name, on the stage) or a rig. Clips: ACT.clips
                                   o: {to: somebody or [x,z] to do it at, beat: ms of dead stillness first, flip: 1 the other hand, keep: 1 stay on the last pose}
     ACT.tone(actor, 'calm|cross|scared|proud|sad|drunk|sly|child|old')   posture, tempo, the size of the gestures, the walk
     ACT.mood('comic|calm|tender|sad|dread'|null)   the whole scene; null lets the scene decide from music, dread and light
     ACT.stance(actor, 'ease hip hips fold back clasp clutch rub pocket hang')   ACT.face(actor, 'eyes/mouth', ms)   ACT.look(actor, whom|null, ms)
     ACT.react(actor, 'nod tilt in back wince glance sigh brow gulp blink shift laugh')   ACT.lie(actor)   ACT.still(actor, 0|1)
   In a chapter, as directions: ['act',who,clip,ms]  ['tone',who,tone]  ['mood',mood]  ['stance',who,s]  ['react',who,r]  ['eyes',who,'eyes/mouth',ms]  ['do',who,clip,ms,{to,beat,flip,keep}] */
const AK={on:0,cur:null,t:0,dt:0,mood:null,song:'',k:1,tm:1,dark:0,comic:1,line:null,film:null,fi:-1,rs:null,ms:0,n:0};
const akS=x=>x<0?0:x>1?1:x,akE={s:u=>u*u*(3-2*u),o:u=>1-(1-u)**3,i:u=>u*u*u,l:u=>u,b:u=>{const v=u-1;return 1+2.9*v*v*v+1.9*v*v},e:u=>u>=1?1:1-Math.exp(-5.5*u)*Math.cos(u*11)};
const akR=()=>Math.random();

/* ================= painted faces: eyes and mouths apart, so that any eye goes with any mouth ================= */
const AK_BR=[.3,.2,.2],AK_WH=[1,1,1],AK_IR=[.4,.26,.2],AK_DK=[.4,.1,.14],AK_TG=[1,.46,.5];
/* px,py where it looks; lid 0 open to 1 shut; low the lower lid; bh brow lower(+) or higher(-); bs brow slope: + cross, - sad; asym: the other eye */
const akEye=(o={})=>(x,y,s=1)=>{const q=o.as&&s<0?{...o,...o.as}:o,{px=0,py=0,lid=0,low=0,bh=0,bs=.05,w=3.5,h=4.1,r=1,wet=0,bw=.8}=q,cy=14.8,yb=7.4+bh+x*x*.07+x*s*bs;
  if(Math.abs(x)<4.3&&Math.abs(y-yb)<bw)return AK_BR;const top=cy-h+lid*h*1.75,yl=top+x*x*(.16-.13*lid);if(Math.abs(x)<w+.75&&Math.abs(y-yl)<(lid>.3?.95:.8))return FI;if(y<yl)return null;
  if(low&&Math.abs(x)<w&&Math.abs(y-(cy+h-low*3.4+x*x*-.05))<.55)return FI;if(low&&y>cy+h-low*3.4)return null;if(wet&&oval(x+s*1.6,y-18.6,2,1.3))return[.72,.9,1.05];
  if(!oval(x,y-cy,w,h))return null;if(oval(x-px+.9,y-cy-py+1.5,.95,1.1))return AK_WH;return oval(x-px,y-cy-py-.2,2.3*r,3.3*r)?(oval(x-px,y-cy-py-.4,1.25*r,1.9*r)?FI:AK_IR):AK_WH};
const akShut=(d,b=0)=>(x,y,s)=>Math.abs(x)<4.3&&Math.abs(y-(8.6+b+x*x*.05))<.75?AK_BR:Math.abs(x)<4.4&&Math.abs(y-15.2-x*x*d)<1.05?FI:null;
const AK_EYES={open:akEye(),lp:akEye({px:1.5}),lm:akEye({px:-1.5}),up:akEye({py:-1.9,bh:-.7}),dn:akEye({py:1.7,lid:.24,bh:.5}),half:akEye({lid:.42,bh:.9,bs:0}),
  wide:akEye({w:4.1,h:5.5,r:.62,bh:-2.4}),dot:akEye({w:4.2,h:5.4,r:.4,bh:-1.6,bs:-.32}),shut:akShut(-.12),low:akShut(-.05,2),
  arc:(x,y)=>Math.abs(x)<4.3&&Math.abs(y-(6.4+x*x*.08))<.75?AK_BR:Math.abs(x)<4.4&&Math.abs(y-(12+x*x*.24))<1.3?FI:null,angry:akEye({lid:.26,low:.3,bh:2.3,bs:.5,bw:1.15,r:.9}),
  sad:akEye({lid:.2,bh:.4,bs:-.42,py:.6}),tear:akEye({bh:.2,bs:-.45,wet:1,w:3.8,h:4.5,r:1.12}),brow:akEye({lid:.36,bh:1.3,bs:.1,as:{lid:0,bh:-2.3,bs:.12}}),
  squeeze:(x,y,s)=>{const X=x*s;return Math.abs(y-(9+X*.45))<.95&&Math.abs(x)<4.2?AK_BR:X>-4.2&&X<3.4&&Math.abs(Math.abs(y-14.6)-(3.4-X)*.42)<1?FI:null},
  sly:akEye({lid:.46,bh:1.6,bs:.26,px:1.7,low:.2}),spiral:(x,y)=>{const r=Math.hypot(x,(y-14.6)*.92);if(r>4.6)return null;return Math.abs((r*.62-Math.atan2(y-14.6,x)/6.283+9)%1-.5)<.27?FI:AK_WH}};
const akTeeth=(x,y,a,b,cy,st=4)=>{if(!oval(x,y-cy,a,b))return null;return!oval(x,y-cy,a-.8,b-.8)||Math.abs(((x+18)%st)-st/2)<.3||Math.abs(y-cy)<.32?[.26,.1,.12]:AK_WH};
const akGap=(a,b,cy,up=1,tg=1)=>(x,y)=>{if(!oval(x,y-cy,a,b))return null;if(!oval(x,y-cy,a-.7,b-.7))return AK_DK;if(up&&y<cy-b*.45)return AK_WH;return tg&&oval(x,y-cy-b*.62,a*.75,b*.55)?AK_TG:[.34,.07,.11]};
const akLine=(w,f,t=.85)=>(x,y)=>Math.abs(x)<w&&Math.abs(y-f(x))<t?[.45,.15,.18]:null;
const AK_MOU={smile:akLine(4.6,x=>25-x*x*.11),flat:akLine(3.8,x=>24.4),frown:akLine(4.2,x=>23.3+x*x*.12),smirk:akLine(5,x=>24.7-(x>0?x*x*.12:x*-.05)),A:akGap(4.7,4.5,24.6),E:(x,y)=>akTeeth(x,y,5.4,2.7,24.2,9),O:akGap(2.9,3.8,24.6,0),U:akGap(1.9,2.1,24.6,0,0),
  M:akLine(3.2,x=>24.2,1.15),F:(x,y)=>Math.abs(x)<2.8&&Math.abs(y-23.6)<.95?AK_WH:Math.abs(x)<3.8&&Math.abs(y-24.6)<1.5?[.66,.26,.28]:null,grin:(x,y)=>{const c=24.4-x*x*.035;return Math.abs(x)<6.4&&Math.abs(y-c)<2.6?(Math.abs(y-c)>1.8||Math.abs(x)>5.6||Math.abs(((x+18)%3.6)-1.8)<.32||Math.abs(y-c)<.3?[.26,.1,.12]:AK_WH):null},
  wobble:akLine(4.9,x=>24+Math.sin(x*1.75)*.95,.8),laugh:(x,y)=>y>=20.6&&oval(x,y-20.6,6.4,7.4)?(!oval(x,y-20.9,5.7,6.5)?AK_DK:y<22.4?AK_WH:oval(x,y-26.4,4,2.6)?AK_TG:[.34,.07,.11]):null,gasp:akGap(3.5,5.2,25,0),pout:(x,y)=>Math.abs(x)<2.3&&Math.abs(y-(23.6+x*x*.22))<1.1?[.6,.2,.24]:null,tongue:(x,y)=>Math.abs(x)<4.6&&Math.abs(y-(24-x*x*.03))<.8?[.45,.15,.18]:oval(x-1.6,y-26,1.9,2.5)&&y>24?AK_TG:null};
let akGeo=null;
/* thirty-two drawings, sixteen squares on the sheet, painted once */
function akPaint(){
  if(akGeo)return akGeo;akGeo={e:{},m:{}};const E=Object.keys(AK_EYES),M=Object.keys(AK_MOU),n=Math.max(E.length,M.length),HY=1.115;
  for(let i=0;i<n;i++)addCell('ak'+i,()=>{const e=E[i]&&eyes(AK_EYES[E[i]]),m=M[i]&&AK_MOU[M[i]];return(x,y)=>y<19.4?e&&e(x,y):m&&m(x-16,y)},{clamp:1});
  const patch=(cell,b0,b1,J,C)=>{const g=new Geo();g.at(-C[0],-C[1],-C[2]);const N=6,p=(u,v)=>{const a=(u-.5)*1.75,y=HY-.105+v*.19,t=(y-HY-.02)/.15,k=Math.sqrt(Math.max(.2,1-t*t*.72)),R=.1532*k+(v<.4?(.4-v)*.03:0);return[Math.sin(a)*R,y,-.002+Math.cos(a)*R+(v<.4?(.4-v)*.03:0)]},nn=u=>[Math.sin((u-.5)*1.2),.25,.9];
    for(let i=0;i<N;i++)for(let j=0;j<J;j++){const a=[i/N,(i+1)/N],b=[b0+(b1-b0)*j/J,b0+(b1-b0)*(j+1)/J];g.quad(p(a[0],b[0]),p(a[1],b[0]),p(a[1],b[1]),p(a[0],b[1]),cell,WHITE,{uv:[a[0],.94-b[1]*.8,a[1],.94-b[0]*.8],ns:[nn(a[0]),nn(a[1]),nn(a[1]),nn(a[0])]})}return g.build()};
  E.forEach((k,i)=>akGeo.e[k]=patch('ak'+i,.415,1,3,AK_CE));M.forEach((k,i)=>akGeo.m[k]=patch('ak'+i,0,.415,2,AK_CM));return akGeo;
}
const AK_CE=[0,1.125,.14],AK_CM=[0,1.06,.15],AK_NP=.95;
/* what the seven old faces mean in the new ones: a first flash, then what stays */
const AK_FACES={'':['open','smile'],normal:['open','smile'],happy:['arc','laugh','open','smile'],shock:['wide','gasp','wide','flat'],angry:['angry','grin','angry','frown'],hurt:['squeeze','wobble','sad','frown'],sad:['sad','frown'],shut:['shut','flat'],dizzy:['spiral','tongue'],talk:['open','A']};
/* monsters have one more drawing on their skin, made when it is first wanted: eyes half shut. It is worth a thousand words */
const akHalfDone=new WeakSet();
function akHalf(rig){
  const m=rig.inner.parent,u=m&&m.userData,mat=u&&u.mat,map=mat&&mat.uniforms.map.value,f=u&&u.f;if(!map||!map.cv||!f)return 0;
  if(!akHalfDone.has(map)){akHalfDone.add(map);const C=monColors(f),p=paintFace(f,C,'normal'),muz=MUZZLE.includes(f.head),cyc=f.eye==='cyclops',E=cyc?[[32,muz?20:26,muz?11:14]]:[[muz?17.5:16,muz?25:28,11],[muz?46.5:48,muz?25:28,11]],o=new Uint8ClampedArray(16384),K=C.ink;
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4;for(let k=0;k<4;k++)o[i+k]=p[i+k]*255;for(const[a,b,r]of E)if(Math.abs(x-a)<r&&p[i+3]>.02){if(y<b-1.2){o[i]=C.main[0]*255;o[i+1]=C.main[1]*255;o[i+2]=C.main[2]*255;o[i+3]=0}else if(y<b+1.2)for(let k=0;k<3;k++)o[i+k]=K[k]*255}}
    map.cv.getContext('2d').putImageData(new ImageData(o,64,64),192,128);map.needsUpdate=true}
  mat.uniforms.uFace.value.set(3,2);return 1;
}

/* ================= poses ================= */
/* A key is [time, {fields}, ease, 'eyes/mouth']. People: aR oR eR tR (arm forward -, out +, elbow, twist inward) and the same with L; sh shoulders up; nk neck; hs the head stretches; ep eyes pop;
   feet stay on the ground by themselves: fzA fxA fyA fpA move foot A (the right one) forward, out, up, toes up; fr 1 lets the legs go loose (lA kA). The rest is as in act.js.
   Monsters: w spreads whatever they have at the sides, br 1 pins the ears. Eases: s soft, o fast then slow, i slow then fast, b overshoots, e springs, l even. */
const AK_ARM=['aR','oR','eR','tR','aL','oL','eL','tL'],AK_X=['tR','tL','sh','nk','hs','ep','fzA','fxA','fyA','fpA','fzB','fxB','fyB','fpB','fr','w'];
function akTrack(L,extra){
  const F=[...new Set(L.flatMap(k=>Object.keys(k[1])))],q={T:L.map(k=>k[0]),F,V:F.map(f=>{let d=0;return L.map(k=>k[1][f]??((f==='eR'||f==='eL')?.2:d))}),E:L.map(k=>akE[k[2]||'s']),A:L.map(k=>k[3]?k[3].split('/'):null),arms:F.some(f=>AK_ARM.includes(f)),fn:extra||null};return q;
}
const akSwap={};for(const[a,b]of[['aR','aL'],['oR','oL'],['eR','eL'],['tR','tL'],['lA','lB'],['kA','kB'],['oA','oB'],['fzA','fzB'],['fxA','fxB'],['fyA','fyB'],['fpA','fpB']]){akSwap[a]=b;akSwap[b]=a}const akNeg=new Set(['x','ry','rz','hy','hz']);
function akEval(q,p,o,flip,out){
  const T=q.T,n=T.length;let i=0;while(i<n-1&&T[i+1]<=p)i++;const j=i<n-1?i+1:i,u=j===i?0:q.E[j](akS((p-T[i])/(T[j]-T[i])));
  for(let k=0;k<q.F.length;k++){const v=q.V[k],x=v[i]+(v[j]-v[i])*u;let f=q.F[k];if(flip){if(akSwap[f])f=akSwap[f];if(akNeg.has(f)){o[f]=(o[f]||0)-x;continue}}o[f]=(o[f]||0)+x}
  for(let k=j>i&&u>.4?j:i;k>=0;k--)if(q.A[k]){out.e=q.A[k][0];out.m=q.A[k][1];break}
}
const ACL={},akClip=(n,ms,H,M,o={})=>{const[h,hf]=typeof H[H.length-1]==='function'?[H.slice(0,-1),H[H.length-1]]:[H],tr=L=>L&&(typeof L[L.length-1]==='function'?akTrack(L.slice(0,-1),L[L.length-1]):akTrack(L));ACL[n]={n,ms,H:akTrack(h,hf),M:tr(M),Q:tr(o.Q),S:tr(o.S),B:tr(o.B),U:tr(o.U),style:o.style,keep:o.keep}};
const Z_={};
{const both=(a,o,e,t=0)=>({aR:a,oR:o,eR:e,tR:t,aL:a,oL:o,eL:e,tL:t}),rest=both(.02,.1,.25,.1);
/* sees it. Down, squash, up, stretch, eyes out, and back on the heels */
akClip('take',1250,[[0,rest,'l','half/flat'],[.1,{...rest,hx:.03},'l','half/flat'],[.24,{s:-.44,rx:.26,hx:.5,hs:-.24,sh:.05,...both(-.55,.12,2,.5)},'o','squeeze/M'],[.28,{s:-.46,rx:.27,hx:.52,hs:-.26,sh:.05,...both(-.55,.12,2,.5)}],[.36,{s:.42,y:.15,rx:-.12,hx:-.35,hs:.34,nk:.05,ep:.75,aR:-2.3,oR:1,eR:.35,aL:-1.7,oL:1.35,eL:.5,fxA:.07,fxB:.09,fyA:.05,fpA:-.5,fpB:-.5},'o','wide/gasp'],[.45,{s:.3,y:.17,rx:-.16,hx:-.25,hs:.2,ep:.6,aR:-2.1,oR:1.1,eR:.5,aL:-1.55,oL:1.3,eL:.7,fxA:.07,fxB:.09,fpA:-.5,fpB:-.5}],[.54,{s:-.24,rx:-.05,hx:.1,hs:-.1,ep:.3,aR:-1.2,oR:.7,eR:1.4,aL:-.9,oL:.8,eL:1.5,fzB:-.1},'i'],[.66,{s:.05,rx:-.2,hx:-.08,ep:.35,sh:.03,aR:-1.3,oR:.45,eR:1.7,aL:-.75,oL:.6,eL:1.7,fzB:-.12},'b'],[.88,{s:.03,rx:-.17,hx:-.05,ep:.25,sh:.03,aR:-1.2,oR:.42,eR:1.7,aL:-.7,oL:.55,eL:1.65,fzB:-.12},'l','wide/U'],[1,rest]],
  [[0,Z_,'l','half'],[.12,Z_,'l','half'],[.26,{s:-.44,rx:.12,hx:.45,hs:-.24,jaw:0,tail:-.6,w:-.2},'o','shut'],[.37,{s:.36,y:.2,rx:-.28,hx:-.4,hs:.3,jaw:1,tail:1.2,w:1,lA:-.5,lB:.5},'o','shock'],[.46,{s:.24,y:.21,rx:-.26,hx:-.3,hs:.2,jaw:.95,tail:1,w:.9,lA:-.4,lB:.4}],[.55,{s:-.3,rx:.05,hx:.1,jaw:.5,tail:-.4,w:.4},'i'],[.67,{s:.07,rx:-.12,hx:-.14,z:-.08,jaw:.45,tail:.5,w:.5},'b'],[.88,{s:.04,rx:-.1,hx:-.1,z:-.08,jaw:.35,tail:.3,w:.4},'l'],[1,Z_]]);
/* looks away, has not understood. Stops. Whips back */
akClip('doubletake',1750,[[0,{hy:.05},'l','open/flat'],[.1,{hy:.6,ry:.08,hx:-.05},'s','half/flat'],[.3,{hy:.66,ry:.09,hx:-.06},'l','half/flat'],[.33,{hy:.64,ry:.09,hx:.02},'l','wide/flat'],[.42,{hy:.55,ry:.12,s:-.3,hx:.3,hs:-.2,sh:.05,...both(-.4,.15,1.8,.4)},'o','squeeze/M'],[.5,{hy:-.12,ry:-.1,s:.32,y:.1,hx:-.25,hs:.28,nk:.05,ep:.8,...both(-1.5,.9,.9,-.3),fzB:-.08},'o','wide/gasp'],[.58,{s:-.12,z:.05,hx:.05,ep:.5,...both(-.9,.5,1.6,.2)},'i'],[.68,{s:.02,rx:.12,hx:-.12,nk:.03,ep:.5,...both(-.8,.35,1.8,.4)},'b'],[.9,{rx:.14,hx:-.13,nk:.03,ep:.35,...both(-.78,.33,1.8,.4)},'l','wide/U'],[1,Z_]],
  [[0,Z_],[.1,{hy:.8,ry:.25,rz:.03},'s','half'],[.33,{hy:.86,ry:.28},'l','half'],[.42,{hy:.7,ry:.3,s:-.34,hx:.3,tail:-.5},'o','shut'],[.51,{hy:-.12,ry:-.12,s:.36,y:.16,hx:-.3,hs:.3,jaw:1,tail:1.1,w:.9},'o','shock'],[.6,{s:-.2,hx:.05,jaw:.6,tail:-.4,w:.3},'i'],[.7,{s:.03,rx:.1,z:.08,jaw:.5,tail:.4,w:.4},'b'],[.9,{rx:.1,z:.08,jaw:.4,w:.3},'l'],[1,Z_]]);
akClip('gulp',1000,[[0,{aR:-.9,oR:.12,eR:2.1,tR:.5},'l','lm/flat'],[.2,{hx:.1,sh:.05,s:-.06,aR:-.95,oR:.2,eR:2.15,tR:.5},'s','wide/M'],[.4,{hx:-.2,nk:.05,sh:.02,s:.05,aR:-1,oR:.3,eR:2.05,tR:.4},'o','wide/M'],[.52,{hx:.2,nk:-.03,s:-.1,sh:.05,aR:-.9,oR:.15,eR:2.2,tR:.5},'i','low/M'],[.68,{hx:.02,sh:.04,aR:-1,oR:.35,eR:2,tR:.4},'b','dot/wobble'],[.86,{hx:.02,sh:.04,aR:-.95,oR:.28,eR:2.05,tR:.4},'l','lp/wobble'],[1,Z_]],
  [[0,Z_],[.2,{hx:.12,s:-.06,tail:-.4},'s','shock'],[.4,{hx:-.34,s:.1,hs:.12},'o'],[.54,{hx:.3,s:-.16,hs:-.12,jaw:.2},'i','shut'],[.7,{hx:.04,s:.02,tail:-.6},'b','shock'],[1,Z_]]);
/* big silent steps. Works on the spot and while walking */
akClip('sneak',2400,[[0,{rx:.26,hx:-.24,s:-.12,sh:.04,aR:-.95,oR:.1,eR:1.5,tR:.15,aL:-1.15,oL:.12,eL:1.35,tL:.15},'l','sly/smirk'],[.3,{rx:.3,hx:-.26,s:-.12,hy:.5,sh:.04,aR:-1.15,oR:.1,eR:1.35,tR:.15,aL:-.95,oL:.12,eL:1.5,tL:.15},'s','lp/flat'],[.6,{rx:.28,hx:-.26,s:-.12,hy:-.5,sh:.04,aR:-.95,oR:.1,eR:1.5,tR:.15,aL:-1.15,oL:.12,eL:1.35,tL:.15},'s','lm/flat'],[1,{rx:.26,hx:-.24,s:-.12,sh:.04,aR:-1.15,oR:.1,eR:1.35,tR:.15,aL:-.95,oL:.12,eL:1.5,tL:.15},'s','sly/smirk']],
  [[0,{s:-.3,rx:.05,hx:.2,long:.08,tail:.2},'l','half'],[.35,{s:-.3,hx:.16,hy:.5,long:.12,tail:-.3}],[.7,{s:-.32,hx:.16,hy:-.5,long:.06,tail:.3}],[1,{s:-.3,hx:.2,long:.08,tail:.2}]],{style:'sneak',S:[[0,{s:-.38,long:.3,hx:.1},'l','half'],[.5,{s:-.42,long:.4,hy:.5,ry:.16}],[1,{s:-.38,long:.3,hy:-.4,ry:-.16}]]});
akClip('strut',2000,[[0,{rx:-.08,hx:-.16,s:.03},'l','half/smirk'],[.5,{rx:-.1,hx:-.18,s:.04,hy:.2}],[1,{rx:-.08,hx:-.16,s:.03}]],[[0,{rx:-.1,hx:-.24,s:.08,tail:.5,w:.2},'l','half'],[.5,{rx:-.12,hx:-.26,s:.1,tail:-.4,w:.3}],[1,{rx:-.1,hx:-.24,s:.08,tail:.5,w:.2}]],{style:'strut'});
akClip('tiptoe',2000,[[0,{rx:.12,hx:-.1,s:-.02,sh:.05,...both(-.35,.6,1.1,-.2)},'l','lp/pout'],[.5,{rx:.12,hx:-.1,sh:.05,...both(-.45,.7,1.0,-.2)},'s','lm/pout'],[1,{rx:.12,hx:-.1,sh:.05,...both(-.35,.6,1.1,-.2)}]],[[0,{s:.14,y:.04,hx:-.1,tail:.4,w:.35},'l','shock'],[.5,{s:.12,y:.05,hx:-.06,hy:.3,tail:-.2,w:.45}],[1,{s:.14,y:.04,hx:-.1,tail:.4,w:.35}]],{style:'tiptoe'});
/* the air goes out */
akClip('slump',1500,[[0,Z_,'l','sad/flat'],[.14,{s:.05,sh:.05,hx:-.1,...both(-.05,.12,.3)},'o','up/M'],[.34,{s:-.14,rx:.36,hx:.62,sh:-.045,...both(-.42,.02,.06)},'i','low/frown'],[.48,{s:-.09,rx:.3,hx:.52,sh:-.035,...both(-.26,.03,.12)},'b'],[.86,{s:-.1,rx:.32,hx:.55,sh:-.04,...both(-.33,.02,.08)},'l','sad/frown'],[1,Z_]],
  [[0,Z_],[.14,{s:.06,hx:-.12,w:.1},'o'],[.36,{s:-.24,rx:.12,hx:.6,tail:-.7,w:-.2},'i','shut'],[.5,{s:-.17,rx:.1,hx:.5,tail:-.6,w:-.1},'b','hurt'],[.86,{s:-.2,rx:.1,hx:.54,tail:-.6,w:-.1},'l'],[1,Z_]]);
akClip('leapjoy',1350,[[0,rest,'l','wide/smile'],[.14,{s:-.42,rx:.28,hx:.2,...both(.5,.2,1.2),sh:.03},'o','arc/grin'],[.24,{s:.34,y:.24,rx:-.06,hx:-.3,aR:-2.7,oR:.5,eR:.15,aL:-2.5,oL:.75,eL:.3,fxA:.16,fxB:.05,fyA:.1,fyB:.02,fzB:-.2,fpB:-.8},'o','arc/laugh'],[.36,{s:.1,y:.36,rz:.1,hx:-.25,aR:-2.75,oR:.6,eR:.2,aL:-2.5,oL:.85,eL:.3,fxA:.26,fyA:.12,fyB:.18,fzB:-.24,fpB:-.9}],[.5,{s:-.3,rx:.16,...both(-1.2,.8,.9)},'i'],[.62,{s:.16,y:.2,rz:-.08,aR:-2.3,oR:.5,eR:.9,aL:-2.6,oL:.5,eL:.5,fyA:.14,fzA:-.12},'o'],[.74,{s:-.2,...both(-1.6,.5,1.3)},'i'],[.86,{s:.03,...both(-1.5,.35,1.7,.2)},'b','arc/smile'],[1,rest,'s','open/smile']],
  [[0,Z_],[.14,{s:-.42,hx:.2,tail:-.6,w:-.1},'o','happy'],[.26,{s:.34,y:.28,rx:-.3,hx:-.3,tail:1,w:1.1,jaw:.7,lA:-.7,lB:.7},'o'],[.38,{s:.1,y:.42,rz:.16,ry:.3,tail:-.8,w:.8,jaw:.8,lA:.5,lB:-.5}],[.52,{s:-.36,tail:.6,w:.2},'i'],[.64,{s:.2,y:.18,rz:-.14,ry:-.3,tail:-.8,w:.9,jaw:.6},'o'],[.77,{s:-.26,tail:.7},'i'],[.88,{s:.04,tail:-.5,w:.2,jaw:.3},'b'],[1,Z_]]);
akClip('shrug',1400,[[0,rest,'l','open/flat'],[.13,{s:-.05,hx:.1,sh:-.02,...both(.1,.06,.3,.2)},'o','half/flat'],[.28,{s:.05,sh:.075,hz:.26,hx:-.06,aR:-.5,oR:.8,eR:1.5,tR:-.8,aL:-.42,oL:.95,eL:1.25,tL:-.8},'b','brow/frown'],[.7,{s:.04,sh:.07,hz:.3,hx:-.03,aR:-.52,oR:.78,eR:1.45,tR:-.8,aL:-.45,oL:.9,eL:1.2,tL:-.8},'l'],[.84,{s:-.04,sh:-.02,hz:.06,hx:.05,...both(.04,.1,.25,.1)},'i','half/flat'],[1,rest]],
  [[0,Z_],[.13,{s:-.1,hx:.1},'o','half'],[.3,{s:.1,hz:.42,hx:-.1,w:.8,tail:.4,jaw:.12},'b','half'],[.7,{s:.08,hz:.46,hx:-.08,w:.75,tail:.3,jaw:.1},'l'],[.85,{s:-.07,hz:.05,w:-.1},'i','half'],[1,Z_]]);
akClip('facepalm',1700,[[0,rest,'l','half/flat'],[.2,{...rest,hx:.04},'l','half/flat'],[.32,{hx:-.14,rx:-.08,ry:-.14,aR:-1.1,oR:1.05,eR:1.2,tR:-.4,aL:.05,oL:.1,eL:.3,tL:.1},'o','low/flat'],[.39,{s:-.1,hx:.44,rx:.14,ry:.05,aR:-1.62,oR:-.04,eR:1.75,tR:.55,aL:.05,oL:.1,eL:.4,tL:.1},'i','squeeze/grin'],[.46,{s:-.03,hx:.3,rx:.1,aR:-1.55,oR:-.04,eR:1.8,tR:.55,aL:.08,oL:.15,eL:1.1,tL:.9},'b','shut/frown'],[.7,{hx:.36,rx:.12,hy:.08,aR:-1.58,oR:-.04,eR:1.8,tR:.55,aL:.08,oL:.15,eL:1.1,tL:.9},'l','shut/flat'],[.88,{hx:.42,rx:.12,aR:-1.2,oR:-.02,eR:2.15,tR:.5,aL:.05,oL:.12,eL:.6,tL:.4},'s','half/frown'],[1,rest]],
  [[0,Z_,'l','half'],[.22,{hx:.04},'l','half'],[.34,{hx:-.35,s:.08,w:.4},'o','shut'],[.43,{hx:.75,s:-.2,rx:.1,w:-.1},'i','shut'],[.52,{hx:.6,s:-.1,rx:.07},'b'],[.62,{hx:.64,hy:.3},'s'],[.72,{hx:.64,hy:-.3},'s'],[.85,{hx:.6,tail:-.4},'s','half'],[1,Z_]]);
/* back, past the shoulder, and OUT: the arm is a smear on the way */
akClip('bigpoint',1250,[[0,rest,'l','open/flat'],[.2,{s:-.16,rx:-.16,ry:-.75,hy:.7,hx:-.08,aR:.55,oR:.5,eR:2,tR:.2,aL:-1.1,oL:.2,eL:.7,z:-.05},'o','angry/M'],[.26,{s:-.17,rx:-.17,ry:-.8,hy:.74,aR:.6,oR:.5,eR:2.05,tR:.2,aL:-1.15,oL:.2,eL:.7,z:-.05}],[.33,{s:.03,rx:.24,ry:.55,hy:-.45,hx:-.18,long:.24,aR:-1.75,oR:.1,eR:0,aL:.7,oL:.35,eL:.8,z:.17,fzA:.26,fzB:-.12},'o','angry/A'],[.44,{rx:.13,ry:.42,hy:-.36,hx:-.08,aR:-1.5,oR:.08,eR:.04,aL:.6,oL:.42,eL:1,z:.13,fzA:.24,fzB:-.12},'b'],[.82,{rx:.15,ry:.45,hy:-.38,hx:-.1,aR:-1.53,oR:.08,eR:.03,aL:.6,oL:.4,eL:1,z:.14,fzA:.24,fzB:-.12},'l','angry/grin'],[1,rest,'s','angry/flat']],
  [[0,Z_],[.22,{s:-.24,rx:-.16,hx:-.3,z:-.14,tail:-.6,w:.2},'o','angry'],[.34,{s:.06,long:.42,rx:.14,hx:-.05,z:.26,jaw:.9,tail:1,w:1.1},'o'],[.46,{long:.2,rx:.08,hx:-.02,z:.2,jaw:.4,tail:.7,w:.85},'b'],[.82,{long:.22,rx:.09,hx:-.02,z:.2,jaw:.35,tail:.7,w:.85},'l'],[1,Z_]],
  /* a pointer: nose out, tail straight, one foot up */
  {Q:[[0,Z_],[.22,{s:-.22,rx:-.1,hx:-.3,z:-.16,tail:-.6},'o','angry'],[.34,{long:.3,hx:-.02,hs:.14,z:.24,jaw:.6,lA:-1.1,tail:0},'o'],[.46,{long:.16,hx:.02,z:.18,lA:-1.0,tail:0,s:.03},'b'],[.84,{long:.17,z:.18,lA:-1.05,tail:0,s:.03},'l'],[1,Z_]]});
akClip('laughfit',2400,[[0,{...both(-.35,.05,1.7,.9)},'l','squeeze/M'],[.1,{s:-.12,hx:.25,sh:.05,...both(-.35,.05,1.8,1)},'o','squeeze/M'],[.18,{s:.12,rx:-.26,hx:-.4,...both(-.4,.12,1.6,.8)},'o','arc/laugh'],[.42,{s:.06,rx:-.24,hx:-.36,...both(-.38,.1,1.65,.85)},'l'],[.52,{s:-.16,rx:.55,hx:.1,aR:-.6,oR:.05,eR:1.5,tR:.9,aL:-1,oL:.1,eL:.8,tL:.3},'s','arc/laugh'],[.74,{s:-.14,rx:.5,hx:-.05,aR:-.6,oR:.05,eR:1.55,tR:.9,aL:-1.1,oL:.12,eL:.7,tL:.3},'l'],[.86,{rx:.02,hx:.02,aR:-1.35,oR:.05,eR:2.1,tR:.5,aL:-.3,oL:.1,eL:1.5,tL:.9},'s','shut/smile'],[1,rest,'s','open/smile'],(p,o,r,A)=>{const e=p>.12&&p<.84?1:0,b=Math.sin(A.t*34);o.s+=b*.035*e;o.sh+=(b>0?b:0)*.03*e;o.hx+=b*.07*e;if(p>.54&&p<.74)o.aL-=Math.max(0,Math.sin(A.t*15))*.7}],
  [[0,Z_],[.1,{s:-.16,hx:.3},'o','shut'],[.2,{s:.14,rx:-.24,hx:-.4,jaw:.9,tail:.8,w:.4},'o','happy'],[.46,{s:.1,rx:-.2,hx:-.36,jaw:.9,tail:.5,w:.3},'l'],[.56,{s:-.2,rx:.2,hx:.3,rz:.16,jaw:.7,tail:-.6,w:.2},'s'],[.8,{s:-.18,rx:.18,hx:.25,rz:.2,jaw:.7,tail:-.5,w:.2},'l'],[1,Z_],(p,o,r,A)=>{const e=p>.14&&p<.86?1:0,b=Math.sin(A.t*32);o.s+=b*.05*e;o.jaw+=b*.25*e;o.hx+=b*.08*e;o.tail+=b*.3*e}]);
akClip('tremble',1700,[[0,{s:-.1,rx:.12,sh:.05,...both(-.7,-.02,2,.6),fxA:-.03,fxB:-.03},'l','dot/grin'],[.5,{s:-.15,rx:.15,sh:.065,hy:.12,...both(-.72,-.04,2.05,.65),fxA:-.04,fxB:-.04},'s'],[.9,{s:-.12,rx:.13,sh:.06,hy:-.1,...both(-.7,-.02,2,.6),fxA:-.03,fxB:-.03},'l','dot/wobble'],[1,Z_],(p,o,r,A)=>{const e=Math.min(1,p*8,(1-p)*8);o.x+=Math.sin(A.t*88)*.009*e;o.hz+=Math.sin(A.t*71)*.03*e;o.eR+=Math.sin(A.t*83)*.07*e;o.eL+=Math.cos(A.t*79)*.07*e;o.s+=Math.sin(A.t*61)*.008*e}],
  [[0,{s:-.24,hx:.14,tail:-.8,w:-.3},'l','shock'],[.5,{s:-.3,hx:.2,hy:.15,tail:-.9,w:-.4},'s'],[.9,{s:-.26,hx:.16,hy:-.12,tail:-.9,w:-.3},'l','hurt'],[1,Z_],(p,o,r,A)=>{const e=Math.min(1,p*8,(1-p)*8);o.x+=Math.sin(A.t*88)*.016*e;o.rz+=Math.sin(A.t*77)*.02*e;o.s+=Math.sin(A.t*61)*.02*e}]);
/* the legs have gone. The rest has not been told */
akClip('windup',1000,[[0,rest,'l','wide/flat'],[.16,{s:-.14,rx:-.34,z:-.08,aR:-1.3,oR:.15,eR:1.2,aL:.6,oL:.15,eL:1.6,hx:.12},'o','angry/grin'],[.78,{s:-.1,rx:-.4,z:-.1,y:.05,aR:.5,oR:.15,eR:1.6,aL:-1.4,oL:.15,eL:1.1,hx:.14},'l'],[.88,{s:.02,rx:.6,z:.2,long:.45,hx:-.35,aR:-1.5,eR:.2,oR:.1,aL:.8,oL:.2,eL:.3},'o','squeeze/grin'],[1,{rx:.3,z:.1}],(p,o,r,A)=>{A.spin=p>.14&&p<.86?1:0}],
  [[0,Z_],[.16,{s:-.12,rx:-.3,z:-.12,hx:.2,tail:-.6},'o','angry'],[.78,{s:-.08,rx:-.36,z:-.14,y:.08,hx:.24,tail:.6,w:.4},'l'],[.88,{long:.5,rx:.24,z:.24,hx:-.1,jaw:.5},'o'],[1,{rx:.1}],(p,o,r,A)=>{if(p>.12&&p<.86){const b=A.t*46;o.lA+=Math.sin(b)*1.2;o.lB-=Math.sin(b)*1.2;o.y+=Math.abs(Math.sin(b))*.03}}],{style:'spin'});
akClip('skidstop',950,[[0,{rx:.3,...both(-.4,.3,1.2)},'l','wide/M'],[.14,{s:-.2,rx:-.55,hx:.3,aR:-1.9,oR:.9,eR:.3,aL:.5,oL:1,eL:.4,fzA:.27,fzB:.12,fpA:.45,fpB:.4,fxB:.04},'o','squeeze/grin'],[.42,{s:-.16,rx:-.5,hx:.26,aR:-2.1,oR:.8,eR:.4,aL:.2,oL:1.1,eL:.3,fzA:.27,fzB:.12,fpA:.4,fpB:.35,fxB:.04},'l'],[.58,{s:.05,rx:.34,hx:.1,aR:.3,oR:.7,eR:.6,aL:-.6,oL:.8,eL:.5,fpA:-.5,fpB:-.5,fzA:.05},'s','wide/O'],[.74,{s:-.03,rx:-.08,hx:-.04,...both(-.2,.35,.8)},'b','shut/flat'],[1,rest,'s','open/smile']],
  [[0,{rx:.12},'l','shock'],[.14,{s:-.24,rx:-.42,hx:.3,long:.1,lA:-.8,lB:-.8,w:.9,tail:.8,jaw:.5},'o'],[.42,{s:-.2,rx:-.38,hx:.24,lA:-.75,lB:-.75,w:.8,tail:.7,jaw:.4},'l'],[.6,{rx:.2,hx:.2,long:-.12,tail:-.9,w:.3},'s'],[.76,{s:-.04,rx:-.04,tail:.3},'b'],[1,Z_]]);
akClip('lean',2300,[[0,rest,'l','open/smile'],[.1,{x:-.04,rz:-.08,aR:-.3,oR:.5,eR:.8,aL:0,oL:.1,eL:.3},'o'],[.24,{x:.1,rz:.2,ry:-.2,hz:-.12,hy:.2,aR:.12,oR:.8,eR:1.36,tR:1.5,aL:-.25,oL:1.25,eL:.9,tL:-.3,fxA:-.15,fzA:.09,fpA:-.5},'b','half/smirk'],[.86,{x:.105,rz:.21,ry:-.22,hz:-.16,hy:.24,hx:-.05,aR:.12,oR:.8,eR:1.36,tR:1.5,aL:-.25,oL:1.22,eL:.92,tL:-.3,fxA:-.15,fzA:.09,fpA:-.5},'l'],[1,rest]],
  [[0,Z_],[.1,{rz:-.1},'o'],[.26,{rz:.26,x:.1,hz:-.3,hx:-.1,tail:.6,w:.3},'b','half'],[.86,{rz:.27,x:.1,hz:-.34,hx:-.12,tail:.3,w:.25},'l'],[1,Z_]]);
akClip('peek',1900,[[0,{s:-.16,rz:-.1,x:-.05,...both(-.75,.05,1.9,.4)},'l','dn/M'],[.14,{s:-.24,rz:-.16,x:-.1,hx:.25,...both(-.75,.05,2,.5)},'o','lm/M'],[.32,{s:-.08,rz:.36,x:.14,hz:-.24,hy:.25,nk:.03,ep:.3,...both(-1,.1,1.7,.4)},'b','wide/U'],[.5,{s:-.08,rz:.37,x:.145,hz:-.25,hy:.5,ep:.2,...both(-1,.1,1.7,.4)},'l','lp/U'],[.66,{s:-.08,rz:.36,x:.14,hz:-.24,hy:-.1,ep:.2,...both(-1,.1,1.7,.4)},'s','lm/U'],[.74,{s:-.26,rz:-.2,x:-.12,hx:.3,...both(-.75,.05,2.1,.6)},'o','squeeze/M'],[.9,{s:-.2,rz:-.14,x:-.1,hx:.16,...both(-.75,.05,2,.5)},'b','dn/M'],[1,rest]],
  [[0,{s:-.2}],[.14,{s:-.34,rz:-.14,x:-.12,hx:.3},'o','shut'],[.32,{s:.16,rz:.26,x:.16,hs:.16,hx:-.2,hy:.3,tail:-.3},'b','shock'],[.54,{s:.16,rz:.26,x:.16,hx:-.2,hy:.6,tail:.3},'l'],[.68,{s:.16,rz:.26,x:.16,hx:-.2,hy:-.2}],[.77,{s:-.38,rz:-.12,x:-.14,hx:.4},'o','shut'],[.92,{s:-.26,x:-.1,hx:.2},'b'],[1,Z_]]);
akClip('stomp',1100,[[0,{...both(-.1,.25,1.2)},'l','angry/flat'],[.14,{s:.05,rx:-.12,rz:-.09,sh:.04,...both(-.5,.4,1.7),fyA:.28,fzA:.14,fpA:.3},'o','angry/grin'],[.24,{s:-.24,rx:.16,hx:.2,...both(.35,.35,.5)},'i','squeeze/grin'],[.34,{s:.02,rx:.08,sh:.04,...both(.2,.38,.9)},'b','angry/grin'],[.48,{s:.05,rx:-.12,rz:.09,sh:.04,...both(-.5,.4,1.7),fyB:.28,fzB:.14,fpB:.3},'o'],[.58,{s:-.26,rx:.18,hx:.2,...both(.35,.35,.5)},'i','squeeze/A'],[.7,{rx:.1,hx:-.06,sh:.05,...both(.25,.4,.8)},'b','angry/grin'],[.9,{rx:.1,hx:-.04,sh:.05,...both(.22,.38,.85)},'l','angry/frown'],[1,rest]],
  [[0,Z_,'l','angry'],[.14,{s:.12,rx:-.14,rz:-.12,lA:-1,w:.5,jaw:.2},'o'],[.24,{s:-.3,rx:.12,hx:.16,w:.1,tail:.6,jaw:.7},'i'],[.34,{s:.03,w:.3,tail:-.4,jaw:.2},'b'],[.48,{s:.12,rx:-.14,rz:.12,lB:-1,w:.5},'o'],[.58,{s:-.34,rx:.14,hx:.16,w:.1,tail:.7,jaw:.8},'i'],[.7,{s:.03,rx:.06,w:.4,jaw:.3},'b'],[.9,{rx:.06,w:.35,jaw:.25},'l'],[1,Z_]]);
akClip('plead',2000,[[0,rest,'l','sad/flat'],[.12,{hx:.16,...both(-.5,.2,1.6)},'o','shut/M'],[.26,{s:-.24,rx:.22,hx:-.42,hz:.12,z:.05,sh:.03,...both(-1.1,-.1,1.75,.55),fzB:-.13},'b','tear/wobble'],[.85,{s:-.28,rx:.26,hx:-.48,hz:-.1,z:.08,sh:.03,...both(-1.2,-.1,1.65,.55),fzB:-.13},'l','tear/pout'],[1,rest],(p,o,r,A)=>{if(p>.26&&p<.86){const b=Math.sin(A.t*13)*.09;o.aR+=b;o.aL+=b}}],
  [[0,Z_],[.12,{hx:.2},'o','shut'],[.28,{s:-.3,rx:-.1,hx:-.4,hz:.3,tail:-.5,w:.2},'b','hurt'],[.6,{s:-.32,rx:-.1,hx:-.44,hz:-.24,tail:.5,w:.25},'s'],[.88,{s:-.3,rx:-.1,hx:-.42,hz:.2,tail:-.5,w:.2},'s'],[1,Z_]]);
akClip('swoon',2300,[[0,rest,'l','up/smile'],[.14,{s:.07,hx:-.2,sh:.05,aR:-1.4,oR:.7,eR:.8,aL:-.3,oL:.4,eL:.6},'s','half/U'],[.3,{s:.03,rx:-.18,hx:-.36,hz:.24,rz:.1,aR:-2.35,oR:.12,eR:1.95,tR:.35,aL:-.2,oL:.85,eL:.35},'b','shut/smile'],[.55,{s:-.1,rx:-.26,hx:-.4,hz:.32,rz:.2,x:.04,aR:-2.35,oR:.12,eR:1.95,tR:.35,aL:0,oL:1,eL:.25,fxB:.07},'s'],[.74,{s:-.16,rx:-.3,hx:-.3,hz:-.2,rz:-.12,x:-.03,aR:-2.3,oR:.15,eR:1.95,tR:.35,aL:-.5,oL:.8,eL:.4,fxA:.07},'s'],[.9,{s:-.02,rx:.04,hx:.1,...both(-.7,.1,1.9,.6)},'s','low/smile'],[1,rest]],
  [[0,Z_],[.16,{s:.1,hx:-.25,w:.4,tail:.5},'s','happy'],[.36,{s:.02,rx:-.16,rz:.16,hx:-.4,hz:.36,w:.6,tail:-.4},'b','shut'],[.58,{s:-.16,rz:.26,hx:-.3,hz:.4,w:.5,tail:.4},'s'],[.78,{s:-.2,rz:-.18,hx:-.2,hz:-.3,w:.3,tail:-.4},'s'],[.92,{s:-.04,hx:.1},'s','happy'],[1,Z_]]);
akClip('sulk',2500,[[0,rest,'l','half/frown'],[.12,{ry:-.12,hx:-.12,sh:.05,...both(-.4,.4,1.2)},'o','angry/M'],[.26,{ry:.75,hy:.25,rx:.1,hx:.3,sh:.05,s:-.05,aR:-.84,oR:.04,eR:1.5,tR:1.36,aL:-1,oL:.04,eL:1.5,tL:1.36},'b','angry/pout'],[.5,{ry:.78,hy:.28,rx:.1,hx:.34,sh:.055,s:-.05,aR:-.84,oR:.04,eR:1.5,tR:1.36,aL:-1,oL:.04,eL:1.5,tL:1.36},'l'],[.58,{ry:.78,hy:-.5,rx:.08,hx:.2,sh:.05,aR:-.84,oR:.04,eR:1.5,tR:1.36,aL:-1,oL:.04,eL:1.5,tL:1.36},'s','lm/pout'],[.68,{ry:.78,hy:-.52,rx:.08,hx:.2,sh:.05,aR:-.84,oR:.04,eR:1.5,tR:1.36,aL:-1,oL:.04,eL:1.5,tL:1.36},'l'],[.76,{ry:.82,hy:.3,rx:.12,hx:.34,sh:.07,s:-.07,aR:-.84,oR:.04,eR:1.5,tR:1.36,aL:-1,oL:.04,eL:1.5,tL:1.36},'o','shut/pout'],[.9,{ry:.8,hy:.3,rx:.1,hx:.3,sh:.05,aR:-.84,oR:.04,eR:1.5,tR:1.36,aL:-1,oL:.04,eL:1.5,tL:1.36},'l','angry/pout'],[1,rest]],
  [[0,Z_],[.12,{hx:-.2,s:.06},'o','angry'],[.28,{ry:1,hy:.3,s:-.22,hx:.24,tail:-.6,w:-.2},'b','angry'],[.54,{ry:1,hy:.3,s:-.22,hx:.26,tail:-.6,w:-.2},'l'],[.62,{ry:.95,hy:-.7,s:-.18,hx:.1,tail:.3},'s','half'],[.72,{ry:.95,hy:-.72,s:-.18,hx:.1,tail:.3},'l','half'],[.8,{ry:1.05,hy:.35,s:-.24,hx:.3,tail:-.9},'o','shut'],[.92,{ry:1,hy:.3,s:-.2,hx:.24,tail:-.6},'l','angry'],[1,Z_]]);
akClip('brag',2000,[[0,rest,'l','half/smirk'],[.12,{s:-.08,hx:.14,...both(.2,.2,.6)},'o','shut/smirk'],[.24,{s:.07,rx:-.2,hx:-.14,ry:-.14,aR:-.55,oR:.42,eR:2.2,tR:1,aL:.15,oL:.8,eL:1.38,tL:1.5},'b','arc/grin'],[.34,{s:.05,rx:-.18,hx:-.1,ry:-.12,aR:-.7,oR:.6,eR:1.8,tR:.8,aL:.15,oL:.8,eL:1.38,tL:1.5},'s'],[.4,{s:.08,rx:-.22,hx:-.16,ry:-.14,aR:-.55,oR:.42,eR:2.2,tR:1,aL:.15,oL:.8,eL:1.38,tL:1.5},'i'],[.6,{s:.07,rx:-.2,hx:-.2,hy:.5,ry:-.05,aR:-.55,oR:.42,eR:2.2,tR:1,aL:.15,oL:.8,eL:1.38,tL:1.5},'s','half/smirk'],[.88,{s:.08,rx:-.22,hx:-.22,hy:.52,ry:-.05,aR:-.55,oR:.42,eR:2.2,tR:1,aL:.15,oL:.8,eL:1.38,tL:1.5},'l'],[1,rest]],
  [[0,Z_],[.12,{s:-.16,hx:.2},'o'],[.26,{s:.22,rx:-.24,hx:-.3,w:.7,tail:.8,jaw:.2},'b','happy'],[.4,{s:.16,rx:-.2,hx:-.24,w:.4,tail:-.6},'s'],[.5,{s:.24,rx:-.26,hx:-.34,hy:.4,w:.8,tail:.8},'b','half'],[.88,{s:.25,rx:-.26,hx:-.36,hy:.44,w:.75,tail:.5},'l'],[1,Z_]]);
akClip('whisper',2200,[[0,rest,'l','open/flat'],[.12,{hy:-.6,hx:.05,...both(-.3,.1,1)},'s','lm/M'],[.24,{hy:.55,hx:.05,...both(-.3,.1,1)},'s','lp/M'],[.36,{s:-.06,rx:.24,z:.08,hx:-.08,hy:-.12,hz:.16,sh:.04,aR:-1.45,oR:.42,eR:2.15,tR:.1,aL:-.35,oL:.02,eL:1.3,tL:.9,fzA:.14},'b','sly/U'],[.88,{s:-.06,rx:.27,z:.1,hx:-.1,hy:-.12,hz:.19,sh:.04,aR:-1.45,oR:.4,eR:2.15,tR:.1,aL:-.35,oL:.02,eL:1.3,tL:.9,fzA:.14},'l'],[1,rest]],
  [[0,Z_],[.12,{hy:-.6},'s','half'],[.25,{hy:.6},'s','half'],[.38,{s:-.14,long:.14,rx:.1,hx:-.02,hz:.24,z:.12,tail:-.3,jaw:.12},'b','half'],[.88,{s:-.14,long:.16,rx:.1,hz:.28,z:.13,tail:.3,jaw:.16},'l'],[1,Z_]]);
akClip('flinch',700,[[0,rest,'l','wide/flat'],[.12,{s:-.18,rx:-.2,ry:.2,hx:.2,hy:.5,sh:.07,z:-.08,aR:-1.75,oR:.15,eR:1.7,tR:.6,aL:-.8,oL:.15,eL:1.9,tL:.6,fzB:-.14},'o','squeeze/grin'],[.42,{s:-.14,rx:-.18,ry:.18,hx:.18,hy:.46,sh:.07,z:-.08,aR:-1.7,oR:.15,eR:1.7,tR:.6,aL:-.8,oL:.15,eL:1.9,tL:.6,fzB:-.14},'l'],[.62,{s:-.06,rx:-.1,hy:.1,sh:.04,aR:-1.1,oR:.2,eR:1.7,tR:.5,aL:-.6,oL:.15,eL:1.7,tL:.5},'s','wide/U'],[1,rest]],
  [[0,Z_],[.12,{s:-.3,rx:-.1,hx:.2,hy:.5,z:-.16,tail:-.8,w:-.3},'o','shut'],[.44,{s:-.26,rx:-.1,hx:.18,hy:.44,z:-.16,tail:-.8,w:-.3},'l','shut'],[.64,{s:-.08,hx:-.05,tail:-.4},'s','shock'],[1,Z_]]);
akClip('bow',1500,[[0,rest,'l','open/smile'],[.14,{s:.04,rx:-.08,hx:-.12,aR:-.7,oR:.9,eR:.5,aL:.1,oL:.2,eL:.3},'o','half/smile'],[.36,{s:-.1,rx:.92,hx:.16,aR:-.75,oR:-.1,eR:1.75,tR:1,aL:.65,oL:.75,eL:.35,fzB:-.17,fxB:.02,fpB:-.4,z:-.03},'s','shut/smile'],[.46,{s:-.08,rx:.86,hx:.12,aR:-.72,oR:-.1,eR:1.75,tR:1,aL:.6,oL:.72,eL:.4,fzB:-.17,fxB:.02,fpB:-.4,z:-.03},'b'],[.66,{s:-.08,rx:.89,hx:.14,aR:-.73,oR:-.1,eR:1.75,tR:1,aL:.62,oL:.72,eL:.4,fzB:-.17,fxB:.02,fpB:-.4,z:-.03},'l','up/smile'],[.86,{s:.03,rx:-.05,hx:-.08,aR:-.4,oR:.15,eR:1.4,tR:.8,aL:.1,oL:.2,eL:.4},'s','open/smile'],[1,rest]],
  [[0,Z_],[.14,{s:.08,hx:-.2,w:.4},'o'],[.38,{s:-.2,rx:.26,hx:.5,w:.7,tail:.8},'s','shut'],[.66,{s:-.19,rx:.25,hx:.48,w:.7,tail:.7},'l'],[.86,{s:.04,hx:-.12,w:.1},'s','happy'],[1,Z_]],{Q:[[0,Z_],[.14,{s:.06,hx:-.2},'o'],[.38,{s:-.12,rx:.34,hx:.24,lA:-.9,lB:-.7,tail:.6,z:-.06},'s','shut'],[.66,{s:-.12,rx:.33,hx:.22,lA:-.9,lB:-.7,tail:.5,z:-.06},'l'],[.86,{hx:-.12},'s','happy'],[1,Z_]]});
/* gone. The knees first, then everything else at once; a leg comes up and thinks about it, and falls */
akClip('faint',2800,[[0,rest,'l','up/wobble'],[.1,{rz:.08,hx:-.2,hz:.2,aR:-2.2,oR:.15,eR:1.9,tR:.35,aL:-.1,oL:.2,eL:.3},'s','spiral/wobble'],[.2,{rz:-.1,hx:-.25,hz:-.2,s:-.06,aR:-2.2,oR:.15,eR:1.9,tR:.35,aL:-.3,oL:.4,eL:.3},'s'],[.27,{rx:-.25,s:-.2,hx:-.3,...both(-.3,.5,.3),fr:.4,kA:.5,kB:.5},'s','shut/O'],[.36,{rx:-1.5,s:.05,...both(-2.4,.7,.2),fr:1,lA:-.9,lB:-.5,kA:.5,kB:.2,y:.1},'i'],[.4,{rx:-1.54,s:-.2,y:-.5,...both(-2.6,.9,.15),fr:1,lA:-1.1,lB:-.8,kA:.3,kB:.2},'i'],[.45,{rx:-1.54,s:.02,y:-.44,...both(-2.5,.9,.15),fr:1,lA:-.9,lB:-.1,kA:.2,kB:.1},'o'],[.52,{rx:-1.55,y:-.5,...both(-2.6,.95,.15),fr:1,lA:-.7,lB:-.02,kA:.1,kB:.05},'s'],[.58,{rx:-1.55,y:-.5,...both(-2.6,.95,.15),fr:1,lA:-.02,lB:-.02,kA:.05,kB:.05},'i','spiral/tongue'],[.86,{rx:-1.55,y:-.5,...both(-2.6,.95,.15),fr:1,lA:-.02,lB:-.02,kA:.05,kB:.05},'l'],[1,{s:-.2,rx:.2,...both(-.5,.2,1.2)},'s','spiral/flat']],
  [[0,Z_],[.1,{rz:.16,hz:.3,w:.4},'s','dizzy'],[.2,{rz:-.2,hz:-.3,s:-.05,w:.5},'s'],[.28,{rz:.1,s:.12,hx:-.4,w:.8,lA:.3,lB:-.3},'s','shut'],[.38,{rz:1.5,s:-.1,w:.9,lA:-.4,lB:.3,tail:.8},'i'],[.42,{rz:1.5,s:-.3,w:.6,tail:-.6},'o','dizzy'],[.5,{rz:1.46,s:-.06,w:.4,tail:.3,lA:-.5},'b'],[.6,{rz:1.5,s:-.1,w:.4,tail:0,lA:.1},'i'],[.86,{rz:1.5,s:-.1,w:.4,jaw:.3},'l'],[1,{s:-.1},'s']]);
akClip('dustoff',1500,[[0,{...both(-.75,.05,1.35,.45)},'l','half/smirk'],[.1,{...both(-.85,.4,1.3,.2)},'o'],[.2,{aR:-.95,oR:-.05,eR:1.3,tR:.6,aL:-.65,oL:-.05,eL:1.5,tL:.6,hx:.15},'i','low/smirk'],[.3,{aR:-.6,oR:0,eR:1.55,tR:.6,aL:-1,oL:0,eL:1.25,tL:.6,hx:.12},'s'],[.4,{aR:-.95,oR:-.05,eR:1.3,tR:.6,aL:-.65,oL:-.05,eL:1.5,tL:.6,hx:.15},'i'],[.52,{aR:-1.15,oR:-.2,eR:2,tR:1.1,aL:.05,oL:.1,eL:.3,hy:.5,hx:.1,sh:.03},'s','lp/smirk'],[.6,{aR:-1.35,oR:-.1,eR:1.8,tR:1.1,aL:.05,oL:.1,eL:.3,hy:.5,hx:.1},'s'],[.68,{aR:-1.15,oR:-.2,eR:2,tR:1.1,aL:.05,oL:.1,eL:.3,hy:.5,hx:.1,sh:.03},'i'],[.82,{s:.04,hx:-.1,rx:-.06,aR:.02,oR:.12,eR:.3,aL:.02,oL:.1,eL:.25},'b','half/smile'],[1,rest]],
  [[0,Z_],[.12,{rz:.1,s:.05,w:.4},'o','half'],[.2,{rz:-.14,ry:.2,w:.2,tail:.8}],[.28,{rz:.14,ry:-.2,w:.4,tail:-.8}],[.36,{rz:-.14,ry:.2,w:.2,tail:.8}],[.44,{rz:.12,ry:-.2,w:.4,tail:-.8}],[.56,{s:-.05,hx:.1},'s'],[.7,{s:.08,rx:-.08,hx:-.16,tail:.3},'b','half'],[1,Z_]]);
akClip('eyeroll',1300,[[0,Z_,'l','half/flat'],[.14,{hy:-.12,hx:.03},'s','lm/flat'],[.28,{hy:-.1,hx:-.14,hz:-.1,sh:.03,s:.02},'s','up/flat'],[.5,{hy:.14,hx:-.16,hz:.12,sh:.035,s:.025},'s','up/frown'],[.62,{hy:.2,hx:0,hz:.14,sh:-.02,s:-.03},'s','lp/frown'],[.82,{hy:.12,hx:.07,hz:.08,sh:-.02,s:-.03},'s','half/flat'],[1,Z_]],
  [[0,Z_,'l','half'],[.2,{hy:-.2,hx:.05},'s'],[.36,{hy:-.1,hx:-.3,hz:-.24},'s'],[.55,{hy:.2,hx:-.3,hz:.24,s:.04},'s'],[.7,{hy:.24,hx:.08,hz:.2,s:-.06},'s','shut'],[.86,{hx:.1,hz:.1,s:-.05},'s','half'],[1,Z_]]);
/* one, two, three, on the fingers of the other hand */
{const c=(t,x)=>({aR:-.62+t*.06,oR:.05,eR:1.35,tR:.6,aL:-.75-x,oL:.06,eL:1.15+x*.5,tL:.75,hx:.18+t*.02-x*.16,hz:t*.1-.1});akClip('count',2000,[[0,{...rest},'l','up/flat'],[.12,c(0,.4),'s','dn/M'],[.18,c(0,0),'i','dn/A'],[.36,c(1,.45),'s','up/M'],[.42,c(1,0),'i','dn/E'],[.6,c(2,.45),'s','up/M'],[.66,c(2,0),'i','dn/O'],[.8,c(2,.3),'s','brow/flat'],[.9,c(2,.25),'l'],[1,rest]],
  [[0,Z_],[.1,{hx:-.2,lA:-.6},'s'],[.18,{hx:.3,s:-.1},'i'],[.34,{hx:-.2,hz:.14,lA:-.6},'s'],[.42,{hx:.3,s:-.1,hz:.14},'i'],[.58,{hx:-.2,hz:-.14,lA:-.6},'s'],[.66,{hx:.3,s:-.12,hz:-.14},'i'],[.8,{hx:-.1,hz:.3},'b','half'],[.92,{hx:-.1,hz:.32},'l'],[1,Z_]])}
/* ---- better ones for the old names, on the stage only ---- */
akClip('wave',1500,[[0,rest,'l','open/smile'],[.12,{s:-.07,rz:.05,aR:-.4,oR:.1,eR:1.4,aL:.05,oL:.12,eL:.3},'o','open/smile'],[.26,{s:.05,rz:-.07,hz:.14,sh:.02,aR:-2.45,oR:.5,eR:.7,aL:.06,oL:.2,eL:.4},'b','arc/laugh'],[.84,{s:.04,rz:-.08,hz:.17,aR:-2.5,oR:.5,eR:.7,aL:.06,oL:.2,eL:.4},'l','arc/smile'],[1,rest],(p,o,r,A)=>{if(p>.2&&p<.88){const b=Math.sin(p*36);o.oR+=b*.26;o.eR+=Math.sin(p*36-.9)*.45;o.hz+=b*.03}}],null);
akClip('nod',800,[[0,Z_],[.16,{hx:-.12},'o'],[.34,{hx:.3,s:-.025},'i','low/smile'],[.5,{hx:-.03},'s','open/smile'],[.66,{hx:.19,s:-.015},'s'],[.82,{hx:0},'s'],[1,Z_]],[[0,Z_],[.16,{hx:-.16},'o'],[.34,{hx:.36,s:-.05},'i'],[.5,{hx:-.05},'s'],[.66,{hx:.24,s:-.03},'s'],[1,Z_]]);
akClip('no',1100,[[0,Z_,'l','low/flat'],[.14,{hy:.5,ry:.06,rx:-.04,...both(-.3,.35,1.1,-.2)},'s','shut/frown'],[.32,{hy:-.5,ry:-.07,rx:-.05,...both(-.5,.5,1,-.4)},'s'],[.5,{hy:.42,ry:.06,rx:-.05,...both(-.4,.45,1,-.4)},'s'],[.68,{hy:-.3,ry:-.04,...both(-.3,.4,1,-.3)},'s','half/frown'],[1,rest]],[[0,Z_,'l','shut'],[.14,{hy:.65,ry:.12},'s'],[.32,{hy:-.65,ry:-.12},'s'],[.5,{hy:.55,ry:.1},'s'],[.68,{hy:-.35,ry:-.06},'s','half'],[1,Z_]]);
akClip('look',1700,[[0,Z_,'l','lm/flat'],[.14,{hy:-.75,ry:-.16,hx:.04},'s','lm/flat'],[.36,{hy:-.8,ry:-.18,hx:.04},'l','lm/U'],[.44,{hx:.12},'s','low/flat'],[.54,{hy:.58,ry:.1,hx:.02,rx:.05},'s','lp/flat'],[.8,{hy:.64,ry:.12,hx:.02,rx:.06},'l','lp/U'],[1,Z_]],[[0,Z_],[.14,{hy:-.85,ry:-.2,s:.06},'s'],[.38,{hy:-.9,ry:-.22,s:.07},'l'],[.54,{hy:.85,ry:.2,s:.06},'s'],[.82,{hy:.9,ry:.22,s:.07},'l'],[1,Z_]]);
akClip('scratch',1700,[[0,rest,'l','up/flat'],[.16,{hz:-.22,hx:.1,ry:.06,aR:-2.35,oR:.42,eR:1.95,tR:.1,aL:.02,oL:.1,eL:.3},'s','up/pout'],[.84,{hz:-.26,hx:.12,ry:.06,aR:-2.35,oR:.42,eR:1.95,tR:.1,aL:.02,oL:.1,eL:.3},'l','lp/pout'],[1,rest],(p,o,r,A)=>{if(p>.16&&p<.84){const b=Math.sin(A.t*30);o.eR+=b*.12;o.aR+=b*.05;o.hz+=b*.02}}],null);
akClip('tap',1800,[[0,rest,'l','half/flat'],[.14,{rz:.04,hz:.12,hy:.25,aR:.12,oR:.8,eR:1.36,tR:1.5,aL:.1,oL:.8,eL:1.38,tL:1.5},'b','half/frown'],[.55,{rz:.04,hz:.14,hy:.28,aR:.12,oR:.8,eR:1.36,tR:1.5,aL:.1,oL:.8,eL:1.38,tL:1.5},'l','up/frown'],[.88,{rz:.04,hz:.14,hy:-.1,aR:.12,oR:.8,eR:1.36,tR:1.5,aL:.1,oL:.8,eL:1.38,tL:1.5},'s','half/frown'],[1,rest],(p,o,r,A)=>{if(p>.12&&p<.9){o.fzA+=.08;o.fpA+=.42*Math.max(0,Math.sin(A.t*19))}}],null);
akClip('laugh',1500,[[0,{...both(-.3,.1,1.5,.8)},'l','squeeze/M'],[.12,{s:-.1,hx:.2,...both(-.35,.08,1.7,.9)},'o','squeeze/M'],[.24,{s:.08,rx:-.2,hx:-.3,aR:-.35,oR:.1,eR:1.7,tR:.95,aL:-.15,oL:.4,eL:1.2},'o','arc/laugh'],[.7,{s:.05,rx:-.17,hx:-.24,aR:-.35,oR:.1,eR:1.7,tR:.95,aL:-.15,oL:.4,eL:1.2},'l'],[.86,{hx:.08,...both(-.2,.1,1,.5)},'s','arc/smile'],[1,rest,'s','open/smile'],(p,o,r,A)=>{if(p>.18&&p<.8){const b=Math.sin(A.t*30);o.s+=b*.03;o.hx+=b*.06;o.sh+=Math.max(0,b)*.025}}],null);
akClip('gasp',1100,[[0,rest,'l','open/flat'],[.1,{s:-.12,hx:.14,...both(-.3,.2,1.4)},'o','low/M'],[.22,{s:.14,rx:-.18,hx:-.16,hs:.12,ep:.6,sh:.05,...both(-1.35,.02,2.1,.5),fzB:-.1},'o','wide/gasp'],[.8,{s:.1,rx:-.16,hx:-.12,hs:.05,ep:.4,sh:.045,...both(-1.35,.02,2.1,.5),fzB:-.1},'l','wide/O'],[1,rest]],[[0,Z_],[.1,{s:-.18,hx:.15},'o','shut'],[.24,{s:.2,rx:-.14,hx:-.24,hs:.16,jaw:.9,w:.5,tail:.7},'o','shock'],[.8,{s:.14,rx:-.12,hx:-.2,jaw:.7,w:.4,tail:.4},'l'],[1,Z_]]);
akClip('hop',750,[[0,rest,'l','open/smile'],[.2,{s:-.3,rx:.14,...both(.35,.2,.8)},'o'],[.42,{s:.2,y:.26,hx:-.12,...both(-1.1,.6,.7),fyA:.06,fpA:-.5,fpB:-.5},'o','arc/laugh'],[.68,{s:-.22,rx:.08,...both(-.5,.5,.8)},'i'],[.84,{s:.03,...both(-.1,.2,.5)},'b','open/smile'],[1,rest]],null);
akClip('cheer',1400,[[0,rest,'l','arc/smile'],[.12,{s:-.24,rx:.15,...both(.1,.2,1.8)},'o','arc/grin'],[.24,{s:.16,y:.14,hx:-.24,aR:-2.95,oR:.2,eR:.1,aL:-1,oL:.3,eL:1.9,fpA:-.6,fpB:-.6},'o','arc/laugh'],[.38,{s:-.14,aR:-1.6,oR:.3,eR:1.9,aL:-1.1,oL:.3,eL:1.9},'i'],[.5,{s:.16,y:.14,hx:-.24,aR:-2.95,oR:.3,eR:.15,aL:-2.8,oL:.4,eL:.2,fpA:-.6,fpB:-.6},'o'],[.64,{s:-.05,hx:-.16,aR:-2.7,oR:.4,eR:.4,aL:-2.6,oL:.5,eL:.5},'i'],[.86,{hx:-.14,aR:-2.75,oR:.45,eR:.4,aL:-2.65,oL:.5,eL:.45},'l','arc/smile'],[1,rest]],null);
ACL.point=ACL.bigpoint;ACL.joy=ACL.leapjoy;ACL.surprise=ACL.startle={...ACL.take,ms:900};
}
/* the tilts of the head that people make without a clip */
const AK_REACT={nod:[.75,(u,o)=>{o.hx+=K(u,0,0,.25,.24,.5,-.03,.72,.14,1,0)}],nodbig:[.9,(u,o)=>{o.hx+=K(u,0,0,.15,-.1,.35,.34,.55,-.04,.75,.2,1,0);o.s+=K(u,0,0,.35,-.03,.6,0)}],tilt:[1.9,(u,o,s)=>{o.hz+=K(u,0,0,.14,.26,.8,.22,1,0)*s;o.hx+=K(u,0,0,.14,-.05,.8,-.04,1,0)},'brow/'],in:[2.2,(u,o)=>{const e=K(u,0,0,.2,1,.8,1,1,0);o.rx+=.13*e;o.hx-=.1*e}],back:[1.5,(u,o)=>{const e=K(u,0,0,.1,1.15,.22,1,.7,.9,1,0);o.rx-=.12*e;o.hx+=.12*e;o.sh+=.02*e},'wide/'],
  wince:[.8,(u,o,s)=>{const e=K(u,0,0,.12,1,.5,.8,1,0);o.s-=.07*e;o.hx+=.12*e;o.hz+=.16*e*s;o.hy+=.2*e*s;o.sh+=.045*e},'squeeze/grin'],glance:[1.4,()=>{}],sigh:[2.2,(u,o)=>{const e=K(u,0,0,.3,1,.45,-1,.8,-.6,1,0);o.sh+=.03*e;o.s+=.03*e;o.hx-=.07*e},'half/'],brow:[1.4,(u,o,s)=>{o.hz+=K(u,0,0,.15,.08,.8,.08,1,0)*s},'brow/'],gulp:[.9,(u,o)=>{o.hx+=K(u,0,0,.3,-.12,.5,.14,.8,0);o.nk+=K(u,0,0,.3,.03,.5,-.02,.8,0);o.sh+=K(u,0,0,.3,.03,.8,.02,1,0)},'dot/M'],blink:[.4,()=>{},'shut/'],laugh:[1.1,(u,o)=>{const b=Math.sin(u*38)*K(u,0,0,.1,1,.7,.8,1,0);o.s+=b*.018;o.sh+=Math.max(0,b)*.025;o.hx+=b*.04-.06*K(u,0,0,.1,1,.7,1,1,0)},'arc/smile'],shift:[1,()=>{}],start:[.8,(u,o)=>{const e=K(u,0,0,.08,1,.3,.7,1,0);o.y+=0;o.s+=K(u,0,0,.07,-.1,.16,.1,.4,0);o.sh+=.05*e;o.rx-=.08*e;o.hx-=.06*e},'wide/U']};
/* ---------- how somebody stands: aR oR eR tR aL oL eL tL ---------- */
const AK_STAND={ease:[.05,.13,.28,.15,-.1,.11,.42,.25],hang:[.02,.05,.1,.05,-.02,.05,.12,.05],hip:[.16,.8,1.36,1.5,-.06,.12,.4,.2],hips:[.16,.78,1.36,1.5,.13,.82,1.38,1.5],fold:[-.84,.04,1.5,1.36,-1.0,.04,1.5,1.36],back:[.5,.12,.75,1.1,.46,.14,.8,1.1],clasp:[-.32,-.02,.85,.75,-.3,-.02,.9,.75],clutch:[-.7,0,1.95,.6,-.62,.02,1.9,.65],rub:[-.6,0,1.45,.65,-.66,0,1.4,.65],pocket:[.06,.24,.62,.5,.04,.2,.55,.5],strap:[-.42,.2,2.1,.25,-.04,.12,.35,.2]};
/* ---------- what hands do while they talk. The last three are the bow, the turn and the tilt that go with it ---------- */
const AK_GEST={open:[-.8,.38,1.05,-.45,-.08,.14,.5,.2,.04,.08,.06],both:[-.66,.42,1.2,-.45,-.56,.5,1.05,-.45,.03,0,0],chest:[-.62,.16,2,.75,-.05,.14,.4,.2,-.03,.05,.08],up:[-1.15,.3,1.75,.05,-.08,.16,.6,.3,.02,-.06,-.05],toss:[-.6,.95,.7,-.5,-.12,.14,.5,.2,-.03,-.14,.1],offer:[-1.05,.14,.55,-.2,-.1,.14,.5,.2,.08,.1,0],small:[-.42,.2,1.25,0,-.2,.12,.9,.35,.02,.04,.05],fists:[-.75,.12,1.9,.3,-.7,.14,1.85,.3,.06,0,0],wide:[-.75,.95,.6,-.6,-.7,1.05,.5,-.6,-.04,0,0],knot:[-.6,-.02,1.5,.7,-.66,0,1.45,.7,.06,0,0]};
/* ---------- walks: L step, sf how long a foot is down, h how high it comes up, b bounce, then lean, hips, twist, arms, elbows, head ---------- */
const AK_WALK={calm:{L:.46,sf:.6,h:.075,b:.026,le:.06,rz:.04,tw:.13,a:.52,e:.45,hx:0},child:{L:.4,sf:.5,h:.1,b:.06,le:.03,rz:.07,tw:.2,a:.85,e:.9,hx:-.06},old:{L:.22,sf:.74,h:.018,b:.008,le:.24,rz:.045,tw:.05,a:.14,e:.55,hx:-.14},strut:{L:.48,sf:.6,h:.14,b:.045,le:-.1,rz:.075,tw:.24,a:.95,e:1.15,hx:-.12},drag:{L:.3,sf:.72,h:.012,b:.018,le:.14,rz:.055,tw:.05,a:.12,e:.12,hx:.3},drunk:{L:.38,sf:.62,h:.09,b:.03,le:.06,rz:.1,tw:.2,a:.5,e:.3,hx:.08},creep:{L:.28,sf:.66,h:.05,b:.012,le:.16,rz:.03,tw:.05,a:.12,e:1.4,hx:-.1},sneak:{L:.5,sf:.62,h:.2,b:.055,le:.12,rz:.05,tw:.12,a:.1,e:0,hx:0,own:1},tiptoe:{L:.26,sf:.55,h:.15,b:.03,le:0,rz:.03,tw:.05,a:.05,e:0,hx:0,toe:.07,own:1},march:{L:.5,sf:.6,h:.1,b:.035,le:.12,rz:.05,tw:.16,a:.7,e:.8,hx:.04},run:{L:1.02,sf:.34,h:.24,b:.075,le:.36,rz:.05,tw:.28,a:1.15,e:1.25,hx:-.2},spin:{L:.5,sf:.4,h:.26,b:.02,le:0,rz:.03,tw:0,a:0,e:0,hx:0,own:1}};
/* ---------- tones ---------- */
const AK_TONE={calm:{g:1,tm:1,st:0},cross:{rx:.05,hx:.05,sh:.012,e:'angry',m:'frown',st:'fold',g:1.15,tm:1.25,w:'march',G:['fists','toss','up','open']},scared:{s:-.08,rx:.1,hx:-.04,sh:.045,e:'dot',m:'wobble',st:'clutch',g:.55,tm:1.4,w:'creep',sk:1,G:['small','knot','chest']},proud:{rx:-.09,hx:-.12,s:.03,e:'half',m:'smirk',st:'hip',g:1.25,tm:.85,w:'strut',G:['chest','toss','wide','open']},sad:{rx:.12,hx:.3,s:-.03,sh:-.025,e:'sad',m:'frown',st:'hang',g:.4,tm:.6,w:'drag',G:['small','chest']},drunk:{e:'half',m:'smile',st:'hang',g:1.35,tm:.7,w:'drunk',sw:1,G:['wide','toss','up']},sly:{rx:.09,rz:.05,hx:.1,hz:-.16,e:'sly',m:'smirk',st:'rub',g:.8,tm:.8,w:'sneak',G:['open','small','knot']},child:{hx:-.1,g:1.25,tm:1.35,st:'clasp',w:'child',G:['both','wide','up','offer']},old:{rx:.2,hx:-.16,s:-.03,g:.7,tm:.65,st:'back',w:'old',G:['small','up','open']}};
/* for monsters the same words, in the back, the neck and the tail */
const AK_MTONE={cross:{s:-.06,hx:.12,rx:.05,tail:.3,face:'angry'},scared:{s:-.22,hx:.12,tail:-.8,face:'shock',sk:1},proud:{s:.1,rx:-.1,hx:-.2,tail:.4},sad:{s:-.14,hx:.4,tail:-.6,face:'hurt'},drunk:{sw:1,face:'half'},sly:{s:-.16,hx:.18,hz:-.2,face:'half'},child:{s:.03},old:{s:-.1,hx:.16}};

/* ================= reading a line ================= */
const AK_LET={};for(const[m,l]of[['A','ahi'],['E','eszxctdngkjyrl'],['O','o'],['U','uwq'],['M','mbp'],['F','fv']])for(const c of l)AK_LET[c]=m;
const AK_SAD=/\b(sorry|died|dead|gone|goodbye|miss (you|him|her|them)|alone|lonely|cry(ing)?|cried|buried|grave|never came|tears?|hurts?|forgive|lost (him|her|them|my))\b/i,AK_LIE=/\b(gravy boat|i am fine|i'm fine|nothing at all|it is nothing|it was nothing|i (did|was) not|i never|honest(ly)?|i swear|i promise|obviously|naturally|not (scared|frightened|worried|jealous|crying)|a friend of mine|no reason|perfectly (safe|normal))\b/i;
function akRead(t,film){
  t=String(t||'');let q=film&&/["\u201c]/.test(t),open=!q,par=0;const n=t.length,m=new Array(n),b=[],e=[];let voice=0;
  for(let i=0;i<n;i++){const c=t[i];if(q&&(c==='"'||c==='\u201c'||c==='\u201d')){open=!open;m[i]=0;continue}if(c==='(')par=1;m[i]=open&&!par?AK_LET[c.toLowerCase()]||0:0;if(m[i])voice++;if(c===')')par=0;if(/[.,;:!?]/.test(c)&&open&&!par)e.push(i)}
  const re=/[A-Za-z']+/g;let w,k=0,last=-9;while((w=re.exec(t))){const x=w[0],i=w.index;if(!m[i]&&!m[i+1])continue;k++;const nx=t[i+x.length]||'',cap=x.length>1&&x===x.toUpperCase()&&/[A-Z]/.test(x),small=/^(the|and|but|that|this|with|you|are|was|for|his|her|him|she|they|not|have|had|from|were|there|what|then|just|said|says|i|a|an|it|is|he|to|of|in|on|at|so|or|we|my|me|be|do)$/i.test(x),s=cap?2:/[.!?]/.test(nx)&&!small?1:!small&&(x.length>6||k%4===0)?.7:0;if(s&&i-last>9||s===2){b.push([i,s]);last=i}}
  return{t,n,m,b,e,voice,q:/\?\W*$/.test(t),ex:/!/.test(t),dots:/\.\.\./.test(t),shout:/\b[A-Z]{3,}\b/.test(t),sad:AK_SAD.test(t),lie:AK_LIE.test(t),aside:/^\W*\(/.test(t),bi:0,ei:0,i:0,mu:0,t0:AK.t,done:0};
}
/* music and dread decide how big anybody is allowed to be */
const AK_SONG={farewell:'sad',lullaby:'tender',curse:'dread',under:'dread',drone:'dread',dawn:'tender',lose:'sad',queen:'dread'};
const acSong=k=>{AK.song=k&&k!=='auto'?k:''};
function akMood(){
  let m=AK.mood;if(!m){const f=film&&!RS;m=AK_SONG[AK.song]||(U.uDread.value>.45||f&&film.heart?'dread':typeof dread==='function'&&dread()>2?'uneasy':AK.line&&AK.line.sad&&!AK.line.ex?'tender':'calm')}
  const[k,tm]={comic:[1.2,1.12],calm:[1,1],tender:[.6,.75],uneasy:[.62,.8],sad:[.4,.6],dread:[.34,.6]}[m]||[1,1];AK.k+=(k-AK.k)*Math.min(1,AK.dt*2);AK.tm+=(tm-AK.tm)*Math.min(1,AK.dt*2);AK.dark=m==='dread'||m==='uneasy'?1:0;AK.quiet=k<.7;AK.m=m;
}

/* ================= one actor ================= */
const akM=new THREE.Matrix4(),akV=new THREE.Vector3();
function akInit(R){
  const A=R.ac={t:0,dt:0,px:0,pz:0,yaw:0,sc:1,vx:0,vz:0,v:0,af:0,vy:0,ph:akR(),wt:R.seed%9,st:null,sty:null,tone:'calm',T:AK_TONE.calm,side:R.seed%2?1:-1,ws:1,wsT:1,nw:2+akR()*4,sp:new Float32Array(24),sv:new Float32Array(24),g:null,gT:0,beat:0,bv:0,rx:[],eye:'open',mou:'smile',fx:null,fxT:0,bl:1+akR()*3,blT:0,dart:2,dT:0,dE:null,base:'',baseT:0,ft:null,out:{e:null,m:null},own:null,ownT:0,act:null,lk:null,lkT:0,seen:0,wp:0,turn:0,mT:0,mS:'M',lie:0,hold:0,aR0:0,aL0:0,smR:0,smL:0,hy0:0,hE:0,style:'calm',sk:0,first:1};
  if(R.person){const G=akPaint(),mk=(g,c)=>{const m=new THREE.Mesh(g,plainMat);m.position.set(c[0],c[1]-AK_NP,c[2]);R.head.add(m);return m};A.E=mk(G.e.open,AK_CE);A.M=mk(G.m.smile,AK_CM);for(const f of R.faces)f.visible=false;R.face=n=>{if(n!==A.base){A.base=n;A.baseT=A.t}};A.ay=R.armR.position.y;A.hy=R.head.position.y;const l=R.lk||0;
    const pick={bouncy:['ease','hip','pocket'],cocky:['hip','fold','hips'],sleepy:['pocket','hang','ease'],shy:['clasp','strap','back'],goofy:['ease','pocket','hip']}[R.persona]||['ease'];A.st0=pick[(R.seed>>1)%pick.length]}
  A.hd=R.head?R.head.scale.x:1;return A;
}
/* who this is, from his looks: children bounce, the old stoop */
function akWho(R,A){
  const a=A.act,l=a&&(a.lk||a.look0)||R.inner.parent&&R.inner.parent.userData.look;A.known=1;if(A.toned||!l||!l.p)return;if(l.p.kid)akTone(A,'child');else if(l.p.age>=.78)akTone(A,'old');
}
const akTone=(A,n)=>{A.tone=n;A.T=AK_TONE[n]||AK_TONE.calm;A.MT=AK_MTONE[n]||null;A.st=null};
/* where the body really is, and how fast it is going */
function akRoot(R,A,dt){
  const m=R.inner.parent,g=m&&m.parent;if(!g)return;const x=g.position.x+(m.position.x||0),z=g.position.z+(m.position.z||0),yaw=m.rotation.y+(g.rotation?g.rotation.y:0),sc=m.scale.y*(g.scale?g.scale.y:1)||1;A.flat=Math.abs(m.rotation.x)>.3||Math.abs(m.rotation.z)>.3;
  const dx=x-A.px,dz=z-A.pz,d=Math.hypot(dx,dz);if(A.first||d>.9||A.t-A.seen>.4){A.first=0;A.vx=A.vz=A.v=A.af=0;A.ft=null;A.jump=1;A.turn=0}else if(dt>0){const k=Math.min(1,dt*18),vx=dx/dt,vz=dz/dt,v0=A.v;A.vx+=(vx-A.vx)*k;A.vz+=(vz-A.vz)*k;A.v=Math.hypot(A.vx,A.vz);A.af+=((A.v-v0)/dt-A.af)*Math.min(1,dt*10);let q=yaw-A.yaw;while(q>PI)q-=2*PI;while(q<-PI)q+=2*PI;A.turn+=(clamp(q/dt,-12,12)-A.turn)*k}
  A.px=x;A.pz=z;A.yaw=yaw;A.sc=sc;A.seen=A.t;
}
const akSp=(A,i,to,dt,st,dm)=>{let x=A.sp[i],v=A.sv[i];v+=((to-x)*st-v*dm)*dt;x+=v*dt;if(!(x>-9&&x<9)){x=to;v=0}A.sp[i]=x;A.sv[i]=v;return x};
const akReact=(R,A,k,delay=0,to=null)=>{const q=AK_REACT[k];if(!q)return;if(A.rx.length>2)A.rx.shift();A.rx.push({k,t:A.t+delay,d:q[0]/Math.max(.7,A.T.tm*.5+.5),f:q[1],face:q[2]?q[2].split('/'):null,s:akR()<.5?1:-1,to})};
/* what a talker's body does with the line, and what a listener makes of it */
function akTalk(R,A,dt,talk){
  const L=AK.line,mine=talk&&L&&L.voice;if(mine)L.live=1;A.talks=mine?1:0;
  if(mine){
    if(A.ln!==L){A.ln=L;A.bi=0;A.ei=0;A.g=null;A.gn=(hashStr(L.t)>>>3)%7;A.lb=0;if(L.lie&&!AK.quiet){A.lie=A.t+1.0;A.lkS=A.side}}
    while(A.bi<L.b.length&&L.b[A.bi][0]<=L.i){const s=L.b[A.bi++][1];if(A.t-A.lb<.17&&s<2)continue;A.lb=A.t;A.bv-=(.9+s*1.1)*R_g(A);A.beat=s;if(s>1.5){A.fx=['wide',null];A.fxT=A.t+.35}}
    let nx=0;while(A.ei<L.e.length&&L.e[A.ei]<=L.i){A.ei++;nx=1}if((nx||!A.g)&&A.t-(A.gc||0)>.42/A.T.tm){A.gc=A.t;const S_=A.T.G||(L.shout?['fists','wide','up']:L.q?['open','both','offer','small']:L.sad?['chest','small','knot']:['open','small','up','chest','both','toss','offer']);A.g=A.ei>1&&A.ei%3===0?'rest':S_[(A.gn+A.ei)%S_.length];A.gs=((A.gn+(A.ei>>1))&1)?1:-1;if(nx)A.blT=A.t+.05}
    A.gT=A.t+(L.done?.0:1.15);
  }else if(A.ln===L&&L&&A.g&&A.t>A.gT)A.g=null;else if(A.ln!==L)A.g=null;
  /* the mouth: one drawing for every twelfth of a second */
  if(mine&&!L.done&&L.i<L.n){if(A.t>=A.mT){A.mT=A.t+.082;const i=Math.max(0,Math.min(L.n-1,Math.floor(L.i)));let c=L.m[i];if(L.i-(A.mi||0)>2)for(let k=i;k>Math.max(0,i-7);k--)if(L.m[k]&&'AOU'.includes(L.m[k])){c=L.m[k];break}if(!c)c=L.m[i-1]||'M';if(c===A.mS&&c!=='M')c=c==='A'?'E':c==='E'?'U':'E';A.mi=L.i;A.mS=c}}else A.mS=null;
  /* everybody else */
  if(L&&!mine&&L.live&&A.hr!==L){if(L.done||L.i>=L.n-1){A.hr=L;const d=.12+akR()*.55,r=akR(),c=AK.quiet;const k=L.shout||L.ex?(r<.3?'back':r<.5?'wince':r<.62?'start':r<.75?'glance':'blink'):L.q?(r<.4?'tilt':r<.6?'brow':r<.75?'in':'blink'):L.sad?(r<.4?'nod':r<.6?'sigh':'in'):L.dots?(r<.35?'glance':r<.6?'in':'brow'):r<.38?'nod':r<.5?'nodbig':r<.62?'tilt':r<.72?'glance':r<.8?'shift':'blink';akReact(R,A,c&&/nodbig|start|laugh/.test(k)?'nod':k,d)}
    else if((L.shout||L.b.some(q=>q[1]===2&&q[0]<=L.i))&&A.st1!==L&&!AK.quiet){A.st1=L;akReact(R,A,akR()<.5?'start':'wince',akR()*.12)}}
}
const R_g=A=>A.T.g*AK.k;
/* the layer: everything that is added to a pose before it reaches the bones */
function akPose(R,A,o,L){
  const dt=A.dt,t=A.t,P=R.person,T=A.T,g=R_g(A),c=R.clip,p=c?akS((t-c.s)/c.d):0,D=c&&c.ak;
  /* env: how much of the clip is there; arms only step aside for clips that use them */
  const env=c?Math.min(1,Math.max(0,p)*(D?12:7))*(c.keep?1:Math.min(1,(1-p)*(D?9:7))):0,ae=c&&(!D||D.arms)?env:0,free=1-ae,W=P?A.wk||0:L.W;
  /* breath: the shoulders first, the head a moment later */
  const br=t*(1.55+.5*(T.tm-1))+R.seed,b1=Math.sin(br),B=AK.quiet?.75:1;o.s+=b1*.009*B*(P?1:2.2);o.sh+=(b1+1)*.004;o.hx-=Math.sin(br-.7)*.018*B;
  if(P){
    /* weight: on one leg, and now and then on the other */
    if((A.nw-=dt*T.tm)<0&&!c&&W<.1){A.nw=(AK.quiet?7:3.5)+akR()*6;A.wsT=-A.wsT}A.ws+=(A.wsT-A.ws)*Math.min(1,dt*3.2);const w=A.ws*(1-W)*(1-env);A.hipw=w;
    o.x+=w*.026;o.rz+=-w*.028;o.hz+=w*.05;o.ry+=w*.07;o.y-=(1-A.ws*A.ws)*.012;
    for(const k of['s','rx','hx','rz','hz','sh'])if(T[k])o[k]+=T[k]*(1-env*.7)*(k==='rx'?1-W*.5:1);
    if(T.sw){const q=t*1.1;o.rz+=(Math.sin(q)*.1+Math.sin(q*2.3)*.03)*(1-env*.6);o.rx+=Math.sin(q*.7)*.07;o.hz-=Math.sin(q+.7)*.16;o.hx+=.08+Math.sin(q*.9)*.1}if(T.sk){const e=1-env;o.x+=Math.sin(t*83)*.0035*e;o.hz+=Math.sin(t*67)*.012*e}
    /* arms: a way of standing, and then what the words ask for */
    let S0=AK_STAND[A.st||T.st||A.st0]||AK_STAND.ease,G=A.g&&A.g!=='rest'?AK_GEST[A.g]:null,fl=G?A.gs<0:A.side<0&&!T.st;if(R.hold)G=null;const wa=W*(A.wsy&&A.wsy.own?0:1);if(!G&&wa>.4)S0=AK_STAND.hang;const Q=G||S0,gk=G?.55+.45*Math.min(1.4,g):1,ga=G?g:1;
    for(let i=0;i<8;i++){const j=fl?(i+4)%8:i,s=S0[fl?(i+4)%8:i],v=G?s+(Q[j]-s)*Math.min(1.25,gk):Q[j],el=i%4===2,to=v;const x=akSp(A,i,to,dt,(el?95:150)*T.tm*(AK.quiet?.4:1),(el?11:15)*Math.sqrt(T.tm)*(AK.quiet?.75:1));o[AK_ARM[i]]+=x*free}
    if(!R.hold||c)o.eW=1;if(c&&!D&&!A.kp){const e=a=>.14+Math.max(0,a)*.9+(a<0?Math.sin(akS(-a/2.7)*3.1416)*.42:0);o.eR+=e(o.aR)*ae+Math.max(0,-o.oR)*1.3*ae;o.eL+=e(o.aL)*ae+Math.max(0,-o.oL)*1.3*ae}
    o.rx+=akSp(A,8,G?G[8]*ga:0,dt,60,11);o.ry+=akSp(A,9,G?(fl?-1:1)*G[9]*ga:0,dt,60,11);o.hz+=akSp(A,10,G?(fl?-1:1)*G[10]*ga:0,dt,60,11);
    if(!G&&(A.st||T.st)==='rub'&&!ae){const b=Math.sin(t*7)*.1;o.aR+=b;o.aL-=b}
    /* the beat on a stressed word: the hand falls, the head falls a frame earlier */
    A.bv+=(-A.beatx*190||0)*dt-A.bv*15*dt;A.beatx=(A.beatx||0)+A.bv*dt;const bx=clamp(A.beatx,-.3,.3);if(G){if(fl){o.aL+=bx*2.1;o.eL+=-bx*1.6}else{o.aR+=bx*2.1;o.eR+=-bx*1.6}}o.hx-=bx*1.15;o.s+=bx*.12;
  }else{
    const M=A.MT;if(M){for(const k in M)if(typeof M[k]==='number'&&k!=='sk'&&k!=='sw')o[k]+=M[k]*(1-env*.7);if(M.sk)o.x+=Math.sin(t*83)*.008;if(M.sw){o.rz+=Math.sin(t*1.3)*.1;o.hz-=Math.sin(t*1.3+.6)*.2}}
    A.bv+=(-A.beatx*190||0)*dt-A.bv*15*dt;A.beatx=(A.beatx||0)+A.bv*dt;const bx=clamp(A.beatx,-.3,.3);o.hx-=bx*1.5;o.s+=bx*.35;if(A.mS)o.jaw=Math.max(o.jaw,{A:.95,O:.7,E:.4,U:.35,F:.15,M:0}[A.mS]);
  }
  /* small answers */
  for(let i=A.rx.length-1;i>=0;i--){const q=A.rx[i],u=(t-q.t)/q.d;if(u>=1){A.rx.splice(i,1);continue}if(u<0)continue;if(!q.on){q.on=1;if(q.k==='shift'){A.wsT=-A.wsT;A.nw=4}if(q.k==='glance'){A.lk=q.to||akOther(A);A.lkT=t+1.2}if(q.face){A.fx=q.face.map(v=>v||null);A.fxT=t+q.d*.85}}q.f(u,o,q.s)}
  /* lean into a start, back out of a stop, and into the bend */
  const ls=1/A.sc,ac=clamp(akSp(A,11,clamp(A.af*ls*.022,-.3,.3),dt,110,10),-.35,.35),ro=!R.hover||A.v>.1?1:0;o.rx+=ac*(1-env)*ro*(P?1:.6);o.rz-=clamp(A.turn*A.v*.02,-.16,.16)*ro;
  /* stop and start squash: the body arrives after the feet */
  if(!P){o.s-=Math.abs(ac)*.5;o.long+=ac*.35}
  if(A.wp>0){const e=A.wp;o.rx-=(A.run?.24:.12)*e;o.s-=(A.run?.2:.09)*e;if(P&&A.run){o.aR-=.9*e;o.eR+=1*e;o.aL+=.5*e}}
  /* late things: arms, from the turn, the stop, the fall */
  const vy=dt?clamp((o.y-(A.oy||0))/dt,-6,6):0;A.oy=o.y;A.vyS=(A.vyS||0)+(vy-(A.vyS||0))*Math.min(1,dt*20);if(P){const d=akSp(A,12,clamp(-ac*1.1+A.vyS*.1,-.6,.6),dt,75,7),d2=akSp(A,13,clamp(Math.abs(A.turn)*.05-A.vyS*.09,-.1,.7),dt,75,7),k=(1-ae*.6)*(R.hold?0:1);o.aR+=d*k;o.aL+=d*k;o.oR+=d2*k;o.oL+=d2*k}
  if(L){L.ear*=1.35;L.tu*=1.3;L.tl*=1.35;L.hd*=1.2}
  if(R.low4&&!c)o.rx=clamp(o.rx,-.3,.3);
}
/* the eyes of the other one, for a shared look */
const akOther=A=>{const L=AK.cast||[];let b=null,bd=9;for(const q of L)if(q!==A&&q.R&&!q.talks&&q.R.person===A.R.person){const d=Math.hypot(q.px-A.px,q.pz-A.pz);if(d<bd&&d>.1){bd=d;b=q}}return b};
/* where the head goes. The eyes are there first */
function akGaze(R,A,dt){
  let to=null;const q=A.lk&&A.t<A.lkT?A.lk:null;if(A.t>=A.lkT)A.lk=null;
  if(q){const x=q.px??q.x,z=q.pz??q.z,d=Math.atan2(x-A.px,z-A.pz)-A.yaw;to=clamp(akW(d),-1.15,1.15)}else if(A.lie>A.t)to=.75*(A.lkS||1);
  else if(AK.on===1&&R.look==null&&A.v<.3&&!A.busy&&AK.sp&&AK.sp!==A&&!A.talks){const d=akW(Math.atan2(AK.sp.px-A.px,AK.sp.pz-A.pz)-A.yaw);if(Math.abs(d)<1.7)to=clamp(d*.55,-.6,.6)}
  A.look0=R.look;if(to!=null)R.look=to;const w=R.look==null?0:R.look,e=w-(R.lk||0);A.hE=e;
}
const akW=d=>{while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return d};
function akFace(R,A,o){
  const t=A.t,c=R.clip,D=c&&c.ak,q=A.out;let e=null,m=null;
  if(R.person){
    const F=AK_FACES[A.base]||AK_FACES[''],nw=t-A.baseT<(A.base==='happy'?1:1.3)||F.length<3,L=AK.line;e=F[nw?0:2];m=F[nw?1:3];if(!A.base||A.base==='normal'){if(A.T.e){e=A.T.e;m=A.T.m}else if(AK.dark){m='flat'}else if(AK.m==='sad'){e='sad';m='flat'}else if(AK.quiet)m='flat'}
    if(A.talks&&A.mS&&L){const s=e;if(!A.base&&!A.T.e){if(L.q&&L.i>L.n*.5)e='brow';else if(L.sad)e='sad'}if(e==='arc')e='open'}
    if(e==='open'||e==='half'||e==='sad'||e==='wide'){/* darts, and going ahead of the head */
      if((A.dart-=A.dt)<0){A.dart=(A.talks?.7:1.4)+akR()*(AK.quiet?5:2.6);A.dE=akR()<.45?null:r1(['lp','lm','dn','up',null]);A.dT=t+.18+akR()*.5}
      if(A.hE>.3)e='lp';else if(A.hE<-.3)e='lm';else if(e==='open'&&A.dE&&t<A.dT)e=A.dE;if(A.lie>t)e=A.lkS>0?'lp':'lm'}
    if(D&&q.e){e=q.e;m=q.m||m}else if(c&&!D&&o.face){const z=AK_FACES[o.face];if(z){e=z[0];m=z[1]}}
    if(A.fx&&t<A.fxT){if(A.fx[0])e=A.fx[0];if(A.fx[1])m=A.fx[1]}else A.fx=null;if(A.own&&t<A.ownT){if(A.own[0])e=A.own[0];if(A.own[1])m=A.own[1]}
    if(A.mS&&m!=='U'||A.mS&&!D)m=A.mS==='A'&&A.beat>1&&t-A.lb<.35?'laugh':A.mS;
    /* blinks: when a thought ends, when the head goes round, and when the time comes */
    if((A.bl-=A.dt)<0){A.bl=1.8+akR()*3.4;A.blT=t}if(Math.abs(A.hE)>.55&&t-A.blT>.7)A.blT=t;const b=t-A.blT;if(b>=0&&b<.13&&!/shut|low|arc|squeeze|spiral/.test(e)&&!A.still)e=b<.035||b>.1?'half':'shut';
    const G=akGeo;if(e!==A.eye&&G.e[e]){A.eye=e;A.E.geometry=G.e[e];A.eT=t}if(m!==A.mou&&G.m[m]){A.mou=m;A.M.geometry=G.m[m];A.mT0=t}
    const ep=o.ep||0,pop=(t-(A.eT||0)<.06&&/wide|dot/.test(A.eye)?.18:0)*AK.k;A.E.scale.set(1+ep*.22+pop,1+ep*.5+pop*1.4,1+ep*.12);const mo=/A|O|laugh|gasp/.test(A.mou)?.12*AK.k:0;A.M.scale.set(1,1+mo+ep*.25,1);
  }else{let f=c?(D?q.e:null):A.MT&&A.MT.face&&!R.hf?A.MT.face:null;if(A.fx&&t<A.fxT){const z={wide:'shock',squeeze:'shut',half:'half',brow:'half',dot:'shock',shut:'shut',arc:'happy'}[A.fx[0]];if(z)f=z}else A.fx=null;if(A.own&&t<A.ownT&&A.own[0])f=A.own[0];if((A.bl-=A.dt)<0){A.bl=2+akR()*3.5;A.blT=t}if(f&&f!=='shut'&&t-A.blT<.1&&f!=='dizzy')f='shut';if(f==='half'){if(!akHalf(R))R.face('')}else if(f)R.face(f)}
}
/* ================= legs ================= */
const AK_L1=.236,AK_L2=.2315;
/* a leg from the hip to a place on the ground. H,T in the body's own space */
function akLeg(m,hx,hy,hz,T,k,side,pitch,yaw,rx){
  const j=m.userData.j,dx=T.x-hx,dy=T.y-hy,dz=T.z-hz,D=Math.max(.05,Math.hypot(dx,dy,dz)),R=AK_L1+AK_L2-.004,d=Math.min(D,R),ph=Math.asin(clamp(dx/D,-.9,.9)),th=Math.atan2(-dz,-dy),kn=PI-Math.acos(clamp((AK_L1*AK_L1+AK_L2*AK_L2-d*d)/(2*AK_L1*AK_L2),-1,1)),al=Math.acos(clamp((AK_L1*AK_L1+d*d-AK_L2*AK_L2)/(2*AK_L1*d),-1,1)),x=th-al,sh=D-R;
  const f=pitch+(sh>0?Math.min(.8,sh*7):0)-x-kn-rx;if(k>=1){m.rotation.set(x,0,ph);j[0].rotation.x=kn;j[1].rotation.set(f,yaw,0)}else{m.rotation.x+=(x-m.rotation.x)*k;m.rotation.z+=(ph-m.rotation.z)*k;j[0].rotation.x+=(kn-j[0].rotation.x)*k;j[1].rotation.set(j[1].rotation.x+(f-j[1].rotation.x)*k,yaw*k,0)}
}
function akLegs(R,A,o){
  const c=R.clip,D=c&&c.ak,I=R.inner,sit=A.act&&(A.act.sit||A.act.low)||A.flat;if(sit||c&&/^(nlsit|nleat|kf|held|floored|ko|stumble|knock)$/.test(c.n)){for(const m of[R.legA[0],R.legB[0]])m.userData.j[1].rotation.y=0;A.ft=null;return}
  /* old clips say what the legs do with angles: let them, as far as they mean it */
  let fr=o.fr||0;if(c&&!D){const v=Math.max(Math.abs(o.lA),Math.abs(o.lB));fr=Math.max(fr,o.kW||0,akS((v-.15)*5),akS((Math.abs(o.rx)-.75)*4),akS((Math.abs(o.rz)-.6)*4))}A.fr=(A.fr||0)+(fr-(A.fr||0))*Math.min(1,A.dt*22);const k=1-A.fr;if(k<.02){A.ft=null;return}
  const cs=Math.cos(A.yaw),sn=Math.sin(A.yaw),isc=1/A.sc,air=Math.max(0,o.y-.03),W=A.wk||0,w=A.hipw||0,S_=A.wsy,ry=I.rotation.y;I.updateMatrix();akM.copy(I.matrix).invert();const lift=A.act&&A.act.lift>.05||R.hover;
  if(!A.ft)A.ft=[0,1].map(i=>({x:0,z:0,yw:0,u:1,x0:0,z0:0,y0:0,new:1}));
  for(let i=0;i<2;i++){const s=i?1:-1,f=A.ft[i],leg=(i?R.legB:R.legA)[0],on=i?w>0:w<0,X=i?'B':'A';
    /* where this foot would like to be, standing */
    const ix=s*(on||W>.3?.07:.1)+(o['fx'+X]||0)*s+(on?w*.012:0),iz=(on?-.02:.055)*(Math.abs(w)>.3?1:.4)+(o['fz'+X]||0),iw=s*(on?.18:.42);let lx,lz,ly=0,pt=0,yw;
    const wx=A.px+(ix*cs+iz*sn)*A.sc,wz=A.pz+(-ix*sn+iz*cs)*A.sc,wy=A.yaw+iw;if(f.new){f.new=0;f.x=wx;f.z=wz;f.yw=wy;f.u=1}
    if(A.glide||lift||air>.05){f.x=wx;f.z=wz;f.yw=wy;f.u=1}else if(W<.5){const dd=Math.hypot(wx-f.x,wz-f.z)*isc,dy=Math.abs(akW(wy-f.yw)),ot=A.ft[1-i],fast=D&&(o['fz'+X]||o['fx'+X]);if(f.u>=1&&(ot.u>=1||ot.u>.6)&&(dd>.045||dy>.4)){f.u=0;f.x0=f.x;f.z0=f.z;f.y0=f.yw}if(f.u<1){f.u=Math.min(1,f.u+A.dt/(fast?.1:AK.quiet?.26:.17));const e=akE.s(f.u);f.x=f.x0+(wx-f.x0)*e;f.z=f.z0+(wz-f.z0)*e;f.yw=f.y0+akW(wy-f.y0)*e;ly=Math.sin(f.u*PI)*.045*Math.min(1,dd*6+.35);pt=Math.sin(f.u*PI)*.35}}
    {const ax=(f.x-A.px)*isc,az=(f.z-A.pz)*isc;lx=ax*cs-az*sn;lz=ax*sn+az*cs;yw=akW(f.yw-A.yaw)}
    if(W>.02&&S_){/* walking: the foot on the ground goes back exactly as fast as the body goes forward */
      const q=(A.ph+(i?.5:0))%1,sf=S_.sf,Tz=2*S_.L*sf*A.wz;let z,h=0,pp=0;if(q<sf){const u=q/sf;z=Tz*(.5-u);pp=u<.16?-.42*(1-u/.16):u>.62?((u-.62)/.38)**1.5*.75:0;h=u>.62?((u-.62)/.38)**2*.05:0}else{const u=(q-sf)/(1-sf),e=u*u*(3-2*u);z=Tz*(-.5+e);h=Math.sin(Math.pow(u,.8)*PI)*S_.h+(1-u)*.05*(1-u);pp=.75*(1-u*1.7);if(pp<-.42)pp=-.42}if(S_.toe){h+=S_.toe;pp=.55}
      const dl=A.wd||0,zx=Math.sin(dl)*z,zz=Math.cos(dl)*z,bx=s*(S_===AK_WALK.drunk?.1:.05);lx+=(bx+zx-lx)*W;lz+=(zz-lz)*W;ly=ly*(1-W)+h*W;pt=pt*(1-W)+pp*W;yw*=1-W*.7;f.x=A.px+(lx*cs+lz*sn)*A.sc;f.z=A.pz+(-lx*sn+lz*cs)*A.sc;f.yw=A.yaw+yw;f.u=1}
    ly+=(o['fy'+X]||0)+air;pt+=-(o['fp'+X]||0)+(lift?.7:air>.05?.35:0);
    /* the ankle goes up and forward over the toes when the heel comes up */
    const sy=I.scale.y,ah=.075*sy;akV.set(lx-Math.sin(yw)*Math.sin(Math.max(0,pt))*.02,ly+ah+Math.max(0,Math.sin(pt))*.075+Math.max(0,-Math.sin(pt))*.03,lz+(1-Math.cos(pt))*.03).applyMatrix4(akM);
    akLeg(leg,s*Math.abs(leg.position.x),leg.position.y,leg.position.z,akV,k,s,pt,yw-ry,I.rotation.x)}
}
function akWalk(R,A,o,W0){
  const c=R.clip,D=c&&c.ak&&ACL[c.an],sty=D&&D.style,mv=A.moving||sty&&sty!=='windup',lv=A.v/A.sc,run=lv>2.7&&!sty;let n=sty||(run?'run':A.T.w||'calm');if(AK.m==='sad'&&n==='calm')n='drag';else if(AK.dark&&n==='calm')n='creep';const S_=AK_WALK[n];if(n!==A.style)A.style=n;A.wsy=S_;
  const spin=sty==='spin';A.wk=(A.wk||0)+((mv&&(!spin||A.spin)?1:0)-(A.wk||0))*Math.min(1,A.dt*(run?14:10));const W=A.wk;if(!A.moving&&!sty&&W<.02)A.wk=0;if(W<.01)return;
  /* steps get shorter when he is slow. The step and the ground agree */
  const v=lv>.12?lv:A.tread||sty?(spin?6:S_.L*3):0,cad=v/(S_.L);A.wz=cad<2.2&&!spin&&lv>.12?Math.max(.35,cad/2.2):1;A.ph=(A.ph+v*A.dt/(2*S_.L*A.wz))%1;A.wd=lv>.25&&!sty||lv>.25?akW(Math.atan2(A.vx,A.vz)-A.yaw):0;if(Math.abs(A.wd)<.5)A.wd*=.3;
  const q=A.ph*2*PI,s=Math.sin(q),cc=Math.cos(q),k=W*(S_.own&&D?1:1),am=(.7+.3*Math.min(1.3,AK.k))*A.wz;
  /* contact, down, passing, up. A lands at nought */
  o.y+=(-Math.cos((A.ph-.09)*4*PI)*S_.b-S_.b*.5-(run?0:S_.L*.045*A.wz))*k+(run?Math.max(0,-Math.cos((A.ph-.09)*4*PI))*.05*k:0);o.s+=-Math.cos((A.ph-.1)*4*PI)*-.0*k;
  o.x+=-s*.024*k*(run?.5:1);o.rz+=s*S_.rz*k;o.ry+=-cc*S_.tw*k*am;o.hy+=cc*S_.tw*.8*k*am;o.hz-=s*S_.rz*.8*k;o.rx+=S_.le*k;o.hx+=(S_.hx-S_.le*.55+Math.cos((A.ph-.16)*4*PI)*.035)*k;
  if(!S_.own){o.aR+=cc*S_.a*k*am;o.aL-=cc*S_.a*k*am;o.eR+=(S_.e+Math.cos(q+.5)*-.35*S_.a)*k;o.eL+=(S_.e+Math.cos(q+.5)*.35*S_.a)*k;o.tR+=.25*k;o.tL+=.25*k;o.oR+=.05*k;o.oL+=.05*k}
  if(n==='drunk'){o.x+=Math.sin(A.t*1.9)*.07*k;o.rz+=Math.sin(A.t*1.9)*.1*k}
}
/* ================= after the bones are set ================= */
function akAfter(R,A,o){
  const I=R.inner,dt=A.dt;
  if(R.person){
    I.position.y-=A.drop||0;I.position.y+=A.up||0;const aR=R.armR,aL=R.armL;aR.rotation.y=o.tR;aL.rotation.y=-o.tL;aR.position.y=A.ay+o.sh;aL.position.y=A.ay+o.sh;R.head.position.y=A.hy+o.nk+o.sh*.15;
    akLegs(R,A,o);
    /* a fast arm is a long arm, for a frame or two */
    if(dt){const sR=Math.abs(o.aR-A.aR0)/dt,sL=Math.abs(o.aL-A.aL0)/dt,k=isStill.matches?0:AK.k;A.smR+=(clamp((sR-11)*.028,0,.55)*k-A.smR)*(sR>11?.8:.45);A.smL+=(clamp((sL-11)*.028,0,.55)*k-A.smL)*(sL>11?.8:.45)}A.aR0=o.aR;A.aL0=o.aL;const z=(m,s)=>m.scale.set(1-s*.3,1+s,1-s*.3);z(aR,A.smR);z(aL,A.smL);
    /* hair and pack */
    const hv=dt?clamp((o.hy-A.hy0)/dt+A.turn*.8,-14,14):0;A.hy0=o.hy;const lo=R.loose||{};if(lo.hair){const a=akSp(A,14,clamp(-hv*.05,-.5,.5),dt,80,6),b=akSp(A,15,clamp(A.v*.09/A.sc-o.hx*.55-o.rx*.5-A.vyS*.09,-.45,.6),dt,70,6);lo.hair.rotation.set(b,a*.5,-a*.6)}
    if(lo.bag){const a=akSp(A,16,clamp(A.vyS*.12+A.af*.02,-.45,.45),dt,130,8),b=akSp(A,17,clamp(-A.turn*.05-o.rz*.4,-.3,.3),dt,100,7);lo.bag.rotation.set(clamp(a,-.12,.5),0,b);lo.bag.position.y+=(.902+clamp(-A.vyS*.02,-.035,.05)-lo.bag.position.y)*.5}
  }else if(R.armR||R.armL){const m=R.armR||R.armL,v=dt?Math.abs(o.aR-A.aR0)/dt:0;A.aR0=o.aR;A.smR+=(clamp((v-12)*.025,0,.45)*AK.k-A.smR)*(v>12?.8:.4);for(const q of[R.armR,R.armL])if(q)q.scale.y=1+A.smR}
  if(R.head){const h=clamp((o.hs||0)*(isStill.matches?.3:1),-.35,.45);R.head.scale.set(A.hd*(1-h*.5),A.hd*(1+h),A.hd*(1-h*.5))}
  akFace(R,A,o);
}

/* ================= into the rig ================= */
{const tick0=Rig.prototype.tick,play0=Rig.prototype.play,apply0=Rig.prototype.apply,walk0=Rig.prototype.walkPose;
/* people here do not idle like fighters: the layer does the standing */
PERSONA.acting={idle:()=>{},fid:['look']};
const WF={trot:[12,.95],plod:[5.4,.55],waddle:[11,.8],scuttle:[24,.6],stomp:[7.6,.8],walk:[10.5,.95],sway:[7.4,.6],stalk:[6.2,.72],tripodal:[4.6,.42],strut:[9.6,1],totter:[9,.5],tick:[8,.7],sidle:[17,.5]};
Rig.prototype.tick=function(t,walk=0,quiet=false){
  if(!AK.on||this.noact||!this.inner.parent)return tick0.call(this,t,walk,quiet);
  const p0=performance.now(),A=this.ac||akInit(this);A.R=this;const dt=clamp(t-this.t,0,.05);A.dt=dt;A.t=t;A.act=this.acA||null;akRoot(this,A,dt);if(!A.known&&A.act)akWho(this,A);const talk=this.talk,P=this.person,per=this.persona,lk=this.look;
  if(AK.cast)AK.cast.push(A);const sp=AK.on===2?!!(RS&&RS.sp===A.act&&RS.words):!!talk||AK.auto===A;if(sp)AK.sp0=A;akTalk(this,A,dt,sp);akGaze(this,A,dt);
  A.moving=!!walk;A.tread=walk&&A.v/A.sc<.12?1:0;A.glide=!walk&&A.v>.25;if(P){this.persona='acting';this.w=0}this.talk=0;AK.cur=this;
  /* a held breath before a clip that asked for one */
  if(A.pre&&t>=A.pre.t){const q=A.pre;A.pre=null;A.still=0;this.play(q.n,q.ms,q.o)}
  /* four legs in time with the ground */
  if(!P){const w=WF[this.gait];let k=1;if(w&&this.legA[0]&&A.v>.1){const l=Math.max(.08,this.legA[0].position.y*this.n*A.sc);k=clamp(A.v/(4*l*Math.sin(w[1])*w[0]/6.283),.45,2.4)}else if(A.v>.1)k=clamp(A.v/1.7,.6,1.8);A.wt+=dt*k*(this.clip&&ACL[this.clip.an]&&ACL[this.clip.an].style==='sneak'?.6:1)}
  try{tick0.call(this,t,P?0:walk||(this.clip&&this.clip.sty?1:0),true);if(!P&&!this.clip&&!walk&&!talk&&!AK.quiet&&t>(A.fid||(A.fid=t+3+akR()*8))){A.fid=t+6+akR()*10;const f=r1(['look','sniff','scratch','yawn','wiggle','look']);this.play(f,{look:1700,sniff:1100,scratch:1300,yawn:2100,wiggle:900}[f],{fid:1})}}finally{AK.cur=null;this.persona=per;this.talk=talk;this.look=lk}
  AK.n++;AK.ms+=performance.now()-p0;
};
Rig.prototype.walkPose=function(o,t,W){const A=AK.cur===this&&this.ac;return walk0.call(this,o,A?A.wt:t,W)};
/* inside a scene the old names mean the better clips */
Rig.prototype.play=function(n,ms,o={}){
  const D=ACL[n];if(!(AK.on||o.ac)||!D||o.old||!D.M&&!this.person)return play0.call(this,n,ms,o);const k='ac_'+n;if(!CLIPS[k])CLIPS[k]=akRun(D);play0.call(this,k,ms||D.ms,{...o,keep:o.keep??D.keep});const c=this.clip,tr=akPick(this,D);if(c){c.ak=tr;c.an=n;c.sty=D.style&&D.style!=='spin'}if(this.xf)this.xf.d=Math.min(.13,(ms||D.ms)/7000);return this;
};
const flipOf=(r,c)=>c.flip!=null?c.flip:0;
const akPick=(r,D)=>{if(r.person)return D.H;const f=famOf((r.inner.parent&&r.inner.parent.userData.f||{}).torso||'biped'),k={quad:'Q',snake:'S',worm:'S',bird:'B',blob:'U',floater:'U',bug:'Q'}[f];return k&&D[k]||D.M};
const T_={};/* one bag, used over and over */
const akRun=D=>(p,o,r)=>{const c=r.clip,A=r.ac||(r.ac=akInit(r)),tr=c&&c.ak||akPick(r,D),fl=c?flipOf(r,c):0,t=A.t||r.t;if(!A.t)A.t=t;A.out.e=A.out.m=null;for(const f of AK_X)if(o[f]===undefined)o[f]=0;const amp=AK.quiet?.72:1;
  if(r.person){akEval(tr,p,o,fl,A.out);o.eW=1;if(c&&c.dy!=null){const e=Math.min(1,p*6,(1-p)*6);o.ry+=c.dy*e}if(tr.fn)tr.fn(p,o,r,A);o.face='';return}
  /* the same idea in another body */
  for(const k in T_)T_[k]=0;akEval(tr,p,T_,fl,A.out);if(tr.fn){for(const k of['s','x','y','z','rx','ry','rz','hx','hy','hz','tail','jaw','lA','lB','sh'])if(T_[k]===undefined)T_[k]=0;tr.fn(p,T_,r,A)}
  const f=famOf((r.inner.parent&&r.inner.parent.userData.f||{}).torso||'biped'),q=T_,v=k=>q[k]||0,rx=v('rx'),w=v('w');let H=1,sg=1,rg=1;
  if(f==='quad'||f==='bug'){rg=f==='bug'?.7:1;if(rx<0)o.y+=-rx*.34}
  else if(f==='snake'||f==='worm'){sg=1.1;rg=.8;o.ry+=v('hy')*.35;o.rz+=v('hz')*.3}
  else if(f==='blob'||f==='floater'){sg=1.3;if(!r.head||f==='blob'){H=.45;o.rx+=v('hx')*.45;o.rz+=v('hz')*.6;o.ry+=v('hy')*.7}}
  o.s+=v('s')*sg*amp;o.y+=v('y')*(f==='snake'?.7:1);o.x+=v('x');o.z+=v('z');o.long+=v('long');o.rx+=rx*rg;o.ry+=v('ry')+(c&&c.dy||0)*Math.min(1,p*6,(1-p)*6);o.rz+=v('rz')*(f==='quad'||f==='snake'?.85:1);o.hx+=v('hx')*H;o.hy+=v('hy')*H;o.hz+=v('hz')*H;o.hs+=v('hs');o.tail+=v('tail');o.jaw+=v('jaw');o.lA+=v('lA');o.lB+=v('lB');
  /* the sides: wings, sleeves, or a pair of arms that know the human part of it */
  if(w){o.wing+=w*1.1;const a=r.armR&&!r.armWings;if(a&&D.H&&r.armR.userData.j&&r.armR.userData.j.length&&!r.hold){}else{o.oR+=w*1.1;o.oL+=w*1.1}}
  if(r.armR&&!r.armWings&&/anthro|biped|brute|queen/.test(f)){const h=A.hb||(A.hb={}),x={};for(const k of AK_ARM)h[k]=0;const kk=['aR','oR','eR','tR','aL','oL','eL','tL'];const H_=D.H,n=H_.T.length;let i=0;while(i<n-1&&H_.T[i+1]<=p)i++;const j=i<n-1?i+1:i,u=j===i?0:H_.E[j](akS((p-H_.T[i])/(H_.T[j]-H_.T[i])));for(let m=0;m<H_.F.length;m++){const F=H_.F[m];if(!kk.includes(F))continue;const V=H_.V[m];h[fl?akSwap[F]:F]=V[i]+(V[j]-V[i])*u}if(f==='brute'){for(const[a,b]of[['aR','oR'],['aL','oL']])if(h[a]<-1){h[a]*=.78;if(h[b]<.15)h[b]-=.42}}o.aR+=h.aR;o.aL+=h.aL;o.oR+=h.oR;o.oL+=h.oL;if(H_.arms){o.eW=.85;o.eR+=h.eR;o.eL+=h.eL}A.tw=h}
  o.face=A.out.e||''};
Rig.prototype.apply=function(o,t,L){
  const A=AK.cur===this&&this.ac;if(!A)return apply0.call(this,o,t,L);if(this.wasClip&&!this.clip&&this.lastO){this.xf={o:this.lastO,t:0,d:.24};this.wasClip=false}
  for(const f of AK_X)if(o[f]===undefined)o[f]=0;if(this.person)akWalk(this,A,o,L.W);akPose(this,A,o,L);
  if(this.person){/* a crouch is mostly knees. A stretch is mostly spine */
    const s=o.s;let d=0;if(s<0&&!(o.fr>.5)){d=-s*.3;o.s=s*.42}else if(s>0)o.s=s*.72;this.bigS=0;apply0.call(this,o,t,L);A.drop=d*(this.inner.scale.y);A.up=0}
  else apply0.call(this,o,t,L);
  akAfter(this,A,o);
};}
Object.assign(HITP,{ac_bigpoint:.33,bigpoint:.33,take:.36});
/* the new names also work outside a scene */
for(const n in ACL)if(!CLIPS[n]){const D=ACL[n];CLIPS[n]=(p,o,r)=>akLoose(D,p,o,r)}
function akLoose(D,p,o,r){const A=r.ac||(r.ac=akInit0(r));const q={};akEval(r.person?D.H:D.M||D.H,p,q,0,A.out);for(const k in q)if(k in o&&typeof o[k]==='number')o[k]+=q[k];o.eW=1;const e=A.out.e;o.face={wide:'shock',dot:'shock',squeeze:'shut',shut:'shut',low:'shut',arc:'happy',angry:'angry',sad:'hurt',tear:'hurt',spiral:'dizzy'}[e]||(FACE[e]?e:'')}
const akInit0=()=>({out:{e:null,m:null}});

/* ================= the frame: who is on, and what is being said ================= */
function akBegin(mode_,dt){AK.on=mode_;AK.dt=dt;AK.t+=dt;AK.cast=AK.cast2||[];AK.cast2=AK.cast===AK.castA?AK.castB:AK.castA;AK.cast.length=0;akMood();AK.sp0=null}
AK.castA=[];AK.castB=[];AK.cast=AK.castA;AK.cast2=AK.castB;
const akEnd=()=>{AK.on=0;AK.sp=AK.sp0};
{const o=raDraw;raDraw=(t,dt)=>{const R=RS;if(!R||R.paused)return o(t,dt);if(AK.rs!==R){AK.rs=R;AK.line=null;AK.mood=R.ev&&R.ev.mood||null;AK.song=''}
  const L=AK.line;akBegin(2,dt);if(L&&!L.done){const n=typing?$('said').textContent.length:L.n;L.i=Math.max(L.i,Math.min(n,L.n));if(!typing&&AK.t-L.t0>.05){L.done=AK.t;L.i=L.n}}try{o(t,dt)}finally{akEnd()}}}
{const o=raAuto;raAuto=(A,w,raw)=>{AK.line=akRead(raTx(raw));AK.line.t0=AK.t;return o(A,w,raw)}}
{const o=cue;cue=(e,n,x,y,z)=>{if(AK.on)e.m.userData.rig.acA=n;return o(e,n,x,y,z)}}
{const o=drawFilm;drawFilm=now=>{const F=film;if(F&&AK.film!==F){AK.film=F;AK.fi=-9;AK.mood=F.mood||null;AK.song=F.song||'';AK.rs=null}const dt=F?Math.min(.05,Math.max(0,(now-(F.last||now))/1000)):0;
  if(F){for(const a of F.cast){const r=a.m.userData.rig;if(r&&!r.acA)r.acA=a}if(AK.fi!==F.i){AK.fi=F.i;const s=F.shots[F.i],x=F.cap&&F.cap.textContent||'';AK.line=x?akRead(x,1):null;if(AK.line){AK.line.t0=F.t;AK.line.quo=/["\u201c]/.test(x)}
      /* a quoted line, one person in the picture, and nobody told him to move his mouth: it is his line */
      AK.auto=null;AK.pend=AK.line&&AK.line.voice&&AK.line.quo?1:0;for(const a of F.cast){const r=a.m.userData.rig;if(r&&r.ac){r.ac.rx.length=0;r.ac.g=null;r.ac.ft=null}}}
    if(AK.pend){const v=F.cast.filter(a=>a.g.visible&&a.m.userData.rig),t=v.some(a=>a.m.userData.rig.talk),q=v.filter(a=>a.m.userData.rig.person);if(!t&&q.length===1&&q[0].m.userData.rig.ac&&q[0].m.userData.look!==HERO)AK.auto=q[0].m.userData.rig.ac;if(t)AK.auto=null}
    const L=AK.line;if(L&&L.voice){L.i=Math.min(L.n,Math.max(0,(F.t-L.t0-.2)*17));if(L.i>=L.n)L.done=1}}
  akBegin(1,dt);try{return o(now)}finally{akEnd()}}}
/* everybody cast for a scene gets loose hair and a loose pack, and remembers whose looks they are */
{const o=personModel;personModel=(l,s)=>{const g=o(l,s);g.userData.look=l;return g};
const loose=f=>(...a)=>{acSplit=1;try{return f(...a)}finally{acSplit=0}};
stFilm=loose(stFilm);badEnding=loose(badEnding);goodEnding=loose(goodEnding);morning=loose(morning);
const r=raActor;raActor=(w,x,z,y)=>{const a=r(w,x,z,y);if(a&&a.make&&!a.mk){a.mk=1;}if(a&&a.make){const m=a.make;a.make=loose(m)}return a}}

/* ---------- the stage: getting going, slowing down, turning round ---------- */
/* before he goes he leans the other way; then he gets going; at the end he puts the brakes on */
function acGo(a,dt,d){
  const still=isStill.matches||a.glide||RS&&RS.skip,r=a.e&&a.e.m.userData.rig,A=r&&r.ac;if(still){a.acW=0;return 1}let left=d;for(let i=1;i<a.path.length;i++)left+=Math.hypot(a.path[i][0]-a.path[i-1][0],a.path[i][1]-a.path[i-1][1]);
  if(a.acP!==a.path){a.acP=a.path;a.acT=0;a.acW=left<.5?0:(a.run?.26:.15)/(A?Math.sqrt(A.T.tm):1);a.acL=left}
  const tone=A&&A.tone,sp=a.run?1:(tone==='old'?.6:tone==='sad'||tone==='sly'?.66:tone==='drunk'?.72:tone==='proud'?.8:tone==='cross'||tone==='scared'?1.05:.86)*(AK.quiet?.82:1);
  if(a.acW>0){a.acW-=dt;if(A){A.run=a.run;A.wp=Math.min(1,A.wp+dt*9)}return 0}if(A)A.wp=Math.max(0,A.wp-dt*8);a.acT+=dt;
  if(a.run&&left<.75&&a.acL>1.6&&!a.sk&&A&&!AK.quiet&&!r.clip){a.sk=1;r.play('skidstop',820,{ac:1});if(typeof emote==='function')for(let i=0;i<3;i++)emote(emo,a.x+(akR()-.5)*.3,raGY(a)+.08,a.z+(akR()-.5)*.2,'puff',[.95,.92,.84],{size:.26,life:.45,vy:.35})}if(left>.8)a.sk=0;
  return sp*Math.min(1,.3+a.acT*(a.run?4:5))*(left<(a.run?.7:.35)?Math.max(.32,left/(a.run?.7:.35)):1);
}
/* the head goes first, the body after it, a little too far, and back */
function acYaw(a,to,dt){
  if(a.ys==null||a.acId!==RS||isStill.matches){a.acId=RS;a.ys=to;a.yv=0;return to}if(a.mv){a.yv=0;const d=akW(to-a.ys);a.ys+=d*Math.min(1,dt*12);return a.ys}
  const r=a.e&&a.e.m.userData.rig,A=r&&r.ac,k=A?Math.sqrt(A.T.tm)*(AK.quiet?.7:1):1,d=akW(to-a.ys);dt=Math.min(.033,dt);a.yv+=(d*95*k*k-a.yv*14.5*k)*dt;a.ys+=a.yv*dt;return a.ys;
}
/* what a line does to the one who says it, when nobody has written anything better */
raMood=function(a,l,i){
  if(!a||a.mute)return;const h=hashStr(l)%100,r=a.e&&a.e.m.userData.rig,A=r&&r.ac,q=/^\W*\(/.test(l);if(a.c){if(!q&&h<30)a.cue=[r1(['nod','look']),1000];return}if(q)return;const last=a.acLast,go=(n,ms)=>{if(n===last)return;a.acLast=n;a.cue=[n,ms||ACL[n]&&ACL[n].ms||1250]};a.acLast=null;
  if(AK.quiet){if(A&&h<40)akReact(r,A,AK_SAD.test(l)?'sigh':r1(['sigh','blink','gulp']),.3);return}
  const tone=A?A.tone:'calm',L=[[/\b(one|two|three)\b.*\b(two|three|four)\b/i,['count'],60],[/\b(whisper|quiet(ly)?|do not (tell|say)|secret|between (us|you and me)|shh)\b/i,['whisper'],70],[/\b(ha|haha|heh)\b/i,['laugh','laughfit'],75],[/\b(please|i beg|have mercy)\b/i,['plead'],50],[/\bsorry\b/i,['slump'],45],[/\b(best|champion|famous|undefeated|genius)\b/i,['brag'],50],[/\b(idiot|of course (he|she|it|they) did|again\?)/i,['facepalm','eyeroll'],50],[/^\W*no\b|\bNO\b/,['no'],60],[/^\W*yes\b/i,['nod'],60],[/\b(you|him|her|them|that|there|look)\b[^.?]*!/i,['bigpoint'],38],[/\b[A-Z]{4,}\b.*!/,['stomp','take'],30],[/!\s*$/,['hop','cheer'],22],[/\?\s*$/,['shrug'],26],[/\.\.\./,['scratch','gulp'],34]];
  for(const[re,c,pc]of L)if(re.test(l)){if(h<pc){let n=c[h%c.length];if(tone==='old'&&/hop|stomp|cheer|leap/.test(n))n='nod';if(tone==='sad')n='slump';if(tone==='scared'&&/bigpoint|cheer|hop/.test(n))n='flinch';go(n)}return}
};
/* directions for the chapters */
async function acDir(s,A){
  const[k,a,b,c,d]=s,r=A&&A.e&&A.e.m.userData.rig;if(k==='mood')AK.mood=a&&a!=='auto'?a:null;else if(!A)return;
  else if(!r){A.acQ=(A.acQ||[]).concat([s]);return}else if(k==='tone')ACT.tone(A,b);else if(k==='stance')ACT.stance(A,b);else if(k==='react')ACT.react(A,b);else if(k==='eyes')ACT.face(A,b,c);else if(k==='do')ACT.do(A,b,c,d);
}
{const o=raDraw;raDraw=(t,dt)=>{o(t,dt);if(RS)for(const id in RS.act){const a=RS.act[id];if(a.acQ&&a.e){const q=a.acQ;a.acQ=null;for(const s of q)acDir(s,a)}}}}

/* ================= the handle ================= */
const ACT={
  clips:Object.keys(ACL),
  rig(a){if(typeof a==='string')a=RS&&RS.act[a];if(!a)return null;if(a instanceof Rig)return a;const m=a.m||a.e&&a.e.m;return m&&m.userData.rig||null},
  st(a){const r=ACT.rig(a);return r?r.ac||akInit(r):null},
  do(a,clip,ms,o={}){const r=ACT.rig(a);if(!r)return null;const A=r.ac||akInit(r),q={ac:1,...o};if(o.to!=null){let b=o.to;if(typeof b==='string')b=RS&&RS.act[b];if(b){const x=Array.isArray(b)?b[0]:b.x??b.g.position.x,z=Array.isArray(b)?b[1]:b.z??b.g.position.z;q.dy=clamp(akW(Math.atan2(x-A.px,z-A.pz)-A.yaw),-1.4,1.4)*.8;if(q.flip==null)q.flip=q.dy>.25?1:0;A.lk={x,z};A.lkT=(A.t||0)+(ms||1200)/1000}}
    if(o.beat){A.pre={t:(A.t||r.t)+o.beat/1000,n:clip,ms,o:{...q,beat:0}};A.still=1;A.fx=['half','flat'];A.fxT=A.pre.t;return r}r.play(clip,ms||ACL[clip]&&ACL[clip].ms||900,q);return r},
  up(a){const r=ACT.rig(a);if(r&&r.clip)r.clip.keep=0,r.clip.d=Math.min(r.clip.d,Math.max(.1,r.t-r.clip.s)*1.05);return r},
  tone(a,n){const A=ACT.st(a);if(A){A.toned=1;akTone(A,n)}return A},mood(n){AK.mood=n||null},stance(a,n){const A=ACT.st(a);if(A)A.st=n||null},
  face(a,f,ms){const A=ACT.st(a);if(A){A.own=f?f.split('/'):null;A.ownT=ms?A.t+ms/1000:1e9}},look(a,b,ms=1500){const A=ACT.st(a);if(!A)return;if(typeof b==='string')b=RS&&RS.act[b];const c=b&&(ACT.rig(b)||{}).ac||b;A.lk=c&&(c.px!=null||c.x!=null)?c:b&&b.g?{x:b.g.position.x,z:b.g.position.z}:null;A.lkT=A.t+ms/1000},
  react(a,k,delay=0){const r=ACT.rig(a);if(r)akReact(r,r.ac||akInit(r),k,delay/1000)},lie(a){const A=ACT.st(a);if(A){A.lie=A.t+1.1;A.lkS=A.side}},still(a,k=1){const A=ACT.st(a);if(A)A.still=k}
};
