/* The city is not flat. Heights, and everything that stands above the street: foot decks over the crossings with stairs that you can climb,
   a raised road, a raised railway, and the signs. megacity.js asks this file for the shape of the ground and for what goes on top of it. */

/* ---------- how high the ground is ---------- */
const ctVN=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(i,j)=>h2(X+i,Y+j,s);return(q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v};
let ctSalt={};const ctS_=c=>ctSalt[c]??(ctSalt[c]=hashStr('hill'+c)%997);
/* big slow hills that grow toward the edge of the city, a shorter roll on top of them, and the sea at the end */
function ctZ(c,gx,gy){const s=ctS_(c),d=Math.hypot(gx-CTG,gy-CTG)/CTN,e=Math.min(gx,gy,CTN-gx,CTN-gy),k=clamp((e-200)/420,0,1),far_=smooth(.05,.36,d);return CTH+k*(ctVN(gx/430,gy/430,s)*(13+34*far_)+ctVN(gx/150,gy/150,s+3)*(17+7*far_)+ctVN(gx/70,gy/70,s+7)*7)}
/* one superblock's corners, with level ground cut into the hill where a square or a canal needs it */
function ctShape(c,sx,sy,flat){
  const Z=new Float32Array((CSB+1)*(CSB+1)),X0=sx*CSB,Y0=sy*CSB;const st=4,N=CSB/st,co=new Float32Array((N+1)*(N+1));for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)co[j*(N+1)+i]=ctZ(c,X0+i*st,Y0+j*st);
  for(let y=0;y<=CSB;y++)for(let x=0;x<=CSB;x++){const i=Math.min(N-1,x>>2),j=Math.min(N-1,y>>2),u=(x-i*4)/4,v=(y-j*4)/4,k=j*(N+1)+i;Z[y*(CSB+1)+x]=(co[k]*(1-u)+co[k+1]*u)*(1-v)+(co[k+N+1]*(1-u)+co[k+N+2]*u)*v}
  let wz=0;for(const f of flat){const zc=f.z??Z[(f.cy)*(CSB+1)+f.cx];wz=f.wet?zc:wz;for(let y=0;y<=CSB;y++)for(let x=0;x<=CSB;x++){const d=Math.hypot(Math.max(f.x0-x,0,x-f.x1),Math.max(f.y0-y,0,y-f.y1));if(d>=f.r)continue;const w=smooth(1,0,d/f.r),i=y*(CSB+1)+x;Z[i]+=(zc-Z[i])*w}}
  return{Z,wz};
}

/* ---------- what stands over the crossings ---------- */
const CT_DH=5.3,ctSky_=new Map();
/* a crossing is the point where two avenues meet: 1 if it has a deck round it */
function ctSky(c,ix,iy){
  const k=c+ix+','+iy;if(ctSky_.has(k))return ctSky_.get(k);let v=0;if(ix>3&&iy>3&&ix<CTS-3&&iy<CTS-3){const t=ctKindAt(c,ix,iy,ctDistrict(c,Math.floor(ix/CTD),Math.floor(iy/CTD))).type,m=Math.max(Math.abs(ix-70),Math.abs(iy-70))<9,p={downtown:.62,neon:.6,estate:.4,works:.22,docks:.2,canals:.22}[t]||.1;v=ctH(c,'sky',ix,iy)<p+(m?.18:0)?1:0}if(ctSky_.size>9000)ctSky_.clear();ctSky_.set(k,v);return v}
const ctDeckZ=(c,ix,iy)=>ctZ(c,ix*CSB+4,iy*CSB+4)+CT_DH;
/* a deck that carries on down the avenue to the next crossing */
const ctLong=(c,ix,iy)=>ctSky(c,ix,iy)&&ctSky(c,ix,iy+1)&&ctH(c,'long',ix,iy)<.75?1:0;
const ctHigh=(ix)=>ix%7===3&&ix>4&&ix<CTS-4,ctRail=(iy)=>iy%9===5&&iy>4&&iy<CTS-4;
/* where buildings may not stand, in this block's own tiles */
function ctSkyKeep(c,sx,sy){
  const K=[];if(ctSky(c,sx,sy))K.push([8,8,12,12],[11,12,12,21]);if(ctSky(c,sx+1,sy))K.push([91,8,95,12],[82,11,95,13]);if(ctSky(c,sx,sy+1))K.push([8,91,12,95],[12,90,21,93]);if(ctSky(c,sx+1,sy+1))K.push([91,91,95,95],[90,82,93,95]);if(ctLong(c,sx+1,sy))K.push([90,8,95,95]);
  if(ctHigh(sx))K.push([8,8,11,95]);if(ctHigh(sx+1))K.push([92,8,95,95]);if(ctRail(sy))K.push([8,8,95,9]);return K.map(([x0,y0,x1,y1])=>({x0,y0,x1,y1}))}
/* lay the decks: dt 1 deck, 2 stair; dk how high; dd which way is up */
function ctSkyLay(c,sx,sy,q,I){
  const n=CSB*CSB;let any=0;const dt=new Uint8Array(n),dd=new Uint8Array(n),dk=new Float32Array(n),put=(x,y,t,z,d=0)=>{if(x<0||y<0||x>95||y>95)return;const i=I(x,y);dt[i]=t;dk[i]=z;dd[i]=d;any=1;if(t===2){q.s[i]=1;q.o[i]=0;q.t[i]=0}},pil=(x,y)=>{if(x<0||y<0||x>95||y>95)return;q.s[I(x,y)]=1;q.o[I(x,y)]=10},gz=(x,y)=>ctZ(c,sx*CSB+x+.5,sy*CSB+y+.5);
  for(const[ex,ey]of[[0,0],[1,0],[0,1],[1,1]]){const ix=sx+ex,iy=sy+ey;if(!ctSky(c,ix,iy))continue;const ox=ex*CSB,oy=ey*CSB,H=ctDeckZ(c,ix,iy);
    for(let v=-5;v<=12;v++)for(let u=-5;u<=12;u++)if(!(u>=-2&&u<=9&&v>=-2&&v<=9))put(ox+u,oy+v,1,H);
    for(const[u,v]of[[0,-5],[7,-5],[0,12],[7,12],[-5,0],[-5,7],[12,0],[12,7],[-5,-5],[12,-5],[-5,12],[12,12]])pil(ox+u,oy+v);
    const stair=(u0,v0,du,dv,wu,wv,d)=>{const g0=gz(ox+u0+du*8,oy+v0+dv*8);for(let k=0;k<8;k++)for(const w of[0,1])put(ox+u0+du*k+wu*w,oy+v0+dv*k+wv*w,2,H-(k+1)/8.5*(H-g0),d)};
    stair(13,-5,1,0,0,1,1);stair(-6,11,-1,0,0,1,2);stair(11,13,0,1,1,0,3);if(!ctLong(c,ix,iy-1))stair(-5,-6,0,-1,1,0,0);
    if(ctLong(c,ix,iy)){const H2=ctDeckZ(c,ix,iy+1);for(let v=13;v<CSB-5;v++){const z=H+(H2-H)*smooth(0,1,(v-12.5)/(CSB-18));for(let u=-5;u<=-3;u++)put(ox+u,oy+v,1,z);if(v%11===3)pil(ox-4,oy+v)}}
    if(ctLong(c,ix,iy-1)&&oy>0){const H0=ctDeckZ(c,ix,iy-1);for(let v=-CSB+13;v<-5;v++){const w=v+CSB,z=H0+(H-H0)*smooth(0,1,(w-12.5)/(CSB-18));for(let u=-5;u<=-3;u++)put(ox+u,oy+v,1,z)}}}
  /* legs of the raised road and the raised line stand on the kerb */
  if(ctHigh(sx))for(let y=14;y<96;y+=16)for(const x of[1,6])pil(x,y);if(ctRail(sy))for(let x=14;x<96;x+=16)for(const y of[1,6])pil(x,y);
  if(any){q.dt=dt;q.dk=dk;q.dd=dd}
}
/* people and things up there */
function ctSkyFolk(c,sx,sy,q,r,d,id){if(!ctSky(c,sx,sy))return;const spots=[[10,-4],[-4,3],[3,11],[11,5]].map(([x,y])=>[x,y]).filter(([x,y])=>x>=0&&y>=0);for(const[i,p]of spots.entries()){if(r()<.35)continue;const L=ctLines(r,d,c);q.N.push({id:id+'u'+i,x:p[0],y:p[1],dir:r.int(0,3),n:ctFolk(r),lines:[r.pick(['I come up here to look at the roofs. Nobody ever looks up and waves. You could.','Thirty-one steps. I count them. Going down there are thirty.','You can walk to work without once touching the ground. I have not touched it since March.','They put these up so that people would not have to stop for the cars. Now the cars stop to look at us.','If you lean out a little, you can see the dome. My monster will not look at it.'])],more:L.slice(1),look:'ct'+r.int(0,63),town:c,up:1,still:1})}}

