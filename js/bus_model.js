/* What the bus and its stops are made of. All geometry here is built once and shared by the five buses. Prefix bz.
   In its own space a bus looks along +z and stands on y 0. Its right-hand side, where the doors are, is -x. */
const BZ_M={L:3.3,W:.92,C:.18,WR:.42,F:1.45,B:-1.85,D0:2.15,D1:3,DZ:2.57,LO:.36,UP:1.9},
  BZ_COL={plum:[.4,.13,.37],deep:[.2,.07,.2],must:[1,.7,.16],cream:[1,.94,.8],dark:[.09,.08,.12],steel:[.66,.68,.74],seat:[.78,.3,.26]};
const bzGeos={},bzGeo=(k,f)=>bzGeos[k]||(bzGeos[k]=(()=>{const g=new Geo();g.exact=1;g.at(0,0,0);f(g);return g.build()})());
/* a flat piece of the side: s says which side */
const bzSide=(g,s,z0,z1,y0,y1,cell,col,o,x=BZ_M.W)=>{x*=s;if(col===BZ_COL.plum)o={gloss:.22,...o};s>0?g.quad([x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1],cell,col,o):g.quad([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],cell,col,o)},
  bzFace=(g,s,x0,x1,y0,y1,cell,col,o,z=BZ_M.L)=>{z*=s;if(col===BZ_COL.plum)o={gloss:.22,...o};s>0?g.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],cell,col,o):g.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],cell,col,o)};
