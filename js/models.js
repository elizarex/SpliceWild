/* Low-poly models: monsters built from their genes, people, buildings, scenery */
const TONE={vivid:[78,56],deep:[58,38],earth:[38,52],pale:[60,77],steel:[16,60],neon:[100,60]};
const PI=Math.PI;
/* how far gone the monsters are: 0 furry and friendly, 1 uneasy, 2 warped, 3 brutal (the league final has begun).
   formHold pins it for a film; null lets the story decide */
let formHold=null;
const monForm=()=>{if(formHold!=null)return formHold;if(window.FORM_TEST!=null)return window.FORM_TEST;if(typeof S==='undefined'||!S||mode==='title'||S.end==='hold')return 0;if(S.made&&S.made.brutal)return 3;const d=dread();return d>2?2:d>0?1:0};
let formStale=0;const formWatch=n=>{if(!formStale&&n!==monForm()&&mode==='world'&&typeof clearEnts==='function'){formStale=1;setTimeout(()=>{formStale=0;if(mode==='world')clearEnts()},0)}};

/* ---------- monster skin: body coat, face, blinking face, plain fur, head coat, plating (64px each) ---------- */
function monColors(f){const fm=f.form|0;let[s,l]=TONE[f.tone];if(!fm&&typeof TONE_SOFT!=='undefined'&&TONE_SOFT[f.tone])[s,l]=TONE_SOFT[f.tone];s*=fm>1?.7:.88;l*=fm>2?.72:fm>1?.82:.96;const H=f.hue,H2=f.hue2;return{main:rgb(H,s,l),far:rgb(H,s,l-13),lite:rgb(H,s*.9,Math.min(90,l+10)),pale:rgb(H+8,s*.65,Math.min(93,l+28)),acc:rgb(H2,Math.max(42,s),clamp(l+4,40,60)),accD:rgb(H2,Math.max(40,s),clamp(l-12,28,52)),ink:rgb(H,48,11),iris:rgb(H2,78,46),cloth:rgb(H2+150,62,48),cloth2:rgb(H2+150,62,34)}}
const MUZZLE=['canine','feline','dragon','deer','rodent','avian','insect','maw'];
function skin(f){
  const clean=typeof anSkin==='function',fm=f.form|0,flesh=mixc([.5,.33,.32],monColors(f).main,.3),C=monColors(f),r=makeRng(hashStr(f.torso+f.pat+Math.round(f.hue2))),n=noise2('fur'),spots=Array.from({length:13},()=>[r()*64,r()*56,3.6+r()*5]),stars=Array.from({length:26},()=>[r()*64,r()*64,.7+r()*1.3]);
  const plate=(x,y)=>{if(!f.met)return 1;const fy=y%16,fx=x%21.34,e=Math.min(fy,16-fy,fx,21.34-fx);return(.66+.34*smooth(.1,1.7,e))*(1+.14*smooth(9,2,fy))+.3*dot2(fx,fy,4,4,1.3,.6)};
  const coat=head=>(x,y)=>{
    let c=C.main;const fx=(x-32)/32,fy=y/64,bd=Math.hypot(fx/.4,(fy-.66)/.42),belly=smooth(1.08,.9,bd);
    if(f.pat==='spots'){let k=0;for(const[a,b,q]of spots)k=Math.max(k,dot2(Math.min(Math.abs(x-a),64-Math.abs(x-a)),y,0,b,q,1));c=mixc(c,C.acc,k)}
    else if(f.pat==='stripes'){if((head?fy<.52:fy<.82)&&(!head||Math.abs(fx)>.2||fy<.2)&&!(Math.abs(fx)<.24&&!head)){const q=((x+Math.sin(y*.35)*2.5+64)%16),w=5+(.6-fy)*3.2;c=mixc(c,C.accD,smooth(w+.8,w-.8,q)*smooth(-.8,.8,q)*smooth(head?.52:.82,head?.46:.74,fy))}}
    else if(f.pat==='mask')c=head?mixc(c,C.acc,smooth(1.1,.92,Math.hypot(fx/.5,(fy-.48)/.22))):mixc(c,C.pale,belly);
    else if(f.pat==='patch'){const e=32+Math.sin(y*.42)*3;c=mixc(C.acc,c,smooth(e-.7,e+.7,x));if(Math.abs(x-e)<1.5&&(y%6)<3.8||x<1.4||x>62.6)c=C.ink}
    else if(f.pat==='galaxy'){const g=(Math.sin(x*.12+y*.07)+Math.sin(y*.13-x*.05))*.25+.5;c=mixc(rgb(f.hue2+60,75,15),rgb(f.hue2-40,85,42),g);for(const[a,b,q]of stars)c=mixc(c,(a*7|0)%3?[1,1,1]:[1,.9,.45],Math.max(0,1-Math.hypot(x-a,y-b)/q));return c}
    else if(f.pat==='socks'&&head)c=mixc(C.acc,c,smooth(.19,.25,fy));
    if(BEAST.pat[f.pat])c=BEAST.pat[f.pat](x,y,C,head)||c;
    if(f.pat==='belly'||f.pat==='socks')c=mixc(c,C.pale,head?smooth(.56,.66,fy)*smooth(.56,.44,Math.abs(fx)):belly);
    const pn=Math.min(Math.abs(y-20.5+Math.abs(fx)*5),Math.abs(y-43.5+Math.abs(fx)*7)),gr=n.f(x/2,y/2,16,16);if(fm>1){const b=n.f(x/2,y/2,5,3);c=mixc(c,flesh,smooth(.56,.64,b)*.85);if(Math.abs(b-.57)<.02)c=mulc(c,.5)}const lk=(y+Math.abs(((x+((y>>3)&1)*4)%8)-4)*1.2)%8;if(fm>1&&head&&fy>.6&&n.f(x/2,y/2,9,5)>.5+Math.abs(fx)*.5)c=mixc(c,[.3,.04,.05],smooth(.6,.9,fy)*.7);if(clean)return mulc(c,1.04-fy*fy*.14);return mulc(c,(.84+n.f(x/2,y/2,8,5)*.2+(gr>.72?-.12:gr<.24?.07:0)+(1-fy)*.16-fy*fy*.26)*(fm||f.met?(pn<.75?.66:pn<1.7?1.1:1):.9+lk*.024)*plate(x,y));
  };
  const body=coat(false),hd=coat(true);if(clean)return anSkin(f,C,body,hd);const faces=Object.keys(FACE).map(k=>[FACE[k],paintFace(f,C,k)]);
  const fur=(x,y)=>mulc(WHITE,.9+n.f(x/2,y/2,6,4)*.12+n.f(x/2,y/2,14,7)*.07),pl=(x,y)=>{const e=Math.min(x%16,16-x%16,y%16,16-y%16);return mulc(WHITE,(.64+.34*smooth(.1,1.8,e))*(1+.12*smooth(10,2,y%16))+.22*dot2(x%16,y%16,4,4,1.4,.7))},S4=[.25,.75];
  return texture(256,192,(d,W)=>{const put4=(X,Y,x,y,g)=>{let r=0,q=0,b=0;for(const u of S4)for(const v of S4){const c=g(x+u,y+v);r+=clamp01(c[0]);q+=clamp01(c[1]);b+=clamp01(c[2])}const i=(Y*W+X)*4;d[i]=r*63.75;d[i+1]=q*63.75;d[i+2]=b*63.75;d[i+3]=255};
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){put4(x,y,x,y,body);put4(x,64+y,x,y,fur);put4(64+x,64+y,x,y,hd);put4(128+x,64+y,x,y,pl)}
    for(const[[cx,cy],p]of faces)for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=((cy*64+y)*W+cx*64+x)*4,j=(y*64+x)*4;d[i]=p[j]*255;d[i+1]=p[j+1]*255;d[i+2]=p[j+2]*255;d[i+3]=p[j+3]*255}},false,{aniso:2});
}
/* where each expression sits on the skin sheet, in panels */
const FACE={normal:[1,0],shut:[2,0],hurt:[3,0],happy:[3,1],angry:[0,2],shock:[1,2],dizzy:[2,2]};
const SKIN={body:[0,0],face:[64,0],fur:[0,64],head:[64,64],plate:[128,64]};
const skinUv=(cell,u,v)=>{const c=SKIN[cell]||SKIN.fur;return[(c[0]+.5+clamp01(u)*63)/256,(c[1]+.5+clamp01(v)*63)/192]};
/* draws in a 64 x 64 space at three times the size, then averages down: soft edges, no stair steps. Returns RGBA floats */
function paintFace(f,C,mode){
  const rd=v=>v,fm=f.form|0;if(fm>1&&mode==='happy')mode='normal';
  const shut=mode==='shut',done=()=>{const o=new Float32Array(16384);for(let y=0;y<64;y++)for(let x=0;x<64;x++){let r=0,g=0,b=0,n=0;for(let j=0;j<Z;j++)for(let i=0;i<Z;i++){const c=p[(y*Z+j)*N+x*Z+i];if(c){r+=c[0];g+=c[1];b+=c[2];n++}}const k=(y*64+x)*4;if(n){o[k]=clamp01(r/n);o[k+1]=clamp01(g/n);o[k+2]=clamp01(b/n);o[k+3]=n/(Z*Z)}else{o[k]=clamp01(C.main[0]);o[k+1]=clamp01(C.main[1]);o[k+2]=clamp01(C.main[2])}}return o};
  const Z=3,N=64*Z,p=new Array(N*N).fill(null),disc=(x,y,a,b,c)=>{x=(x+.5)*Z;y=(y+.5)*Z;a=(a+.35)*Z;b=(b+.35)*Z;for(let j=Math.max(0,Math.floor(y-b));j<=Math.min(N-1,y+b);j++)for(let i=Math.max(0,Math.floor(x-a));i<=Math.min(N-1,x+a);i++)if(((i+.5-x)/a)**2+((j+.5-y)/b)**2<=1)p[j*N+i]=c},rect=(x,y,w,h,c)=>{const x1=Math.min(N,Math.round((x+w)*Z)),y1=Math.min(N,Math.round((y+h)*Z));for(let j=Math.max(0,Math.round(y*Z));j<y1;j++)for(let i=Math.max(0,Math.round(x*Z));i<x1;i++)p[j*N+i]=c},W=[1,1,1],K=C.ink,muz=MUZZLE.includes(f.head);
  if(f.head==='robot'){rect(5,12,54,24,[.05,.08,.14]);rect(5,12,54,1,[.5,.6,.7]);const g=mixc(C.iris,W,.35);
    if(['happy','hurt','dizzy','shock'].includes(mode)){const G=(x,s)=>{for(let i=-6;i<=6;i++){if(mode==='happy')rect(x+i,20+Math.abs(i),1,4,g);if(mode==='hurt')rect(x+i,24+rd((s<0?i-6:-i-6)*.5)*1,1,3,g),rect(x+i,24-rd((s<0?i-6:-i-6)*.5),1,3,g);if(mode==='dizzy')rect(x+i,24+i,2,3,g),rect(x+i,24-i,2,3,g)}if(mode==='shock'){disc(x,24,8,9,g);disc(x,24,5.5,6.5,[.05,.08,.14]);rect(x-1,23,3,3,g)}};if(f.eye==='cyclops')G(32,-1);else{G(19,-1);G(45,1)}for(let i=0;i<7;i++)rect(19+i*4,mode==='happy'?46-Math.abs(i-3):44,2,7,K);return done()}
    const e=(x,s)=>{if(shut){rect(x-6,24,12,2,g);return}if(f.eye==='fierce'||mode==='angry')for(let i=0;i<12;i++)rect(x-6+i,18+rd((s<0?i:11-i)*.4),1,8,g);else if(f.eye==='sleepy')rect(x-6,24,12,5,g);else if(f.eye==='dot')rect(x-2,21,5,5,g);else if(f.eye==='lash'){rect(x-6,21,12,8,g);rect(x-2,22,4,6,[.05,.08,.14]);for(let i=0;i<3;i++)for(let j=0;j<4;j++)rect(x+s*(5-i*4+j),19-j-i,2,2,g)}else if(f.eye==='star'){rect(x-1,17,3,14,[1,.9,.36]);rect(x-6,22,13,3,[1,.9,.36])}else{rect(x-6,17,12,13,g);rect(x-3,20,6,7,[.05,.08,.14]);rect(x-5,18,3,3,W)}};
    if(f.eye==='cyclops'){if(shut)rect(20,24,24,2,g);else{disc(32,24,9,9,g);disc(32,24,4,4,[.05,.08,.14]);rect(27,18,3,3,W)}}else{e(19,-1);e(45,1);if(f.eye==='tri'&&!shut)rect(29,14,6,6,g)}
    for(let i=0;i<7;i++)rect(19+i*4,44,2,7,K);return done()}
  const eye=(x,y,s,side)=>{
    const lash=(y0,k)=>{for(let q=0;q<3;q++)for(let i=0;i<5-q;i++){const d=side||(q-1);rect(rd(x+(side?d*(s*.98-q*3.2+i*.9):(q-1)*s*.8+d*i*.6)),rd(y0-(side?q*2.1:-Math.abs(q-1)*2)+k*i*.95),2,2,K)}};
    if(f.eye==='lash'&&(shut||mode==='happy'))lash(shut?y+4:y+1,shut?1:-1);
    if(shut){for(let i=-s;i<=s;i++)rect(rd(x+i),rd(y+(1-(i/s)**2)*3),1,2,K);return}
    if(mode==='happy'){for(let i=-s;i<=s;i++)rect(rd(x+i),rd(y+2-(1-(i/s)**2)*s*.95),1,4,K);return}
    if(mode==='hurt'){for(let i=0;i<=s*1.3;i++){const X=x-side*(-s*.65+i)*-1,q=i*.62;const px=side<=0?x-s*.7+i:x+s*.7-i;const h=(s*1.3-i)*.62;rect(rd(px),rd(y-h),2,3,K);rect(rd(px),rd(y+h),2,3,K)}return}
    if(mode==='dizzy'){for(let a=0;a<17;a+=.12){const r=a/17*s*1.05;rect(rd(x+Math.cos(a)*r),rd(y+Math.sin(a)*r),2,2,K)}return}
    if(mode==='shock'){disc(x,y-1,s*1.18,s*1.4,K);disc(x,y-1,s*1.18-1.8,s*1.4-1.8,W);disc(x-side,y,s*.3,s*.36,K);return}
    if(BEAST.eye[f.eye]&&(fm<2||LITFACE.has(f.eye)||f.eye==='button')){BEAST.eye[f.eye](x,y,s,side,{disc,rect,C,W,K,mode});return}
    if(fm>1&&!LITFACE.has(f.eye)&&f.eye!=='button'){const q=f.eye==='cyclops'?.8:1;disc(x,y+1,s*1.2*q,s*1.3*q,[.03,.01,.02]);for(let i=0;i<3;i++)rect(x-3+i*2.6,y+s*.9,1.3,4+((i*7+(side>0?2:0))%5)*2.2,[.1,.01,.02]);const g=mixc(C.iris,[1,.82,.5],.6),r=s*(side<0?.2:.3)*(mode==='angry'?1.3:1);disc(x-side*1.5,y+(side<0?1:-1),r,r,g);disc(x-side*1.5,y+(side<0?1:-1),r*.4,r*.4,[1,1,1]);return}
    if(!fm&&(!BEAST.eye[f.eye])&&f.eye!=='star'&&f.eye!=='dot'){const a=s*1.04,b=s*1.2,cy=f.eye==='sleepy'&&mode!=='angry'?1.5:0;disc(x,y,a,b,K);disc(x,y,a-1.3,b-1.3,W);disc(x-side*.9,y+.8,s*.74,s*.94,mulc(C.iris,.62));disc(x-side*.9,y+2,s*.62,s*.72,mixc(C.iris,W,.12));disc(x-side*.9,y+1,s*.38,s*.56,K);disc(x-s*.32,y-s*.36,s*.27,s*.3,W);disc(x+s*.3,y+s*.42,s*.13,s*.13,W);if(f.eye==='lash'){lash(y-s*.75,-1);return}if(f.eye==='sleepy'||f.eye==='fierce'||mode==='angry')for(let i=-s-2;i<=s+2;i++){const an=mode==='angry'?.42:f.eye==='fierce'?.12:0,t=y-s*(f.eye==='sleepy'?.3:f.eye==='fierce'&&mode!=='angry'?.86:.72)-i*side*an;rect(x+i,y-s*1.5,1.2,Math.max(0,t-(y-s*1.5)),null);rect(x+i,t-1,1.2,2.6,K)}return}
    if(f.eye==='dot'&&!fm){disc(x,y,s*.72,s*.9,K);disc(x-s*.22,y-s*.28,s*.24,s*.26,W);disc(x+s*.2,y+s*.3,s*.11,s*.11,W);return}
    if(f.eye==='dot'){disc(x,y,s*.8,s*.92,mulc(C.ink,.8));disc(x,y,s*.66,s*.78,K);disc(x-side,y+.5,1.5,1.5,[.92,.2,.16]);return}
    if(f.eye==='star'){disc(x,y,s*1.05,s*1.15,K);for(let j=-s;j<=s;j++)for(let i=-s;i<=s;i++){const r=Math.hypot(i,j)/s,a=Math.atan2(j,i);if(r<.36+.42*Math.max(0,Math.cos(a*5+PI/2)))rect(rd(x+i),rd(y+j),1,1,[1,.9,.36])}return}
    disc(x,y,s*.98,s*1.16,K);disc(x,y,s*.98-1.5,s*1.16-1.5,f.eye==='fierce'||f.eye==='tri'||f.eye==='cyclops'?mixc(C.ink,C.iris,.16):[.93,.92,.88]);for(let q=0;q<7;q++){const a=q*.9+x,b=s*.86;for(let i=0;i<5;i++)rect(x+Math.cos(a)*b*(1-i*.11),y+Math.sin(a)*b*(1-i*.11)+(i%2),1.1,1.1,[.62,.14,.14])}disc(x-side*(side<0?2.4:-1),y+(side<0?-.8:1),s*.34,s*.38,mulc(C.iris,.9));disc(x-side*(side<0?2.4:-1),y+(side<0?-.8:1),s*.11,s*.13,K);disc(x-s*.3,y-s*.36,s*.12,s*.12,W);
    if(f.eye==='lash'){const sl=mode==='angry'?.5:.2;for(let i=-s-2;i<=s+2;i++){const o=side?i*side:Math.abs(i)*.6,t=rd(y-s*.62-o*sl),e=rd(Math.max(0,1-(i/(s+2.5))**2)*5);rect(rd(x+i),t-9,1,9,null);if(e>0)rect(rd(x+i),t-1-e,1,e,C.accD);rect(rd(x+i),t-1,1,3,K)}lash(y-s*.62-(side?s*sl:0)-1,-1);return}
    if(f.eye==='sleepy'&&mode!=='angry'){rect(rd(x-s-1),rd(y-s*1.3),Math.ceil(s*2+2),rd(s*1.15),null);for(let i=-s;i<=s;i++)rect(rd(x+i),rd(y-s*.16),1,2,K)}
    if(f.eye!=='lash'&&f.eye!=='sleepy'||mode==='angry')for(let i=-s-1;i<=s+1;i++){const t=rd(y-s*(f.eye==='fierce'||mode==='angry'?.42:.56)-i*side*(f.eye==='fierce'||mode==='angry'?.46:.3));rect(rd(x+i),rd(y-s*1.4),1,Math.max(0,t-rd(y-s*1.4)),null);rect(rd(x+i),t-1,1,3,K)}
    else for(let i=-4;i<=4;i++)rect(rd(x+i+side*2),rd(y-s*1.5-(1-(i/4)**2)*1.5),1,2,mulc(C.far,.62));
  };
  BEAST.sockets(f,disc,K);
  const ex=muz?16.5:18,ey=muz?25:28;
  if(f.eye==='cyclops')eye(32,muz?20:26,muz?10:13,0);else{eye(32-ex+2,ey,fm?7.6:8.8,-1);eye(32+ex-2,ey,fm?9.4:8.8,1);if(f.eye==='tri')eye(32,9,5.6,0)}
  if(f.head==='pig'){disc(8,40,4.6,3,[1,.55,.6]);disc(56,40,4.6,3,[1,.55,.6])}
  if(muz)return done();
  if(mode==='happy'){disc(32,41,9,8.5,K);rect(20,30,25,11,null);disc(32,46,6,3,[1,.42,.5]);disc(8,38,5,3.4,[1,.5,.56]);disc(56,38,5,3.4,[1,.5,.56]);return done()}
  if(mode==='shock'){disc(32,47,5,6.5,K);disc(32,49,3,3.4,[1,.42,.5]);return done()}
  if(mode==='hurt'||mode==='dizzy'){for(let i=-9;i<=9;i++)rect(32+i,rd(45+Math.sin(i*1.05)*2.2),1,3,K);if(mode==='dizzy')disc(37,50,3.4,4,[1,.42,.5]);return done()}
  if(mode==='angry'){rect(21,42,23,9,K);rect(23,44,19,5,W);for(const q of[27,32,37])rect(q,44,1,5,K);rect(23,46,19,1,K);return done()}
  const my=f.eye==='cyclops'?47:44;const arc=(cx,w,d)=>{for(let i=-w;i<=w;i++)rect(rd(cx+i),rd(my+(1-(i/w)**2)*d),1,2,K)};
  if(f.head==='frog'){for(let i=-22;i<=22;i++)rect(32+i,rd(my+(1-(i/22)**2)*4),1,2,K);if(f.mouth==='fang')for(const q of[22,40])rect(q,my+4,3,4,W);if(f.mouth==='open')disc(32,my+7,5,4,[1,.42,.5]);return done()}
  if(BEAST.mouth[f.mouth])BEAST.mouth[f.mouth]({disc,rect,C,W,K,my});
  if(!fm&&['smile','cat','tongue'].includes(f.mouth)){if(f.mouth==='smile')for(let i=-10;i<=10;i++)rect(32+i,my-1+(1-(i/10)**2)*5,1.2,2.4,K);if(f.mouth==='cat')for(const q of[-5,5])arc(32+q,5,3.4)}
  else if(f.mouth==='smile'||f.mouth==='cat'||f.mouth==='tongue'){const w=f.mouth==='smile'?14:f.mouth==='cat'?10:17;for(let i=-w;i<=w;i++){const u=i/w,h=6.5*(1-u*u*.8),t=my-Math.abs(u)**2*5.5;rect(32+i,t,1.2,h+1.6,K);rect(32+i,t+.8,1.2,1.5,[.34,.05,.07])}for(let i=0;i<w;i++){const u=(i+.5)/w*2-1,h=5*(1-u*u*.8),t=my-Math.abs(u)**2*5.5;rect(32+u*w-.7,t+1.6,1.5,h*(i%3?.8:.5),[.8,.76,.62])}}
  if(f.mouth==='fang'){arc(32,8,3);for(const q of[26,37]){rect(q,my+2,3,3,W);rect(q+1,my+5,1,2,W)}}
  if(f.mouth==='open'){disc(32,my+3,7,6,K);rect(24,my-4,17,3,null);disc(32,my+6,4.5,2.6,[1,.42,.5])}
  if(f.mouth==='grin'){rect(22,my-1,21,8,K);rect(24,my+1,17,4,W);for(const q of[28,32,36])rect(q,my+1,1,4,K)}
  return done();
}