/* ---------- walking on two levels ---------- */
CT.up=0;
const ctD=(x,y)=>CT.on&&x>=0&&y>=0&&x<WW&&y<WH?CTB.dt[y*WW+x]:0;
const DUP=[3,2,1,0];   /* the way back */
/* may you take this step? Stairs are only a way up from their foot, and a deck has railings */
function ctStepNo(x,y,d){
  if(!W.inb(x,y))return true;const t=ctD(x,y),here=ctD(S.x,S.y),i=y*WW+x,j=S.y*WW+S.x,foe=(room?[]:nearBy().npcs).some(n=>n.x===x&&n.y===y&&!!n.up===!!CT.up);if(foe)return true;
  if(CT.up){if(t){if(t===2&&here===2)return !(d===CTB.dd[j]||d===3-CTB.dd[j]||CTB.dd[i]===CTB.dd[j]);if(t===2)return d!==3-CTB.dd[i];if(here===2)return d!==CTB.dd[j];return false}
    return !(here===2&&d===3-CTB.dd[j]&&!CTB.s[i])}
  if(t===2){const b=CTB.dd[i],[a,c]=DIRS[3-b];return !(d===b&&ctD(x+a,y+c)!==2)}
  return !!CTB.s[i]||ctCarAt(x,y);
}
/* after the step: which level is that? */
function ctLevel(){if(!CT.on)return CT.up=0;const t=ctD(S.x,S.y);if(t===2)CT.up=1;else if(!t)CT.up=0}
const ctDeckAt=(fx,fz)=>{const x=Math.floor(fx),y=Math.floor(fz),t=ctD(x,y);if(!t)return null;const i=y*WW+x,k=CTB.dk[i];if(t===1)return k;const[a,b]=DIRS[CTB.dd[i]],j=(y+b)*WW+x+a,l=(y-b)*WW+x-a,u=(fx-x-.5)*a+(fz-y-.5)*b,up=CTB.dt[j]?CTB.dk[j]:k,dn=CTB.dt[l]===2?CTB.dk[l]:heightAt(x-a+.5,y-b+.5);return k+(u>0?(up-k)*u:(k-dn)*u)};
/* the player and whoever follows are the only ones who change floors */
function ctY(x,z,k){const g=heightAt(x,z);if(!CT.on||room)return g;if(k===true)return ctDeckAt(x,z)??g;const T=P.trail;if(k==='me'){const q=ctDeckAt(x,z);if(q==null)return g;return CT.up||ctD(Math.floor(x),Math.floor(z))===2?q:g}
  const q=ctDeckAt(x,z);if(q==null)return g;const t=ctD(Math.floor(x),Math.floor(z));return t===2?q:CT.up||CT.wasUp?q:g}

