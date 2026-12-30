/* The city bus. One route in each of the eight big cities, eight stops, five buses, one every hour of the island's clock.
   Where a bus is comes from S.clock and nothing else, so it is right after a fight, a reload, a cab or a week away. The one exception is a bus
   that you can see and that has been held up: that has b.lag, seconds behind the timetable, which it makes up and which is never saved.
   Words are in bus_text.js, shapes in bus_model.js. Nothing is written into the city: stops are found by reading the map.
   S.bz = {n rides, on:1 while aboard, i which bus, c city, to stop asked for or -1, lp stops passed on this ride}. Positions here are "global" (see megacity.js). */

/* ---------- the timetable. A game hour is 25 seconds. One loop is five hours, and five buses share it ---------- */
const BZ_T=125,BZ_H=25,BZ_N=5,BZ_DM=11,BZ_DW=BZ_DM/2.4,BZ_FARE=3,BZ_ACC=6;
const bzNow=()=>(S.clock||0)+258;                       /* seconds since a midnight: bzNow()/25%24 is mtHour() */
const bzMins=t=>t*2.4,bzHM=m=>{m=((Math.floor(m)%1440)+1440)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const bzWait=m=>{m=Math.max(0,Math.round(m));return m<1?'now':m<60?`${m} minute${m>1?'s':''}`:`${m/60|0} h ${m%60} min`};

/* ---------- the route: round four blocks, always to the left, on the right-hand side of the road ---------- */
let bzR_=null;
function bzRoute(c){
  const key=W.seed+c;if(bzR_&&bzR_.key===key)return bzR_;
  const g=CTG/CSB,X0=(g-1)*CSB,X1=(g+1)*CSB,Y0=X0,Y1=X1,xw=X0+3,zs=Y1+5,xe=X1+5,zn=Y0+3;
  const R={key,c,no:BZ_NO[c][0],why:BZ_NO[c][1],xw,zs,xe,zn,L:0,ds:0,n:0,x:null,z:null,hx:null,hz:null,bend:null,stops:[],legs:[],D:[],A:[]};bzLine(R);
  /* two stops on each side, in the order that the bus meets them: way, right-hand side, line of the kerb, line behind it, where to start looking */
  const S_=[];for(const z of[Y0+52,Y0+CSB+52])S_.push([[0,1],[-1,0],X0+1,X0,z,[g-2,z/CSB|0],[g-1,z/CSB|0]]);for(const x of[X0+52,X0+CSB+52])S_.push([[1,0],[0,1],Y1+6,Y1+7,x,[x/CSB|0,g+1],[x/CSB|0,g]]);
  for(const z of[Y0+CSB+52,Y0+52])S_.push([[0,-1],[1,0],X1+6,X1+7,z,[g+1,z/CSB|0],[g,z/CSB|0]]);for(const x of[X0+CSB+52,X0+52])S_.push([[-1,0],[0,-1],Y0+1,Y0,x,[x/CSB|0,g-2],[x/CSB|0,g-1]]);
  const an=ctAnchors(c),used={},near=S_.map(q=>an.sb[q[5].join(',')]);S_.forEach((q,i)=>{const k=an.sb[q[6].join(',')];if(!near[i]&&k&&!near.includes(k))near[i]=k});
  S_.forEach(([h,rt,kb,bk,mid],i)=>{const v=h[1]!==0,d=v?h[1]:h[0],T=(l,p)=>v?[l,p]:[p,l];let p=null;
    for(let k=0;k<76&&p===null;k++){const o=mid+(k%2?1:-1)*((k+1)>>1);if(bzClear(c,T,kb,bk,o,d))p=o}if(p===null)p=mid;
    /* named after the square across the pavement, or the one across the road, or else after the street that it is nearly in */
    const at=near[i];let n=at?CT_AN[at]:ctStreet(c,mid/CSB|0,v?1:0);if(used[n])n+=', '+BZ_ODD[hashStr(key+i)%4];used[n]=1;
    const[x,y]=T(bk,p),[kx,ky]=T(kb,p),u=p+.5-d*BZ_M.DZ,s=bzNear(R,v?(i<2?xw:xe):u,v?u:i<4?zs:zn);
    R.stops.push({i,n,an:at||'',h,r:rt,x,y,kx,ky,s,yaw:Math.atan2(-rt[0],-rt[1]),tiles:[0,1,2,3].map(k=>T(bk,p-d*k)),wait:T(bk,p-d*4)})});
  /* the station comes first, if there is one, because that is where everybody sets their watch */
  const f=Math.max(0,R.stops.findIndex(s=>s.an==='station'));R.stops=[...R.stops.slice(f),...R.stops.slice(0,f)];R.stops.forEach((s,i)=>s.i=i);
  /* whole minutes for every stretch: 300 for the loop, 11 at each stop */
  const K=R.stops.length,len=R.stops.map((s,i)=>((R.stops[(i+1)%K].s-s.s)%R.L+R.L)%R.L),raw=R.stops.map((s,i)=>bzRun(R,s.s,len[i],12)[1]),sum=raw.reduce((a,b)=>a+b,0),all=300-K*BZ_DM,m=raw.map(t=>Math.round(t/sum*all));m[K-1]+=all-m.reduce((a,b)=>a+b,0);
  let t=0;for(let i=0;i<K;i++){R.D[i]=t;const T_=m[i]/2.4;let a=5,b=40;for(let k=0;k<24;k++){const c_=(a+b)/2;if(bzRun(R,R.stops[i].s,len[i],c_)[1]>T_)a=c_;else b=c_}const[tab,tt]=bzRun(R,R.stops[i].s,len[i],b,T_);R.legs.push({s:R.stops[i].s,len:len[i],T:T_,tab,vc:b,tt});t+=T_;R.A[(i+1)%K]=t;t+=BZ_DW}
  return bzR_=R;
}
/* room for a shelter: five tiles in a row behind the kerb, and the kerb in front of them free, away from every door */
function bzClear(c,T,kb,bk,p,d){
  for(let k=-1;k<5;k++)for(const l of k<0?[kb]:k<4?[kb,bk]:[bk]){const[x,y]=T(l,p-d*k),sx=Math.floor(x/CSB),sy=Math.floor(y/CSB),q=ctBlock(c,sx,sy),X=x-sx*CSB,Y=y-sy*CSB,i=Y*CSB+X;
    if(q.s[i]||q.o[i]||q.t[i]||!q.g[i]||q.g[i]===G.PATH||q.dt&&q.dt[i])return false;if(q.B.some(b=>Math.abs(b.dx-X)<3&&Y>b.dy&&Y<b.dy+4)||q.N.some(n=>n.x===X&&n.y===Y)||q.It.some(n=>n.x===X&&n.y===Y)||q.Si.some(n=>Math.abs(n.x-X)+Math.abs(n.y-Y)<2)||q.D.some(n=>X>=n.x-1&&X<=n.x+n.w&&Y>=n.y-1&&Y<=n.y+n.h))return false}
  return true;
}
/* the line that the middle of the bus follows, as points at even steps. A long vehicle swings its nose and its tail: so it drifts away from the kerb
   before a bend, takes the bend in an easy curve, and drifts back. That keeps every corner of it on the tarmac (tests/bus.py looks) */
function bzLine(R){
  const d=9,h_=d*.85,C=[[R.xw,R.zs,0,1,1,0],[R.xe,R.zs,1,0,0,-1],[R.xe,R.zn,0,-1,-1,0],[R.xw,R.zn,-1,0,0,1]],P_=[],X=[],Z=[];
  C.forEach(([cx,cz,ax,az,bx,bz_],i)=>{const q=C[(i+3)%4],x0=q[0]+ax*d,z0=q[1]+az*d,x1=cx-ax*d,z1=cz-az*d,n=Math.round(Math.hypot(x1-x0,z1-z0)/.1);for(let k=0;k<n;k++)P_.push([x0+(x1-x0)*k/n,z0+(z1-z0)*k/n,0]);
    for(let k=0;k<200;k++){const t=k/200,u=1-t,w0=u*u*u,w1=3*u*u*t,w2=3*u*t*t,w3=t*t*t,ex=cx+bx*d,ez=cz+bz_*d;P_.push([x1*w0+(x1+ax*h_)*w1+(ex-bx*h_)*w2+ex*w3,z1*w0+(z1+az*h_)*w1+(ez-bz_*h_)*w2+ez*w3,1])}});
  const N=P_.length,walk=Q=>{const s=[0];for(let i=0;i<N;i++){const a=Q[i],b=Q[(i+1)%N];s.push(s[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}return s};let s=walk(P_);const T=s[N],far=new Float32Array(N).fill(99);
  for(let i=0;i<N;i++)if(P_[i][2]&&!(P_[(i+N-1)%N][2]&&P_[(i+1)%N][2]))for(let j=0;j<N;j++){let e=Math.abs(s[j]-s[i]);e=Math.min(e,T-e);if(e<far[j])far[j]=e}
  const Q=P_.map((p,i)=>{const a=P_[(i+N-1)%N],b=P_[(i+1)%N],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz),k=p[2]?1:Math.max(0,1-far[i]/14),o=k*k*(3-2*k)*.45;return[p[0]+tz/l*o,p[1]-tx/l*o]});
  s=walk(Q);R.L=s[N];const n=R.n=Math.round(R.L/.25);R.ds=R.L/n;for(const k of['x','z','hx','hz','bend'])R[k]=new Float32Array(n);
  for(let i=0,j=0;i<n;i++){const v=i*R.ds;while(s[j+1]<v)j++;const a=Q[j],b=Q[(j+1)%N],w=(v-s[j])/(s[j+1]-s[j]);R.x[i]=a[0]+(b[0]-a[0])*w;R.z[i]=a[1]+(b[1]-a[1])*w}
  for(let i=0;i<n;i++){const a=(i+n-1)%n,b=(i+1)%n,x=R.x[b]-R.x[a],z=R.z[b]-R.z[a],l=Math.hypot(x,z);R.hx[i]=x/l;R.hz[i]=z/l}
  for(let i=0;i<n;i++){const a=(i+n-2)%n,b=(i+2)%n;R.bend[i]=Math.abs(R.hx[a]*R.hz[b]-R.hz[a]*R.hx[b])/(4*R.ds)>.05?1:0}
}
/* how far round the point nearest to x, z is */
function bzNear(R,x,z){let b=0,bd=1e9;for(let i=0;i<R.n;i++){const d=Math.hypot(R.x[i]-x,R.z[i]-z);if(d<bd){bd=d;b=i}}return b*R.ds+(x-R.x[b])*R.hx[b]+(z-R.z[b])*R.hz[b]}
/* where on the ground the route is after s tiles: x, z, and which way it looks */
function bzAt(R,s,o){const u=(((s%R.L)+R.L)%R.L)/R.ds,i=Math.min(R.n-1,u|0),j=(i+1)%R.n,w=u-i;o.x=R.x[i]+(R.x[j]-R.x[i])*w;o.z=R.z[i]+(R.z[j]-R.z[i])*w;const hx=R.hx[i]+(R.hx[j]-R.hx[i])*w,hz=R.hz[i]+(R.hz[j]-R.hz[i])*w,l=Math.hypot(hx,hz);o.hx=hx/l;o.hz=hz/l;o.bend=R.bend[i];return o}
const bzO={x:0,z:0,hx:0,hz:0,bend:0};
/* drive one stretch with a top speed of vc, slower in the bend. Gives [where you are every twentieth of a second, how long it takes] */
function bzRun(R,s0,len,vc,T){
  const n=Math.ceil(len/.4),ds=len/n,v=new Float32Array(n+1);for(let i=0;i<=n;i++){let k=vc;for(const e of[-2.4,0,2.4])if(bzAt(R,s0+i*ds+e,bzO).bend)k=Math.min(k,6.4);v[i]=k}v[0]=v[n]=0;
  for(let i=1;i<=n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*BZ_ACC*ds));for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*BZ_ACC*ds));
  let t=0;const at=[0];for(let i=1;i<=n;i++){t+=2*ds/(v[i-1]+v[i]);at.push(t)}if(T===undefined)return[null,t];
  const N=Math.ceil(T/.05)+2,tab=new Float32Array(N),k=t/T;let j=1;for(let i=0;i<N;i++){const u=Math.min(t,i*.05*k);while(j<n&&at[j]<u)j++;const a=at[j-1],w=(u-a)/(at[j]-a),v0=v[j-1],v1=v[j],q=w*(at[j]-a);tab[i]=Math.min(len,(j-1)*ds+v0*q+(v1-v0)*q*w/2)}return[tab,t];
}
/* bus i at time t: how far round, how fast, at which stop (or -1), how long the doors have had, and which stop is next */
function bzState(R,i,t,o){
  const K=R.stops.length,u=(((t-i*BZ_H)%BZ_T)+BZ_T)%BZ_T;let k=K-1;while(k>0&&u<R.D[k]-1e-9)k--;const l=R.legs[k],e=u-R.D[k],n=(k+1)%K;
  if(e>=l.T-1e-9){o.k=n;o.w=e-l.T;o.v=0;o.s=R.stops[n].s;o.next=n;return o}
  const f=e*20,j=Math.min(l.tab.length-2,f|0),a=l.tab[j],b=l.tab[j+1];o.k=-1;o.w=0;o.v=(b-a)*20;o.s=(l.s+a+(b-a)*(f-j))%R.L;o.next=n;return o;
}
/* seconds until bus i next pulls in at stop k */
const bzUntil=(R,i,k,t)=>(((R.A[k]+i*BZ_H-t)%BZ_T)+BZ_T)%BZ_T;
/* the next few buses to leave stop k: [minute of leaving, which bus] */
function bzNext(R,k,t,n=3){const d=bzMins(R.D[k])%60,m=bzMins(t),out=[];let q=Math.ceil((m-d-1e-6)/60)*60+d;for(let j=0;j<n;j++,q+=60)out.push([q,((Math.round((q-bzMins(R.D[k]))/60)%BZ_N)+BZ_N)%BZ_N]);return out}

