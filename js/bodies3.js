/* Bodies, heads and hair for the third wave. models.js draws a vixen as a queen with f.vx set: same limbs, same walk, her own figure and her own clothes. */
/* what she wears: one of eight outfits, always the same one for the same look */
const vixDress=(f,C)=>{const K=[.13,.12,.17],W_=[.94,.91,.85],R_=[.56,.09,.17],N_=[.15,.22,.44],G_=[.95,.72,.25],T_=[.1,.42,.42],P_=[.36,.16,.5],D=[.24,.33,.52];return[[K,R_,G_],[W_,D,R_],[R_,K,W_],[N_,W_,G_],[K,K,C.acc],[T_,K,W_],[P_,K,G_],[W_,K,C.acc]][hashStr(f.head+f.tail+f.arms+Math.round(f.hue/20))%8]};
function vixenBody({B,part,E,f,C,w,h,L,F}){
  const Y=L||.5,naga=!L,hip=part('hips',[0,Y+.25*h,0],'hips'),ring=(...k)=>k.map(([y,a,b,z])=>{const q=big?1+.85*Math.max(0,1-((y+.02)/.2)**2):1;return[Y+y*h,a*w*q,b*w*(1+(q-1)*.8),(z||0)-(q-1)*.12]}),big=f.vx>1,gown=f.legs==='gown',bell=f.legs==='tendrils',[c1,c2,trim]=vixDress(f,C),cl='fabric',ink=mixc(C.ink,[.1,.09,.13],.6);
  if(naga){const N=36,pts=[];for(let i=0;i<=N;i++){const t=i/N,a=.9+t*9.6,R=.15+.31*t,q=Math.min(1,t*6);pts.push([Math.sin(a)*R*q*w,.17-.11*t+Math.max(0,t-.8)*.95+(1-q)*.06,Math.cos(a)*R*q*.95,.17*(1-t*.9)])}tube(B,pts,'body',t=>Math.floor(t*36)%5===0&&f.pat!=='galaxy'?mulc(C.accD,1.1):WHITE,{n:8});loft(hip,ring([-.42,.26,.25],[-.3,.205,.19],[-.1,.225,.19,-.012],[.03,.25,.198,-.024],[.12,.2,.16,-.016],[.2,.122,.108],[.28,.084,.08]),'body',WHITE,{seg:14,vr:[.42,.9]})}
  else loft(hip,ring([-.17,.04,.04,-.01],[-.11,.17,.14,-.012],[-.03,.252,.2,-.03],[.045,.255,.203,-.036],[.12,.202,.163,-.022],[.2,.122,.108,-.002],[.28,.084,.08]),'body',WHITE,{seg:14,vr:[.42,.08]});
  loft(B,ring([.21,.094,.086],[.28,.086,.08],[.35,.118,.099,.004],[.43,.155,.12,.004],[.5,.158,.108],[.565,.118,.084],[.62,.056,.054]),'body',WHITE,{seg:12,vr:[.08,.72]});
  /* the top: a proper one, high neck or halter, with a hem */
  const hi=['tie','vest','pauldron','sash'].includes(f.wear)||gown;
  for(const s of[-1,1])E(B,s*.07*w,Y+.428*h,.088*w,.104*w,.1*h,.1*w,cl,c1,{seg:12,ring:8});
  loft(B,ring([.275,.094,.088,.004],[.3,.104,.098,.008],[.345,.138,.128,.026],[.42,.172,.156,.036],[.485,.168,.14,.026],hi?[.56,.128,.096]:[.52,.156,.112,.002],hi?[.605,.068,.066]:[.535,.15,.104]),cl,(V,t)=>t<.1?trim:c1,{seg:14,ring:8});
  E(B,0,Y+.42*h,.12*w,.1*w,.088*h,.062*w,cl,mulc(c1,.9),{seg:9,ring:6});
  if(!hi)for(const s of[-1,1])tube(B,[[s*.1*w,Y+.5*h,.115*w,.02*w],[s*.095*w,Y+.565*h,.06*w,.018*w],[s*.085*w,Y+.58*h,-.03*w,.018*w],[s*.1*w,Y+.5*h,-.095*w,.018*w]],cl,trim,{n:5});
  tube(B,Array.from({length:11},(_,i)=>{const a=i/10*6.283;return[Math.sin(a)*.06*w,Y+.622*h,Math.cos(a)*.058*w,.014*w]}),cl,ink,{n:5});E(B,0,Y+.615*h,.068*w,.018,.02,.012,F,[1,.84,.36],{seg:6,ring:4});
  if(big){for(const s of[-1,1])E(hip,s*.225*w,Y+.0,-.27*w,.36*w,.33*h,.37*w,cl,c2,{seg:18,ring:12});tube(hip,Array.from({length:9},(_,i)=>{const a=(i/8-.5)*2.2;return[0,Y-.01+Math.sin(a)*.27*h,-.34*w-Math.cos(a)*.31*w,.012]}),cl,mulc(c2,.6),{n:4});}
  /* shorts and a belt, unless a skirt does that job */
  if(!gown&&!bell){loft(hip,naga?ring([-.12,.25,.215,-.012],[-.02,.262,.214,-.022],[.05,.262,.212,-.03],[.12,.21,.17,-.018],[.15,.182,.15,-.012]):ring([-.145,.15,.13,-.01],[-.105,.22,.184,-.018],[-.03,.272,.222,-.032],[.045,.276,.225,-.037],[.12,.228,.188,-.022],[.155,.196,.165,-.014]),cl,(V,t)=>t>.93?trim:c2,{seg:16,ring:10});}
  if(!gown){tube(hip,Array.from({length:15},(_,i)=>{const a=i/14*6.283,k=1-Math.abs(Math.cos(a))*.02;return[Math.sin(a)*.187*w*k,Y+.147*h-Math.max(0,Math.cos(a))*.012,-.014+Math.cos(a)*.156*w,.02*w]}),F,ink,{n:5});hip.box(-.036*w,Y+.112*h,.132*w,.036*w,Y+.17*h,.165*w,'plate',[1,.83,.36],{back:1})}
  if(bell){loft(hip,[[Y-.15,.44*w,.41*w],[Y-.08,.42*w,.39*w],[Y+.02,.33*w,.3*w],[Y+.1*h,.235*w,.2*w],[Y+.17*h,.15*w,.13*w]],'fur',(V,t)=>{const k=Math.cos(V.u[0]*6.283*8);return t<.14?C.pale:t<.27?C.acc:k>.75?mixc(C.main,C.pale,.55):C.main},{seg:32,ring:8,hem:a=>Math.cos(a*8)*.026});loft(hip,[[Y-.24,.28*w,.27*w],[Y-.1,.33*w,.31*w],[Y+.02,.28*w,.26*w]],F,C.accD,{seg:24,ring:4,hem:a=>-Math.cos(a*6)*.045})}
  if(f.wear==='vest'){loft(B,ring([.2,.128,.118,-.012],[.3,.124,.114,-.004],[.38,.165,.15,.0],[.45,.182,.162,.0],[.53,.176,.134,-.004],[.585,.14,.108,-.004]),cl,(V,t)=>Math.abs(V.u[0]-.5)<.17||t<.08?trim:ink,{seg:16,ring:10,a0:.95,a1:6.283-.95});for(const s of[-1,1])petal(B,s*.04*w,.02,s*1.0,[[.06*w,Y+.58*h,.03],[.13*w,Y+.63*h,.05],[.17*w,Y+.57*h,0]],cl,trim)}
  if(f.wear==='tie'||f.wear==='sash')tube(B,[[-.12*w,Y+.55*h,.07*w,.026*w],[-.03*w,Y+.45*h,.205*w,.028*w],[.07*w,Y+.34*h,.17*w,.026*w],[.11*w,Y+.24*h,.06*w,.022*w]],cl,trim,{n:6});
  const y=Y+.5*h;
  return{legs:bell?[[-.15*w,.08],[.15*w,.08],[.17*w,-.05],[-.17*w,-.05],[-.06*w,-.17],[.06*w,-.17],[0,.15]]:big?[[-.24*w,-.05],[.24*w,-.05]]:[[-.132*w,-.008],[.132*w,-.008]],th:bell?.62:1.12,arm:[.155*w,y+.02,0,1.08,.92],neck:[0,Y+.62*h,0],nr:.056,head:[0,Y+.62*h+.265,.03],hr:.212,tail:big?[0,Y+.16*h,-.5*w]:[0,Y+.04,-.17],ts:big?1.35:1.25,back:{y:y-.06,z:-.1,l:.34,up:1,x:.1},chest:[0,y-.05,.19*w],waist:[0,Y+.265*h,.1*w,.092*w],hips:big?[Y,.56*w,.4*w]:[Y,.255*w,.2*w],upright:1};
}
Object.assign(BEAST.torso,{
  /* rises in the tin. One soft rectangle, four stubs, a face at the front */
  loaf(X){const{B,C,E,w,h,L,F}=X,y=L+.24*h,K=[[-.44,.13],[-.41,.22],[-.3,.27],[-.1,.285],[.12,.285],[.3,.265],[.4,.2],[.43,.1]];
    B.style('body',{});const S=14,sq=a=>{const c=Math.cos(a),s=Math.sin(a),p=.62;return[Math.sign(s)*Math.pow(Math.abs(s),p),Math.sign(c)*Math.pow(Math.abs(c),p)]},P=(i,j)=>{const a=i/S*6.283,[u,v]=sq(a),[z,r]=K[j];return{p:[u*r*w*1.05,y+v*r*h*(v>0?1:.82),z],n:[u,v*.9,(j<2?-1:j>5?1:0)*.9],u:[(1-Math.cos(a))/2*.5+(u>0?.25:.25),(j/7)]}};
    for(let j=0;j<7;j++)for(let i=0;i<S;i++){const a=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)];for(const k of[0,2,1,0,3,2])B.v(a[k].p,a[k].n,B.map('body',i/S,.08+Math.abs(Math.cos(i/S*3.1416))*.8),WHITE)}
    E(B,0,y,-.4,.17*w,.17*h,.09,'body',WHITE,{seg:10,ring:5});E(B,0,y-.02,.36,.2*w,.2*h,.12,F,C.pale,{seg:10,ring:5});
    if(X.f.fluff==='none')for(let i=0;i<3;i++)B.limb([-.14*w,y+.27*h,-.22+i*.17],[.14*w,y+.27*h,-.16+i*.17],.03,.03,F,C.lite,{n:6});
    return{legs:[[-.18*w,.26],[.18*w,-.28],[.18*w,.26],[-.18*w,-.28]],th:.66,lt:.04,arm:[.24*w,y,.2,.6],neck:[0,y+.1,.34],nr:.14,head:[0,y+.3*h,.44],hr:.27,tail:[0,y+.08,-.46],ts:.85,back:{y:y+.27*h,z:-.08,l:.6,x:.2*w},chest:[0,y-.02,.44],waist:[0,y,.26*w,.24*h]}},
  /* stands on two pillars and leans on its own tail */
  kaiju(X){const{B,C,E,w,h,L,F}=X,y=L;
    loft(B,[[y-.06,.12*w,.13*w,-.02],[y+.04*h,.33*w,.3*w,-.04],[y+.2*h,.37*w,.33*w,-.03],[y+.38*h,.335*w,.29*w,.0],[y+.56*h,.29*w,.23*w,.03],[y+.7*h,.21*w,.18*w,.06],[y+.8*h,.13*w,.13*w,.09]],'body',WHITE,{seg:16,vr:[.02,1]});
    for(let i=0;i<6;i++){const t=i/5,yy=y+(.08+t*.5)*h,z=(.29-.02*t-Math.abs(t-.35)*.05)*w+(t>.6?.02:0),q=(.2-.07*t)*w;B.limb([-q,yy,z-.05],[0,yy-.012,z+.012],.045*h,.05*h,F,i%2?C.pale:mulc(C.pale,.86),{n:6});B.limb([0,yy-.012,z+.012],[q,yy,z-.05],.05*h,.045*h,F,i%2?C.pale:mulc(C.pale,.86),{n:6})}
    for(const s of[-1,1])E(B,s*.25*w,y+.6*h,.02,.13*w,.12*h,.13*w,F,C.lite,{seg:9,ring:6,flat:1});
    for(let i=0;i<5;i++){const t=i/4,yy=y+(.74-t*.62)*h,z=-(.1+Math.sin(t*2.6)*.23)*w;B.limb([0,yy,z],[0,yy+.13*h,z-.17*(1.2-Math.abs(t-.4))],.065,0,F,i%2?C.accD:C.acc,{n:4,flatten:.5})}
    return{legs:[[-.2*w,.02],[.2*w,.02]],th:1.75,lt:.1,arm:[.27*w,y+.58*h,.08,.92,1.35],neck:[0,y+.74*h,.08],nr:.16,head:[0,y+.98*h,.17],hr:.235,tail:[0,y+.06,-.26],ts:1.5,back:{y:y+.56*h,z:-.24,l:.5,up:1,x:.2*w},chest:[0,y+.5*h,.25*w],waist:[0,y+.12*h,.36*w,.32*w],upright:1}}
});
{const L3={loaf:.1,kaiju:.34},N3={vixen:.86,loaf:1.05,kaiju:.8},G3={vixen:'sway',loaf:'hop',kaiju:'plod'};
Object.assign(BEAST.L,L3);Object.assign(BEAST.norm,N3);Object.assign(NORM,N3);Object.assign(BEAST.gait,{loaf:'hop',kaiju:'plod'});Object.assign(GAIT,G3);
Object.assign(STRIKES,{vixen:['cross','kick','uppercut','spin','jab','tailwhip'],loaf:['slam','headbutt','pounce'],kaiju:['slam','tailwhip','bite','overhead']});Object.assign(V_SIZE_NEW,{vixen:1.18,loaf:.8,kaiju:1.9});
Object.assign(T_BODY,{vixen:['cat','wolf'],loaf:['cat','mouse'],kaiju:['beast','lion','elephant']});Object.assign(T_HEAD,{vulpine:['dog','cat'],bear:['lion','cow']})}
BEAST.jaws.push('vulpine','bear');MUZZLE.push('vulpine','bear');Object.assign(BEAST.headS,{vulpine:[1.05,.9,.94],bear:[1.1,.98,.98]});
Object.assign(BEAST.head,{
  /* a diamond: wide points at the cheeks, a small neat nose */
  vulpine(X){const{H,J,Q,C,k,F,mz,nose,f}=X;H.limb(Q(0,-.055,.16),Q(0,-.085,.35),.095*k,.036*k,F,mz,{n:8,cap:1});J.limb(Q(0,-.115,.14),Q(0,-.13,.28),.058*k,.026*k,F,mulc(mz,.82),{n:6,cap:1});X.H.ellipsoid(...Q(0,-.068,.36),.026*k,.021*k,.022*k,F,nose,{seg:6,ring:4});
    for(const s of[-1,1]){H.limb(Q(s*.13,-.04,.1),Q(s*.4,-.13,-.02),.095*k,0,F,C.pale,{n:5,flatten:1.3});H.limb(Q(s*.12,-.1,.1),Q(s*.29,-.24,.02),.07*k,0,F,mz,{n:5});H.limb(Q(s*.17,.03,.04),Q(s*.36,-.03,-.06),.07*k,0,F,C.main,{n:5});if(['fang','grin'].includes(f.mouth))H.limb(Q(s*.026,-.1,.29),Q(s*.026,-.145,.3),.011*k,0,F,WHITE,{n:3})}},
  bear(X){const{H,J,Q,C,k,F,mz,nose,f}=X;H.ellipsoid(...Q(0,-.085,.25),.125*k,.095*k,.12*k,F,mz,{seg:10,ring:6});H.ellipsoid(...Q(0,-.045,.365),.05*k,.036*k,.03*k,F,nose,{seg:7,ring:5});J.ellipsoid(...Q(0,-.165,.21),.085*k,.04*k,.09*k,F,mulc(mz,.84),{seg:8,ring:5});if(['fang','open','grin'].includes(f.mouth))for(const s of[-1,1])H.limb(Q(s*.05,-.14,.32),Q(s*.05,-.21,.325),.018*k,0,F,WHITE,{n:4})}
});
BEAST.tail.brush=X=>{const{g,V,R,C,F}=X,P=[[0,-.02,-.05,.05],[0,-.02,.14,.085],[0,.07,.34,.15],[0,.26,.5,.19],[0,.5,.54,.17],[0,.7,.47,.1],[0,.86,.36,.004]].map(p=>[...V(p[0],p[1],p[2]),R(p[3])]);tube(g,P,F,t=>t>.66?C.pale:t>.55?mixc(C.main,C.pale,.5):C.main,{n:10});for(let i=0;i<9;i++){const a=i/9*6.283,s=Math.sin(a),c=Math.cos(a);g.limb(V(s*.12,.42,.52+c*.1),V(s*.24,.62,.52+c*.2),R(.055),0,F,i%2?C.main:C.pale,{n:4})}};
/* hair is always in two tones, so the big shapes read as locks */
Object.assign(BEAST.fluff,{
  bouffant(X){const{H,B,mg,hx,hy,hz,rz,C,F}=X,g=mg?B:H,r=mg?X.r*.8:X.r,y0=hy+(mg?X.ry*.25:0),z0=hz-(mg?rz*.5:r*.62),hi=mixc(C.acc,WHITE,.28);
    for(const s of[-1,1]){const p=(a,b,c,q)=>[hx+s*a*r,y0+b*r,z0+c*r,q*r];
      tube(g,[p(.06,.4,.2,.5),p(.36,.98,.06,.78),p(.92,1.34,-.06,.92),p(1.5,1.28,-.1,.76),p(1.9,.86,-.06,.52),p(1.96,.34,.02,.3),p(1.72,.06,.1,.15),p(1.5,.16,.14,.02)],F,(t,i)=>i===2||i===5?C.accD:C.acc,{n:11});
      tube(g,[p(.3,.9,.74,.1),p(.7,1.36,.84,.16),p(1.2,1.6,.72,.17),p(1.74,1.4,.56,.13),p(2.14,.9,.42,.08),p(2.2,.5,.34,.01)],F,hi,{n:6});
      tube(g,[p(.7,.7,-.2,.4),p(1.02,.2,-.3,.38),p(1.0,-.4,-.32,.28),p(1.24,-.86,-.24,.12),p(1.42,-.8,-.16,.01)],F,C.accD,{n:8});
      tube(g,[p(.08,.98,.98,.13),p(.36,.84,1.4,.16),p(.68,.5,1.44,.11),p(.86,.16,1.3,.01)],F,s<0?C.acc:hi,{n:6})}},
  twintails(X){const{H,B,mg,hx,hy,hz,rz,C,F}=X,g=mg?B:H,r=mg?X.r*.8:X.r,y0=hy,z0=hz-(mg?rz*.3:r*.2),hi=mixc(C.acc,WHITE,.28);
    for(const s of[-1,1]){const p=(a,b,c,q)=>[hx+s*a*r,y0+b*r,z0+c*r,q*r];tube(g,[p(.1,.86,.5,.24),p(.6,.72,.1,.3),p(1.0,.62,-.2,.2)],F,C.acc,{n:7});g.ellipsoid(...p(1.04,.64,-.2,0).slice(0,3),.17*r,.17*r,.17*r,'fabric',C.cloth,{seg:8,ring:5});
      tube(g,[p(1.06,.64,-.2,.2),p(1.5,.6,-.3,.36),p(1.8,.0,-.34,.38),p(1.72,-.8,-.34,.3),p(1.9,-1.5,-.3,.17),p(2.16,-1.8,-.24,.01)],F,(t,i)=>i%3===0?C.accD:C.acc,{n:9});tube(g,[p(.04,.94,.72,.12),p(.3,.72,1.14,.15),p(.62,.36,1.18,.01)],F,hi,{n:6})}},
  waves(X){const{H,B,mg,hx,hy,hz,rz,C,F}=X,g=mg?B:H,r=mg?X.r*.8:X.r,y0=hy,z0=hz-(mg?rz*.3:0),hi=mixc(C.acc,WHITE,.28);
    for(const[a,l,c]of[[-1.25,1.9,0],[-.62,2.5,1],[0,2.7,0],[.62,2.5,1],[1.25,1.9,0]]){const S=Math.sin(a),K=Math.cos(a),q=(k,y,z,w,o=0)=>[hx+(S*k+o*K)*r,y0+y*r,z0-(K*z+.12)*r,w*r];tube(g,[q(.2,.92,.05,.24),q(.94,.62,.72,.36),q(1.14,-.1,1.02,.36),q(1.02,-l*.38,1.0,.32,.16),q(1.24,-l*.66,1.12,.28,-.14),q(1.1,-l*.88,1.0,.16,.12),q(1.3,-l,1.1,.01)],F,c?C.accD:C.acc,{n:8})}
    for(const s of[-1,1]){const p=(a,b,c,w)=>[hx+s*a*r,y0+b*r,z0+c*r,w*r];tube(g,[p(.02,.98,.4,.16),p(.4,.86,.84,.2),p(.86,.4,.78,.16),p(1.02,-.2,.6,.13),p(.94,-.8,.6,.01)],F,s<0?C.acc:hi,{n:7})}}
});
Object.assign(BEAST.eye,{
  /* heavy lids, a slit, and lashes that go out sideways */
  vamp(x,y,s,side,p){const{disc,rect,C,W,K}=p,o=side||1,mad=p.mode==='angry',lid=mixc(C.accD,K,.35);disc(x,y+1,s*1.16,s*.94,K);disc(x,y+1.4,s*1.16-1.5,s*.94-1.5,W);disc(x-o*.6,y+1.4,s*.62,s*.8,mulc(C.iris,.75));disc(x-o*.6,y+2.4,s*.5,s*.54,mixc(C.iris,W,.25));disc(x-o*.6,y+1.4,s*.17,s*.62,K);disc(x-s*.3,y-s*.02,s*.17,s*.17,W);
    for(let i=-s-3;i<=s+3;i++){const t=y-s*(mad?.02:.18)-i*o*(mad?.34:.2);rect(x+i,y-s*1.3,1.2,Math.max(0,t-y+s*1.3),lid);rect(x+i,t-.6,1.2,2.4,K)}for(let j=0;j<3;j++)for(let i=0;i<6;i++)rect(x+o*(s*.9+i),y-s*.36+j*2.8-i*.95,1.6,1.6,K);rect(x-s*1.2,y-s*1.5,s*2.4,s*.34,null)},
  shiny(x,y,s,side,p){const{disc,C,W,K,rect}=p;disc(x,y,s*1.02,s*1.18,K);disc(x,y+s*.36,s*.8,s*.68,mulc(C.iris,.8));disc(x,y+s*.6,s*.6,s*.38,mixc(C.iris,W,.45));disc(x,y+1,s*.44,s*.58,K);disc(x-s*.34,y-s*.42,s*.36,s*.38,W);disc(x+s*.36,y+s*.3,s*.18,s*.18,W);disc(x+s*.02,y+s*.72,s*.12,s*.1,W);if(p.mode==='angry')for(let i=-s-1;i<=s+1;i++)rect(x+i,y-s*1.05-i*(side||1)*.4,1.3,3,K)}
});