/* ---------- drawing it ---------- */
const CT_RAIL={b:[[.86,.56,.24],[.42,.34,.3]],c:[[.86,.36,.26],[.3,.36,.44]],e:[[.24,.56,.74],[.34,.38,.42]],f:[[.8,.62,.3],[.36,.34,.34]],h:[[.6,.46,.82],[.42,.42,.5]],i:[[.2,.72,.68],[.24,.22,.34]],k:[[.9,.52,.22],[.44,.34,.3]],n:[[.9,.42,.62],[.4,.36,.44]]};
function ctSkyDraw(p,cx,cy){
  const c=CT.c,[A,Bc]=CT_RAIL[c]||CT_RAIL.c,DKC=[.46,.44,.46];p.at(0,0,0);
  for(let y=cy*CS;y<Math.min(WH,(cy+1)*CS);y++)for(let x=cx*CS;x<Math.min(WW,(cx+1)*CS);x++){const i=y*WW+x,t=CTB.dt[i];
    if(CTB.o[i]===10){const g=heightAt(x+.5,y+.5),up=CTB.dt[i]?CTB.dk[i]-.3:ctOver(x,y);p.limb([x+.5,g-1,y+.5],[x+.5,up,y+.5],.24,.22,'metal',Bc,{n:8});p.box(x+.12,g-.3,y+.12,x+.88,g+.36,y+.88,'rock',[.7,.68,.7],{back:1});for(let k=0;k<3;k++)p.limb([x+.5,g+.5+k*.24,y+.5],[x+.5,g+.62+k*.24,y+.5],.25,.25,'white',k%2?[.12,.12,.14]:[.95,.76,.2],{n:8})}
    if(!t)continue;const z=CTB.dk[i];
    if(t===1){p.quad([x,z,y+1],[x+1,z,y+1],[x+1,z,y],[x,z,y],'pave',[.8,.76,.76],{n:[0,1,0]});p.quad([x,z-.34,y],[x+1,z-.34,y],[x+1,z-.34,y+1],[x,z-.34,y+1],'metal',DKC,{n:[0,-1,0]});
      for(const[a,b,P0,P1,n]of[[0,1,[x,y+1],[x+1,y+1],[0,.2,1]],[0,-1,[x+1,y],[x,y],[0,.2,-1]],[1,0,[x+1,y+1],[x+1,y],[1,.2,0]],[-1,0,[x,y],[x,y+1],[-1,.2,0]]]){const o=ctD(x+a,y+b);if(o===1||o===2&&(DIRS[CTB.dd[(y+b)*WW+x+a]][0]===-a&&DIRS[CTB.dd[(y+b)*WW+x+a]][1]===-b))continue;p.quad([P0[0],z-.4,P0[1]],[P1[0],z-.4,P1[1]],[P1[0],z+.16,P1[1]],[P0[0],z+.16,P0[1]],'metal',A,{n});p.quad([P0[0],z+.16,P0[1]],[P1[0],z+.16,P1[1]],[P1[0],z+.72,P1[1]],[P0[0],z+.72,P0[1]],'steel',mulc(A,.62),{n});p.limb([P0[0],z+.8,P0[1]],[P1[0],z+.8,P1[1]],.05,.05,'metal',A,{n:4})}
      if((x+CT.ox)%5===0&&(y+CT.oy)%5===0){p.box(x+.3,z,y+.3,x+.7,z+.02,y+.7,'metal',mulc(A,.8))}}
    else{const[a,b]=DIRS[CTB.dd[i]],j=(y+b)*WW+x+a,l=(y-b)*WW+x-a,hi=CTB.dt[j]?CTB.dk[j]:z,lo=CTB.dt[l]===2?CTB.dk[l]:heightAt(x-a+.5,y-b+.5),z0=(z+lo)/2,z1=(z+hi)/2,S_=3;for(let k=0;k<S_;k++){const u0=k/S_,u1=(k+1)/S_,zt=z0+(z1-z0)*u1,zp=z0+(z1-z0)*u0,at=(u,v)=>a?[a>0?x+u:x+1-u,y+v]:[x+v,b>0?y+u:y+1-u],q=(f,h,g,e,c_,n)=>p.quad([f[0],h[0],f[1]],[g[0],h[1],g[1]],[g[0],h[2],g[1]],[f[0],h[3],f[1]],e,c_,{n});
        const f0=at(u0,0),f1=at(u0,1),g0=at(u1,0),g1=at(u1,1);p.quad([f0[0],zt,f0[1]],[f1[0],zt,f1[1]],[g1[0],zt,g1[1]],[g0[0],zt,g0[1]],'metal',[.6,.57,.57],{n:[0,1,0]});p.quad([f0[0],zp,f0[1]],[f1[0],zp,f1[1]],[f1[0],zt,f1[1]],[f0[0],zt,f0[1]],'metal',[.95,.78,.3],{n:[-a,.2,-b]});
        if(k===0)p.quad([f0[0],z0-.5,f0[1]],[f1[0],z0-.5,f1[1]],[g1[0],z1-.5,g1[1]],[g0[0],z1-.5,g0[1]],'metal',DKC,{n:[0,-1,0]})}
      for(const s of[0,1]){const e=a?[0,s?1:-1]:[s?1:-1,0];if(ctD(x+e[0],y+e[1])===2)continue;const P0=a?[a>0?x:x+1,y+s]:[x+s,b>0?y:y+1],P1=a?[a>0?x+1:x,y+s]:[x+s,b>0?y+1:y];p.quad([P0[0],z0-.6,P0[1]],[P1[0],z1-.6,P1[1]],[P1[0],z1+.2,P1[1]],[P0[0],z0+.2,P0[1]],'metal',A,{n:[e[0],.2,e[1]]});p.limb([P0[0],z0+.85,P0[1]],[P1[0],z1+.85,P1[1]],.05,.05,'metal',A,{n:4});p.limb([P1[0],z1,P1[1]],[P1[0],z1+.85,P1[1]],.035,.035,'metal',A,{n:4})}}}
  ctRoads(p,cx,cy,A,Bc);
}
/* the heights of the raised road and the raised line: the hills, ironed out */
const ctHZ=(c,ix,gy)=>{let a=0;for(const k of[-64,-32,0,32,64])a+=ctZ(c,ix*CSB+4,clamp(gy+k,0,CTN));return a/5+10},ctTZ=(c,iy,gx)=>{let a=0;for(const k of[-64,-32,0,32,64])a+=ctZ(c,clamp(gx+k,0,CTN),iy*CSB+4);return a/5+15.5};
function ctOver(x,y){const gx=x+CT.ox,gy=y+CT.oy,ix=Math.floor(gx/CSB),iy=Math.floor(gy/CSB);return ctHigh(ix)&&gx%CSB<8&&gy%CSB>8?ctHZ(CT.c,ix,gy)-.5:ctRail(iy)?ctTZ(CT.c,iy,gx)-.5:heightAt(x+.5,y+.5)+3}
function ctRoads(p,cx,cy,A,Bc,step=4){
  const c=CT.c,X0=cx*CS,Y0=cy*CS;
  for(let x=X0;x<X0+CS;x++){const gx=x+CT.ox;if(gx%CSB===0&&ctHigh(gx/CSB)){const ix=gx/CSB,x0=x-2.5,x1=x+10.5;for(let y=Y0;y<Y0+CS;y+=step){const a=ctHZ(c,ix,y+CT.oy),b=ctHZ(c,ix,y+step+CT.oy),q=(u0,z0,u1,z1,cell,col,n)=>p.quad([u0,a+z0,y],[u0,b+z0,y+step],[u1,b+z1,y+step],[u1,a+z1,y],cell,col,{n});q(x0,0,x1,0,'rock',[.34,.34,.4],[0,1,0]);q(x1,-.8,x0,-.8,'metal',[.42,.42,.46],[0,-1,0]);
        for(const[u,s]of[[x0,-1],[x1,1]]){q(u,-.8,u,1,'metal',A,[s,.2,0]);q(u-s*.12,1,u-s*.12,0,'metal',mulc(A,.8),[-s,.2,0]);q(u,1,u-s*.12,1,'metal',mulc(A,1.2),[0,1,0])}if((y/step|0)%2)q(x+3.9,.03,x+4.1,.03,'white',[.95,.9,.7],[0,1,0]);
        if((y+CT.oy)%16===0){const z=(a+b)/2;p.box(x+.2,a-1.4,y+.2,x+7.8,a-.8,y+1.2,'metal',Bc,{back:1});for(const u of[x0+.2,x1-.2]){p.limb([u,a+1,y],[u,a+3.4,y],.06,.05,'metal',STEEL,{n:4});p.limb([u,a+3.4,y],[u+(u<x+4?1.4:-1.4),a+3.6,y],.05,.05,'metal',STEEL,{n:4});p.ellipsoid(u+(u<x+4?1.4:-1.4),a+3.5,y,.24,.1,.14,'white',[1.2,1.1,.7],{seg:6,ring:3,s:-2})}}}}}
  for(let y=Y0;y<Y0+CS;y++){const gy=y+CT.oy;if(gy%CSB===0&&ctRail(gy/CSB)){const iy=gy/CSB,y0=y+1.2,y1=y+6.8;for(let x=X0;x<X0+CS;x+=step){const a=ctTZ(c,iy,x+CT.ox),b=ctTZ(c,iy,x+step+CT.ox),q=(v0,z0,v1,z1,cell,col,n)=>p.quad([x,a+z0,v0],[x+step,b+z0,v0],[x+step,b+z1,v1],[x,a+z1,v1],cell,col,{n});q(y1,0,y0,0,'crack',[.5,.46,.46],[0,1,0]);q(y0,-.9,y1,-.9,'metal',[.4,.4,.44],[0,-1,0]);q(y1,-.9,y1,.5,'metal',Bc,[0,.2,1]);q(y0,.5,y0,-.9,'metal',Bc,[0,.2,-1]);
        for(const v of[y+3,y+5]){q(v+.06,.16,v-.06,.16,'metal',[.8,.82,.88],[0,1,0]);}for(let k=0;k<step;k++){const u=k/step,z=a+(b-a)*u;p.quad([x+k,z+.08,y+5.5],[x+k+.3,z+.08,y+5.5],[x+k+.3,z+.08,y+2.5],[x+k,z+.08,y+2.5],'board',[.46,.34,.28],{n:[0,1,0]})}
        if((x+CT.ox)%16===0){p.box(x+.2,a-1.5,y+.2,x+1.2,a-.9,y+7.8,'metal',Bc,{back:1});for(const v of[y0,y1])p.limb([x,a,v],[x,a+3.6,v],.07,.05,'metal',STEEL,{n:4});p.limb([x,a+3.5,y0],[x,a+3.5,y1],.05,.05,'metal',STEEL,{n:4})}}}}
}
/* far off, the same things as plain bars */
function ctSkyFar(G2){const c=CT.c,[A]=CT_RAIL[c]||CT_RAIL.c;G2.at(0,0,0);for(let ix=Math.ceil(CT.ox/CSB);ix*CSB<CT.ox+WW;ix++)if(ctHigh(ix))for(let y=0;y<WH;y+=32){const x=ix*CSB-CT.ox,a=ctHZ(c,ix,y+CT.oy),b=ctHZ(c,ix,y+32+CT.oy);for(const u of[x-2.5,x+10.5])G2.quad([u,a-.8,y],[u,b-.8,y+32],[u,b+1,y+32],[u,a+1,y],'white',A,{n:[u<x?-1:1,.3,.2]});G2.quad([x-2.5,a,y],[x-2.5,b,y+32],[x+10.5,b,y+32],[x+10.5,a,y],'white',[.36,.36,.42],{n:[0,1,0]})}
  for(let iy=Math.ceil(CT.oy/CSB);iy*CSB<CT.oy+WH;iy++)if(ctRail(iy))for(let x=0;x<WW;x+=32){const y=iy*CSB-CT.oy,a=ctTZ(c,iy,x+CT.ox),b=ctTZ(c,iy,x+32+CT.ox);for(const v of[y+1.2,y+6.8])G2.quad([x,a-.9,v],[x+32,b-.9,v],[x+32,b+.5,v],[x,a+.5,v],'white',[.4,.38,.44],{n:[0,.3,1]})}
  for(let iy=Math.ceil(CT.oy/CSB);iy*CSB<CT.oy+WH;iy++)for(let ix=Math.ceil(CT.ox/CSB);ix*CSB<CT.ox+WW;ix++)if(ctSky(c,ix,iy)){const x=ix*CSB-CT.ox,y=iy*CSB-CT.oy,z=ctDeckZ(c,ix,iy);for(const[a,b,e,f]of[[-5,-5,18,3],[-5,10,18,3],[-5,-2,3,12],[10,-2,3,12]]){G2.at(x+a,z-.4,y+b);G2.box(0,0,0,e,1.1,f,'white',A,{back:1,step:20})}G2.at(0,0,0)}}

