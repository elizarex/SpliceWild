/* Low-poly models: monsters built from their genes, people, buildings, scenery */
const TONE={vivid:[78,56],deep:[58,38],earth:[38,52],pale:[60,77],steel:[16,60],neon:[100,60]};
const PI=Math.PI;

/* ---------- monster skin: body coat, face, blinking face, plain fur, head coat, plating (64px each) ---------- */
function monColors(f){const[s,l]=TONE[f.tone],H=f.hue,H2=f.hue2;return{main:rgb(H,s,l),far:rgb(H,s,l-13),lite:rgb(H,s*.9,Math.min(90,l+10)),pale:rgb(H+8,s*.65,Math.min(93,l+28)),acc:rgb(H2,Math.max(50,s),clamp(l+4,46,68)),accD:rgb(H2,Math.max(40,s),clamp(l-12,28,52)),ink:rgb(H,48,11),iris:rgb(H2,78,46),cloth:rgb(H2+150,62,48),cloth2:rgb(H2+150,62,34)}}
const MUZZLE=['canine','feline','dragon','deer','rodent','avian','insect','maw'];
function skin(f){
  const C=monColors(f),r=makeRng(hashStr(f.torso+f.pat+Math.round(f.hue2))),n=noise2('fur'),spots=Array.from({length:15},()=>[r()*64,r()*56,3+r()*5]),stars=new Set(Array.from({length:70},()=>r.int(0,63)*64+r.int(0,63)));
  const plate=(x,y)=>f.met&&((y%16)===0||(x%21)===0)?.72:f.met&&(y%16)===2&&(x%21)===2?1.3:1;
  const coat=head=>(x,y)=>{
    let c=C.main;const fx=(x-32)/32,fy=y/64,belly=Math.hypot(fx/.4,(fy-.66)/.42)<1;
    if(f.pat==='spots'){if(spots.some(([a,b,q])=>Math.hypot(Math.min(Math.abs(x-a),64-Math.abs(x-a)),y-b)<q))c=C.acc}
    else if(f.pat==='stripes'){if((head?fy<.5:fy<.8)&&((x+Math.sin(y*.35)*2.5+64)%16)<4.4+(.6-fy)*3&&(!head||Math.abs(fx)>.2||fy<.2)&&!(Math.abs(fx)<.24&&!head))c=C.accD}
    else if(f.pat==='mask'){if(head?Math.hypot(fx/.5,(fy-.48)/.22)<1:belly)c=head?C.acc:C.pale}
    else if(f.pat==='patch'){const e=32+Math.sin(y*.42)*3;if(x<e)c=C.acc;if(Math.abs(x-e)<1.2&&(y>>1)%3||(x<1.2||x>62.8))c=C.ink}
    else if(f.pat==='galaxy'){const g=(Math.sin(x*.12+y*.07)+Math.sin(y*.13-x*.05))*.25+.5;c=mixc(rgb(f.hue2+60,75,15),rgb(f.hue2-40,85,38),g);if(stars.has(y*64+x))return(x+y)%3?[1,1,1]:[1,.9,.45]}
    else if(f.pat==='socks'&&head&&fy<.22)c=C.acc;
    if((f.pat==='belly'||f.pat==='socks')&&(head?fy>.6&&Math.abs(fx)<.5:belly))c=C.pale;
    return mulc(c,(.91+n(x>>1,y>>1)*.12+((x*7+y*3)%5===0&&!f.met?-.035:0))*plate(x,y));
  };
  const faces=Object.keys(FACE).map(k=>[FACE[k],paintFace(f,C,k)]),body=coat(false),hd=coat(true);
  return texture(256,192,(d,W)=>{for(let y=0;y<64;y++)for(let x=0;x<64;x++){put(d,W,x,y,body(x,y));for(const[[cx,cy],p]of faces){const q=p[y*64+x];q?put(d,W,cx*64+x,cy*64+y,q):put(d,W,cx*64+x,cy*64+y,C.main,0)}put(d,W,x,64+y,mulc(WHITE,.9+n(x>>1,y>>1)*.13+((x*5+y*3)%7===0?-.04:0)));put(d,W,64+x,64+y,hd(x,y));put(d,W,128+x,64+y,mulc(WHITE,(y%16)<1||(x%16)<1?.66:(y%16)===3&&(x%16)===3?1.25:.9+(x%16)/16*.16))}});
}
/* where each expression sits on the skin sheet, in panels */
const FACE={normal:[1,0],shut:[2,0],hurt:[3,0],happy:[3,1],angry:[0,2],shock:[1,2],dizzy:[2,2]};
const SKIN={body:[0,0],face:[64,0],fur:[0,64],head:[64,64],plate:[128,64]};
const skinUv=(cell,u,v)=>{const c=SKIN[cell]||SKIN.fur;return[(c[0]+.5+clamp01(u)*63)/256,(c[1]+.5+clamp01(v)*63)/192]};
function paintFace(f,C,mode){
  const shut=mode==='shut';
  const p=new Array(4096).fill(null),disc=(x,y,a,b,c)=>{for(let j=Math.max(0,Math.floor(y-b));j<=Math.min(63,y+b);j++)for(let i=Math.max(0,Math.floor(x-a));i<=Math.min(63,x+a);i++)if(((i-x)/a)**2+((j-y)/b)**2<=1)p[j*64+i]=c},rect=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<64&&j<64)p[(j|0)*64+(i|0)]=c},W=[1,1,1],K=C.ink,muz=MUZZLE.includes(f.head);
  if(f.head==='robot'){rect(5,12,54,24,[.05,.08,.14]);rect(5,12,54,1,[.5,.6,.7]);const g=mixc(C.iris,W,.35);
    if(['happy','hurt','dizzy','shock'].includes(mode)){const G=(x,s)=>{for(let i=-6;i<=6;i++){if(mode==='happy')rect(x+i,20+Math.abs(i),1,4,g);if(mode==='hurt')rect(x+i,24+Math.round((s<0?i-6:-i-6)*.5)*1,1,3,g),rect(x+i,24-Math.round((s<0?i-6:-i-6)*.5),1,3,g);if(mode==='dizzy')rect(x+i,24+i,2,3,g),rect(x+i,24-i,2,3,g)}if(mode==='shock'){disc(x,24,8,9,g);disc(x,24,5.5,6.5,[.05,.08,.14]);rect(x-1,23,3,3,g)}};if(f.eye==='cyclops')G(32,-1);else{G(19,-1);G(45,1)}for(let i=0;i<7;i++)rect(19+i*4,mode==='happy'?46-Math.abs(i-3):44,2,7,K);return p}
    const e=(x,s)=>{if(shut){rect(x-6,24,12,2,g);return}if(f.eye==='fierce'||mode==='angry')for(let i=0;i<12;i++)rect(x-6+i,18+Math.round((s<0?i:11-i)*.4),1,8,g);else if(f.eye==='sleepy')rect(x-6,24,12,5,g);else if(f.eye==='dot')rect(x-2,21,5,5,g);else if(f.eye==='star'){rect(x-1,17,3,14,[1,.9,.36]);rect(x-6,22,13,3,[1,.9,.36])}else{rect(x-6,17,12,13,g);rect(x-3,20,6,7,[.05,.08,.14]);rect(x-5,18,3,3,W)}};
    if(f.eye==='cyclops'){if(shut)rect(20,24,24,2,g);else{disc(32,24,9,9,g);disc(32,24,4,4,[.05,.08,.14]);rect(27,18,3,3,W)}}else{e(19,-1);e(45,1);if(f.eye==='tri'&&!shut)rect(29,14,6,6,g)}
    for(let i=0;i<7;i++)rect(19+i*4,44,2,7,K);return p}
  const eye=(x,y,s,side)=>{
    if(shut){for(let i=-s;i<=s;i++)rect(Math.round(x+i),Math.round(y+(1-(i/s)**2)*3),1,2,K);return}
    if(mode==='happy'){for(let i=-s;i<=s;i++)rect(Math.round(x+i),Math.round(y+2-(1-(i/s)**2)*s*.95),1,4,K);return}
    if(mode==='hurt'){for(let i=0;i<=s*1.3;i++){const X=x-side*(-s*.65+i)*-1,q=i*.62;const px=side<=0?x-s*.7+i:x+s*.7-i;const h=(s*1.3-i)*.62;rect(Math.round(px),Math.round(y-h),2,3,K);rect(Math.round(px),Math.round(y+h),2,3,K)}return}
    if(mode==='dizzy'){for(let a=0;a<17;a+=.12){const r=a/17*s*1.05;rect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r),2,2,K)}return}
    if(mode==='shock'){disc(x,y-1,s*1.18,s*1.4,K);disc(x,y-1,s*1.18-1.8,s*1.4-1.8,W);disc(x-side,y,s*.3,s*.36,K);return}
    if(f.eye==='dot'){disc(x,y,s*.55,s*.7,K);disc(x-s*.18,y-s*.25,1.6,1.6,W);return}
    if(f.eye==='star'){disc(x,y,s*1.05,s*1.15,K);for(let j=-s;j<=s;j++)for(let i=-s;i<=s;i++){const r=Math.hypot(i,j)/s,a=Math.atan2(j,i);if(r<.36+.42*Math.max(0,Math.cos(a*5+PI/2)))rect(Math.round(x+i),Math.round(y+j),1,1,[1,.9,.36])}return}
    disc(x,y,s*.98,s*1.16,K);disc(x,y,s*.98-1.7,s*1.16-1.7,W);disc(x-side,y+1,s*.62,s*.82,C.iris);disc(x-side,y+2.5,s*.5,s*.55,mulc(C.iris,1.35));disc(x-side,y+1,s*.36,s*.54,K);disc(x-s*.25,y-s*.38,s*.24,s*.26,W);
    if(f.eye==='sleepy'&&mode!=='angry'){rect(Math.round(x-s-1),Math.round(y-s*1.3),Math.ceil(s*2+2),Math.round(s*1.15),null);for(let i=-s;i<=s;i++)rect(Math.round(x+i),Math.round(y-s*.16),1,2,K)}
    if(f.eye==='fierce'||mode==='angry')for(let i=-s-1;i<=s+1;i++){const t=Math.round(y-s*.55-i*side*.42);rect(Math.round(x+i),Math.round(y-s*1.4),1,Math.max(0,t-Math.round(y-s*1.4)),null);rect(Math.round(x+i),t-1,1,3,K)}
    else for(let i=-4;i<=4;i++)rect(Math.round(x+i+side*2),Math.round(y-s*1.5-(1-(i/4)**2)*1.5),1,2,mulc(C.far,.62));
  };
  const ex=muz?16.5:18,ey=muz?25:28;
  if(f.eye==='cyclops')eye(32,muz?20:26,muz?10:13,0);else{eye(32-ex+2,ey,8.4,-1);eye(32+ex-2,ey,8.4,1);if(f.eye==='tri')eye(32,9,5.6,0)}
  if(!muz&&f.eye!=='fierce'){disc(8,40,4.6,3,[1,.55,.6]);disc(56,40,4.6,3,[1,.55,.6])}
  if(muz)return p;
  if(mode==='happy'){disc(32,41,9,8.5,K);rect(20,30,25,11,null);disc(32,46,6,3,[1,.42,.5]);disc(8,38,5,3.4,[1,.5,.56]);disc(56,38,5,3.4,[1,.5,.56]);return p}
  if(mode==='shock'){disc(32,47,5,6.5,K);disc(32,49,3,3.4,[1,.42,.5]);return p}
  if(mode==='hurt'||mode==='dizzy'){for(let i=-9;i<=9;i++)rect(32+i,Math.round(45+Math.sin(i*1.05)*2.2),1,3,K);if(mode==='dizzy')disc(37,50,3.4,4,[1,.42,.5]);return p}
  if(mode==='angry'){rect(21,42,23,9,K);rect(23,44,19,5,W);for(const q of[27,32,37])rect(q,44,1,5,K);rect(23,46,19,1,K);return p}
  const my=f.eye==='cyclops'?47:44;const arc=(cx,w,d)=>{for(let i=-w;i<=w;i++)rect(Math.round(cx+i),Math.round(my+(1-(i/w)**2)*d),1,2,K)};
  if(f.head==='frog'){for(let i=-22;i<=22;i++)rect(32+i,Math.round(my+(1-(i/22)**2)*4),1,2,K);if(f.mouth==='fang')for(const q of[22,40])rect(q,my+4,3,4,W);if(f.mouth==='open')disc(32,my+7,5,4,[1,.42,.5]);return p}
  if(f.mouth==='smile')arc(32,7,4);if(f.mouth==='cat'){arc(28,4,3);arc(36,4,3)}
  if(f.mouth==='fang'){arc(32,8,3);for(const q of[26,37]){rect(q,my+2,3,3,W);rect(q+1,my+5,1,2,W)}}
  if(f.mouth==='open'){disc(32,my+3,7,6,K);rect(24,my-4,17,3,null);disc(32,my+6,4.5,2.6,[1,.42,.5])}
  if(f.mouth==='grin'){rect(22,my-1,21,8,K);rect(24,my+1,17,4,W);for(const q of[28,32,36])rect(q,my+1,1,4,K)}
  return p;
}