/* ---------- the buses that are near enough to matter ---------- */
const BZ={on:0,i:-1,ear:0,hold:null,clk:0,A:null,akey:'',t:0,tile:-1,view:0,hud:null,snd:null,led:-1,say:0,shown:0,fol:null,
  b:Array.from({length:BZ_N},(_,i)=>({i,s:0,v:0,k:-1,w:0,next:0,lag:0,r:1,ds:0,near:0,x:0,z:0,yaw:0,pit:0,y:0,open:0,blk:0,why:0,ref:null,hk:0,spin:0,vv:0,nag:0,steer:0,pv:0,nod:0,roll:0,g:null}))};
const BZ_OB=Array.from({length:90},()=>({x:0,z:0,r:0,t:0,ref:null}));let bzOn_=0;
const bzOb=(x,z,r,t,ref)=>{if(bzOn_<90){const q=BZ_OB[bzOn_++];q.x=x;q.z=z;q.r=r;q.t=t;q.ref=ref}};
/* stand-ins among the cars, so that everything which keeps out of the way of a car keeps out of the way of a bus. Two for each bus, front and back */
const BZ_PX=Array.from({length:BZ_N*2},()=>({bz:1,v:true,s:1,k:'bz',x:0,z:0,sp:0,max:0,c:0}));
const bzOut=()=>{let n=0;for(const q of ctCars)if(!q.bz)ctCars[n++]=q;ctCars.length=n};
const bzF={x:0,z:0,hx:0,hz:0,bend:0},bzB={x:0,z:0,hx:0,hz:0,bend:0};
function bzPlace(R,b){const M=BZ_M;bzAt(R,b.s+M.F,bzF);bzAt(R,b.s+M.B,bzB);const dx=bzF.x-bzB.x,dz=bzF.z-bzB.z,l=Math.hypot(dx,dz)||1,k=-M.B;b.x=bzB.x+dx/l*k;b.z=bzB.z+dz/l*k;b.yaw=Math.atan2(dx,dz);b.steer=turnTo(b.yaw,Math.atan2(bzF.hx,bzF.hz))}
/* how far in front of the bumper the first thing in the way is. People count at their feet, cars at both ends */
function bzAhead(R,b){
  const reach=1.4+b.vv*b.vv/22+b.vv*.12;let best=99;b.ref=null;b.why=0;
  for(let i=0;i<bzOn_;i++){const q=BZ_OB[i];if(q.ref===b||Math.abs(q.x-b.x)>18||Math.abs(q.z-b.z)>18)continue;
    for(let d=-1.4;d<=reach;d+=.7){bzAt(R,b.s+BZ_M.L+d,bzO);const x=q.x-bzO.x,z=q.z-bzO.z,al=x*bzO.hx+z*bzO.hz,si=Math.abs(x*bzO.hz-z*bzO.hx);if(Math.abs(al)<=.45&&si<q.r+.92+(bzO.bend?.3:0)){const e=Math.max(0,d+al-q.r-.45);if(e<best){best=e;b.why=q.t;b.ref=q.ref}break}}}
  return best;
}
function bzTick(dt){
  const c=CT.on&&S&&W&&!room&&BZ_NO[CT.c]?CT.c:null;if(!c){if(BZ.shown)bzHide();if(BZ.on&&S)bzEnd(1);return}
  const R=bzRoute(c);if(BZ.akey!==R.key)bzCity(R);if(BZ.hold!==null)S.clock=BZ.hold;
  let dc=(S.clock||0)-BZ.clk;BZ.clk=S.clock||0;const jump=dc<-1e-6||dc>.6;if(jump)dc=0;const t=bzNow(),px=P.fx+.5+CT.ox,pz=P.fy+.5+CT.oy;BZ.t+=dt;
  /* who is about */
  bzOn_=0;if(!BZ.on&&!CT.up)bzOb(px,pz,WV.on?(WV.w.two?.5:1.2):.34,WV.on?2:1,P);if(!BZ.on&&!CT.up&&S.party.length&&P.trail)bzOb(P.trail.fx+.5+CT.ox,P.trail.fy+.55+CT.oy,.3,1,P);
  if(WV.park&&WV.park.ct===c)bzOb(WV.park.gx,WV.park.gz,1.2,5,WV.park);
  for(const n of nearBy().npcs)if(!n.up){const x=n.x+.5+CT.ox,z=n.y+.5+CT.oy;if(bzByRoad(R,x,z))bzOb(x,z,.32,3,n)}
  for(const q of ctCars)if(!q.bz){const L=q.k==='bus'?2.2:1.2;for(const e of[-L,L])bzOb(q.x+CT.ox+(q.v?0:e),q.z+CT.oy+(q.v?e:0),.55,4,q)}
  for(const b of BZ.b)if(b.near)for(const e of[-2.4,0,2.4])bzOb(b.x+Math.sin(b.yaw)*e,b.z+Math.cos(b.yaw)*e,.6,6,b);
  for(const b of BZ.b){
    if(jump){b.lag=0;b.r=1}const s0=b.s;bzState(R,b.i,t-b.lag,b);bzPlace(R,b);b.near=Math.hypot(b.x-px,b.z-pz)<100;const mine=BZ.on&&BZ.i===b.i;
    if(!b.near&&!mine){b.lag=0;b.r=1;b.blk=0;b.vv=0;if(b.lag!==0)bzState(R,b.i,t,b);continue}
    if(dc>0){
      let want=b.lag>.02?b.k>=0?1.7:1.3:1;if(mine&&b.k>=0&&BZ.wantOff===b.k&&!isFree()&&b.w>1)want=0;
      b.vv=b.v*b.r;const d=b.k>=0&&b.w<BZ_DW-.15?99:bzAhead(R,b),top=Math.sqrt(2*11*Math.max(0,d-.12));if(d<99&&b.v>.01)want=Math.min(want,top/b.v);else if(d<.6)want=Math.min(want,b.k>=0?0:1);
      if(want<b.r){if(b.r-want>.3&&b.v>7&&d<4&&!(b.sq>BZ.t)){b.sq=BZ.t+2;snd('skid')}b.r=want}else b.r=Math.min(want,b.r+dc*BZ_ACC*1.3/Math.max(b.v,2.5));
      b.lag+=dc*(1-b.r);if(b.lag<0){b.lag=0;b.r=1}
      if(d<1.2&&b.r<.2){b.blk+=dc;bzBlocked(R,b)}else b.blk=0;
      if(b.lag>60&&!mine){b.lag=0}   /* somebody has gone to bed with their boots in the road: the company sends another one */
      bzState(R,b.i,t-b.lag,b);bzPlace(R,b);
    }
    let ds=b.s-s0;if(ds<-R.L/2)ds+=R.L;b.ds=jump||Math.abs(ds)>4?0:ds;b.spin+=b.ds/BZ_M.WR;
    const op=b.k<0?0:clamp((b.w-.15)/.55,0,1)*clamp((BZ_DW-.1-b.w)/.6,0,1);if(b.near&&!jump&&(op>0)!==(b.open>0)&&Math.hypot(b.x-px,b.z-pz)<26)bzNoise('hiss');b.open=op}
  /* people can hear it coming from a good way off. Most of them are out of the road before it has to ask */
  if(!(BZ.ear>BZ.t)){BZ.ear=BZ.t+.35;for(const n of nearBy().npcs)if(!n.up&&W.ground[W.I(n.x,n.y)]===G.PATH){const x=n.x+.5+CT.ox,z=n.y+.5+CT.oy;if(bzByRoad(R,x,z))for(const b of BZ.b)if(b.near&&(b.k<0||b.w>BZ_DW-1.5)){const dx=x-b.x,dz=z-b.z,a=dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw);if(a>2&&a<(b.blk>1?34:22)&&Math.abs(dx*Math.cos(b.yaw)-dz*Math.sin(b.yaw))<(a>8?6:3)){bzHop(n,1);break}}}}
  if(BZ.on)bzRide(R,dt,jump);bzOver(R);bzDraw(R,dt);
}
const bzByRoad=(R,x,z)=>{const a=2.6;return Math.abs(x-R.xw)<a||Math.abs(x-R.xe)<a||Math.abs(z-R.zn)<a||Math.abs(z-R.zs)<a||(x-R.xw<8&&x>R.xw-a||R.xe-x<8&&x<R.xe+a)&&(z-R.zn<8&&z>R.zn-a||R.zs-z<8&&z<R.zs+a)};
/* something is in the way. Nobody is ever pushed: people hop aside, cars go first, you get a remark */
function bzBlocked(R,b){
  const q=b.ref,now=BZ.t;if(b.blk<.5)return;
  if(b.why===6)return;
  if(b.why===4){/* a car: let it go first. If it is itself waiting for somebody on foot, they get the horn. After that it turns off somewhere */
    if(b.lag>3&&b.blk>.6){const S_=Math.sin(b.yaw),C_=Math.cos(b.yaw);for(const c of ctCars)if(!c.bz){const dx=c.x+CT.ox-b.x,dz=c.z+CT.oy-b.z,a=dx*S_+dz*C_;if(a>0&&a<19&&Math.abs(dx*C_-dz*S_)<4)c.bzPush=now+1.6}}
    if(b.blk>.8&&q&&q.sp<.3){q.bzGo=now+4;if(!(b.hk>now)){b.hk=now+2;bzNoise('horn');for(const n of nearBy().npcs)if(!n.up&&Math.abs(n.x+.5-q.x)<5&&Math.abs(n.y+.5-q.z)<5&&W.ground[W.I(n.x,n.y)]===G.PATH)bzHop(n)}
      if(b.blk>3&&Math.hypot(q.x-P.fx,q.z-P.fy)>14){const i=ctCars.indexOf(q);if(i>=0)ctCars.splice(i,1)}}return}
  if(!(b.hk>now)){b.hk=now+(b.why===3?1.2:3.4);bzNoise('horn');
    if(b.why===1||b.why===2){b.nag=(b.nag||0)+1;if(b.nag%2===0)toast(BZ_SAY.road[(b.nag/2-1)%BZ_SAY.road.length],2600)}
    if(b.why===5&&q===WV.park&&b.blk>3){const to=bzKerb(q.gx,q.gz,3);if(to){q.gx=to[0]+.5;q.gz=to[1]+.5;toast(BZ_SAY.towed,5200);snd('thud')}}
    if(b.why===3&&q)bzHop(q)}
}
function bzHop(q,calm){
  const to=bzKerb(q.x+.5+CT.ox,q.y+.5+CT.oy);if(!to)return;const cz=String(q.id).startsWith('cz'),x=to[0]-CT.ox,y=to[1]-CT.oy;if(!cz)W.solid[W.I(q.x,q.y)]=0;q.sx=q.fx??q.x;q.sy=q.fy??q.y;q.x=x;q.y=y;q.t=0;q.w=3;if(q.hx!==undefined){q.hx=x;q.hy=y}if(!cz)W.solid[W.I(x,y)]=1;
  q.dir=Math.abs(x-q.sx)>Math.abs(y-q.sy)?(x>q.sx?2:1):y>q.sy?0:3;if(!calm)emote(emo,x+.5,heightAt(x+.5,y+.5)+1.5,y+.5,'star',[1,.85,.3],{size:.3});if(!calm&&Math.random()<.35)toast(r1(BZ_SAY.people),1700);
}
/* the nearest bit of pavement that is free, in global tiles */
function bzKerb(gx,gz,room_=1){const x0=Math.floor(gx),y0=Math.floor(gz);for(let r=1;r<10;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const x=x0+i-CT.ox,y=y0+j-CT.oy;if(!W.inb(x,y)||W.ground[W.I(x,y)]===G.PATH||!W.ground[W.I(x,y)]||solidAt(x,y)||ctD(x,y)||x===S.x&&y===S.y||npcAt(x,y))continue;if(room_>1&&(solidAt(x+1,y)||solidAt(x-1,y)||solidAt(x,y+1)||solidAt(x,y-1)))continue;return[x0+i,y0+j]}return null}
/* you came out of a cab, a door or a save into the space where a bus is. That is settled in favour of the pavement */
function bzOver(R){
  if(BZ.on||CT.up||WV.on||!isFree()||P.t<1)return;const gx=P.fx+.5+CT.ox,gz=P.fy+.5+CT.oy;for(const b of BZ.b){if(!b.near)continue;const dx=gx-b.x,dz=gz-b.z,s=Math.sin(b.yaw),c=Math.cos(b.yaw);if(Math.abs(dx*s+dz*c)<BZ_M.L+.1&&Math.abs(dx*c-dz*s)<BZ_M.W+.1){const to=bzKerb(gx,gz);if(to){bzStand(to[0]-CT.ox,to[1]-CT.oy);toast(BZ_SAY.back,3600)}return}}
}
function bzStand(x,y){S.x=x;S.y=y;Object.assign(P,{fx:x,fy:y,sx:x,sy:y,t:1,path:[],tap:null});P.trail={x,y,fx:x,fy:y,ox:x,oy:y};after=null;CT.up=CT.wasUp=0;W.nb=null}
/* cars: ours are not in the list while they are being driven, and then they see a bus as they see each other */
{const o=ctTraffic;ctTraffic=function(dt){
  bzOut();o(dt);if(!BZ_NO[CT.c]||BZ.akey[0]===undefined)return;
  /* at the four corners a bus that is about to turn has right of way: the other roads wait at the line, and whoever is in the middle clears off */
  const R=bzR_;for(let j=0;j<4;j++){const cx=(j===1||j===2?R.xe-1:R.xw+1)-CT.ox,cz=(j<2?R.zs-1:R.zn+1)-CT.oy;let B_=null;
    for(const b of BZ.b)if(b.near&&b.k<0){const dx=cx+CT.ox-b.x,dz=cz+CT.oy-b.z,d=Math.hypot(dx,dz);if(d<7||d<19&&dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw)>0){B_=b;break}}
    if(B_)for(const q of ctCars){const dx=q.x-cx,dz=q.z-cz;if(Math.abs(dx)<4.6&&Math.abs(dz)<4.6){q.bzGo=BZ.t+1;q.max=Math.max(q.max,14);continue}
      if(Math.abs(q.v?dx:dz)>3)continue;const p=-(q.v?dz:dx)*q.s-4.6-1.9;if(p<-1||p>2+q.sp*q.sp/36||Math.abs(Math.sin(B_.yaw)-(q.v?0:q.s))+Math.abs(Math.cos(B_.yaw)-(q.v?q.s:0))<.3&&Math.abs(q.v?q.x+CT.ox-B_.x:q.z+CT.oy-B_.z)<1)continue;q.sp=Math.max(0,q.sp-dt*32)}}
  for(let i=ctCars.length-1;i>=0;i--){const q=ctCars[i];for(const b of BZ.b){if(!b.near)continue;const bx=b.x-CT.ox,bz_=b.z-CT.oy;if(Math.abs(q.x-bx)>22||Math.abs(q.z-bz_)>22)continue;
      const same=Math.abs(Math.sin(b.yaw)-(q.v?0:q.s))+Math.abs(Math.cos(b.yaw)-(q.v?q.s:0))<.3;let far=1,hit=0;
      for(const e of[-2.7,-.9,.9,2.7]){const x=bx+Math.sin(b.yaw)*e,z=bz_+Math.cos(b.yaw)*e,a=q.v?(z-q.z)*q.s:(x-q.x)*q.s,l=q.v?Math.abs(x-q.x):Math.abs(z-q.z);if(l<1.75&&a>0&&a<(q.k==='bus'?2.8:1.8)+1.6+q.sp*.42){hit=1;if(!(q.bzGo>BZ.t))q.sp=Math.max(0,q.sp-dt*30)}if(Math.abs(a)<2.6&&l<1.5)far=0}
      if(hit)q.bzPush=0;
      if(!far&&Math.hypot(q.x-P.fx,q.z-P.fy)>40){ctCars.splice(i,1);break}
      /* whoever is in front of a bus finds out how fast they can go */
      if(same&&(q.v?Math.abs(q.x-bx):Math.abs(q.z-bz_))<1)q.max=Math.max(q.max,16)}}
  /* a knot of cars in front of a late bus undoes itself, though never through a person */
  for(const q of ctCars)if(q.bzPush>BZ.t&&q.sp<5){const clear=(x,z)=>{const a=q.v?(z-q.z)*q.s:(x-q.x)*q.s,l=q.v?Math.abs(x-q.x):Math.abs(z-q.z);return l>1.2||a<0||a>5};if(clear(P.fx+.5,P.fy+.5)&&(!P.trail||clear(P.trail.fx+.5,P.trail.fy+.5))&&nearBy().npcs.every(n=>clear(n.x+.5,n.y+.5)))q.sp=Math.min(5,q.sp+dt*30)}
  for(const b of BZ.b)if(b.near)for(const f of[0,1]){const p=BZ_PX[b.i*2+f],e=f?1.6:-1.6;p.v=Math.abs(Math.cos(b.yaw))>.7;p.s=(p.v?Math.cos(b.yaw):Math.sin(b.yaw))>0?1:-1;p.x=b.x+Math.sin(b.yaw)*e-CT.ox;p.z=b.z+Math.cos(b.yaw)*e-CT.oy;ctCars.push(p)}}}