/* the train that runs on it, and the cars on the raised road */
const ctTr={m:null,x:-999,iy:0,w:4,dir:1};
function ctHighLife(dt,k0){
  const c=CT.c,gx=P.fx+CT.ox,gy=P.fy+CT.oy;let k=k0;
  /* the nearest raised line within hearing */
  const T=ctTr;if(T.x===-999){if((T.w-=dt)<0){T.w=9+Math.random()*14;let b=null;for(let iy=Math.floor(gy/CSB)-1;iy<=Math.floor(gy/CSB)+2;iy++)if(ctRail(iy)&&(b==null||Math.abs(iy*CSB-gy)<Math.abs(b*CSB-gy)))b=iy;if(b!=null&&Math.abs(b*CSB-gy)<110){T.iy=b;T.dir=Math.random()<.5?1:-1;T.x=gx-T.dir*150;T.c=c;if(Math.abs(b*CSB-gy)<34)snd('train')}}}
  else{T.x+=T.dir*dt*24;if(Math.abs(T.x-gx)>190||T.c!==c)T.x=-999}
  if(!T.m){T.m=new THREE.Group();for(let i=0;i<4;i++)T.m.add(new THREE.Mesh(ctTrainGeo(i),worldMat));T.m.children.forEach(q=>q.rotation.order='YXZ')}if(!T.m.parent)worldScene.add(T.m);T.m.visible=T.x!==-999;
  if(T.m.visible)T.m.children.forEach((q,i)=>{const x=T.x-T.dir*i*7.4,z0=ctTZ(c,T.iy,x-2),z1=ctTZ(c,T.iy,x+2);q.position.set(x-CT.ox,(z0+z1)/2+.2,T.iy*CSB-CT.oy+4);q.rotation.y=T.dir>0?0:PI;q.rotation.z=Math.atan2(z1-z0,4)*T.dir});
  /* cars up there are only ever seen, so they simply follow the clock */
  let ix=Math.floor(gx/CSB);ix=[ix,ix+1,ix-1,ix+2].find(i=>ctHigh(i)&&Math.abs(i*CSB-gx)<120);if(ix!=null){const t=performance.now()/1000;for(let i=0;i<7;i++){const s=i%2?1:-1,v=15+i%3*2,L=230,y=gy-L/2+((((t*v*s+i*61-gy)%L)+L)%L),m=ctCarMesh(k,CT_CAR[(i*3+1)%4],i%5);k++;const z=ctHZ(c,ix,y),z2=ctHZ(c,ix,y+2);m.position.set(ix*CSB+(s>0?1.6:6.6)-CT.ox,z+.02,y-CT.oy);m.rotation.set(-Math.atan2(z2-z,2)*s,s>0?0:PI,0)}}
  return k;
}
function ctTrainGeo(i){const g=new Geo();g.at(0,0,0);const C=(CT_RAIL[CT.c]||CT_RAIL.c)[0];g.box(-3.5,.3,-1.2,3.5,2.7,1.2,'metal',[.93,.93,.92],{back:1,step:2});g.box(-3.52,.9,-1.22,3.52,1.15,1.22,'white',C,{back:1,step:4});g.box(-3.4,2.7,-1,3.4,2.9,1,'metal',[.62,.64,.68],{back:1,step:3});for(const s of[-1,1])for(let k=0;k<5;k++)g.quad([-3.2+k*1.35,1.4,s*1.23],[-2.2+k*1.35,1.4,s*1.23],[-2.2+k*1.35,2.3,s*1.23],[-3.2+k*1.35,2.3,s*1.23],'white',[1.05,.98,.72],{n:[0,.2,s],s:-1});g.quad([3.52,1.3,1],[3.52,1.3,-1],[3.52,2.4,-1],[3.52,2.4,1],'window',WHITE,{n:[1,.2,0]});return g.build()}

/* ---------- signs: every one of them invented, all on one sheet ---------- */
const CT_WIDE=16;
function ctSignSheet(k=2){const cv=document.createElement('canvas');cv.width=cv.height=1024*k;const x=cv.getContext('2d');x.scale(k,k);const r=makeRng('signs'),pal=[['#e8323c','#fff6e0'],['#1f4fa8','#ffe14a'],['#ffcf2e','#1a1430'],['#111422','#ff5fa8'],['#0f8f7a','#fff'],['#f4efe2','#d02a34'],['#5a2a86','#7ff0e8'],['#ff7a1f','#1a1430'],['#101418','#5dff9a'],['#e85a9a','#fff6d8']],
    F=(s,w)=>`${w||900} ${s}px "Lilita One","Baloo 2","Arial Black",sans-serif`,fit=(t,w,s)=>{x.font=F(s);while(x.measureText(t).width>w&&s>9){s-=2;x.font=F(s)}return s};
  const icon=(k,a,b,s,c,bg='#223')=>{x.save();x.translate(a,b);x.fillStyle=c;x.strokeStyle=c;x.lineWidth=s*.12;x.lineCap='round';if(k===0){for(let i=0;i<3;i++){x.beginPath();x.moveTo(-s*.3+i*s*.3,-s*.1);x.bezierCurveTo(-s*.5+i*s*.3,-s*.4,-s*.1+i*s*.3,-s*.5,-s*.3+i*s*.3,-s*.8);x.stroke()}x.beginPath();x.arc(0,0,s*.6,0,Math.PI);x.fill()}
    else if(k===1){x.beginPath();x.arc(0,-s*.1,s*.55,0,7);x.fill();x.fillStyle=bg;x.beginPath();x.arc(s*.22,-s*.24,s*.48,0,7);x.fill()}else if(k===2){for(const e of[-1,1]){x.beginPath();x.ellipse(e*s*.34,-s*.16,s*.34,s*.22,e*.5,0,7);x.fill();x.beginPath();x.ellipse(e*s*.24,s*.22,s*.22,s*.16,-e*.5,0,7);x.fill()}x.fillRect(-s*.05,-s*.4,s*.1,s*.8)}
    else if(k===3){x.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283-1.57,q=i%2?s*.26:s*.62;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.fill()}else if(k===4){x.beginPath();x.moveTo(0,s*.5);x.bezierCurveTo(-s,-s*.2,-s*.4,-s*.8,0,-s*.24);x.bezierCurveTo(s*.4,-s*.8,s,-s*.2,0,s*.5);x.fill()}else if(k===5){x.beginPath();x.moveTo(-s*.6,s*.1);x.quadraticCurveTo(-s*.3,-s*.5,0,s*.1);x.quadraticCurveTo(s*.3,s*.6,s*.6,-s*.1);x.lineWidth=s*.26;x.stroke()}else{x.fillRect(-s*.16,-s*.55,s*.32,s*1.1);x.fillRect(-s*.55,-s*.16,s*1.1,s*.32)}x.restore()};
  const box=(X,Y,w,h,p,o)=>{x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();const g=x.createLinearGradient(X,Y,X+w*.3,Y+h);g.addColorStop(0,p[0]);g.addColorStop(1,shade(p[0],-.3));x.fillStyle=g;x.fillRect(X,Y,w,h);if(o===1){x.globalAlpha=.22;x.fillStyle=p[1];for(let i=-6;i<12;i++){x.beginPath();x.moveTo(X+i*w/6,Y);x.lineTo(X+i*w/6+w/12,Y);x.lineTo(X+i*w/6+w/12-h*.6,Y+h);x.lineTo(X+i*w/6-h*.6,Y+h);x.fill()}x.globalAlpha=1}if(o===2){x.globalAlpha=.25;x.fillStyle=p[1];for(let i=0;i<26;i++){x.beginPath();x.arc(X+r()*w,Y+r()*h,3+r()*12,0,7);x.fill()}x.globalAlpha=1}x.strokeStyle=p[1];x.lineWidth=5;x.strokeRect(X+6,Y+6,w-12,h-12)};
  const wide=['SLOPCOM','NOODLE NINE','MOTH & SON','SLEEP MORE','WORMS! WORMS!','LATE LATE SHOW','GOOD SOCKS','THE BIG BUN','DREAM RIGHT','KETTLE & CO','RING RING','EIGHTH SEAT','HOT SOUP','LOST CAT?','WAX MUSEUM','TALLOW BANK'],sq=['BUN','FIZZ','OPEN','MOTH','SOUP','24H','LOANS','ZED','HUM','PLAY','TEETH','BOOKS','FISH','TICK','HATS','BED'],tall=['NOODLE','KARAOKE','BATHS','PAWN','DANCE','CLINIC','ARCADE','BAKERY','HOTEL','CINEMA','TAILOR','CURRY','LIVE','KEYS','BARBER','WORMS'];
  x.lineJoin='round';x.textAlign='center';x.textBaseline='middle';wide.forEach((t,i)=>{const X=i%4*256,Y=(i/4|0)*128,p=pal[(i*3)%10];box(X,Y,256,128,p,i%3);const s=fit(t,i%2?150:220,64);x.lineWidth=8;x.strokeStyle=shade(p[0],-.55);x.fillStyle=p[1];const a=X+(i%2?92:128);x.strokeText(t,a,Y+66);x.fillText(t,a,Y+66);if(i%2)icon(i%7,X+208,Y+66,46,p[1],p[0]);x.restore()});
  sq.forEach((t,i)=>{const X=i%8*128,Y=512+(i/8|0)*128,p=pal[(i*7+2)%10];box(X,Y,128,128,p,(i+1)%3);icon(i%7,X+64,Y+48,34,p[1],p[0]);const s=fit(t,104,34);x.fillStyle=p[1];x.fillText(t,X+64,Y+102);x.restore()});
  tall.forEach((t,i)=>{const X=i*64,Y=768,p=pal[(i*3+1)%10];box(X,Y,64,256,p,0);const h=Math.min(38,216/t.length);x.font=F(h*.95);x.fillStyle=p[1];[...t].forEach((c,k)=>x.fillText(c,X+32,Y+128+(k-(t.length-1)/2)*h));x.restore()});
  return cv}