/* ---------- modular bodies: the torso sets the mounts, then legs, arms, head, tail and back plug into it ---------- */
const NORM={anthro:.84,biped:.98,quad:1,snake:.96,worm:1.02,blob:.98,bird:1,bug:1.04,floater:1,brute:.86};
function monParts(f){
  const C=monColors(f),mk=()=>{const g=new Geo();g.map=skinUv;return g},out={},F=f.met?'plate':'fur';
  const part=(k,pv,anim,i=0)=>{const g=mk();out[k]={g,pv,anim,i};g.at(-pv[0],-pv[1],-pv[2]);return g};
  const B=part('body',[0,0,0],'body'),w=f.bw,h=f.bh,P=f.torso,sock=['mask','patch','galaxy','socks'].includes(f.pat)?C.acc:C.main,claw=[.95,.92,.84];
  const L=f.legs==='none'?0:{anthro:.46,biped:.26,quad:.38,snake:.2,worm:.16,blob:.12,bird:.3,bug:.2,floater:.26,brute:.36}[P]*(f.legs==='hooves'||f.legs==='talons'?1.1:1);
  let hover=0,M;const E=(g,...a)=>g.ellipsoid(...a);
  if(P==='anthro'){
    E(B,0,L+.05,-.005,.165*w,.12,.14*w,'body',WHITE,{seg:10,ring:5,vr:[.6,1]});E(B,0,L+.2*h,0,.145*w,.15,.12*w,'body',WHITE,{seg:10,ring:5,vr:[.3,.8]});E(B,0,L+.38*h,.005,.205*w,.17*h,.155*w,'body',WHITE,{seg:10,ring:6,vr:[.05,.62]});
    const y=L+.38*h;M={legs:[[-.1*w,0],[.1*w,0]],th:.95,arm:[.19*w,y+.1,0,1],neck:[0,y+.13,.0],nr:.085,head:[0,y+.36,.04],hr:.245,tail:[0,L+.06,-.12],ts:1.1,back:{y:y+.02,z:-.14,l:.34,up:1,x:.12},chest:[0,y+.02,.15*w],waist:[0,L+.09,.17*w,.15*w],upright:1}}
  if(P==='biped'){
    E(B,0,L+.22,0,.25*w,.29*h,.22*w,'body',WHITE,{seg:10,ring:7});const y=L+.22;M={legs:[[-.12*w,0],[.12*w,0]],th:1,arm:[.21*w,y+.1,.02,.82],neck:[0,y+.2,0],nr:.12,head:[0,y+.5,.02],hr:.3,tail:[0,L+.08,-.18],ts:.9,back:{y:y+.08,z:-.19,l:.34,up:1,x:.14},chest:[0,y+.06,.2*w],waist:[0,L+.12,.25*w,.22*w],upright:1}}
  if(P==='quad'){
    const y=L+.12;E(B,0,y,-.3,.2*w,.2*h,.2,'body',WHITE,{seg:10,ring:6});E(B,0,y+.01,-.06,.19*w,.18*h,.27,'body',WHITE,{seg:10,ring:6});E(B,0,y+.04,.2,.225*w,.23*h,.21,'body',WHITE,{seg:10,ring:6});B.limb([0,y+.1,.28],[0,y+.34,.42],.15,.115,F,C.main,{n:8});
    M={legs:[[-.14*w,.26],[.14*w,-.32],[.14*w,.26],[-.14*w,-.32]],th:.82,arm:[.16*w,y+.2,.3,.72],neck:[0,y+.24,.34],nr:.13,head:[0,y+.47,.5],hr:.245,tail:[0,y+.1,-.47],ts:1,back:{y:y+.2*h,z:-.06,l:.62,x:.2*w},chest:[0,y+.1,.4],waist:[0,y,.2*w,.2*h]}}
  if(P==='snake'){
    for(let q=0;q<3;q++){const R=[.37,.28,.17][q]*w,y=L+[.1,.24,.36][q],r=[.115,.11,.1][q],N=11;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283;for(let j=0;j<6;j++){const s=j/6*6.283,t=(j+1)/6*6.283,p=(u,v)=>[Math.sin(u)*(R+Math.cos(v)*r),y+Math.sin(v)*r,Math.cos(u)*(R+Math.cos(v)*r)*.92],m=(u,v)=>[Math.sin(u)*Math.cos(v),Math.sin(v),Math.cos(u)*Math.cos(v)];B.quad(p(a,s),p(b,s),p(b,t),p(a,t),'body',(i+q)%4===0&&f.pat!=='galaxy'?[.86,.86,.86]:WHITE,{ns:[m(a,s),m(b,s),m(b,t),m(a,t)],uv:[i/N,.1+j*.1,(i+1)/N,.2+j*.1]})}}}
    const y=L+.42,pt=[[0,y-.08,-.02,.17],[0,y+.08,-.11,.16],[0,y+.24,-.09,.145],[0,y+.4,.02,.13]];for(let i=0;i<3;i++)B.limb(pt[i].slice(0,3),pt[i+1].slice(0,3),pt[i][3],pt[i+1][3],'body',WHITE,{n:9});for(let i=0;i<5;i++)B.quad([-.09,y-.02+i*.085,.13-Math.abs(2-i)*.0-(i<3?.06:.02)+i*.012],[.09,y-.02+i*.085,.13-(i<3?.06:.02)+i*.012],[.085,y+.05+i*.085,.12-(i<2?.07:.02)+i*.014],[-.085,y+.05+i*.085,.12-(i<2?.07:.02)+i*.014],'fur',i%2?C.pale:mulc(C.pale,.88),{n:[0,.2,1]});
    M={legs:[[-.24*w,.12],[.24*w,-.12],[.24*w,.12],[-.24*w,-.12]],th:.7,arm:[.13,y+.3,0,.8],neck:[0,y+.38,.02],nr:.13,head:[0,y+.54,.12],hr:.25,tail:[-.33*w,L+.12,-.2],ts:.8,back:{y:y+.12,z:-.24,l:.4,up:1,x:.12},chest:[0,y+.24,.1],waist:[0,y+.04,.17,.17]}}
  if(P==='worm'){
    const pt=[[-.98,.06,.05],[-.84,.085,.085],[-.66,.11,.11],[-.46,.13,.13],[-.25,.145,.145],[-.04,.17,.155],[.14,.27,.158],[.26,.42,.155],[.31,.58,.15]];
    pt.forEach(([z,y,r],i)=>{const g=part('seg'+i,[0,L+y,z],'seg',i);E(g,0,L+y,z,r*w*1.05,r*h*1.02,r*1.12,'body',i%2?WHITE:[.84,.84,.86],{seg:10,ring:6});if(i>0&&f.pat!=='galaxy')g.limb([0,L+y,z-.02],[0,L+y+(i>5?.02:0),z+.03],r*1.07*w,r*1.07*w,F,i%2?C.acc:C.main,{n:10});if(f.fluff!=='none'&&i%2)for(const s of[-1,1])g.limb([s*r*.8,L+y+r*.4,z],[s*r*1.7,L+y+r*1.1,z-.04],.02,0,F,C.acc,{n:3})});
    M={legs:[[-.13,.0],[.13,-.3],[.13,.0],[-.13,-.3]],th:.6,arm:[.14,L+.42,.28,.7],neck:[0,L+.62,.32],nr:.14,head:[0,L+.76,.36],hr:.235,tail:[0,L+.06,-1.02],ts:.62,back:{y:L+.3,z:-.18,l:.6,x:.13},chest:[0,L+.5,.42],waist:[0,L+.3,.16,.16]}}
  if(P==='blob'){
    E(B,0,L+.38*h,0,.47*w,.44*h,.43*w,'body',WHITE,{seg:12,ring:8,lo:-1.0});B.limb([0,L+.01,0],[0,L+.09,0],.42*w,.46*w,'fur',C.far,{n:12});if(L===0)for(let i=0;i<9;i++){const a=i/9*6.283;E(B,Math.sin(a)*.4*w,.035,Math.cos(a)*.37*w,.13,.045,.12,'fur',C.main,{seg:6,ring:3})}
    M={legs:[[-.2,.08],[.2,.08]],th:.95,arm:[.4*w,L+.4,.1,.85],head:[0,L+.42*h,0],hr:.4,merged:[.47*w,.44*h,.43*w],tail:[0,L+.2,-.38*w],ts:.95,back:{y:L+.76*h,z:-.08,l:.5,x:.34*w},chest:[0,L+.14,.42*w],waist:[0,L+.2,.45*w,.42*w]}}
  if(P==='bird'){
    E(B,0,L+.2,-.03,.25*w,.27*h,.31,'body',WHITE,{seg:10,ring:7,rot:.45});E(B,0,L+.22,.12,.19*w,.2*h,.17,'body',WHITE,{seg:9,ring:5,vr:[.4,1]});M={legs:[[-.1,0],[.1,0]],th:.62,arm:[.22*w,L+.32,.0,1],neck:[0,L+.38,.12],nr:.12,head:[0,L+.62,.16],hr:.245,tail:[0,L+.16,-.32],ts:1,back:{y:L+.42,z:-.12,l:.3,x:.24*w,wingY:L+.3},chest:[0,L+.3,.27],waist:[0,L+.12,.22*w,.24],fold:1};for(let i=-2;i<=2;i++)B.fan([[i*.03,L+.16,-.26],[i*.085-.045,L+.1,-.62],[i*.09+.045,L+.1,-.62]],F,i%2?C.acc:C.main,{n:[0,1,.1]})}
  if(P==='bug'){
    for(const[z,r,y]of[[-.46,.17,.12],[-.24,.21,.14],[.02,.22,.15],[.24,.18,.15]]){E(B,0,L+y,z,r*w,r*h,r*1.0,'body',WHITE,{seg:10,ring:6});E(B,0,L+y+.02,z-.01,r*w*1.08,r*h*1.06,r*1.0,F,z===.02?C.accD:C.acc,{seg:9,ring:3,lo:.55})}
    M={legs:[[-.13,.2],[.13,0],[-.13,-.22],[.13,.2],[-.13,0],[.13,-.22]],th:.8,arm:[.15,L+.18,.32,.8],neck:[0,L+.2,.32],nr:.12,head:[0,L+.32,.48],hr:.235,tail:[0,L+.16,-.62],ts:.9,back:{y:L+.34,z:-.12,l:.6,x:.17},chest:[0,L+.16,.42],waist:[0,L+.14,.2,.2]}}
  if(P==='floater'){
    hover=f.legs==='none'?.34:.06;E(B,0,L+.26,0,.38*w,.38*h,.36*w,'body',WHITE,{seg:12,ring:8,lo:-.45});B.limb([0,L+.06,0],[0,L+.12,0],.3*w,.37*w,F,C.accD,{n:12});const g=part('fringe',[0,L+.1,0],'tent');for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.sin(a)*.27*w,z=Math.cos(a)*.25*w,q=i%2?.12:.2;g.limb([x,L+.12,z],[x*1.08,L-.04,z*1.08],.05,.035,F,i%2?C.acc:C.accD,{n:5});g.limb([x*1.08,L-.03,z*1.08],[x*.92,L-.06-q,z*.92],.035,0,F,i%2?C.acc:C.accD,{n:4})}
    M={legs:[[-.14,0],[.14,0]],th:.6,arm:[.33*w,L+.26,.06,.85],head:[0,L+.28,0],hr:.35,merged:[.38*w,.38*h,.36*w],tail:[0,L+.16,-.3],ts:.8,back:{y:L+.6*h,z:-.05,l:.4,x:.3*w},chest:[0,L+.08,.34*w],waist:[0,L+.1,.38*w,.36*w]}}
  if(P==='brute'){
    E(B,0,L+.12,0,.26*w,.18,.2,'body',WHITE,{seg:9,ring:5,vr:[.5,1]});E(B,0,L+.4*h,-.02,.42*w,.3*h,.28,'body',WHITE,{seg:10,ring:6,vr:[0,.75]});for(const s of[-1,1])E(B,s*.34*w,L+.52*h,-.02,.17,.16,.17,F,C.lite,{seg:8,ring:5,flat:1});
    const y=L+.5*h;M={legs:[[-.17*w,0],[.17*w,0]],th:1.65,arm:[.4*w,y,.0,1.35,1.7],neck:[0,y+.1,.08],nr:.14,head:[0,y+.27,.16],hr:.215,tail:[0,L+.12,-.18],ts:1,back:{y:y+.12,z:-.2,l:.5,x:.3,up:1},chest:[0,y-.04,.25],waist:[0,L+.12,.27*w,.21],upright:1}}

  /* ---------- legs ---------- */
  if(L)M.legs.forEach(([x,z],i)=>{
    const s=Math.sign(x)||1,q=M.th,four=M.legs.length>2,front=four&&z>.05,k=(i%2===0)?'legA':'legB',nm='leg'+i,top=P==='anthro'||P==='biped'||P==='brute'?.07:P==='quad'?.06:.02,g=part(nm,[x,L+top,z],k),H=[x,L+top,z];
    if(f.legs==='paws'){
      if(four&&front){g.limb(H,[x*1.05,L*.5,z+.01],.09*q,.062*q,F,C.main,{n:7});g.limb([x*1.05,L*.52,z+.01],[x*1.05,.06,z],.06*q,.052*q,F,C.main,{n:7,col2:sock})}
      else{const kx=x*1.12,ly=L*.52;g.limb(H,[kx,ly,z+.09*q],.115*q,.075*q,F,C.main,{n:7});g.limb([kx,ly+.01,z+.09*q],[kx,L*.24+.02,z-.07*q],.072*q,.046*q,F,C.main,{n:7});g.limb([kx,L*.25+.02,z-.07*q],[kx,.05,z+.02],.047*q,.05*q,F,sock,{n:6})}
      const fx=four&&front?x*1.05:x*1.12;E(g,fx,.05,z+.07*q,.075*q,.05,.12*q,F,sock,{seg:8,ring:4});for(const t of[-1,0,1]){E(g,fx+t*.042*q,.035,z+.17*q,.026*q,.033,.035*q,F,sock,{seg:5,ring:3});g.limb([fx+t*.042*q,.035,z+.19*q],[fx+t*.045*q,.015,z+.245*q],.013,0,F,claw,{n:3})}
    }
    if(f.legs==='hooves'){const kx=x*1.08,b=four&&front?0:.07;g.limb(H,[kx,L*.55,z+b],.1*q,.055*q,F,C.main,{n:7});g.limb([kx,L*.56,z+b],[kx,.1,z-b*.4],.05*q,.036*q,F,C.main,{n:6,col2:sock});for(let t=0;t<4;t++){const a=t/4*6.283+.4;g.limb([kx+Math.sin(a)*.03,.14,z-b*.4+Math.cos(a)*.03],[kx+Math.sin(a)*.085*q,.05,z-b*.4+Math.cos(a)*.085*q],.024,0,F,C.pale,{n:3})}g.limb([kx,.1,z-b*.4],[kx,0,z+.02],.05*q,.068*q,F,[.24,.18,.2],{n:6,cap:1})}
    if(f.legs==='talons'){const kx=x*1.1;g.limb(H,[kx,L*.5,z-.05],.085*q,.04*q,F,C.main,{n:6});g.limb([kx,L*.5,z-.05],[kx,.04,z+.02],.03*q,.026*q,F,[.95,.7,.25],{n:5});for(const a of[-.55,0,.55]){const e=[kx+Math.sin(a)*.13,.03,z+.02+Math.cos(a)*.13];g.limb([kx,.04,z+.02],e,.026,.022,F,[.95,.7,.25],{n:4});g.limb(e,[e[0]+Math.sin(a)*.05,.005,e[2]+Math.cos(a)*.05],.02,0,F,claw,{n:3})}g.limb([kx,.04,z+.02],[kx,.01,z-.08],.022,0,F,claw,{n:3})}
    if(f.legs==='stumps'){g.limb(H,[x*1.03,.08,z],.12*q,.105*q,F,C.main,{n:8});g.limb([x*1.03,.1,z],[x*1.03,0,z+.015],.108*q,.125*q,F,sock,{n:8,cap:1});for(const t of[-1,0,1])E(g,x*1.03+t*.055*q,.028,z+.115*q,.03*q,.03,.03,F,claw,{seg:5,ring:3})}
    if(f.legs==='insect'){const o=.24+Math.abs(z)*.1;g.limb([x,L+.1,z],[x+s*o*.72,L+.2,z+z*.35],.034,.026,F,C.far,{n:5});g.limb([x+s*o*.72,L+.2,z+z*.35],[x+s*o*1.25,0,z+z*.7],.027,.01,F,sock===C.main?C.accD:sock,{n:5});g.limb([x+s*o*.72,L+.2,z+z*.35],[x+s*o*.72,L+.28,z+z*.3],.02,0,F,C.acc,{n:3})}
    if(f.legs==='tendrils'){let p=[x,L+.06,z];for(let j=1;j<=4;j++){const e=[x+Math.sin(j*1.4+i)*.045+s*.03*j,L*(1-j/4)+(j===4?.02:.02),z+Math.cos(j*1.3+i)*.04+(j===4?.06:0)];g.limb(p,e,.065*q*(1.1-j*.18)+.015,.065*q*(1.1-(j+1)*.18)+.012,F,j%2?C.main:C.acc,{n:6});p=e}}
    if(f.legs==='treads'){const kx=x*1.1;g.limb(H,[kx,L*.5,z],.1*q,.08*q,F,C.far,{n:6});g.box(kx-.1,.02,z-.2,kx+.1,.2,z+.2,'plate',[.3,.32,.38],{back:1});for(const t of[-.13,0,.13])g.limb([kx+s*.1,.1,z+t],[kx+s*.125,.1,z+t],.065,.055,'plate',[.7,.74,.8],{n:7,cap:1})}
  });

  /* ---------- neck and head ---------- */
  const[hx,hy,hz]=M.head,r=M.hr,mg=M.merged;let grip=null;
  if(!mg)B.limb([M.neck[0],M.neck[1]-.05,M.neck[2]-.01],[hx,hy-r*.45,hz-r*.15],M.nr*1.1,M.nr,F,C.main,{n:9});
  const H=mg?B:part('head',[0,hy-r*.6,hz-r*.25],'head'),wide=f.head==='frog'?1.24:f.head==='robot'?1:1.02,rx=mg?mg[0]:r*wide,ry=mg?mg[1]:r*(f.head==='frog'?.8:f.head==='deer'?.9:.96),rz=mg?mg[2]:r*(f.head==='frog'?1.04:.98),bot=f.head==='robot'&&!mg;
  if(bot){H.box(hx-rx*.95,hy-ry*.82,hz-rz*.86,hx+rx*.95,hy+ry*.8,hz+rz*.86,'plate',C.main,{back:1});H.box(hx-rx*.7,hy+ry*.8,hz-rz*.6,hx+rx*.7,hy+ry*.98,hz+rz*.6,'plate',C.far,{back:1});for(const s of[-1,1])H.limb([hx+s*rx*.94,hy,hz],[hx+s*rx*1.2,hy,hz],r*.3,r*.24,'plate',C.acc,{n:8,cap:1});H.quad([hx-rx*.96,hy-ry*.84,hz+rz*.88],[hx+rx*.96,hy-ry*.84,hz+rz*.88],[hx+rx*.96,hy+ry*.82,hz+rz*.88],[hx-rx*.96,hy+ry*.82,hz+rz*.88],'face',[1.15,1.15,1.15],{n:[0,.3,1]})}
  else{
    if(!mg)E(H,hx,hy,hz,rx,ry,rz,'head',WHITE,{seg:12,ring:8});
    const A0=1.72,B0=1.42,FP=(i,j)=>{const a=(i/6-.5)*A0,b=(.5-j/5)*B0+(mg?.02:.06);return[hx+Math.sin(a)*Math.cos(b)*rx*1.025,hy+Math.sin(b)*ry*1.025,hz+Math.cos(a)*Math.cos(b)*rz*1.035]},FN=(i,j)=>{const a=(i/6-.5)*A0,b=(.5-j/5)*B0;return[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]};
    for(let j=0;j<5;j++)for(let i=0;i<6;i++)H.quad(FP(i,j+1),FP(i+1,j+1),FP(i+1,j),FP(i,j),'face',WHITE,{uv:[i/6,j/5,(i+1)/6,(j+1)/5],ns:[FN(i,j+1),FN(i+1,j+1),FN(i+1,j),FN(i,j)]});
  }
  /* muzzles, beaks and jaws */
  const k=(mg?r*.72:r)/.25,Q=(x,y,z)=>[hx+x*k,hy+y*k-(mg?ry*.12:0),hz+rz*.98+(z-.245)*k],mz=['belly','mask','socks'].includes(f.pat)?C.pale:C.lite,nose=[.13,.1,.14],teeth=f.mouth==='fang'||f.mouth==='grin';
  const jaws=['canine','feline','dragon','deer','rodent','avian'].includes(f.head),J=jaws?part('jaw',Q(0,-.09,.1),'jaw'):H;
  if(f.head==='canine'){H.limb(Q(0,-.055,.15),Q(0,-.075,.4),.115*k,.062*k,F,mz,{n:8,cap:1});J.limb(Q(0,-.115,.14),Q(0,-.14,.34),.08*k,.036*k,F,mulc(mz,.8),{n:7,cap:1});E(H,...Q(0,-.045,.41),.04*k,.03*k,.03*k,F,nose,{seg:6,ring:4});if(teeth)for(const s of[-1,1])H.limb(Q(s*.045,-.1,.34),Q(s*.045,-.155,.35),.013*k,0,F,WHITE,{n:3});J.quad(Q(-.035,-.098,.18),Q(.035,-.098,.18),Q(.03,-.118,.35),Q(-.03,-.118,.35),F,[1,.45,.55],{n:[0,.5,.8]});for(const s of[-1,1])for(let i=0;i<3;i++)H.limb(Q(s*.19,-.03-i*.06,.06),Q(s*(.33-i*.03),-.1-i*.07,.0),.05*k,0,F,i%2?C.main:mz,{n:4})}
  if(f.head==='feline'){for(const s of[-1,1]){E(H,...Q(s*.045,-.085,.25),.062*k,.05*k,.055*k,F,mz,{seg:8,ring:5});for(let i=0;i<3;i++)H.tri(Q(s*.08,-.075-i*.018,.28),Q(s*.08,-.085-i*.018,.28),Q(s*.3,-.05-i*.05,.2),F,[.95,.95,.95],{n:[0,.4,.9]});for(let i=0;i<2;i++)H.limb(Q(s*.2,-.06-i*.06,.05),Q(s*.32,-.13-i*.07,.0),.05*k,0,F,i?mz:C.main,{n:4})}E(H,...Q(0,-.05,.3),.03*k,.022*k,.022*k,F,[.95,.5,.58],{seg:6,ring:4});E(J,...Q(0,-.135,.235),.05*k,.028*k,.045*k,F,mulc(mz,.85),{seg:6,ring:4});if(teeth)for(const s of[-1,1])H.limb(Q(s*.035,-.11,.29),Q(s*.035,-.165,.3),.014*k,0,F,WHITE,{n:3})}
  if(f.head==='dragon'){H.limb(Q(0,-.035,.14),Q(0,-.055,.42),.135*k,.085*k,F,C.main,{n:8,cap:1});J.limb(Q(0,-.12,.12),Q(0,-.15,.39),.105*k,.06*k,F,mz,{n:8,cap:1});for(const s of[-1,1]){E(H,...Q(s*.045,.005,.42),.026*k,.024*k,.026*k,F,nose,{seg:5,ring:3});H.limb(Q(s*.1,.1,.16),Q(s*.17,.2,.02),.04*k,0,F,C.accD,{n:4});for(let i=0;i<3;i++)H.limb(Q(s*.07,-.09,.24+i*.07),Q(s*.07,-.135,.245+i*.07),.014*k,0,F,WHITE,{n:3});H.fan([Q(s*.2,.08,.04),Q(s*.42,.16,-.14),Q(s*.38,.0,-.14),Q(s*.42,-.12,-.12),Q(s*.2,-.12,.05)],F,C.acc,{n:[s*.3,.5,.8]})}for(let i=0;i<3;i++)H.limb(Q(0,.18+i*.045,.12-i*.11),Q(0,.28+i*.05,.04-i*.13),.035*k,0,F,C.acc,{n:4})}
  if(f.head==='deer'){H.limb(Q(0,-.035,.13),Q(0,-.13,.36),.11*k,.068*k,F,mz,{n:8,cap:1});E(H,...Q(0,-.12,.365),.066*k,.055*k,.045*k,F,mulc(mz,.72),{seg:8,ring:5});for(const s of[-1,1])E(H,...Q(s*.03,-.1,.405),.014*k,.012*k,.01*k,F,nose,{seg:5,ring:3});J.limb(Q(0,-.12,.13),Q(0,-.19,.32),.07*k,.042*k,F,mulc(mz,.85),{n:7,cap:1})}
  if(f.head==='rodent'){H.limb(Q(0,-.055,.15),Q(0,-.085,.34),.1*k,.034*k,F,mz,{n:8});J.limb(Q(0,-.12,.13),Q(0,-.15,.26),.06*k,.03*k,F,mulc(mz,.8),{n:6,cap:1});E(H,...Q(0,-.08,.345),.034*k,.028*k,.028*k,F,[.95,.5,.58],{seg:6,ring:4});for(const s of[-1,1]){H.quad(Q(s*.002,-.21,.285),Q(s*.034,-.21,.285),Q(s*.034,-.12,.29),Q(s*.002,-.12,.29),F,WHITE,{n:[0,.2,1]});E(H,...Q(s*.13,-.09,.13),.085*k,.075*k,.08*k,F,mz,{seg:7,ring:5});for(let i=0;i<2;i++)H.tri(Q(s*.06,-.08-i*.015,.29),Q(s*.06,-.09-i*.015,.29),Q(s*.27,-.05-i*.06,.2),F,[.95,.95,.95],{n:[0,.4,.9]})}}
  if(f.head==='avian'){const y=[1,.67,.16];H.limb(Q(0,-.035,.2),Q(0,-.05,.4),.085*k,.05*k,F,y,{n:6});H.limb(Q(0,-.045,.395),Q(0,-.14,.47),.05*k,0,F,y,{n:6});J.limb(Q(0,-.1,.18),Q(0,-.12,.37),.06*k,0,F,mulc(y,.76),{n:5});for(let i=-1;i<=1;i++)H.limb(Q(i*.06,.16,-.1),Q(i*.1,.25,-.36),.045*k,0,F,i?C.main:C.acc,{n:4})}
  if(f.head==='insect'){for(const s of[-1,1]){H.limb(Q(s*.075,-.12,.2),Q(s*.12,-.17,.36),.04*k,.03*k,F,C.accD,{n:5});H.limb(Q(s*.12,-.17,.35),Q(s*.02,-.2,.47),.03*k,0,F,claw,{n:5});H.limb(Q(s*.03,-.13,.23),Q(s*.03,-.21,.27),.02*k,0,F,C.far,{n:4})}E(H,hx,hy+ry*.1,hz-rz*.06,rx*1.05,ry*1.05,rz*1.02,F,C.accD,{seg:10,ring:3,lo:.62})}
  if(f.head==='maw'){const c=Q(0,-.1,.2),R=.135*k;H.limb(Q(0,-.1,.17),Q(0,-.115,.29),R*1.25,R*1.15,F,C.acc,{n:12});H.limb(Q(0,-.115,.285),Q(0,-.1,.2),R*1.0,.02,F,[.32,.05,.12],{n:12,s:-1});for(let i=0;i<10;i++){const a=i/10*6.283,x=Math.sin(a)*.125,y=Math.cos(a)*.125;H.limb(Q(x,-.115+y,.285),Q(x*.45,-.115+y*.45,.3),.022*k,0,F,WHITE,{n:3})}}
  if(f.head==='round'&&!mg)E(H,...Q(0,-.045,.255),.022*k,.016*k,.014*k,F,mulc(C.far,.6),{seg:5,ring:3});
  if(f.head==='frog'&&!mg)E(H,hx,hy-ry*.62,hz+rz*.3,rx*.7,ry*.5,rz*.66,F,C.pale,{seg:9,ring:5});

  /* ---------- crest: ears, horns and the rest ---------- */
  const Er=f.ear==='none'?H:part('ears',[hx,hy+ry*(mg?.7:.62),hz],'ears');
  const ty=hy+ry*(mg?.74:bot?.8:.7),ex=rx*(f.head==='frog'?.5:.56),kk=(mg?r*.8:r)/.29;
  for(const s of[-1,1]){const X=hx+s*ex,V=(a,b,c)=>[X+s*a*kk,ty+b*kk,hz-(mg?0:.02)+c*kk];
    switch(f.ear){
      case'cat':{const a=V(-.12,-.02,.03),b=V(.13,-.08,.0),c=V(.07,.29,-.03),d=V(0,-.03,-.09);Er.tri(a,b,c,F,C.main,{n:[s*.1,.3,.95]});Er.tri(d,a,c,F,C.far,{n:[-s*.6,.4,-.6]});Er.tri(b,d,c,F,C.far,{n:[s*.7,.4,-.5]});Er.tri(V(-.065,.005,.036),V(.085,-.035,.02),V(.062,.22,-.012),F,mixc(C.acc,[1,.7,.75],.35),{n:[0,.3,.95]});for(let i=0;i<2;i++)Er.limb(V(-.05+i*.05,0,.03),V(-.03+i*.05,.1,.05),.02*kk,0,F,C.pale,{n:3});break}
      case'round':E(Er,X+s*.05*kk,ty+.07*kk,hz,.13*kk,.13*kk,.055*kk,F,C.main,{seg:10,ring:5});E(Er,X+s*.05*kk,ty+.065*kk,hz+.03*kk,.085*kk,.085*kk,.045*kk,F,mixc(C.acc,[1,.7,.75],.35),{seg:9,ring:4});break;
      case'bunny':Er.limb(V(-.02,-.06,0),V(.05,.26,-.03),.07*kk,.1*kk,F,C.main,{n:7});Er.limb(V(.05,.25,-.03),V(.13,.46,-.02),.1*kk,0,F,C.main,{n:7});Er.quad(V(-.05,.0,.07),V(.04,0,.07),V(.12,.32,.055),V(.0,.32,.055),F,mixc(C.acc,[1,.7,.75],.4),{n:[0,.2,1]});break;
      case'fin':Er.fan([V(-.02,-.14,0),V(.34,-.18,-.12),V(.23,-.02,-.08),V(.38,.12,-.12),V(.2,.12,-.06),V(.2,.3,-.08),V(-.02,.12,0)],F,C.acc,{n:[s*.2,.4,.9]});break;
      case'leaf':{const a=V(-.02,-.06,0),b=V(.02,.2,.09),c=V(.34,.36,-.06),d=V(.28,.04,-.02);Er.tri(a,b,c,F,C.acc,{n:[0,.5,.85]});Er.tri(a,c,d,F,C.accD,{n:[0,.3,.9]});break}
      case'horns':Er.limb(V(-.02,-.06,.02),V(.1,.12,0),.075*kk,.056*kk,F,[.82,.72,.56],{n:7});Er.limb(V(.1,.11,0),V(.1,.26,.05),.056*kk,.034*kk,F,[.92,.85,.7],{n:7});Er.limb(V(.1,.255,.05),V(.02,.37,.09),.034*kk,0,F,[.98,.95,.86],{n:6});break;
      case'antenna':Er.limb(V(-.05,-.05,0),V(.04,.18,.05),.022*kk,.018*kk,F,C.far,{n:4});Er.limb(V(.04,.18,.05),V(.12,.3,.12),.018*kk,.014*kk,F,C.far,{n:4});E(Er,...V(.13,.34,.13),.065*kk,.065*kk,.065*kk,F,C.acc,{seg:8,ring:5,s:f.met?-1:0});break;
      case'ram':{let p=V(-.02,-.02,0);for(let i=1;i<=7;i++){const a=i*.88,q=V(.14+Math.sin(a-1.2)*.14,.02+Math.cos(a-1.2)*.13-.03,.02+i*.014);Er.limb(p,q,(.105-i*.011)*kk,(.094-i*.011)*kk,F,i%2?[.92,.82,.66]:[.76,.64,.48],{n:7});p=q}break}
      case'antler':{const c=[.8,.66,.45],m=V(.08,.15,-.02);Er.limb(V(0,-.05,0),m,.034*kk,.03*kk,F,c,{n:5});Er.limb(m,V(.12,.3,-.05),.03*kk,.022*kk,F,c,{n:5});Er.limb(V(.12,.29,-.05),V(.08,.46,-.04),.022*kk,0,F,c,{n:4});Er.limb(m,V(.27,.27,.02),.026*kk,0,F,c,{n:4});Er.limb(V(.12,.28,-.05),V(.26,.4,-.05),.02*kk,0,F,c,{n:4});Er.limb(V(.06,.12,0),V(-.02,.26,.07),.02*kk,0,F,c,{n:4});break}
    }}
  const top=hy+ry*.9;
  if(f.ear==='crest')for(let i=0;i<5;i++){const a=(i-2)*.32;Er.limb([hx+Math.sin(a)*.05*kk,top-.07*kk,hz-.02],[hx+Math.sin(a)*.24*kk,top+(.3-Math.abs(i-2)*.05)*kk,hz-.16*kk],.05*kk,0,F,i%2?C.accD:C.acc,{n:5})}
  if(f.ear==='unihorn')for(let i=0;i<4;i++)Er.limb([hx,top-.03*kk+i*.1*kk,hz+.08*kk+i*.045*kk],[hx,top+.075*kk+i*.1*kk,hz+.125*kk+i*.045*kk],(.078-i*.019)*kk,Math.max(0,.06-i*.02)*kk,F,i%2?[.86,.66,.3]:[1,.92,.66],{n:7});
  if(f.ear==='crown'){const N=8,R=.2*kk;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283,p=(q,y,m=1)=>[hx+Math.sin(q)*R*m,top-.05*kk+y*kk,hz+Math.cos(q)*R*m],g=[1,.82,.22];Er.quad(p(a,0),p(b,0),p(b,.12),p(a,.12),F,g,{n:[Math.sin(a),.3,Math.cos(a)]});if(i%2===0){Er.tri(p(a,.11),p(b,.11),p((a+b)/2,.3,1.15),F,[1,.9,.4],{n:[Math.sin(a),.3,Math.cos(a)]});E(Er,...p((a+b)/2,.31,1.15),.028*kk,.028*kk,.028*kk,F,i%4?[1,.3,.45]:[.3,.75,1],{seg:5,ring:3})}}}

  /* ---------- fur and clothes ---------- */
  const[cx,cy,cz]=M.chest;
  if(f.fluff==='chest')for(const[a,b,q]of[[0,0,1],[-.07,.03,.85],[.07,.03,.85],[-.035,-.06,.85],[.035,-.06,.85],[0,-.1,.75]])B.limb([cx+a,cy+b+.05,cz-.05],[cx+a*1.5,cy+b-.07*q,cz+.075*q],.058*q,0,F,b<0?C.pale:mulc(C.pale,.93),{n:5});
  if(f.fluff==='mane'){const g=mg?B:H;for(let q=0;q<2;q++)for(let i=0;i<12;i++){const a=(i+q*.5)/12*6.283,R=(mg?rx*.96:r*(.82+q*.05)),y0=hy-(mg?ry*.1:0),zz=hz-(mg?.05:r*.3)-q*.06;g.limb([hx+Math.sin(a)*R,y0+Math.cos(a)*R*.95,zz],[hx+Math.sin(a)*(R+.17*kk),y0+Math.cos(a)*(R+.15*kk)-.03,zz-.08],.07*kk,0,F,(i+q)%2?C.acc:C.accD,{n:4})}}
  if(f.fluff==='hair'){for(const[a,b,c,q]of[[0,.2,.12,1],[-.08,.16,.09,.9],[.09,.18,.07,.95],[-.03,.24,-.03,1.1],[.05,.22,-.08,1],[0,.2,-.16,.9]])H.limb([hx+a*.7*kk,top-.07*kk,hz+c*.6*kk],[hx+(a*1.7+.03)*kk,top+b*q*.8*kk,hz+(c*1.3-.04)*kk],.07*kk,0,F,q>.94?C.acc:C.accD,{n:5})}
  const ringAt=(g,x,y,z,a,b,th,c,cell='fur')=>{for(let i=0;i<10;i++){const u=i/10*6.283,v=(i+1)/10*6.283;g.limb([x+Math.sin(u)*a,y,z+Math.cos(u)*b],[x+Math.sin(v)*a,y,z+Math.cos(v)*b],th,th,cell,c,{n:5})}};
  if(f.wear==='scarf'&&!mg){const n=M.neck,z=n[2]+(M.upright?0:.03),R=M.nr*1.25;ringAt(B,n[0],n[1]+.015,z,R,R,.05,C.cloth);B.quad([.02,n[1]-.24,z+R+.05],[.1,n[1]-.22,z+R+.04],[.09,n[1],z+R+.03],[.015,n[1],z+R+.03],'fur',C.cloth,{n:[0,.3,1]});B.quad([-.06,n[1]-.18,z+R+.045],[.02,n[1]-.17,z+R+.05],[.03,n[1],z+R+.03],[-.03,n[1],z+R+.03],'fur',C.cloth2,{n:[0,.3,1]})}
  if(['belt','shorts','vest','pauldron'].includes(f.wear)&&M.upright){const[qx,qy,a,b]=M.waist;
    if(f.wear==='belt'||f.wear==='pauldron'){ringAt(B,qx,qy,0,a*1.02,b*1.04,.028,[.36,.22,.14]);B.box(-.045,qy-.035,b*1.05,.045,qy+.035,b*1.05+.035,'plate',[1,.82,.3]);E(B,a*.95,qy-.06,.05,.05,.06,.05,'fur',[.5,.32,.2],{seg:7,ring:4})}
    if(f.wear==='shorts'){E(B,0,qy-.02,0,a*1.13,.12,b*1.15,'fur',C.cloth,{seg:12,ring:5});ringAt(B,0,qy+.06,0,a*1.02,b*1.04,.02,[.95,.95,.95]);M.legs.forEach(([x,z],i)=>{const g=out['leg'+i];if(g)g.g.limb([x,L+.07,z],[x*1.13,L*.58,z+.06],.13*M.th,.125*M.th,'fur',i%2?C.cloth:C.cloth2,{n:8})})}
    if(f.wear==='vest'){const y=P==='anthro'?L+.36*h:P==='brute'?L+.4*h:L+.24,X=P==='anthro'?.22:P==='brute'?.45:.27;E(B,0,y,.0,X*w,P==='anthro'?.21*h:.28*h,X*.78*w+(P==='brute'?-.03:0),'fur',V=>V.u[1]>.72?C.cloth2:C.cloth,{seg:12,ring:5,lo:-.8,hi:.75,a0:.42,a1:6.283-.42});for(const s of[-1,1])E(B,s*.075,y-.05,X*.78*w-.0,.014,.014,.014,'fur',[1,.85,.35],{seg:5,ring:3})}
    if(f.wear==='pauldron'){const a=M.arm;for(const s of[-1,1])E(B,s*(a[0]+.035),a[1]+.04,a[2],.12*a[3],.09*a[3],.12*a[3],'plate',s<0?[.78,.82,.9]:[.62,.67,.76],{seg:9,ring:4,lo:-.2});B.limb([-a[0],a[1]+.02,.1],[a[0]*.8,qy+.04,b*1.02],.022,.022,'fur',[.36,.22,.14],{n:4})}}

  /* ---------- arms ---------- */
  const[ax,ay,az,al,at]=M.arm,tk=at||1;
  if(f.arms!=='none')for(const s of[-1,1]){const g=part(s<0?'armR':'armL',[s*ax,ay,az],s<0?'armR':'armL'),A=[s*ax,ay,az],e=[s*(ax+.1*al),ay-.17*al,az-.015],W=[s*(ax+.135*al),ay-.34*al,az+.1*al],hd=[s*(ax+.14*al),ay-.4*al,az+.135*al];
    const up=(a,b,c)=>{g.limb(A,e,a*tk,b*tk,F,C.main,{n:7});g.limb([e[0],e[1]+.01,e[2]],W,b*tk,c*tk,F,C.main,{n:7,col2:sock})};
    if(f.arms==='paws'||f.arms==='claws'){up(.062*al,.05*al,.046*al);E(g,...hd,.058*al*tk,.06*al*tk,.056*al*tk,F,sock,{seg:8,ring:5});for(let i=0;i<4;i++){const th=i===3,x=hd[0]+(th?-s*.05*al:(i-1)*.032*al)*tk,y=hd[1]-(th?.0:.045*al)*tk,z=hd[2]+(th?.04:.03)*al*tk;E(g,x,y,z,.019*al*tk,.027*al*tk,.021*al*tk,F,sock,{seg:5,ring:3});const n=f.arms==='claws'?.1:.032;g.limb([x,y-.012,z+.012],[x+(th?-s*.02:0),y-n*al*tk,z+n*.7*al*tk],.015*al*tk,0,F,claw,{n:3})}if(f.fluff!=='none'&&!f.met)for(let i=0;i<2;i++)g.limb(e,[e[0]+s*.05,e[1]-.04-i*.03,e[2]-.09],.035,0,F,C.main,{n:4})}
    if(f.arms==='fists'){up(.07*al,.062*al,.08*al);E(g,...hd,.095*al*Math.sqrt(tk),.09*al*Math.sqrt(tk),.095*al*Math.sqrt(tk),F,sock===C.main?C.lite:sock,{seg:9,ring:6});for(let i=0;i<3;i++)E(g,hd[0]+(i-1)*.05*al*tk,hd[1]-.03,hd[2]+.085*al*Math.sqrt(tk),.028*al*tk,.034*al*tk,.026*al*tk,F,C.pale,{seg:6,ring:3});g.limb([W[0],W[1]+.03,W[2]-.01],[W[0],W[1]-.015,W[2]+.01],.092*al*tk,.092*al*tk,'plate',C.acc,{n:9})}
    if(f.arms==='wings'){const n=M.fold?5:6,sp=M.fold?1:1.15;g.limb(A,[s*(ax+.13*sp),ay-.06,az-.04],.05,.036,F,C.main,{n:6});for(let i=0;i<n;i++){const u=i/(n-1),b=[s*(ax+.03+.13*sp*u),ay-.02-.05*u,az-.03-.02*i],t=M.fold?[s*(ax+.06+.05*u),ay-.3+.1*u,az-.14-.2*u]:[s*(ax+.1+.34*u*sp),ay-.36+.13*u,az-.08-.05*i],m=[(b[0]+t[0])/2+s*.045,(b[1]+t[1])/2+.02,(b[2]+t[2])/2];g.fan([b,m,t,[(b[0]+t[0])/2-s*.045,(b[1]+t[1])/2-.02,(b[2]+t[2])/2]],F,i%2?C.pale:mixc(C.main,C.pale,.4),{n:[s*.5,.4,.75]})}g.fan([[s*ax,ay+.03,az+.03],[s*(ax+.16*sp),ay-.03,az-.02],[s*(ax+.13*sp),ay-.17,az-.05],[s*(ax+.02),ay-.15,az]],F,C.main,{n:[s*.6,.4,.7]})}
    if(f.arms==='pincers'){up(.045*al,.036*al,.05*al);const c=C.acc;E(g,...hd,.075*al*tk,.07*al*tk,.08*al*tk,F,c,{seg:8,ring:5});for(const q of[-1,1]){const m=[hd[0]+q*.07*al*tk,hd[1]-.05*al,hd[2]+.12*al*tk];g.limb([hd[0]+q*.03*al,hd[1]-.02,hd[2]+.03],m,.05*al*tk,.036*al*tk,F,c,{n:5});g.limb(m,[hd[0]+q*.012,hd[1]-.09*al,hd[2]+.23*al*tk],.036*al*tk,0,F,claw,{n:5})}}
    if(f.arms==='tendrils'){let p=A;for(let j=1;j<=5;j++){const q=[s*(ax+.055*j*al*(j>3?.85:1)),ay-.085*j*al+(j>3?(j-3)*.09:0),az+.02*j+Math.sin(j)*.02];g.limb(p,q,(.055-j*.007)*al*tk,(.048-j*.007)*al*tk,F,j%2?C.main:C.acc,{n:6});p=q}hd[0]=p[0];hd[1]=p[1];hd[2]=p[2]}
    if(f.arms==='fins'){g.fan([[s*ax,ay+.06,az],[s*(ax+.26*al),ay-.04,az+.02],[s*(ax+.2*al),ay-.12,az+.01],[s*(ax+.27*al),ay-.24*al,az],[s*ax,ay-.1,az]],F,C.acc,{n:[s*.3,.5,.8]});g.limb([s*ax,ay,az],[s*(ax+.22*al),ay-.08,az+.02],.03,.012,F,C.accD,{n:4})}
    if(s<0&&['paws','claws','fists','pincers','tendrils'].includes(f.arms))grip={part:'armR',pos:[hd[0]-A[0],hd[1]-A[1],hd[2]-A[2]+.02],rx:.62,rz:.5,k:P==='brute'?1.25:P==='anthro'?1.08:.95};
  }
  if(!grip){if(!mg&&['canine','feline','dragon','deer','rodent'].includes(f.head)){const q=Q(0,-.12,f.head==='feline'?.27:.33),pv=out.head.pv;grip={part:'head',pos:[q[0]+.12-pv[0],q[1]-pv[1],q[2]-pv[2]],rx:0,rz:1.45,k:.85}}else grip={part:null,pos:[-.55*Math.max(1,w),hy*.72,.18],rx:.35,k:.95}}

  /* ---------- tail ---------- */
  if(f.tail!=='none'){const Tt=part('tail',M.tail,'tail'),[x,y,z]=M.tail,q=M.ts,V=(a,b,c)=>[x+a*q,y+b*q,z-c*q],R=v=>v*q;
    switch(f.tail){
      case'fox':Tt.limb(V(0,-.02,-.05),V(0,.06,.18),R(.055),R(.115),F,C.main,{n:8});Tt.limb(V(0,.06,.18),V(0,.24,.33),R(.115),R(.145),F,C.main,{n:8});Tt.limb(V(0,.24,.33),V(0,.42,.36),R(.145),R(.115),F,C.main,{n:8,col2:C.pale});Tt.limb(V(0,.42,.36),V(0,.6,.3),R(.115),0,F,C.pale,{n:8});for(let i=0;i<6;i++){const a=i/6*6.283;Tt.limb(V(Math.sin(a)*.1,.36+Math.cos(a)*.03,.36+Math.cos(a)*.09),V(Math.sin(a)*.17,.5,.36+Math.cos(a)*.16),R(.045),0,F,i%2?C.main:C.pale,{n:4})}break;
      case'puff':Tt.limb(V(0,0,-.03),V(0,.03,.08),R(.05),R(.05),F,C.main,{n:6});E(Tt,...V(0,.06,.14),R(.12),R(.12),R(.12),F,C.pale,{seg:9,ring:6});for(let i=0;i<9;i++){const a=i*2.4,b=(i/9-.5)*2.4,d=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)];Tt.limb(V(d[0]*.09,.06+d[1]*.09,.14+d[2]*.09),V(d[0]*.18,.06+d[1]*.18,.14+d[2]*.18),R(.05),0,F,i%2?C.pale:WHITE,{n:4})}break;
      case'dragon':{const c=[[0,-.04,-.08,.1],[0,-.08,.14,.085],[0,-.1,.34,.065],[0,-.04,.54,.045],[0,.1,.7,.022]];for(let i=0;i<4;i++){Tt.limb(V(...c[i]),V(...c[i+1]),R(c[i][3]),R(c[i+1][3]),F,C.main,{n:8});const m=c[i+1];Tt.limb(V(0,m[1]+m[3]*.6,m[2]),V(0,m[1]+.13,m[2]+.06),R(.03),0,F,C.acc,{n:4})}Tt.fan([V(0,.08,.66),V(-.09,.18,.82),V(0,.24,.9),V(.09,.18,.82)],F,C.acc,{n:[0,.8,.5]});break}
      case'whip':Tt.limb(V(0,0,-.05),V(0,-.05,.18),R(.045),R(.034),F,C.main,{n:6});Tt.limb(V(0,-.05,.18),V(0,.06,.36),R(.034),R(.026),F,C.main,{n:6});Tt.limb(V(0,.06,.36),V(0,.28,.4),R(.026),R(.02),F,C.main,{n:6});E(Tt,...V(0,.33,.4),R(.06),R(.075),R(.06),F,C.acc,{seg:8,ring:5});break;
      case'leaf':Tt.limb(V(0,0,-.05),V(0,.1,.16),R(.04),R(.03),F,C.far,{n:5});for(const s of[-1,1])for(const[u,l]of[[0,1],[.12,.7]])Tt.tri(V(0,.08+u,.14+u*.7),V(s*.17*l,.26+u,.24+u*.6),V(0,.08+u+.42*l,.14+u*.7+.28*l),F,s>0?C.acc:C.accD,{n:[s*.3,.7,.6]});break;
      case'fin':Tt.limb(V(0,0,-.05),V(0,.03,.16),R(.1),R(.045),F,C.main,{n:7});Tt.fan([V(0,.03,.1),V(0,.36,.44),V(0,.16,.32),V(0,.02,.36),V(0,-.08,.31),V(0,-.22,.4)],F,C.acc,{n:[.8,.5,.3]});break;
      case'stub':E(Tt,...V(0,.03,.04),R(.09),R(.09),R(.09),F,C.main,{seg:8,ring:5});break;
      case'club':Tt.limb(V(0,0,-.05),V(0,-.02,.24),R(.07),R(.055),F,C.main,{n:7});E(Tt,...V(0,.02,.36),R(.13),R(.12),R(.13),F,C.acc,{seg:8,ring:5,flat:1});for(let i=0;i<6;i++){const a=i/6*6.283;Tt.limb(V(Math.sin(a)*.1,.02+Math.cos(a)*.1,.36),V(Math.sin(a)*.21,.02+Math.cos(a)*.21,.38),R(.04),0,F,C.pale,{n:4})}break;
      case'flame':Tt.limb(V(0,0,-.05),V(0,.06,.18),R(.055),R(.05),F,C.main,{n:6});Tt.limb(V(0,.02,.2),V(0,.52,.32),R(.13),0,F,[1,.42,.12],{n:6,s:-1,col2:[1,.65,.2]});for(const s of[-1,1])Tt.limb(V(s*.03,.02,.22),V(s*.12,.32,.34),R(.075),0,F,[1,.56,.14],{n:5,s:-1});Tt.limb(V(0,.02,.17),V(0,.32,.2),R(.09),0,F,[1,.88,.35],{n:6,s:-1});break;
      case'bolt':{const p=[[0,-.02],[.22,.1],[.18,.22],[.44,.34],[.36,.42],[.62,.72]],e=.07;for(let i=0;i<5;i++){const[a,b]=p[i],[c,d]=p[i+1],W=i%2?.02:e;Tt.quad(V(-e,b,a),V(e,b,a),V(i%2?e:e*.5,d,c),V(i%2?-e:-e*.5,d,c),F,i%2?C.accD:C.acc,{s:f.met?-1:0});Tt.quad(V(0,b-W,a),V(0,b+W,a),V(0,d+W*.6,c),V(0,d-W*.6,c),F,C.acc)}break}
      case'curl':{let p=V(0,0,-.05);for(let i=1;i<=9;i++){const a=i*.72,u=V(0,.13-Math.cos(a)*.17*(1-i*.065)+.03,.14+Math.sin(a)*.18*(1-i*.065));Tt.limb(p,u,R(.058-i*.004),R(.054-i*.004),F,i%3?C.main:C.acc,{n:6});p=u}break}
      case'comet':for(const[s,c]of[[-1,[.4,.85,1]],[0,[1,.55,.88]],[1,[1,.88,.45]]])Tt.quad(V(s*.05-.04,0,-.02),V(s*.05+.04,0,-.02),V(s*.16+.03,.3+.05*s,.5),V(s*.16-.03,.3+.05*s,.5),F,c,{s:-1});for(let i=0;i<5;i++){const a=i/5*6.283,c=V(0,.4,.58);Tt.tri(c,V(Math.sin(a)*.17,.4+Math.cos(a)*.17,.58),V(Math.sin(a+.63)*.07,.4+Math.cos(a+.63)*.07,.58),F,[1,.97,.75],{s:-1});Tt.tri(c,V(Math.sin(a+1.257)*.17,.4+Math.cos(a+1.257)*.17,.58),V(Math.sin(a+.63)*.07,.4+Math.cos(a+.63)*.07,.58),F,[1,.88,.4],{s:-1})}break;
    }}
  /* ---------- back ---------- */
  const bk=M.back,row=bk.up?[[0,bk.y+.14,bk.z+.04,.6],[0,bk.y,bk.z,1],[0,bk.y-.15,bk.z+.01,.7]]:[[0,bk.y-.04,bk.z+bk.l*.36,.75],[0,bk.y,bk.z,1.1],[0,bk.y-.05,bk.z-bk.l*.38,.75]],dir=bk.up?[0,.35,-1]:[0,1,-.35];
  if(f.back==='spikes')for(const[x,y,z,s]of row)for(const u of[-1,0,1])B.limb([x+u*.06,y-dir[1]*.07-Math.abs(u)*.03,z-dir[2]*.07],[x+u*.14,y+dir[1]*(u?.13:.25)*s,z+dir[2]*(u?.13:.25)*s],(u?.05:.08)*s,0,F,u?C.accD:C.acc,{n:5});
  if(f.back==='quills')for(let i=0;i<16;i++){const a=(i%4-1.5)*.36,q=(i>>2)/3,y=bk.up?bk.y+.18-q*.36:bk.y-.05-Math.abs(a)*.09,z=bk.up?bk.z+.05:bk.z+bk.l*(.45-q*.9);B.limb([Math.sin(a)*.12,y,z],[Math.sin(a)*.34,y+dir[1]*.27+.05,z+dir[2]*.27-.06],.026,0,F,i%2?C.pale:C.ink,{n:3})}
  if(f.back==='crystal')for(const[x,y,z,s]of row){const c=rgb(f.hue2,80,72),e=[x+(s>1?0:.08*(z>bk.z?1:-1)),y+dir[1]*.24*s,z+dir[2]*.24*s];B.limb([x,y-dir[1]*.06,z-dir[2]*.06],e,.08*s,.09*s,F,c,{n:6});B.limb(e,[e[0],e[1]+dir[1]*.13*s,e[2]+dir[2]*.13*s],.09*s,0,F,[1,1,1],{n:6});B.limb([x+.05*s,y-dir[1]*.05,z-dir[2]*.05],[x+.16*s,y+dir[1]*.14*s,z+dir[2]*.14*s],.045*s,0,F,mulc(c,.9),{n:5})}
  if(f.back==='mushroom')for(const[i,[x,y,z,s]]of row.entries()){const X=x+(i-1)*.1,e=[X,y+.12*s,z+(bk.up?-.1:0)];B.limb([X,y-.05,z],e,.045*s,.04*s,F,[.96,.92,.82],{n:6});E(B,e[0],e[1],e[2],.14*s,.12*s,.14*s,F,V=>(Math.sin(V.u[0]*31.4)*Math.cos(V.u[1]*12)>.55?[1,1,1]:C.acc),{seg:10,ring:5,lo:-.1})}
  if(f.back==='sail'){const N=6,b=i=>bk.up?[0,bk.y+.22-i/N*.5,bk.z+.05]:[0,bk.y-.05,bk.z+bk.l*(.5-i/N)],t=i=>{const q=Math.sin((i+.6)/(N+.8)*PI)*.36+(i%2?.05:0),p=b(i);return[0,p[1]+dir[1]*q,p[2]+dir[2]*q]};for(let i=0;i<N;i++){B.quad(b(i),b(i+1),t(i+1),t(i),F,i%2?C.accD:C.acc,{n:[.8,.5,.3]});B.limb(b(i),t(i),.014,.006,F,C.far,{n:3})}}
  if(f.back==='jets')for(const s of[-1,1]){const x=s*(bk.up?.11:.13),y=bk.up?bk.y:bk.y+.06,a=bk.up?[x,y+.13,bk.z-.05]:[x,y,bk.z+.2],b=bk.up?[x,y-.16,bk.z-.08]:[x,y+.02,bk.z-.2],d=[(b[0]-a[0])*.35,(b[1]-a[1])*.35,(b[2]-a[2])*.35];B.limb(a,b,.05,.075,'plate',[.7,.74,.82],{n:8,cap:1});B.limb([b[0],b[1],b[2]],[b[0]+d[0]*1.3,b[1]+d[1]*1.3,b[2]+d[2]*1.3],.05,0,F,[.4,.85,1],{n:6,s:-1});E(B,...a,.05,.05,.05,'plate',C.acc,{seg:7,ring:4})}
  if(f.back==='shell'){const sc=V=>((V.u[1]*8|0)+(V.u[0]*8|0))%2?C.accD:C.acc;if(bk.up)E(B,0,bk.y-.08,bk.z+.06,.25,.29,.16,F,sc,{seg:10,ring:7,flat:1});else{const y=bk.y-(P==='bug'?.16:mg?.3:.2);E(B,0,y,bk.z-.03-(mg?.12:0),bk.x*1.3+.03,.32,bk.l*.6,F,sc,{seg:11,ring:5,lo:0,flat:1})}}
  if(f.back==='halo'){const R=r*1.45+(mg?.1:0),N=14;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283,p=(q,R)=>[hx+Math.sin(q)*R,hy+.04+Math.cos(q)*R,hz-(mg?.2:.12)];B.quad(p(a,R),p(b,R),p(b,R+.06),p(a,R+.06),F,[1,.86,.32],{s:-1});if(i%2===0)B.tri(p(a+.08,R+.05),p(b-.08,R+.05),p((a+b)/2,R+.19),F,[1,.94,.6],{s:-1})}}
  if(f.back==='feather'||f.back==='bat')for(const s of[-1,1]){const wy=bk.wingY||(bk.up?bk.y+.08:mg?bk.y-.24:bk.y-.06),px=[s*bk.x*.85,wy,bk.z+.04],g=part(s<0?'wingL':'wingR',px,s<0?'wingL':'wingR'),q=1.08,V=(a,b,c)=>[px[0]+s*a*q,px[1]+b*q,px[2]-c*q],n=[s*.2,.5,.8];
    if(f.back==='feather'){g.limb(V(0,.02,0),V(.24,.3,.03),.035,.025,F,C.pale,{n:5});g.limb(V(.24,.3,.03),V(.5,.4,.08),.025,.012,F,C.pale,{n:5});for(let i=0;i<7;i++){const u=i/6,b=u<.5?V(.48*u,.02+.56*u,.02):V(.24+.52*(u-.5),.3+.2*(u-.5),.05),t=V(.1+.62*u,-.2+.46*u*u,.05+.06*u);g.fan([b,[(b[0]*.45+t[0]*.55)+s*.05,(b[1]*.45+t[1]*.55)+.03,(b[2]+t[2])/2],t,[(b[0]*.45+t[0]*.55)-s*.05,(b[1]*.45+t[1]*.55)-.03,(b[2]+t[2])/2]],F,i%2?C.pale:mixc(C.pale,C.main,.4),{n})}}
    else{const j=[[.2,.36,.02],[.62,.46,.1]],e=[[.12,-.1,.02],[.34,-.02,.06],[.54,.14,.1]];g.fan([V(0,.02,0),V(...j[0]),V(...e[1]),V(.24,.02,.04),V(...e[0])],F,C.acc,{n});g.fan([V(...j[0]),V(...j[1]),V(.56,.28,.1),V(...e[2]),V(.42,.1,.08),V(...e[1])],F,C.accD,{n});g.limb(V(0,.02,0),V(...j[0]),.026,.02,F,C.far,{n:4});g.limb(V(...j[0]),V(...j[1]),.02,.008,F,C.far,{n:4});for(const p of e)g.limb(V(...j[0]),V(...p),.012,.006,F,C.far,{n:3});g.limb(V(...j[0]),V(.18,.44,0),.018,0,F,claw,{n:3})}}
  return{parts:out,hover,top:hy+ry,grip};
}
const monCache=new Map();
function monBuild(c){
  const f=c.ph&&!c.g?{...c.ph,hue:c.hue,hue2:c.hue2,bw:c.bw,bh:c.bh,met:c.types.includes('Metal')||c.types.includes('Cyber')}:pheno(c),key=JSON.stringify(f);let m=monCache.get(key);
  if(m){monCache.delete(key);monCache.set(key,m);return m}
  const a=monParts(f),nrm=NORM[f.torso];m={key,f,nrm,grip:a.grip,hover:a.hover,top:a.top*nrm,ymax:nrm*(Math.max(...Object.values(a.parts).map(p=>p.g.p.reduce((v,q,i)=>i%3===1&&q+p.pv[1]>v?q+p.pv[1]:v,0)))+a.hover),map:skin(f),geo:Object.entries(a.parts).map(([k,p])=>({k,pv:p.pv,anim:p.anim,i:p.i,g:p.g.build()}))};
  monCache.set(key,m);if(monCache.size>110){const[k,o]=monCache.entries().next().value;monCache.delete(k);o.geo.forEach(g=>g.g.dispose());o.map.dispose()}
  return m;
}
/* a posable instance; userData.rig does the acting, userData.tick(time, walking) moves it */
const GAIT={anthro:'walk',biped:'walk',quad:'trot',snake:'slither',worm:'inch',blob:'hop',bird:'waddle',bug:'scuttle',floater:'glide',brute:'stomp'};
function monModel(c){
  const b=monBuild(c),g=new THREE.Group(),inner=new THREE.Group(),mat=psMat(b.map,{dimK:.45});g.add(inner);const P={},by={},pv={};for(const q of b.geo)pv[q.k]=q.pv;
  for(const q of b.geo){const m=new THREE.Mesh(q.g,mat),host=(q.k==='ears'||q.k==='jaw')&&by.head;m.position.set(...(host?q.pv.map((v,i)=>v-pv.head[i]):q.pv));(host||inner).add(m);by[q.k]=m;(P[q.anim]=P[q.anim]||[]).push([m,q.pv,q.i])}
  let blade=null,free=null;if(c.w&&SWORDS[c.w]){const G=b.grip;blade=new THREE.Mesh(swordGeo(c.w),plainMat);blade.scale.setScalar(G.k);blade.position.set(...G.pos);blade.rotation.set(G.rx||0,0,G.rz||0);const host=G.part&&by[G.part];(host||inner).add(blade);if(!host)free=blade}
  if(b.f.ghost)mat.uniforms.uFade.value=.16;const seed=hashStr(b.key),L=k=>(P[k]||[]).map(m=>m[0]),fv=mat.uniforms.uFace.value;
  const rig=new Rig({inner,seed:seed%97,n:b.nrm,hover:b.hover,mid:(b.top/b.nrm)*.5,gait:GAIT[b.f.torso],persona:personaOf(seed>>>4,b.f.eye),head:by.head,jaw:by.jaw,ears:by.ears,armR:by.armR,armL:by.armL,legA:L('legA'),legB:L('legB'),tails:L('tail'),wingL:by.wingL,wingR:by.wingR,tent:L('tent'),segs:P.seg||[],armWings:b.f.arms==='wings',armed:!!blade&&!free,free,freeY:free?b.grip.pos[1]:0,face:n=>{const q=FACE[n]||FACE[n==='talk'?'normal':''];q&&n!=='normal'?fv.set(q[0],q[1]):fv.set(0,0)}});
  g.userData={mat,key:b.key,f:b.f,inner,blade,rig,top:b.top+b.hover,base:b.f.ghost?.16:0,tick:(t,w=0,q)=>rig.tick(t,w,q)};
  if(b.f.aura){const a=new Geo();a.map=fxUv;a.quad([-.95,-.35,-.25],[.95,-.35,-.25],[.95,1.55,-.25],[-.95,1.55,-.25],'glow',mulc(hex(b.f.aura),.75),{s:-1});const m=new THREE.Mesh(a.build(),glowMat);m.renderOrder=2;m.userData.aura=true;g.add(m);g.userData.aura=m}
  rig.tick(.01,0,true);return g;
}
/* ---------- the ten swords: grip at the origin, blade along +y ---------- */
const swordGeos={};
function swordGeo(id){
  if(swordGeos[id])return swordGeos[id];
  const g=new Geo();g.at(0,0,0);const ST=[.92,.96,1.04],GO=[1,.82,.32];
  /* a ridge-backed blade that follows a path of [x, y, half width] */
  const blade=(P,th=.014,col=ST,cell='steel')=>{for(let i=0;i<P.length-1;i++){const e=(k,s)=>{const p=P[k],a=P[Math.max(0,k-1)],b=P[Math.min(P.length-1,k+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[p[0]+s*dy/l*p[2],p[1]-s*dx/l*p[2],0]},c=(k,z)=>[P[k][0],P[k][1],z*Math.min(1,P[k][2]/.02)];for(const z of[th,-th])for(const s of[-1,1])g.quad(e(i,s),c(i,z),c(i+1,z),e(i+1,s),cell,s<0?col:mulc(col,.8),{n:[s*.5,.3,z>0?.85:-.85],uv:s<0?[0,0,.5,1]:[1,0,.5,1]})}};
  const line=(L,w,n,cx=()=>0,wf=()=>1)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[cx(t),.05+L*t,t===1?0:w*wf(t)]}),hold=(l,r,c,cell='wrap')=>g.limb([0,.05,0],[0,-l,0],r,r*.9,cell,c,{n:6}),ball=(y,r,c=GO)=>g.ellipsoid(0,y,0,r,r,r,'gold',c,{seg:7,ring:4});
  if(id==='gladius'){blade(line(.6,.042,8,()=>0,t=>t>.8?1.05-(t-.8)*4.2:1-.12*Math.sin(t*3.9)));g.box(-.07,.02,-.035,.07,.065,.035,'board',[.7,.46,.28],{back:1});hold(.13,.024,[.92,.86,.7],'plaster');ball(-.16,.042,[.8,.52,.3])}
  if(id==='jian'){blade(line(.78,.026,7,()=>0,t=>t>.9?.6:1-t*.15));g.fan([[-.07,.03,.012],[.07,.03,.012],[.045,.075,.012],[-.045,.075,.012]],'gold',GO,{n:[0,.3,.95]});g.box(-.06,.03,-.02,.06,.06,.02,'gold',GO,{back:1});hold(.16,.019,[.14,.26,.24]);ball(-.18,.028);g.limb([0,-.2,0],[.03,-.34,.02],.006,.022,'fabric',[1,.25,.25],{n:5})}
  if(id==='shamshir'){blade(line(.86,.03,10,t=>.3*t*t,t=>1-t*.35));g.box(-.085,.03,-.016,.085,.055,.016,'gold',GO,{back:1});hold(.12,.02,[.24,.17,.14]);g.limb([0,-.11,0],[-.06,-.15,0],.022,.018,'gold',GO,{n:6,cap:1})}
  if(id==='rapier'){blade(line(.98,.0135,6,()=>0,t=>1-t*.35),.011);for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283;g.quad([Math.sin(a)*.085,.0,Math.cos(a)*.085],[Math.sin(b)*.085,.0,Math.cos(b)*.085],[Math.sin(b)*.03,.06,Math.cos(b)*.03],[Math.sin(a)*.03,.06,Math.cos(a)*.03],'gold',i%2?GO:[.8,.86,.95],{n:[Math.sin(a),.4,Math.cos(a)]})}g.limb([-.11,.03,0],[.11,.03,0],.009,.009,'metal',ST,{n:5});let p=[.08,0,0];for(let i=1;i<=4;i++){const q=[.08*Math.cos(i*.36),-.045*i,0];g.limb(p,q,.008,.008,'metal',ST,{n:4});p=q}hold(.13,.017,[.4,.12,.16]);ball(-.16,.026,ST)}
  if(id==='khopesh'){const P=[[0,.05,.022],[0,.18,.022],[0,.3,.024]];for(let i=0;i<=8;i++){const a=-1.35+i/8*2.5;P.push([.02+Math.cos(a)*.15-.03,.5+Math.sin(a)*.2,i===8?0:.03+.012*Math.sin(i/8*3.1)])}blade(P,.016,[1,.86,.55]);hold(.13,.022,[.2,.32,.5]);ball(-.14,.03);g.limb([0,.04,0],[0,.07,0],.032,.026,'gold',GO,{n:6})}
  if(id==='katana'){blade(line(.92,.024,10,t=>.09*t*t,t=>t>.94?.6:1),.012,[.95,.98,1.08]);g.limb([0,.035,0],[0,.052,0],.062,.062,'gold',[.35,.32,.36],{n:10,cap:1});g.limb([0,.05,0],[0,.08,0],.028,.026,'gold',GO,{n:6});hold(.24,.021,[.32,.42,.86]);ball(-.245,.022,[.3,.28,.32])}
  if(id==='ida'){blade(line(.66,.09,10,()=>0,t=>.32+.68*Math.sin(Math.min(1,t*1.18)**1.5*PI*.62)-(t>.8?(t-.8)*2.6:0)),.015,[.8,.84,.92]);g.limb([0,.06,.016],[0,.5,.016],.008,.003,'gold',GO,{n:4});hold(.13,.024,[.55,.3,.2],'bark');g.ellipsoid(0,-.15,0,.05,.02,.05,'gold',[.85,.6,.35],{seg:8,ring:3});g.limb([0,.03,0],[0,.06,0],.04,.032,'gold',[.85,.6,.35],{n:7})}
  if(id==='macuahuitl'){g.box(-.062,.06,-.018,.062,.76,.018,'board',[.72,.48,.28],{back:1,step:.24});for(const s of[-1,1])for(let i=0;i<7;i++){const y=.09+i*.095;g.tri([s*.06,y,.01],[s*.06,y+.085,.01],[s*.118,y+.042,0],'crystal',[.16,.15,.22],{n:[s*.3,.5,.8]});g.tri([s*.06,y,-.01],[s*.06,y+.085,-.01],[s*.118,y+.042,0],'crystal',[.1,.1,.16],{n:[s*.3,.5,-.8]})}for(const y of[.2,.42,.64])g.quad([-.06,y,.02],[.06,y,.02],[.06,y+.035,.02],[-.06,y+.035,.02],'white',[.95,.35,.25],{n:[0,.3,.95]});g.limb([0,.07,0],[0,-.18,0],.026,.024,'bark',[.6,.4,.24],{n:6});g.limb([0,-.18,0],[.03,-.28,.01],.012,.004,'fabric',[1,.9,.5],{n:4})}
  if(id==='flamberge'){blade(line(1.06,.046,18,t=>Math.sin(t*22)*.016*(t<.94?1:.3),t=>1-t*.25),.015);g.limb([-.17,.05,0],[.17,.05,0],.017,.017,'metal',ST,{n:6,cap:1});for(const s of[-1,1]){g.ellipsoid(s*.18,.05,0,.026,.026,.026,'gold',GO,{seg:6,ring:4});g.limb([s*.045,.16,0],[s*.1,.21,0],.016,0,'metal',ST,{n:4})}hold(.26,.022,[.6,.18,.18]);ball(-.29,.034)}
  if(id==='claymore'){blade(line(1.16,.052,8,()=>0,t=>t>.92?.7:1-t*.22),.018);for(const s of[-1,1]){g.limb([0,.05,0],[s*.19,.13,0],.022,.016,'metal',[.72,.75,.82],{n:6});for(const[a,b]of[[.02,0],[-.02,0],[0,.02],[0,-.02]])g.ellipsoid(s*.205+a,.14+b,0,.015,.015,.012,'metal',[.8,.83,.9],{seg:5,ring:3})}hold(.3,.024,[.3,.42,.28]);ball(-.33,.044,[.75,.78,.85])}
  return swordGeos[id]=g.build();
}
const swordPic=(id,size=96)=>copyOf(propSnap('sw'+id,()=>{const g=swordGeo(id).clone();g.rotateZ(-.72);return g},{y:.32,d:3.3,up:.02,ry:.25}),`width:${size}px;height:${size}px;flex:none`);
const freeModel=g=>{if(g.userData.mat)g.userData.mat.dispose();if(g.userData.aura)g.userData.aura.geometry.dispose()};
/* menu portrait, cached as a small bitmap */
const snaps=new Map();
function monSnap(c,sil){
  const b=monBuild(c),k=b.key+(sil||'')+(c.w||'');let v=snaps.get(k);if(v)return v;
  const m=monModel(c),size=96;if(m.userData.aura)m.userData.aura.visible=false;m.rotation.y=.62;m.userData.rig.persona='cocky';m.userData.rig.seed=0;m.userData.tick(.4,0,true);m.userData.rig.face('');{const t=Math.max(1.25,b.ymax);v=snap(m,size,{y:t*.47,d:1.1+t*2.7})}freeModel(m);const x=v.getContext('2d');
  if(sil){x.globalCompositeOperation='source-in';x.fillStyle=sil;x.fillRect(0,0,size,size)}
  else if(b.f.aura){x.globalCompositeOperation='destination-over';const[r,g,bl]=hex(b.f.aura).map(q=>q*255|0);for(let i=0;i<size;i+=2)for(let j=0;j<size;j+=2){const d=Math.hypot(i-48,j-48)/46;if(d<1&&((i>>1)+(j>>1)*2)%4<(1-d)*4.4){x.fillStyle=`rgba(${r},${g},${bl},.55)`;x.fillRect(i,j,2,2)}}}
  if(b.map.image)snaps.set(k,v);if(snaps.size>220)snaps.delete(snaps.keys().next().value);return v;
}
function propSnap(k,geo,o){let v=snaps.get('p'+k);if(!v){const m=new THREE.Mesh(geo(),plainMat);m.rotation.y=o&&o.ry||.4;v=snap(m,96,o);m.geometry.dispose();snaps.set('p'+k,v)}return v}
function eggGeo(c){const g=new Geo(),f=monBuild(c).f,col=monColors(f);g.at(0,0,0).ellipsoid(0,.55,0,.42,.55,.42,'fur',V=>{const s=Math.sin(V.u[0]*18.8+V.u[1]*3)*Math.cos(V.u[1]*11);return s>.42?col.main:s<-.6?col.acc:[1,.96,.88]},{seg:10,ring:8,flat:0});return g.build()}
function trophyGeo(){const g=new Geo(),G=[1,.82,.25];g.at(0,0,0).box(-.32,0,-.32,.32,.22,.32,'board',[.75,.25,.25]);g.limb([0,.22,0],[0,.5,0],.1,.07,'gold',WHITE,{n:6});g.limb([0,.48,0],[0,1.1,0],.12,.42,'gold',WHITE,{n:8});for(const s of[-1,1]){g.limb([s*.38,1,0],[s*.62,.9,0],.05,.05,'gold',G,{n:4});g.limb([s*.62,.92,0],[s*.52,.66,0],.05,.05,'gold',G,{n:4});g.limb([s*.52,.68,0],[s*.25,.62,0],.05,.05,'gold',G,{n:4})}g.ellipsoid(-.1,.86,.32,.13,.13,.06,'white',[1,.36,.54],{seg:7,ring:4});g.ellipsoid(.1,.86,.32,.13,.13,.06,'white',[.2,.62,1],{seg:7,ring:4});return g.build()}

