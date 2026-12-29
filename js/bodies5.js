/* Six bodies nobody ordered, two kinds of leg, one useful tail, and the fuller figure (a gene from dex5.js: the clothes are cut to fit). */
const BZ_BONE=C=>mixc(BONE,C.pale,.22),BZ_TEETH=[.98,.95,.86];
Object.assign(BEAST.torso,{
  /* most of it is thigh. There is a second boxer in the front pocket */
  boxaroo(X){const{B,C,E,w,h,L,F,part}=X,y=L;
    tube(B,[[0,y-.05,-.13,.13*w],[0,y+.06*h,-.11,.225*w],[0,y+.22*h,-.05,.235*w],[0,y+.42*h,.02,.185*w],[0,y+.58*h,.06,.17*w],[0,y+.7*h,.07,.12*w],[0,y+.76*h,.07,.07*w]],'body',WHITE,{n:14});
    for(const s of[-1,1])E(B,s*.17*w,y+.04*h,-.07,.14*w,.2*h,.2,F,C.main,{seg:10,ring:7});E(B,0,y+.52*h,.12,.13*w,.17*h,.11,F,C.pale,{seg:10,ring:6});E(B,0,y+.16*h,.08,.17*w,.17*h,.14,F,C.pale,{seg:12,ring:7});
    /* the pocket and its lodger */
    tube(B,Array.from({length:9},(_,i)=>{const a=(i/8-.5)*2.5;return[Math.sin(a)*.17*w,y+(.27-.05*Math.cos(a))*h,.075+Math.cos(a)*.155,.022]}),F,C.lite,{n:6});
    const g=part('lodger',[0,y+.24*h,.17],'bzpeek'),k=.92,P=(a,b,c)=>[a*k,y+.24*h+b*k,.17+c*k];E(g,...P(0,.09,.02),.082*k,.078*k,.075*k,F,C.lite,{seg:10,ring:7});E(g,...P(0,.065,.09),.042*k,.034*k,.036*k,F,C.pale,{seg:8,ring:5});E(g,...P(0,.08,.122),.013,.011,.01,F,C.ink,{seg:5,ring:3});
    for(const s of[-1,1]){g.limb(P(s*.04,.14,.0),P(s*.075,.27,-.01),.024*k,.03*k,F,C.main,{n:6});E(g,...P(s*.076,.275,-.01),.029*k,.03*k,.02*k,F,C.main,{seg:6,ring:4});E(g,...P(s*.036,.115,.085),.015,.02,.01,F,C.ink,{seg:6,ring:4});g.limb(P(s*.018,.14,.09),P(s*.058,.152,.082),.007,.005,F,C.ink,{n:4});E(g,...P(s*.1,.03,.085),.04*k,.038*k,.04*k,'plate',C.cloth,{seg:8,ring:5})}
    return{legs:[[-.19*w,-.06],[.19*w,-.06]],th:1.3,lt:.05,arm:[.18*w,y+.6*h,.06,.86],neck:[0,y+.7*h,.07],nr:.085,head:[0,y+.95*h,.13],hr:.215,tail:[0,y+.02,-.27],ts:1.25,back:{y:y+.46*h,z:-.13,l:.36,up:1,x:.13},chest:[0,y+.56*h,.21],waist:[0,y+.1*h,.27*w,.25],upright:1}},
  /* a mouth that grew legs to get to the next meal */
  angler(X){const{B,C,E,w,h,L,F,part}=X,y=L+.36*h,rx=.42*w,ry=.36*h,rz=.42*w;
    E(B,0,y,0,rx,ry,rz,'body',WHITE,{seg:16,ring:10});tube(B,[[0,y+.02,-.24,.3*w],[0,y+.03,-.42,.19*w],[0,y+.03,-.55,.1*w]],'body',WHITE,{n:11});
    /* inside of the mouth, upper lip, and teeth no two of which agree */
    E(B,0,y-.17*h,.2*w,.3*w,.1*h,.25*w,F,[.25,.04,.09],{seg:12,ring:5});const lip=(a,r=1)=>[Math.sin(a)*rx*.99*r,y-.085*h-Math.cos(a*1.1)*.03,Math.cos(a)*rz*1.03*r];
    tube(B,Array.from({length:13},(_,i)=>[...lip((i/12-.5)*2.9),.034]),F,C.accD,{n:7});for(let i=0;i<11;i++){const a=(i/10-.5)*2.4,p=lip(a),l=[.16,.08,.2,.1,.13,.07,.13,.1,.21,.09,.15][i];B.limb(p,[p[0]*1.02,p[1]-l,p[2]*1.04],.022,.001,F,BZ_TEETH,{n:5})}
    /* the lower half of the argument */
    const pv=[0,y-.13*h,-.06],g=part('gob',pv,'bzjaw');E(g,0,y-.16*h,.07*w,.42*w,.24*h,.44*w,'body',WHITE,{seg:16,ring:7,hi:.12,vr:[.5,1]});E(g,0,y-.15*h,.07*w,.36*w,.05*h,.38*w,F,[.62,.16,.24],{seg:14,ring:5});E(g,0,y-.13*h,.2*w,.13*w,.045*h,.2*w,F,[.95,.42,.5],{seg:9,ring:5});
    const jl=a=>[Math.sin(a)*rx*1.0,y-.15*h+Math.cos(a)*.012,.07*w+Math.cos(a)*.44*w];tube(g,Array.from({length:13},(_,i)=>[...jl((i/12-.5)*3.0),.036]),F,C.acc,{n:7});for(let i=0;i<10;i++){const a=(i/9-.5)*2.5,p=jl(a),l=[.1,.19,.09,.15,.24,.11,.22,.1,.17,.12][i];g.limb(p,[p[0]*.98,p[1]+l,p[2]*1.0],.024,.001,F,BZ_TEETH,{n:5})}
    for(let i=0;i<5;i++)B.limb([0,y+(.33-Math.abs(i-1)*.02)*h,.06-i*.1],[0,y+(.5-i*.045)*h,-.02-i*.13],.03,.002,F,i%2?C.acc:C.accD,{n:4});for(let i=0;i<4;i++)B.tri([0,y+.32*h,.04-i*.1],[0,y+(.46-i*.045)*h,-.02-i*.12],[0,y+.3*h,-.08-i*.1],F,mixc(C.acc,C.pale,.3),{n:[.7,.5,.2]});
    for(const s of[-1,1])for(let i=0;i<3;i++)B.limb([s*rx*.93,y+.04-i*.05,-.14-i*.03],[s*rx*.99,y-.02-i*.05,-.06-i*.03],.014,.01,F,C.accD,{n:4});
    return{legs:[[-.2*w,-.02],[.2*w,-.02]],th:1.15,lt:.06,arm:[.38*w,y+.0,-.02,.8],neck:[0,y,.1],nr:.2,head:[0,y,0],hr:.36,merged:[rx,ry,rz],tail:[0,y+.03,-.5],ts:.95,back:{y:y+.32*h,z:-.12,l:.5,x:.28*w},chest:[0,y-.24*h,.4*w],waist:[0,y-.2*h,.36*w,.36*w]}},
  /* ribs, a pelt it forgot to take off, and something still lit inside */
  stagbones(X){const{B,C,E,w,h,L,F,part}=X,y=L+.1*h,bn=BZ_BONE(C),bd=mulc(bn,.78);
    const sp=i=>[0,y+.13*h+Math.sin(i/10*3.14)*.03-(i<2?(2-i)*.02:0),-.48+i*.088];for(let i=0;i<=10;i++){const p=sp(i);E(B,...p,.04*w,.04,.042,F,i%2?bn:bd,{seg:7,ring:5});B.limb(p,[0,p[1]+.1+(i>7?.05:0),p[2]-.035],.022,.004,F,bn,{n:4});for(const s of[-1,1])B.limb(p,[s*.07*w,p[1]+.02,p[2]],.014,.004,F,bd,{n:4})}
    for(let i=0;i<5;i++){const z=-.14+i*.105,R=(.17+.025*Math.sin(i*.8+.4))*w,D=(.29+.05*Math.sin(i*.75+.3))*h;for(const s of[-1,1])tube(B,[[s*.02,y+.13*h,z,.018],[s*R*.75,y+.1*h,z+.012,.02],[s*R*1.06,y-.02*h,z+.03,.019],[s*R*.85,y+.05*h-D*.72,z+.055,.016],[s*.035,y+.08*h-D*.86,z+.075,.012]],F,i%2?bn:mixc(bn,bd,.5),{n:6})}
    tube(B,[[0,y-.18*h,-.06,.018],[0,y-.2*h,.14,.026],[0,y-.12*h,.36,.03]],F,bd,{n:6});for(const s of[-1,1]){tube(B,[[0,y+.12*h,-.34,.04],[s*.13*w,y+.1*h,-.36,.045],[s*.15*w,y-.02*h,-.4,.035],[s*.06*w,y-.08*h,-.45,.02]],F,bn,{n:7});tube(B,[[s*.02,y+.13*h,.3,.03],[s*.13*w,y+.08*h,.27,.042],[s*.15*w,y-.05*h,.3,.028]],F,bn,{n:7})}
    tube(B,[[0,y+.13*h,.38,.045],[0,y+.24*h,.47,.043],[0,y+.38*h,.55,.042],[0,y+.5*h,.6,.04]],F,(t,i)=>i%2?bn:bd,{n:8});for(let i=0;i<4;i++)B.limb([0,y+(.2+i*.1)*h,.44+i*.042],[0,y+(.24+i*.1)*h,.35+i*.05],.024,.003,F,bn,{n:4});
    /* the pelt */
    E(B,0,y+.05*h,-.12,.19*w,.17*h,.36,'body',WHITE,{seg:14,ring:5,lo:.28});for(let i=0;i<9;i++){const s=i%2?1:-1,z=-.42+i*.072;B.limb([s*.15*w,y+.13*h,z],[s*(.2+.02*(i%3))*w,y-(.02+.05*(i%4))*h,z-.02],.045,.004,F,i%3?C.main:C.acc,{n:4})}
    const g=part('ember',[0,y-.02*h,.1],'bzheart');E(g,0,y-.02*h,.1,.075*w,.085*h,.085,F,mulc(mixc(C.iris,WHITE,.35),1.35),{seg:9,ring:6,s:-1});g.limb([0,y+.02*h,.1],[0,y+.12*h,.08],.045,0,F,mulc(C.iris,1.4),{n:6,s:-1});
    return{legs:[[-.14*w,.29],[.14*w,-.37],[.14*w,.29],[-.14*w,-.37]],th:.9,lt:.05,arm:[.15*w,y+.1,.34,.7],neck:[0,y+.42*h,.56],nr:.042,head:[0,y+.64*h,.68],hr:.205,tail:[0,y+.11*h,-.5],ts:.85,back:{y:y+.24*h,z:-.05,l:.6,x:.14*w},chest:[0,y+.14*h,.44],waist:[0,y,.19*w,.2*h]}},
  /* bag, three drones, one opinion */
  bagpipe(X){const{B,C,E,w,h,L,F,part}=X,y=L+.25*h,rx=.31*w,ry=.29*h,rz=.35,wood=[.36,.2,.13],ivory=[.97,.94,.86],pv=[0,y,0],g=part('bag',pv,'bzbag');
    const tart=V=>{const a=(V.u[0]*20)%2,b=(V.u[1]*11)%2,k=(a<.95?1:0)+(b<.95?1:0),line=Math.abs(a-1.45)<.12||Math.abs(b-1.45)<.12;return line?C.pale:k===2?C.accD:k===1?mixc(C.main,C.accD,.45):C.main};
    E(g,0,y,0,rx,ry,rz,'fabric',tart,{seg:26,ring:16});tube(g,Array.from({length:15},(_,i)=>{const a=i/14*6.283;return[Math.sin(a)*rx*1.0,y+Math.cos(a)*ry*1.0,0,.018]}),'fabric',C.accD,{n:5});
    for(const s of[-1,1])for(let i=0;i<5;i++){const a=.5+i*.55;g.limb([0,y+Math.cos(a)*ry,.0],[s*.0,y+Math.cos(a)*ry*1.12,s*.05],.012,.001,F,C.pale,{n:3})}
    [[-.16,.62],[0,.8],[.16,.62]].forEach(([x,l],i)=>{const a=[x*w,y+.2*h,-.06],d=[x*1.15*w,l*h,-.2-.05*(i===1)],q=t=>[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t];g.limb(q(-.12),q(.1),.05,.045,'fabric',C.accD,{n:8});g.limb(q(.05),q(.5),.03,.027,'board',wood,{n:9});g.limb(q(.48),q(.54),.042,.042,'plaster',ivory,{n:9,cap:1});g.limb(q(.54),q(.92),.026,.03,'board',wood,{n:9});g.limb(q(.9),q(1),.044,.056,'plaster',ivory,{n:10,cap:1});g.limb(q(.99),q(1.002),.034,.034,F,[.06,.04,.05],{n:8,cap:1});g.limb(q(.26),q(.3),.038,.038,'gold',GOLD,{n:9,cap:1})});
    tube(g,[[-.16*w*1.55,y+.49*h,-.15,.012],[-.07*w,y+.43*h,-.16,.014],[0,y+.58*h,-.17,.012],[.08*w,y+.43*h,-.16,.014],[.16*w*1.55,y+.49*h,-.15,.012]],'fabric',C.acc,{n:5});for(const s of[-1,1])g.limb([s*.25*w,y+.48*h,-.15],[s*.29*w,y+.26*h,-.13],.014,.032,'fabric',C.acc,{n:6});
    /* the neck is the bit with the holes in */
    tube(B,[[0,y+.02*h,.2,.12*w],[0,y+.14*h,.33,.085],[0,y+.34*h,.4,.066],[0,y+.52*h,.4,.062],[0,y+.62*h,.39,.064]],'body',WHITE,{n:11});for(let i=0;i<5;i++)E(B,0,y+(.22+i*.075)*h,.425+.035*Math.sin(i*.7)+(i<1?-.01:0),.017,.017,.012,F,C.ink,{seg:7,ring:4});B.limb([0,y+.15*h,.33],[0,y+.18*h,.345],.095,.092,'gold',GOLD,{n:10});
    return{legs:[[-.13*w,.03],[.13*w,.03]],th:.72,lt:.03,arm:[.27*w,y+.05,.04,1],neck:[0,y+.58*h,.39],nr:.062,head:[0,y+.8*h,.42],hr:.19,tail:[0,y-.02,-.32],ts:.7,back:{y:y+.28*h,z:-.06,l:.34,x:.2*w,wingY:y+.05},chest:[0,y+.02,.34],waist:[0,y-.1*h,.28*w,.31],fold:1}},
  /* two ends of a dog and a great deal of music */
  accordion(X){const{B,C,E,w,h,L,F,part}=X,y=L+.17*h,sq=(g,z0,z1,a,b,cell,c0)=>g.box(-a,y-b,z0,a,y+b,z1,cell,c0,{back:1}),wood=mixc(C.main,[.3,.12,.08],.3);
    E(B,0,y+.01,-.5,.17*w,.18*h,.17,'body',WHITE,{seg:12,ring:7});E(B,0,y+.02,.42,.185*w,.2*h,.17,'body',WHITE,{seg:12,ring:7});B.limb([0,y+.1*h,.46],[0,y+.24*h,.52],.12,.1,F,C.main,{n:9});E(B,0,y-.02,.53,.13*w,.15*h,.09,F,C.pale,{seg:9,ring:5});
    for(const[z,s]of[[-.36,-1],[.27,1]]){sq(B,z-.05,z+.05,.215*w,.21*h,'plate',wood);for(const a of[-1,1])for(const b of[-1,1])E(B,a*.2*w,y+b*.195*h,z+s*-.045,.035,.035,.022,'gold',GOLD,{seg:6,ring:4});sq(B,z-.03,z+.03,.228*w,.02,'gold',GOLD)}
    /* keys on one side, buttons on the other */
    for(let i=0;i<7;i++){const Y=y+(.155-i*.052)*h;B.box(.214*w,Y-.022*h,.225,.26*w,Y+.022*h,.33,'white',[.98,.97,.92],{back:1});if(i%7!==2&&i<6)B.box(.225*w,Y-.038*h,.235,.272*w,Y-.014*h,.29,'plate',[.08,.07,.1],{back:1});for(let j=0;j<2;j++)E(B,-.225*w,y+(.15-i*.05)*h,-.385+j*.05,.018,.016,.016,'plate',(i+j)%3?[.97,.95,.9]:C.acc,{seg:6,ring:4})}
    const N=8;for(let i=0;i<N;i++){const z=-.3+(i+.5)*.52/N,g=part('pleat'+i,[0,y,z],'bzpleat',i),c=i%2?C.acc:C.accD,d=.52/N/2,o=[.205*w,.2*h],q=[.165*w,.16*h],R=(k,zz)=>[[-k[0],y-k[1],zz],[k[0],y-k[1],zz],[k[0],y+k[1],zz],[-k[0],y+k[1],zz]];for(const s of[-1,1]){const a=R(o,z),b=R(q,z+s*d);for(let j=0;j<4;j++){const m=(j+1)%4,n=[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]][j];g.quad(a[j],a[m],b[m],b[j],'fabric',s>0?c:mulc(c,.78),{n:[n[0]*.8,n[1]*.8,s*.55]})}}for(let j=0;j<4;j++){const p=R(o,z);g.limb(p[j],p[(j+1)%4],.009,.009,'gold',GOLD,{n:4})}}
    return{legs:[[-.12*w,.4],[.12*w,-.5],[.12*w,.4],[-.12*w,-.5]],th:.86,lt:.04,arm:[.15*w,y,.44,.65],neck:[0,y+.2*h,.5],nr:.105,head:[0,y+.4*h,.62],hr:.225,tail:[0,y+.08,-.63],ts:.95,back:{y:y+.22*h,z:-.05,l:.6,x:.16*w},chest:[0,y-.02,.56],waist:[0,y,.2*w,.2*h]}},
  /* a barrel with a view */
  tripod(X){const{B,C,E,w,h,L,F,part}=X,y=L+.28*h,rx=.31*w,ry=.31*h,rz=.3*w;E(B,0,y,0,rx,ry,rz,'body',WHITE,{seg:15,ring:10});
    for(const[Y,r]of[[-.17,.86],[.2,.78]])tube(B,Array.from({length:19},(_,i)=>{const a=i/18*6.283;return[Math.sin(a)*rx*r*1.03,y+Y*h,Math.cos(a)*rz*r*1.03,.022]}),'plate',C.accD,{n:6});for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;E(B,Math.sin(a)*rx*.9,y-.17*h,Math.cos(a)*rz*.9,.018,.018,.018,'gold',GOLD,{seg:6,ring:4})}
    loft(B,[[y-.36*h,.1*w,.1*w],[y-.3*h,.2*w,.2*w],[y-.22*h,.25*w,.24*w]],'plate',C.accD,{seg:14,ring:4});E(B,0,y-.37*h,0,.07*w,.05*h,.07*w,F,mulc(mixc(C.iris,WHITE,.3),1.2),{seg:9,ring:5,s:-1});
    for(let i=0;i<3;i++){const a=i*2.094;E(B,Math.sin(a)*.2*w,y-.24*h,Math.cos(a)*.2*w,.085,.08,.085,'plate',C.acc,{seg:9,ring:6})}
    return{legs:[[0,.2*w],[.173*w,-.1*w],[-.173*w,-.1*w]],th:1,lt:.02,arm:[.28*w,y-.04,.06,.82],neck:[0,y+.2,0],nr:.1,head:[0,y,0],hr:.31,merged:[rx,ry,rz],tail:[0,y-.14*h,-.26*w],ts:.75,back:{y:y+.26*h,z:-.08,l:.38,x:.2*w},chest:[0,y-.18*h,.28*w],waist:[0,y-.2*h,.26*w,.26*w]}}
});
Object.assign(BEAST.legs,{
  bounders(X){const{g,x,z,s,q,L,F,C,sock,H,claw}=X,kx=x*1.18,k=[kx,L*.62,z+.17*q],a=[x*1.22,L*.24+.03,z-.13*q],f=[x*1.24,.05,z+.02];g.J=[[...k,.085*q],[...a,.05*q,sock]];g.tip=[f[0]+s*.015,.04,z+.3*q];tube(g,[[H[0]*.95,H[1]+.06,H[2]-.04,.12*q],[x*1.08,L*.86,z+.05*q,.15*q],[...k,.09*q]],F,C.main,{n:9});tube(g,[[...k,.088*q],[x*1.2,L*.42,z+.0,.064*q],[...a,.045*q]],F,C.main,{n:8});g.limb(a,f,.046*q,.05*q,F,sock,{n:7});g.limb([f[0],.05,z-.06*q],[f[0]+s*.015,.04,z+.27*q],.052*q,.046*q,F,sock,{n:8});E5(g,f[0]+s*.015,.042,z+.28*q,.056*q,.042,.06*q,F,sock);for(const t of[-1,0,1])g.limb([f[0]+s*.015+t*.032*q,.035,z+.32*q],[f[0]+s*.015+t*.04*q,.012,z+.385*q],.014,0,F,claw||CLAW,{n:3})},
  bonelegs(X){const{g,x,z,s,q,L,F,C,H}=X,bn=BZ_BONE(C),bd=mulc(bn,.8),f=z>0?1:-1,k=[x*1.08,L*.58,z+(f>0?-.03:.06)],a=[x*1.05,L*.2,z+(f>0?.0:-.05)];g.J=[[...k,.034*q,bn],[...a,.026*q,bn]];g.limb(H,k,.03*q,.024*q,F,bn,{n:6});E5(g,...H,.05*q,.045*q,.05*q,F,bd);E5(g,...k,.042*q,.04*q,.042*q,F,bd);g.limb(k,a,.024*q,.02*q,F,bn,{n:6});g.limb([k[0]+s*.02,k[1],k[2]-.02],[a[0]+s*.015,a[1]+.04,a[2]-.02],.011*q,.009*q,F,bd,{n:4});E5(g,...a,.032*q,.03*q,.032*q,F,bd);g.limb(a,[x*1.05,.09,z+.01],.02*q,.026*q,F,bn,{n:6});g.limb([x*1.05,.1,z+.01],[x*1.05,0,z+.035],.034*q,.055*q,F,[.2,.16,.18],{n:7,cap:1});if(f>0||s>0)g.limb(H,[x*1.25,H[1]-.14,z-.04],.035*q,.003,F,C.acc,{n:4})},
  trilegs(X){const{g,x,z,s,q,L,F,C,sock}=X,a=Math.atan2(x,z),S=Math.sin(a),K=Math.cos(a),p=(r,y)=>[x+S*r,y,z+K*r],k=p(.24,L*1.0),e=p(.3,L*.42),f=p(.36,.05);g.J=[[...k,.055*q,C.acc],[...e,.046*q,C.acc]];g.limb([x,L-.0,z],k,.05*q,.042*q,F,C.accD,{n:8});E5(g,...k,.066*q,.066*q,.066*q,F,C.acc);g.limb(k,e,.036*q,.03*q,'plate',C.main,{n:8});E5(g,...e,.05*q,.05*q,.05*q,F,C.acc);g.limb(e,f,.03*q,.026*q,'plate',C.main,{n:8});g.limb([f[0],.07,f[2]],[f[0]+S*.01,0,f[2]+K*.01],.05*q,.095*q,'plate',C.accD,{n:9,cap:1})}
});
function E5(g,x,y,z,a,b,c,cell,col){g.ellipsoid(x,y,z,a,b,c,cell,col,{seg:8,ring:5})}
/* something to sit on */
BEAST.tail.prop=X=>{const{g,V,R,C,F}=X,P=[[0,.02,-.1,.13],[0,-.05,.1,.125],[0,-.16,.32,.095],[0,-.24,.55,.066],[0,-.24,.76,.044],[0,-.17,.95,.01]].map(p=>[...V(p[0],p[1],p[2]),R(p[3])]);tube(g,P,F,t=>t>.72?C.accD:C.main,{n:10})};
/* ---------- the fuller figure: the same clothes, let out where it matters ---------- */
function bzFigure(X){
  const{f,C,B,M,w,h}=X,E=(...a)=>B.ellipsoid(...a),qn=!f.vx,Y=M.hips?M.hips[0]:M.waist[1]-.265*h,k=qn?.92:1,cl='fabric',[c1,,trim]=qn?[C.accD,C.acc,GOLD]:vixDress(f,C),dk=mulc(c1,.86),cy=Y+.42*h,cz=(qn?.118:.146)*w,sx=.09*w*k;
  /* a bodice for the queens, who came with a collar and a brooch and nothing to pin it to */
  if(qn){loft(B,[[Y+.225*h,.102*w,.094*w],[Y+.3*h,.106*w,.1*w,.006],[Y+.38*h,.142*w,.13*w,.018],[Y+.46*h,.165*w,.14*w,.018],[Y+.525*h,.146*w,.106*w,.004]],cl,(V,t)=>t<.1||t>.92?trim:c1,{seg:14,ring:8})}
  for(const s of[-1,1])E(s*sx,cy,cz,.131*w*k,.13*h*k,.136*w*k,cl,c1,{seg:14,ring:10});
  /* the middle and underneath are filled in, so that it reads as one cut of cloth */
  E(0,cy+.0*h,cz-.02*w,.095*w*k,.1*h*k,.1*w*k,cl,dk,{seg:10,ring:7});loft(B,[[Y+.262*h,.103*w,.1*w,.006],[Y+.3*h,.13*w,.132*w,.03],[Y+.345*h,.158*w,.165*w,.052*k]],cl,c1,{seg:14,ring:4});
  tube(B,Array.from({length:13},(_,i)=>{const a=(i/12-.5)*2.8;return[Math.sin(a)*.14*w*k,Y+.284*h,.018*w+Math.cos(a)*.142*w*k,.012*w]}),cl,trim,{n:5});
  const z1=cz+.12*w*k;if(f.wear==='tie'||f.wear==='sash')tube(B,[[-.12*w,Y+.565*h,.05*w,.024*w],[-.055*w,Y+.5*h,z1-.045*w,.026*w],[-.01*w,Y+.425*h,z1+.0*w,.026*w],[.06*w,Y+.33*h,z1-.035*w,.025*w],[.115*w,Y+.24*h,.065*w,.02*w]],cl,trim,{n:6});
  if(!qn&&f.wear==='vest')for(const s of[-1,1]){tube(B,[[s*.115*w,Y+.575*h,.05*w,.022*w],[s*.15*w,Y+.5*h,cz+.05*w,.03*w],[s*.165*w,Y+.42*h,cz+.055*w,.032*w],[s*.135*w,Y+.33*h,cz+.03*w,.026*w],[s*.1*w,Y+.23*h,.085*w,.018*w]],cl,mixc(C.ink,[.1,.09,.13],.6),{n:7})}
  if(qn)E(0,Y+.5*h,cz+.045*w,.03,.036,.018,'plate',mixc(C.iris,WHITE,.25),{seg:6,ring:4});
}
{const o=kitOut;kitOut=X=>{o(X);if(X.f.bust&&X.P==='queen')bzFigure(X)}}
{const o=vixenBody;vixenBody=q=>{const M=o(q);if(q.f.bust)M.chest=[0,M.chest[1]-.01,.275*q.w];return M}}
/* species cards draw straight from the plan, without going through a monster */
{const o=monBuild;monBuild=c=>c.ph&&!c.g&&BZ_FIG[c.ph.torso]?o({...c,ph:{...c.ph,torso:BZ_FIG[c.ph.torso],bust:1}}):o(c)}
/* ---------- how they get about ---------- */
{const G={boxaroo:'bound',angler:'waddle',stagbones:'stalk',bagpipe:'waddle',accordion:'squeeze',tripod:'tripodal'};
Object.assign(BEAST.L,{boxaroo:.44,angler:.26,stagbones:.56,bagpipe:.24,accordion:.17,tripod:.84});Object.assign(BEAST.norm,{boxaroo:.86,angler:.96,stagbones:.84,bagpipe:.94,accordion:.98,tripod:.8});Object.assign(NORM,{boxaroo:.86,angler:.96,stagbones:.84,bagpipe:.94,accordion:.98,tripod:.8});Object.assign(BEAST.gait,G);Object.assign(GAIT,G);
Object.assign(STRIKES,{boxaroo:['jab','cross','uppercut','kick','tailwhip'],angler:['bite','headbutt','slam','pounce'],stagbones:['headbutt','pounce','bite','kick'],bagpipe:['flap','bite','slam','spin'],accordion:['bite','slam','coil','headbutt'],tripod:['kick','spin','headbutt','slam']});
const Z={boxaroo:1.05,angler:1.2,stagbones:1.35,bagpipe:.82,accordion:.85,tripod:1.15,bombshell:1.18,empress:1.12,amazon:1.4};Object.assign(V_SIZE_NEW,Z);
Object.assign(T_BODY,{boxaroo:['growl','sniff','cub'],angler:['frog','beast','croc'],stagbones:['hell','donkey','horse'],bagpipe:['duck','bugle','donkey'],accordion:['dog','donkey','wolf'],tripod:['bugle','elephant','rattle'],bombshell:T_BODY.vixen,empress:T_BODY.queen,amazon:T_BODY.badonk});
if(typeof V_BODY!=='undefined'){const K=Object.keys(V_BODY),own={boxaroo:'raptor',angler:'toad',stagbones:'quad',bagpipe:'bird',accordion:'quad',tripod:'stilt',bombshell:'vixen',empress:'queen',amazon:'badonk'};for(const k in own)V_BODY[k]=V_BODY[own[k]]||V_BODY[K[0]]}
for(const q of['angler','stagbones','bagpipe','tripod'])NOFUR.add(q)}
{const o=beastWalk;beastWalk=(g,p,t,W)=>{o(g,p,t,W);
  if(g==='bound'){const b=(t*1.9)%1;p.y+=hopArc(b,.2,.8,.42)*W;p.s+=K(b,0,-.18,.2,.16,.6,.06,.82,-.24,1,-.18)*W;p.rx+=K(b,0,.22,.3,.02,.7,.24,1,.22)*W;const l=K(b,0,-.35,.22,.75,.55,-.1,.8,-.6,1,-.35)*W;p.lA+=l;p.lB+=l;p.aR+=(-.9+Math.sin(t*9)*.25)*W;p.aL+=(-.9-Math.sin(t*9)*.25)*W;p.tail+=0;p.hx-=.1*W}
  if(g==='stalk'){const b=t*6.2,s=Math.sin(b);p.lA+=s*.72*W;p.lB+=-s*.72*W;p.y+=Math.abs(s)*.05*W;p.hx+=(.12+Math.sin(b*2+.7)*.12)*W;p.hz+=Math.sin(b*.5)*.08*W;p.rz+=s*.025*W}
  if(g==='squeeze'){const b=t*5.6;p.long+=(.1+Math.sin(b)*.24)*W;p.s+=-Math.sin(b)*.05*W;p.lA+=Math.sin(b+1)*.7*W;p.lB+=-Math.sin(b+1)*.7*W;p.hx+=Math.sin(b+1.4)*.12*W;p.y+=Math.max(0,Math.cos(b))*.05*W}
  if(g==='tripodal'){const b=t*4.6,s=Math.sin(b);p.lA+=s*.42*W;p.lB+=-s*.42*W;p.rx+=(.06+Math.cos(b*2)*.05)*W;p.rz+=Math.sin(b*.5)*.09*W;p.y+=Math.abs(s)*.06*W;p.ry+=Math.sin(b*.5+.8)*.1*W}}}
{const o=beastAnim;beastAnim=(R,P,p,t,L)=>{o(R,P,p,t,L);const W=L.W,each=(k,f)=>{for(const[m,pv,i]of P[k]||[])f(m,pv,i)};
  each('bzpeek',(m,pv)=>{const q=Math.sin(t*1.1+R.seed),hid=p.face==='hurt'||p.face==='shock'?-.16:q>.86?-.12:0;m.userData.d=(m.userData.d||0)+(hid-(m.userData.d||0))*.2;m.position.y=pv[1]+m.userData.d+Math.max(0,p.y)*.12+Math.sin(t*6)*.008*W;m.rotation.set(0,Math.sin(t*1.9+1)*.35,Math.sin(t*2.6)*.08)});
  each('bzjaw',m=>{m.rotation.x=.05+Math.sin(t*1.8)*.035+clamp01(p.jaw)*.42+(p.face==='angry'?.12:0)+Math.max(0,Math.sin(t*9))*.07*W});
  each('bzheart',m=>{const b=(t*(1.1+W*.6))%1,k=1+.22*Math.exp(-b*7)+.13*Math.exp(-Math.abs(b-.24)*18);m.scale.set(k,k,k)});
  each('bzbag',m=>{const k=1+Math.sin(t*2.2)*.045+p.s*.25+Math.sin(t*11)*.03*W;m.scale.set(k,1/Math.sqrt(k)*(1+Math.sin(t*2.2)*.03),k);m.rotation.z=Math.sin(t*1.4)*.03});
  each('bzpleat',(m,pv,i)=>{const a=Math.sin(t*(1.6+W*4)-i*.8);m.position.y=pv[1]+a*.012*(1+W*1.5);m.scale.set(1+a*.035,1+a*.035,1);m.rotation.z=Math.sin(t*1.3+i*.5)*.03})}}
{const o=monModel,LOW=new Set(['stalk','squeeze']);monModel=c=>{const g=o(c),R=g.userData.rig;if(R&&LOW.has(R.gait))R.low4=true;return g}}