const CT_SG=(()=>{const cv=ctSignSheet(),tx=new THREE.CanvasTexture(cv);tx.magFilter=THREE.NearestFilter;tx.minFilter=GL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;tx.anisotropy=8;tx.flipY=false;window.ctSheet=cv;window.ctSheetTx=tx;const m=psMat(tx);/* gloss -1: a see-through fin, which must not show the back of its other side */m.fragmentShader=m.fragmentShader.replace('float k=1.-uFade;','if(vG<-.5&&!gl_FrontFacing) discard; float k=1.-uFade;');return m})();
/* ---------- your own billboards ----------
   48 places on one sheet: wide01-16 (2:1), square01-16 (1:1), tall01-16 (1:4). A picture put into a place shows on every sign that uses it. */
const CT_BB={wide:[512,256],square:[256,256],tall:[128,512]},ctBBAt=(k,i)=>k==='wide'?[i%4*512,(i/4|0)*256]:k==='square'?[i%8*256,1024+(i/8|0)*256]:[i*128,1536];
/* Moving and see-through pictures are kept in IndexedDB, so that they never take the room that the save needs. Plain ones stay where they were. */
let ctBBMore={},ctBBStale=0,ctBBRun=0;const ctBBClear=new Set(),ctBBLive=new Map(),ctBBSee={};
const ctBBStore=async f=>{const db=await new Promise((ok,no)=>{const q=indexedDB.open('sw_billboards',1);q.onupgradeneeded=()=>q.result.createObjectStore('pic');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
  return new Promise((ok,no)=>{const t=db.transaction('pic','readwrite');t.oncomplete=()=>{db.close();ok()};t.onerror=t.onabort=()=>{db.close();no(t.error)};f(t.objectStore('pic'))})};
const ctHoles=src=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(src,0,0,64,64);const d=x.getImageData(0,0,64,64).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]<128)n++;return n>20};
const ctBBBare=(id,on)=>{if(ctBBClear.has(id)===on)return;on?ctBBClear.add(id):ctBBClear.delete(id);ctBBStale=1};
/* a see-through sign has no metal back, so the streets are hung again when one comes or goes */
const ctBBFresh=()=>{if(!ctBBStale)return;ctBBStale=0;if(!CT.on)return;for(const c of chunkMesh.values())dropChunk(c);chunkMesh.clear();if(!room)streamChunks(999)};
/* a small GIF reader: null if it does not move, 0 if it is too large to play */
function ctGif(buf){
  const d=new Uint8Array(buf),n2=i=>d[i]|d[i+1]<<8;if(d.length<14||d[0]!==71||d[1]!==73||d[2]!==70)return null;
  const w=n2(6),h=n2(8),F=[],none=()=>({wait:100,tr:-1,dis:0});if(!w||!h)return null;if(w*h>1.5e6)return 0;
  let p=13,all=null,gc=none();if(d[10]&128){const n=(2<<(d[10]&7))*3;all=d.subarray(p,p+n);p+=n}
  const skip=()=>{while(p<d.length&&d[p])p+=d[p]+1;p++};
  while(p<d.length){const b=d[p++];
    if(b===0x21){if(d[p++]===0xF9){const f=d[p+1],t=n2(p+2)*10;gc={wait:t<20?100:t,tr:f&1?d[p+4]:-1,dis:f>>2&7}}skip()}
    else if(b===0x2C){const f={x:n2(p),y:n2(p+2),w:n2(p+4),h:n2(p+6),lace:d[p+8]&64,pal:all,...gc},q=d[p+8];p+=9;if(q&128){const n=(2<<(q&7))*3;f.pal=d.subarray(p,p+n);p+=n}f.min=d[p++];f.at=p;skip();if(f.pal&&f.w&&f.h&&f.min>0&&f.min<9&&f.x+f.w<=w&&f.y+f.h<=h)F.push(f);gc=none()}
    else if(b)break}
  return F.length>1?{d,w,h,F,i:-1,px:new Uint8Array(w*h),pre:new Uint16Array(4096),suf:new Uint8Array(4096),st:new Uint8Array(4100)}:null}
function ctGifRead(A,f){
  const{d,px,pre,suf,st}=A,n=f.w*f.h,clr=1<<f.min,end=clr+1;let size=f.min+1,next=end+1,old=-1,first=0,bits=0,nb=0,p=f.at,left=d[p++],o=0;px.fill(f.tr<0?0:f.tr,0,n);for(let i=0;i<clr;i++)suf[i]=i;
  while(o<n){
    while(nb<size){if(!left){left=d[p++];if(!left)return}bits|=d[p++]<<nb;nb+=8;left--}
    let c=bits&((1<<size)-1);bits>>=size;nb-=size;if(c===clr){size=f.min+1;next=end+1;old=-1;continue}if(c===end)return;
    if(old<0){if(c>clr)return;px[o++]=suf[c];old=first=c;continue}if(c>next)return;
    const got=c;let k=0;if(c===next){st[k++]=first;c=old}while(c>end){st[k++]=suf[c];c=pre[c]}first=suf[c];st[k++]=first;
    if(next<4096){pre[next]=old;suf[next]=first;next++;if(next===1<<size&&size<12)size++}
    old=got;while(k&&o<n)px[o++]=st[--k]}}
/* the next picture of a GIF, laid over the last one as the file asks */
function ctGifStep(A){
  const was=A.F[A.i],D=A.im.data;A.i=(A.i+1)%A.F.length;const f=A.F[A.i];
  if(!A.i)D.fill(0);else if(was.dis===2)for(let y=was.y;y<was.y+was.h;y++)D.fill(0,(y*A.w+was.x)*4,(y*A.w+was.x+was.w)*4);else if(was.dis===3&&A.keep)D.set(A.keep);
  if(f.dis===3)A.keep=D.slice();ctGifRead(A,f);let k=0;
  const row=y=>{let j=((f.y+y)*A.w+f.x)*4;for(let x=0;x<f.w;x++,j+=4){const c=A.px[k++];if(c===f.tr)continue;D[j]=f.pal[c*3];D[j+1]=f.pal[c*3+1];D[j+2]=f.pal[c*3+2];D[j+3]=255}};
  for(const[a,b]of f.lace?[[0,8],[4,8],[2,4],[1,2]]:[[0,1]])for(let y=a;y<f.h;y+=b)row(y);
  A.x.putImageData(A.im,0,0)}
function ctBBShow(id,A){
  const{X,Y,tw,th}=A,k=Math[A.bare?'min':'max'](tw/A.w,th/A.h),q=A.t.getContext('2d');q.clearRect(0,0,tw,th);if(!A.bare){q.fillStyle='#1a1626';q.fillRect(0,0,tw,th)}q.drawImage(A.c,(tw-A.w*k)/2,(th-A.h*k)/2,A.w*k,A.h*k);
  const x=ctSheet.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(X,Y,tw,th);x.drawImage(A.t,X,Y);x.restore();
  const v=ctBBSee[id];if(v&&v.isConnected){const g=v.getContext('2d');g.clearRect(0,0,v.width,v.height);g.drawImage(A.t,0,0,v.width,v.height)}}