/* ---------- people ---------- */
const LOOKS=[['#ff5c5c','#f6c79c','#5a3320',null],['#2fa7c9','#8a5a3a','#241a2e',null],['#ffb52e','#f3d1b0','#b5482a','#37477d'],['#6ab04a','#c98d62','#1d1626',null],['#e05a9c','#f8d9bf','#e9c14c',null],['#6a62c9','#a8714a','#3a2030','#ffd23f'],['#3d5a80','#f0c39a','#8a8a94','#ff5c5c'],['#f07b3f','#70462c','#161019',null]].map(l=>({shirt:l[0],skin:l[1],hair:l[2],hat:l[3],pants:'#3a3560',bag:'#c98a4b'}));
const HERO={shirt:'#ffd23f',skin:'#e8b083',hair:'#3d2233',hat:'#ff4f5e',pants:'#2b3a67',bag:'#28b5a5'};
const TANSY={...LOOKS[3],shirt:'#f2f0ff',hair:'#d9d3ea',hat:'#7b55d1'};
const PFACES=['face','face_shut','face_happy','face_shock','face_angry','face_talk'];
function personModel(l,seed=1){
  const g=new THREE.Group(),rt=new THREE.Group(),c=k=>hex(l[k]),mesh=(pv,f,host=rt)=>{const G=new Geo();G.at(-pv[0],-pv[1],-pv[2]);f(G);const m=new THREE.Mesh(G.build(),plainMat);m.position.set(...pv);host.add(m);return m};g.add(rt);
  mesh([0,0,0],G=>{G.limb([0,.3,0],[0,.66,0],.19,.15,'fur',c('shirt'),{n:8,cap:1,flatten:1});G.limb([0,.29,0],[0,.33,0],.185,.192,'fur',c('pants'),{n:8});G.box(-.13,.36,-.27,.13,.62,-.13,'fur',c('bag'),{back:1})});
  const head=mesh([0,.68,0],G=>{G.ellipsoid(0,.9,0,.25,.25,.235,'fur',c('skin'),{seg:10,ring:7});for(const s of[-1,1])G.ellipsoid(s*.25,.88,-.01,.035,.055,.04,'fur',mulc(c('skin'),.93),{seg:6,ring:4});G.ellipsoid(0,.87,.24,.03,.028,.03,'fur',mulc(c('skin'),.92),{seg:6,ring:4});
    G.ellipsoid(0,.93,-.035,.268,.262,.255,'fur',c('hair'),{seg:10,ring:4,lo:.38});G.ellipsoid(0,.9,-.07,.262,.25,.23,'fur',c('hair'),{seg:10,ring:4,rot:-1.1,lo:.1});if(!l.hat)for(const[x,z,h]of[[0,.12,.1],[-.1,.06,.08],[.11,.02,.09],[.02,-.08,.08]])G.limb([x,1.12,z],[x*1.5+.03,1.14+h,z+.05],.07,0,'fur',mulc(c('hair'),1.1),{n:5});if(l.hat){G.ellipsoid(0,.98,-.02,.285,.25,.28,'fur',c('hat'),{seg:10,ring:3,lo:.32});G.fan([[-.19,1.08,.17],[.19,1.08,.17],[.14,1.09,.38],[-.14,1.09,.38]],'fur',mulc(c('hat'),.85),{n:[0,1,.2]})}});
  const faces=PFACES.map(cell=>{const m=mesh([0,.68,0],G=>{for(const s of[-1,0,1]){const a=s*.62,b=a+.31,d=a-.31,p=(q,y)=>[Math.sin(q)*.257,y,Math.cos(q)*.245];G.quad(p(d,.76),p(b,.76),p(b,1.02),p(d,1.02),cell,WHITE,{uv:[(s+1)/3,.12,(s+2)/3,.94],n:[0,.5,.8]})}},head);m.position.set(0,0,0);m.visible=cell==='face';return m});
  const leg=s=>mesh([s*.09,.32,0],G=>{G.limb([s*.09,.33,0],[s*.09,.08,0],.085,.075,'fur',c('pants'),{n:6});G.box(s*.09-.075,0,-.08,s*.09+.075,.09,.13,'fur',[.24,.18,.26])}),arm=s=>mesh([s*.18,.62,0],G=>{G.limb([s*.17,.63,0],[s*.27,.4,.02],.062,.055,'fur',c('shirt'),{n:6});G.ellipsoid(s*.285,.35,.03,.066,.066,.066,'fur',c('skin'),{seg:7,ring:5});G.ellipsoid(s*.24,.355,.075,.024,.03,.024,'fur',c('skin'),{seg:5,ring:3})});
  let cur=0;const rig=new Rig({inner:rt,seed:seed%97,mid:.6,head,legA:[leg(-1)],legB:[leg(1)],armR:arm(-1),armL:arm(1),persona:PERSONAS.filter(p=>p!=='fierce')[seed%5],fids:null,face:n=>{const i=Math.max(0,PFACES.indexOf('face_'+({hurt:'shut',dizzy:'shut'}[n]||n)));if(i!==cur){faces[cur].visible=false;faces[i].visible=true;cur=i}}});
  rig.fids={bouncy:['hop','wave','look','dance'],cocky:['flexing','tap','laugh','look'],sleepy:['yawn','scratch','look'],shy:['look','sneeze','tap'],goofy:['dance','scratch','laugh','shrug']}[rig.persona];
  g.userData={rig,tick:(t,w=0,q)=>rig.tick(t,w,q)};rig.tick(.01,0,true);return g;
}
function personSnap(l,face=''){const k='h'+JSON.stringify(l)+face;let v=snaps.get(k);if(!v){const m=personModel(l);m.rotation.y=.35;m.userData.rig.persona='cocky';m.userData.tick(.4,0,true);m.userData.rig.face(face);v=snap(m,96,{y:.86,d:1.95,up:.12});snaps.set(k,v)}return v}