/* smooth lathe through a few key rings [y, half width, half depth, z shift], bottom to top. o.a0/a1 leave it open, o.hem(angle) lifts the lowest edge */
function loft(g,keys,cell,col,o={}){
  g.style(cell,o);const S=Math.round((o.seg||12)*Math.min(1.3,g.q)),Q=o.ring||(keys.length-1)*2,a0=o.a0??-Math.PI,a1=o.a1??Math.PI,vr=o.vr||[0,1],cx=o.x||0,M=keys.length-1;
  const cr=(k,u)=>{const i=Math.min(M-1,Math.floor(u)),t=u-i,q=j=>{const r=keys[Math.max(0,Math.min(M,j))];return r[k]||0},a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
  const R=Array.from({length:Q+1},(_,j)=>{const u=j/Q*M;return[cr(0,u),Math.max(.004,cr(1,u)),Math.max(.004,cr(2,u)),cr(3,u)]});
  const P=(i,j)=>{const a=a0+(a1-a0)*i/S,[y,rx,rz,z]=R[j],A=R[Math.max(0,j-1)],B=R[Math.min(Q,j+1)],sl=-(B[1]+B[2]-A[1]-A[2])/2/Math.max(.004,B[0]-A[0]),n=[Math.sin(a)/rx*rz,clamp(sl,-3,3),Math.cos(a)],l=Math.hypot(...n)||1;return{p:[cx+Math.sin(a)*rx,y+(o.hem?o.hem(a)*Math.max(0,1-j/Q*2.2):0),z+Math.cos(a)*rz],n:n.map(q=>q/l),u:[(a+PI)/6.28318,vr[0]+(vr[1]-vr[0])*(1-j/Q)]}};
  for(let j=0;j<Q;j++)for(let i=0;i<S;i++){const c=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];for(const k of[0,1,2,0,2,3]){const V=c[k];g.v(V.p,V.n,g.map(cell,...V.u),typeof col==='function'?col(V,j/Q):col)}}
}
/* smooth tapering tube along points [x, y, z, radius] */
function tube(g,pts,cell,col,o={}){
  g.style(cell,o);const N=Math.round((o.n||8)*Math.min(1.3,g.q)),M=pts.length-1,F=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(M,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;return d.map(q=>q/l)});let e=Math.abs(F[0][1])>.8?[1,0,0]:[0,1,0];const E=[];
  for(const w of F){const k=e[0]*w[0]+e[1]*w[1]+e[2]*w[2];e=e.map((q,i)=>q-w[i]*k);const l=Math.hypot(...e)||1;e=e.map(q=>q/l);E.push([e,[w[1]*e[2]-w[2]*e[1],w[2]*e[0]-w[0]*e[2],w[0]*e[1]-w[1]*e[0]]])}
  const P=(i,j)=>{const a=i/N*6.28318,[u,v]=E[j],n=u.map((q,k)=>q*Math.cos(a)+v[k]*Math.sin(a)),r=pts[j][3];return{p:n.map((q,k)=>pts[j][k]+q*r),n,u:[i/N,.1+j/M*.6]}};
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const c=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];for(const k of[0,1,2,0,2,3])g.v(c[k].p,c[k].n,g.map(cell,...c[k].u),typeof col==='function'?col(j/M,i):col)}
}
/* a creased petal: base point, angle around the body, then rows of [distance out, height, half width] */
function petal(g,x,z,a,rows,cell,col,tip){
  const s=Math.sin(a),c=Math.cos(a),at=(r,k)=>{const o=r[0]-(k?.18*r[2]:0),w=k*r[2];return[x+s*o+c*w,r[1],z+c*o-s*w]},n=k=>[s*.8+c*k*.45,.42,c*.8-s*k*.45],M=rows.length-1;
  for(let i=0;i<M;i++){const q=tip?mixc(col,tip,i/M):col,p=tip?mixc(col,tip,(i+1)/M):col;for(const k of[-1,1])g.quad(at(rows[i],0),at(rows[i],k),at(rows[i+1],k),at(rows[i+1],0),cell,[q,mulc(q,.86),mulc(p,.86),p],{ns:[n(0),n(k),n(k),n(0)]})}
}
const k1=(P,w)=>P==='queen'?w:P==='brute'?1.5*w:1.15*w;
/* ---------- modular bodies: the torso sets the mounts, then legs, arms, head, tail and back plug into it ---------- */
const NORM={anthro:.84,biped:.98,quad:1,snake:.96,worm:1.02,blob:.98,bird:1,bug:1.04,floater:1,brute:.86,queen:.84};
function monParts(f){
  if(f.torso==='vixen'||f.torso==='badonk')f={...f,torso:'queen',vx:f.torso==='vixen'?1:2};
  const C=monColors(f),mk=()=>{const g=new Geo();g.exact=1;g.map=skinUv;return g},out={},F=f.met?'plate':'fur';
  const part=(k,pv,anim,i=0)=>{const g=mk();out[k]={g,pv,anim,i};g.at(-pv[0],-pv[1],-pv[2]);return g};
  const B=part('body',[0,0,0],'body'),fm=f.form|0,nv=VOID_NEW.has('torso'+f.torso),w=f.bw*[1,.92,.84,.82][fm],h=f.bh*[1,1.02,1.08,1.16][fm],P=f.torso,sock=['mask','patch','galaxy','socks'].includes(f.pat)?C.acc:C.main,claw=[.95,.92,.84];
  const L=f.legs==='none'?0:({anthro:.46,biped:.26,quad:.38,snake:.2,worm:.16,blob:.12,bird:.3,bug:.2,floater:.26,brute:.36,queen:{insect:.42,tendrils:.6,stumps:.46,treads:.44}[f.legs]||.58}[P]??BEAST.L[P]??.3)*(f.legs==='hooves'||f.legs==='talons'?1.1:1)*(BEAST.legK[f.legs]||1)*[1,1.03,1.18,1.32][fm];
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

  if(P==='queen'&&f.vx)M=vixenBody({B,part,E,f,C,w,h,L,F});
  else if(P==='queen'){
    /* Y is the hip line. Hips are their own part so they can sway under a level chest */
    const Y=L||.5,hip=part('hips',[0,Y+.25*h,0],'hips'),ring=(...k)=>k.map(([y,a,b,z])=>[Y+y*h,a*w,b*w,z||0]),gown=f.legs==='gown',naga=!L;
    if(naga){const N=36,pts=[];for(let i=0;i<=N;i++){const t=i/N,a=.9+t*9.6,R=.13+.29*t,q=Math.min(1,t*6);pts.push([Math.sin(a)*R*q*w,.15-.1*t+Math.max(0,t-.8)*.95+(1-q)*.06,Math.cos(a)*R*q*.95,.145*(1-t*.9)])}tube(B,pts,'body',t=>Math.floor(t*36)%5===0&&f.pat!=='galaxy'?mulc(C.accD,1.1):WHITE,{n:8});loft(hip,ring([-.42,.23,.22,.0],[-.3,.165,.16,.005],[-.1,.18,.16,-.01],[.03,.208,.163,-.018],[.12,.176,.138,-.012],[.2,.112,.098],[.28,.078,.072]),'body',WHITE,{seg:14,vr:[.42,.9]});for(let i=0;i<4;i++)hip.quad([-.07*w,Y-.36+i*.085,.155+(i>1?.005:.012)],[.07*w,Y-.36+i*.085,.155+(i>1?.005:.012)],[.075*w,Y-.285+i*.085,.153+(i>1?.004:-.002)],[-.075*w,Y-.285+i*.085,.153+(i>1?.004:-.002)],'fur',i%2?C.pale:mulc(C.pale,.88),{n:[0,.2,1]})}
    else loft(hip,ring([-.15,.03,.03],[-.1,.135,.11,-.004],[-.02,.208,.158,-.014],[.05,.212,.162,-.02],[.12,.178,.14,-.014],[.2,.112,.098],[.28,.078,.072]),'body',WHITE,{seg:14,vr:[.42,.08]});
    loft(B,ring([.21,.084,.076],[.28,.08,.073],[.35,.112,.097,.006],[.43,.148,.122,.012],[.5,.153,.112,.006],[.565,.118,.085],[.62,.056,.054]),'body',WHITE,{seg:12,vr:[.08,.72]});
    /* girdle, brooch and stand-up collar */
    loft(B,ring([.235,.094,.086],[.265,.09,.083],[.295,.096,.088]),F,C.acc,{seg:10,ring:2});E(B,0,Y+.265*h,.092*w,.026,.034,.014,F,C.pale,{seg:6,ring:3});
    if(f.fluff!=='mane')for(let i=0;i<7;i++){const a=PI+(i-3)*.42,m=Math.abs(i-3);petal(B,0,-.005,a,[[.07*w,Y+.55*h,.035],[.115*w,Y+.65*h,.045],[.165*w,Y+(.77-m*.045)*h,.0]],F,i%2?C.acc:C.accD)}
    if(f.fluff!=='chest'){for(const s of[-1,1])B.limb([s*.075*w,Y+.575*h,.06*w],[0,Y+.485*h,.128*w],.016,.02,F,C.accD,{n:5});E(B,0,Y+.475*h,.134*w,.03,.036,.018,F,mixc(C.iris,WHITE,.25),{seg:6,ring:4,flat:1})}
    /* peplum of overlapping plates; the gown, bell and hive legs bring their own */
    if(!['gown','tendrils','insect'].includes(f.legs)){for(let i=0;i<10;i++){const a=i/10*6.283,z=Math.cos(a),d=Math.abs(z)>.95?(naga?.1:.27):Math.abs(z)>.7?.12:.17,D=1-.2*z*z;petal(hip,0,-.012,a,[[.15*w*D,Y+.165*h,.034],[.222*w*D,Y+.085*h,.072],[.25*w*D,Y-.03,.07],[(.252+(z<-.9?.05:0))*w*D,Y-.03-d*.6,.047],[(.255+(z<-.9?.09:.012))*w*D,Y-.03-d,0]],F,i%2?C.acc:C.accD,mixc(C.acc,C.pale,.45))}}
    if(f.legs==='tendrils'){loft(hip,[[Y-.13,.37*w,.35*w],[Y-.07,.36*w,.34*w],[Y+.02,.295*w,.275*w],[Y+.1*h,.2*w,.17*w],[Y+.17*h,.13*w,.115*w]],'fur',(V,t)=>{const k=Math.cos(V.u[0]*6.283*8);return t<.14?C.pale:t<.27?C.acc:k>.75?mixc(C.main,C.pale,.55):C.main},{seg:32,ring:8,hem:a=>Math.cos(a*8)*.026});loft(hip,[[Y-.24,.24*w,.23*w],[Y-.12,.28*w,.26*w],[Y+.02,.24*w,.22*w]],F,(V,t)=>mixc(C.accD,C.acc,t),{seg:24,ring:4,hem:a=>-Math.cos(a*6)*.045});for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;E(hip,Math.sin(a)*.37*w,Y-.15,Math.cos(a)*.35*w,.026,.032,.026,F,C.pale,{seg:5,ring:3})}}
    if(f.legs==='insect'){for(const[z,y,r,q]of[[-.17,.0,.13,.8],[-.36,-.03,.19,1],[-.58,-.1,.16,1],[-.75,-.2,.1,1]]){E(hip,0,Y+y,z,r*w,r*.92*h,r*.95,'body',q<1?WHITE:[.92,.92,.95],{seg:10,ring:6});if(q===1){const u=[[-.36,-.03,.19],[-.58,-.1,.16],[-.75,-.2,.1]].findIndex(k=>k[0]===z);loft(hip,[[Y+y-r*.12,r*1.06*w,r*.1,z],[Y+y+r*.05,r*1.07*w,r*.12,z]],F,u%2?C.accD:C.acc,{seg:10,ring:1});tube(hip,Array.from({length:9},(_,i)=>{const a=(i/8-.5)*3.4;return[Math.sin(a)*r*1.02*w,Y+y+Math.cos(a)*r*.95*h,z-.01,.026]}),F,u%2?C.accD:C.acc,{n:5})}}hip.limb([0,Y-.24,-.82],[0,Y-.4,-.96],.045,0,F,C.ink,{n:6});for(let i=0;i<5;i++)petal(hip,0,-.01,(i-2)*.62,[[.13*w,Y+.155*h,.035],[.178*w,Y+.07*h,.062],[.198*w,Y-.03,.05],[.2*w,Y-.12,0]],F,i%2?C.acc:C.accD)}
    const y=Y+.5*h;M={legs:f.legs==='insect'?[[-.12*w,.1],[.12*w,.1],[.13*w,0],[-.13*w,0],[-.11*w,-.1],[.11*w,-.1]]:f.legs==='tendrils'?[[-.15*w,.08],[.15*w,.08],[.17*w,-.05],[-.17*w,-.05],[-.06*w,-.17],[.06*w,-.17],[.0,.15]]:[[-.108*w,0],[.108*w,0]],th:f.legs==='tendrils'?.62:1.02,arm:[.15*w,y+.02,0,1.06,.8],neck:[0,Y+.62*h,0],nr:.054,head:[0,Y+.62*h+.265,.03],hr:.208,tail:[0,Y+.05,-.12],ts:1.18,back:{y:y-.06,z:-.1,l:.34,up:1,x:.1},chest:[0,y-.01,.1*w],waist:[0,Y+.265*h,.096*w,.088*w],hips:[Y,.212*w,.162*w],upright:1}}

  /* everything else lives in beasts.js */
  const X={f,C,out,part,B,E,w,h,L,F,P,claw};if(!M){M=BEAST.torso[P](X);hover=M.hover||0}X.M=M;
  /* the proportions go before anything else does */
  if(M.th)M.th*=[1.06,.95,.86,.8][fm];if(!fm)M.ts*=1.14;
  if(fm){const a=M.arm=[...M.arm],o=a[3],reach=(a[1]+hover-.05)/.44;a[3]=fm===1?o*1.05:fm===2?Math.max(o,Math.min(o*1.35,reach)):Math.max(o,Math.min(o*2.1,reach));a[4]=(a[4]||1)*Math.pow(o/a[3],.8)*[1,.94,.86,.86][fm];if(!M.merged&&fm>1)M.head=[M.head[0],M.head[1]+(fm>2?.13:.06)*h,M.head[2]+.03]}
  const J_=(g,...j)=>{if(L>=.19)g.J=j};
  /* a gown of petals over an underskirt, for anything that stands on two feet */
  const skirt=f.legs==='gown'&&L>0&&M.upright&&M.legs.length===2;
  if(skirt){const qn=P==='queen',[,wy,wa,wb]=M.waist,Y=qn?M.hips[0]:wy-.02,A=qn?M.hips[1]:wa*1.02,Z=qn?M.hips[2]:wb*1.02,top=qn?Y+.17*h:wy+.05,ta=qn?.128*w:wa,tb=qn?.112*w:wb,fl=qn?.25:.13,out1=k=>[[top,ta,tb],[Y+(top-Y)*.45,A*.97,Z*.97,-.01],[Y-L*.12,A*1.06,Z*1.08,-.015],[Y-L*.45,A*1.08+fl*.12,Z*1.1+fl*.14,-.02],[Y-L*.74,A*1.06+fl*.5,Z*1.08+fl*.6,-.035],[k,A*1.06+fl*1.05,Z*1.08+fl*1.25,-.06]];
    const U=part('skirt',[0,top,0],'skirt'),K=out1(.05);loft(U,K.slice().reverse(),'fur',(V,t)=>{const c=t<.16?C.accD:mixc(C.pale,C.lite,t*.8);return Math.cos(V.u[0]*6.283*8)<-.2?mulc(c,.86):c},{seg:20,ring:10,hem:a=>.02+Math.cos(a*8)*.018});
    const sd=[part('skirtR',[-.02,top,0],'skirtA'),part('skirtL',[.02,top,0],'skirtB')],row=(a,u,wd)=>{const i=Math.min(K.length-2,Math.floor(u*(K.length-1))),t=u*(K.length-1)-i,m=j=>K[i][j]!==undefined?(K[i][j]||0)+((K[i+1][j]||0)-(K[i][j]||0))*t:0,rx=m(1),rz=m(2),s=Math.sin(a),c=Math.cos(a),r=1/Math.hypot(s/rx,c/rz);return[r*(1.07+u*.05)+.008,K[i][0]+(K[i+1][0]-K[i][0])*t,wd]};
    /* long outer petals, open at the front; short ones over the hips */
    for(const[off,n,len,wd,lift]of[[0,8,1,.12,.012],[.5,8,.5,.088,.03]])for(let i=0;i<n;i++){const a=(i+.5+off)/n*6.283;if(off===0&&(i===0||i===n-1)){}const m=Math.sin(a)<-.01||(Math.abs(Math.sin(a))<=.01&&i%2)?0:1,front=Math.cos(a)>.9;if(front&&off===0)continue;const e=len*(1-(Math.cos(a)>.3?.14:0)),R=[0,.2,.42,.66,.86,1].map((u,j)=>{const q=row(a,u*e,wd*k1(P,w)*[.42,.72,.95,1,.62,0][j]);q[0]+=lift*(j?1:.3)+(j===5?.035:0);if(j===5)q[1]+=.015;return q});petal(sd[m],0,-.02*e,a,R,F,(i+(off?1:0))%2?C.acc:C.accD,off?mixc(C.acc,WHITE,.55):C.pale)}
    if(!qn)loft(U,[[top-.02,ta*1.04,tb*1.04],[top+.03,ta*1.03,tb*1.03]],F,C.accD,{seg:12,ring:1})}

  /* ---------- legs ---------- */
  if(L)M.legs.forEach(([x,z],i)=>{
    const s=Math.sign(x)||1,q=M.th,four=M.legs.length>2,front=four&&z>.05,k=(i%2===0)?'legA':'legB',nm='leg'+i,top=M.lt!==undefined?M.lt:P==='anthro'||P==='biped'||P==='brute'?.07:P==='quad'?.06:P==='queen'?(f.legs==='tendrils'?-.02:.03):.02,g=part(nm,[x,L+top,z],k),H=[x,L+top,z];
    if(f.legs==='paws'&&P==='queen'){const kx=x*1.02,fz=z+.03;const vk=f.vx>1?1.95:f.vx?1.3:1;tube(g,[[x*.98,L+.05,z-.01,.1*vk],[x*1.06,L*.86,z+.005,.122*vk],[x*1.04,L*.68,z+.035,.1*vk],[kx,L*.5,z+.055,.068*(f.vx?1.15:1)],[kx,L*.36,z+.012,.064*(f.vx?1.2:1)],[kx,L*.2,z-.05,.042],[kx,.075,z-.012,.037]],F,t=>t>.7?sock:t>.5?mixc(C.main,sock,(t-.5)*5):C.main,{n:9});E(g,kx,.048,fz+.02,.052,.046,.1,F,sock,{seg:8,ring:4});for(const t of[-1,0,1]){E(g,kx+t*.03,.03,fz+.115,.021,.028,.034,F,sock,{seg:5,ring:3});g.limb([kx+t*.031,.03,fz+.135],[kx+t*.034,.01,fz+.18],.01,0,F,claw,{n:3})}if(f.vx&&f.wear!=='tie')tube(g,[[x*1.02,L+.02,z-.005,.142],[x*1.06,L*.86,z+.005,.168],[x*1.05,L*.78,z+.018,.163]].map(p=>[p[0],p[1],p[2],p[3]*vk/1.3]),'fabric',t=>t>.8?vixDress(f,C)[2]:vixDress(f,C)[1],{n:10});J_(g,[kx,L*.5,z+.055,.064],[kx,.1,z-.022,.036,sock])}
    else if(f.legs==='paws'){
      if(four&&front){J_(g,[x*1.05,L*.51,z+.01,.06*q],[x*1.05,.105,z,.05*q,sock]);g.limb(H,[x*1.05,L*.5,z+.01],.09*q,.062*q,F,C.main,{n:7});g.limb([x*1.05,L*.52,z+.01],[x*1.05,.06,z],.06*q,.052*q,F,C.main,{n:7,col2:sock})}
      else{const kx=x*1.12,ly=L*.52;J_(g,[kx,ly,z+.09*q,.074*q],[kx,L*.245+.02,z-.07*q,.047*q,sock]);g.limb(H,[kx,ly,z+.09*q],.115*q,.075*q,F,C.main,{n:7});g.limb([kx,ly+.01,z+.09*q],[kx,L*.24+.02,z-.07*q],.072*q,.046*q,F,C.main,{n:7});g.limb([kx,L*.25+.02,z-.07*q],[kx,.05,z+.02],.047*q,.05*q,F,sock,{n:6})}
      const fx=four&&front?x*1.05:x*1.12;E(g,fx,.05,z+.07*q,.075*q,.05,.12*q,F,sock,{seg:8,ring:4});for(const t of[-1,0,1]){E(g,fx+t*.042*q,.035,z+.17*q,.026*q,.033,.035*q,F,sock,{seg:5,ring:3});g.limb([fx+t*.042*q,.035,z+.19*q],[fx+t*.045*q,.015,z+.245*q],.013,0,F,claw,{n:3})}
    }
    if(f.legs==='hooves'){const kx=x*1.08,b=four&&front?0:.07;J_(g,[kx,L*.555,z+b,.054*q],[kx,.115,z-b*.4,.037*q,sock]);g.limb(H,[kx,L*.55,z+b],.1*q,.055*q,F,C.main,{n:7});g.limb([kx,L*.56,z+b],[kx,.1,z-b*.4],.05*q,.036*q,F,C.main,{n:6,col2:sock});for(let t=0;t<4;t++){const a=t/4*6.283+.4;g.limb([kx+Math.sin(a)*.03,.14,z-b*.4+Math.cos(a)*.03],[kx+Math.sin(a)*.085*q,.05,z-b*.4+Math.cos(a)*.085*q],.024,0,F,C.pale,{n:3})}g.limb([kx,.1,z-b*.4],[kx,0,z+.02],.05*q,.068*q,F,[.24,.18,.2],{n:6,cap:1})}
    if(f.legs==='talons'){const kx=x*1.1;J_(g,[kx,L*.5,z-.05,.039*q],[kx,.055,z+.018,.026,[.95,.7,.25]]);g.limb(H,[kx,L*.5,z-.05],.085*q,.04*q,F,C.main,{n:6});g.limb([kx,L*.5,z-.05],[kx,.04,z+.02],.03*q,.026*q,F,[.95,.7,.25],{n:5});for(const a of[-.55,0,.55]){const e=[kx+Math.sin(a)*.13,.03,z+.02+Math.cos(a)*.13];g.limb([kx,.04,z+.02],e,.026,.022,F,[.95,.7,.25],{n:4});g.limb(e,[e[0]+Math.sin(a)*.05,.005,e[2]+Math.cos(a)*.05],.02,0,F,claw,{n:3})}g.limb([kx,.04,z+.02],[kx,.01,z-.08],.022,0,F,claw,{n:3})}
    if(f.legs==='stumps'){const ky=Math.max(.13,L*.55);g.limb(H,[x*1.03,ky,z],.12*q,.112*q,F,C.main,{n:8});g.limb([x*1.03,ky,z],[x*1.03,.08,z],.112*q,.105*q,F,C.main,{n:8});J_(g,[x*1.03,ky,z,.111*q],[x*1.03,.078,z,.074*q,sock]);g.limb([x*1.03,.1,z],[x*1.03,0,z+.015],.108*q,.125*q,F,sock,{n:8,cap:1});for(const t of[-1,0,1])E(g,x*1.03+t*.055*q,.028,z+.115*q,.03*q,.03,.03,F,claw,{seg:5,ring:3})}
    if(f.legs==='insect'&&P==='queen'){const a=[.62,1.5,2.35][i>>1]*s,S=Math.sin(a),K=Math.cos(a),pt=(r,y)=>[x+S*r,y,z+K*r],kn=pt(.27,L+.16-(i>>1)*.02),an=pt(.43,L*.34),R=.052;J_(g,[...kn,R*.9,C.acc]);tube(g,[[x*.7,L+.0,z*.7,R*.9],[...pt(.09,L+.05),R*1.15],[...pt(.19,L+.125),R*.95],[...kn,R*.62]],F,C.main,{n:7});tube(g,[[...kn,R*.72],[...pt(.35,L*.78),R*.8],[...an,R*.5],[...pt(.47,L*.1),R*.3],[...pt(.52,.0),.004]],F,t=>t>.45?sock===C.main?C.accD:sock:C.main,{n:7});E(g,...kn,R*.95,R*.95,R*.95,F,C.acc,{seg:7,ring:4});for(let j=0;j<2;j++)g.limb(pt(.33+j*.05,L*(.85-j*.26)),pt(.42+j*.06,L*(.9-j*.26)),.016,0,F,C.acc,{n:3})}
    else if(f.legs==='insect'){const o=.24+Math.abs(z)*.1;g.J=[[x+s*o*.72,L+.2,z+z*.35,.03]];g.limb([x,L+.1,z],[x+s*o*.72,L+.2,z+z*.35],.034,.026,F,C.far,{n:5});g.limb([x+s*o*.72,L+.2,z+z*.35],[x+s*o*1.25,0,z+z*.7],.027,.01,F,sock===C.main?C.accD:sock,{n:5});g.limb([x+s*o*.72,L+.2,z+z*.35],[x+s*o*.72,L+.28,z+z*.3],.02,0,F,C.acc,{n:3})}
    if(f.legs==='tendrils'&&P==='queen'){const a=Math.atan2(x,z),pts=[];for(let j=0;j<=9;j++){const t=j/9,R=Math.hypot(x,z)*(1+t*.55)+Math.sin(t*7+i*1.7)*.045,b=a+Math.sin(t*5+i)*.3*t;pts.push([Math.sin(b)*R,L*(1-t)+.02+(t>.85?(t-.85)*.35:0),Math.cos(b)*R,.05*(1-t*.8)])}tube(g,pts,F,t=>Math.floor(t*9)%2?C.acc:mixc(C.main,C.pale,t*.7),{n:6})}
    else if(f.legs==='tendrils'){let p=[x,L+.06,z];for(let j=1;j<=4;j++){const e=[x+Math.sin(j*1.4+i)*.045+s*.03*j,L*(1-j/4)+(j===4?.02:.02),z+Math.cos(j*1.3+i)*.04+(j===4?.06:0)];g.limb(p,e,.065*q*(1.1-j*.18)+.015,.065*q*(1.1-(j+1)*.18)+.012,F,j%2?C.main:C.acc,{n:6});p=e}}
    if(BEAST.legs[f.legs])BEAST.legs[f.legs]({...X,g,x,z,s,q,H,sock});
    if(f.legs==='gown'){
      if(!skirt){/* one flower per foot */const fz=z+.03;g.limb(H,[x*1.04,.05,z],.075*q,.045*q,F,C.main,{n:7});E(g,x*1.04,.03,fz,.055*q,.03,.075*q,F,sock,{seg:7,ring:3});const R=Math.min(.16,L*.5+.05);for(let t=0;t<6;t++)petal(g,x*1.04,z,t/6*6.283+.3,[[.03*q,L*.8+.03,.03*q],[.075*q,L*.5+.02,.06*q],[R*q,.05,.055*q],[(R+.05)*q,.075,0]],F,t%2?C.acc:C.accD,C.pale)}
      else{const kx=x*.92;J_(g,[kx,L*.5,z+.02,.06*q],[kx,.075,z,.037*q]);g.limb(H,[kx,L*.5,z+.02],.1*q,.06*q,F,C.main,{n:7});g.limb([kx,L*.5,z+.02],[kx,.06,z],.06*q,.036*q,F,C.main,{n:7});E(g,kx,.035,z+.07*q,.05*q,.035,.105*q,F,sock,{seg:8,ring:4});g.limb([kx,.03,z+.15*q],[kx,.02,z+.22*q],.022,0,F,claw,{n:4})}
    }
    if(f.legs==='treads'){const kx=x*1.1;g.limb(H,[kx,L*.5,z],.1*q,.08*q,F,C.far,{n:6});g.box(kx-.1,.02,z-.2,kx+.1,.2,z+.2,'plate',[.3,.32,.38],{back:1});for(const t of[-.13,0,.13])g.limb([kx+s*.1,.1,z+t],[kx+s*.125,.1,z+t],.065,.055,'plate',[.7,.74,.8],{n:7,cap:1})}
  });

  /* ---------- neck and head ---------- */
  if(!M.merged&&P!=='queen'&&!VOID_NEW.has('torso'+P)){const u=fm?1:.25;M.head=[M.head[0],M.head[1]-M.hr*.13*u,M.head[2]];M.hr*=1-.14*u}
  const[hx,hy,hz]=M.head,r=M.hr,mg=M.merged;let grip=null;
  if(!mg)B.limb([M.neck[0],M.neck[1]-.05,M.neck[2]-.01],[hx,hy-r*.45,hz-r*.15],M.nr*1.1,M.nr,F,C.main,{n:9});
  const H=mg?(M.faceIn?out[M.faceIn].g:B):part('head',[0,hy-r*.6,hz-r*.25],'head'),HS=BEAST.headS[f.head]||null,wide=HS?HS[0]:f.head==='frog'?1.24:f.head==='robot'?1:1.02,rx=mg?mg[0]:r*wide,ry=mg?mg[1]:r*(HS?HS[1]:f.head==='frog'?.8:f.head==='deer'?.9:.96),rz=mg?mg[2]:r*(HS?HS[2]:f.head==='frog'?1.04:.98),bot=f.head==='robot'&&!mg;
  if(bot){H.box(hx-rx*.95,hy-ry*.82,hz-rz*.86,hx+rx*.95,hy+ry*.8,hz+rz*.86,'plate',C.main,{back:1});H.box(hx-rx*.7,hy+ry*.8,hz-rz*.6,hx+rx*.7,hy+ry*.98,hz+rz*.6,'plate',C.far,{back:1});for(const s of[-1,1])H.limb([hx+s*rx*.94,hy,hz],[hx+s*rx*1.2,hy,hz],r*.3,r*.24,'plate',C.acc,{n:8,cap:1});H.quad([hx-rx*.96,hy-ry*.84,hz+rz*.88],[hx+rx*.96,hy-ry*.84,hz+rz*.88],[hx+rx*.96,hy+ry*.82,hz+rz*.88],[hx-rx*.96,hy+ry*.82,hz+rz*.88],'face',[1.15,1.15,1.15],{n:[0,.3,1]})}
  else{
    if(!mg)E(H,hx,hy,hz,rx,ry,rz,f.head==='skull'?'fur':'head',f.head==='skull'?BONE:WHITE,{seg:12,ring:8});
    const A0=1.72,B0=1.42,FP=(i,j)=>{const a=(i/6-.5)*A0,b=(.5-j/5)*B0+(mg?.02:.06);return[hx+Math.sin(a)*Math.cos(b)*rx*1.025,hy+Math.sin(b)*ry*1.025,hz+Math.cos(a)*Math.cos(b)*rz*1.035]},FN=(i,j)=>{const a=(i/6-.5)*A0,b=(.5-j/5)*B0;return[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]};
    for(let j=0;j<5;j++)for(let i=0;i<6;i++)H.quad(FP(i,j+1),FP(i+1,j+1),FP(i+1,j),FP(i,j),'face',LITFACE.has(f.eye)?[1.35,1.35,1.35]:WHITE,{s:LITFACE.has(f.eye)?-1:0,uv:[i/6,j/5,(i+1)/6,(j+1)/5],ns:[FN(i,j+1),FN(i+1,j+1),FN(i+1,j),FN(i,j)]});
  }
  /* muzzles, beaks and jaws */
  const k=(mg?r*.72:r)/.25,Q=(x,y,z)=>[hx+x*k,hy+y*k-(mg?ry*.12:0),hz+rz*.98+(z-.245)*k],mz=['belly','mask','socks'].includes(f.pat)?C.pale:C.lite,nose=[.13,.1,.14],teeth=f.mouth==='fang'||f.mouth==='grin';
  const jaws=['canine','feline','dragon','deer','rodent','avian',...BEAST.jaws].includes(f.head),J=jaws?part('jaw',Q(0,-.09,.1),'jaw'):H;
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

  Object.assign(X,{H,J,Q,k,mz,nose,mg,hx,hy,hz,rx,ry,rz,r});if(BEAST.head[f.head])BEAST.head[f.head](X);
  if(typeof hdSculpt==='function')hdSculpt(X);
  /* ---------- crest: ears, horns and the rest ---------- */
  const hc=hz+(M.cz||0);
  const Er=f.ear==='none'?H:part('ears',[hx,(M.cy??hy+ry*(mg?.7:.62)),hc],'ears');
  const ty=M.cy??hy+ry*(mg?.74:bot?.8:.7),ex=rx*(f.head==='frog'?.5:.56),kk=(mg?r*.8:r)/.29*(!fm&&!mg?1.12:1);
  for(const s of[-1,1]){const X=hx+s*ex,V=(a,b,c)=>[X+s*a*kk,ty+b*kk,hc-(mg?0:.02)+c*kk];
    switch(f.ear){
      case'cat':if(typeof anSkin==='function'){const S=(q,z,c)=>loft(Er,[0,.25,.5,.75,.93,1].map(t=>[V(0,-.07+t*.40*q,0)[1],.135*kk*q*Math.pow(1-t,.72)+.002,.05*kk*q*(1-t*.8),V(0,0,-.01+z-t*.05)[2]]),F,c,{x:X+s*.03*kk,ring:7,seg:11});S(1,0,C.main);S(.7,.03,mixc(C.acc,[1,.7,.75],.35));break}
        {const a=V(-.12,-.02,.03),b=V(.13,-.08,.0),c=V(.07,.29,-.03),d=V(0,-.03,-.09);Er.tri(a,b,c,F,C.main,{n:[s*.1,.3,.95]});Er.tri(d,a,c,F,C.far,{n:[-s*.6,.4,-.6]});Er.tri(b,d,c,F,C.far,{n:[s*.7,.4,-.5]});Er.tri(V(-.065,.005,.036),V(.085,-.035,.02),V(.062,.22,-.012),F,mixc(C.acc,[1,.7,.75],.35),{n:[0,.3,.95]});for(let i=0;i<2;i++)Er.limb(V(-.05+i*.05,0,.03),V(-.03+i*.05,.1,.05),.02*kk,0,F,C.pale,{n:3});break}
      case'round':E(Er,X+s*.05*kk,ty+.07*kk,hc,.13*kk,.13*kk,.055*kk,F,C.main,{seg:10,ring:5});E(Er,X+s*.05*kk,ty+.065*kk,hc+.03*kk,.085*kk,.085*kk,.045*kk,F,mixc(C.acc,[1,.7,.75],.35),{seg:9,ring:4});break;
      case'bunny':if(typeof anSkin==='function'){const S=(q,z,c)=>loft(Er,[0,.2,.45,.7,.9,1].map((t,i)=>[V(0,-.08+t*.6*(.12+.88*q),0)[1],[.062,.085,.105,.095,.055,.006][i]*kk*q,.045*kk*q*(1-t*.6),V(0,0,-.01+z-t*.07)[2]]),F,c,{x:X+s*.07*kk,ring:9,seg:11});S(1,0,C.main);S(.72,.026,mixc(C.acc,[1,.7,.75],.4));break}
        Er.limb(V(-.02,-.06,0),V(.05,.26,-.03),.07*kk,.1*kk,F,C.main,{n:7});Er.limb(V(.05,.25,-.03),V(.13,.46,-.02),.1*kk,0,F,C.main,{n:7});Er.quad(V(-.05,.0,.07),V(.04,0,.07),V(.12,.32,.055),V(.0,.32,.055),F,mixc(C.acc,[1,.7,.75],.4),{n:[0,.2,1]});break;
      case'fin':Er.fan([V(-.02,-.14,0),V(.34,-.18,-.12),V(.23,-.02,-.08),V(.38,.12,-.12),V(.2,.12,-.06),V(.2,.3,-.08),V(-.02,.12,0)],F,C.acc,{n:[s*.2,.4,.9]});break;
      case'leaf':if(typeof anSkin==='function'){for(const[q,d,c]of[[1,0,C.acc],[.62,.028,mixc(C.acc,C.pale,.45)]])tube(Er,[0,.2,.45,.7,.9,1].map(t=>[...V(-.02+t*.36*(q<1?.86:1),-.05+t*.42*(q<1?.86:1),-.02+d+Math.sin(t*3.1)*.03),(.02+.095*Math.pow(Math.sin(Math.min(1,t*1.02+.08)*PI),.8))*kk*q*(t===1?.05:1)]),F,c,{n:9});break}
        {const a=V(-.02,-.06,0),b=V(.02,.2,.09),c=V(.34,.36,-.06),d=V(.28,.04,-.02);Er.tri(a,b,c,F,C.acc,{n:[0,.5,.85]});Er.tri(a,c,d,F,C.accD,{n:[0,.3,.9]});break}
      case'horns':Er.limb(V(-.02,-.06,.02),V(.1,.12,0),.075*kk,.056*kk,F,[.82,.72,.56],{n:7});Er.limb(V(.1,.11,0),V(.1,.26,.05),.056*kk,.034*kk,F,[.92,.85,.7],{n:7});Er.limb(V(.1,.255,.05),V(.02,.37,.09),.034*kk,0,F,[.98,.95,.86],{n:6});break;
      case'antenna':Er.limb(V(-.05,-.05,0),V(.04,.18,.05),.022*kk,.018*kk,F,C.far,{n:4});Er.limb(V(.04,.18,.05),V(.12,.3,.12),.018*kk,.014*kk,F,C.far,{n:4});E(Er,...V(.13,.34,.13),.065*kk,.065*kk,.065*kk,F,C.acc,{seg:8,ring:5,s:f.met?-1:0});break;
      case'ram':{let p=V(-.02,-.02,0);for(let i=1;i<=7;i++){const a=i*.88,q=V(.14+Math.sin(a-1.2)*.14,.02+Math.cos(a-1.2)*.13-.03,.02+i*.014);Er.limb(p,q,(.105-i*.011)*kk,(.094-i*.011)*kk,F,i%2?[.92,.82,.66]:[.76,.64,.48],{n:7});p=q}break}
      case'antler':{const c=[.8,.66,.45],m=V(.08,.15,-.02);Er.limb(V(0,-.05,0),m,.034*kk,.03*kk,F,c,{n:5});Er.limb(m,V(.12,.3,-.05),.03*kk,.022*kk,F,c,{n:5});Er.limb(V(.12,.29,-.05),V(.08,.46,-.04),.022*kk,0,F,c,{n:4});Er.limb(m,V(.27,.27,.02),.026*kk,0,F,c,{n:4});Er.limb(V(.12,.28,-.05),V(.26,.4,-.05),.02*kk,0,F,c,{n:4});Er.limb(V(.06,.12,0),V(-.02,.26,.07),.02*kk,0,F,c,{n:4});break}
    }}
  const top=M.cy??hy+ry*.9;
  if(BEAST.ear[f.ear])BEAST.ear[f.ear]({...X,g:Er,top,z:hc,k:kk,add:part});
  if(f.ear==='crest')for(let i=0;i<5;i++){const a=(i-2)*.32;Er.limb([hx+Math.sin(a)*.05*kk,top-.07*kk,hc-.02],[hx+Math.sin(a)*.24*kk,top+(.3-Math.abs(i-2)*.05)*kk,hc-.16*kk],.05*kk,0,F,i%2?C.accD:C.acc,{n:5})}
  if(f.ear==='unihorn')for(let i=0;i<4;i++)Er.limb([hx,top-.03*kk+i*.1*kk,hc+.08*kk+i*.045*kk],[hx,top+.075*kk+i*.1*kk,hc+.125*kk+i*.045*kk],(.078-i*.019)*kk,Math.max(0,.06-i*.02)*kk,F,i%2?[.86,.66,.3]:[1,.92,.66],{n:7});
  if(f.ear==='crown'){const N=8,R=.2*kk;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283,p=(q,y,m=1)=>[hx+Math.sin(q)*R*m,top-.05*kk+y*kk,hc+Math.cos(q)*R*m],g=[1,.82,.22];Er.quad(p(a,0),p(b,0),p(b,.12),p(a,.12),F,g,{n:[Math.sin(a),.3,Math.cos(a)]});if(i%2===0){Er.tri(p(a,.11),p(b,.11),p((a+b)/2,.3,1.15),F,[1,.9,.4],{n:[Math.sin(a),.3,Math.cos(a)]});E(Er,...p((a+b)/2,.31,1.15),.028*kk,.028*kk,.028*kk,F,i%4?[1,.3,.45]:[.3,.75,1],{seg:5,ring:3})}}}

  if(f.ear==='tiara'){const N=9,R=.245*kk,G=[1,.86,.5],hgt=[.05,.1,.12,.2,.36,.2,.12,.1,.05],y0=M.cy??hy+ry*(mg?.72:bot?.9:.56),p=(a,y,m=1)=>[hx+Math.sin(a)*R*m*(mg?1.1:1),y0+y*kk+Math.cos(a)*.02*kk,hc+Math.cos(a)*R*m*.92+(bot?0:.0)];for(let i=0;i<N;i++){const a=(i-4.5)/4.5*1.55,b=(i-3.5)/4.5*1.55,m=(a+b)/2,n=[Math.sin(m),.25,Math.cos(m)];Er.quad(p(a,-.02),p(b,-.02),p(b,.05,1.01),p(a,.05,1.01),F,G,{n});Er.tri(p(a,.045,1.01),p(b,.045,1.01),p(m,hgt[i],1.06-hgt[i]*.3),F,i%2?[1,.93,.68]:G,{n});if(i%2===0)E(Er,...p(m,hgt[i]+.005,1.07-hgt[i]*.3),.022*kk,.026*kk,.022*kk,F,i===4?C.acc:WHITE,{seg:5,ring:3})}E(Er,...p(0,.1,1.08),.042*kk,.058*kk,.026*kk,F,mixc(C.iris,WHITE,.3),{seg:6,ring:4,flat:1});for(const s of[-1,1]){let q=p(s*1.5,.02);for(let i=1;i<=3;i++){const e=[q[0]+s*.075*kk/i,q[1]+(.05+i*.03)*kk,q[2]-.05*kk];Er.limb(q,e,(.036-i*.008)*kk,i===3?0:(.028-i*.008)*kk,F,G,{n:5});q=e}}}

  /* ---------- fur and clothes ---------- */
  const[cx,cy,cz]=M.chest;
  if(f.fluff==='chest')for(const[a,b,q]of[[0,0,1],[-.07,.03,.85],[.07,.03,.85],[-.035,-.06,.85],[.035,-.06,.85],[0,-.1,.75]])B.limb([cx+a,cy+b+.05,cz-.05],[cx+a*1.5,cy+b-.07*q,cz+.075*q],.058*q,0,F,b<0?C.pale:mulc(C.pale,.93),{n:5});
  if(f.fluff==='mane'){const g=mg?B:H;if(P==='queen')E(g,hx,hy,hz-r*.2,r*.98,r*.99,r*.95,F,C.accD,{seg:10,ring:6,a0:1.7,a1:4.58});for(let q=0;q<2;q++)for(let i=0;i<12;i++){const a=(i+q*.5)/12*6.283,R=(mg?rx*.96:r*(.82+q*.05)),y0=hy-(mg?ry*.1:0),zz=hz-(mg?.05:r*.3)-q*.06;g.limb([hx+Math.sin(a)*R,y0+Math.cos(a)*R*.95,zz],[hx+Math.sin(a)*(R+.17*kk),y0+Math.cos(a)*(R+.15*kk)-.03,zz-.08],.07*kk,0,F,(i+q)%2?C.acc:C.accD,{n:4})}}
  if(f.fluff==='hair'&&P==='queen'&&!bot)for(const[a,l,c]of[[-.95,.5,0],[-.5,.62,1],[0,.68,0],[.5,.62,1],[.95,.5,0]]){const S=Math.sin(a),K=Math.cos(a);tube(H,[[hx+S*r*.3,hy+r*.86,hz-K*r*.2,.05],[hx+S*r*.85,hy+r*.5,hz-K*r*.78,.07],[hx+S*r*1.02,hy-r*.3,hz-K*r*1.02,.068],[hx+S*r*1.0,hy-l*.62,hz-K*r*1.15-.02,.058],[hx+S*r*1.25,hy-l*.92,hz-K*r*1.35-.03,.036],[hx+S*r*1.15,hy-l*1.08,hz-K*r*1.6-.04,.003]],F,c?C.accD:C.acc,{n:6})}
  if(f.fluff==='hair'){for(const[a,b,c,q]of[[0,.2,.12,1],[-.08,.16,.09,.9],[.09,.18,.07,.95],[-.03,.24,-.03,1.1],[.05,.22,-.08,1],[0,.2,-.16,.9]])H.limb([hx+a*.7*kk,top-.07*kk,hz+c*.6*kk],[hx+(a*1.7+.03)*kk,top+b*q*.8*kk,hz+(c*1.3-.04)*kk],.07*kk,0,F,q>.94?C.acc:C.accD,{n:5})}
  if(BEAST.fluff[f.fluff])BEAST.fluff[f.fluff]({...X,bk:M.back});if(BEAST.wear[f.wear])BEAST.wear[f.wear](X);
  const ringAt=(g,x,y,z,a,b,th,c,cell='fur')=>{for(let i=0;i<10;i++){const u=i/10*6.283,v=(i+1)/10*6.283;g.limb([x+Math.sin(u)*a,y,z+Math.cos(u)*b],[x+Math.sin(v)*a,y,z+Math.cos(v)*b],th,th,cell,c,{n:5})}};
  if(f.wear==='scarf'&&!mg){const n=M.neck,z=n[2]+(M.upright?0:.03),R=M.nr*1.25;ringAt(B,n[0],n[1]+.015,z,R,R,.05,C.cloth);B.quad([.02,n[1]-.24,z+R+.05],[.1,n[1]-.22,z+R+.04],[.09,n[1],z+R+.03],[.015,n[1],z+R+.03],'fur',C.cloth,{n:[0,.3,1]});B.quad([-.06,n[1]-.18,z+R+.045],[.02,n[1]-.17,z+R+.05],[.03,n[1],z+R+.03],[-.03,n[1],z+R+.03],'fur',C.cloth2,{n:[0,.3,1]})}
  if(['belt','shorts','vest','pauldron'].includes(f.wear)&&M.upright){const[qx,qy,a,b]=M.waist;
    if(f.wear==='belt'||f.wear==='pauldron'){ringAt(B,qx,qy,0,a*1.02,b*1.04,.028,[.36,.22,.14]);B.box(-.045,qy-.035,b*1.05,.045,qy+.035,b*1.05+.035,'plate',[1,.82,.3]);E(B,a*.95,qy-.06,.05,.05,.06,.05,'fur',[.5,.32,.2],{seg:7,ring:4})}
    if(f.vx&&f.wear==='shorts');else if(f.wear==='shorts'&&P==='queen'){const[Y,A,Z]=M.hips;if(!skirt){loft(B,[[Y-.1,A*1.1,Z*1.14,-.012],[Y,A*1.09,Z*1.12,-.014],[Y+.1*h,A*.98,Z*.99,-.012],[Y+.17*h,A*.78,Z*.8]],'fur',(V,t)=>t<.15?C.cloth2:C.cloth,{seg:14,ring:7,hem:q=>Math.sin(q)*.07})}E(B,.13*w,Y+.15*h,.06*w,.045,.04,.04,'fur',C.cloth2,{seg:6,ring:4});B.fan([[.12*w,Y+.14*h,.09*w],[.2*w,Y-.08,.15*w],[.16*w,Y-.16,.17*w],[.11*w,Y-.09,.16*w]],'fur',C.cloth,{n:[.4,.3,.9]})}
    else if(f.wear==='shorts'){E(B,0,qy-.02,0,a*1.13,.12,b*1.15,'fur',C.cloth,{seg:12,ring:5});ringAt(B,0,qy+.06,0,a*1.02,b*1.04,.02,[.95,.95,.95]);M.legs.forEach(([x,z],i)=>{const g=out['leg'+i];if(g)g.g.limb([x,L+.07,z],[x*1.13,L*.58,z+.06],.13*M.th,.125*M.th,'fur',i%2?C.cloth:C.cloth2,{n:8})})}
    if(f.vx&&f.wear==='vest');else if(f.wear==='vest'&&P==='queen'){const Y=M.hips[0],k=y=>Y+y*h;loft(B,[[k(-.12),.225*w,.215*w,-.03],[k(.02),.2*w,.178*w,-.024],[k(.14),.158*w,.14*w,-.01],[k(.26),.102*w,.098*w],[k(.36),.13*w,.118*w,.006],[k(.45),.163*w,.14*w,.012],[k(.53),.158*w,.12*w,.004],[k(.57),.13*w,.1*w]],'fur',(V,t)=>t<.08||Math.abs(V.u[0]-.5)<.115?C.cloth2:C.cloth,{seg:16,ring:12,a0:.5,a1:6.283-.5});for(const s of[-1,1])for(const y of[.3,.4])E(B,s*.062*w,k(y),(y<.35?.098:.125)*w,.013,.013,.012,'fur',[1,.85,.35],{seg:5,ring:3})}
    else if(f.wear==='vest'){const y=P==='anthro'?L+.36*h:P==='brute'?L+.4*h:L+.24,X=P==='anthro'?.22:P==='brute'?.45:.27;E(B,0,y,.0,X*w,P==='anthro'?.21*h:.28*h,X*.78*w+(P==='brute'?-.03:0),'fur',V=>V.u[1]>.72?C.cloth2:C.cloth,{seg:12,ring:5,lo:-.8,hi:.75,a0:.42,a1:6.283-.42});for(const s of[-1,1])E(B,s*.075,y-.05,X*.78*w-.0,.014,.014,.014,'fur',[1,.85,.35],{seg:5,ring:3})}
    if(f.wear==='pauldron'){const a=M.arm;for(const s of[-1,1])E(B,s*(a[0]+.035),a[1]+.04,a[2],.12*a[3],.09*a[3],.12*a[3],'plate',s<0?[.78,.82,.9]:[.62,.67,.76],{seg:9,ring:4,lo:-.2});B.limb([-a[0],a[1]+.02,.1],[a[0]*.8,qy+.04,b*1.02],.022,.022,'fur',[.36,.22,.14],{n:4})}}

  /* ---------- arms ---------- */
  const[ax,ay,az,al,at]=M.arm,tk=at||1;
  if(f.arms!=='none')for(const s of[-1,1]){const g=part(s<0?'armR':'armL',[s*ax,ay,az],s<0?'armR':'armL'),slim=P==='queen',oq=slim?.72:1,A=[s*ax,ay,az],kn=fm>1&&!slim,e=kn?[s*(ax+.13*al),ay-.13*al,az-.07*al]:[s*(ax+.1*al*oq),ay-.17*al,az-.015],e2=kn?[s*(ax+.1*al),ay-.26*al,az+.075*al]:null,W=kn?[s*(ax+.15*al),ay-.365*al,az+.01]:[s*(ax+.135*al*oq),ay-.34*al,az+.1*al],hd=kn?[s*(ax+.145*al),ay-.42*al,az+.045*al]:[s*(ax+.14*al*oq),ay-.4*al,az+.135*al];
    const up=(a,b,c)=>{g.J=e2?[[...e,b*tk*1.05],[...e2,b*tk*.95],[...W,c*tk*.9,sock]]:[[...e,b*tk*(slim?.95:1.02)],[...W,c*tk*(slim?.74:.98),sock]];g.tip=hd.map((v,i)=>v+(v-W[i])*.6);if(slim){const m=(p,q,t,o=0)=>[p[0]+(q[0]-p[0])*t+s*o,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],R=(p,r)=>[...p,r*tk];tube(g,[R([A[0]-s*.02,A[1]+.025,A[2]],a*.8),R(m(A,e,.16,.008),a*1.12),R(m(A,e,.6,.006),a*.92),R(e,b*.94),R(m(e,W,.4,.004),b*1.02),R(W,c*.74),R(hd,c*.7)],F,t=>t>.55?mixc(C.main,sock,(t-.55)*2.4):C.main,{n:8});return}g.limb(A,e,a*tk,b*tk,F,C.main,{n:7});if(e2){g.limb(e,e2,b*tk,b*tk*.9,F,C.main,{n:7});g.limb(e2,W,b*tk*.9,c*tk*.85,F,C.main,{n:7,col2:sock});g.limb(W,hd,c*tk*.8,c*tk*.9,F,sock,{n:6})}else g.limb([e[0],e[1]+.01,e[2]],W,b*tk,c*tk,F,C.main,{n:7,col2:sock})};
    if(f.arms==='paws'||f.arms==='claws'){up(.062*al,.05*al,.046*al);if(!f.met)E(g,hd[0]-s*.035*al*tk,hd[1]-.01,hd[2]-.012,.036*al*tk,.04*al*tk,.038*al*tk,F,fm?[.3,.12,.14]:[1,.6,.64],{seg:6,ring:4});E(g,...hd,.058*al*tk,.06*al*tk,.056*al*tk,F,sock,{seg:8,ring:5});for(let i=0;i<4;i++){const th=i===3,x=hd[0]+(th?-s*.05*al:(i-1)*.032*al)*tk,y=hd[1]-(th?.0:.045*al)*tk,z=hd[2]+(th?.04:.03)*al*tk;E(g,x,y,z,.019*al*tk,.027*al*tk,.021*al*tk,F,sock,{seg:5,ring:3});const n=f.arms==='claws'?.1:.032;g.limb([x,y-.012,z+.012],[x+(th?-s*.02:0),y-n*al*tk,z+n*.7*al*tk],.015*al*tk,0,F,claw,{n:3})}if(f.fluff!=='none'&&!f.met)for(let i=0;i<2;i++)g.limb(e,[e[0]+s*.05,e[1]-.04-i*.03,e[2]-.09],.035,0,F,C.main,{n:4})}
    if(f.arms==='fists'){up(.07*al,.062*al,.08*al);E(g,...hd,.095*al*Math.sqrt(tk),.09*al*Math.sqrt(tk),.095*al*Math.sqrt(tk),F,sock===C.main?C.lite:sock,{seg:9,ring:6});for(let i=0;i<3;i++)E(g,hd[0]+(i-1)*.05*al*tk,hd[1]-.03,hd[2]+.085*al*Math.sqrt(tk),.028*al*tk,.034*al*tk,.026*al*tk,F,C.pale,{seg:6,ring:3});g.limb([W[0],W[1]+.03,W[2]-.01],[W[0],W[1]-.015,W[2]+.01],.092*al*tk,.092*al*tk,'plate',C.acc,{n:9})}
    if(f.arms==='wings'){const n=M.fold?5:6,sp=M.fold?1:1.15;g.limb(A,[s*(ax+.13*sp),ay-.06,az-.04],.05,.036,F,C.main,{n:6});for(let i=0;i<n;i++){const u=i/(n-1),b=[s*(ax+.03+.13*sp*u),ay-.02-.05*u,az-.03-.02*i],t=M.fold?[s*(ax+.06+.05*u),ay-.3+.1*u,az-.14-.2*u]:[s*(ax+.1+.34*u*sp),ay-.36+.13*u,az-.08-.05*i],m=[(b[0]+t[0])/2+s*.045,(b[1]+t[1])/2+.02,(b[2]+t[2])/2];g.fan([b,m,t,[(b[0]+t[0])/2-s*.045,(b[1]+t[1])/2-.02,(b[2]+t[2])/2]],F,i%2?C.pale:mixc(C.main,C.pale,.4),{n:[s*.5,.4,.75]})}g.fan([[s*ax,ay+.03,az+.03],[s*(ax+.16*sp),ay-.03,az-.02],[s*(ax+.13*sp),ay-.17,az-.05],[s*(ax+.02),ay-.15,az]],F,C.main,{n:[s*.6,.4,.7]})}
    if(f.arms==='pincers'){up(.045*al,.036*al,.05*al);const c=C.acc;E(g,...hd,.075*al*tk,.07*al*tk,.08*al*tk,F,c,{seg:8,ring:5});for(const q of[-1,1]){const m=[hd[0]+q*.07*al*tk,hd[1]-.05*al,hd[2]+.12*al*tk];g.limb([hd[0]+q*.03*al,hd[1]-.02,hd[2]+.03],m,.05*al*tk,.036*al*tk,F,c,{n:5});g.limb(m,[hd[0]+q*.012,hd[1]-.09*al,hd[2]+.23*al*tk],.036*al*tk,0,F,claw,{n:5})}}
    if(f.arms==='tendrils'){let p=A;for(let j=1;j<=5;j++){const q=[s*(ax+.055*j*al*(j>3?.85:1)),ay-.085*j*al+(j>3?(j-3)*.09:0),az+.02*j+Math.sin(j)*.02];g.limb(p,q,(.055-j*.007)*al*tk,(.048-j*.007)*al*tk,F,j%2?C.main:C.acc,{n:6});if(j===2||j===4)(g.J=g.J||[]).push([...q,(.05-j*.007)*al*tk]);g.tip=q;p=q}hd[0]=p[0];hd[1]=p[1];hd[2]=p[2]}
    if(f.arms==='fins'){g.fan([[s*ax,ay+.06,az],[s*(ax+.26*al),ay-.04,az+.02],[s*(ax+.2*al),ay-.12,az+.01],[s*(ax+.27*al),ay-.24*al,az],[s*ax,ay-.1,az]],F,C.acc,{n:[s*.3,.5,.8]});g.limb([s*ax,ay,az],[s*(ax+.22*al),ay-.08,az+.02],.03,.012,F,C.accD,{n:4})}
    if(BEAST.arms[f.arms]){BEAST.arms[f.arms]({...X,g,s,A,e,W,hd,al,tk,up,sock});const j=(a,b,c,r)=>[A[0]+s*a*al,A[1]+b*al,A[2]+c,r*al*tk],t={scythes:()=>[j(.11,-.02,.13*al,.045),j(.13,.17,.27*al,.035)],cannon:()=>[j(.1,-.15,.02,.05)],sleeves:()=>[j(.13,-.15,.03*al,.07)],blades:()=>[j(.17,.05,-.03,.04),j(.24,-.12,.14*al,.045)]}[f.arms];if(t){g.J=t();g.tip=f.arms==='cannon'?[A[0]+s*.13*al,A[1]-.2*al,A[2]+.5*al]:f.arms==='sleeves'?j(.2,-.36,.15*al,0).slice(0,3):f.arms==='scythes'?j(.07,-.28,.38*al,0).slice(0,3):j(.13,-.52,.46*al,0).slice(0,3)}}
    if(s<0&&['paws','claws','fists','pincers','tendrils',...BEAST.armGrip].includes(f.arms)){const o=g.J?g.J[g.J.length-1]:A;grip={part:'armR',pos:[hd[0]-o[0],hd[1]-o[1],hd[2]-o[2]+.02],rx:.62,rz:.5,k:P==='brute'?1.25:P==='anthro'||P==='queen'?1.08:.95}}
  }
  if(!grip){if(!mg&&['canine','feline','dragon','deer','rodent'].includes(f.head)){const q=Q(0,-.12,f.head==='feline'?.27:.33),pv=out.head.pv;grip={part:'head',pos:[q[0]+.12-pv[0],q[1]-pv[1],q[2]-pv[2]],rx:0,rz:1.45,k:.85}}else grip={part:null,pos:[-.55*Math.max(1,w),hy*.72,.18],rx:.35,k:.95}}

  /* ---------- tail ---------- */
  if(f.tail!=='none'){const Tt=part('tail',M.tail,'tail'),[x,y,z]=M.tail,q=M.ts,V=(a,b,c)=>[x+a*q,y+b*q,z-c*q],R=v=>v*q;
    if(BEAST.tail[f.tail])BEAST.tail[f.tail]({...X,g:Tt,V,R});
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
  if(BEAST.back[f.back])BEAST.back[f.back]({...X,bk,row});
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
  if(f.back==='moth')for(const s of[-1,1]){const wy=bk.wingY||(bk.up?bk.y+.08:mg?bk.y-.24:bk.y-.06),px=[s*bk.x*.75,wy,bk.z+.03],g=part(s<0?'wingL':'wingR',px,s<0?'wingL':'wingR'),n=[s*.15,.45,.88],nb=[s*.15,.45,-.88],k0=bk.up?1.05:.9,V=(p,o=0)=>[px[0]+s*p[0]*k0,px[1]+p[1]*k0,px[2]-(p[0]*.16+(p[2]||0))*k0+o];
    const wing=(o,cx,cy,eye,er,dz)=>{const put=(k,c,z)=>g.fan([[cx,cy],...o,o[0]].map(p=>V([cx+(p[0]-cx)*k,cy+(p[1]-cy)*k,dz],z)),F,c,{n:z<0?nb:n});put(1,C.accD,0);for(const z of[.012,-.012]){put(.86,C.acc,z);put(.66,C.pale,z*1.6);put(.42,mixc(C.main,C.pale,.35),z*2.2)}for(const z of[1,-1]){const disc=(r,c,d)=>g.fan(Array.from({length:9},(_,i)=>V([eye[0]+Math.sin(i/9*6.283)*r,eye[1]+Math.cos(i/9*6.283)*r,dz],z*d)),F,c,{n:z<0?nb:n});disc(er,C.ink,.034);disc(er*.72,C.iris,.042);disc(er*.38,WHITE,.05)}};
    wing([[.0,.0],[.05,-.12],[.13,-.36],[.25,-.45],[.36,-.38],[.4,-.2],[.34,-.02]],.2,-.16,[.26,-.25],.065,.035);
    wing([[.0,-.06],[.02,.06],[.16,.28],[.38,.45],[.66,.5],[.7,.4],[.63,.24],[.6,.08],[.46,-.05],[.2,-.12]],.3,.12,[.44,.25],.085,0);
    g.limb(V([0,0]),V([.17,.28]),.026,.018,F,C.far,{n:5});g.limb(V([.17,.28]),V([.62,.49]),.018,.007,F,C.far,{n:4})}
  Object.assign(X,{H,hx,hy,hz,rx,ry,rz,mg});kitOut(X);
  return{parts:out,hover,top:hy+ry,grip,upright:M.upright};
}
const monCache=new Map();
// Keep the LRU bounded even when a whole dex of high-detail forms is previewed.
// A joined skin duplicates the source attributes and also carries its matrix palette.
let monCachedVertices=0;
const monVertexBudget=2800000;
/* cut a finished limb where it bends. J is a list of [x, y, z, radius, color]; every triangle goes to the bone it lies nearest */
function splitLimb(g,pv,J,tip){
  const R=[[0,0,0],...J.map(j=>[j[0]-pv[0],j[1]-pv[1],j[2]-pv[2]])],l=R.length,last=R[l-1],E=tip?tip.map((v,i)=>v-pv[i]):[last[0],Math.min(last[1]-.04,-pv[1]+.02),last[2]+.12],pt=[...R,E],o=R.map(()=>{const q=new Geo();q.map=g.map;q.exact=g.exact;return q}),m=g.p.length/9,wh=new Int8Array(m).fill(-1);for(const[a,b,i]of g.own||[])wh.fill(Math.min(i,l-1),a,b);
  for(let t=0;t<m;t++){let k=wh[t];if(k<0){const c=[0,1,2].map(i=>(g.p[t*9+i]+g.p[t*9+3+i]+g.p[t*9+6+i])/3);let best=1e9;for(let i=0;i<l;i++){const a=pt[i],b=pt[i+1],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],u=clamp01(((c[0]-a[0])*d[0]+(c[1]-a[1])*d[1]+(c[2]-a[2])*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1)),e=Math.hypot(a[0]+d[0]*u-c[0],a[1]+d[1]*u-c[1],a[2]+d[2]*u-c[2]);if(e<best-1e-5){best=e;k=i}}}
    const q=o[k],r=R[k];for(let v=t*3;v<t*3+3;v++){q.p.push(g.p[v*3]-r[0],g.p[v*3+1]-r[1],g.p[v*3+2]-r[2]);q.n.push(g.n[v*3],g.n[v*3+1],g.n[v*3+2]);q.u.push(g.u[v*2],g.u[v*2+1]);q.c.push(g.c[v*3],g.c[v*3+1],g.c[v*3+2]);q.s.push(g.s[v]);q.g.push(g.g[v]);q.h.push(g.h[v])}}
  if(!g.one)for(let i=1;i<l;i++){const j=J[i-1];o[i].q=1;o[i].ellipsoid(0,0,0,j[3],j[3],j[3],'fur',j[4]||g.jc||WHITE,{seg:7,ring:4})}
  return o.map((q,i)=>({g:q.build(),o:i?R[i].map((v,k)=>v-R[i-1][k]):null}));
}
function monBuild(c){
  const f=c.ph&&!c.g?{...c.ph,hue:c.hue,hue2:c.hue2,bw:c.bw,bh:c.bh,met:c.types.includes('Metal')||c.types.includes('Cyber'),sz:c.sz}:{...pheno(c)};if(c.fittings)mfShape(f,c.fittings);f.form=monForm();const key=JSON.stringify(f);let m=monCache.get(key);
  if(m){monCache.delete(key);monCache.set(key,m);return m}
  Geo.Q=1;const a=monParts(f),nrm=1.16*NORM[f.torso]*(f.sz||1)*[1,1,1.04,1.12][f.form],jc=monColors(f).main;Geo.Q=1;m={key,f,nrm,grip:a.grip,upright:a.upright,hover:a.hover,top:a.top*nrm,ymax:nrm*(Math.max(...Object.values(a.parts).map(p=>p.g.p.reduce((v,q,i)=>i%3===1&&q+p.pv[1]>v?q+p.pv[1]:v,0)))+a.hover),map:skin(f),geo:Object.entries(a.parts).map(([k,p])=>{const b={k,pv:p.pv,anim:p.anim,i:p.i,kids:[]};p.g.jc=jc;if(p.g.J){const s=splitLimb(p.g,p.pv,p.g.J,p.g.tip);b.g=s[0].g;b.kids=s.slice(1)}else b.g=p.g.build();return b})};
  m.vertexCost=m.geo.reduce((n,g)=>n+g.g.attributes.position.count+g.kids.reduce((z,k)=>z+k.g.attributes.position.count,0),0);
  monCachedVertices+=m.vertexCost;
  monCache.set(key,m);
  while(monCache.size>1&&(monCache.size>110||monCachedVertices>monVertexBudget)){
    const[k,o]=monCache.entries().next().value;monCache.delete(k);
    monCachedVertices-=o.vertexCost;
    o.joined?.dispose();o.geo.forEach(g=>{g.g.dispose();g.kids.forEach(k=>k.g.dispose())});o.map.dispose()}
  return m;
}
/* a posable instance; userData.rig does the acting, userData.tick(time, walking) moves it */
const GAIT={anthro:'walk',biped:'walk',quad:'trot',snake:'slither',worm:'inch',blob:'hop',bird:'waddle',bug:'scuttle',floater:'glide',brute:'stomp',queen:'sway'};
function monModel(c){
  const b=monBuild(c),g=new THREE.Group(),inner=new THREE.Group(),mat=psMat(b.map,{dimK:.45,rim:1.5});g.add(inner);const P={},by={},pv={};for(const q of b.geo)pv[q.k]=q.pv;
  const nodes=[],joined=typeof mmBind==='function'&&b.geo.reduce((n,p)=>n+1+p.kids.length,0)<=mmLimit&&R3?.capabilities.maxVertexUniforms>=240;
  function joint(geometry){
    if(!joined)return new THREE.Mesh(geometry,mat);
    const j=new THREE.Group();j.geometry=geometry;nodes.push(j);return j;
  }
  for(const q of b.geo){const m=joint(q.g),host=(q.k==='ears'||q.k==='jaw'||q.k==='prop')&&by.head;m.position.set(...(host?q.pv.map((v,i)=>v-pv.head[i]):q.pv));(host||inner).add(m);by[q.k]=m;let h=m;const js=m.userData.j=[];for(const s of q.kids){const c=joint(s.g);c.position.set(...s.o);h.add(c);js.push(c);h=c}(P[q.anim]=P[q.anim]||[]).push([m,q.pv,q.i])}
  let blade=null,free=null,arm=null;if(c.w&&SWORDS[c.w]&&SWORDS[c.w].fam){arm=armMount(b,c.w,by,inner,()=>new THREE.Mesh(swordGeo(c.w),plainMat));blade=arm.m;if(arm.free)free=blade}else if(c.w&&SWORDS[c.w]){const G=b.grip;blade=new THREE.Mesh(swordGeo(c.w),plainMat);blade.scale.setScalar(G.k);blade.position.set(...G.pos);blade.rotation.set(G.rx||0,0,G.rz||0);if(SWORDS[c.w].notes){const q=axeMount(b);blade.scale.setScalar(q.k);blade.position.set(...q.pos);blade.rotation.set(q.rx,0,-1.15);inner.add(blade)}const host=!SWORDS[c.w].notes&&G.part&&by[G.part],hj=host&&host.userData.j;(hj&&hj.length?hj[hj.length-1]:host||inner).add(blade);if(!host&&!SWORDS[c.w].notes)free=blade}
  if(b.f.ghost)mat.uniforms.uFade.value=.16;const seed=hashStr(b.key),L=k=>(P[k]||[]).map(m=>m[0]),fv=mat.uniforms.uFace.value;
  const rig=new Rig({inner,form:b.f.form,up:!!b.upright,seed:seed%97,n:b.nrm,hover:b.hover,mid:(b.top/b.nrm)*.5,gait:GAIT[b.f.torso],persona:['queen','vixen','badonk'].includes(b.f.torso)?'regal':personaOf(seed>>>4,b.f.eye),head:by.head,jaw:by.jaw,ears:by.ears,armR:by.armR,armL:by.armL,legA:L('legA'),legB:L('legB'),tails:L('tail'),wingL:by.wingL,wingR:by.wingR,tent:L('tent'),segs:P.seg||[],hips:by.hips,skirts:[by.skirt,by.skirtR,by.skirtL],coiled:['queen','vixen','badonk'].includes(b.f.torso)&&b.f.legs==='none',armWings:b.f.arms==='wings',armed:!!blade&&!free,free,freeY:arm?arm.y||0:free?b.grip.pos[1]:0,arm,face:n=>{const q=FACE[n]||FACE[n==='talk'?'normal':''];q&&n!=='normal'?fv.set(q[0],q[1]):fv.set(0,0)}});
  if(BEAST.gait[b.f.torso]||P.cape||P.prop)rig.beast=P;
  g.userData={headM:by.head,mat,key:b.key,f:b.f,inner,blade,rig,top:b.top+b.hover,base:b.f.ghost?.16:0,tick:(t,w=0,q)=>{rig.tick(t,w,q);formWatch(b.f.form)}};
  if(b.f.aura){const a=new Geo();a.map=fxUv;a.quad([-.95,-.35,-.25],[.95,-.35,-.25],[.95,1.55,-.25],[-.95,1.55,-.25],'glow',mulc(hex(b.f.aura),.75),{s:-1});const m=new THREE.Mesh(a.build(),glowMat);m.renderOrder=2;m.userData.aura=true;g.add(m);g.userData.aura=m}
  rig.tick(.01,0,true);castAll(g);if(joined)mmBind(g,b,mat,nodes);return g;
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
  if(SWORDS[id].mf)mfWeapon(g,id);if(id==='guitar')guitarGeo(g);if(SWORDS[id].fam)armGeo(g,id);
  if(id==='claymore'){blade(line(1.16,.052,8,()=>0,t=>t>.92?.7:1-t*.22),.018);for(const s of[-1,1]){g.limb([0,.05,0],[s*.19,.13,0],.022,.016,'metal',[.72,.75,.82],{n:6});for(const[a,b]of[[.02,0],[-.02,0],[0,.02],[0,-.02]])g.ellipsoid(s*.205+a,.14+b,0,.015,.015,.012,'metal',[.8,.83,.9],{seg:5,ring:3})}hold(.3,.024,[.3,.42,.28]);ball(-.33,.044,[.75,.78,.85])}
  return swordGeos[id]=g.build();
}
const swordPic=(id,size=96)=>copyOf(propSnap('sw'+id,()=>{const g=swordGeo(id).clone();g.rotateZ(-.72);if(SWORDS[id].fam){g.computeBoundingBox();const b=g.boundingBox,k=1.32/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);g.translate(-(b.max.x+b.min.x)/2,-(b.max.y+b.min.y)/2,0);g.scale(k,k,k);g.translate(0,.32,0)}return g},{y:.32,d:3.3,up:.02,ry:.25}),`width:${size}px;height:${size}px;flex:none`);
const freeModel=g=>{if(g.userData.mat)g.userData.mat.dispose();if(g.userData.aura)g.userData.aura.geometry.dispose()};
/* menu portrait, cached as a small bitmap */
const snaps=new Map();
const SNAP=+(window.SNAPX||256);   /* portrait size in pixels */
function monSnap(c,sil){
  const b=monBuild(c),k=b.key+(sil||'')+(c.w||'');let v=snaps.get(k);if(v)return v;
  const m=monModel(c),size=SNAP;if(m.userData.aura)m.userData.aura.visible=false;m.rotation.y=.62;m.userData.rig.persona='cocky';m.userData.rig.seed=0;m.userData.tick(.4,0,true);m.userData.rig.face('');{let t=Math.max(1.25,b.ymax);const y0=t;if(NEW3.has('torso'+b.f.torso)&&!['vixen','badonk','hulk','kaiju'].includes(b.f.torso)){if(!b.len){let q=0;for(const p of b.geo){const a=p.g.attributes.position;for(let i=0;i<a.count;i+=3)q=Math.max(q,Math.abs(a.getZ(i)+p.pv[2]))}b.len=q*b.nrm}t=Math.max(t,b.len*1.28)}v=snap(m,size,{y:(y0*.35+t*.12),d:1.1+t*2.7})}freeModel(m);const x=v.getContext('2d');
  if(sil){x.globalCompositeOperation='source-in';x.fillStyle=sil;x.fillRect(0,0,size,size)}
  else if(b.f.aura){x.globalCompositeOperation='destination-over';const[r,g,bl]=hex(b.f.aura).map(q=>q*255|0),h=size/2,q=x.createRadialGradient(h,h,2,h,h,h*.96);q.addColorStop(0,`rgba(${r},${g},${bl},.85)`);q.addColorStop(1,`rgba(${r},${g},${bl},0)`);x.fillStyle=q;x.fillRect(0,0,size,size)}
  if(b.map.image)snaps.set(k,v);if(snaps.size>220)snaps.delete(snaps.keys().next().value);return v;
}
function propSnap(k,geo,o){let v=snaps.get('p'+k);if(!v){const m=new THREE.Mesh(geo(),plainMat);m.rotation.y=o&&o.ry||.4;v=snap(m,128,o);m.geometry.dispose();snaps.set('p'+k,v)}return v}
function eggGeo(c){const g=new Geo(),f=monBuild(c).f,col=monColors(f);g.at(0,0,0).ellipsoid(0,.55,0,.42,.55,.42,'fur',V=>{const s=Math.sin(V.u[0]*18.8+V.u[1]*3)*Math.cos(V.u[1]*11);return s>.42?col.main:s<-.6?col.acc:[1,.96,.88]},{seg:10,ring:8,flat:0});return g.build()}
function trophyGeo(){const g=new Geo(),G=[1,.82,.25];g.at(0,0,0).box(-.32,0,-.32,.32,.22,.32,'board',[.75,.25,.25]);g.limb([0,.22,0],[0,.5,0],.1,.07,'gold',WHITE,{n:6});g.limb([0,.48,0],[0,1.1,0],.12,.42,'gold',WHITE,{n:8});for(const s of[-1,1]){g.limb([s*.38,1,0],[s*.62,.9,0],.05,.05,'gold',G,{n:4});g.limb([s*.62,.92,0],[s*.52,.66,0],.05,.05,'gold',G,{n:4});g.limb([s*.52,.68,0],[s*.25,.62,0],.05,.05,'gold',G,{n:4})}g.ellipsoid(-.1,.86,.32,.13,.13,.06,'white',[1,.36,.54],{seg:7,ring:4});g.ellipsoid(.1,.86,.32,.13,.13,.06,'white',[.2,.62,1],{seg:7,ring:4});return g.build()}