const BZ_BAYS=[-3.02,-2.14,-1.26,-.38,.5,1.38,2.15,3.02];
const bzShell=()=>bzGeo('shell',g=>{
  const{L,W:Wd,C,WR,F,B,D0,D1,LO,UP}=BZ_M,K=BZ_COL,e=L-C,x=Wd-C;
  for(const s of[1,-1]){
    /* the skirt, cut out round the wheels, and open where the doors are */
    const end=s<0?D0:e,R=.55;for(const[a,b]of[[-e,B-R],[B+R,F-R],[F+R,end]])bzSide(g,s,a,b,.24,.9,'white',K.plum);if(s<0)bzSide(g,s,D1,e,.24,1.66,'white',K.plum);
    for(const c of[B,F]){for(let i=0;i<10;i++){const p=j=>[c-Math.cos(j/10*PI)*R,Math.max(.24,WR+Math.sin(j/10*PI)*R*.86)],[z0,y0]=p(i),[z1,y1]=p(i+1),X=s*Wd,q=[[X,y0,z0],[X,y1,z1],[X,.9,z1],[X,.9,z0]];s<0?g.quad(...q,'white',K.plum):g.quad(q[1],q[0],q[3],q[2],'white',K.plum);g.quad([X,y0,z0],[X,y1,z1],[s*.5,y1,z1],[s*.5,y0,z0],'white',K.dark,{n:[0,-1,0]})}bzSide(g,s,c-R,c+R,.1,.98,'white',[.05,.05,.07],{},.5)}
    bzSide(g,s,-e,end,.9,1,'white',K.must);
    /* window posts, then the band where the adverts go, then the same again upstairs */
    for(const z of BZ_BAYS)if(!(s<0&&z>D0+.1))g.box(Math.min(s*(Wd-.05),s*(Wd+.004)),1,z-.05,Math.max(s*(Wd-.05),s*(Wd+.004)),1.62,z+.05,'white',K.cream,{back:1});
    bzSide(g,s,-e,e,1.6,1.68,'white',K.cream);bzSide(g,s,-e,e,1.68,2.1,'white',K.plum);bzSide(g,s,-e,e,2.1,2.18,'white',K.cream);
    for(const z of BZ_BAYS)g.box(Math.min(s*(Wd-.05),s*(Wd+.004)),2.16,z-.05,Math.max(s*(Wd-.05),s*(Wd+.004)),2.88,z+.05,'white',K.cream,{back:1});
    bzSide(g,s,-e,e,2.86,3.02,'white',K.cream);bzSide(g,s,-e,e,2.93,2.97,'white',K.must,{},Wd+.006);
    /* the corners */
    for(const f of[1,-1])for(const[y0,y1,c]of[[.24,.9,K.plum],[.9,1,K.must],[1,1.68,K.cream],[1.68,2.12,K.plum],[2.12,3.02,K.cream]]){const a=[s*Wd,f*e],b=[s*x,f*L],n=[s*.7,.1,f*.7];(s*f>0)?g.quad([b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],'white',c,{n,gloss:.22}):g.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],'white',c,{n,gloss:.22})}
    /* roof: a shallow lid */
    g.quad([s*Wd,3.02,s*e],[s*Wd,3.02,-s*e],[s*.7,3.2,-s*(e-.12)],[s*.7,3.2,s*(e-.12)],'white',K.plum,{n:[s*.5,.8,0]});
    /* mirrors, like ears */
    g.limb([s*.78,1.62,3.2],[s*1.06,1.56,3.36],.025,.025,'metal',K.steel,{n:5});g.box(s*1.08-.06,1.2,3.32,s*1.08+.06,1.56,3.38,'plate',K.dark,{back:1});
  }
  for(const f of[1,-1]){g.quad([-f*x,3.02,f*L],[f*x,3.02,f*L],[f*.7,3.2,f*(e-.12)],[-f*.7,3.2,f*(e-.12)],'white',K.plum,{n:[0,.8,f*.5]});for(const s of[1,-1])g.tri([s*Wd,3.02,f*e],[s*x,3.02,f*L],[s*.7,3.2,f*(e-.12)],'white',K.plum,{n:[s*.4,.8,f*.4]});bzFace(g,f,-x,x,.24,.9,'white',K.plum);bzFace(g,f,-x,x,.9,1,'white',K.must);bzFace(g,f,-x,x,1.6,1.68,'white',K.cream);bzFace(g,f,-x,x,1.68,2.12,'white',f>0?K.dark:K.plum);bzFace(g,f,-x,x,2.12,2.18,'white',K.cream);bzFace(g,f,-x,x,2.86,3.02,'white',K.cream);
    g.box(-.86,.2,f>0?L-.04:-L-.1,.86,.36,f>0?L+.1:-L+.04,'metal',K.steel,{back:1})}
  g.quad([-.7,3.2,e-.12],[.7,3.2,e-.12],[.7,3.2,-e+.12],[-.7,3.2,-e+.12],'white',K.plum,{n:[0,1,0]});
  /* the face: two lamps with tired lids, and a grille that has heard it all */
  for(const s of[1,-1]){g.limb([s*.52,.62,L-.02],[s*.52,.62,L+.06],.17,.17,'metal',K.steel,{n:14,cap:1});g.limb([s*.52,.62,L+.05],[s*.52,.62,L+.075],.135,.135,'white',[1.3,1.2,.85],{n:14,cap:1,s:-1});
    g.box(s*.52-.18,.66,L,s*.52+.18,.82,L+.12,'white',K.plum,{back:1});g.box(s*.62-.1,.4,L,s*.62+.1,.46,L+.03,'white',[1.2,.6,.1],{back:1,s:-2});
    g.box(s*.6-.12,.66,-L-.04,s*.6+.12,.84,-L+.02,'white',[1.2,.12,.1],{back:1,s:-1});g.box(s*.6-.12,.52,-L-.04,s*.6+.12,.63,-L+.02,'white',[1.1,.55,.1],{back:1})}
  for(let i=0;i<4;i++)g.box(-.28+i*.02,.42+i*.09,L,.28-i*.02,.47+i*.09,L+.03,'metal',K.steel,{back:1});g.limb([0,1.02,L+.02],[.42,1.42,L+.02],.014,.01,'white',K.dark,{n:4});g.limb([-.62,1.02,L+.02],[-.2,1.42,L+.02],.014,.01,'white',K.dark,{n:4});
  for(let i=0;i<5;i++)g.box(-.4,.4+i*.08,-L-.02,.4,.44+i*.08,-L+.02,'metal',K.deep,{back:1});for(const s of[1,-1])g.box(s*.72-.05,1,-L-.004,s*.72+.05,1.62,-L+.05,'white',K.cream,{back:1});bzFace(g,-1,-x,x,2.16,2.3,'white',K.cream);bzFace(g,-1,-x,x,2.74,2.88,'white',K.cream);
  /* inside: two floors, stairs, seats that were chosen by a committee, poles */
  const deck=(y,w,z0,z1)=>g.quad([-w,y,z1],[w,y,z1],[w,y,z0],[-w,y,z0],'metal',[.42,.36,.42],{n:[0,1,0]});deck(UP,Wd-.02,-e,e);
  /* the lower floor goes narrow between the wheels, and there is a box over each of them, which is where the heater never worked */
  for(const[a,b,w]of[[-e,B-.56,.9],[B-.56,B+.56,.5],[B+.56,F-.56,.9],[F-.56,F+.56,.5],[F+.56,e,.9]])deck(LO,w,a,b);for(const c of[B,F])for(const s of[1,-1]){g.quad([s*.5,.93,c+.56],[s*.9,.93,c+.56],[s*.9,.93,c-.56],[s*.5,.93,c-.56],'metal',K.deep,{n:[0,1,0]});for(const z of[c-.56,c+.56])g.quad([s*.5,LO,z],[s*.9,LO,z],[s*.9,.93,z],[s*.5,.93,z],'metal',K.deep)}g.quad([-Wd+.02,.22,-e],[Wd-.02,.22,-e],[Wd-.02,.22,e],[-Wd+.02,.22,e],'white',K.dark,{n:[0,-1,0]});
  g.quad([-Wd+.02,1.86,-e],[Wd-.02,1.86,-e],[Wd-.02,1.86,e],[-Wd+.02,1.86,e],'white',K.cream,{n:[0,-1,0],s:-2});g.quad([-Wd+.03,3.0,-e],[Wd-.03,3.0,-e],[Wd-.03,3.0,e],[-Wd+.03,3.0,e],'white',K.cream,{n:[0,-1,0],s:-2});for(const y of[1.835,2.975])for(const z of[-2.2,-.6,1])g.box(-.1,y,z-.5,.1,y+.02,z+.5,'white',[1.1,1,.76],{back:1,s:-2});
  const seat=(X,y,z)=>{g.rbox(X-.27,y+.28,z-.2,X+.27,y+.4,z+.24,.04,'fur',K.seat,{back:1,k:1});g.rbox(X-.27,y+.36,z-.27,X+.27,y+.84,z-.17,.04,'fur',mulc(K.seat,1.1),{back:1,k:1});g.box(X-.27,y+.84,z-.25,X+.27,y+.88,z-.19,'metal',K.must,{back:1});g.box(X-.05,y,z-.05,X+.05,y+.3,z+.05,'metal',K.steel,{back:1})};
  for(const z of[-2.5,-1.7,-.9,-.1])for(const s of[1,-1])seat(s*.55,LO,z);for(const z of[-2.5,-1.62,-.74,.14,1.02,1.9])for(const s of[1,-1])seat(s*.55,UP,z);
  for(let i=0;i<5;i++)g.box(.34,LO+i*.29,.55+i*.2,.86,LO+.29+i*.29,.8+i*.2,'metal',i%2?K.plum:K.must,{back:1});
  for(const[X,z]of[[-.24,1.9],[.24,-.4],[-.24,-1.4]])g.limb([X,LO,z],[X,1.86,z],.022,.022,'metal',K.must,{n:6});for(const s of[1,-1])g.limb([s*.3,1.72,-2.8],[s*.3,1.72,1.9],.016,.016,'metal',K.must,{n:5});
  /* the driver has a door, a wheel and very little else */
  g.box(.1,LO,2.02,.14,1.24,2.9,'white',K.plum,{back:1});g.rbox(.3,LO+.28,2.1,.78,LO+.4,2.5,.04,'fur',K.dark,{back:1,k:1});g.rbox(.3,LO+.36,2.02,.78,1.2,2.12,.04,'fur',K.dark,{back:1,k:1});g.box(.12,.9,2.94,.9,1.02,3.2,'plate',K.dark,{back:1});for(let i=0;i<12;i++){const a=i/12*6.283,b=a+.524;g.limb([.54+Math.cos(a)*.16,1.03+Math.sin(a)*.08,2.86+Math.sin(a)*.12],[.54+Math.cos(b)*.16,1.03+Math.sin(b)*.08,2.86+Math.sin(b)*.12],.018,.018,'white',K.dark,{n:4})}
});
const bzPanes=()=>bzGeo('panes',g=>{const w=WHITE,x=BZ_M.W-BZ_M.C;for(const s of[1,-1])for(let i=0;i<BZ_BAYS.length-1;i++){const a=BZ_BAYS[i],b=BZ_BAYS[i+1];if(!(s<0&&i===BZ_BAYS.length-2))bzSide(g,s,a,b,1,1.62,'white',w,{},BZ_M.W-.02);bzSide(g,s,a,b,2.16,2.88,'white',w,{},BZ_M.W-.02)}bzFace(g,1,-x,x,1,1.62,'white',w,{},BZ_M.L-.02);bzFace(g,1,-x,x,2.16,2.88,'white',w,{},BZ_M.L-.02);bzFace(g,-1,-x,x,1,1.62,'white',w,{},BZ_M.L-.02);bzFace(g,-1,-x,x,2.28,2.76,'white',w,{},BZ_M.L-.02)});
const bzWheel=()=>bzGeo('wheel',g=>{const K=BZ_COL;g.limb([-.13,0,0],[.13,0,0],.42,.42,'white',[.11,.11,.14],{n:18,cap:1});for(const s of[1,-1]){g.limb([s*.12,0,0],[s*.145,0,0],.27,.25,'metal',K.steel,{n:14,cap:1});g.limb([s*.14,0,0],[s*.175,0,0],.11,.09,'white',K.must,{n:10,cap:1});for(let i=0;i<5;i++){const a=i*1.2566;g.box(s*.155-.02,Math.sin(a)*.18-.03,Math.cos(a)*.18-.03,s*.155+.02,Math.sin(a)*.18+.03,Math.cos(a)*.18+.03,'white',K.dark,{back:1})}}});
/* one leaf of the door, hung on z 0 and reaching along +z */
const bzLeaf=()=>bzGeo('leaf',g=>{const K=BZ_COL,w=(BZ_M.D1-BZ_M.D0)/2-.01;g.box(-.02,.3,0,.02,.86,w,'white',K.plum,{back:1});for(const z of[0,w-.05])g.box(-.022,.3,z,.022,1.64,z+.05,'white',K.must,{back:1});g.box(-.022,1.58,0,.022,1.64,w,'white',K.must,{back:1});g.limb([.05,.8,w-.1],[.05,1.3,w-.1],.014,.014,'metal',K.steel,{n:4})});
/* light on the road at night. Drawn with the additive glow picture, so there is nothing to work out per frame */
const bzBeam=()=>bzGeos.beam||(bzGeos.beam=(()=>{const g=new Geo();g.map=fxUv;g.at(0,0,0);for(const s of[1,-1]){g.quad([s*.62-1.1,.07,3.2],[s*.62+1.1,.07,3.2],[s*.62+1.5,.07,9.4],[s*.62-1.5,.07,9.4],'glow',[.5,.44,.26],{s:-1});g.quad([s*.52-.55,.08,3.42],[s*.52+.55,.08,3.42],[s*.52+.55,1.16,3.42],[s*.52-.55,1.16,3.42],'glow',[.7,.6,.36],{s:-1});g.quad([s*.6+.35,.4,-3.4],[s*.6-.35,.4,-3.4],[s*.6-.35,1.1,-3.4],[s*.6+.35,1.1,-3.4],'glow',[.5,.05,.04],{s:-1})}return g.build()})());
/* ---------- the stop: x 0 is the post, the shelter stands on x .5 to 3.5, and the road is on the +z side ---------- */
const bzShelter=()=>bzGeo('shelter',g=>{const K=BZ_COL;
  g.limb([0,-.8,.1],[0,2.5,.1],.05,.045,'metal',K.plum,{n:8});g.ellipsoid(0,2.54,.1,.08,.08,.08,'white',K.must,{seg:8,ring:5});g.limb([0,-.8,.1],[0,.12,.1],.13,.1,'rock',[.7,.68,.7],{n:9,cap:1});g.box(-.56,1.86,.07,.0,2.4,.13,'white',K.plum,{back:1});g.box(-.2,.92,.12,.2,1.56,.18,'metal',K.steel,{back:1});
  for(const[x,z]of[[.62,-.36],[3.38,-.36],[.62,.34],[3.38,.34]])g.limb([x,-.8,z],[x,2.02,z],.04,.04,'metal',K.plum,{n:6});
  for(let i=0;i<4;i++){const z0=-.5+i*.27,z1=z0+.27,y=z=>2+.17*Math.cos((z-.02)*2.6);g.quad([.5,y(z1),z1],[3.5,y(z1),z1],[3.5,y(z0),z0],[.5,y(z0),z0],'white',K.plum,{n:[0,.9,(z0+.13)*.8]})}
  g.box(.5,1.9,.52,3.5,2.2,.58,'white',K.plum,{back:1});g.box(.5,1.86,.515,3.5,1.9,.585,'white',K.must,{back:1});g.box(.5,2.2,.515,3.5,2.23,.585,'white',K.must,{back:1});
  for(const y of[.3,1.72])g.box(.62,y,-.4,3.38,y+.05,-.34,'metal',K.steel,{back:1});g.box(1.98,.3,-.4,2.03,1.75,-.34,'metal',K.steel,{back:1});
  g.box(.8,.44,-.3,2.5,.5,.02,'board',[.86,.58,.34],{back:1});for(const x of[.95,2.3])g.box(x,-.5,-.2,x+.06,.44,-.08,'metal',K.dark,{back:1});
  g.box(3.34,.3,-.34,3.4,1.76,.32,'plate',K.dark,{back:1});g.limb([2.9,-.4,-.14],[2.9,.5,-.14],.13,.16,'metal',K.must,{n:9,cap:1});g.box(.8,1.9,-.06,3.2,1.93,.06,'white',[1.1,1,.76],{back:1,s:-2})});