/* ---------- scenery; g is already placed at the tile ---------- */
const PROPC={meadow:[.38,.72,.26],marsh:[.22,.58,.46],badlands:[.42,.62,.3],storm:[.55,.58,.8],gloom:[.42,.28,.62],frost:[.3,.6,.58]};
function propTree(g,b,v){
  const c=PROPC[b];
  if(b==='meadow'||b==='marsh'&&v===1){g.limb([0,0,0],[.03,.75,0],.12,.08,'bark',[.62,.42,.26],{n:5});g.ellipsoid(0,1.2,0,.6,.58,.58,'leaf',v===1?mulc(c,1.14):c,{seg:7,ring:4,flat:1});g.ellipsoid(.22,.95,.2,.38,.34,.36,'leaf',mulc(c,.86),{seg:6,ring:3,flat:1});if(v===1&&b==='meadow')for(const[x,y,z]of[[.35,1.3,.36],[-.3,1.1,.44],[.02,1.45,.42]])g.ellipsoid(x,y,z,.07,.07,.07,'white',[1,.3,.3],{seg:5,ring:3})}
  else if(b==='marsh'){g.limb([0,0,0],[-.06,.9,0],.13,.07,'bark',[.5,.44,.3],{n:5});g.ellipsoid(0,1.25,0,.55,.34,.52,'leaf',c,{seg:8,ring:3,lo:-.2,flat:1});for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.sin(a)*.5,z=Math.cos(a)*.47;g.quad([x-.15,.5+(i%3)*.12,z*1.08],[x+.15,.5+(i%2)*.14,z*1.08],[x+.17,1.28,z],[x-.17,1.28,z],'tuft',mulc(c,1.05),{uv:[0,1,1,0],sway:0,n:[0,.6,.6]})}}
  else if(b==='badlands'){if(v===2){g.limb([0,0,0],[.04,.85,0],.44,.3,'crack',[.84,.48,.3],{n:6});g.limb([.04,.85,0],[.08,1.4,0],.36,.2,'crack',[.95,.58,.34],{n:6,cap:1})}else{g.limb([0,0,0],[0,1.2,0],.16,.15,'cactus',c,{n:6});g.ellipsoid(0,1.2,0,.15,.15,.15,'cactus',c,{seg:6,ring:3});for(const[s,y]of[[-1,.5],[1,.38]]){g.limb([s*.1,y,0],[s*.38,y+.03,0],.1,.1,'cactus',c,{n:5});g.limb([s*.36,y-.02,0],[s*.38,y+.44,0],.1,.09,'cactus',c,{n:5,cap:1})}g.ellipsoid(0,1.37,0,.08,.06,.08,'white',[1,.45,.6],{seg:5,ring:3})}}
  else if(b==='storm'){if(v===1){g.ellipsoid(0,.24,0,.46,.42,.4,'rock',[.5,.53,.72],{seg:6,ring:3,flat:1});g.limb([.05,.4,.05],[.12,1.1,0],.16,0,'crystal',[1,.86,.26],{n:4})}else for(const[x,z,h,r,q,t]of[[-.12,0,1.45,.22,[.56,.6,.82],.1],[.2,.12,.95,.17,[1,.84,.24],.18],[.05,-.2,.75,.14,[.64,.67,.88],-.1]]){g.limb([x,0,z],[x+t*.5,h*.72,z],r*.8,r,'crystal',q,{n:5});g.limb([x+t*.5,h*.72,z],[x+t,h,z],r,0,'crystal',q,{n:5})}}
  else if(b==='gloom'){g.limb([0,0,0],[.07,.5,0],.13,.1,'bark',[.42,.32,.52],{n:5});g.limb([.07,.5,0],[0,1.05,0],.1,.08,'bark',[.42,.32,.52],{n:5});if(v===1){for(const s of[-1,1]){g.limb([0,.85,0],[s*.34,1.3,.05],.06,0,'bark',[.42,.32,.52],{n:4})}g.limb([0,1.02,0],[.05,1.55,0],.08,0,'bark',[.42,.32,.52],{n:4})}else{g.ellipsoid(0,1.02,0,.6,.5,.58,'cap',v?[.68,.36,.76]:[.42,.32,.72],{seg:8,ring:3,lo:0});g.limb([0,1.0,0],[0,1.03,0],.58,.1,'fur',[.86,.76,.82],{n:8});if(v===0)for(const s of[-1,1])g.quad([s*.1-.035,.72,.13],[s*.1+.035,.72,.13],[s*.1+.035,.86,.12],[s*.1-.035,.86,.12],'white',[1,.9,.4],{s:-1})}}
  else{g.limb([0,0,0],[0,.35,0],.1,.09,'bark',[.5,.36,.3],{n:5});for(const[y,r,h]of[[.25,.56,.62],[.62,.44,.56],[.98,.31,.55]])g.limb([0,y,0],[0,y+h,0],r,0,'pine',mulc(c,v===1?.85:1),{n:7,col2:[1.05,1.1,1.15]})}
}
function propRock(g,b){const c={meadow:[.7,.69,.64],marsh:[.54,.64,.58],badlands:[.78,.46,.3],storm:[.5,.52,.7],gloom:[.42,.36,.56],frost:[.84,.92,.98]}[b];g.ellipsoid(0,.16,0,.38,.36,.33,'rock',c,{seg:6,ring:3,flat:1});g.ellipsoid(.22,.07,.18,.17,.16,.16,'rock',mulc(c,.9),{seg:5,ring:3,flat:1})}
function propGrass(g,b,k){const T={meadow:[.38,.74,.22],marsh:[.16,.6,.5],badlands:[.92,.42,.18],storm:[.96,.8,.14],gloom:[.25,.62,.62],frost:[.5,.78,.9]}[b];for(const[i,z]of[-.3,.02,.34].entries()){const o=(k+i)%2?.05:-.05,h=.46+((k*7+i*3)%4)*.04,c=mulc(T,.86+i*.1);g.quad([-.56+o,-.04,z],[.56+o,-.04,z],[.56+o,h,z-.05],[-.56+o,h,z-.05],'tuft',c,{uv:(k+i)%2?[0,0,1,1]:[1,0,0,1],sway:.045,n:[0,.8,.5]})}}
function propFlower(g){for(const z of[-.18,.2])g.quad([-.4,0,z],[.4,0,z],[.4,.5,z-.1],[-.4,.5,z-.1],'flower',WHITE,{sway:.03,n:[0,.8,.5],uv:z>0?[0,0,1,1]:[1,0,0,1]})}
function propLamp(g){g.limb([0,0,0],[0,.12,0],.15,.1,'metal',[.46,.42,.62],{n:6});g.limb([0,.1,0],[0,1.25,0],.045,.04,'metal',[.46,.42,.62],{n:5});g.limb([0,1.25,0],[0,1.55,0],.1,.16,'white',[1,.92,.6],{n:4,tw:.78,s:-1});g.limb([0,1.55,0],[0,1.72,0],.22,0,'metal',[.46,.42,.62],{n:4,tw:.78})}
function propPlanter(g){g.limb([0,0,0],[0,.32,0],.26,.34,'brick',[.85,.5,.34],{n:4,tw:.785});g.ellipsoid(0,.46,0,.34,.3,.34,'leaf',PROPC.meadow,{seg:6,ring:3,flat:1});for(const[x,y,z,c]of[[-.16,.62,.22,[1,.5,.65]],[.15,.66,.18,[1,1,1]],[.02,.5,.34,[1,.84,.25]]])g.ellipsoid(x,y,z,.06,.06,.06,'white',c,{seg:4,ring:3})}
function propShell(g){g.limb([0,.02,.12],[0,.1,-.14],.16,.02,'sand',[1,.72,.64],{n:6,flatten:1})}
function propFountain(g){const S=[.88,.85,.93];g.limb([0,0,0],[0,.42,0],1.25,1.38,'pave',S,{n:10});g.limb([0,.42,0],[0,.36,0],1.38,1.16,'pave',mulc(S,1.08),{n:10});g.limb([0,.37,0],[0,.38,0],1.16,.05,'water',WHITE,{n:10});g.limb([0,.3,0],[0,1.1,0],.16,.12,'pave',S,{n:6});g.limb([0,1.0,0],[0,1.18,0],.14,.55,'pave',S,{n:8});g.limb([0,1.17,0],[0,1.18,0],.52,.03,'water',WHITE,{n:8});g.ellipsoid(-.13,1.42,0,.23,.23,.2,'white',[1,.36,.54],{seg:7,ring:5});g.ellipsoid(.13,1.42,0,.23,.23,.2,'white',[.2,.62,1],{seg:7,ring:5});for(let i=0;i<6;i++){const a=i/6*6.283+.3,x=Math.sin(a),z=Math.cos(a);g.quad([x*.9-.06,.36,z*.9],[x*.9+.06,.36,z*.9],[x*.52+.05,1.17,z*.52],[x*.52-.05,1.17,z*.52],'white',[.8,.95,1],{s:-1})}}
function propNest(g){const N=9;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1.3)/N*6.283,p=(q,R,y)=>[Math.sin(q)*R,y,Math.cos(q)*R*.85];g.limb(p(a,.78,.08),p(b,.8,.2),.13,.1,'bark',i%2?[.7,.48,.28]:[.56,.36,.2],{n:4,cap:1});g.limb(p(a+.2,.72,.24),p(b+.1,.76,.16),.07,.04,'bark',[.8,.6,.36],{n:4})}g.limb([0,.03,0],[0,.05,0],.72,.02,'hay',WHITE,{n:9})}