/* ---------- people ---------- */
const LOOKS=[['#ff5c5c','#f6c79c','#5a3320',null],['#2fa7c9','#8a5a3a','#241a2e',null],['#ffb52e','#f3d1b0','#b5482a','#37477d'],['#6ab04a','#c98d62','#1d1626',null],['#e05a9c','#f8d9bf','#e9c14c',null],['#6a62c9','#a8714a','#3a2030','#ffd23f'],['#3d5a80','#f0c39a','#8a8a94','#ff5c5c'],['#f07b3f','#70462c','#161019',null]].map(l=>({shirt:l[0],skin:l[1],hair:l[2],hat:l[3],pants:'#3a3560',bag:'#c98a4b'}));
const HERO={shirt:'#26324f',skin:'#e0a478',hair:'#2a1a26',hat:'#e0303f',pants:'#23263a',bag:'#1f9a90'};
const TANSY={...LOOKS[3],shirt:'#f2f0ff',hair:'#d9d3ea',hat:'#7b55d1'};
const PFACES=['face','face_shut','face_happy','face_shock','face_angry','face_talk','face_sad'];
/* people are drawn from the same few shapes again and again, so keep them */
const folkGeo=new Map();
/* acting.js sets this while it casts somebody for a scene: the pack and the long hair are then cut loose, so that they can swing */
let acSplit=0;
// A wardrobe is selected once per cached look. Offsets align the cuffs with
// the existing shoulder and hip pivots, including long-haired men.
function pmOutfit(l){
  if(typeof PEOPLE_MESH==='undefined'||!l?.shirt||l.skin==='#c9a06a')return null;
  const p=l.p||{},kid=p.kid||l===LOOKS.st_kid||l===LOOKS.rv_pim||l===LOOKS.sg_nell;
  const crown=p.hat==='crown'&&p.hair==='tied',prof=p.hat==='brim'&&p.hair==='long'&&p.age>=.68;
  const old=!kid&&p.age>=.68,fem=!crown&&(p.fem??!!l.long),broad=!kid&&(l.beard||p.w>.45);
  const id=l.shirt==='#24304e'&&l.hat==='#1c2540'&&l.beard?'pellow':
    l.shirt==='#8a4a3a'&&l.hair==='#6a3a20'&&l.long&&!l.apron?'stile':'';
  const base=id||((l.fit?l.fit.fem:l.long)?'stile':'pellow'),v=hashStr(l.hair+l.shirt)%3;
  const body=[id?id+'body':kid?'child':old?'elder':broad?'broad':fem?'woman':'lean'];
  if(l.apron)body.push('apron');
  else if(!id&&!l.nobag&&!l.bunny)body.push('straps');
  const head=id?[id+'head']:[kid?'young':fem?'soft':'jaw'];
  if(prof)head.push('professor');
  else if(crown)head.push('coronet');
  else if(!id){
    if(l.beard&&!kid)head.push('beard');
    if(l.hat&&!l.bunny)head.push(p.hat==='beanie'?'knit':fem&&p.hat!=='cap'?'beret':'cap');
    else if(old)head.push('grey');
    else if(l.long&&!l.rock)head.push('fringe');
    else head.push(v===1?'sweep':'crop');
    if(!l.hat&&!l.rock&&!old&&!(kid&&l.long)&&(p.hair==='messy'||kid||v===2))head.push('tuft');
    if(p.hair==='tied'&&!l.hat)head.push('bun');
  }
  const sh=hex(l.shirt),hr=hex(l.hair),sk=hex(l.skin),bag=hex(l.bag);
  const colors={skin:mixc(sk,WHITE,.09),shade:mulc(sk,.8),hair:mulc(hr,1.14),
    lock:mulc(hr,.68),shine:mixc(mulc(hr,1.16),hex('#ffb86c'),.28),
    mint:id?hex('#35e5cc'):mixc(bag,WHITE,.28),tie:hex('#ff4154'),
    shirt:id?mixc(sh,hex(id==='stile'?'#ff592e':'#365ee7'),.45):sh,
    light:mixc(sh,WHITE,.28),dark:mulc(sh,.72),hat:l.hat&&(id?mixc(hex(l.hat),hex('#3058d4'),.4):hex(l.hat)),
    pants:hex(l.pants),bag,packshade:mulc(bag,.65),apron:l.apron&&hex(l.apron),
    gold:hex('#ffbf51'),brass:hex('#ac6123'),ivory:hex('#ffe9c2'),ink:hex('#160f21'),
    boot:id?hex('#482c29'):mixc(mulc(bag,.5),[.2,.15,.18],.5)};
  if(prof||crown)Object.assign(colors,{hair:hex('#faf9ff'),lock:hex('#b4accd'),shine:WHITE});
  const out={id,base,kid,old,fem,head,body,colors,prof,crown,back:crown?'queue':'stilehair'};
  return l.fit&&typeof ofFit==='function'?ofFit(l,out):out;
}
function pmTrim(a,name,slot){
  return !a.id&&slot==='gold'&&/(arm|hand)$/.test(name);
}
function pmStudyPart(G,id,a,dx=0){
  const pieces=PEOPLE_MESH[id];
  if(!pieces)return false;
  G.style('fur',{});
  for(const [slot,p,n,indices] of pieces){
    if(pmTrim(a,id,slot))continue;
    for(const i of indices){
      const j=i*3;
      G.v([p[j]/10000+dx,p[j+1]/10000,p[j+2]/10000],
          [n[j]/127,n[j+1]/127,n[j+2]/127],G.map('fur',.5,.5),a.colors[slot]);
    }
  }
  return true;
}
function personModel(l,seed=1){
  const gk=JSON.stringify(l)+seed+(acSplit?'/':''),kept=folkGeo.get(gk),shapes=kept||[];let gi=0;if(!kept){if(folkGeo.size>160)folkGeo.delete(folkGeo.keys().next().value);folkGeo.set(gk,shapes)}
  /* pv is where the part turns, in the space of the whole body; par is where its host turns */
  const g=new THREE.Group(),rt=new THREE.Group(),mesh=(pv,f,host=rt,par=[0,0,0])=>{if(!shapes[gi]){const G=new Geo();G.exact=1;G.at(-pv[0],-pv[1],-pv[2]);f(G);
    // Children's head, face cells and attached locks share one enlargement.
    // Leave the neck origin and the scene's own height scaling alone.
    if(study?.kid&&pv[1]>=.95){
      for(let i=0;i<G.p.length;i+=3){
        G.p[i]=(G.p[i]+pv[0])*1.13-pv[0];
        G.p[i+1]=(G.p[i+1]+pv[1]-.95)*1.1+.95-pv[1];
        G.p[i+2]=(G.p[i+2]+pv[2])*1.13-pv[2];
      }
    }
    shapes[gi]=G.build()}const m=new THREE.Mesh(shapes[gi++],plainMat);m.position.set(pv[0]-par[0],pv[1]-par[1],pv[2]-par[2]);host.add(m);return m};g.add(rt);
  const c=k=>hex(l[k]),fem=l.fit?!!l.fit.fem:!!l.long,mane=l.fit?l.fit.cut==='long':fem,big=l.beard&&!l.fit||l.fit&&l.fit.big?1.1:1,sh=c('shirt'),sk=c('skin'),hr=c('hair'),pt=c('pants'),bag=c('bag'),sd=mulc(sh,.72),sl=mixc(sh,WHITE,.28),hd=mulc(hr,.78),hl=mixc(mulc(hr,1.16),WHITE,.06),shoe=mixc(mulc(bag,.5),[.2,.15,.18],.5),W1=[.96,.94,.9],bun=l.bunny,F='fur',E=(G,...a)=>G.ellipsoid(...a);
  const sw=(fem?.128:.148)*big,cw=(fem?.108:.122)*big,hw=(fem?.12:.112)*big,HP=.57,NK=.955,HY=1.115;
  const study=kept?null:pmOutfit(l);
  const part=(G,k,s=0)=>{
    if(!study||bun&&['hand','body','head'].includes(k))return false;
    if(study.fit&&!bun&&ofPart(G,study,k,s,s*(k==='arm'||k==='hand'?sw*.96:.062*big*(k==='thigh'?1:1.08))))return true;
    const names=k==='body'?study.body:k==='head'?study.head:k==='hair'?[study.back]:
      k==='pack'?['pack']:[study.base+(s<0?'L':'R')+k];
    if(!names.every(name=>PEOPLE_MESH[name]?.length))return false;
    const arm=k==='arm'||k==='hand',offset=arm?sw*.96-(fem?.12288:.156288):
      (.062*big-(fem?.062:.0682))*(k==='thigh'?1:1.08);
    for(const name of names)pmStudyPart(G,name,study,s*offset);
    return true;
  };
  const backG=G=>{if(part(G,'hair'))return;const v=hashStr(l.hair+l.shirt)%3,y1=v===1?.94:.84;for(let i=0;i<9;i++){const a=PI+(i-4)*.4,S=Math.sin(a),K=Math.cos(a);tube(G,[[S*.13,HY+.08,K*.13-.01,.042],[S*.162,HY-.03,K*.155-.012,.044],[S*.158,(HY+y1)/2-.02,K*.15-.02,.04],[S*.15+(i%2)*.01,y1+(i%3)*.025,K*.165-.02,.004]],F,i%2?hl:hr,{n:5})}};
  const packG=(G,b2)=>{if(part(G,"pack"))return;G.rbox(-.095,HP+.05,-.235,.095,HP+.32,-.1,.035,F,bag,{back:1,k:1});G.rbox(-.098,HP+.22,-.242,.098,HP+.33,-.1,.03,F,b2,{k:1,back:1});G.rbox(-.06,HP+.07,-.262,.06,HP+.17,-.225,.015,F,b2,{k:1,back:1});G.box(-.012,HP+.18,-.254,.012,HP+.25,-.24,'metal',[.9,.9,.95],{back:1});G.limb([-.12,HP+.355,-.165],[.12,HP+.355,-.165],.038,.038,F,mixc(bag,W1,.45),{n:7,cap:1});};
  /* torso: hips, waist, chest and shoulders; an open jacket over a shirt */
  mesh([0,0,0],G=>{
    if(part(G,'body')){
      if(!l.nobag&&!l.apron&&!acSplit)packG(G,mulc(bag,.72));
      return;
    }
    loft(G,[[HP-.075,hw*.86,.088],[HP-.02,hw*1.04,.104],[HP+.05,hw*.98,.096]],F,pt,{seg:10,ring:3});
    loft(G,[[HP+.01,hw*1.1,.108],[HP+.1,cw*.9,.092],[HP+.23,cw*1.1,.106,.004],[HP+.32,sw,.092],[HP+.365,sw*.7,.07],[NK,.056,.056]],F,sh,{seg:11,ring:8});
    loft(G,[[HP+.0,hw*1.13,.113],[HP+.035,hw*1.12,.112]],F,sd,{seg:11,ring:1});
    if(bun){loft(G,[[HP+.1,cw*.93,.096],[HP+.24,cw*1.12,.112,.004],[HP+.33,sw*.96,.096]],F,W1,{seg:5,ring:3,a0:-.45,a1:.45});for(const s of[-1,1])E(G,s*.036,.93,.075,.036,.024,.018,F,[.95,.2,.32],{seg:7,ring:4});for(const y of[.84,.77])E(G,0,y,.112,.011,.011,.009,'gold',WHITE,{seg:5,ring:3});E(G,0,HP+.02,-.135,.062,.06,.055,F,WHITE,{seg:8,ring:6});G.limb([0,.93,0],[0,.965,0],.07,.062,F,W1,{n:10})}
    else{/* shirt in the gap, zip edges, collar turned up, pockets */
      loft(G,[[HP+.04,hw*1.1,.11],[HP+.12,cw*.93,.095],[HP+.23,cw*1.12,.11,.004],[HP+.33,sw*.98,.096]],F,l.apron?sh:sl,{seg:4,ring:4,a0:-.27,a1:.27});if(!l.apron)for(const s of[-1,1]){G.limb([s*.03,HP+.03,.112],[s*.032,HP+.23,.118],.0085,.0085,F,sd,{n:4});G.limb([s*.032,HP+.23,.118],[s*.052,.935,.07],.0085,.012,F,sd,{n:4});G.quad([s*.05,HP+.055,.104],[s*.098,HP+.06,.074],[s*.096,HP+.1,.07],[s*.05,HP+.095,.098],F,sd,{n:[s*.4,.2,.9]});
        petal(G,0,0,s*.75,[[.05,.94,.05],[.08,.975,.045],[.095,.965,.0]],F,sd)}
      if(l.hat)E(G,0,.925,-.083,.085,.05,.055,F,sd,{seg:9,ring:5});else loft(G,[[.915,.085,.078,-.008],[.955,.076,.07,-.01],[.968,.062,.06,-.006]],F,sd,{seg:9,ring:2,a0:.7,a1:5.58})}
    /* the bag: straps in front, a flap, a rolled blanket */
    if(!bun&&!l.apron&&!l.nobag){const b2=mulc(bag,.72);if(!acSplit)packG(G,b2);for(const s of[-1,1]){tube(G,[[s*.082,HP+.33,-.1,.014],[s*.092,HP+.372,-.02,.015],[s*.09,HP+.28,.1,.014],[s*.1,HP+.13,.086,.013],[s*.098,HP+.08,-.08,.012]],F,b2,{n:4})}}
    if(l.apron){const ap=c('apron');loft(G,[[HP-.16,hw*1.3,.128],[HP+.04,hw*1.13,.116],[HP+.12,cw*.98,.102],[HP+.27,cw*1.12,.116,.004]],F,(V,t)=>t<.1?mulc(ap,.86):ap,{seg:6,ring:5,a0:-.95,a1:.95,hem:a=>a*a*.05});loft(G,[[HP+.095,cw*.98,.1],[HP+.125,cw*.98,.1]],F,mulc(ap,.84),{seg:11,ring:1});for(const s of[-1,1])G.limb([s*.075,HP+.27,.1],[s*.06,.945,.03],.012,.012,F,ap,{n:4});G.rbox(-.05,HP-.05,.112,.05,HP+.02,.13,.008,F,mulc(ap,.88),{k:1});for(const s of[-1,1])petal(G,0,-.09,PI+s*.5,[[.02,HP+.11,.02],[.07,HP+.12,.035],[.1,HP+.08,0]],F,ap)}
  });
  /* the head: a real skull and jaw, a small nose, ears */
  const NP=[0,NK-.005,0],head=mesh(NP,G=>{
    if(part(G,'head')){
      if(l.rock&&!l.hat)rockHair(G,(x,y,z,X,Y,Z,r,q)=>G.limb([x,y,z],[X,Y,Z],r,0,F,q?hl:hr,{n:5,flatten:.7}),HY,hr,hl,hd,F);
      if(mane&&!acSplit)backG(G);
      return;
    }
    G.limb([0,NK-.03,-.004],[0,1.02,.0],.05,.047,F,mulc(sk,.88),{n:7});
    const n0=G.n.length;E(G,0,HY+.02,-.004,.148,.15,.146,F,sk,{seg:11,ring:8});E(G,0,HY-.055,.028,.112*(fem?.94:1.04),.092,.108,F,sk,{seg:10,ring:6});/* skull and jaw shade as one form */for(let i=n0;i<G.n.length;i+=3){const x=G.p[i],y=(G.p[i+1]-(HY-NP[1]))*.8,z=G.p[i+2],q=Math.hypot(x,y,z)||1;G.n[i]=x/q;G.n[i+1]=y/q;G.n[i+2]=z/q}
    for(const s of[-1,1]){E(G,s*.147,HY-.005,-.008,.02,.036,.026,F,mulc(sk,.92),{seg:6,ring:4});E(G,s*.154,HY-.005,-.0,.01,.02,.014,F,mulc(sk,.74),{seg:5,ring:3})}
    G.limb([0,HY+.012,.138],[0,HY-.026,.166],.011,.018,F,mulc(sk,1.03),{n:5});E(G,0,HY-.03,.158,.02,.014,.014,F,mulc(sk,.95),{seg:6,ring:4});
    /* hair, built from locks over a cap */
    const cap=bun?null:l.hat;E(G,0,HY+.034,-.022,.16,.157,.156,F,hr,{seg:11,ring:5,lo:.32});E(G,0,HY+.02,-.046,.157,.15,.13,F,hr,{seg:10,ring:5,rot:-1.05,lo:.05});
    const lock=(x,y,z,X,Y,Z,r,q)=>G.limb([x,y,z],[X,Y,Z],r,0,F,q?hl:hr,{n:5,flatten:.7}),v=hashStr(l.hair+l.shirt)%3;
    if(!cap)for(let i=0;i<7;i++){const a=(i-3)*.34+(v-1)*.06,S=Math.sin(a),K=Math.cos(a);lock(S*.1,HY+.17-Math.abs(a)*.03,.02+K*.05,S*.166+(v-1)*.02,HY+.072+(i%2)*.02+(fem?-.01:.012),K*.158,.05,i%2)}
    else for(let i=0;i<5;i++){const a=(i-2)*.42;lock(Math.sin(a)*.14,HY+.105,Math.cos(a)*.128,Math.sin(a)*.158,HY+.058+(i%2)*.014,Math.cos(a)*.152,.034,i%2)}
    if(!fem){for(const s of[-1,1])G.limb([s*.145,HY+.06,.006],[s*.149,HY-.012,.012],.022,.007,F,hr,{n:4});for(let i=0;i<5;i++){const a=PI+(i-2)*.42;lock(Math.sin(a)*.13,HY-.02,Math.cos(a)*.125,Math.sin(a)*.15,HY-.105,Math.cos(a)*.15,.045,i%2)}if(!cap)for(let i=0;i<6;i++){const a=i*1.05+.5;lock(Math.sin(a)*.05,HY+.165,Math.cos(a)*.05-.03,Math.sin(a)*.13,HY+.225-(i%2)*.02,Math.cos(a)*.12-.05,.05,i%2)}}
    else{if(!acSplit)backG(G);for(const s of[-1,1])tube(G,[[s*.118,HY+.13,.075,.03],[s*.156,HY+.03,.082,.026],[s*.15,HY-.07,.075,.02],[s*.137,HY-.14,.07,.003]],F,hl,{n:5});if(v===2&&!cap)E(G,0,HY+.2,-.06,.06,.052,.06,F,hl,{seg:8,ring:5})}
    if(l.rock&&!cap)rockHair(G,lock,HY,hr,hl,hd,F);
    if(cap){const h=c('hat'),h2=mulc(h,.76);E(G,0,HY+.062,-.014,.171,.15,.168,F,h,{seg:12,ring:5,lo:.12});loft(G,[[HY+.08,.171,.168,-.014],[HY+.105,.17,.167,-.014]],F,h2,{seg:12,ring:1});E(G,0,HY+.212,-.014,.018,.012,.018,F,h2,{seg:6,ring:3});const br=t=>{const a=(t-.5)*1.9;return[Math.sin(a),Math.cos(a)]};for(let i=0;i<5;i++){const[a,b]=br(i/5),[d,e]=br((i+1)/5),k=q=>.028+Math.cos((q-.5)*2.6)*.05,p=(s,z,r,y)=>[s*(.165+r*.35),y,-.014+z*.16+r];G.quad(p(a,b,k(i/5),HY+.104),p(d,e,k((i+1)/5),HY+.104),p(d,e,0,HY+.096),p(a,b,0,HY+.096),F,h2,{n:[0,1,.25]});G.quad(p(a,b,k(i/5),HY+.092),p(d,e,k((i+1)/5),HY+.092),p(d,e,k((i+1)/5),HY+.104),p(a,b,k(i/5),HY+.104),F,mulc(h,.6),{n:[0,.1,1]})}
      E(G,0,HY+.13,.128,.044,.036,.02,F,W1,{seg:8,ring:4})}
    if(l.beard){E(G,0,HY-.078,.04,.118,.075,.108,F,hr,{seg:9,ring:5,hi:.55});for(const s of[-1,1]){G.limb([s*.14,HY+.03,.03],[s*.115,HY-.07,.06],.024,.034,F,hr,{n:5});G.limb([0,HY-.048,.148],[s*.062,HY-.066,.125],.014,.005,F,hd,{n:5})}for(let i=0;i<5;i++)lock((i-2)*.036,HY-.12,.09,(i-2)*.03,HY-.185,.1,.032,i%2)}
    if(bun){const e=c('bunny'),kk=[1,.62,.7],y=HY+.15;for(const s of[-1,1]){G.limb([s*.155,HY+.05,0],[s*.07,y+.03,0],.017,.017,F,[.12,.1,.16],{n:5});const m=[s*.105,y+.21,-.01],t=s<0?[-.12,y+.4,-.02]:[.18,y+.3,.05];G.limb([s*.07,y,0],m,.036,.052,F,e,{n:8,flatten:.8});G.limb(m,t,.052,.018,F,e,{n:8,cap:1});G.limb([s*.072,y+.03,.022],[m[0],m[1],m[2]+.036],.017,.026,F,kk,{n:6});if(s<0)G.limb([m[0],m[1],m[2]+.036],[t[0],t[1]-.03,t[2]+.026],.026,.008,F,kk,{n:6})}G.limb([-.07,y+.03,0],[.07,y+.03,0],.017,.017,F,[.12,.1,.16],{n:5})}});
  const loose=acSplit?{bag:!bun&&!l.apron&&!l.nobag?mesh([0,HP+.33,-.11],G=>packG(G,mulc(bag,.72))):null,hair:mane?mesh([0,HY+.06,-.05],backG,head,NP):null}:{};
  // Enlarge the eyes within the original seven cells and leave mouth height alone.
  const pmFaceV=v=>.94-v*.8+(study&&v===2/3?.044:0);
  const faces=PFACES.map(cell=>{const m=mesh(NP,G=>{const N=6;for(let i=0;i<N;i++)for(let j=0;j<3;j++){const p=(u,v)=>{const a=(u-.5)*(study?1.87:1.75),y=HY-.105+v*.19,t=(y-HY-.02)/.15,k=Math.sqrt(Math.max(.2,1-t*t*.72)),R=.1525*k+(v<.4?(.4-v)*.03:0);return[Math.sin(a)*R*1.0,y,-.002+Math.cos(a)*R*1.0+(v<.4?(.4-v)*.03:0)]},a=[i/N,(i+1)/N],b=[j/3,(j+1)/3],nn=u=>[Math.sin((u-.5)*1.2),.25,.9];G.quad(p(a[0],b[0]),p(a[1],b[0]),p(a[1],b[1]),p(a[0],b[1]),cell,WHITE,{uv:[a[0],pmFaceV(b[1]),a[1],pmFaceV(b[0])],ns:[nn(a[0]),nn(a[1]),nn(a[1]),nn(a[0])]})}},head,NP);m.visible=cell==='face';return m});
  /* hip, knee and foot */
  const lx=.062*big,KY=.305,leg=s=>{const x=s*lx,H=[x,HP-.03,0],K=[x*1.06,KY,.008],A=[x*1.08,.075,-.008],th=mesh(H,G=>{if(part(G,'thigh',s))return;tube(G,[[x*.98,HP+.0,0,.07*big],[x*1.02,HP-.12,.006,.066*big],[...K,.051]],F,pt,{n:7});if(!fem)G.quad([x+s*.055*big,HP-.16,.03],[x+s*.057*big,HP-.16,-.03],[x+s*.063*big,HP-.09,-.03],[x+s*.062*big,HP-.09,.03],F,mulc(pt,.76),{n:[s,.2,.2]})}),sn=mesh(K,G=>{if(part(G,'shin',s))return;E(G,...K,.052,.05,.053,F,pt,{seg:7,ring:4});tube(G,[[...K,.05],[x*1.07,.2,-.006,.05],[x*1.08,.1,-.008,.045]],F,pt,{n:7});G.limb([x*1.08,.125,-.007],[x*1.08,.092,-.007],.052,.054,F,mulc(pt,1.35),{n:7})},th,H),ft=mesh(A,G=>{if(part(G,'foot',s))return;G.limb([x*1.08,.1,-.008],[x*1.08,.05,-.006],.038,.045,F,shoe,{n:7});G.rbox(x*1.08-.047,.018,-.06,x*1.08+.047,.075,.06,.024,F,shoe,{k:1,back:1});E(G,x*1.08,.042,.068,.048,.034,.062,F,mixc(shoe,WHITE,.12),{seg:8,ring:4});G.rbox(x*1.08-.052,0,-.066,x*1.08+.052,.022,.128,.02,F,W1,{k:1,back:1});for(const z of[.03,.055])G.limb([x*1.08-.026,.079-(z-.03)*.4,z],[x*1.08+.026,.079-(z-.03)*.4,z],.006,.006,F,W1,{n:4})},sn,K);th.userData.j=[sn,ft];return th};
  /* shoulder, elbow and hand. The thumb points forward */
  const ax=sw*.96,arm=s=>{const A=[s*ax,.885,0],e=[s*(ax+.035),.735,-.008],w=[s*(ax+.046),.6,.012],h=[s*(ax+.048),.555,.018],a=mesh(A,G=>{if(part(G,'arm',s))return;E(G,...A,.056*big,.054,.056*big,F,sh,{seg:8,ring:5});tube(G,[[...A,.054*big],[s*(ax+.02),.81,-.004,.05*big],[...e,.043]],F,sh,{n:7});if(!bun)G.limb([s*(ax+.012),.85,0],[s*(ax+.017),.83,-.002],.058*big,.057*big,F,sl,{n:7})}),b=mesh(e,G=>{if(part(G,'hand',s))return;E(G,...e,.044,.044,.044,F,sh,{seg:7,ring:4});tube(G,[[...e,.043],[s*(ax+.042),.67,.0,.041],[...w,.036]],F,sh,{n:7});G.limb([w[0],w[1]+.022,w[2]-.004],[w[0],w[1]-.004,w[2]+.002],.042,.042,F,bun?W1:sd,{n:7,cap:1});
    E(G,h[0],h[1]+.006,h[2],.03,.036,.036,F,sk,{seg:7,ring:5});for(let i=0;i<3;i++)G.limb([h[0],h[1]-.018,h[2]+(i-1)*.021],[h[0]-s*.008,h[1]-.062+Math.abs(i-1)*.006,h[2]+.006+(i-1)*.02],.0135,.0105,F,i%2?sk:mulc(sk,.94),{n:5,cap:1});G.limb([h[0]-s*.006,h[1]+.006,h[2]+.026],[h[0]-s*.016,h[1]-.028,h[2]+.052],.0135,.0105,F,mulc(sk,.97),{n:5,cap:1});
    if(bun&&s>0){G.limb([h[0],h[1]-.04,.09],[h[0],h[1]-.04,.108],.17,.178,'gold',[.9,.92,1],{n:14,cap:1});for(const[x,y,q]of[[-.06,.03,[1,.6,.2]],[.06,.0,[.5,.95,.5]],[-.01,-.11,[.95,.95,1]]])G.limb([h[0]+x,h[1]-.04+y,.11],[h[0]+x,h[1]-.04+y,.22],.027,.037,F,q,{n:7,cap:1})}},a,A);a.userData.j=[b];return a};
  let cur=0;const rig=new Rig({inner:rt,person:1,seed:seed%97,mid:.7,head,legA:[leg(-1)],legB:[leg(1)],armR:arm(-1),armL:arm(1),persona:PERSONAS.filter(p=>p!=='fierce')[seed%5],fids:null,faces,loose,face:n=>{const i=Math.max(0,PFACES.indexOf('face_'+({hurt:'sad',dizzy:'shut'}[n]||n)));if(i!==cur){faces[cur].visible=false;faces[i].visible=true;cur=i}}});
  rig.fids={bouncy:['hop','wave','look','dance'],cocky:['flexing','tap','laugh','look'],sleepy:['yawn','scratch','look'],shy:['look','sneeze','tap'],goofy:['dance','scratch','laugh','shrug']}[rig.persona];
  if(bun){rig.hold='tray';rig.fids=['look','nod','wave']}
  if(l.axe){const m=new THREE.Mesh(swordGeo('guitar'),plainMat);m.scale.setScalar(.78);m.position.set(-.05,.72,.17);m.rotation.set(-.12,0,-1.15);rt.add(m)}
  g.userData={rig,tick:(t,w=0,q)=>rig.tick(t,w,q)};rig.tick(.01,0,true);castAll(g,castMat,m=>faces.includes(m));return g;
}