const bzShelterPane=()=>bzGeo('shpane',g=>{g.quad([.66,.35,-.37],[3.34,.35,-.37],[3.34,1.72,-.37],[.66,1.72,-.37],'white',WHITE)});

/* ---------- the sheet with everything that has words on it: names, blinds, adverts, the timetable ---------- */
function bzSheet(R){
  const N=1024,NH=2048,cv=document.createElement('canvas');cv.width=N;cv.height=NH;const x=cv.getContext('2d'),at={};let X_=2,Y_=2,rowH=0;x.fillStyle='#4d1a46';x.fillRect(0,0,N,NH);x.textAlign='center';x.textBaseline='middle';
  const F='"Chakra Petch","Arial Narrow",Arial,sans-serif',fit=(s,cx,cy,w,h,c,st='800 ')=>{x.font=st+h+'px '+F;const m=x.measureText(s).width;if(m>w)x.font=st+Math.floor(h*w/m)+'px '+F;x.fillStyle=c;x.fillText(s,cx,cy)};
  const add=(k,w,h,f)=>{if(X_+w+2>N){X_=2;Y_+=rowH+3;rowH=0}x.save();x.translate(X_,Y_);x.beginPath();x.rect(0,0,w,h);x.clip();f(w,h);x.restore();at[k]=[(X_+.5)/N,(Y_+.5)/NH,(X_+w-.5)/N,(Y_+h-.5)/NH];X_+=w+3;rowH=Math.max(rowH,h)};
  const PL='#4d1a46',MU='#ffc23a',CR='#fff2d2';
  R.stops.forEach((s,i)=>add('name'+i,500,50,(w,h)=>{x.fillStyle=PL;x.fillRect(0,0,w,h);x.fillStyle=MU;x.fillRect(6,6,74,h-12);fit(R.no,43,h/2+2,66,36,PL);fit(s.n,w/2+42,h/2+2,w-104,34,CR)}));
  R.stops.forEach((s,i)=>add('to'+i,330,72,(w,h)=>{x.fillStyle='#0b0a10';x.fillRect(0,0,w,h);fit(R.no,44,h/2+3,74,54,MU);fit(s.n,w/2+42,h/2+3,w-98,38,MU)}));
  add('flag',160,160,(w,h)=>{x.fillStyle=PL;x.fillRect(0,0,w,h);x.fillStyle=MU;x.beginPath();x.arc(w/2,62,52,0,7);x.fill();fit(R.no,w/2,66,84,64,PL);fit('BUS STOP',w/2,136,w-16,26,CR)});
  add('table',160,256,(w,h)=>{x.fillStyle=CR;x.fillRect(0,0,w,h);x.fillStyle=PL;x.fillRect(0,0,w,40);fit('ROUTE '+R.no,w/2,22,w-12,26,MU);for(let r=0;r<13;r++)for(let c=0;c<4;c++){x.fillStyle=r%2?'#4d1a46':'#8a6a86';x.fillRect(12+c*36,54+r*13,26,5)}fit('EVERY HOUR',w/2,232,w-12,20,'#b0342c')});
  BZ_POST.forEach((p,i)=>add('post'+i,160,256,(w,h)=>{x.fillStyle=['#f2e2b8','#7ac0d8','#e0603c','#8fc07a'][i];x.fillRect(0,0,w,h);const c=i===2?CR:'#2a1430';fit(p[0],w/2,46,w-16,46,c);fit(p[1],w/2,h-62,w-16,30,c);fit(p[2],w/2,h-28,w-16,24,c);x.strokeStyle=x.fillStyle=c;x.lineWidth=7;x.beginPath();if(i===0){x.arc(w/2,130,30,.3,5.9);x.moveTo(w/2,130);x.lineTo(w/2+8,92)}else if(i===1){for(let k=0;k<3;k++){x.moveTo(24,112+k*20);x.bezierCurveTo(60,90+k*20,100,134+k*20,136,112+k*20)}}else if(i===2){x.arc(w/2,112,42,0,3.14);x.closePath()}else{x.moveTo(30,150);x.bezierCurveTo(50,80,80,170,100,110);x.arc(108,104,8,0,7)}x.stroke()}));
  BZ_ADS.forEach((a,i)=>add('ad'+i,500,76,(w,h)=>{x.fillStyle=['#ffc23a','#8fc07a','#e0603c','#7ac0d8','#f2e2b8'][i];x.fillRect(0,0,w,h);fit(a[0],w/2,29,w-24,40,'#2a1430','900 ');fit(a[1],w/2,60,w-40,20,'#2a1430')}));
  BZ_BUS.forEach((b,i)=>{add('bn'+i,200,34,(w,h)=>{x.fillStyle=PL;x.fillRect(0,0,w,h);fit(b.n,w/2,h/2+2,w-14,28,MU)});add('pl'+i,130,34,(w,h)=>{x.fillStyle=CR;x.fillRect(0,0,w,h);fit(b.plate,w/2,h/2+2,w-10,28,'#1a1420')})});
  add('no',84,72,(w,h)=>{x.fillStyle='#0b0a10';x.fillRect(0,0,w,h);fit(R.no,w/2,h/2+3,w-8,58,MU)});add('back',330,60,(w,h)=>{x.fillStyle=PL;x.fillRect(0,0,w,h);fit('HOW IS MY DRIVING?',w/2,20,w-14,28,CR);fit('keep it to yourself',w/2,46,w-30,20,MU)});add('left',330,60,(w,h)=>{x.fillStyle=MU;x.fillRect(0,0,w,h);fit('THIS BUS TURNS LEFT',w/2,h/2+2,w-14,34,PL)});
  add('road',330,110,(w,h)=>{x.clearRect(0,0,w,h);fit('BUS STOP',w/2,h/2+4,w-10,92,'#ffd878','900 ')});
  const tx=new THREE.CanvasTexture(cv);tx.magFilter=THREE.LinearFilter;tx.minFilter=GL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;tx.anisotropy=8;tx.flipY=false;return{cv,tx,at,mat:psMat(tx)};
}
const bzPrint=f=>{const g=new Geo();g.exact=1;g.map=(c,u,v)=>[u,v];g.at(0,0,0);f(g);return g.build()};
/* what is painted on bus number i */
const bzPaintGeo=(A,i)=>bzPrint(g=>{const{L,W:Wd}=BZ_M,o=k=>({uv:A[k]});
  bzSide(g,1,-2.6,.4,1.71,2.09,'x',WHITE,o('ad'+i),Wd+.016);bzSide(g,-1,-2.6,.4,1.71,2.09,'x',WHITE,o('ad'+(i+2)%5),Wd+.016);bzSide(g,1,.7,1.1,1.72,2.08,'x',WHITE,{...o('no'),s:-2},Wd+.016);
  bzSide(g,1,-.75,.45,.52,.74,'x',WHITE,o('bn'+i),Wd+.016);bzSide(g,-1,-.75,.45,.52,.74,'x',WHITE,o('bn'+i),Wd+.016);bzFace(g,1,-.3,.3,.8,.9,'x',WHITE,o('bn'+i),L+.018);
  bzFace(g,1,-.24,.24,.22,.34,'x',WHITE,o('pl'+i),L+.106);bzFace(g,-1,-.24,.24,.22,.34,'x',WHITE,o('pl'+i),L+.106);bzFace(g,-1,-.7,-.3,1.72,2.08,'x',WHITE,{...o('no'),s:-2},L+.018);bzFace(g,-1,-.24,.72,1.78,2.02,'x',WHITE,o('back'),L+.018);bzFace(g,-1,-.5,.5,2.18,2.29,'x',WHITE,o('left'),L+.02)});