function ctBBPlay(id,buf){
  const m=/^(wide|square|tall)(\d\d)$/.exec(id);if(!m||+m[2]<1||+m[2]>16)return null;const A=ctGif(buf);if(!A)return A;
  [A.tw,A.th]=CT_BB[m[1]];[A.X,A.Y]=ctBBAt(m[1],+m[2]-1);A.c=document.createElement('canvas');A.c.width=A.w;A.c.height=A.h;A.x=A.c.getContext('2d');A.im=A.x.createImageData(A.w,A.h);A.t=document.createElement('canvas');A.t.width=A.tw;A.t.height=A.th;A.tex=new THREE.CanvasTexture(A.t);
  ctGifStep(A);A.bare=ctHoles(A.c);ctBBBare(id,A.bare);ctBBLive.set(id,A);ctBBShow(id,A);ctSheetTx.needsUpdate=true;A.next=performance.now()+A.F[0].wait;if(!ctBBRun){ctBBRun=1;requestAnimationFrame(ctBBTick)}return A}
/* one picture of one sign per frame, and only its own patch of the sheet goes to the graphics card */
function ctBBTick(){
  if(!ctBBLive.size){ctBBRun=0;return}requestAnimationFrame(ctBBTick);if(document.hidden||!S||isStill.matches||mode==='battle'||!CT.on&&!Object.values(ctBBSee).some(v=>v.isConnected))return;
  const now=performance.now();let id=null,A=null;for(const[k,q]of ctBBLive)if(now>=q.next&&(!A||q.next<A.next)){id=k;A=q}if(!A)return;
  try{ctGifStep(A);ctBBShow(id,A);A.next=now+A.F[A.i].wait;if(R3)R3.copyTextureToTexture({x:A.X,y:A.Y},A.tex,ctSheetTx)}catch(e){console.warn('billboard',id,e);ctBBLive.delete(id)}}
/* one file into one place. 0: it did not work, 1: up, 2: up but not kept, 3: up, but too large to move */
async function ctBBTake(id,f){
  const gif=f.type==='image/gif'||/\.gif$/i.test(f.name);let big=0;
  if(gif){if(f.size>2e7)big=1;else{const b=await f.arrayBuffer(),A=ctBBPlay(id,b);if(A){delete ctBB_[id];ctBBMore[id]=1;try{await ctBBStore(s=>{s.put(b,id)});return 1}catch(e){return 2}}if(A===0)big=1}}
  const u=URL.createObjectURL(f),d=await ctBBPut(id,u);URL.revokeObjectURL(u);if(!d)return 0;
  if(ctBBClear.has(id))try{await ctBBStore(s=>{s.put(d,id)});delete ctBB_[id];ctBBMore[id]=1;return big?3:1}catch(e){}
  ctBB_[id]=d;if(ctBBMore[id]){delete ctBBMore[id];ctBBStore(s=>{s.delete(id)}).catch(()=>{})}return big?3:1}
let ctBB_={};try{ctBB_=JSON.parse(localStorage.getItem('sw_billboards')||'{}')}catch(e){}
const ctBBPut=(id,url)=>new Promise(ok=>{const m=/^(wide|square|tall)(\d\d)$/.exec(id);if(!m||+m[2]<1||+m[2]>16)return ok(0);const im=new Image();im.onload=()=>{const bare=ctHoles(im),[w,h]=CT_BB[m[1]],[X,Y]=ctBBAt(m[1],+m[2]-1),x=ctSheet.getContext('2d'),k=Math[bare?'min':'max'](w/im.width,h/im.height);ctBBLive.delete(id);ctBBBare(id,bare);x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(X,Y,w,h);x.clip();x.clearRect(X,Y,w,h);if(!bare){x.fillStyle='#1a1626';x.fillRect(X,Y,w,h)}x.imageSmoothingQuality='high';x.drawImage(im,X+(w-im.width*k)/2,Y+(h-im.height*k)/2,im.width*k,im.height*k);x.restore();ctSheetTx.needsUpdate=true;const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(ctSheet,X,Y,w,h,0,0,w,h);ok(c.toDataURL(bare?'image/webp':'image/jpeg',.9))};im.onerror=()=>ok(0);im.src=url});
(async()=>{for(const k in ctBB_)await ctBBPut(k,ctBB_[k]);try{const q=[];await ctBBStore(s=>{q.push(s.getAllKeys(),s.getAll())});const[ids,L]=q.map(e=>e.result);for(let i=0;i<ids.length;i++)if(L[i] instanceof ArrayBuffer?ctBBPlay(ids[i],L[i]):await ctBBPut(ids[i],L[i]))ctBBMore[ids[i]]=1}catch(e){console.warn('billboards',e)}ctBBFresh()})();
function ctBBPanel(){
  let kind='wide';const inp=el('input',{type:'file',accept:'image/*',multiple:true,style:'display:none'});let want=null;const keep=()=>{try{localStorage.setItem('sw_billboards',JSON.stringify(ctBB_))}catch(e){toast('These show for now, but there was no room to keep them for next time.')}};
  inp.onchange=async()=>{let n=0,lost=0,big=0;for(const f of inp.files){const m=/(wide|square|tall)[ _-]?(\d{1,2})/i.exec(f.name),id=inp.files.length===1&&want?want:m?m[1].toLowerCase()+m[2].padStart(2,'0'):null;if(!id)continue;const q=await ctBBTake(id,f);if(q)n++;if(q===2)lost=1;if(q===3)big=1}inp.value='';keep();ctBBFresh();if(lost)toast('That one moves for now, but there was no room to keep it for next time.');if(big)toast('That GIF is too large to move, so it hangs still. A smaller one will play.',5200);toast(n?`${n} billboard${n>1?'s':''} up. Go and look at them in a city.`:'Nothing went up. Name several files like wide01 or tall07.');ctBBPanel.k=kind;ctBBPanel()};
  kind=ctBBPanel.k||kind;openPanel('Billboards','#e0503c',()=>{const[w,h]=CT_BB[kind],W_=kind==='wide'?150:kind==='square'?92:46;return[inp,el('p.tiny','Click a place and pick a picture. GIFs move, and the clear parts of a PNG stay clear. It shows on every sign in every city that uses that place. Several files at once work too, if they are named wide01, square05, tall12 and so on.'),
    el('div.row',Object.keys(CT_BB).map(k=>el('button'+(k===kind?'.sun':''),{onclick:()=>{ctBBPanel.k=k;ctBBPanel()}},{wide:'Wide, 2:1',square:'Square, 1:1',tall:'Tall, 1:4'}[k])),el('button',{onclick:()=>{want=null;inp.click()}},'Add several files'),Object.keys({...ctBB_,...ctBBMore}).length?el('button',{onclick:()=>{ctBB_={};ctBBMore={};ctBBLive.clear();for(const id of[...ctBBClear])ctBBBare(id,false);ctBBStore(s=>{s.clear()}).catch(()=>{});keep();ctSheet.getContext('2d').drawImage(ctSignSheet(),0,0,1024,1024);ctSheetTx.needsUpdate=true;ctBBFresh();ctBBPanel()}},'Put the old ones back'):null),
    el('div',{style:'display:flex;flex-wrap:wrap;gap:10px;margin-top:10px'},Array.from({length:16},(_,i)=>{const id=kind+String(i+1).padStart(2,'0'),c=el('canvas',{style:`display:block;width:${W_}px;height:${W_*h/w}px`});ctBBSee[id]=c;c.width=w/2;c.height=h/2;const[X,Y]=ctBBAt(kind,i);c.getContext('2d').drawImage(ctSheet,X,Y,w,h,0,0,w/2,h/2);return el('button',{style:'padding:6px;display:block',title:id,onclick:()=>{want=id;inp.click()}},c,el('small',id+(ctBB_[id]||ctBBMore[id]?' ★':'')))}))]})}