/* the red ones never went anywhere. They are vans now */
CT_CAR[3]='van';

/* ---------- drawing ---------- */
const bzGlass=new THREE.MeshBasicMaterial({color:0x9ccbe4,transparent:true,opacity:.17,depthWrite:false,side:THREE.DoubleSide}),bzPane=bzGlass.clone(),bzDay=new THREE.Color(0x9ccbe4),bzLamp=new THREE.Color(0xffc060),bzShade=new THREE.Vector3();
const bzStops_=[];
function bzCity(R){
  bzHide();if(BZ.A){BZ.A.tx.dispose();BZ.A.mat.dispose();for(const b of BZ.b)if(b.g){b.g.userData.paint.geometry.dispose();worldScene.remove(b.g);b.g=null}for(const g of BZ.blind)g.dispose()}
  for(const g of bzStops_.splice(0)){worldScene.remove(g);g.userData.own.forEach(q=>q.dispose())}
  const A=BZ.A=bzSheet(R);BZ.akey=R.key;BZ.blind=R.stops.map((s,k)=>bzBlindGeo(A.at,k));for(const b of BZ.b){b.lag=0;b.r=1}BZ.clk=S.clock||0;
}
function bzHide(){BZ.shown=0;bzOut();for(const b of BZ.b){b.near=0;if(b.g)b.g.visible=false}for(const g of bzStops_)g.visible=false}
const bzLooks=(k,l)=>LOOKS[k]||(LOOKS[k]=MT_LOOK({shirt:'#5a2450',...l}));BZ_BUS.forEach((b,i)=>bzLooks('bzd'+i,b.look));BZ_FOLK.forEach((f,i)=>bzLooks('bzp'+i,f[1]));
const bzRiders=i=>[i*2,i*2+1,(i*2+5)%10];
function bzSit(m,t){const R=m.userData.rig;if(m.userData.tick)m.userData.tick(t,0,true);if(!R)return;for(const l of[...R.legA,...R.legB]){l.rotation.x=-1.42;l.rotation.z=0;for(const c of l.children)if(c.children.length||c.position.y<-.05){c.rotation.x=1.3;break}}for(const a of[R.armR,R.armL])if(a)a.rotation.x=-.55}
/* [x, floor, z] of the seats that somebody is in: one downstairs, two up */
const BZ_SEAT=[[-.55,.36,-.86],[.55,1.9,-.7],[-.55,1.9,1.06]];
function bzBuild(b){
  const g=new THREE.Group(),tip=new THREE.Group(),add=(q,m,p=tip)=>{const e=new THREE.Mesh(q,m);p.add(e);return e},M=BZ_M;g.rotation.order='YXZ';g.add(tip);const body=add(bzShell(),worldMat),glass=add(bzPanes(),bzPane);glass.renderOrder=3;
  const cast=add(body.geometry,castMat);cast.onBeforeRender=castTick;cast.renderOrder=.5;const sh=shadowMesh(1);sh.scale.set(2.5,1,8.2);g.add(sh);
  const wheels=[];for(const z of[M.F,M.B])for(const s of[1,-1]){const h=new THREE.Group();h.position.set(s*(M.W-.13),M.WR,z);const e=add(bzWheel(),worldMat,h);g.add(h);wheels.push([h,e])}
  const doors=[];for(const s of[1,-1]){const h=new THREE.Group();h.position.set(-M.W+.01,0,s>0?M.D0:M.D1);h.scale.z=s;add(bzLeaf(),worldMat,h);tip.add(h);doors.push([h,s])}
  const beam=add(bzBeam(),glowMat);beam.renderOrder=4;const A=BZ.A;g.userData={tip,body,glass,cast,wheels,doors,beam,paint:add(bzPaintGeo(A.at,b.i),A.mat),blind:add(BZ.blind[0],A.mat),folk:[]};return g;
}
function bzDraw(R,dt){
  BZ.shown=1;const nt=nightness();bzPane.color.copy(bzDay).lerp(bzLamp,nt);bzPane.opacity=BZ.on&&BZ.view?.05:.17+.2*nt;const now=performance.now()/1000;let made=0;
  for(const b of BZ.b){if(!b.near){if(b.g)b.g.visible=false;continue}
    const x=b.x-CT.ox,z=b.z-CT.oy;if(x<4||z<4||x>WW-4||z>WH-4){if(b.g)b.g.visible=false;continue}if(!b.g){if(made)continue;made=1;b.g=bzBuild(b)}const g=b.g,u=g.userData;if(g.parent!==worldScene)worldScene.add(g);g.visible=true;
    const sx=Math.sin(b.yaw),cz=Math.cos(b.yaw),f=heightAt(x+sx*BZ_M.F,z+cz*BZ_M.F),r=heightAt(x+sx*BZ_M.B,z+cz*BZ_M.B),k=-BZ_M.B/(BZ_M.F-BZ_M.B);b.y=r+(f-r)*k+.02;b.pit=-Math.atan2(f-r,BZ_M.F-BZ_M.B);
    g.position.set(x,b.y,z);g.rotation.y=b.yaw;g.rotation.x=b.pit;
    /* it leans out of a bend, and it kneels at a stop, the way old buses and old dogs do */
    const v=dt>0?b.ds/dt:0,acc=clamp((v-(b.pv||0))/Math.max(dt,.004),-9,9);b.pv=v;b.roll+=((b.steer*Math.min(1,v/5)*.09-(b.k>=0?b.open*.028:0))-b.roll)*Math.min(1,dt*6);b.nod=(b.nod||0)+(-acc*.0028-(b.nod||0))*Math.min(1,dt*7);u.tip.rotation.z=b.roll;u.tip.rotation.x=isStill.matches?0:b.nod;u.tip.position.y=v>.5&&!isStill.matches?Math.sin(now*17+b.i)*.006:0;
    for(let i=0;i<4;i++){const w=u.wheels[i];w[1].rotation.x=b.spin%6.2832;if(i<2)w[0].rotation.y=b.steer*1.5}for(const[h,s]of u.doors)h.rotation.y=-s*b.open*1.45;
    const n=b.next;if(u.bk!==n){u.bk=n;u.blind.geometry=BZ.blind[n]}u.beam.visible=nt>.25;const mine=BZ.on&&BZ.i===b.i,m=mine?plainMat:worldMat;if(u.body.material!==m){u.body.material=m;for(const w of u.wheels)w[1].material=m;for(const[h]of u.doors)h.children[0].material=m}
    const d=Math.hypot(x-P.fx,z-P.fy);u.cast.visible=d<34;
    /* people: one body a frame, and only when you could see a face */
    if(d<34&&u.folk.length<4&&!made){made=1;const j=u.folk.length,p=j?personModel(LOOKS['bzp'+bzRiders(b.i)[j-1]],j+b.i*7):personModel(LOOKS['bzd'+b.i],3+b.i);bzSit(p,b.i+j);const s=j?BZ_SEAT[j-1]:[.54,.42,2.34];p.scale.multiplyScalar(.87);p.position.set(s[0],s[1]-.11,s[2]);u.tip.add(p);u.folk.push(p)}
    for(const p of u.folk)p.visible=d<34}
  for(const s of R.stops){const x=s.x+.5-CT.ox,z=s.y+.5-CT.oy,near=Math.abs(x-P.fx)<62&&Math.abs(z-P.fy)<62;let g=s.g;if(!near){if(g)g.visible=false;continue}if(!g||!bzStops_.includes(g)){if(made)continue;made=1;g=s.g=bzStopBuild(s,x,z);bzStops_.push(g)}if(g.parent!==worldScene)worldScene.add(g);g.visible=true;g.position.set(x,g.userData.y,z)}
}
function bzStopBuild(s,x,z){
  const g=new THREE.Group(),A=BZ.A,geo=bzStopGeo(A.at,s.i),h0=heightAt(x,z),h1=heightAt(x-s.h[0]*3,z-s.h[1]*3),top=new THREE.Group(),add=(q,m)=>{const e=new THREE.Mesh(q,m);top.add(e);return e};g.userData.y=h0;top.rotation.order='YXZ';top.rotation.y=s.yaw;top.rotation.z=clamp(Math.atan2(h1-h0,3),-.2,.2);
  const b=add(bzShelter(),worldMat),c=add(b.geometry,castProps);c.onBeforeRender=castTick;c.renderOrder=.5;add(geo,A.mat);add(bzShelterPane(),bzGlass).renderOrder=3;g.add(top);
  /* a box painted on the road, lying on whatever slope there is */
  const at=(a,l)=>{const X=-s.h[0]*a-s.r[0]*l,Z=-s.h[1]*a-s.r[1]*l;return[X,heightAt(x+X,z+Z)-h0+.035,Z]},n=[0,1,0],ink=bzPrint(q=>{const B=A.at.road;for(let i=0;i<8;i++){const a=-1+i,u0=B[0]+(B[2]-B[0])*(1-i/8),u1=B[0]+(B[2]-B[0])*(1-(i+1)/8);q.quad(at(a+1,2.2),at(a,2.2),at(a,3.4),at(a+1,3.4),'x',WHITE,{n,uv:[u1,B[1],u0,B[3]]})}}),
    lines=new Geo();lines.exact=1;lines.at(0,0,0);const bar=(a0,a1,l0,l1)=>lines.quad(at(a1,l0),at(a0,l0),at(a0,l1),at(a1,l1),'white',[1,.78,.3],{n});for(let i=-2;i<8;i++){bar(i,i+1,1.68,1.78);bar(i,i+1,3.74,3.84)}for(const a of[-2,7.9])for(let i=0;i<4;i++)bar(a,a+.1,1.68+i*.54,2.22+i*.54);const lg=lines.build();
  g.add(new THREE.Mesh(ink,A.mat),new THREE.Mesh(lg,worldMat));g.userData.own=[geo,ink,lg];return g;
}