/* ---------- buildings; origin is the back-left corner of the footprint ---------- */
function buildingGeo(k){
  const d=BUILD[k],g=new Geo(),W=d.w,D=d.h-.12,dx=Math.floor((d.w-1)/2),wh=1.35;g.at(0,0,0);
  const front=(x0,y0,w,h,cell,col=WHITE,z=D+.03)=>g.quad([x0,y0,z],[x0+w,y0,z],[x0+w,y0+h,z],[x0,y0+h,z],cell,col,{n:[0,.3,.95]});
  const board=(cx,cy,z,cell,s=1.15)=>g.quad([cx-s/2,cy-s/2,z],[cx+s/2,cy-s/2,z],[cx+s/2,cy+s/2,z],[cx-s/2,cy+s/2,z],cell,WHITE,{n:[0,.6,.8]});
  if(k==='stadium'){
    const N=16,cx=W/2,cz=D/2,p=(i,r,y)=>{const a=(i+.5)/N*6.283;return[cx+Math.sin(a)*r*W/2,y,cz+Math.cos(a)*r*D/2]};
    for(let i=0;i<N;i++){const o=[Math.sin((i+1)/N*6.283),.2,Math.cos((i+1)/N*6.283)];g.quad(p(i,1,0),p(i+1,1,0),p(i+1,1.02,1.15),p(i,1.02,1.15),'arch',[.98,.93,.84],{n:o});g.quad(p(i,1.02,1.15),p(i+1,1.02,1.15),p(i+1,1.06,2.2),p(i,1.06,2.2),'arch',[.98,.93,.84],{n:o});g.quad(p(i,1.06,2.2),p(i+1,1.06,2.2),p(i+1,.98,2.42),p(i,.98,2.42),'fabric',WHITE,{n:[0,1,0]});g.quad(p(i,.52,.9),p(i+1,.52,.9),p(i+1,.98,2.42),p(i,.98,2.42),'crowd',WHITE,{n:[-o[0]*.5,.8,-o[2]*.5]});g.tri(p(i,.52,.9),p(i+1,.52,.9),[cx,.9,cz],'grass',[.5,.82,.36],{n:[0,1,0]});
      if(i%2===0){const q=p(i,1.02,2.3);g.limb(q,[q[0],3.3,q[2]],.035,.03,'metal',[.6,.56,.7],{n:3});g.tri([q[0],3.3,q[2]],[q[0],2.95,q[2]],[q[0]+.55,3.12,q[2]+.05],'white',[[1,.35,.38],[1,.83,.25],[.25,.68,.85]][i%3],{n:[0,.5,.8]})}}
    g.box(cx-1.15,0,D-.6,cx+1.15,2.15,D+.02,'plaster',[1,.84,.3]);front(cx-1,0,1,1.35,'door',[.5,.44,.78],D+.05);front(cx,0,1,1.35,'door',[.5,.44,.78],D+.05);g.fan([[cx-1.35,2.15,D+.05],[cx+1.35,2.15,D+.05],[cx,2.85,D+.05]],'shingle',[1,.36,.36],{n:[0,.4,.9]});g.ellipsoid(cx-.14,2.42,D+.1,.17,.17,.06,'white',[1,.36,.54],{seg:7,ring:4});g.ellipsoid(cx+.14,2.42,D+.1,.17,.17,.06,'white',[.2,.62,1],{seg:7,ring:4});for(const s of[-1,1])front(cx+s*1.7-.3,.2,.6,1.5,'fabric',WHITE,D*.93+.2);return g.build();
  }
  const S={smith:['brick',[.66,.62,.68],[.36,.34,.42]],arcade:['metal',[.42,.24,.62],[.95,.25,.5]],rest:['plaster',[1,.94,.86],[.95,.38,.4]],shop:['plaster',[.99,.93,.8],[.2,.6,.82]],ranch:['board',[.86,.32,.25],[.55,.36,.24]],fusion:['metal',[.92,.9,1],[.52,.38,.85]],factory:['brick',[.86,.76,.66],[.9,.5,.2]],house:['plaster',[1,.94,.86],[[.32,.7,.44],[.32,.7,.44]][0]]}[k];
  g.box(.12,0,.15,W-.12,wh,D,S[0],S[1],{open:1});
  if(k==='fusion'){g.ellipsoid(W/2,wh-.05,D/2,W/2,1.55,D/2+.05,'metal',S[2],{seg:12,ring:4,lo:0});g.limb([W/2,2.8,D/2],[W/2,3.5,D/2],.06,.03,'metal',[.8,.8,.9],{n:4});g.ellipsoid(W/2,3.55,D/2,.14,.14,.14,'white',[.5,1,.9],{seg:6,ring:4,s:-1});board(W/2,1.98,D+.06,'s_fusion')}
  else if(k==='arcade'){g.box(.12,wh,.15,W-.12,wh+.85,D,'metal',S[1]);for(let i=0;i<W*2;i++){const c=[[1,.3,.45],[1,.85,.3],[.3,.9,1]][i%3];g.quad([.14+i*.5,wh+.02,D+.05],[.5+i*.5,wh+.02,D+.05],[.5+i*.5,wh+.14,D+.05],[.14+i*.5,wh+.14,D+.05],'white',c,{s:-1});g.quad([.14+i*.5,wh+.72,D+.05],[.5+i*.5,wh+.72,D+.05],[.5+i*.5,wh+.84,D+.05],[.14+i*.5,wh+.84,D+.05],'white',c,{s:-1})}board(W/2,wh+.62,D+.14,'s_arcade',1.2);for(const x of[.5,W-1.25])g.quad([x,wh+.22,D+.05],[x+.75,wh+.22,D+.05],[x+.75,wh+.66,D+.05],[x,wh+.66,D+.05],'slots',WHITE,{s:-1})}
  else if(k==='factory'){for(let i=0;i<3;i++){const x=i*W/3,e=x+W/3;for(let q=0;q<3;q++){const z0=.05+q*D/3,z1=.05+(q+1)*D/3;g.quad([x,wh,z1],[e,wh+.75,z1],[e,wh+.75,z0],[x,wh,z0],'shingle',S[2],{n:[-.5,.85,.1]})}g.tri([x,wh,D+.03],[e,wh,D+.03],[e,wh+.75,D+.03],'brick',S[1],{n:[0,.3,.95]});g.quad([e,wh,D],[e,wh,.1],[e,wh+.75,.1],[e,wh+.75,D],'window',WHITE,{n:[1,0,0]})}for(const x of[.9,1.7]){g.limb([x,wh,.8],[x,3.4,.8],.26,.2,'brick',[.8,.5,.42],{n:6});g.limb([x,3.35,.8],[x,3.55,.8],.27,.27,'metal',[.5,.46,.55],{n:6,cap:1})}board(W/2,2.0,D+.1,'s_factory')}
  else if(k==='ranch'){const pr=[[-.2,wh-.05],[.7,wh+.95],[W/2,wh+1.45],[W-.7,wh+.95],[W+.2,wh-.05]];for(let i=0;i<4;i++)for(let q=0;q<3;q++){const[a,b]=pr[i],[c,e]=pr[i+1],z0=-.05+q*(D+.25)/3,z1=-.05+(q+1)*(D+.25)/3;g.quad([a,b,z1],[c,e,z1],[c,e,z0],[a,b,z0],'shingle',S[2],{n:[(b-e)*.7,.85,.2]})}g.fan([[.12,wh,D],[W-.12,wh,D],[W-.75,wh+.9,D],[W/2,wh+1.35,D],[.75,wh+.9,D]],'board',S[1],{n:[0,.3,.95]});board(W/2,wh+.55,D+.08,'s_ranch',1.05)}
  else{const o=.22,rh=k==='house'?1.05:1.2;const z1=D+o,z0=-.1,x0=-o+.1,x1=W+o-.1,m0=[x0+.9,wh+rh,(z0+z1)/2],m1=[x1-.9,wh+rh,(z0+z1)/2],y=wh-.08,N=W;for(let i=0;i<N;i++)for(let q=0;q<2;q++){const L=(t,v)=>[x0+(x1-x0)*t+((m0[0]+(m1[0]-m0[0])*t)-(x0+(x1-x0)*t))*v,y+(wh+rh-y)*v,z1+(m0[2]-z1)*v];g.quad(L(i/N,q/2),L((i+1)/N,q/2),L((i+1)/N,(q+1)/2),L(i/N,(q+1)/2),'shingle',S[2],{n:[0,.75,.66]})}
    g.tri([x0,y,z0],[x0,y,z1],m0,'shingle',S[2],{n:[-.7,.7,0]});g.tri([x1,y,z1],[x1,y,z0],m1,'shingle',S[2],{n:[.7,.7,0]});g.quad([x1,y,z0],[x0,y,z0],m0,m1,'shingle',S[2],{n:[0,.7,-.7]});if(k==='rest'||k==='shop'||k==='smith')board(W/2,wh+.62,D+.1,'s_'+k);if(k==='smith'){g.box(.35,wh+.2,.4,1.15,2.95,1.2,'brick',[.6,.5,.5]);g.limb([W-.3,0,D+.35],[W-.3,.35,D+.35],.16,.2,'board',[.6,.42,.28],{n:8,cap:1});g.box(W-.62,.35,D+.22,W+.02,.52,D+.48,'metal',[.42,.42,.5],{back:1})}if(k==='shop')for(let i=0;i<W;i++)g.quad([i+.05,wh-.42,D+.55],[i+1-.05,wh-.42,D+.55],[i+.95,wh-.05,D+.02],[i+.05,wh-.05,D+.02],'fabric',WHITE,{n:[0,.8,.5]});if(k==='house'){g.box(W-.95,wh+.5,.7,W-.6,wh+1.35,1.05,'brick',[.8,.5,.42])}}
  front(dx+.08,0,.84,1.12,'door',{rest:[.95,.42,.42],shop:[.6,.42,.28],ranch:[1,.95,.86],fusion:[.35,.85,.78],factory:[.5,.42,.72],smith:[.5,.4,.36],arcade:[.95,.85,.35],house:[.8,.5,.32]}[k]);
  for(let x=0;x<W;x++)if(x!==dx&&(k!=='house'||x===W-1)&&!(k==='ranch'&&x===0))g.quad([x+.18,.42,D+.03],[x+.82,.42,D+.03],[x+.82,1.04,D+.03],[x+.18,1.04,D+.03],'window',WHITE,{n:[0,.3,.95],s:-2});
  return g.build();
}
function propStatue(g){g.limb([0,0,0],[0,.5,0],.62,.52,'pave',[.8,.78,.86],{n:8,cap:1});g.box(-.36,.5,-.36,.36,.78,.36,'pave',[.86,.84,.92]);const c=[.78,.82,.86];g.limb([-.12,.78,0],[-.1,1.2,.03],.1,.09,'rock',c,{n:6});g.limb([.12,.78,0],[.1,1.2,-.03],.1,.09,'rock',c,{n:6});g.ellipsoid(0,1.45,0,.24,.34,.18,'rock',c,{seg:8,ring:5});g.ellipsoid(0,1.98,.02,.24,.23,.23,'rock',c,{seg:9,ring:6});for(const s of[-1,1])g.limb([s*.13,2.1,0],[s*.17,2.42,-.02],.09,0,'rock',c,{n:4});g.limb([0,1.92,.2],[0,1.88,.42],.09,.05,'rock',c,{n:6});g.limb([-.24,1.6,0],[-.5,2.0,.1],.08,.07,'rock',c,{n:6});g.limb([-.5,1.9,.1],[-.6,3.0,.18],.05,0,'metal',[1,.85,.4],{n:4});g.limb([.24,1.6,0],[.34,1.24,.14],.08,.07,'rock',c,{n:6})}
function propBench(g){for(const x of[-.7,.7])g.box(x-.05,0,-.16,x+.05,.3,.2,'metal',[.4,.4,.5],{back:1});g.box(-.85,.3,-.18,.85,.38,.24,'board',[.8,.56,.34],{back:1});g.quad([-.85,.42,-.2],[.85,.42,-.2],[.85,.78,-.28],[-.85,.78,-.28],'board',[.8,.56,.34],{n:[0,.4,.9]})}
function propStall(g,v){const c=[[.9,.35,.35],[.3,.6,.85],[.95,.7,.25]][v%3];for(const x of[-.85,.85])for(const z of[-.42,.42])g.limb([x,0,z],[x,z>0?1.35:1.65,z],.04,.04,'bark',[.6,.42,.28],{n:4});g.box(-.9,0,.1,.9,.58,.5,'board',[.75,.52,.32]);for(let i=0;i<4;i++)g.quad([-1+i*.5,1.28,.72],[-.5+i*.5,1.28,.72],[-.5+i*.5,1.72,-.5],[-1+i*.5,1.72,-.5],'white',i%2?[.96,.94,.9]:c,{n:[0,.85,.5]});for(let i=0;i<9;i++)g.ellipsoid(-.7+(i%5)*.35,.64+(i>4?.09:0),.22+(i>4?.0:.13),.09,.08,.09,'white',[[1,.35,.3],[1,.8,.25],[.55,.8,.3],[1,.55,.2]][(i+v)%4],{seg:6,ring:4})}
function propTable(g){g.limb([0,0,0],[0,.45,0],.06,.05,'metal',[.6,.6,.7],{n:5});g.limb([0,.45,0],[0,.5,0],.42,.42,'board',[.9,.7,.46],{n:9,cap:1});g.limb([0,.5,0],[0,1.5,0],.025,.025,'metal',[.8,.8,.88],{n:4});for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283;g.tri([Math.sin(a)*.82,1.35,Math.cos(a)*.82],[Math.sin(b)*.82,1.35,Math.cos(b)*.82],[0,1.72,0],'white',i%2?[1,.98,.92]:[1,.45,.5],{n:[Math.sin(a)*.6,.8,Math.cos(a)*.6]})}for(const s of[-1,1])g.limb([s*.68,0,.1],[s*.68,.28,.1],.15,.17,'board',[.7,.5,.34],{n:7,cap:1})}
function propHedge(g){g.box(-.5,0,-.3,.5,.62,.3,'leaf',PROPC.meadow,{back:1})}
function propBigFountain(g){propFountain(g);for(let i=0;i<10;i++){const a=i/10*6.283,x=Math.sin(a)*1.9,z=Math.cos(a)*1.9;g.limb([x,0,z],[x,.26,z],.13,.16,'pave',[.86,.83,.92],{n:6,cap:1})}}
const DECOR={fountain:propFountain,bigfountain:propBigFountain,statue:propStatue,bench:propBench,stall:propStall,table:propTable,hedge:propHedge};
const buildGeos={};const buildMesh=k=>new THREE.Mesh(buildGeos[k]||(buildGeos[k]=buildingGeo(k)),worldMat);
/* a ring with a square-cut stone; lies flat, radius 1 */
function torusGeo(k,tube=.085){
  const g=new Geo(),gold=k==='gring',N=16,M=5,col=gold?[1,.84,.36]:[.86,.92,1],cell=gold?'gold':'metal';g.at(0,0,0);const p=(i,j)=>{const a=i/N*6.28318,b=j/M*6.28318,R=1+Math.cos(b)*tube;return[Math.sin(a)*R,Math.sin(b)*tube*1.35,Math.cos(a)*R]},nn=(i,j)=>{const a=(i+.5)/N*6.28318,b=(j+.5)/M*6.28318;return[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]};
  for(let i=0;i<N;i++)for(let j=0;j<M;j++)g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),cell,mulc(col,i%2?1:.86),{n:nn(i,j)});
  const s=tube*2.1;g.ellipsoid(0,0,1+tube,s,s*1.15,s,'white',gold?[1,.25,.4]:[.35,.75,1],{seg:4,ring:2,flat:1});return g.build();
}
const ringPic=k=>copyOf(propSnap('ring'+k,()=>{const g=torusGeo(k,.2).clone();g.scale(.5,.5,.5);g.rotateX(1.05);return g},{y:.02,d:3.1,up:.1,ry:.35}),'width:46px;height:46px;flex:none');
const ITEMGEO={};function itemMesh(k){const key=k==='chip'?'chip':k==='coins'?'coins':k==='ring'||k==='gring'?k:'bag';if(key===k&&k.endsWith('ring')&&!ITEMGEO[key]){const g=torusGeo(k,.24);g.scale(.24,.24,.24);g.rotateX(1.2);g.translate(0,.3,0);ITEMGEO[key]=g}if(!ITEMGEO[key]){const g=new Geo();g.at(0,0,0);if(key==='chip'){g.box(-.2,.12,-.05,.2,.52,.05,'metal',[.62,.46,1],{back:1});g.quad([-.13,.2,.06],[.13,.2,.06],[.13,.44,.06],[-.13,.44,.06],'gold',WHITE,{s:-1})}else if(key==='coins')for(const[x,z,h]of[[-.12,0,.12],[.14,.06,.2],[.02,-.14,.3]])g.limb([x,0,z],[x,h,z],.13,.13,'gold',WHITE,{n:7,cap:1});else{g.ellipsoid(0,.2,0,.22,.2,.2,'fur',[1,.5,.36],{seg:7,ring:4});g.limb([0,.34,0],[0,.5,0],.08,.15,'fur',[1,.6,.44],{n:6});g.limb([0,.36,0],[0,.4,0],.1,.1,'white',WHITE,{n:6})}ITEMGEO[key]=g.build()}return new THREE.Mesh(ITEMGEO[key],plainMat)}