const bzBlindGeo=(A,k)=>bzPrint(g=>{bzFace(g,1,-.72,.72,1.72,2.08,'x',[1.15,1.1,1],{uv:A['to'+k],s:-1},BZ_M.L+.018);bzSide(g,-1,1.2,2.6,1.73,2.07,'x',[1.15,1.1,1],{uv:A['to'+k],s:-1},BZ_M.W+.018)});
/* what is printed on stop number k */
const bzStopGeo=(A,k)=>bzPrint(g=>{const q=(x0,x1,y0,y1,z,uv,o={})=>g.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],'x',WHITE,{uv,n:[0,.3,.95],...o}),b=(x0,x1,y0,y1,z,uv)=>g.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],'x',WHITE,{uv,n:[0,.3,-.95]});
  q(.52,3.48,1.905,2.195,.588,A['name'+k],{s:-2});q(-.54,-.02,1.88,2.38,.137,A.flag);b(-.54,-.02,1.88,2.38,.063,A.flag);q(-.18,.18,.94,1.54,.186,A.table,{s:-2});
  for(const s of[1,-1]){const x=3.37+s*.036;s>0?g.quad([x,.36,.28],[x,.36,-.3],[x,1.7,-.3],[x,1.7,.28],'x',WHITE,{uv:A['post'+k%4],n:[.9,.3,0],s:-2}):g.quad([x,.36,-.3],[x,.36,.28],[x,1.7,.28],[x,1.7,-.3],'x',WHITE,{uv:A['post'+(k+1)%4],n:[-.9,.3,0],s:-2})}});