/* ---------- the pavement: four solid tiles for each stop, one person who has been waiting, and a mark on the map ---------- */
{const o=ctFill;ctFill=function(){
  o();const c=CT.c;if(!BZ_NO[c])return;const R=bzRoute(c),N=CT.CW.npcs;
  for(const s of R.stops){for(const[x,y]of s.tiles){const X=x-CT.ox,Y=y-CT.oy;if(X<2||Y<2||X>=WW-2||Y>=WH-2)continue;const n=N.findIndex(q=>q.x===X&&q.y===Y&&!q.up);if(n>=0)N.splice(n,1);CTB.s[Y*WW+X]=1}
    if(s.i%2===0||s.i===1){const X=s.wait[0]-CT.ox,Y=s.wait[1]-CT.oy;if(X>2&&Y>2&&X<WW-2&&Y<WH-2&&!CTB.s[Y*WW+X]&&!(S.x===X&&S.y===Y)){const w=BZ_WAIT[(s.i+hashStr(R.key))%BZ_WAIT.length],r=s.r;N.push({id:'bzw'+c+s.i,x:X,y:Y,hx:X,hy:Y,dir:r[0]<0?2:r[0]>0?1:r[1]<0?0:3,n:w[0],lines:w[1],more:[w[2]],look:'ct'+(s.i*7+hashStr(R.key)%9),still:1,town:c});CTB.s[Y*WW+X]=1}}}
  CT.CW.nb=null}}
{const o=ctMapDraw;ctMapDraw=function(){o();if(!BZ_NO[CT.c])return;const x=ctMini.getContext('2d');for(const s of bzRoute(CT.c).stops){const a=(s.kx-CT.ox+.5)*MK,b=(s.ky-CT.oy+.5)*MK;if(a<4||b<4||a>WW*MK-4||b>WH*MK-4)continue;x.fillStyle='#17102c';x.fillRect(a-5,b-5,10,10);x.fillStyle='#ffc23a';x.fillRect(a-4,b-4,8,8);x.fillStyle='#4d1a46';x.fillRect(a-2,b-3,4,6)}}}