/* ---------- scenery; g is already placed at the tile ---------- */
const PROPC={meadow:[.38,.72,.26],marsh:[.22,.58,.46],badlands:[.42,.62,.3],storm:[.55,.58,.8],gloom:[.42,.28,.62],frost:[.3,.6,.58],amber:[.9,.52,.18],reef:[.28,.68,.42],canopy:[.2,.56,.28],glass:[.7,.9,.96],bone:[.94,.9,.8],ember:[.3,.24,.26]};
function propTree(g,b,v){
  if(typeof WILDTREE!=='undefined'&&WILDTREE[b])return WILDTREE[b](g,v);const c=PROPC[b];
  if(b==='meadow'||b==='marsh'&&v===1){g.limb([0,0,0],[.03,.75,0],.12,.08,'bark',[.62,.42,.26],{n:5});g.ellipsoid(0,1.2,0,.6,.58,.58,'leaf',v===1?mulc(c,1.14):c,{seg:7,ring:4,flat:1});g.ellipsoid(.22,.95,.2,.38,.34,.36,'leaf',mulc(c,.86),{seg:6,ring:3,flat:1});if(v===1&&b==='meadow')for(const[x,y,z]of[[.35,1.3,.36],[-.3,1.1,.44],[.02,1.45,.42]])g.ellipsoid(x,y,z,.07,.07,.07,'white',[1,.3,.3],{seg:5,ring:3})}
  else if(b==='marsh'){g.limb([0,0,0],[-.06,.9,0],.13,.07,'bark',[.5,.44,.3],{n:5});g.ellipsoid(0,1.25,0,.55,.34,.52,'leaf',c,{seg:8,ring:3,lo:-.2,flat:1});for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.sin(a)*.5,z=Math.cos(a)*.47;g.quad([x-.15,.5+(i%3)*.12,z*1.08],[x+.15,.5+(i%2)*.14,z*1.08],[x+.17,1.28,z],[x-.17,1.28,z],'tuft',mulc(c,1.05),{uv:[0,1,1,0],sway:0,n:[0,.6,.6]})}}
  else if(b==='badlands'){if(v===2){g.limb([0,0,0],[.04,.85,0],.44,.3,'crack',[.84,.48,.3],{n:6});g.limb([.04,.85,0],[.08,1.4,0],.36,.2,'crack',[.95,.58,.34],{n:6,cap:1})}else{g.limb([0,0,0],[0,1.2,0],.16,.15,'cactus',c,{n:6});g.ellipsoid(0,1.2,0,.15,.15,.15,'cactus',c,{seg:6,ring:3});for(const[s,y]of[[-1,.5],[1,.38]]){g.limb([s*.1,y,0],[s*.38,y+.03,0],.1,.1,'cactus',c,{n:5});g.limb([s*.36,y-.02,0],[s*.38,y+.44,0],.1,.09,'cactus',c,{n:5,cap:1})}g.ellipsoid(0,1.37,0,.08,.06,.08,'white',[1,.45,.6],{seg:5,ring:3})}}
  else if(b==='storm'){if(v===1){g.ellipsoid(0,.24,0,.46,.42,.4,'rock',[.5,.53,.72],{seg:6,ring:3,flat:1});g.limb([.05,.4,.05],[.12,1.1,0],.16,0,'crystal',[1,.86,.26],{n:4})}else for(const[x,z,h,r,q,t]of[[-.12,0,1.45,.22,[.56,.6,.82],.1],[.2,.12,.95,.17,[1,.84,.24],.18],[.05,-.2,.75,.14,[.64,.67,.88],-.1]]){g.limb([x,0,z],[x+t*.5,h*.72,z],r*.8,r,'crystal',q,{n:5});g.limb([x+t*.5,h*.72,z],[x+t,h,z],r,0,'crystal',q,{n:5})}}
  else if(b==='gloom'){g.limb([0,0,0],[.07,.5,0],.13,.1,'bark',[.42,.32,.52],{n:5});g.limb([.07,.5,0],[0,1.05,0],.1,.08,'bark',[.42,.32,.52],{n:5});if(v===1){for(const s of[-1,1]){g.limb([0,.85,0],[s*.34,1.3,.05],.06,0,'bark',[.42,.32,.52],{n:4})}g.limb([0,1.02,0],[.05,1.55,0],.08,0,'bark',[.42,.32,.52],{n:4})}else{g.ellipsoid(0,1.02,0,.6,.5,.58,'cap',v?[.68,.36,.76]:[.42,.32,.72],{seg:8,ring:3,lo:0});g.limb([0,1.0,0],[0,1.03,0],.58,.1,'fur',[.86,.76,.82],{n:8});if(v===0)for(const s of[-1,1])g.quad([s*.1-.035,.72,.13],[s*.1+.035,.72,.13],[s*.1+.035,.86,.12],[s*.1-.035,.86,.12],'white',[1,.9,.4],{s:-1})}}
  else{g.limb([0,0,0],[0,.35,0],.1,.09,'bark',[.5,.36,.3],{n:5});for(const[y,r,h]of[[.25,.56,.62],[.62,.44,.56],[.98,.31,.55]])g.limb([0,y,0],[0,y+h,0],r,0,'pine',mulc(c,v===1?.85:1),{n:7,col2:[1.05,1.1,1.15]})}
}
function propRock(g,b){const c={meadow:[.7,.69,.64],marsh:[.54,.64,.58],badlands:[.78,.46,.3],storm:[.5,.52,.7],gloom:[.42,.36,.56],frost:[.84,.92,.98],amber:[.66,.5,.36],reef:[.92,.82,.7],canopy:[.42,.52,.4],glass:[.86,.84,.94],bone:[.88,.82,.7],ember:[.3,.25,.27]}[b];g.ellipsoid(0,.16,0,.38,.36,.33,'rock',c,{seg:6,ring:3,flat:1});g.ellipsoid(.22,.07,.18,.17,.16,.16,'rock',mulc(c,.9),{seg:5,ring:3,flat:1})}
function propGrass(g,b,k){const T={meadow:[.38,.74,.22],marsh:[.16,.6,.5],badlands:[.92,.42,.18],storm:[.96,.8,.14],gloom:[.25,.62,.62],frost:[.5,.78,.9],amber:[.92,.6,.2],reef:[.24,.74,.62],canopy:[.16,.6,.3],glass:[.46,.8,.86],bone:[.72,.66,.38],ember:[.92,.36,.16]}[b];for(const[i,z]of[-.3,.02,.34].entries()){const o=(k+i)%2?.05:-.05,h=.46+((k*7+i*3)%4)*.04,c=mulc(T,.86+i*.1);g.quad([-.56+o,-.04,z],[.56+o,-.04,z],[.56+o,h,z-.05],[-.56+o,h,z-.05],'tuft',c,{uv:(k+i)%2?[0,0,1,1]:[1,0,0,1],sway:.045,n:[0,.8,.5]})}}
function propFlower(g){for(const z of[-.18,.2])g.quad([-.4,0,z],[.4,0,z],[.4,.5,z-.1],[-.4,.5,z-.1],'flower',WHITE,{sway:.03,n:[0,.8,.5],uv:z>0?[0,0,1,1]:[1,0,0,1]})}
function propLamp(g){g.limb([0,0,0],[0,.12,0],.15,.1,'metal',[.46,.42,.62],{n:6});g.limb([0,.1,0],[0,1.25,0],.045,.04,'metal',[.46,.42,.62],{n:5});g.limb([0,1.25,0],[0,1.55,0],.1,.16,'white',[1,.92,.6],{n:4,tw:.78,s:-1});g.limb([0,1.55,0],[0,1.72,0],.22,0,'metal',[.46,.42,.62],{n:4,tw:.78})}
function propPlanter(g){g.limb([0,0,0],[0,.32,0],.26,.34,'brick',[.85,.5,.34],{n:4,tw:.785});g.ellipsoid(0,.46,0,.34,.3,.34,'leaf',PROPC.meadow,{seg:6,ring:3,flat:1});for(const[x,y,z,c]of[[-.16,.62,.22,[1,.5,.65]],[.15,.66,.18,[1,1,1]],[.02,.5,.34,[1,.84,.25]]])g.ellipsoid(x,y,z,.06,.06,.06,'white',c,{seg:4,ring:3})}
function propShell(g){g.limb([0,.02,.12],[0,.1,-.14],.16,.02,'sand',[1,.72,.64],{n:6,flatten:1})}
function propFountain(g){const S=[.88,.85,.93];g.limb([0,0,0],[0,.42,0],1.25,1.38,'pave',S,{n:10});g.limb([0,.42,0],[0,.36,0],1.38,1.16,'pave',mulc(S,1.08),{n:10});g.limb([0,.37,0],[0,.38,0],1.16,.05,'water',WHITE,{n:10});g.limb([0,.3,0],[0,1.1,0],.16,.12,'pave',S,{n:6});g.limb([0,1.0,0],[0,1.18,0],.14,.55,'pave',S,{n:8});g.limb([0,1.17,0],[0,1.18,0],.52,.03,'water',WHITE,{n:8});g.ellipsoid(-.13,1.42,0,.23,.23,.2,'white',[1,.36,.54],{seg:7,ring:5});g.ellipsoid(.13,1.42,0,.23,.23,.2,'white',[.2,.62,1],{seg:7,ring:5});for(let i=0;i<6;i++){const a=i/6*6.283+.3,x=Math.sin(a),z=Math.cos(a);g.quad([x*.9-.06,.36,z*.9],[x*.9+.06,.36,z*.9],[x*.52+.05,1.17,z*.52],[x*.52-.05,1.17,z*.52],'white',[.8,.95,1],{s:-1})}}
function propNest(g){const N=9;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1.3)/N*6.283,p=(q,R,y)=>[Math.sin(q)*R,y,Math.cos(q)*R*.85];g.limb(p(a,.78,.08),p(b,.8,.2),.13,.1,'bark',i%2?[.7,.48,.28]:[.56,.36,.2],{n:4,cap:1});g.limb(p(a+.2,.72,.24),p(b+.1,.76,.16),.07,.04,'bark',[.8,.6,.36],{n:4})}g.limb([0,.03,0],[0,.05,0],.72,.02,'hay',WHITE,{n:9})}