const ctSU=(k,i)=>k==='w'?[i%4/4,(i/4|0)/8,i%4/4+.25,(i/4|0)/8+.125]:k==='s'?[i%8/8,.5+(i/8|0)/8,i%8/8+.125,.625+(i/8|0)/8]:[i/16,.75,i/16+.0625,1];
/* hang the signs that belong to one building. g draws raw texture coordinates; p is for the frames */
function ctSigns(g,p,b,z){
  const r=makeRng('sg'+b.id),D=b.h-.12,t=b.t,H=b.H,lots={downtown:.75,neon:1,oldtown:.3,canals:.25,docks:.3,works:.25,estate:.2,terrace:.12,campus:.06,gothic:.05,suburb:.02,parkland:0}[t]||0;g.at(b.x,z,b.y);p.at(b.x,z,b.y);
  let roof=0;const bare=(k,i)=>ctBBClear.has({w:'wide',s:'square',t:'tall'}[k]+String(i+1).padStart(2,'0'));
  const front=(x,y,w,h,k,i,e=.1,s=-2)=>{g.quad([x,y,D+e],[x+w,y,D+e],[x+w,y+h,D+e],[x,y+h,D+e],'x',WHITE,{n:[0,.4,.92],s,uv:ctSU(k,i)});if(!bare(k,i))p.box(x-.06,y-.06,D,x+w+.06,y+h+.06,D+e-.02,'metal',[.2,.2,.24])};
  /* a fin that sticks out over the pavement, readable from both sides */
  const fin=(x,y,w,h,i)=>{for(const s of[-1,1])g.quad(s>0?[x+.09,y,D+.1+w]:[x-.09,y,D+.1],[...(s>0?[x+.09,y,D+.1]:[x-.09,y,D+.1+w])],[...(s>0?[x+.09,y+h,D+.1]:[x-.09,y+h,D+.1+w])],s>0?[x+.09,y+h,D+.1+w]:[x-.09,y+h,D+.1],'x',WHITE,{n:[s,.3,.2],s:-2,uv:ctSU('t',i),...(bare('t',i)?{gloss:-1}:{})});if(!bare('t',i))p.box(x-.08,y-.05,D+.02,x+.08,y+h+.05,D+.14+w,'metal',[.18,.18,.22],{back:1})};
  if(b.g==='rs'||b.g==='mk'){if(r()<lots+.3)front(.4,b.g==='mk'?1.62:1.95,b.w-.9,.62,'w',r.int(0,15));if(r()<lots)fin(b.w-.4,2.1,.8,Math.min(3,H-2.3),r.int(0,15));if(r()<lots*.6)fin(.4,2.1,.7,Math.min(2.6,H-2.4),r.int(0,15))}
  else if((b.g==='rw'||b.g==='bl')&&r()<lots*.8){fin(b.w-.5,2.3,.8,Math.min(3.2,H-2.4),r.int(0,15));if(r()<lots*.5)front(.5,2.1,1.5,1.5,'s',r.int(0,15))}
  else if(b.H>7){if(r()<lots*.8){const w=Math.min(b.w-1,5.4),y=r()<.5?H-w/2-.6:H*.5;front((b.w-w)/2,y,w,w/2,'w',r.int(0,15),.16)}if(r()<lots*.7)fin(b.w-.3,3,1.3,Math.min(9,H*.5),r.int(0,15));if(r()<lots*.5)fin(.3,2.6,1,Math.min(5,H*.4),r.int(0,15))}
  /* a hoarding on the roof, on legs */
  if(b.H<12&&b.g!=='ch'&&b.g!=='mk'&&b.g!=='hs'&&b.g!=='rd'&&r()<lots*.5){const w=Math.min(b.w-.2,5.6),h=w/2,x=(b.w-w)/2,y=H+(b.g==='rw'?1.6:.9);for(const u of[x+.3,x+w-.3])p.limb([u,H-.4,D-1],[u,y+.2,D-1],.07,.07,'metal',STEEL,{n:4});g.quad([x,y,D-.9],[x+w,y,D-.9],[x+w,y+h,D-.9],[x,y+h,D-.9],'x',WHITE,{n:[0,.4,.92],s:-2,uv:ctSU('w',roof=r.int(0,15))});if(!bare('w',roof))p.box(x-.08,y-.08,D-1.1,x+w+.08,y+h+.08,D-.94,'metal',[.24,.24,.28],{back:1})}
}