/* ---------- noises ---------- */
let bzHiss_=null;
function bzNoise(k){
  if(k==='bell')return snd('ding');if(!AC||AC.state!=='running'||S.mute)return;try{const t=AC.currentTime,g=AC.createGain();g.connect(aOut());
    if(k==='hiss'){if(!bzHiss_||bzHiss_.sampleRate!==AC.sampleRate){bzHiss_=AC.createBuffer(1,AC.sampleRate*.5|0,AC.sampleRate);const d=bzHiss_.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=bzHiss_;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(5200,t);f.frequency.exponentialRampToValueAtTime(1500,t+.42);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.45);s.connect(f).connect(g);s.start(t)}
    else{/* two notes, slightly disappointed */g.gain.value=.05;for(const[f,a,l]of[[294,0,.2],[370,0,.2],[262,.24,.34],[330,.24,.34]]){const o=AC.createOscillator(),e=AC.createGain();o.type='square';o.frequency.setValueAtTime(f,t+a);o.frequency.linearRampToValueAtTime(f*.985,t+a+l);e.gain.setValueAtTime(1,t+a);e.gain.setValueAtTime(1,t+a+l-.05);e.gain.linearRampToValueAtTime(0,t+a+l);o.connect(e).connect(g);o.start(t+a);o.stop(t+a+l+.02)}}}catch(e){}
}