/* ---------- buildings; origin is the back-left corner of the footprint ---------- */
function buildingGeo(k,role){
  if(MT_GEO[k])return MT_GEO[k]();const d=BUILD[k],g=new Geo(),W=d.w,D=d.h-.12,dx=Math.floor((d.w-1)/2),wh=1.35;g.at(0,0,0);
  const front=(x0,y0,w,h,cell,col=WHITE,z=D+.03)=>g.quad([x0,y0,z],[x0+w,y0,z],[x0+w,y0+h,z],[x0,y0+h,z],cell,col,{n:[0,.3,.95]});
  const board=(cx,cy,z,cell,s=1.15)=>g.quad([cx-s/2,cy-s/2,z],[cx+s/2,cy-s/2,z],[cx+s/2,cy+s/2,z],[cx-s/2,cy+s/2,z],cell,WHITE,{n:[0,.6,.8]});
  if(k==='stadium'){
    const N=16,cx=W/2,cz=D/2,p=(i,r,y)=>{const a=(i+.5)/N*6.283;return[cx+Math.sin(a)*r*W/2,y,cz+Math.cos(a)*r*D/2]};
    for(let i=0;i<N;i++){const o=[Math.sin((i+1)/N*6.283),.2,Math.cos((i+1)/N*6.283)];g.quad(p(i,1,0),p(i+1,1,0),p(i+1,1.02,1.15),p(i,1.02,1.15),'arch',[.98,.93,.84],{n:o});g.quad(p(i,1.02,1.15),p(i+1,1.02,1.15),p(i+1,1.06,2.2),p(i,1.06,2.2),'arch',[.98,.93,.84],{n:o});g.quad(p(i,1.06,2.2),p(i+1,1.06,2.2),p(i+1,.98,2.42),p(i,.98,2.42),'fabric',WHITE,{n:[0,1,0]});g.quad(p(i,.52,.9),p(i+1,.52,.9),p(i+1,.98,2.42),p(i,.98,2.42),'crowd',WHITE,{n:[-o[0]*.5,.8,-o[2]*.5]});g.tri(p(i,.52,.9),p(i+1,.52,.9),[cx,.9,cz],'grass',[.5,.82,.36],{n:[0,1,0]});
      if(i%2===0){const q=p(i,1.02,2.3);g.limb(q,[q[0],3.3,q[2]],.035,.03,'metal',[.6,.56,.7],{n:3});g.tri([q[0],3.3,q[2]],[q[0],2.95,q[2]],[q[0]+.55,3.12,q[2]+.05],'white',[[1,.35,.38],[1,.83,.25],[.25,.68,.85]][i%3],{n:[0,.5,.8]})}}
    g.box(cx-1.15,0,D-.6,cx+1.15,2.15,D+.02,'plaster',[1,.84,.3]);front(cx-1,0,1,1.35,'door',[.5,.44,.78],D+.05);front(cx,0,1,1.35,'door',[.5,.44,.78],D+.05);g.fan([[cx-1.35,2.15,D+.05],[cx+1.35,2.15,D+.05],[cx,2.85,D+.05]],'shingle',[1,.36,.36],{n:[0,.4,.9]});g.ellipsoid(cx-.14,2.42,D+.1,.17,.17,.06,'white',[1,.36,.54],{seg:7,ring:4});g.ellipsoid(cx+.14,2.42,D+.1,.17,.17,.06,'white',[.2,.62,1],{seg:7,ring:4});for(const s of[-1,1])front(cx+s*1.7-.3,.2,.6,1.5,'fabric',WHITE,D*.93+.2);return g.build();
  }
  const S={garage:['metal',[.52,.5,.52],[.82,.16,.13]],smith:['brick',[.66,.62,.68],[.36,.34,.42]],arcade:['metal',[.42,.24,.62],[.95,.25,.5]],rest:['plaster',[1,.94,.86],[.95,.38,.4]],shop:['plaster',[.99,.93,.8],[.2,.6,.82]],ranch:['board',[.86,.32,.25],[.55,.36,.24]],fusion:['metal',[.92,.9,1],[.52,.38,.85]],factory:['brick',[.86,.76,.66],[.9,.5,.2]],house:role==='lab'?['plaster',[.9,.9,1],[.52,.34,.86]]:role==='home'?['plaster',[1,.93,.76],[1,.62,.2]]:['plaster',[1,.94,.86],[[.32,.7,.44],[.32,.7,.44]][0]]}[k];
  g.box(.12,0,.15,W-.12,wh,D,S[0],S[1],{open:1});
  if(k==='fusion'){g.ellipsoid(W/2,wh-.05,D/2,W/2,1.55,D/2+.05,'metal',S[2],{seg:12,ring:4,lo:0});g.limb([W/2,2.8,D/2],[W/2,3.5,D/2],.06,.03,'metal',[.8,.8,.9],{n:4});g.ellipsoid(W/2,3.55,D/2,.14,.14,.14,'white',[.5,1,.9],{seg:6,ring:4,s:-1});board(W/2,1.98,D+.06,'s_fusion')}
  else if(k==='arcade'){g.box(.12,wh,.15,W-.12,wh+.85,D,'metal',S[1]);for(let i=0;i<W*2;i++){const c=[[1,.3,.45],[1,.85,.3],[.3,.9,1]][i%3];g.quad([.14+i*.5,wh+.02,D+.05],[.5+i*.5,wh+.02,D+.05],[.5+i*.5,wh+.14,D+.05],[.14+i*.5,wh+.14,D+.05],'white',c,{s:-1});g.quad([.14+i*.5,wh+.72,D+.05],[.5+i*.5,wh+.72,D+.05],[.5+i*.5,wh+.84,D+.05],[.14+i*.5,wh+.84,D+.05],'white',c,{s:-1})}board(W/2,wh+.62,D+.14,'s_arcade',1.2);for(const x of[.5,W-1.25])g.quad([x,wh+.22,D+.05],[x+.75,wh+.22,D+.05],[x+.75,wh+.66,D+.05],[x,wh+.66,D+.05],'slots',WHITE,{s:-1})}
  else if(k==='factory'){for(let i=0;i<3;i++){const x=i*W/3,e=x+W/3;for(let q=0;q<3;q++){const z0=.05+q*D/3,z1=.05+(q+1)*D/3;g.quad([x,wh,z1],[e,wh+.75,z1],[e,wh+.75,z0],[x,wh,z0],'shingle',S[2],{n:[-.5,.85,.1]})}g.tri([x,wh,D+.03],[e,wh,D+.03],[e,wh+.75,D+.03],'brick',S[1],{n:[0,.3,.95]});g.quad([e,wh,D],[e,wh,.1],[e,wh+.75,.1],[e,wh+.75,D],'window',WHITE,{n:[1,0,0]})}for(const x of[.9,1.7]){g.limb([x,wh,.8],[x,3.4,.8],.26,.2,'brick',[.8,.5,.42],{n:6});g.limb([x,3.35,.8],[x,3.55,.8],.27,.27,'metal',[.5,.46,.55],{n:6,cap:1})}board(W/2,2.0,D+.1,'s_factory')}
  else if(k==='ranch'){const pr=[[-.2,wh-.05],[.7,wh+.95],[W/2,wh+1.45],[W-.7,wh+.95],[W+.2,wh-.05]];for(let i=0;i<4;i++)for(let q=0;q<3;q++){const[a,b]=pr[i],[c,e]=pr[i+1],z0=-.05+q*(D+.25)/3,z1=-.05+(q+1)*(D+.25)/3;g.quad([a,b,z1],[c,e,z1],[c,e,z0],[a,b,z0],'shingle',S[2],{n:[(b-e)*.7,.85,.2]})}g.fan([[.12,wh,D],[W-.12,wh,D],[W-.75,wh+.9,D],[W/2,wh+1.35,D],[.75,wh+.9,D]],'board',S[1],{n:[0,.3,.95]});board(W/2,wh+.55,D+.08,'s_ranch',1.05)}
  else{const o=.22,rh=k==='house'?1.05:1.2;const z1=D+o,z0=-.1,x0=-o+.1,x1=W+o-.1,m0=[x0+.9,wh+rh,(z0+z1)/2],m1=[x1-.9,wh+rh,(z0+z1)/2],y=wh-.08,N=W;for(let i=0;i<N;i++)for(let q=0;q<2;q++){const L=(t,v)=>[x0+(x1-x0)*t+((m0[0]+(m1[0]-m0[0])*t)-(x0+(x1-x0)*t))*v,y+(wh+rh-y)*v,z1+(m0[2]-z1)*v];g.quad(L(i/N,q/2),L((i+1)/N,q/2),L((i+1)/N,(q+1)/2),L(i/N,(q+1)/2),'shingle',S[2],{n:[0,.75,.66]})}
    g.tri([x0,y,z0],[x0,y,z1],m0,'shingle',S[2],{n:[-.7,.7,0]});g.tri([x1,y,z1],[x1,y,z0],m1,'shingle',S[2],{n:[.7,.7,0]});g.quad([x1,y,z0],[x0,y,z0],m0,m1,'shingle',S[2],{n:[0,.7,-.7]});if(k==='rest'||k==='shop'||k==='smith')board(W/2,wh+.62,D+.1,'s_'+k);if(k==='smith'){g.box(.35,wh+.2,.4,1.15,2.95,1.2,'brick',[.6,.5,.5]);g.limb([W-.3,0,D+.35],[W-.3,.35,D+.35],.16,.2,'board',[.6,.42,.28],{n:8,cap:1});g.box(W-.62,.35,D+.22,W+.02,.52,D+.48,'metal',[.42,.42,.5],{back:1})}if(k==='shop')for(let i=0;i<W;i++)g.quad([i+.05,wh-.42,D+.55],[i+1-.05,wh-.42,D+.55],[i+.95,wh-.05,D+.02],[i+.05,wh-.05,D+.02],'fabric',WHITE,{n:[0,.8,.5]});if(k==='house'){g.box(W-.95,wh+.5,.7,W-.6,wh+1.35,1.05,'brick',[.8,.5,.42])}}
  if(role==='lab'){g.ellipsoid(W/2,wh+1.12,D/2,.62,.5,.62,'metal',[.72,.66,.95],{seg:10,ring:4,lo:0});g.limb([W/2+.1,wh+1.4,D/2+.1],[W/2+.75,wh+1.95,D/2+.7],.13,.17,'metal',[.86,.86,.95],{n:7,cap:1});board(W/2,wh+.5,D+.14,'s_fusion',.8)}
  if(role==='home'){g.box(-.16,0,D+.5,-.08,.55,D+.58,'bark',[.62,.42,.28],{back:1});g.box(-.32,.52,D+.4,.08,.8,D+.7,'white',[.95,.3,.34],{back:1});for(let i=0;i<4;i++)g.ellipsoid(W-.85+i*.22,.34,D+.12,.1,.09,.08,'white',[[1,.5,.6],[1,.85,.35],[1,1,1],[.75,.55,1]][i],{seg:5,ring:3});g.box(W-1,.2,D+.02,W-.05,.3,D+.22,'board',[.6,.4,.26])}
  front(dx+.08,0,.84,1.12,'door',{rest:[.95,.42,.42],shop:[.6,.42,.28],ranch:[1,.95,.86],fusion:[.35,.85,.78],factory:[.5,.42,.72],smith:[.5,.4,.36],arcade:[.95,.85,.35],house:[.8,.5,.32]}[k]);
  for(let x=0;x<W;x++)if(x!==dx&&(k!=='house'||x===W-1)&&!(k==='ranch'&&x===0))g.quad([x+.18,.42,D+.03],[x+.82,.42,D+.03],[x+.82,1.04,D+.03],[x+.18,1.04,D+.03],'window',WHITE,{n:[0,.3,.95],s:-2});
  /* the side that faces the garden (backyard.js) */if(typeof ybBack==='function')ybBack(g,{k,role,w:W,h:k==='arcade'?wh+.85:wh,z:.15,d:D,cell:S[0],col:S[1],roof:S[2]});
  return g.build();
}
function propStatue(g){g.limb([0,0,0],[0,.5,0],.62,.52,'pave',[.8,.78,.86],{n:8,cap:1});g.box(-.36,.5,-.36,.36,.78,.36,'pave',[.86,.84,.92]);const c=[.78,.82,.86];g.limb([-.12,.78,0],[-.1,1.2,.03],.1,.09,'rock',c,{n:6});g.limb([.12,.78,0],[.1,1.2,-.03],.1,.09,'rock',c,{n:6});g.ellipsoid(0,1.45,0,.24,.34,.18,'rock',c,{seg:8,ring:5});g.ellipsoid(0,1.98,.02,.24,.23,.23,'rock',c,{seg:9,ring:6});for(const s of[-1,1])g.limb([s*.13,2.1,0],[s*.17,2.42,-.02],.09,0,'rock',c,{n:4});g.limb([0,1.92,.2],[0,1.88,.42],.09,.05,'rock',c,{n:6});g.limb([-.24,1.6,0],[-.5,2.0,.1],.08,.07,'rock',c,{n:6});g.limb([-.5,1.9,.1],[-.6,3.0,.18],.05,0,'metal',[1,.85,.4],{n:4});g.limb([.24,1.6,0],[.34,1.24,.14],.08,.07,'rock',c,{n:6})}
function propBench(g){for(const x of[-.7,.7])g.box(x-.05,0,-.16,x+.05,.3,.2,'metal',[.4,.4,.5],{back:1});g.box(-.85,.3,-.18,.85,.38,.24,'board',[.8,.56,.34],{back:1});g.quad([-.85,.42,-.2],[.85,.42,-.2],[.85,.78,-.28],[-.85,.78,-.28],'board',[.8,.56,.34],{n:[0,.4,.9]})}
function propStall(g,v){const c=[[.9,.35,.35],[.3,.6,.85],[.95,.7,.25]][v%3];for(const x of[-.85,.85])for(const z of[-.42,.42])g.limb([x,0,z],[x,z>0?1.35:1.65,z],.04,.04,'bark',[.6,.42,.28],{n:4});g.box(-.9,0,.1,.9,.58,.5,'board',[.75,.52,.32]);for(let i=0;i<4;i++)g.quad([-1+i*.5,1.28,.72],[-.5+i*.5,1.28,.72],[-.5+i*.5,1.72,-.5],[-1+i*.5,1.72,-.5],'white',i%2?[.96,.94,.9]:c,{n:[0,.85,.5]});for(let i=0;i<9;i++)g.ellipsoid(-.7+(i%5)*.35,.64+(i>4?.09:0),.22+(i>4?.0:.13),.09,.08,.09,'white',[[1,.35,.3],[1,.8,.25],[.55,.8,.3],[1,.55,.2]][(i+v)%4],{seg:6,ring:4})}
function propTable(g){g.limb([0,0,0],[0,.45,0],.06,.05,'metal',[.6,.6,.7],{n:5});g.limb([0,.45,0],[0,.5,0],.42,.42,'board',[.9,.7,.46],{n:9,cap:1});g.limb([0,.5,0],[0,1.5,0],.025,.025,'metal',[.8,.8,.88],{n:4});for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283;g.tri([Math.sin(a)*.82,1.35,Math.cos(a)*.82],[Math.sin(b)*.82,1.35,Math.cos(b)*.82],[0,1.72,0],'white',i%2?[1,.98,.92]:[1,.45,.5],{n:[Math.sin(a)*.6,.8,Math.cos(a)*.6]})}for(const s of[-1,1])g.limb([s*.68,0,.1],[s*.68,.28,.1],.15,.17,'board',[.7,.5,.34],{n:7,cap:1})}
function propHedge(g){g.box(-.5,0,-.3,.5,.62,.3,'leaf',PROPC.meadow,{back:1})}
function propBigFountain(g){propFountain(g);for(let i=0;i<10;i++){const a=i/10*6.283,x=Math.sin(a)*1.9,z=Math.cos(a)*1.9;g.limb([x,0,z],[x,.26,z],.13,.16,'pave',[.86,.83,.92],{n:6,cap:1})}}
const DECOR={fountain:propFountain,bigfountain:propBigFountain,statue:propStatue,bench:propBench,stall:propStall,table:propTable,hedge:propHedge};
const buildGeos={};const buildMesh=(k,role='')=>new THREE.Mesh(buildGeos[k+role]||(buildGeos[k+role]=buildingGeo(k,role)),worldMat);
/* a ring with a square-cut stone; lies flat, radius 1 */
function torusGeo(k,tube=.085){
  const g=new Geo(),gold=k==='gring',N=16,M=5,col=gold?[1,.84,.36]:[.86,.92,1],cell=gold?'gold':'metal';g.at(0,0,0);const p=(i,j)=>{const a=i/N*6.28318,b=j/M*6.28318,R=1+Math.cos(b)*tube;return[Math.sin(a)*R,Math.sin(b)*tube*1.35,Math.cos(a)*R]},nn=(i,j)=>{const a=(i+.5)/N*6.28318,b=(j+.5)/M*6.28318;return[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]};
  for(let i=0;i<N;i++)for(let j=0;j<M;j++)g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),cell,mulc(col,i%2?1:.86),{n:nn(i,j)});
  const s=tube*2.1;g.ellipsoid(0,0,1+tube,s,s*1.15,s,'white',gold?[1,.25,.4]:[.35,.75,1],{seg:4,ring:2,flat:1});return g.build();
}
const ringPic=k=>copyOf(propSnap('ring'+k,()=>{const g=torusGeo(k,.2).clone();g.scale(.5,.5,.5);g.rotateX(1.05);return g},{y:.02,d:3.1,up:.1,ry:.35}),'width:46px;height:46px;flex:none');
const ITEMGEO={};function itemMesh(k){const key=k==='chip'?'chip':k==='coins'?'coins':k==='ring'||k==='gring'?k:'bag';if(key===k&&k.endsWith('ring')&&!ITEMGEO[key]){const g=torusGeo(k,.24);g.scale(.24,.24,.24);g.rotateX(1.2);g.translate(0,.3,0);ITEMGEO[key]=g}if(!ITEMGEO[key]){const g=new Geo();g.at(0,0,0);if(key==='chip'){g.box(-.2,.12,-.05,.2,.52,.05,'metal',[.62,.46,1],{back:1});g.quad([-.13,.2,.06],[.13,.2,.06],[.13,.44,.06],[-.13,.44,.06],'gold',WHITE,{s:-1})}else if(key==='coins')for(const[x,z,h]of[[-.12,0,.12],[.14,.06,.2],[.02,-.14,.3]])g.limb([x,0,z],[x,h,z],.13,.13,'gold',WHITE,{n:7,cap:1});else{g.ellipsoid(0,.2,0,.22,.2,.2,'fur',[1,.5,.36],{seg:7,ring:4});g.limb([0,.34,0],[0,.5,0],.08,.15,'fur',[1,.6,.44],{n:6});g.limb([0,.36,0],[0,.4,0],.1,.1,'white',WHITE,{n:6})}ITEMGEO[key]=g.build()}return new THREE.Mesh(ITEMGEO[key],plainMat)}