/* ---------- buildings that are not boxes ---------- */
const CT_ODD={
  /* a drum with sun-blades round every floor */
  rd(g,{w,D,z0,H,F,fh,wall,trim,T,r,lit,dx,b}){const cx=w/2,cz=(D+z0)/2,R=Math.min(w,D)/2-.15,N=18,p=(i,q,y)=>{const a=i/N*6.283;return[cx+Math.sin(a)*q,y,cz+Math.cos(a)*q]};g.limb([cx,-6,cz],[cx,.3,cz],R+.2,R+.2,'rock',[.6,.57,.6],{n:N});g.limb([cx,0,cz],[cx,H,cz],R,R,'plaster',wall,{n:N});
    for(let f=0;f<F;f++){const y=.45+f*fh;for(let i=0;i<N;i++){const a=(i+.5)/N*6.283,n=[Math.sin(a),.35,Math.cos(a)];if(f===0&&Math.cos(a)>.9)continue;g.quad(p(i+.08,R+.03,y),p(i+.92,R+.03,y),p(i+.92,R+.03,y+.72),p(i+.08,R+.03,y+.72),'window',WHITE,{n,s:lit()});if(f)g.quad(p(i,R,y-.16),p(i+1,R,y-.16),p(i+1,R+.5,y-.3),p(i,R+.5,y-.3),'white',mixc(wall,WHITE,.4),{n:[n[0]*.3,.9,n[2]*.3]})}}
    g.limb([cx,H,cz],[cx,H+.3,cz],R+.25,R+.25,'plaster',trim,{n:N,cap:1});g.limb([cx,H+.3,cz],[cx,H+1.7,cz],R*.5,R*.44,'metal',mulc(trim,1.1),{n:12,cap:1});g.limb([cx,H+1.7,cz],[cx,H+6,cz],.09,.02,'metal',STEEL,{n:4});g.ellipsoid(cx,H+6,cz,.13,.13,.13,'white',[1.2,.2,.2],{seg:6,ring:4,s:-1});
    g.box(dx-.4,0,D-1.2,dx+1.4,1.6,D-.02,'plaster',trim,{back:1});g.quad([dx+.04,.05,D],[dx+.96,.05,D],[dx+.96,1.3,D],[dx+.04,1.3,D],'door',[.4,.5,.6],{n:[0,.3,.95]});g.box(dx-.8,1.6,D-1,dx+1.8,1.75,D+.5,'metal',trim,{back:1})},
  /* a tower that steps in three times and ends in a crown */
  sk(g,{w,D,z0,H,F,fh,wall,trim,T,r,lit,dx,b}){let y0=0;const tiers=[[0,.42],[.55,.3],[1.15,.18],[1.8,.1]];let f0=0;for(const[i,[e,k]]of tiers.entries()){const n=Math.max(1,Math.round(F*k)),h=n*fh+(i?0:.4),x0=.1+e,x1=w-.1-e,a=z0+e,c=D-e;g.box(x0,y0,a,x1,y0+h,c,b.v%2?'metal':'plaster',mulc(wall,1-i*.05),{back:1,step:4});for(let f=0;f<n;f++)for(let s=0;s<4;s++){const L=s<2?x1-x0:c-a,m=Math.max(2,Math.floor(L/.95)),sp=L/m;for(let q=0;q<m;q++){if(!i&&!f&&s===0&&Math.abs(x0+q*sp-dx)<1.4)continue;const u=q*sp+sp*.2,v=sp*.6,y=y0+(i?.2:.5)+f*fh,o={s:lit()};if(s===0)g.quad([x0+u,y,c+.02],[x0+u+v,y,c+.02],[x0+u+v,y+.76,c+.02],[x0+u,y+.76,c+.02],'window',WHITE,{n:[0,.3,.95],...o});else if(s===1)g.quad([x0+u+v,y,a-.02],[x0+u,y,a-.02],[x0+u,y+.76,a-.02],[x0+u+v,y+.76,a-.02],'window',[.7,.74,.86],{n:[0,.3,-.95],...o});else if(s===2)g.quad([x1+.02,y,a+u+v],[x1+.02,y,a+u],[x1+.02,y+.76,a+u],[x1+.02,y+.76,a+u+v],'window',WHITE,{n:[.95,.3,0],...o});else g.quad([x0-.02,y,a+u],[x0-.02,y,a+u+v],[x0-.02,y+.76,a+u+v],[x0-.02,y+.76,a+u],'window',WHITE,{n:[-.95,.3,0],...o})}}
      for(const X of[x0,x1])for(const Z of[a,c])g.box(X-.16,y0,Z-.16,X+.16,y0+h+.3,Z+.16,'plaster',trim,{back:1,step:6});g.box(x0-.1,y0+h,a-.1,x1+.1,y0+h+.24,c+.1,'plaster',trim,{back:1,step:4});y0+=h}
    const cx=w/2,cz=(D+z0)/2;for(let i=0;i<8;i++){const a=i*.785;g.limb([cx+Math.sin(a)*1.9,y0,cz+Math.cos(a)*1.6],[cx+Math.sin(a)*1.5,y0+2.2,cz+Math.cos(a)*1.3],.2,.05,'metal',mixc(trim,[.9,.8,.5],.5),{n:4})}g.limb([cx,y0,cz],[cx,y0+7,cz],.5,.03,'metal',STEEL,{n:6});g.ellipsoid(cx,y0+7,cz,.16,.16,.16,'white',[1.2,.2,.2],{seg:6,ring:4,s:-1});
    g.box(dx-1,0,D,dx+2,2.6,D+.3,'plaster',trim,{back:1});g.quad([dx+.04,.05,D+.32],[dx+.96,.05,D+.32],[dx+.96,1.7,D+.32],[dx+.04,1.7,D+.32],'door',[.7,.6,.36],{n:[0,.3,.95]});g.box(dx-1.6,2.4,D,dx+2.6,2.6,D+1.1,'metal',[.8,.68,.36],{back:1})},
  /* a long slab with deep ledges */
  bg(g,{w,D,z0,H,F,fh,wall,trim,cell,r,lit,dx,face,b}){g.box(.1,0,z0,w-.1,H,D,b.v%2?'brick':'plaster',wall,{back:1,step:3});for(let f=0;f<F;f++){const y=.45+f*fh;for(const s of[0,1,2,3]){const L=s<2?w-.2:D-z0,o=s<2?.1:z0,n=Math.floor(L/1.15),sp=L/n;for(let i=0;i<n;i++){const u=o+sp*i+sp*.16;if(f===0&&s===0&&Math.abs(u-dx)<1.5)continue;face(s,u,y,sp*.68,.7,'window',s===1?[.7,.74,.86]:WHITE,{s:lit()})}}if(f%2===0&&f)g.box(-.02,y-.24,z0-.12,w+.02,y-.1,D+.2,'plaster',mixc(wall,WHITE,.35),{back:1,step:4})}
    g.box(-.1,H,z0-.2,w+.1,H+.4,D+.26,'plaster',trim,{back:1,step:4});for(const x of[1.4,w-3])g.box(x,H+.4,1.4,x+1.6,H+1.5,3,'metal',[.62,.64,.68],{back:1});g.box(dx-1.4,0,D,dx+2.4,1.9,D+.3,'plaster',mulc(trim,1.2),{back:1});for(const x of[dx-1.2,dx+2.2])g.limb([x,0,D+.6],[x,1.9,D+.6],.16,.14,'plaster',WHITE,{n:8});g.box(dx-1.6,1.9,D,dx+2.6,2.2,D+.9,'plaster',trim,{back:1});g.quad([dx+.04,.05,D+.32],[dx+.96,.05,D+.32],[dx+.96,1.5,D+.32],[dx+.04,1.5,D+.32],'door',[.36,.46,.56],{n:[0,.3,.95]})},
  /* the picture house on the corner: a round front, bulbs, a canopy */
  cn(g,{w,D,z0,H,F,fh,wall,trim,T,r,lit,dx,b}){g.box(.1,0,z0,w-.1,H,D-1.4,'brick',wall,{back:1,step:2});const cx=w/2,cz=D-2.4,R=w/2-.15,N=16,p=(i,q,y)=>{const a=-1.5708+i/N*3.1416;return[cx+Math.sin(a)*q,y,cz+Math.cos(a)*q*.98]};
    for(let i=0;i<N;i++){const a=-1.5708+(i+.5)/N*3.1416,n=[Math.sin(a),.35,Math.cos(a)],dr=Math.abs(p(i+.5,R,0)[0]-dx-.5)<.7;g.quad(p(i,R,0),p(i+1,R,0),p(i+1,R,H+.8),p(i,R,H+.8),'plaster',mixc(wall,[.2,.14,.24],.4),{n});if(!dr)g.quad(p(i+.1,R+.03,.4),p(i+.9,R+.03,.4),p(i+.9,R+.03,1.7),p(i+.1,R+.03,1.7),'window',WHITE,{n,s:-2});
      for(const y of[2.1,H+.2])g.quad(p(i,R+.5,y),p(i+1,R+.5,y),p(i+1,R+.5,y+.55),p(i,R+.5,y+.55),'white',[.16,.1,.2],{n});g.quad(p(i,R,2.1),p(i+1,R,2.1),p(i+1,R+.5,2.1),p(i,R+.5,2.1),'white',[1.1,.9,.5],{n:[0,-1,0],s:-1});for(const y of[2.14,2.6,H+.24,H+.7]){const q=p(i+.5,R+.55,y);g.ellipsoid(q[0],q[1],q[2],.07,.07,.07,'white',[1.3,1,.4],{seg:5,ring:3,s:-1})}if(i%3===1)for(let f=1;f<F;f++)g.quad(p(i-.3,R+.03,.6+f*fh+.5),p(i+1.3,R+.03,.6+f*fh+.5),p(i+1.3,R+.03,1.3+f*fh+.5),p(i-.3,R+.03,1.3+f*fh+.5),'window',WHITE,{n,s:lit()})}
    g.limb([cx,H+.8,cz],[cx,H+2.4,cz],R*.7,R*.2,'metal',T.roof,{n:12,cap:1});g.quad([dx+.04,.05,D-.04],[dx+.96,.05,D-.04],[dx+.96,1.5,D-.04],[dx+.04,1.5,D-.04],'door',[.8,.66,.3],{n:[0,.3,.95]})},
  /* low hillside flats: a garage, a flight of steps, long balconies */
  ap(g,{w,D,z0,H,F,fh,wall,trim,T,r,lit,dx,face,b}){g.box(.1,0,z0,w-.1,H,D-.5,'plaster',wall,{back:1,step:2});g.box(w*.42,0,D-.5,w*.62,H,D-.1,'metal',mixc(wall,[.8,.84,.9],.5),{back:1,step:2});for(let f=0;f<F;f++){const y=.3+f*fh;for(const s of[0,1,2,3]){const L=s<2?w-.2:D-z0,o=s<2?.1:z0,n=Math.floor(L/1.3),sp=L/n;for(let i=0;i<n;i++){const u=o+sp*i+sp*.16;if(s===0){if(Math.abs(u-dx)<1&&!f)continue;g.quad([u,y+.12,D-.48],[u+sp*.68,y+.12,D-.48],[u+sp*.68,y+.86,D-.48],[u,y+.86,D-.48],'window',WHITE,{n:[0,.3,.95],s:lit()})}else face(s,u,y+.12,sp*.68,.7,'window',WHITE,{s:lit()})}}if(f)for(const[x0,x1]of[[.1,w*.42],[w*.62,w-.1]]){g.box(x0,y-.12,D-.5,x1,y-.02,D+.1,'pave',[.84,.8,.76],{back:1});g.box(x0,y-.02,D+.04,x1,y+.4,D+.1,'plaster',mixc(wall,WHITE,.3),{back:1})}}
    g.box(-.3,H,z0-.3,w+.3,H+.22,D+.3,'crag',mixc(T.roof,[.6,.62,.44],.5),{back:1,step:3});g.quad([dx+.04,.05,D-.08],[dx+.96,.05,D-.08],[dx+.96,1.25,D-.08],[dx+.04,1.25,D-.08],'door',[.5,.34,.28],{n:[0,.3,.95]});g.quad([w-2.2,.02,D-.46],[w-.5,.02,D-.46],[w-.5,1,D-.46],[w-2.2,1,D-.46],'metal',[.5,.54,.56],{n:[0,.3,.95]})}
};