/* ---------- at the stop ---------- */
const bzMe=b=>{const dx=P.fx+.5+CT.ox-b.x,dz=P.fy+.5+CT.oy-b.z,s=Math.sin(b.yaw),c=Math.cos(b.yaw);return[dx*c-dz*s,dx*s+dz*c]};
const bzHere=()=>CT.on&&!room&&!WV.on&&!CT.up&&!!BZ_NO[CT.c]&&BZ.akey!=='';
/* the bus with its doors open that you are standing next to */
function bzDoor(){if(!bzHere()||BZ.on)return null;for(const b of BZ.b)if(b.near&&b.k>=0&&b.w<BZ_DW-.5){const[x,z]=bzMe(b);if(x<-.5&&x>-3.1&&Math.abs(z)<4.1)return b}return null}
/* the stop that you are close enough to read */
function bzPost(){if(!bzHere()||BZ.on)return null;const x=S.x+CT.ox,y=S.y+CT.oy;for(const s of bzRoute(CT.c).stops)if(Math.abs(s.x-x)+Math.abs(s.y-y)<9)for(const[a,b]of s.tiles)if(Math.abs(a-x)+Math.abs(b-y)===1||a===s.x&&b===s.y&&Math.max(Math.abs(a-x),Math.abs(b-y))<=1)return s;return null}
{const o=interact;interact=function(){
  if(BZ.on)return isFree()?bzMenu():undefined;
  if(isFree()&&P.t>=1&&bzHere()){const f=npcAt(S.x+DIRS[S.dir][0],S.y+DIRS[S.dir][1]);if(!f){const b=bzDoor();if(b)return bzBoard(b);const s=bzPost();if(s&&!DIRS.some(([a,c])=>npcAt(S.x+a,S.y+c)&&!s.tiles.some(([x,y])=>x===S.x+DIRS[S.dir][0]+CT.ox&&y===S.y+DIRS[S.dir][1]+CT.oy)))return bzTable(s.i)}}
  return o()}}
{const o=actButton;actButton=function(){o();const A=$('act');let t=null;if(BZ.on)t='';else if(isFree()&&P.t>=1&&bzHere()&&!npcAt(S.x+DIRS[S.dir][0],S.y+DIRS[S.dir][1])){if(bzDoor())t='Get on';else if(A.hidden&&bzPost())t='Timetable'}
  if(t===null)return;if(A.hidden===!!t)A.hidden=!t;if(t&&A.textContent!==t)A.textContent=t}}
async function bzBoard(b){
  const R=bzRoute(CT.c),B_=BZ_BUS[b.i],L=LOOKS['bzd'+b.i],q=bzS(),at=b.k;BZ.hold=S.clock||0;P.path=[];keys.clear();hold=null;   /* the driver waits: the clock stands still while you look for change */
  try{
    const pass=S.got.mtPass||S.got.ctPass,poor=!pass&&S.coins<BZ_FARE;let k;
    if(poor){k=await say(B_.who,BZ_SAY.poor,L,['Sing for it','Do the windscreen','I will walk']);mode='world';if(k!==0&&k!==1)return;await say('',[r1(k?BZ_SAY.wipe:BZ_SAY.sing)]);mode='world'}
    else{k=await say(B_.who,[q.n?r1(B_.hi):B_.hi[0],pass?`Route ${R.no}. This is ${R.stops[at].n}. Let us see your pass.`:`Route ${R.no}, all round the middle. ${BZ_FARE} coins, and you may stay on until you are bored.`],L,[pass?'Show your season ticket':`Get on, ${BZ_FARE} coins`,'Not this one']);mode='world';if(k!==0)return;if(!pass&&!pay(BZ_FARE))return;toast(r1(pass?BZ_SAY.free:BZ_SAY.paid),3400)}
    if(!CT.on||room||S.party===undefined)return;bzOn(b.i,-1);q.n++;q.lp=0;save();
  }finally{BZ.hold=null}
  if(BZ.on)bzMenu(1);
}

/* ---------- aboard ---------- */
const bzS=()=>S.bz&&typeof S.bz==='object'?S.bz:(S.bz={n:0,on:0,i:0,c:'',to:-1,lp:0});
function bzOn(i,to){
  const q=bzS(),R=bzRoute(CT.c),b=BZ.b[i];Object.assign(BZ,{on:1,i,wantOff:to,tile:-1,lk:b.k,talk:6,cp:0,fresh:1});Object.assign(q,{on:1,i,c:CT.c,to});riding=false;sneaking=sneakTog=false;P.path=[];after=null;keys.clear();keymap={};hold=null;
  bzState(R,i,bzNow()-b.lag,b);bzPlace(R,b);VW.to=b.yaw+PI-.62;VW.pitch=clamp(VW.pitch,.2,.5);BZ.yaw=b.yaw;if(!BZ.snd)BZ.snd=rlSound();bzHud(1);bzCarry(b);hud();
}
/* the rest of the game believes that you are standing where the bus is */
function bzCarry(b){const lx=b.x-CT.ox,lz=b.z-CT.oy;P.fx=lx-.5;P.fy=lz-.5;P.t=1;P.path=[];P.tap=null;S.x=Math.floor(lx);S.y=Math.floor(lz);P.sx=S.x;P.sy=S.y;S.dir=Math.abs(Math.sin(b.yaw))>.7?Math.sin(b.yaw)>0?2:1:Math.cos(b.yaw)>0?0:3;const T=P.trail||(P.trail={});T.x=T.ox=S.x;T.y=T.oy=S.y;T.fx=P.fx+.01;T.fy=P.fy;BZ.gx=S.x+CT.ox;BZ.gy=S.y+CT.oy}
function bzRide(R,dt,jump){
  const b=BZ.b[BZ.i],q=bzS();
  /* moved by something else: a cab, a train, a story */
  if(q.c!==CT.c||!BZ.fresh&&(Math.abs(S.x+CT.ox-BZ.gx)>3||Math.abs(S.y+CT.oy-BZ.gy)>3))return bzEnd(1);BZ.fresh=0;
  bzCarry(b);const tl=BZ.gy*1e5+BZ.gx;if(tl!==BZ.tile){BZ.tile=tl;BZ.nt=(BZ.nt||0)+1;CT.up=CT.wasUp=0;if(ctSlide())bzCarry(b);ctSeen();if(BZ.nt%10===0)hud();if(BZ.nt%200===0)save()}
  VW.to+=turnTo(BZ.yaw,b.yaw);if(BZ.view)VW.yaw+=turnTo(BZ.yaw,b.yaw);BZ.yaw=b.yaw;if(BZ.snd)BZ.snd.set(dt>0?b.ds/dt*.9:0,b.r>.9&&b.k<0&&b.v>2?.25:0);
  if(b.k!==BZ.lk){BZ.lk=b.k;if(b.k<0){if(!jump)toast(`Next stop: ${R.stops[b.next].n}.${Math.random()<.4?' '+r1(BZ_SAY.small):''}`,3600)}else{q.lp++;bzNoise('bell');if(BZ.wantOff!==b.k)toast(`This is ${R.stops[b.k].n}.${q.lp===8?' '+BZ_SAY.round[1]:q.lp%8===0?' '+BZ_SAY.round[0]:''}`,3400)}}
  if(b.k>=0&&BZ.wantOff===b.k&&b.open>.75&&isFree()){bzEnd(0,b.k);return}
  if(isFree()&&b.k<0&&(BZ.talk-=dt)<0){BZ.talk=13+Math.random()*9;toast(bzRemark(b.i),4200)}
  bzHudTick(R,b);
}
function bzRemark(i){const c=S.party[0];if(c&&Math.random()<.34)return'"'+r1(BZ_MON).replaceAll('{m}',()=>nameOf(c))+'"';const f=BZ_FOLK[r1(bzRiders(i))];return`${f[0]}: "${r1(f[2])}"`}
/* get off. quiet: you are already somewhere else */
function bzEnd(quiet,k){
  const q=bzS(),b=BZ.b[BZ.i];BZ.on=0;BZ.wantOff=-1;q.on=0;q.to=-1;if(BZ.snd){BZ.snd.stop();BZ.snd=null}bzHud(0);VW.to=Math.round(VW.to/(PI/2))*(PI/2);if(quiet)return;
  const s=bzRoute(CT.c).stops[k],x=s.kx-CT.ox,y=s.ky-CT.oy;let to=null;for(let r=0;r<6&&!to;r++)for(let j=-r;j<=r&&!to;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r){const X=x+i,Y=y+j;if(W.inb(X,Y)&&W.ground[W.I(X,Y)]!==G.PATH&&!solidAt(X,Y)){to=[X,Y];break}}
  to=to||[x,y];bzStand(...to);S.dir=s.r[0]<0?1:s.r[0]>0?2:s.r[1]<0?3:0;keys.clear();keymap={};ctSeen();hud();save();toast(`${s.n}. ${r1(BZ_SAY.off)}`,4200);b.hk=BZ.t+2;
}
const bzAsk=k=>{const q=bzS();BZ.wantOff=q.to=k};
/* the bell: the next place where the doors open is yours */
function bzBell(){const R=bzRoute(CT.c),b=BZ.b[BZ.i],k=b.k>=0&&b.w<BZ_DW-.7?b.k:b.k>=0?(b.k+1)%R.stops.length:b.next;if(BZ.wantOff===k){bzNoise('bell');toast(BZ_SAY.again,2600);return}bzAsk(k);bzNoise('bell');setTimeout(()=>BZ.on&&bzNoise('bell'),190);if(b.k!==k)toast(`${r1(BZ_SAY.bell)} Off at ${R.stops[k].n}.`,3600)}
/* shut your eyes, and it is your stop. The clock moves on by exactly as long as the ride would have taken */
function bzSkip(k){
  const R=bzRoute(CT.c),b=BZ.b[BZ.i];bzAsk(k);if(b.k===k&&b.w<BZ_DW-.7)return;wipe(()=>{if(!BZ.on)return;S.clock+=bzUntil(R,b.i,k,bzNow())+.25;for(const q of BZ.b){q.lag=0;q.r=1}BZ.clk=S.clock;bzState(R,b.i,bzNow(),b);bzPlace(R,b);BZ.lk=b.k;bzS().lp++;bzCarry(b);for(let i=0;i<4&&ctSlide();i++);bzCarry(b);BZ.fresh=1;streamChunks(40);camY=heightAt(P.fx+.5,P.fy+.5);BZ.yaw=b.yaw;VW.to=VW.yaw=b.yaw+PI-.62;hud();toast(`You shut your eyes for a moment. ${bzHM(bzMins(bzNow()))}, ${R.stops[k].n}.`,3600)})
}
/* get on again after a reload */
function bzResume(){const q=S.bz;if(!q||!q.on)return;if(!CT.on||q.c!==CT.c){q.on=0;return}const b=BZ.b[q.i],R=bzRoute(CT.c);bzCity(R);b.lag=0;bzOn(q.i,q.to);for(let i=0;i<4&&ctSlide();i++);bzCarry(b);BZ.fresh=1;camY=heightAt(P.fx+.5,P.fy+.5);VW.yaw=VW.to;streamChunks(40)}
{const o=bootWorld;bootWorld=w=>{if(BZ.on){BZ.on=0;bzHud(0);if(BZ.snd){BZ.snd.stop();BZ.snd=null}}BZ.hold=null;const r=o(w);bzResume();return r}}
{const o=toTitle;toTitle=(...a)=>{BZ.on=0;BZ.hold=null;bzHud(0);if(BZ.snd){BZ.snd.stop();BZ.snd=null}bzHide();return o(...a)}}
{const o=cleanSave;cleanSave=raw=>{const d=o(raw),q=d.bz;if(q!==undefined){const z=q&&typeof q==='object'?q:{},c=typeof z.c==='string'&&BZ_NO[z.c]?z.c:'';d.bz={n:gdInt(z.n,0,1e6,0),on:z.on&&c?1:0,i:gdInt(z.i,0,BZ_N-1,0),c,to:gdInt(z.to,-1,7,-1),lp:gdInt(z.lp,0,1e6,0)}}return d}}

/* ---------- the main loop: while you ride, your feet are off the ground ---------- */
{const o=update;update=dt=>{if(!BZ.on)return o(dt);P.path=[];P.t=1;if(isFree())stroll(nearBy().npcs,dt)}}
{const o=drawWorld;drawWorld=(now,dt)=>{if(!snapM)bzTick(dt);if(BZ.on)streamChunks(2);o(now,dt)}}
{const o=whGarage;whGarage=function(...a){return BZ.on?bzBell():o(...a)}}{const o=whOn;whOn=function(...a){return BZ.on?bzBell():o(...a)}}
/* you and your monster sit upstairs at the front */
const bzV=new THREE.Vector3(),bzE=new THREE.Euler(0,0,0,'YXZ');
{const o=landFrame;landFrame=(px,pz,y,t,dt)=>{o(px,pz,y,t,dt);if(!BZ.on)return;const b=BZ.b[BZ.i],g=b.g;if(!g)return;g.updateMatrixWorld(true);const m=g.userData.tip.matrixWorld;
  for(const[k,e]of ents){const me=k==='me';if(!me&&!k.startsWith('lead'))continue;bzV.set(me?.55:-.5,me?1.79:1.92,me?1.92:1.8).applyMatrix4(m);if(me&&BZ.view&&!snapM)bzV.y-=60;e.o.position.copy(bzV);e.m.rotation.y=e.yaw=b.yaw;if(me){e.m.scale.multiplyScalar(.87);bzSitNow(e.m)}else{const z=e.m.scale.x,w=.55;if(z>w)e.m.scale.setScalar(w)}}}}
function bzSitNow(m){const R=m.userData.rig;if(!R)return;for(const L of[R.legA,R.legB])for(const l of L){l.rotation.x=-1.42;l.rotation.z=0;for(const c of l.children)if(c.children.length||c.position.y<-.05){c.rotation.x=1.3;break}}}
/* two ways to look: from the street, or through the big window upstairs. Dragging, Q, E, the wheel and the right stick work in both */
{const o=landCam;landCam=(px,pz,y,dt)=>{if(!BZ.on||snapM)return o(px,pz,y,dt);const b=BZ.b[BZ.i];
  if(!BZ.view||!b.g){const d=VW.dist,p=VW.pitch;VW.dist=d*1.28+1.6;o(px,pz,y+.1,dt);VW.dist=d;VW.pitch=p;return}
  VW.still+=dt;VW.yaw+=turnTo(VW.yaw,VW.to)*(1-Math.exp(-dt*(VW.drag?24:5.2)));bzE.set(b.pit,b.yaw,0);bzV.set(.3,2.56,2.3).applyEuler(bzE);const x=b.x-CT.ox+bzV.x,z=b.z-CT.oy+bzV.z,Y=b.y+bzV.y,a=VW.yaw+PI,q=(VW.pitch-.32)*1.1+.04;
  cam3.aspect=lowW/lowH;cam3.fov=62;cam3.near=.08;cam3.far=330;cam3.updateProjectionMatrix();cam3.position.set(x,Y,z);cam3.lookAt(x+Math.sin(a)*Math.cos(q),Y-Math.sin(q),z+Math.cos(a)*Math.cos(q));cam3.updateMatrixWorld()}}
function bzLook(){BZ.view=BZ.view?0:1;const b=BZ.b[BZ.i];VW.to=b.yaw+PI-(BZ.view?0:.62);VW.yaw=VW.to;snd('tap')}
/* the ordinary keys. A controller presses the same ones */
addEventListener('keydown',e=>{if(!BZ.on||e.ctrlKey||e.metaKey||e.altKey||e.target.matches&&e.target.matches('input,textarea')||!isFree())return;const k=e.key.toLowerCase(),f={' ':()=>bzMenu(),enter:()=>bzMenu(),f:()=>bzMenu(),h:()=>bzBell(),x:()=>bzBell(),v:()=>bzLook()}[k];if(!f&&!['c','r','k'].includes(k))return;if(e.target.closest&&e.target.closest('button')&&(k===' '||k==='enter'))return;e.preventDefault();e.stopImmediatePropagation();if(f&&!e.repeat)f()},true);

/* ---------- on the screen ---------- */
document.head.append(el('style',`body.bzon #goal{display:none!important}#bzh{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:6;cursor:pointer;width:min(600px,46vw);color:#ffc23a;background:#0b0a10;border:3px solid #4d1a46;border-radius:8px;box-shadow:0 0 0 2px #ffc23a,0 5px 0 2px #0007;padding:8px 14px 7px;font:700 15px/1.25 "Chakra Petch","Arial Narrow",sans-serif}
#bzh .l1{display:flex;align-items:baseline;gap:10px;font-size:21px}#bzh .l1 i{font-style:normal;background:#ffc23a;color:#2a0d28;border-radius:4px;padding:0 8px}#bzh .l1 b{flex:1;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bzh .l1 em{font-style:normal;font-size:16px}
#bzh .ln{display:flex;justify-content:space-between;position:relative;margin:7px 4px 6px;height:12px}#bzh .ln::before{content:"";position:absolute;left:4px;right:4px;top:5px;height:2px;background:#6b4a1c}#bzh .ln u{position:relative;width:12px;height:12px;border-radius:50%;background:#0b0a10;border:2px solid #8a6326;box-sizing:border-box;text-decoration:none}#bzh .ln u.at{background:#ffc23a;border-color:#ffc23a}#bzh .ln u.to{border-color:#ff5a4a;background:#ff5a4a}
#bzh .st{color:#ff6a58;visibility:hidden}#bzh.stop .st{visibility:visible}#bzh .l2{display:flex;gap:14px;align-items:center;font-size:13px;color:#e8dcc0;white-space:nowrap}#bzh kbd{display:inline-block;min-width:17px;text-align:center;font:700 12px/17px "Chakra Petch",sans-serif;background:#e8dcc0;color:#1a1420;border-radius:3px;padding:0 4px;margin-right:4px}#bzh .st{margin-left:auto;font-weight:800;font-size:15px}
.bzt{width:100%;border-collapse:collapse;margin:6px 0 10px}.bzt td{padding:5px 10px;border-bottom:1px solid #0003;text-align:left}.bzt td:first-child{font-weight:800;font-size:1.25em;width:4.6em}.bzt td:last-child{text-align:right;font-weight:700}.bzt tr.now td{background:#ffc23a55}.bzl{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;margin:8px 0}.bzl>*{display:flex!important;justify-content:space-between;align-items:center;gap:10px;text-align:left}.bzl span{font-weight:700}.bzl small{white-space:nowrap}.bzl div{padding:4px 10px;border-left:4px solid #ffc23a}.bzl div.me{background:#ffc23a55}`));
function bzHud(on){if(BZ.hud){BZ.hud.remove();BZ.hud=null}document.body.classList.toggle('bzon',!!on);if(!on)return;const R=bzRoute(CT.c),q={no:el('i',R.no),n:el('b',''),m:el('em',''),ln:el('div.ln',R.stops.map(()=>el('u'))),s:el('span.st','STOPPING')};BZ.hud=el('div',{id:'bzh',onclick:()=>isFree()&&bzMenu()},el('div.l1',q.no,q.n,q.m),q.ln,el('div.l2',el('span',el('kbd','Space'),'Stops'),el('span',el('kbd','H'),'Ring the bell'),el('span',el('kbd','V'),'Look out'),q.s));BZ.hud.q=q;BZ.hud.last='';document.body.append(BZ.hud)}
function bzHudTick(R,b){const h=BZ.hud;if(!h)return;const free=isFree();if(h.hidden===free)h.hidden=!free;const at=b.k>=0,n=at?b.k:b.next,m=at?-1:Math.max(1,Math.round(bzMins(bzUntil(R,b.i,n,bzNow()-b.lag)))),late=Math.round(bzMins(b.lag)),key=n+'|'+m+'|'+BZ.wantOff+'|'+(late>1?late:0);if(h.last===key)return;h.last=key;const q=h.q;q.n.textContent=(at?'This is ':'Next: ')+R.stops[n].n;q.m.textContent=(at?'doors open':m+' min')+(late>1?`, ${late} late`:'');[...q.ln.children].forEach((u,i)=>u.className=i===BZ.wantOff?'to':i===n?'at':'');h.classList.toggle('stop',BZ.wantOff>=0)}
/* the bar over a panel and the line under it */
{const o=SKM.fam;SKM.fam=function(...a){const n=BZ.fam;BZ.fam=0;return n?['map',n[0],null,n[1]]:o.apply(this,a)}}
/* the panel on board: every stop is a button */
function bzMenu(first){
  if(!BZ.on)return;const R=bzRoute(CT.c),b=BZ.b[BZ.i],c=S.party[0];
  const mins=k=>b.k===k&&b.w<BZ_DW-.7?'here':bzWait(bzMins(bzUntil(R,b.i,k,bzNow()-b.lag)))+'';
  BZ.fam=['On the bus','Pick a stop and somebody else does the driving.'];openPanel(`Route ${R.no}: ${BZ_BUS[b.i].n}`,'#4d1a46',()=>[el('p',first?'Where are you off to? Pick a stop, or press Esc and just look out of the window.':BZ.wantOff>=0?`You get off at ${R.stops[BZ.wantOff].n}.`:'You have not picked a stop. You can go round for as long as you like.'),
    el('div.bzl',R.stops.map((s,k)=>el('button'+(k===BZ.wantOff?'.sun':''),{onclick:()=>{const here=b.k===k&&b.w<BZ_DW-.7;closePanel();bzAsk(k);bzNoise('bell');if(!here)toast(first&&k===b.k?BZ_SAY.same:`${s.n}. You will be told.`,2800)}},el('span',s.n),el('small',mins(k))))),
    el('div.row',BZ.wantOff>=0&&BZ.wantOff!==b.k?el('button.sun',{onclick:()=>{const k=BZ.wantOff;closePanel();bzSkip(k)}},'Shut your eyes until your stop'):null,el('button',{onclick:()=>{closePanel();bzBell()}},'Ring the bell'),el('button',{onclick:()=>{closePanel();bzLook()}},BZ.view?'Look from the street':'Look out of the window'),el('button',{onclick:()=>{closePanel();bzChat(b.i)}},'Talk to somebody'),BZ.wantOff>=0?el('button',{onclick:()=>{bzAsk(-1);closePanel();toast('You stay on. The seat is pleased.')}},'Stay on'):null),
    el('p.tiny',`${R.why} ${BZ_SAY.small[(bzNow()/30|0)%BZ_SAY.small.length]}`)]);
}
async function bzChat(i){const n=BZ.talked=(BZ.talked||0)+1,f=bzRiders(i)[n%3],q=BZ_FOLK[f],c=S.party[0];await say(q[0],[q[2][(n/3|0)%2],...(c&&n%2?[r1(BZ_MON).replaceAll('{m}',()=>nameOf(c))]:[])],LOOKS['bzp'+f]);mode='world'}
/* the panel on the post. It goes on ticking while you read */
function bzTable(k){
  const R=bzRoute(CT.c),s=R.stops[k],K=R.stops.length,box=el('div'),lead=el('p');let last='';
  const fill=()=>{const t=bzNow(),L=bzNext(R,k,t,3),key=Math.floor(bzMins(t))+'|'+BZ.b.map(b=>Math.round(bzMins(b.lag))).join();if(key===last)return;last=key;
    lead.replaceChildren(el('b',`It is ${bzHM(bzMins(t))}.`),` Buses leave here at ${String(Math.round(bzMins(R.D[k]))%60).padStart(2,'0')} minutes past every hour, day and night. ${S.got.mtPass||S.got.ctPass?'Your season ticket covers it.':BZ_FARE+' coins, as far as you like.'}`);
    box.replaceChildren(el('table.bzt',el('tbody',L.map(([m,i],j)=>{const b=BZ.b[i],late=Math.round(bzMins(b.lag)),here=b.k===k,w=m+late-bzMins(t);return el('tr'+(j?'':'.now'),el('td',bzHM(m)),el('td',BZ_BUS[i].n+(late>1?`, running ${late} minutes late`:', on time')),el('td',here&&!j?`At the stop. Leaves in ${bzWait(w)}`:`In ${bzWait(w)}`))}))),
      el('div.bzl',R.stops.map((q,j)=>{const n=(k+j)%K,z=R.stops[n],m=L[0][0]+(j?bzMins((((R.A[n]-R.D[k])%BZ_T)+BZ_T)%BZ_T):0);return el('div'+(j?'':'.me'),el('span',z.n),el('small',j?bzHM(m):'You are here'))})))};
  fill();clearInterval(BZ.tm);BZ.tm=setInterval(()=>{if($('sheet').hidden||!box.isConnected)return clearInterval(BZ.tm);if(CT.on)fill()},250);
  BZ.fam=['Bus stop','Stand here long enough and a bus will happen.'];openPanel(`${R.no}: ${s.n}`,'#4d1a46',()=>[lead,box,el('div.row',el('button.sun',{onclick:()=>{closePanel();bzBench(k)}},'Sit down until it comes'),el('button',{onclick:()=>closePanel()},'Walk away')),el('p.tiny',`${R.why} ${BZ_SAY.small[k%BZ_SAY.small.length]} The times on the right are for the next bus.`)],()=>clearInterval(BZ.tm));
}
/* the bench: time goes by until the next bus pulls in */
function bzBench(k){
  const R=bzRoute(CT.c),t=bzNow();let best=1e9;for(const b of BZ.b){if(b.k===k&&b.w<BZ_DW-1.6){toast('It is standing right there. The doors are open and everything.',2800);return}best=Math.min(best,bzUntil(R,b.i,k,t))}
  wipe(()=>{S.clock+=Math.max(0,best-1.4);hud();save();toast(`You sit. ${r1(['The bench is colder than it looks.','A pigeon sits down next to you and checks the time.','You read the poster four times. It does not improve.'])} It is ${bzHM(bzMins(bzNow()))}.`,3600)})
}
